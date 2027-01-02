import { Game } from './game';
import { View, type Quality } from './render/view';
import { makeSave, parseSave, SaveError } from './save/format';
import { readSave, writeSave } from './save/store';
import { pathAt, nearestOnPath, pathOf, reverse, roadOf, type Segment } from './sim/network';
import { kindAt } from './sim/profile';
import { halfWidth, type BridgeStyle, type RoadTypeId } from './sim/roadTypes';
import { displaced, type Building } from './sim/town';
import { paint, REACH, type Dab, type ZoneId, type Zones } from './sim/zones';
import { peakOf } from './sim/meet';
import type { GrowthSave } from './sim/growth';
import { DrawTool, type HandleId } from './tools/draw';
import { attachGestures, type Pointer } from './tools/gestures';
import { UI } from './ui/ui';
import { Space } from './sim/space';
import { planPiece, type PiecePlan, type PieceSpec } from './sim/pieces';
import { retype, type Plan } from './sim/plan';
import { junctionOf, type Control, type Junction } from './sim/junction';
import { LEVELS, STEP, type Level, type Pose3, type Takings, type Vehicle } from './sim/traffic';

import { money } from './ui/ui';
import type { MoneySave } from './sim/money';

export type Mode = 'look' | 'road' | 'zone' | 'kill';
/** Brush sizes, as metres from the middle to the edge. */
export const BRUSHES = { small: 20, medium: 45, large: 95 } as const;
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
  /** The building whose details are shown. */
  looked: number | null = null;
  /** What the brush paints; null clears. */
  zone: ZoneId | null = 'homes';
  brush: keyof typeof BRUSHES = 'medium';
  private stroke: { zones: Zones; dabs: Dab[] } | null = null;
  following = false;
  speed: 0 | 1 | 2 | 4 = 1;
  level: Level = 'normal';
  overlay = false;
  private behind = 0;
  private lastGoal = { x: 0, z: 0 };
  /** Intersections to place whole: whether their list is showing, and the one being placed. */
  shelf = false;
  piece: PiecePlan | null = null;
  private hand: { x: number; z: number; turn: number } | null = null;
  /** Buildings the current draft would replace. */
  lost = 0;
  private held: HandleId | 'new' | 'piece' | null = null;
  private lens: { x: number; y: number } | null = null;
  private saveTimer = 0;
  private canSave = true;

  constructor(canvas: HTMLCanvasElement, start: { seed: number; name: string; net?: Game['net']; level?: Level; zones?: Zones | null; growth?: GrowthSave | null; takings?: Takings; mode?: 'sandbox' | 'challenge'; money?: MoneySave; auto?: boolean } | null) {
    this.game = new Game(start?.seed ?? DEFAULT_SEED, start?.net, start?.zones, start?.growth, start?.takings, start?.mode, start?.money);
    this.game.growth.auto = start?.auto ?? true;
    if (!start) this.game.openTown();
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
    g.mayOpen = () => (this.mode === 'look' || this.mode === 'zone') && !this.selected.length && this.junction === null;
    g.onGoals = (won) => { for (const w of won) this.ui.toast(`Goal reached: ${w.name}. The city gets ${money(w.prize)}.`, 6000); this.ui.refresh(); this.queueSave(); };
    g.onChange((_, what) => {
      if (this.game !== g) return;
      // A growing city is saved now and then, rather than at every new house.
      if (what === 'buildings') { if (this.looked !== null && !g.building(this.looked)) { this.ui.toast('This building made way for a bigger one.'); this.look(null); } this.grown ||= performance.now(); if (performance.now() - this.grown > 20000) this.queueSave(); return; }
      if (this.junction !== null && !this.arms(this.junction)) this.junction = null; this.select(this.selected.map((s) => g.net.segs.get(s.id)).filter((s): s is Segment => !!s)); this.queueSave();
    });
  }
  private grown = 0;

  // ---- Actions ----
  private atEdge = false;
  setMode(m: Mode): void {
    this.budget = false;
    this.dropPiece();
    this.draw.cancel();
    this.mode = m;
    this.view.preview.border.visible = m === 'road';
    this.view.showTunnels = m !== 'look' && m !== 'zone';
    this.view.showZones = m === 'zone';
    this.dropStroke();
    this.junction = null; this.watch(null);
    this.select([]);
  }
  undo(): void {
    if (this.piece) { this.dropPiece(); this.ui.refresh(); return; }
    if (this.draw.active) { this.draw.cancel(); return; }
    if (!this.game.undo()) this.ui.toast('Nothing to undo');
    this.ui.refresh();
  }
  redo(): void { this.dropPiece(); this.draw.cancel(); this.game.redo(); this.ui.refresh(); }
  // ---- Intersections ----
  setShelf(on: boolean): void { this.shelf = on; this.dropPiece(); this.draw.cancel(); this.ui.refresh(); }
  pickPiece(spec: PieceSpec): void {
    const g = this.view.rig.goal, size = spec.arms ? spec.arms.length * 3.6 : 1050;
    if (g.dist < size) g.dist = size;
    this.hand ??= { x: g.x, z: g.z, turn: 0 };
    this.placePiece(spec);
  }
  /** Turns it by a small step, or by a quarter turn when it is held by a road already there. */
  turnPiece(way: 1 | -1): void { if (!this.hand || !this.piece) return; this.hand.turn += way * (this.piece.on === 'land' ? Math.PI / 12 : Math.PI / 2); this.placePiece(); }
  private placePiece(spec = this.piece?.spec): void {
    if (!spec || !this.hand) return;
    const p = (this.piece = planPiece(this.game.net, this.game.terrain, spec, this.hand, this.hand.turn, this.draw.snapping));
    this.view.preview.plan(p.roads, !p.ok);
    this.lost = this.held === null && p.ok ? this.countLost(p.roads) : 0;
    this.ui.refresh();
  }
  private movePiece(dx: number, dz: number): void {
    if (!this.hand) return;
    const lim = 6100;
    this.hand.x = Math.max(-lim, Math.min(lim, this.hand.x + dx)); this.hand.z = Math.max(-lim, Math.min(lim, this.hand.z + dz));
    this.placePiece();
  }
  dropPiece(): void { if (!this.piece) return; this.piece = null; this.hand = null; this.lost = 0; this.view.preview.plan([]); }
  buildPiece(): void {
    const p = this.piece;
    if (!p?.ok) return;
    if (!this.game.can(p.cost)) { this.broke(); return; }
    this.dropPiece();
    if (!this.game.adopt(p.net, p.cost)) { this.broke(); return; }
    navigator.vibrate?.(12);
    this.ui.toast(`${p.spec.name} built`);
    this.ui.refresh();
  }
  private countLost(plans: readonly Plan[]): number {
    const s = new Space();
    for (const p of plans) { const w = halfWidth(p.draft.type); for (const q of p.path.pts) { const k = kindAt(p.structure, q.s); s.add({ owner: 0, x: q.x, z: q.z, r: w + 1, y0: k === 'bridge' ? q.y - 2 : k === 'tunnel' ? q.y - 1.5 : q.y - 60, y1: k === 'tunnel' ? q.y + 6 : q.y + 5 }); } }
    let n = 0;
    for (const id of displaced(this.game.buildings, s)) if (!this.game.gone.has(id)) n++;
    return n;
  }
  build(): void { if (this.draw.build()) { navigator.vibrate?.(12); this.ui.refresh(); } else if (this.draw.plan?.ok) this.broke(); }
  // ---- Money ----
  /** Whether the budget panel is open. */
  budget = false;
  showBudget(on: boolean): void { this.setMode('look'); this.budget = on; this.ui.refresh(); }
  /** Whether the town grows by itself. */
  setAuto(on: boolean): void { this.game.growth.auto = on; this.ui.refresh(); void this.saveNow(); }
  setChallenge(on: boolean): void { this.game.money.on = on; this.budget = on && this.mode === 'look'; this.ui.refresh(); void this.saveNow(); }
  private broke(): void { this.ui.toast('The city cannot pay for this yet. Tap the money at the top to see what it earns.', 5000); }
  select(s: Segment[]): void { this.selected = s; this.looked = null; if (s.length) { this.junction = null; this.watch(null); } this.view.preview.picked(s, this.mode === 'kill'); this.ui.refresh(); }
  // ---- Traffic ----
  setSpeed(s: App['speed']): void { this.speed = s; this.view.running = s; this.ui.refresh(); }
  setLevel(l: Level): void { this.level = l; this.game.traffic.rate = LEVELS[l]; this.ui.refresh(); this.queueSave(); }
  toggleOverlay(): void { this.overlay = !this.overlay; this.view.flow.on = this.overlay; this.ui.refresh(); }
  /** A junction with a choice of control, or null. */
  arms(node: number): Junction | null { const n = this.game.net.nodes.get(node), j = n && junctionOf(this.game.net, n); return j && j.arms.length > 2 ? j : null; }
  open(node: number | null): void { this.watch(null); this.select([]); this.junction = node; this.ui.refresh(); }
  control(c: Control): void { if (this.junction !== null && !this.game.setControl(this.junction, c)) this.broke(); this.ui.refresh(); }
  watch(v: Vehicle | null): void { this.looked = null; this.watched = this.view.watched = v; this.following = false; this.ui.refresh(); }
  look(id: number | null): void { this.open(null); this.looked = id; this.ui.refresh(); }
  /** The nearest building under a screen point. */
  private buildingAt(p: Pointer): Building | null {
    const r = this.view.rig.ray(p.x, p.y), g = this.view.rig.ground(p.x, p.y), o = r.origin, d = r.direction;
    let best = g ? Math.hypot(g.x - o.x, g.y - o.y, g.z - o.z) + 1 : 1e5, out: Building | null = null;
    for (const b of this.game.buildings) {
      if (this.game.gone.has(b.id)) continue;
      const c = Math.cos(b.rot), s = Math.sin(b.rot), x = o.x - b.x, z = o.z - b.z;
      let t0 = 0, t1 = best;
      for (const [a, v, lo, hi] of [[x * c - z * s, d.x * c - d.z * s, -b.w / 2, b.w / 2], [o.y, d.y, b.y - 1, peakOf(b) - (b.kind === 'tower' ? 20 : 2)], [x * s + z * c, d.x * s + d.z * c, -b.d / 2, b.d / 2]] as const) {
        if (Math.abs(v) < 1e-6) { if (a < lo || a > hi) t1 = -1; continue; }
        const u = (lo - a) / v, w = (hi - a) / v;
        t0 = Math.max(t0, Math.min(u, w)); t1 = Math.min(t1, Math.max(u, w));
      }
      // A shaped building is only as wide as its walls.
      if (b.plan) { const ox = x * c - z * s, oz = x * s + z * c, dx = d.x * c - d.z * s, dz = d.x * s + d.z * c; b.plan.forEach((p, i) => { const q = b.plan![(i + 1) % b.plan!.length]!, k = Math.sign(q[1] * p[0] - p[1] * q[0]) || 1, nx = -(q[1] - p[1]) * k, nz = (q[0] - p[0]) * k, a = (ox - p[0]) * nx + (oz - p[1]) * nz, v = dx * nx + dz * nz; if (Math.abs(v) < 1e-9) { if (a < 0) t1 = -1; } else if (v > 0) t0 = Math.max(t0, -a / v); else t1 = Math.min(t1, -a / v); }); }
      if (t0 < t1) { best = t0; out = b; }
    }
    return out;
  }
  // ---- Zones ----
  setZone(z: ZoneId | null): void { this.zone = z; this.ui.refresh(); }
  setBrush(b: App['brush']): void { this.brush = b; this.ui.refresh(); }
  private dab(p: Pointer): void {
    const q = this.view.rig.ground(p.x, p.y), r = BRUSHES[this.brush];
    if (!q) return;
    const s = (this.stroke ??= { zones: this.game.zones, dabs: [] }), last = s.dabs.at(-1), far = last ? Math.hypot(q.x - last.x, q.z - last.z) : 0, n = Math.max(1, Math.ceil(far / (r * 0.4)));
    if (last && far < 3) return;
    const fresh: Dab[] = Array.from({ length: n }, (_, i) => { const f = (i + 1) / n; return last ? { x: last.x + (q.x - last.x) * f, z: last.z + (q.z - last.z) * f, r } : { x: q.x, z: q.z, r }; });
    s.dabs.push(...fresh);
    const next = paint(s.zones, fresh, this.zone, this.game.terrain);
    if (next !== s.zones) { s.zones = next; this.view.draftZones(next); }
  }
  private dropStroke(): void { if (this.stroke) { this.stroke = null; this.view.draftZones(this.game.zones); } }
  private endStroke(): void {
    const s = this.stroke;
    this.stroke = null;
    if (!s) return;
    this.game.setZones(s.zones);
    if (this.zone && !s.dabs.some((d) => [...this.game.net.segs.values()].some((g) => { const p = pathOf(g), k = d.r + REACH; return d.x > p.minX - k && d.x < p.maxX + k && d.z > p.minZ - k && d.z < p.maxZ + k && nearestOnPath(p, d).d < k; }))) this.ui.toast('No road reaches this land yet. It stays striped, and empty, until one does.', 5000);
    this.ui.refresh();
  }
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
    while (this.behind >= STEP) { this.game.step(); this.behind -= STEP; if (performance.now() - t0 > 12) this.behind = Math.min(this.behind, STEP * 0.99); }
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
  reshape(s: Segment): void { this.setMode('road'); this.shelf = false; this.draw.reshape(s); }
  /** Changes the type of the picked roads. */
  retype(type: RoadTypeId): void {
    const r = retype(this.game.net, this.selected.map((s) => s.id), type); 
    if ('why' in r) { this.ui.toast(r.why, 5000); return; }
    const had = this.game.gone.size;
    if (!this.game.retype(r.net)) { this.broke(); return; }
    const n = this.game.gone.size - had;
    if (n > 0) this.ui.toast(`Replaced ${n} building${n > 1 ? 's' : ''}. Undo brings ${n > 1 ? 'them' : 'it'} back.`);
  }
  reverse(): void { this.game.adopt(reverse(this.game.net, this.selected.map((s) => s.id))); }
  wholeRoad(): void { const n = this.game.net; this.select([...new Set(this.selected.flatMap((s) => roadOf(n, s.id)))].map((i) => n.segs.get(i)!)); }
  setSnapping(on: boolean): void {
    this.draw.snapping = on;
    this.ui.toast(on ? 'New roads now join nearby roads and junctions by themselves.' : 'New roads now stay exactly where you let go.');
    if (this.piece) this.placePiece(); else this.ui.refresh();
  }
  restyle(id: number, b: BridgeStyle): void { this.game.setBridge(id, b); }
  /** Puts a toll on the picked road, changes it, or takes it off. */
  toll(id: number, t: { fee: number; tag: boolean } | null): void { const r = this.game.setToll(id, t); if (r === 'poor') this.broke(); else if (!r) this.ui.toast('No room for a toll gate here. It needs about 70 m of open road between junctions.', 5000); else if (t) this.showGate(id); }
  /** Slides the map so that a toll gate is not hidden by the panel. */
  private showGate(id: number): void {
    const seg = this.game.net.segs.get(id)!, p = pathOf(seg), g = pathAt(p, seg.toll!.at * p.length), rig = this.view.rig, top = this.ui.clearHeight, now = rig.project(g);
    if (now.front && now.x > 50 && now.x < innerWidth - 90 && now.y > 110 && now.y < top - 40) return;
    const at = rig.ground((innerWidth - 40) / 2, Math.max(90, top * 0.6));
    if (at) { rig.goal.x += g.x - at.x; rig.goal.z += g.z - at.z; }
  }
  clearRoads(): void { this.setMode('look'); this.game.clearRoads(); }
  toggleFlat(): void { this.view.rig.setFlat(!this.view.rig.flat); this.ui.refresh(); }
  north(): void { const g = this.view.rig.goal; g.yaw = Math.round(g.yaw / (Math.PI * 2)) * Math.PI * 2; }
  nextTime(): void { this.view.setTime(TIMES[(TIMES.indexOf(this.view.env.time) + 1) % 3]!, this.view.rig.instant); this.ui.refresh(); }
  setQuality(q: Quality): void { this.view.setQuality(q); try { localStorage.setItem('quality', q); } catch { /* storage may be off */ } }
  rename(n: string): void { this.name = n.trim() || DEFAULT_NAME; this.ui.refresh(); this.queueSave(); }

  private drafted(): void {
    const p = this.draw.plan;
    if (!this.piece) this.view.preview.plan(p ? [p] : []);
    if (this.draw.edge && !this.atEdge) this.ui.toast('City edge. Roads can run right up to this line.');
    this.atEdge = this.draw.edge;
    this.lost = p?.met.filter((m) => m.how === 'clear').length ?? 0;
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
    let from: Pointer | null = null, at = { x: 0, z: 0 };
    attachGestures(canvas, rig, {
      down: (p) => {
        from = p;
        if (this.mode === 'zone') return true;
        if (this.mode !== 'road') return false;
        if (this.shelf) { const q = this.piece && rig.ground(p.x, p.y); if (!q) return false; at = q; this.held = 'piece'; return true; }
        if (d.hasRoad) { this.held = grab(p); return this.held !== null; }
        this.held = 'new';
        return true;
      },
      move: (p) => {
        if (this.mode === 'zone') { if (!this.stroke) this.dab(from!); this.dab(p); return; }
        if (this.held === 'piece') { const q = rig.ground(p.x, p.y); if (q) { this.movePiece(q.x - at.x, q.z - at.z); at = q; } return; }
        if (this.held === 'new') { if (!d.active) d.begin(from!.x, from!.y, reach(p)); d.extend(p.x, p.y, reach(p)); }
        else if (this.held) d.drag(this.held, p.x, p.y, reach(p));
        this.lens = p.touch ? p : null;
      },
      up: () => { if (this.mode === 'zone') { this.endStroke(); return; } if (this.held === 'piece') { this.held = null; this.placePiece(); return; } this.held = null; this.lens = null; d.release(); this.reveal(); },
      abort: () => { if (this.mode === 'zone') { this.dropStroke(); return; } if (this.held === 'piece') { this.held = null; this.placePiece(); return; } const fresh = this.held === 'new'; this.held = null; this.lens = null; if (fresh) d.cancel(); else d.release(); },
      tap: (p) => {
        const h = this.held;
        this.held = null;
        if (this.mode === 'zone') { this.dab(p); this.endStroke(); return; }
        if (this.mode === 'road') {
          if (this.shelf) { if (this.piece && this.hand) { const q = rig.ground(p.x, p.y); if (q) this.movePiece(q.x - this.hand.x, q.z - this.hand.z); } return; }
          if (h === 'new') { if (d.active) { d.extend(p.x, p.y, reach(p)); d.release(); this.reveal(); } else d.begin(p.x, p.y, reach(p)); } else if (h && h !== 'piece') { d.sel = h; this.ui.refresh(); }
          return;
        }
        if (this.mode === 'look') {
          const v = this.vehicleAt(p), n = v ? null : this.junctionAt(p);
          if (v) { this.open(null); this.watch(v); return; }
          if (n !== null) { this.open(n); return; }
        }
        const b = this.mode === 'look' ? this.buildingAt(p) : null, hit = d.pick(p.x, p.y, b ? 2 : p.touch ? 18 : 8);
        // A building hides the road behind it, but not one that passes over or in front.
        if (b && (!hit || kindAt(this.game.structures.get(hit.seg.id)!, hit.s) !== 'bridge')) { this.look(b.id); return; }
        if (!hit) { this.open(null); return; }
        if (this.mode === 'look') this.select([hit.seg]);
        else this.select(this.selected.includes(hit.seg) ? this.selected.filter((s) => s !== hit.seg) : [...this.selected, hit.seg]);
      },
      hover: (p) => { canvas.style.cursor = this.mode === 'zone' ? 'crosshair' : this.mode === 'road' ? (d.hasRoad ? (grab(p) ? 'grab' : 'default') : 'crosshair') : 'default'; },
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
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) this.redo(); else this.undo(); } else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); this.redo(); } else if (k === 'escape') { if (this.piece) { this.dropPiece(); this.ui.refresh(); } else if (this.draw.active) this.draw.cancel(); else this.setMode('look'); } else if (k === 'enter' && this.mode === 'road' && !(e.target instanceof HTMLButtonElement)) { if (this.piece) this.buildPiece(); else this.build(); }
    else if (e.target === document.body && k.startsWith('arrow')) this.view.rig.pan(k === 'arrowleft' ? 60 : k === 'arrowright' ? -60 : 0, k === 'arrowup' ? 60 : k === 'arrowdown' ? -60 : 0);
  }

  // ---- Saving ----
  private snapshot() { return makeSave(this.game.net, this.game.seed, this.name, this.level, this.game.zones, this.game.growth.save(), this.game.traffic.takingsNow, { on: this.game.money.on, books: this.game.books }, this.game.growth.auto); }
  private queueSave(): void { clearTimeout(this.saveTimer); this.saveTimer = window.setTimeout(() => void this.saveNow(), 500); }
  async saveNow(): Promise<void> {
    clearTimeout(this.saveTimer);
    this.grown = 0;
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
      this.load(new Game(r.city.seed, r.network, r.zones, r.city.growth, r.city.takings, r.save.mode, r.city.money), r.city.auto ?? true);
      this.ui.toast('City opened');
    } catch (e) { this.ui.toast(e instanceof SaveError ? e.message : 'This file could not be read. Your city is unchanged.', 6000); }
  }
  newCity(): void { this.name = DEFAULT_NAME; this.load(new Game(DEFAULT_SEED, undefined, undefined, undefined, undefined, this.game.money.on ? 'challenge' : 'sandbox').openTown()); }
  private load(g: Game, auto = true): void {
    g.growth.auto = auto;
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
    if (r) start = { seed: r.city.seed, name: r.city.name, net: r.network, level: r.city.traffic.level, zones: r.zones, growth: r.city.growth, ...(r.city.takings && { takings: r.city.takings }), mode: r.save.mode, ...(r.city.money && { money: r.city.money }), auto: r.city.auto ?? true };
  } catch (e) { if (e instanceof SaveError) note = `${e.message} It has been set aside and a new city started.`; }
  const app = new App(canvas, start);
  try { const q = localStorage.getItem('quality'); if (q === 'low' || q === 'medium' || q === 'high') app.view.setQuality(q); } catch { /* storage may be off */ }
  if (note) app.ui.toast(note, 7000);
  app.run();
  return app;
}
