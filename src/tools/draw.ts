import type { Game } from '../game';
import type { Rig } from '../render/camera';
import type { V3 } from '../render/geo';
import { bend, dist, fitFreehand, straight, tangentArc, type Cubic, type P2 } from '../sim/curve';
import { armsOf, nearestOnPath, pathAt, pathOf, type Segment } from '../sim/network';
import { chainAt, type CrossMode, type Draft, type EndSnap, type Plan } from '../sim/plan';
import type { Meet } from '../sim/meet';
import { groundLevel } from '../sim/profile';
import { inside, ROAD_EDGE } from '../sim/terrain';
import { halfWidth, type BridgeStyle, type RoadTypeId } from '../sim/roadTypes';

export type HandleId = 'a' | 'm' | 'b';
export type Shape = 'line' | 'free';
interface End { p: P2; snap?: EndSnap; h: number }
interface State { a: End; b: End | null; mid: P2 | null; midH: number | null; free: Cubic[] | null; cross: CrossMode; bridge: BridgeStyle; replace?: number; meet?: Meet }
export interface Guide { from: V3; to: V3 }

/** A curve lies within its four points, so holding those inside the city holds the whole road inside. */
const keep = (c: Cubic): Cubic => [inside(c[0]), inside(c[1]), inside(c[2]), inside(c[3])];

/** The road being drawn: where its handles are, what they snap to, and the plan that results. */
export class DrawTool {
  type: RoadTypeId = 'street';
  shape: Shape = 'line';
  snapping = true;
  /** Join the roads it meets as a merging lane instead of a junction. */
  merge = false;
  /** Whether the planned road can merge at either end. */
  canMerge = false;
  sel: HandleId = 'm';
  plan: Plan | null = null;
  guide: Guide | null = null;
  /** Point currently snapped to, for the ring marker. */
  ring: V3 | null = null;
  /** True while the finger is beyond the city edge and the road is being held at it. */
  edge = false;
  private st: State | null = null;
  private stroke: P2[] = [];

  constructor(private game: Game, private readonly rig: Rig, private readonly changed: () => void) {}
  setGame(g: Game): void { this.game = g; this.cancel(); }
  get active(): boolean { return this.st !== null; }
  get hasRoad(): boolean { return this.plan !== null; }
  get cross(): CrossMode { return this.st?.cross ?? 'join'; }
  get bridge(): BridgeStyle { return this.st?.bridge ?? 'auto'; }
  get replaceId(): number | undefined { return this.st?.replace; }
  get replacing(): boolean { return this.st?.replace !== undefined; }
  get canBend(): boolean { return this.st?.free == null; }
  get isBent(): boolean { return this.st?.mid != null; }

  // ---- Snapping ----
  private snapAt(sx: number, sy: number, reach: number, not?: P2): { p: V3; snap: EndSnap } | null {
    if (!this.snapping) return null;
    const net = this.game.without(this.st?.replace);
    let best = reach, out: { p: V3; snap: EndSnap } | null = null;
    for (const n of net.nodes.values()) {
      const q = this.rig.project(n);
      if (!q.front || (not && dist(n, not) < 1)) continue;
      const d = Math.hypot(q.x - sx, q.y - sy);
      if (d < best) { best = d; out = { p: n, snap: { kind: 'node', id: n.id } }; }
    }
    if (out) return out;
    const hit = this.pick(sx, sy, reach * 0.8, net.segs.values());
    if (!hit) return null;
    if (not && dist(hit.p, not) < 1) return null;
    return { p: hit.p, snap: { kind: 'seg', id: hit.seg.id } };
  }

