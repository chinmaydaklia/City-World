import { fitFreehand } from './curve';
import { armsOf, nearestOnPath, pathAt, pathOf, type Network, type Path, type Segment } from './network';
import { commit, planRoute, type Draft } from './plan';
import { spanOver } from './meet';
import { halfWidth } from './roadTypes';
import type { Space } from './space';
import type { Terrain } from './terrain';
import type { Building } from './town';
import type { Traffic } from './traffic';

interface Ground { net: Network; terrain: Terrain; space: Space; standing: Space; buildings: Building[]; gone: ReadonlySet<number>; traffic: Traffic; shapes: ReadonlyMap<number, unknown> }
type P = { x: number; z: number };
interface Way { pts: P[]; ends: [number | null, number | null]; score: number; /** Buildings that make way for it. */ give?: number[] }

/** Room a lane needs to either side of its middle. */
const ROOM = 3.7, STEP = 5, LONGEST = 380;
/** Least distance from other junctions. Close ones leave no room to queue, and a crossing of main roads must still have room for a circle. */
const APART = { cross: 76, main: 46, lane: 30 };
const TURNS = [0, 0.07, -0.07, 0.15, -0.15];

/** Whether a back lane runs through a point. */
const laneAt = (net: Network, m: P): boolean => [...net.segs.values()].some((s) => s.auto && nearestOnPath(pathOf(s), m).d < 6);

/** Back lanes too close to a planned road, with any pieces that would be left joined to nothing. Those the road joins stay. */
export function inTheWay(net: Network, path: Path, half: number, joins: (s: Segment) => boolean): number[] {
  const out = new Set<number>();
  for (const s of net.segs.values()) {
    if (!s.auto || s.type !== 'lane' || joins(s)) continue;
    const q = pathOf(s), R = half + 14;
    if (q.minX > path.maxX + R || q.maxX < path.minX - R || q.minZ > path.maxZ + R || q.maxZ < path.minZ - R) continue;
    if (q.pts.some((a) => path.pts.some((b) => Math.abs(a.x - b.x) < R && Math.hypot(a.x - b.x, a.z - b.z) < R && Math.abs(a.y - b.y) < 7))) out.add(s.id);
  }
  if (!out.size) return [];
  const held = new Set<number>(), rest = [...net.segs.values()].filter((s) => !out.has(s.id));
  for (const s of rest) if (!s.auto) { held.add(s.a); held.add(s.b); }
  for (let more = true; more;) { more = false; for (const s of rest) if (s.auto && held.has(s.a) !== held.has(s.b)) { held.add(s.a); held.add(s.b); more = true; } }
  for (const s of rest) if (s.auto && !held.has(s.a)) out.add(s.id);
  return [...out].sort((a, b) => a - b);
}

/** Opens lanes through blocks, so that buildings with no road get one. Looks a little at a time. */
export class BackLanes {
  /** Middles of lanes the player took down. None is opened near them again. */
  barred: [number, number][] = [];
  private best: Way | null = null;
  private looked = 0;
  private cut: Building[] = []; private from: unknown = null;
  constructor(private readonly g: Ground) {}

