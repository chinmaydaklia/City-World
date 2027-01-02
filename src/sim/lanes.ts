import { banned, canTurn, controlOf, junctionOf, laneOffsets, mainPair, merges, phasesOf, ringReach, type ArmView, type Junction } from './junction';
import { pathAt, pathOf, type Network, type Segment, type Toll } from './network';
import { ROAD_TYPES } from './roadTypes';
import type { Vehicle } from './traffic';

/** Sideways grip a driver is happy with, m/s². */
const LATERAL = 2.1;
/** Closest that the centre lines of two moving vehicles may come before their paths count as touching. */
export const TOUCH = 2.65;

/** A path one lane wide that vehicles follow. Points are evenly spaced, so looking one up is instant. */
export interface Track {
  readonly length: number;
  readonly n: number;
  readonly step: number;
  /** x, y, z, tx, tz for each point. */
  readonly p: Float32Array;
  /** Comfortable speed at each point, m/s, already easing down ahead of bends. */
  readonly cap: Float32Array;
}
export interface Lane extends Track {
  readonly kind: 'lane'; readonly link: Link; readonly index: number;
  /** Where the front of a waiting vehicle stops. */
  readonly stop: number;
  /** Front of the road first. */
  vehs: Vehicle[];
  /** Vehicles still sliding out of this lane into the next one. */
  ghosts: Vehicle[];
  /** Vehicles allowed through the junction that will arrive here. */
  coming: Vehicle[];
  turns: Turn[];
}
export interface Turn extends Track {
  readonly kind: 'turn'; readonly at: Cross; readonly from: Lane; readonly to: Lane;
  /** Slowest comfortable speed along it. */
  readonly speed: number;
  /** Nothing else crosses or shares it, so nobody needs permission. */
  free: boolean;
  /** Higher goes first. */
  rank: number;
  readonly easy: boolean; readonly main: boolean;
  readonly zones: Map<Turn, Zone[]>;
  readonly id: number;
  readonly bearing: number;
  vehs: Vehicle[];
}
export type Elem = Lane | Turn;
/** Where two turning paths touch: a0..a1 on this path and b0..b1 on the other. */
export interface Zone { a0: number; a1: number; b0: number; b1: number; follow: boolean; sameStart: boolean; /** Where the paths run together: distance along the other minus distance along this one. */ off: number }

/** One direction of one road. */
export interface Link {
  readonly id: string; /** Replaced when only its settings change, such as a toll. */ seg: Segment; readonly fwd: boolean; readonly from: number; readonly to: number;
  readonly lanes: Lane[]; readonly length: number; readonly speed: number;
  /** Distance along the road where the lanes begin and end. */
  readonly s0: number; readonly s1: number;
  /** Where one can go next, with the time a turn usually costs. */
  next: { link: Link; cost: number }[];
  alive: boolean;
  /** Distance along the road, measured from its first end, where a toll gate stands. */
  gate: number | null;
  /** Smoothed speed as a share of free speed, and vehicles now on it. */
  ease: number; count: number; sum: number;
  /** Scratch space for route finding. */
  mark: number; g: number; prev: Link | null; done: boolean;
}
export interface Claim { v: Vehicle; turn: Turn; /** Distance travelled when the front reaches the turn. */ odo: number }
export interface Cross {
  readonly node: number; x: number; y: number; z: number; j: Junction;
  inbound: Link[]; turns: Turn[]; claims: Claim[];
  control: ReturnType<typeof controlOf>;
  /** Which phases let each road go. */
  phases: Set<Segment>[]; green: number[];
  phase: number; clock: number; light: 'green' | 'yellow' | 'red';
  geo: unknown[];
}