  /** The road under a screen point; the uppermost wins where roads are stacked. */
  pick(sx: number, sy: number, reach: number, among: Iterable<Segment> = this.game.net.segs.values()): { seg: Segment; p: V3; s: number } | null {
    let out: { seg: Segment; p: V3; s: number } | null = null, score = Infinity;
    const m = this.rig.metresPerPixel;
    for (const seg of among) {
      const path = pathOf(seg), pts = path.pts, w = Math.max(reach, halfWidth(seg.type) / m);
      let prev: { x: number; y: number; front: boolean; s: number } | null = null;
      for (let i = 0; i < pts.length; i += i + 2 < pts.length ? 2 : 1) {
        const q = { ...this.rig.project(pts[i]!), s: pts[i]!.s };
        if (prev && prev.front && q.front) {
          const dx = q.x - prev.x, dy = q.y - prev.y, f = Math.min(1, Math.max(0, ((sx - prev.x) * dx + (sy - prev.y) * dy) / (dx * dx + dy * dy || 1)));
          const d = Math.hypot(prev.x + dx * f - sx, prev.y + dy * f - sy);
          if (d < w) {
            const s = prev.s + (q.s - prev.s) * f, p = pathAt(path, s), sc = d / w - p.y * 0.12;
            if (sc < score) { score = sc; out = { seg, p, s }; }
          }
        }
        prev = q;
      }
    }
    return out;
  }

  /** Lines worth following from the start point: straight on, or square to a road. */
  private directions(e: End): P2[] {
    const net = this.game.without(this.st?.replace);
    if (e.snap?.kind === 'node') return armsOf(net, e.snap.id).flatMap((a) => [{ x: -a.dx, z: -a.dz }, { x: -a.dz, z: a.dx }, { x: a.dz, z: -a.dx }]);
    const seg = e.snap && net.segs.get(e.snap.id);
    if (!seg) return [];
    const path = pathOf(seg), t = pathAt(path, nearestOnPath(path, e.p).s);
    return [{ x: -t.tz, z: t.tx }, { x: t.tz, z: -t.tx }];
  }

  // ---- Making and moving ----
  private end(sx: number, sy: number, reach: number, h: number, other?: End): End | null {
    const s = this.snapAt(sx, sy, reach, other?.p);
    this.guide = null;
    if (s) { this.ring = s.p; return { p: { x: s.p.x, z: s.p.z }, snap: s.snap, h: 0 }; }
    this.ring = null;
    let g: V3 | null = null;
    if (h) { const y = this.st?.b && this.plan ? this.handle(this.sel)?.y : undefined; if (y !== undefined) g = this.rig.plane(sx, sy, y); }
    g ??= this.rig.ground(sx, sy);
    if (!g) return null;
    let p: P2 = inside({ x: g.x, z: g.z });
    this.edge = p.x !== g.x || p.z !== g.z;
    if (other && this.snapping) {
      const L = dist(p, other.p);
      let best = 0.0045, dir: P2 | null = null;
      for (const d of this.directions(other)) { const c = 1 - ((p.x - other.p.x) * d.x + (p.z - other.p.z) * d.z) / (L || 1); if (c < best) { best = c; dir = d; } }
      if (dir && L > 15) {
        // Stop at the city edge without leaving the line being followed.
        const room = (o: number, v: number) => (Math.abs(v) < 1e-9 ? Infinity : (Math.sign(v) * ROAD_EDGE - o) / v), l = Math.max(0, Math.min(L, room(other.p.x, dir.x), room(other.p.z, dir.z)));
        p = { x: other.p.x + dir.x * l, z: other.p.z + dir.z * l };
        const t = this.game.terrain, y = (q: P2) => Math.max(0, t.heightAt(q.x, q.z)) + 1;
        this.guide = { from: { ...other.p, y: y(other.p) }, to: { x: p.x + dir.x * 60, y: y(p), z: p.z + dir.z * 60 } };
      }
    }
    return { p, h };
  }
  begin(sx: number, sy: number, reach: number): boolean {
    this.st = null;
    const a = this.end(sx, sy, reach, 0);
    if (!a) return false;
    this.st = { a, b: null, mid: null, midH: null, free: null, cross: 'join', bridge: 'auto' };
    this.stroke = [a.p];
    this.sel = 'm';
    this.changed();
    return true;
  }
  /** Follows the pointer while the road is first drawn. */
  extend(sx: number, sy: number, reach: number): void {
    const s = this.st;
    if (!s) return;
    const b = this.end(sx, sy, reach, 0, s.a);
    if (!b) return;
    s.b = b;
    if (this.shape === 'free') {
      this.stroke.push(b.p);
      const c = fitFreehand(this.stroke, Math.max(3, this.rig.metresPerPixel * 7));
      s.free = c.length ? c : null;
    }
    this.update();
  }
  drag(id: HandleId, sx: number, sy: number, reach: number): void {
    const s = this.st;
    if (!s?.b) return;
    this.sel = id;
    if (id === 'm') {
      if (s.free) return;
      const y = this.handle('m')?.y ?? 0, p = this.rig.plane(sx, sy, y);
      this.guide = this.ring = null;
      if (!p) return;
      const c = { x: (s.a.p.x + s.b.p.x) / 2, z: (s.a.p.z + s.b.p.z) / 2 };
      // Letting go near the middle makes it straight again.
      s.mid = dist(p, c) < Math.max(2, this.rig.metresPerPixel * 9) ? c : { x: p.x, z: p.z };
    } else {
      const me = s[id]!, other = id === 'a' ? s.b : s.a, e = this.end(sx, sy, reach, me.h, other);
      if (!e) return;
      if (s.mid) { const dx = (e.p.x - me.p.x) / 2, dz = (e.p.z - me.p.z) / 2; s.mid = { x: s.mid.x + dx, z: s.mid.z + dz }; }
      if (s.free) {
        const i = id === 'a' ? 0 : s.free.length - 1, c = s.free[i]!, dx = e.p.x - me.p.x, dz = e.p.z - me.p.z, mv = (q: P2) => ({ x: q.x + dx, z: q.z + dz });
        s.free = s.free.map((q, k): Cubic => (k !== i ? q : id === 'a' ? [mv(c[0]), mv(c[1]), c[2], c[3]] : [c[0], c[1], mv(c[2]), mv(c[3])]));
      }
      s[id] = e;
    }
    this.update();
  }
  release(): void { this.edge = false; this.guide = this.ring = null; this.changed(); }