  /** Some looking around. Returns the city's roads with one more lane, now and then. */
  step(rand: () => number): Network | null {
    const { g } = this;
    if (this.from !== g.traffic.places) { this.from = g.traffic.places; this.cut = g.buildings.filter((b) => b.until === undefined && !g.gone.has(b.id) && !g.traffic.places.byBuilding.has(b.id)); }
    if (this.cut.length < 2) return null;
    for (let i = 0; i < 4; i++) { const w = this.look(this.cut[Math.floor(rand() * this.cut.length)]!, rand); if (w && (!this.best || w.score > this.best.score) && this.open(g.net, w)) this.best = w; }
    if (++this.looked < 8 || !this.best) return null;
    const w = this.best, net = this.open(g.net, w);
    this.best = null; this.looked = 0;
    if (net) { this.opened.push(w); if (this.opened.length > 400) this.opened.shift(); }
    return net;
  }
  /** Lanes opened since the city was loaded. */
  private opened: Way[] = [];
  /** Opens lanes along known ways, in order. */
  lay(net: Network, ways: readonly (readonly number[])[]): Network {
    for (const w of ways) { const pts: P[] = []; for (let i = 2; i < w.length; i += 2) pts.push({ x: w[i]! / 10, z: w[i + 1]! / 10 }); this.opened.push({ pts, ends: [w[0] ? 0 : null, w[1] ? 0 : null], score: 0 }); }
    return this.again(net);
  }
  /** The player has taken out or changed some of these lanes, so they are not put back. */
  forget(before: Network, now: Network): void {
    for (const [id, s] of before.segs) {
      if (!s.auto || now.segs.has(id)) continue;
      const p = pathOf(s), m = pathAt(p, p.length / 2);
      if (!laneAt(now, m)) this.opened = this.opened.filter((w) => !w.pts.some((q, i) => { const o = w.pts[i + 1] ?? q, l = (o.x - q.x) ** 2 + (o.z - q.z) ** 2 || 1, t = Math.max(0, Math.min(1, ((m.x - q.x) * (o.x - q.x) + (m.z - q.z) * (o.z - q.z)) / l)); return Math.hypot(q.x + (o.x - q.x) * t - m.x, q.z + (o.z - q.z) * t - m.z) < 5; }));
    }
  }
  /** Puts back lanes that undoing something else would take away: those that `from` has and `net` lacks. */
  again(net: Network, from?: Network): Network {
    for (const w of this.opened) {
      const m = w.pts[w.pts.length >> 1]!;
      if ((from && !laneAt(from, m)) || laneAt(net, m)) continue;
      const end = (p: P): number | null => { let d = 3, id: number | null = null; for (const s of net.segs.values()) { const e = nearestOnPath(pathOf(s), p).d; if (e < d) { d = e; id = s.id; } } return id; };
      const ends = [w.ends[0] === null ? null : end(w.pts[0]!), w.ends[1] === null ? null : end(w.pts.at(-1)!)] as const;
      // Gone for good if a road it led to is not there.
      if ((ends[0] === null) !== (w.ends[0] === null) || (ends[1] === null) !== (w.ends[1] === null)) continue;
      net = this.open(net, { ...w, ends: [...ends] }) ?? net;
    }
    return net;
  }
  private isBarred(x: number, z: number): boolean { return this.barred.some(([p, q]) => Math.hypot(p - x, q - z) < 45); }
  /** Buildings the lane being looked at would take down. */
  private give: number[] = [];
  /** A building in the way that may go for the sake of the many behind it. Towers, new buildings and those joined to roads stay. */
  private asks(x: number, z: number): boolean {
    if (this.give.length) return false;
    const ids = new Set<number>();
    this.g.standing.hit(x, z, ROOM, -1e4, 1e4, undefined, (e) => { ids.add(e.owner); return false; });
    const [id] = ids, b = ids.size === 1 && this.g.buildings.find((o) => o.id === id);
    if (!b || b.kind === 'tower' || b.until !== undefined || this.g.shapes.has(b.id)) return false;
    this.give.push(b.id);
    return true;
  }
  private clear(x: number, z: number): number {
    let d = 9;
    this.g.standing.hit(x, z, 9, -1e4, 1e4, undefined, (e) => { if (!this.give.includes(e.owner)) d = Math.min(d, Math.hypot(e.x - x, e.z - z) - e.r); return false; });
    return d;
  }
  /** Feels its way from a point until it meets a road or runs out of room. */
  private walk(x: number, z: number, a: number): { pts: P[]; road: number | null } | null {
    const pts: P[] = [], { space, terrain } = this.g;
    let y = terrain.heightAt(x, z);
    for (let n = 0; n < LONGEST / STEP; n++) {
      let best = -1, turn = 0;
      for (const t of TURNS) {
        const u = Math.cos(a + t), v = Math.sin(a + t), k = Math.min(this.clear(x + u * STEP, z + v * STEP), this.clear(x + u * 11, z + v * 11) + 1.5), score = Math.min(k, 7) - Math.abs(t) * 5;
        if (k >= ROOM && score > best) { best = score; turn = t; }
      }
      if (best < 0) { if (this.asks(x + Math.cos(a) * STEP, z + Math.sin(a) * STEP) || this.asks(x + Math.cos(a) * 11, z + Math.sin(a) * 11)) { n--; continue; } return { pts, road: null }; }
      a += turn; x += Math.cos(a) * STEP; z += Math.sin(a) * STEP;
      const h = terrain.heightAt(x, z);
      if (h < 3.5 || Math.abs(h - y) > STEP * 0.12) return { pts, road: null };
      y = h;
      pts.push({ x, z });
      const e = space.hit(x, z, 2.5, h - 1, h + 3);
      if (e) {
        const q = pathAt(pathOf(this.g.net.segs.get(e.owner)!), nearestOnPath(pathOf(this.g.net.segs.get(e.owner)!), { x, z }).s);
        // A fair crossing only, and never on a slope up to a bridge.
        if (Math.abs(q.tx * Math.sin(a) - q.tz * Math.cos(a)) < 0.72 || Math.abs(q.y - h) > 1.2) return null;
        while (pts.length && Math.hypot(pts.at(-1)!.x - q.x, pts.at(-1)!.z - q.z) < 9) pts.pop();
        pts.push({ x: q.x, z: q.z });
        return { pts, road: e.owner };
      }
      if (space.hit(x, z, 2.5, h - 30, h + 12)) return null;
    }
    return { pts, road: null };
  }
  private look(b: Building, rand: () => number): Way | null {
    const c = Math.cos(b.rot), s = Math.sin(b.rot), k = Math.floor(rand() * 4), off = 5 + rand() * 4, [u, v] = k < 2 ? [0, (k ? -1 : 1) * (b.d / 2 + off)] : [(k === 2 ? -1 : 1) * (b.w / 2 + off), 0];
    const x = b.x + u * c + v * s, z = b.z - u * s + v * c, a = k < 2 ? Math.atan2(-s, c) : Math.atan2(c, s), { net } = this.g;
    if (this.clear(x, z) < ROOM || this.isBarred(x, z)) return null;
    this.give = [];
    const on = this.walk(x, z, a), back = this.walk(x, z, a + Math.PI);
    if (!on || !back || (on.road === null && back.road === null)) return null;
    const pts = [...back.pts.reverse(), { x, z }, ...on.pts].map((p) => ({ x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10 }));
    // A dead end goes no further than the last building it serves.
    const serves = (p: P) => this.cut.some((o) => { const r = o.d / 2 + 26; return Math.abs(p.x - o.x) < r && Math.hypot(p.x - o.x, p.z - o.z) < r; });
    if (on.road === null) { pts.pop(); while (pts.length && !serves(pts.at(-1)!)) pts.pop(); }
    if (back.road === null) { pts.shift(); while (pts.length && !serves(pts[0]!)) pts.shift(); }
    if (pts.length < 4) return null;
    for (const [road, p] of [[back.road, pts[0]!], [on.road, pts.at(-1)!]] as const) {
      if (road === null) continue;
      const seg = net.segs.get(road)!, path = pathOf(seg), at = nearestOnPath(path, p).s, room = (id: number) => (armsOf(net, id).filter((m) => !m.seg.auto).length > 2 ? APART.cross : seg.auto ? APART.lane : APART.main);
      if (at < room(seg.a) || at > path.length - room(seg.b)) return null;
      for (const n of net.nodes.values()) { const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < APART.cross && d < room(n.id)) return null; }
    }
    let long = 0, gain = 0;
    for (let i = 1; i < pts.length; i++) long += Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.z - pts[i - 1]!.z);
    if (long < 45 || long > LONGEST * 1.3) return null;
    for (const o of this.cut) { const r = o.d / 2 + 30; if (pts.some((p) => Math.abs(p.x - o.x) < r && Math.hypot(p.x - o.x, p.z - o.z) < r)) gain++; }
    const { give } = this;
    if (give.length ? gain < 8 : gain < 3 && !(gain === 2 && long < 90)) return null;
    return { pts, ends: [back.road, on.road], score: (gain - give.length * 5) / (long + 70), give };
  }
  private open(net: Network, w: Way): Network | null {
    const { g } = this, end = (id: number | null) => ({ h: 0, ...(id !== null && { snap: { kind: 'seg' as const, id } }) });
    const d: Draft = { type: 'lane', bridge: 'auto', curves: fitFreehand(w.pts, 1.1), start: end(w.ends[0]), end: end(w.ends[1]), midH: null, cross: 'join', meet: 'clear' };
    if (!d.curves.length) return null;
    const p = planRoute(net, g.terrain, d, g.buildings.filter((b) => !g.gone.has(b.id)));
    if (!p.ok || p.met.length > 1 || p.met.some((m) => m.how !== 'clear' || m.building.kind === 'tower' || (w.give && !w.give.includes(m.building.id))) || p.issues.length || p.crossings.some((x) => x.s > p.s0 + 5 && x.s < p.s1 - 5) || p.structure.some((i) => i.kind !== 'open')) return null;
    const out = commit(net, p, 'auto'), may = new Set(p.met.map((m) => m.building.id));
    // The finished lane can lie a little to one side of the planned one, so it is checked again.
    for (const s of out.segs.values()) if (s.auto && !net.segs.has(s.id) && g.buildings.some((b) => !may.has(b.id) && !g.gone.has(b.id) && spanOver(b, pathOf(s).pts, halfWidth('lane'))) && !laneAt(net, pathAt(pathOf(s), pathOf(s).length / 2))) return null;
    return out;
  }
}