function track(xs: number[], ys: number[], zs: number[], spacing: number): Track {
  const s = [0];
  for (let i = 1; i < xs.length; i++) s.push(s[i - 1]! + Math.hypot(xs[i]! - xs[i - 1]!, zs[i]! - zs[i - 1]!));
  const L = s[s.length - 1]!, n = Math.max(1, Math.ceil(L / spacing)), p = new Float32Array((n + 1) * 5), cap = new Float32Array(n + 1).fill(99);
  for (let i = 0, k = 1; i <= n; i++) {
    const at = (L * i) / n;
    while (k < s.length - 1 && s[k]! < at) k++;
    const d = s[k]! - s[k - 1]!, f = d > 0 ? Math.min(1, (at - s[k - 1]!) / d) : 0;
    p[i * 5] = xs[k - 1]! + (xs[k]! - xs[k - 1]!) * f; p[i * 5 + 1] = ys[k - 1]! + (ys[k]! - ys[k - 1]!) * f; p[i * 5 + 2] = zs[k - 1]! + (zs[k]! - zs[k - 1]!) * f;
  }
  for (let i = 0; i <= n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n, i + 1), dx = p[b * 5]! - p[a * 5]!, dz = p[b * 5 + 2]! - p[a * 5 + 2]!, l = Math.hypot(dx, dz) || 1;
    p[i * 5 + 3] = dx / l; p[i * 5 + 4] = dz / l;
  }
  const step = L / n;
  for (let i = 0; i <= n; i++) {
    const a = Math.max(0, i - 1) * 5, b = Math.min(n, i + 1) * 5;
    const bend = Math.abs(Math.atan2(p[a + 3]! * p[b + 4]! - p[a + 4]! * p[b + 3]!, p[a + 3]! * p[b + 3]! + p[a + 4]! * p[b + 4]!)) / Math.max(0.5, ((b - a) / 5) * step);
    if (bend > 1e-4) cap[i] = Math.max(1.6, Math.sqrt(LATERAL / bend));
  }
  for (let i = n - 1; i >= 0; i--) cap[i] = Math.min(cap[i]!, Math.sqrt(cap[i + 1]! ** 2 + 2 * 1.6 * step));
  return { length: L, n, step, p, cap };
}
export const capAt = (t: Track, s: number): number => t.cap[Math.max(0, Math.min(t.n, Math.round(s / (t.step || 1))))]!;

/** Shortest road between junctions that has room for a toll gate and a small queue, in metres. */
export const TOLL_ROOM = 70;
const gateAt = (toll: Toll | undefined, length: number, s0: number, s1: number): number | null => (!toll || s1 - s0 < 52 ? null : Math.min(s1 - 24, Math.max(s0 + 24, toll.at * length)));
/** Distance along a lane to its toll gate, or null. */
export const gateIn = (l: Lane): number | null => { const { gate, fwd, s0, s1, length } = l.link; return gate === null ? null : ((fwd ? gate - s0 : s1 - gate) / length) * l.length; };
const links = new WeakMap<Segment['c'], Map<string, Link>>();
function makeLink(seg: Segment, fwd: boolean, t0: number, t1: number): Link {
  // Kept while its road and both ends are unchanged, so traffic elsewhere is undisturbed by an edit.
  let m = links.get(seg.c);
  if (!m) links.set(seg.c, (m = new Map()));
  const key = `${seg.id}|${seg.type}|${seg.a}|${seg.b}|${fwd}|${t0.toFixed(2)}|${t1.toFixed(2)}`, old = m.get(key);
  if (old && old.seg.ys === seg.ys) { if (old.seg !== seg) { old.seg = seg; old.gate = gateAt(seg.toll, pathOf(seg).length, old.s0, old.s1); } return old; }
  const path = pathOf(seg), type = ROAD_TYPES[seg.type], L = path.length;
  const pts = [pathAt(path, t0), ...path.pts.filter((q) => q.s > t0 + 0.3 && q.s < L - t1 - 0.3), pathAt(path, L - t1)];
  if (!fwd) pts.reverse();
  const sg = fwd ? 1 : -1, lanes: Lane[] = [];
  const link: Link = { id: `${seg.id}${fwd ? '+' : '-'}`, seg, fwd, from: fwd ? seg.a : seg.b, to: fwd ? seg.b : seg.a, lanes, length: L - t0 - t1, speed: type.speed / 3.6, s0: t0, s1: L - t1, next: [], alive: true, gate: gateAt(seg.toll, L, t0, L - t1), ease: 1, count: 0, sum: 0, mark: 0, g: 0, prev: null, done: false };
  laneOffsets(seg.type).forEach((off, index) => {
    const t = track(pts.map((q) => q.x - q.tz * sg * off), pts.map((q) => q.y), pts.map((q) => q.z + q.tx * sg * off), 2);
    lanes.push({ ...t, kind: 'lane', link, index, stop: Math.max(t.length * 0.45, t.length - 5.3), vehs: [], ghosts: [], coming: [], turns: [] });
  });
  m.set(key, link);
  return link;
}

const start = (l: Lane) => ({ x: l.p[0]!, y: l.p[1]!, z: l.p[2]!, tx: l.p[3]!, tz: l.p[4]! });
const end = (l: Lane) => { const k = l.n * 5; return { x: l.p[k]!, y: l.p[k + 1]!, z: l.p[k + 2]!, tx: l.p[k + 3]!, tz: l.p[k + 4]! }; };

