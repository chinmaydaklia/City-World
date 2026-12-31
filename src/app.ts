import { Game } from './game';
import { View, type Quality } from './render/view';
import { makeSave, parseSave, SaveError } from './save/format';
import { readSave, writeSave } from './save/store';
import type { Segment } from './sim/network';
import { kindAt } from './sim/profile';
import { halfWidth, type BridgeStyle } from './sim/roadTypes';
import { displaced } from './sim/town';
import { DrawTool, type HandleId } from './tools/draw';
import { attachGestures, type Pointer } from './tools/gestures';
import { UI } from './ui/ui';
import { Space } from './sim/space';
import { junctionOf, type Control, type Junction } from './sim/junction';
import { LEVELS, STEP, type Level, type Pose3, type Vehicle } from './sim/traffic';

export type Mode = 'look' | 'road' | 'kill';
const TIMES = ['day', 'evening', 'night'] as const;
const DEFAULT_SEED = 7, DEFAULT_NAME = 'Suryapuram';

export class App {
  game: Game;
  readonly view: View;
  readonly draw: DrawTool;
  readonly ui: UI;
  mode: Mode = 'look';
  name = DEFAULT_NAME;
  showFps = false;
  selected: Segment[] = [];
  /** The junction whose control is being edited. */
  junction: number | null = null;
  watched: Vehicle | null = null;
  following = false;
  speed: 0 | 1 | 2 | 4 = 1;
  level: Level = 'normal';
  overlay = false;
  private behind = 0;
  private lastGoal = { x: 0, z: 0 };
  /** Buildings the current draft would replace. */
  lost = 0;
  private held: HandleId | 'new' | null = null;
  private lens: { x: number; y: number } | null = null;
  private saveTimer = 0;
  private canSave = true;

  constructor(canvas: HTMLCanvasElement, start: { seed: number; name: string; net?: Game['net']; level?: Level } | null) {
    this.game = new Game(start?.seed ?? DEFAULT_SEED, start?.net);
    if (start) { this.name = start.name; this.level = start.level ?? 'normal'; }
    this.view = new View(canvas, this.game);
    this.view.rig.instant = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.draw = new DrawTool(this.game, this.view.rig, () => this.drafted());
    this.ui = new UI(this);
    this.wire();
    this.gestures(canvas);
    addEventListener('resize', () => this.view.resize());
    addEventListener('keydown', (e) => this.key(e));
    document.addEventListener('visibilitychange', () => { if (document.hidden) void this.saveNow(); });
    this.ui.refresh();
  }
  private wire(): void {
    const g = this.game;
    g.traffic.rate = LEVELS[this.level];
    g.onChange(() => { if (this.game !== g) return; if (this.junction !== null && !this.arms(this.junction)) this.junction = null; this.select(this.selected.map((s) => g.net.segs.get(s.id)).filter((s): s is Segment => !!s)); this.queueSave(); });
  }