  /** Opens a built road for reshaping. */
  reshape(seg: Segment): void {
    const net = this.game.without(seg.id), t = this.game.terrain, path = pathOf(seg);
    const end = (id: number, p: V3): End => (net.nodes.has(id) ? { p: { x: p.x, z: p.z }, snap: { kind: 'node', id }, h: 0 } : { p: { x: p.x, z: p.z }, h: Math.round((p.y - groundLevel(t, p.x, p.z)) * 10) / 10 });
    this.type = seg.type;
    const m = pathAt(path, path.length / 2), h = m.y - groundLevel(t, m.x, m.z);
    this.st = { a: end(seg.a, path.pts[0]!), b: end(seg.b, path.pts[path.pts.length - 1]!), mid: null, midH: Math.abs(h) > 2 ? Math.round(h * 10) / 10 : null, free: [seg.c], cross: 'join', bridge: seg.bridge, replace: seg.id, meet: seg.keep?.some((k) => k.how === 'roof') ? 'roof' : seg.keep?.length ? 'through' : 'clear' };
    this.sel = 'm';
    this.update();
    // A road that passed over or under others is meant to go on doing so.
    const p = this.plan as Plan | null, gaps = p ? p.crossings.map((x) => pathAt(path, Math.min(path.length, x.s)).y - x.y) : [];
    if (gaps.length && (gaps.every((g) => g > 2.5) || gaps.every((g) => g < -2.5))) { this.st.cross = gaps[0]! > 0 ? 'over' : 'under'; this.update(); }
  }