type P = ReturnType<typeof start>;
function curve(a: P, b: P, xs: number[], zs: number[], n: number, k = 0.4): void {
  const d = Math.hypot(b.x - a.x, b.z - a.z), dot = a.tx * b.tx + a.tz * b.tz, h = d * (dot > 0.9 ? 0.34 : k);
  for (let i = xs.length ? 1 : 0; i <= n; i++) {
    const t = i / n, u = 1 - t, c0 = u * u * u, c1 = 3 * u * u * t, c2 = 3 * u * t * t, c3 = t * t * t;
    xs.push(c0 * a.x + c1 * (a.x + a.tx * h) + c2 * (b.x - b.tx * h) + c3 * b.x);
    zs.push(c0 * a.z + c1 * (a.z + a.tz * h) + c2 * (b.z - b.tz * h) + c3 * b.z);
  }
}

function turnTrack(j: Junction, from: Lane, to: Lane, A: ArmView, B: ArmView): Track {
  const a = end(from), b = start(to), xs: number[] = [], zs: number[] = [], { node, ring } = j;
  if (ring) {
    const at = (an: number): P => ({ x: node.x + Math.cos(an) * ring.r, y: 0, z: node.z + Math.sin(an) * ring.r, tx: -Math.sin(an), tz: Math.cos(an) });
    const a0 = A.ang + ringReach(A, ring.r);
    let a1 = B.ang - ringReach(B, ring.r);
    while (a1 <= a0) a1 += Math.PI * 2;
    curve(a, at(a0), xs, zs, 10, 0.38);
    const n = Math.max(2, Math.ceil(((a1 - a0) * ring.r) / 1.2));
    for (let i = 1; i <= n; i++) { const q = at(a0 + ((a1 - a0) * i) / n); xs.push(q.x); zs.push(q.z); }
    curve(at(a1), b, xs, zs, 10, 0.38);
    const ys = xs.map((x, i) => {
      const r = Math.hypot(x - node.x, zs[i]! - node.z), y = ring.y(Math.atan2(zs[i]! - node.z, x - node.x)), e = i < xs.length / 2 ? a.y : b.y;
      return y + (e - y) * Math.min(1, Math.max(0, (r - ring.r) / Math.max(1, A.trim - ring.r)));
    });
    return track(xs, ys, zs, 0.8);
  }
  if (A === B) {
    // Turning round where a road ends.
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, r = Math.hypot(b.x - a.x, b.z - a.z) / 2, ux = (a.x - mx) / (r || 1), uz = (a.z - mz) / (r || 1);
    for (let i = 0; i <= 12; i++) { const an = (Math.PI * i) / 12; xs.push(mx + ux * Math.cos(an) * r + a.tx * Math.sin(an) * r); zs.push(mz + uz * Math.cos(an) * r + a.tz * Math.sin(an) * r); }
    return track(xs, xs.map(() => a.y), zs, 0.6);
  }
  curve(a, b, xs, zs, 14, 0.46);
  const reach = Math.max(1, A.trim, B.trim);
  const ys = xs.map((x, i) => { const y = a.y + ((b.y - a.y) * i) / 14, w = Math.max(0, 1 - Math.hypot(x - node.x, zs[i]! - node.z) / reach); return y + (node.y - y) * w; });
  return track(xs, ys, zs, 0.8);
}

/** Every stretch where two paths come close enough for vehicles to touch. On a ring two paths can meet more than once. */
function zonesOf(t: Turn, c: Turn): Zone[] {
  // Long vehicles need more room while swinging round a tight corner.
  const tight = (k: Turn) => (k.from.link.seg === k.to.link.seg && !k.at.j.ring ? 0.8 : k.speed < 5.6 ? 0.2 : 0), q = (TOUCH + tight(t) + tight(c)) ** 2, out: Zone[] = [];
  let runs: (Zone & { lo: number; hi: number; dot: number; best: number })[] = [];
  const close = (r: (typeof runs)[number]) => {
    const { a0, a1, b0, b1, off, sameStart } = r;
    out.push({ a0: Math.max(0, a0 - t.step * 0.5), a1: Math.min(t.length, a1 + t.step * 0.5), b0: Math.max(0, b0 - c.step * 0.5), b1: Math.min(c.length, b1 + c.step * 0.5), follow: sameStart || r.dot > 0.8, sameStart, off });
  };
  for (let i = 0; i <= t.n; i++) {
    const x = t.p[i * 5]!, z = t.p[i * 5 + 2]!, s = i * t.step, next: typeof runs = [];
    for (let k = 0; k <= c.n; k++) {
      let near = Infinity, at = -1;
      const k0 = k;
      for (; k <= c.n; k++) {
        const d = (c.p[k * 5]! - x) ** 2 + (c.p[k * 5 + 2]! - z) ** 2;
        if (d >= q) break;
        if (d < near) { near = d; at = k; }
      }
      if (at < 0) continue;
      const lo = k0 * c.step, hi = (k - 1) * c.step, dot = t.p[i * 5 + 3]! * c.p[at * 5 + 3]! + t.p[i * 5 + 4]! * c.p[at * 5 + 4]!, off = at * c.step - s;
      const r = runs.find((o) => lo <= o.hi + 3 && hi >= o.lo - 3);
      if (r) {
        runs.splice(runs.indexOf(r), 1);
        r.a1 = s; r.b0 = Math.min(r.b0, lo); r.b1 = Math.max(r.b1, hi); r.lo = lo; r.hi = hi; r.dot = dot;
        if (near <= r.best) { r.best = near; r.off = off; }
        next.push(r);
      } else next.push({ a0: s, a1: s, b0: lo, b1: hi, lo, hi, dot, best: near, off, follow: false, sameStart: i === 0 && t.from === c.from && k0 === 0 });
    }
    runs.forEach(close);
    runs = next;
  }
  runs.forEach(close);
  return out;
}