  // ---- Actions ----
  private atEdge = false;
  setMode(m: Mode): void {
    this.draw.cancel();
    this.mode = m;
    this.view.preview.border.visible = m === 'road';
    this.view.showTunnels = m !== 'look';
    this.junction = null; this.watch(null);
    this.select([]);
  }
  undo(): void {
    if (this.draw.active) { this.draw.cancel(); return; }
    if (!this.game.undo()) this.ui.toast('Nothing to undo');
    this.ui.refresh();
  }
  redo(): void { this.draw.cancel(); this.game.redo(); this.ui.refresh(); }
  build(): void { if (this.draw.build()) { navigator.vibrate?.(12); this.ui.refresh(); } }
  select(s: Segment[]): void { this.selected = s; if (s.length) { this.junction = null; this.watch(null); } this.view.preview.picked(s, this.mode === 'kill'); this.ui.refresh(); }
  // ---- Traffic ----
  setSpeed(s: App['speed']): void { this.speed = s; this.view.running = s; this.ui.refresh(); }
  setLevel(l: Level): void { this.level = l; this.game.traffic.rate = LEVELS[l]; this.ui.refresh(); this.queueSave(); }
  toggleOverlay(): void { this.overlay = !this.overlay; this.view.flow.on = this.overlay; this.ui.refresh(); }
  /** A junction with a choice of control, or null. */
  arms(node: number): Junction | null { const n = this.game.net.nodes.get(node), j = n && junctionOf(this.game.net, n); return j && j.arms.length > 2 ? j : null; }
  open(node: number | null): void { this.watch(null); this.select([]); this.junction = node; this.ui.refresh(); }
  control(c: Control): void { if (this.junction !== null) this.game.setControl(this.junction, c); this.ui.refresh(); }
  watch(v: Vehicle | null): void { this.watched = this.view.watched = v; this.following = false; this.ui.refresh(); }
  follow(on: boolean): void { this.following = on; if (on && this.view.rig.goal.dist > 260) this.view.rig.goal.dist = 160; if (on) this.view.rig.goal.pitch = Math.max(1, this.view.rig.goal.pitch); this.lastGoal = { ...this.view.rig.goal }; this.ui.refresh(); }
  /** Shows where the last trip was given up. */
  showFailure(): void {
    const f = this.game.traffic.failures.at(-1);
    if (!f) return;
    const g = this.view.rig.goal;
    g.x = f.x; g.z = f.z; g.dist = Math.min(g.dist, 260);
    this.ui.toast(f.why === 'jam' ? 'This trip was given up here after standing still too long.' : 'This trip was given up here because no road led to where it was going.', 5000);
  }
  private readonly spot: Pose3 = { x: 0, y: 0, z: 0, ux: 1, uz: 0, climb: 0 };
  private vehicleAt(p: Pointer): Vehicle | null {
    const rig = this.view.rig;
    if (rig.dist > 1100) return null;
    let best = p.touch ? 24 : 14, out: Vehicle | null = null;
    for (const v of this.game.traffic.vehicles) { const q = rig.project(this.game.traffic.pose(v, this.spot)), d = q.front ? Math.hypot(q.x - p.x, q.y - p.y) : 1e9; if (d < best) { best = d; out = v; } }
    return out;
  }
  private junctionAt(p: Pointer): number | null {
    const rig = this.view.rig;
    let best = Infinity, out: number | null = null;
    for (const n of this.game.net.nodes.values()) {
      const q = rig.project(n), d = q.front ? Math.hypot(q.x - p.x, q.y - p.y) : 1e9;
      if (d > 90 || d >= best) continue;
      const j = this.arms(n.id);
      if (j && d < Math.min(80, Math.max(p.touch ? 20 : 12, (j.ring?.outer ?? Math.max(...j.arms.map((a) => a.trim))) / rig.metresPerPixel))) { best = d; out = n.id; }
    }
    return out;
  }
  private simulate(dt: number): void {
    const t = this.game.traffic;
    this.behind += Math.min(dt, 0.1) * this.speed;
    const t0 = performance.now();
    // A slow phone runs the city a little slower rather than freezing the picture.
    while (this.behind >= STEP) { t.step(); this.behind -= STEP; if (performance.now() - t0 > 12) this.behind = Math.min(this.behind, STEP * 0.99); }
    this.view.part = this.behind / STEP;
    if (this.watched?.gone) { if (this.following || this.watched) this.ui.toast(this.watched.exit > 0 ? 'Arrived' : 'That trip has ended'); this.watch(null); }
    if (this.watched && this.following) {
      const g = this.view.rig.goal;
      if (Math.hypot(g.x - this.lastGoal.x, g.z - this.lastGoal.z) > 0.5) { this.following = false; this.ui.refresh(); return; }
      t.pose(this.watched, this.spot, 1 - this.view.part);
      this.lastGoal = { x: (g.x = this.spot.x), z: (g.z = this.spot.z) };
    }
  }

  demolishSelected(): void { const ids = this.selected.map((s) => s.id); this.selected = []; this.game.demolish(ids); this.select([]); }
  reshape(s: Segment): void { this.setMode('road'); this.draw.reshape(s); }
  restyle(id: number, b: BridgeStyle): void { this.game.setBridge(id, b); }
  clearRoads(): void { this.setMode('look'); this.game.clearRoads(); }
  toggleFlat(): void { this.view.rig.setFlat(!this.view.rig.flat); this.ui.refresh(); }
  north(): void { const g = this.view.rig.goal; g.yaw = Math.round(g.yaw / (Math.PI * 2)) * Math.PI * 2; }
  nextTime(): void { this.view.setTime(TIMES[(TIMES.indexOf(this.view.env.time) + 1) % 3]!, this.view.rig.instant); this.ui.refresh(); }
  setQuality(q: Quality): void { this.view.setQuality(q); try { localStorage.setItem('quality', q); } catch { /* storage may be off */ } }
  rename(n: string): void { this.name = n.trim() || DEFAULT_NAME; this.ui.refresh(); this.queueSave(); }