  private curves(): Cubic[] {
    const s = this.st!, a = s.a.p, b = s.b!.p;
    if (s.free) return s.free.map(keep);
    if (s.mid) return [keep(bend(a, b, s.mid))];
    const net = this.game.without(s.replace);
    const out = (e: End): P2 | null => {
      if (e.snap?.kind !== 'node') return null;
      const arms = armsOf(net, e.snap.id);
      return arms.length === 1 ? { x: -arms[0]!.dx, z: -arms[0]!.dz } : null;
    };
    // Carry on smoothly from the end of an existing road.
    const da = this.snapping ? out(s.a) : null, db = this.snapping ? out(s.b!) : null;
    const f = da && tangentArc(a, da, b);
    if (f) return [keep(f)];
    const r = db && tangentArc(b, db, a);
    if (r) return [keep([r[3], r[2], r[1], r[0]])];
    return [straight(a, b)];
  }
  update(): void {
    const s = this.st;
    if (!s?.b || dist(s.a.p, s.b.p) < 0.5) this.plan = null;
    else {
      const e = (x: End) => ({ h: x.h, ...(x.snap ? { snap: x.snap } : {}) });
      const d: Draft = { type: this.type, bridge: s.bridge, curves: this.curves(), start: e(s.a), end: e(s.b), midH: s.midH, cross: s.cross, ...(s.meet && { meet: s.meet }) };
      this.plan = this.game.plan(d, s.replace);
    }
    this.canMerge = !!this.plan && this.game.canMerge(this.plan, s?.replace);
    this.changed();
  }

  /** Lets the player bend a freehand or reshaped road again from a clean curve. */
  simplify(): void {
    const s = this.st, m = this.handle('m');
    if (!s?.b || !m) return;
    s.mid = { x: m.x, z: m.z }; s.free = null;
    this.update();
  }
  straighten(): void {
    const s = this.st;
    if (!s?.b) return;
    s.free = null;
    s.mid = { x: (s.a.p.x + s.b.p.x) / 2, z: (s.a.p.z + s.b.p.z) / 2 };
    this.update();
  }

  // ---- Heights ----
  joined(id: HandleId): boolean { return id !== 'm' && !!this.st?.[id]?.snap; }
  height(id: HandleId = this.sel): number {
    const s = this.st, p = this.handle(id);
    if (!s || !p) return 0;
    if (id === 'm' ? s.midH !== null : !this.joined(id)) return id === 'm' ? s.midH! : s[id]!.h;
    return p.y - groundLevel(this.game.terrain, p.x, p.z);
  }
  get midAuto(): boolean { return this.st?.midH == null; }
  /** Any height at all is accepted. Raising a joined end frees it from the road it was joined to. */
  setHeight(h: number, id: HandleId = this.sel): void {
    const s = this.st;
    if (!s?.b || !Number.isFinite(h)) return;
    h = Math.round(h * 10) / 10;
    if (id === 'm') s.midH = h;
    else { const e = s[id]!; s[id] = { p: e.p, h }; }
    this.update();
  }
  clearMid(): void { if (this.st) { this.st.midH = null; this.update(); } }
  setCross(c: CrossMode): void { if (this.st) { this.st.cross = c; if (c !== 'join') this.st.midH = null; this.update(); } }
  /** Going over or under buildings means doing the same with roads between them, unless the player then says otherwise. */
  setMeet(m: Meet): void {
    const s = this.st, level = (x?: Meet) => x === undefined || x === 'clear' || x === 'through';
    if (!s) return;
    if (!level(m)) { s.midH = null; s.cross = m === 'under' ? 'under' : 'over'; } else if (!level(s.meet)) s.cross = 'join';
    s.meet = m;
    this.update();
  }
  setBridge(b: BridgeStyle): void { if (this.st) { this.st.bridge = b; this.update(); } }
  setType(t: RoadTypeId): void { this.type = t; if (this.st) this.update(); }

  handle(id: HandleId): V3 | null {
    const p = this.plan?.path;
    if (!p) {
      const a = this.st?.a;
      return a && id === 'a' ? { x: a.p.x, y: a.snap?.kind === 'node' ? this.game.net.nodes.get(a.snap.id)?.y ?? 0 : groundLevel(this.game.terrain, a.p.x, a.p.z), z: a.p.z } : null;
    }
    return id === 'a' ? p.pts[0]! : id === 'b' ? p.pts[p.pts.length - 1]! : chainAt(p, p.length / 2);
  }
  build(): boolean {
    if (!this.plan?.ok) return false;
    const plan = this.plan, rep = this.st?.replace;
    if (!this.game.can(this.game.priceOf(plan, rep))) return false;
    this.cancel();
    return this.game.build(plan, rep, this.merge);
  }
  cancel(): void { this.st = null; this.edge = false; this.plan = null; this.guide = this.ring = null; this.stroke = []; this.changed(); }
}