const cross2 = (ax: number, az: number, bx: number, bz: number) => ax * bz - az * bx;

/** Lanes are counted from the kerb, but wide roads line up along their middle: extra lanes come and go at the kerb. */
const straightOn = (i: number, from: number, to: number) => (from > 1 && to > 1 ? Math.max(0, i + to - from) : Math.min(i, to - 1));

/** Who may go where from each lane. Kerb lane for left, inner lane for right, any lane straight on. */
function buildTurns(at: Cross, into: Map<ArmView, Link>, out: Map<ArmView, Link>): void {
  const { j } = at, main = j.ring || j.arms.length < 3 ? null : j.through ? [j.through.a, j.through.b] : mainPair(j.arms);
  let id = 0;
  for (const [A, inL] of into) {
    const from = A.arm.seg.id;
    let exits = [...out].filter(([B]) => (B !== A || !!j.ring) && canTurn(j, A, B) && !banned(j, from, B.arm.seg.id));
    if (!exits.length) exits = [...out].filter(([B]) => B === A || !banned(j, from, B.arm.seg.id));
    const hx = -A.arm.dx, hz = -A.arm.dz;
    // Negative is a turn to the left.
    const list = exits.map(([B, link]) => ({ B, link, bend: B === A ? Math.PI * 0.99 : Math.atan2(cross2(hx, hz, B.arm.dx, B.arm.dz), hx * B.arm.dx + hz * B.arm.dz) })).sort((p, q) => p.bend - q.bend);
    if (!list.length) continue;
    const straight = list.reduce((p, q) => (Math.abs(q.bend) < Math.abs(p.bend) ? q : p)), hasStraight = Math.abs(straight.bend) < 0.9 && !(j.through && (j.through.sides.includes(A) || j.through.sides.includes(straight.B))), last = inL.lanes.length - 1;
    const allowed = (lane: Lane, e: typeof straight) => last === 0 || !!j.ring || (e === straight && hasStraight) || (e.bend < 0 ? lane.index === 0 : lane.index === last);
    for (const lane of inL.lanes) {
      let mine = list.filter((e) => allowed(lane, e));
      if (!mine.length) mine = list;
      for (const e of mine) {
        const n = e.link.lanes.length, isStraight = e === straight && hasStraight;
        const to = e.link.lanes[isStraight ? straightOn(lane.index, last + 1, n) : j.ring ? 0 : e.bend < 0 ? 0 : n - 1]!;
        const t = turnTrack(j, lane, to, A, e.B);
        const onMain = !main || main.includes(A), easy = isStraight || e.bend < 0;
        let speed = 99;
        for (const c of t.cap) speed = Math.min(speed, c);
        const turn: Turn = { ...t, kind: 'turn', at, from: lane, to, speed, free: false, rank: 0, easy, main: onMain, zones: new Map(), id: id++, bearing: e.bend, vehs: [] };
        lane.turns.push(turn);
        at.turns.push(turn);
        if (!inL.next.some((q) => q.link === e.link)) inL.next.push({ link: e.link, cost: 0 });
      }
    }
  }
  for (const t of at.turns) for (const c of at.turns) if (t !== c) { const z = zonesOf(t, c); if (z.length) t.zones.set(c, z); }
  for (const t of at.turns) t.free = t.zones.size === 0;
}