  private drafted(): void {
    const p = this.draw.plan;
    this.view.preview.plan(p);
    if (this.draw.edge && !this.atEdge) this.ui.toast('City edge. Roads can run right up to this line.');
    this.atEdge = this.draw.edge;
    this.lost = 0;
    if (p && this.held === null) {
      const s = new Space(), w = halfWidth(p.draft.type);
      for (const q of p.path.pts) { const k = kindAt(p.structure, q.s); s.add({ owner: 0, x: q.x, z: q.z, r: w + 1, y0: k === 'bridge' ? q.y - 2 : k === 'tunnel' ? q.y - 1.5 : q.y - 60, y1: k === 'tunnel' ? q.y + 6 : q.y + 5 }); }
      const gone = displaced(this.game.buildings, s);
      for (const id of gone) if (!this.game.gone.has(id)) this.lost++;
    }
    this.ui.refresh();
  }

  // ---- Input ----
  private gestures(canvas: HTMLCanvasElement): void {
    const reach = (p: Pointer) => (p.touch ? 26 : 14), rig = this.view.rig, d = this.draw;
    const grab = (p: Pointer): HandleId | null => {
      let best = p.touch ? 34 : 20, out: HandleId | null = null;
      for (const id of ['m', 'a', 'b'] as const) { const h = d.hasRoad ? d.handle(id) : null; if (!h) continue; const q = rig.project(h), l = Math.hypot(q.x - p.x, q.y - p.y); if (l < best) { best = l; out = id; } }
      return out;
    };
    let from: Pointer | null = null;
    attachGestures(canvas, rig, {
      down: (p) => {
        from = p;
        if (this.mode !== 'road') return false;
        if (d.hasRoad) { this.held = grab(p); return this.held !== null; }
        this.held = 'new';
        return true;
      },
      move: (p) => {
        if (this.held === 'new') { if (!d.active) d.begin(from!.x, from!.y, reach(p)); d.extend(p.x, p.y, reach(p)); }
        else if (this.held) d.drag(this.held, p.x, p.y, reach(p));
        this.lens = p.touch ? p : null;
      },
      up: () => { this.held = null; this.lens = null; d.release(); this.reveal(); },
      abort: () => { const fresh = this.held === 'new'; this.held = null; this.lens = null; if (fresh) d.cancel(); else d.release(); },
      tap: (p) => {
        const h = this.held;
        this.held = null;
        if (this.mode === 'road') {
          if (h === 'new') { if (d.active) { d.extend(p.x, p.y, reach(p)); d.release(); this.reveal(); } else d.begin(p.x, p.y, reach(p)); } else if (h) { d.sel = h; this.ui.refresh(); }
          return;
        }
        if (this.mode === 'look') {
          const v = this.vehicleAt(p), n = v ? null : this.junctionAt(p);
          if (v) { this.open(null); this.watch(v); return; }
          if (n !== null) { this.open(n); return; }
        }
        const hit = d.pick(p.x, p.y, p.touch ? 18 : 8);
        if (!hit) { this.open(null); return; }
        if (this.mode === 'look') this.select([hit.seg]);
        else this.select(this.selected.includes(hit.seg) ? this.selected.filter((s) => s !== hit.seg) : [...this.selected, hit.seg]);
      },
      hover: (p) => { canvas.style.cursor = this.mode === 'road' ? (d.hasRoad ? (grab(p) ? 'grab' : 'default') : 'crosshair') : 'default'; },
      tiltWithTwo: () => this.mode === 'look',
    });
  }
  /** Moves the map so that every handle can be seen and touched above the panel. */
  private reveal(): void {
    const d = this.draw, rig = this.view.rig;
    if (!d.hasRoad) return;
    const q = (['a', 'm', 'b'] as const).map((id) => rig.project(d.handle(id)!));
    const x0 = 34, x1 = innerWidth - 84, y0 = 72, y1 = this.ui.clearHeight - 34;
    const ax = Math.min(...q.map((p) => p.x)), bx = Math.max(...q.map((p) => p.x)), ay = Math.min(...q.map((p) => p.y)), by = Math.max(...q.map((p) => p.y));
    if (ax >= x0 - 10 && bx <= x1 + 6 && ay >= y0 - 20 && by <= y1) return;
    const k = Math.max(1, (bx - ax) / (x1 - x0), (by - ay) / Math.max(80, y1 - y0)) * (bx - ax > x1 - x0 || by - ay > y1 - y0 ? 1.12 : 1);
    const cx = (ax + bx) / 2, cy = (ay + by) / 2;
    rig.pan(Math.min(Math.max(0, x0 - ax), 1e4) || (k > 1 ? (x0 + x1) / 2 - cx : Math.min(0, x1 - bx)), k > 1 ? (y0 + y1) / 2 - cy : ay < y0 ? y0 - ay : Math.min(0, y1 - by));
    if (k > 1) rig.goal.dist *= k;
  }
  private key(e: KeyboardEvent): void {
    if (e.target instanceof HTMLInputElement || document.querySelector('dialog[open]')) return;
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) this.redo(); else this.undo(); } else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); this.redo(); } else if (k === 'escape') { if (this.draw.active) this.draw.cancel(); else this.setMode('look'); } else if (k === 'enter' && this.mode === 'road' && !(e.target instanceof HTMLButtonElement)) this.build();
    else if (e.target === document.body && k.startsWith('arrow')) this.view.rig.pan(k === 'arrowleft' ? 60 : k === 'arrowright' ? -60 : 0, k === 'arrowup' ? 60 : k === 'arrowdown' ? -60 : 0);
  }

  // ---- Saving ----
  private snapshot() { return makeSave(this.game.net, this.game.seed, this.name, this.level); }
  private queueSave(): void { clearTimeout(this.saveTimer); this.saveTimer = window.setTimeout(() => void this.saveNow(), 500); }
  async saveNow(): Promise<void> {
    clearTimeout(this.saveTimer);
    try { await writeSave(this.snapshot()); this.canSave = true; } catch {
      if (this.canSave) this.ui.toast('This browser is not keeping saves here. Use Menu, then Save a copy to a file.', 7000);
      this.canSave = false;
    }
  }
  exportFile(): void {
    const url = URL.createObjectURL(new Blob([JSON.stringify(this.snapshot())], { type: 'application/json' })), a = document.createElement('a');
    a.href = url;
    a.download = `${this.name.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  /** Replaces the city only after the whole file has been checked. */
  async importFile(f: File): Promise<void> {
    try {
      const r = parseSave(JSON.parse(await f.text()));
      this.name = r.city.name || DEFAULT_NAME;
      this.level = r.city.traffic.level;
      this.load(new Game(r.city.seed, r.network));
      this.ui.toast('City opened');
    } catch (e) { this.ui.toast(e instanceof SaveError ? e.message : 'This file could not be read. Your city is unchanged.', 6000); }
  }
  newCity(): void { this.name = DEFAULT_NAME; this.load(new Game(DEFAULT_SEED)); }
  private load(g: Game): void {
    this.setMode('look');
    this.game = g;
    this.view.load(g);
    this.draw.setGame(g);
    this.wire();
    this.ui.refresh();
    void this.saveNow();
  }

  run(): void {
    let last = performance.now();
    const loop = (now: number) => {
      requestAnimationFrame(loop);
      this.simulate((now - last) / 1000);
      this.view.frame((now - last) / 1000);
      last = now;
      this.ui.track();
      this.ui.magnify(this.lens);
    };
    requestAnimationFrame(loop);
  }
}

export async function startApp(canvas: HTMLCanvasElement): Promise<App> {
  let start: ConstructorParameters<typeof App>[1] = null, note = '';
  try {
    const r = await readSave();
    if (r) start = { seed: r.city.seed, name: r.city.name, net: r.network, level: r.city.traffic.level };
  } catch (e) { if (e instanceof SaveError) note = `${e.message} It has been set aside and a new city started.`; }
  const app = new App(canvas, start);
  try { const q = localStorage.getItem('quality'); if (q === 'low' || q === 'medium' || q === 'high') app.view.setQuality(q); } catch { /* storage may be off */ }
  if (note) app.ui.toast(note, 7000);
  app.run();
  return app;
}