/** The whole city as lanes and turns. Updates in place, keeping every part an edit did not touch. */
export class LaneGraph {
  links = new Map<string, Link>();
  crosses = new Map<number, Cross>();
  /** Bumped whenever the roads or their control change. */
  version = 0;

  update(net: Network): void {
    this.version++;
    const next = new Map<string, Link>(), js = new Map<number, Junction>();
    const trim = (id: number, seg: Segment, atA: boolean) => js.get(id)!.arms.find((a) => a.arm.seg === seg && a.arm.atA === atA)?.trim ?? 0;
    for (const n of net.nodes.values()) js.set(n.id, junctionOf(net, n));
    for (const seg of net.segs.values()) {
      const t0 = trim(seg.a, seg, true), t1 = trim(seg.b, seg, false);
      for (const fwd of ROAD_TYPES[seg.type].oneWay ? [true] : [true, false]) { const l = makeLink(seg, fwd, t0, t1); next.set(l.id, l); }
    }
    for (const l of this.links.values()) if (next.get(l.id) !== l) this.drop(l);
    for (const l of next.values()) l.alive = true;
    this.links = next;
    const crosses = new Map<number, Cross>();
    for (const [id, j] of js) {
      const into = new Map<ArmView, Link>(), out = new Map<ArmView, Link>();
      for (const a of j.arms) {
        const f = next.get(`${a.arm.seg.id}+`), b = next.get(`${a.arm.seg.id}-`), i = a.arm.atA ? b : f, o = a.arm.atA ? f : b;
        if (i) into.set(a, i);
        if (o) out.set(a, o);
      }
      const geo = [...into.values(), ...out.values(), j.ring ? 1 : 0, j.through ? 1 : 0, merges(j) ? 1 : 0, (j.node.ctl?.ban ?? []).join()], old = this.crosses.get(id);
      let c: Cross;
      if (old && old.geo.length === geo.length && old.geo.every((g, i) => g === geo[i])) c = old;
      else {
        if (old) for (const t of old.turns) t.vehs.length = 0;
        for (const l of into.values()) { l.next = []; for (const k of l.lanes) k.turns = []; }
        c = { node: id, x: 0, y: 0, z: 0, j, inbound: [...into.values()], turns: [], claims: [], control: controlOf(j), phases: [], green: [], phase: 0, clock: (id * 7) % 15, light: 'green', geo };
        buildTurns(c, into, out);
      }
      this.settle(c, j);
      crosses.set(id, c);
    }
    this.crosses = crosses;
  }
  private drop(l: Link): void {
    l.alive = false; l.next = []; l.ease = 1;
    for (const k of l.lanes) { k.vehs = []; k.ghosts = []; k.coming = []; k.turns = []; }
  }
  /** Settings that can change without disturbing vehicles already in the junction. */
  private settle(c: Cross, j: Junction): void {
    c.j = j; c.x = j.node.x; c.y = j.node.y; c.z = j.node.z;
    c.control = controlOf(j);
    for (const t of c.turns) t.rank = c.control === 'roundabout' ? 1 : (c.control === 'signals' || t.main ? 2 : 0) + (t.easy ? 1 : 0);
    const ph = c.control === 'signals' ? phasesOf(j) : [];
    c.phases = ph.map((p) => new Set(p.map((a) => a.arm.seg)));
    c.green = ph.map((_, i) => j.node.ctl?.green?.[i] ?? 20);
    if (c.phase >= ph.length) { c.phase = 0; c.clock = 0; c.light = 'red'; }
    const cycle = c.green.reduce((s, g) => s + g + 5, 0);
    for (const l of c.inbound) {
      const i = c.phases.findIndex((p) => p.has(l.seg)), red = i < 0 ? 0 : cycle - c.green[i]!;
      const wait = c.control === 'signals' ? (red * red) / (2 * (cycle || 1)) : c.control === 'roundabout' ? 2.5 : 0;
      for (const n of l.next) {
        const t = c.turns.find((q) => q.from.link === l && q.to.link === n.link)!;
        n.cost = wait + t.length / Math.min(t.speed, l.speed) + (c.control === 'giveway' ? (3 - t.rank) * 2 : t.rank < 3 && c.control === 'signals' ? 4 : 0) + (n.link.seg === l.seg ? 15 : 0);
      }
    }
  }
}

/** Whether a vehicle on this road has green, or yellow. */
export function lightFor(c: Cross, seg: Segment): 'green' | 'yellow' | 'red' {
  return c.control !== 'signals' ? 'green' : c.phases[c.phase]?.has(seg) ? c.light : 'red';
}
