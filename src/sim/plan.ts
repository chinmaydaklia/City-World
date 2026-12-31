import { armViews, mergeFit } from './junction';
import { Arc, minRadius, pinEnds, subCurve, type Cubic, type P2 } from './curve';
import {
  armsOf, buildPath, crossings, nearestOnPath, pathAt, pathOf, sampleYs,
  type Network, type NetNode, type Path, type PathPoint, type Segment,
} from './network';
import { groundLevel, groundProfile, structureOf, throughPins, TUNNEL_AT, WATER_CLEARANCE, withRamps, type Interval, type Pin } from './profile';
import { COST_FACTOR, halfWidth, ROAD_TYPES, type BridgeStyle, type RoadTypeId } from './roadTypes';
import { CITY_HALF, type Terrain } from './terrain';

export const JOIN_GAP = 1;
export const CLEARANCE = 5.5;
export const MIN_ANGLE = 25;
export const MAX_ARMS = 6;
const LIFT = 6.5;
const NEAR = 10;

export type EndSnap = { kind: 'node'; id: number } | { kind: 'seg'; id: number };
/** `h` is height above the ground, used when the end is not joined to anything. */
export interface DraftEnd { h: number; snap?: EndSnap }
export type CrossMode = 'join' | 'over' | 'under';

export interface Draft {
  type: RoadTypeId;
  bridge: BridgeStyle;
  curves: Cubic[];
  start: DraftEnd;
  end: DraftEnd;
  /** Height above ground halfway along, or null to let the land decide. */
  midH: number | null;
  cross: CrossMode;
}

export type IssueCode = 'short' | 'bounds' | 'radius' | 'steep' | 'angle' | 'clearance' | 'overlap' | 'self' | 'close' | 'arms' | 'water';
export interface Issue { level: 'block' | 'warn'; code: IssueCode; text: string; s0?: number; s1?: number }

type Target = { node: number } | { seg: number; s: number };
export interface Crossing { s: number; x: number; z: number; /** Height of the existing road. */ y: number; target: Target; angle: number; action: 'join' | 'over' | 'under' | 'clash' }

export interface Plan {
  ok: boolean;
  draft: Draft;
  issues: Issue[];
  path: Path;
  length: number; cost: number; minRadius: number; maxSlope: number;
  structure: Interval[];
  crossings: Crossing[];
  /** Range kept after trimming stubs, and what each end joins. */
  s0: number; s1: number;
  from?: Target; to?: Target;
  joints: number[];
}

/** Joins the curves of a draft into one path at height zero. */
function flatPath(curves: Cubic[]): { path: Path; joints: number[] } {
  const pts: PathPoint[] = [], joints = [0];
  let off = 0, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  curves.forEach((c, i) => {
    const p = buildPath(c, [0, 0]);
    for (const q of i ? p.pts.slice(1) : p.pts) pts.push({ ...q, s: q.s + off });
    off += p.length; joints.push(off);
    minX = Math.min(minX, p.minX); maxX = Math.max(maxX, p.maxX); minZ = Math.min(minZ, p.minZ); maxZ = Math.max(maxZ, p.maxZ);
  });
  return { path: { pts, length: off, minX, maxX, minZ, maxZ }, joints };
}

/** pathAt assumes even spacing, which a chain of curves does not have. */
export function chainAt(path: Path, s: number): PathPoint {
  const p = path.pts;
  let lo = 0, hi = p.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p[m]!.s <= s) lo = m; else hi = m; }
  const a = p[lo]!, b = p[hi]!, f = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s || 1)));
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, s, tx: b.tx * f + a.tx * (1 - f), tz: b.tz * f + a.tz * (1 - f) };
}

function resolve(net: Network, snap: EndSnap | undefined, p: P2): Target | undefined {
  if (!snap) return undefined;
  if (snap.kind === 'node') return net.nodes.has(snap.id) ? { node: snap.id } : undefined;
  const seg = net.segs.get(snap.id);
  if (!seg) return undefined;
  const path = pathOf(seg), { s } = nearestOnPath(path, p);
  if (s < NEAR) return { node: seg.a };
  if (s > path.length - NEAR) return { node: seg.b };
  return { seg: seg.id, s };
}

const targetY = (net: Network, t: Target) => 'node' in t ? net.nodes.get(t.node)!.y : pathAt(pathOf(net.segs.get(t.seg)!), t.s).y;
const touches = (t: Target | undefined, seg: Segment) =>
  !!t && ('node' in t ? seg.a === t.node || seg.b === t.node : t.seg === seg.id);

function findCrossings(net: Network, path: Path, from: Target | undefined, to: Target | undefined): Crossing[] {
  const out: Crossing[] = [], seen = new Set<number>(), L = path.length;
  if (from && 'node' in from) seen.add(from.node);
  if (to && 'node' in to) seen.add(to.node);
  const addNode = (id: number) => {
    if (seen.has(id)) return;
    seen.add(id);
    const n = net.nodes.get(id)!, { s } = nearestOnPath(path, n), t = chainAt(path, s);
    let angle = 90;
    for (const a of armsOf(net, id)) angle = Math.min(angle, (Math.acos(Math.min(1, Math.abs(a.dx * t.tx + a.dz * t.tz))) * 180) / Math.PI);
    // Running straight through the end of an existing road simply extends it.
    out.push({ s, x: n.x, z: n.z, y: n.y, target: { node: id }, angle, action: 'join' });
  };
  for (const seg of net.segs.values()) {
    const B = pathOf(seg);
    for (const h of crossings(path, B)) {
      if (h.sA < 14 && touches(from, seg)) continue;
      if (h.sA > L - 14 && touches(to, seg)) continue;
      if (h.sB < NEAR) addNode(seg.a);
      else if (h.sB > B.length - NEAR) addNode(seg.b);
      else out.push({ s: h.sA, x: h.x, z: h.z, y: pathAt(B, h.sB).y, target: { seg: seg.id, s: h.sB }, angle: h.angle, action: 'join' });
    }
  }
  for (const n of net.nodes.values()) {
    if (seen.has(n.id) || n.x < path.minX - 8 || n.x > path.maxX + 8 || n.z < path.minZ - 8 || n.z > path.maxZ + 8) continue;
    if (nearestOnPath(path, n).d < 8) addNode(n.id);
  }
  return out.sort((a, b) => a.s - b.s);
}

function slopeInto(net: Network, t: Target | undefined, dir: 1 | -1): number | undefined {
  if (!t || !('node' in t)) return undefined;
  const arms = armsOf(net, t.node);
  return arms.length === 1 ? -arms[0]!.slope * dir : undefined;
}

export function planRoute(net: Network, terrain: Terrain, draft: Draft): Plan {
  const type = ROAD_TYPES[draft.type], half = halfWidth(draft.type);
  const { path: flat, joints } = flatPath(draft.curves);
  const L = flat.length, first = flat.pts[0]!, last = flat.pts[flat.pts.length - 1]!;
  const issues: Issue[] = [];
  let from = resolve(net, draft.start.snap, first), to = resolve(net, draft.end.snap, last);
  const xs = findCrossings(net, flat, from, to);

  // --- Heights ---
  const G = groundProfile(flat.pts as PathPoint[], terrain, type.maxGrade * 0.8);
  const gAt = (s: number) => {
    const p = flat.pts;
    let lo = 0, hi = p.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p[m]!.s <= s) lo = m; else hi = m; }
    return G[lo]! + (G[hi]! - G[lo]!) * Math.min(1, Math.max(0, (s - p[lo]!.s) / (p[hi]!.s - p[lo]!.s || 1)));
  };
  const y0 = from ? targetY(net, from) : groundLevel(terrain, first.x, first.z) + draft.start.h;
  const y1 = to ? targetY(net, to) : groundLevel(terrain, last.x, last.z) + draft.end.h;
  const o0 = y0 - G[0]!, o1 = y1 - G[G.length - 1]!;
  const absolute = Math.abs(o0) > 2.5 && Math.abs(o1) > 2.5 && o0 * o1 > 0;
  const base = absolute ? () => 0 : gAt;
  const ends: Pin[] = [{ s: 0, y: y0, slope: slopeInto(net, from, 1) }, { s: L, y: y1, slope: slopeInto(net, to, -1) }];
  const surface = (inner: Pin[]) => {
    const pins = [ends[0]!, ...inner.filter((p) => p.s > 1 && p.s < L - 1), ends[1]!].map((p) => ({ ...p, y: p.y - base(p.s) }));
    const all = absolute ? pins : withRamps(pins, type.maxGrade);
    return (s: number) => base(s) + throughPins(all, s);
  };
  let inner: Pin[] = [];
  if (draft.midH !== null) {
    const m = chainAt(flat, L / 2);
    inner.push({ s: L / 2, y: groundLevel(terrain, m.x, m.z) + draft.midH });
  }
  let yAt = surface(inner);
  const fix: Pin[] = [];
  if (draft.cross === 'join') {
    for (const x of xs) if (Math.abs(yAt(x.s) - x.y) <= 2.5) fix.push({ s: x.s, y: x.y });
  } else {
    const sign = draft.cross === 'over' ? 1 : -1;
    if (xs.some((x) => (yAt(x.s) - x.y) * sign < CLEARANCE)) {
      // Every crossing gets its own pin, so clearing one can never spoil another. Close ones share a level.
      const want = xs.map((x) => Math.max((x.y + LIFT * sign) * sign, yAt(x.s) * sign));
      xs.forEach((x, i) => {
        if (fix.length && x.s - fix[fix.length - 1]!.s < 0.5) return;
        fix.push({ s: x.s, y: sign * Math.max(...want.filter((_, k) => Math.abs(xs[k]!.s - x.s) < 30 || k === i)) });
      });
    }
  }
  if (fix.length) {
    inner = inner.filter((m) => fix.every((f) => Math.abs(f.s - m.s) > 40));
    inner = [...inner, ...fix].sort((a, b) => a.s - b.s);
    yAt = surface(inner);
  }
  // A road heading underwater goes properly beneath the bed.
  const wet: { s0: number; s1: number; bed: number }[] = [];
  flat.pts.forEach((p, i) => {
    const h = terrain.heightAt(p.x, p.z);
    if (h >= 0.6 || yAt(p.s) > WATER_CLEARANCE - 3) return;
    const w = wet[wet.length - 1], prev = flat.pts[i - 1];
    if (w && prev && w.s1 === prev.s) { w.s1 = p.s; w.bed = Math.min(w.bed, h); } else wet.push({ s0: p.s, s1: p.s, bed: h });
  });
  if (wet.length) {
    const deep = wet.flatMap((w) => [{ s: w.s0, y: w.bed - TUNNEL_AT - 0.5 }, { s: Math.max(w.s1, w.s0 + 1), y: w.bed - TUNNEL_AT - 0.5 }]);
    inner = [...inner.filter((p) => wet.every((w) => p.s < w.s0 - 5 || p.s > w.s1 + 5)), ...deep].sort((a, b) => a.s - b.s);
    yAt = surface(inner);
  }
  const path: Path = { ...flat, pts: flat.pts.map((p) => ({ ...p, y: yAt(p.s) })) };
  if (path.pts.some((p) => { const h = terrain.heightAt(p.x, p.z); return h < 0.3 && p.y < 2 && p.y > h - 5; })) {
    issues.push({ level: 'block', code: 'water', text: 'This dips into the water. Raise it into a bridge or lower it into a tunnel.' });
  }

  // --- Crossings ---
  for (const x of xs) {
    const d = yAt(x.s) - x.y;
    x.action = Math.abs(d) < JOIN_GAP ? 'join' : Math.abs(d) < CLEARANCE - 0.01 ? 'clash' : d > 0 ? 'over' : 'under';
  }
  // A short stub past a junction is trimmed off, so the road ends at the junction.
  let s0 = 0, s1 = L;
  const joins = xs.filter((x) => x.action === 'join');
  if (!from && joins[0] && joins[0].s < 12) { const x = joins.shift()!; s0 = x.s; from = x.target; }
  if (!to && joins.length && L - joins[joins.length - 1]!.s < 12) { const x = joins.pop()!; s1 = x.s; to = x.target; }

  for (const x of xs) {
    if (x.action === 'clash') {
      issues.push({ level: 'block', code: 'clearance', text: `Only ${Math.abs(yAt(x.s) - x.y).toFixed(1)} m from another road. Pass over it or under it.`, s0: x.s - 15, s1: x.s + 15 });
    }
  }
  const sharp = (s: number) => issues.push({ level: 'block', code: 'angle', text: `Roads meet too sharply. Keep at least ${MIN_ANGLE}° between them.`, s0: s - 20, s1: s + 20 });
  for (const x of joins) {
    if ('node' in x.target) {
      const arms = armsOf(net, x.target.node);
      if (arms.length + 2 > MAX_ARMS) issues.push({ level: 'block', code: 'arms', text: `A junction can have ${MAX_ARMS} roads at most.` });
      if (x.angle < MIN_ANGLE) sharp(x.s);
    } else if (x.angle < MIN_ANGLE) sharp(x.s);
  }
  const endCheck = (t: Target | undefined, s: number, dir: 1 | -1) => {
    if (!t) return;
    const p = chainAt(path, s), dx = p.tx * dir, dz = p.tz * dir, cosLim = Math.cos((MIN_ANGLE * Math.PI) / 180);
    if ('node' in t) {
      const arms = armsOf(net, t.node);
      if (arms.length + 1 > MAX_ARMS) issues.push({ level: 'block', code: 'arms', text: `A junction can have ${MAX_ARMS} roads at most.` });
      if (arms.some((a) => a.dx * dx + a.dz * dz > cosLim)) sharp(s);
    } else {
      const q = pathAt(pathOf(net.segs.get(t.seg)!), t.s);
      if (Math.abs(q.tx * dx + q.tz * dz) > cosLim) sharp(s);
    }
  };
  endCheck(from, s0, 1);
  endCheck(to, s1, -1);

  // --- Shape ---
  if (s1 - s0 < 12) issues.push({ level: 'block', code: 'short', text: 'Too short. Drag a little further.' });
  let rad = Infinity;
  draft.curves.forEach((c, i) => {
    const r = minRadius(c);
    rad = Math.min(rad, r);
    if (r < type.minRadius) issues.push({ level: 'block', code: 'radius', text: `Curve is ${Math.round(r)} m. ${type.name} needs ${type.minRadius} m or wider.`, s0: joints[i], s1: joints[i + 1] });
  });
  if (path.pts.some((p) => Math.abs(p.x) > CITY_HALF || Math.abs(p.z) > CITY_HALF)) issues.push({ level: 'block', code: 'bounds', text: 'This crosses the city edge. Move it back inside the glowing line.' });
  let steep = 0, steepAt = 0;
  for (let i = 1; i < path.pts.length; i++) {
    const a = path.pts[i - 1]!, b = path.pts[i]!, g = Math.abs(b.y - a.y) / (b.s - a.s || 1);
    if (g > steep) { steep = g; steepAt = a.s; }
  }
  if (steep > type.maxGrade * 1.02) {
    const more = Math.ceil((L * (steep / type.maxGrade - 1)) / 10) * 10;
    issues.push({ level: 'warn', code: 'steep', text: `Steep: ${(steep * 100).toFixed(0)}% slope. ${more < 2000 ? `About ${more} m more length would ease it.` : 'Lower it, or use a spiral.'}`, s0: steepAt - 25, s1: steepAt + 25 });
  }
  for (const h of crossings(path, path)) {
    if (h.sB - h.sA < 20 || (h.sA < 1 && h.sB > L - 1)) continue;
    if (Math.abs(yAt(h.sA) - yAt(h.sB)) < CLEARANCE) {
      issues.push({ level: 'block', code: 'self', text: 'The road crosses itself. Climb more between loops.', s0: h.sB - 15, s1: h.sB + 15 });
      break;
    }
  }

  // --- Too close to a road it does not join ---
  const cuts = new Map<number, number[]>();
  for (const t of [from, to, ...joins.map((j) => j.target)]) {
    if (t && 'seg' in t) cuts.set(t.seg, [...(cuts.get(t.seg) ?? []), t.s]);
  }
  const allJoins = [...joins, ...(from ? [{ s: s0, target: from }] : []), ...(to ? [{ s: s1, target: to }] : [])].sort((a, b) => a.s - b.s);
  const tooClose = allJoins.some((j, i) => i > 0 && j.s - allJoins[i - 1]!.s < 12)
    || [...cuts.values()].some((l) => l.sort((a, b) => a - b).some((v, i) => i > 0 && v - l[i - 1]! < 14));
  if (tooClose && s1 - s0 >= 12) issues.push({ level: 'block', code: 'close', text: 'Junctions are too close together.' });
  search: for (const seg of net.segs.values()) {
    const B = pathOf(seg), w = half + halfWidth(seg.type), free = w / Math.sin((MIN_ANGLE * Math.PI) / 180) + 8;
    if (B.minX > path.maxX + w || B.maxX < path.minX - w || B.minZ > path.maxZ + w || B.maxZ < path.minZ - w) continue;
    const near = allJoins.filter((j) => touches(j.target, seg)).map((j) => j.s);
    for (const p of path.pts) {
      if (p.s < s0 || p.s > s1 || near.some((s) => Math.abs(s - p.s) < free)) continue;
      if (p.x < B.minX - w || p.x > B.maxX + w || p.z < B.minZ - w || p.z > B.maxZ + w) continue;
      const n = nearestOnPath(B, p);
      if (n.d < w && Math.abs(pathAt(B, n.s).y - p.y) < CLEARANCE - 0.7 && !xs.some((x) => x.action !== 'join' && Math.abs(x.s - p.s) < free)) {
        // Meeting another road's shared junction from the side is judged by the angle rule instead.
        const nodeNear = [seg.a, seg.b].some((id) => allJoins.some((j) => 'node' in j.target && j.target.node === id && Math.abs(j.s - p.s) < free));
        if (nodeNear) continue;
        issues.push({ level: 'block', code: 'overlap', text: 'Too close to another road. Move it away, or pass over or under.', s0: p.s - 15, s1: p.s + 30 });
        break search;
      }
    }
  }

  const forced = xs.filter((x) => x.action === 'over').map((x) => ({ s: x.s, r: 20 }));
  const structure = structureOf(path, terrain, forced, xs.filter((x) => x.action === 'under' && terrain.heightAt(x.x, x.z) - yAt(x.s) > TUNNEL_AT).map((x) => x.s));
  const cost = structure.reduce((c, i) => c + (i.s1 - i.s0) * type.cost * COST_FACTOR[i.kind], 0);
  return {
    ok: !issues.some((i) => i.level === 'block'), draft, issues, path, length: s1 - s0, cost, minRadius: rad, maxSlope: steep,
    structure, crossings: xs, s0, s1, from, to, joints,
  };
}

/** Changes roads to another type where they stand, or says why that cannot be done. */
export function retype(net: Network, ids: readonly number[], type: RoadTypeId): { net: Network } | { why: string } {
  const t = ROAD_TYPES[type], mine = new Set(ids), segs = new Map(net.segs);
  for (const id of ids) {
    const s = net.segs.get(id);
    if (!s || s.type === type) continue;
    const r = minRadius(s.c), path = pathOf(s);
    if (r < t.minRadius) return { why: `This road curves at ${Math.round(r)} m. ${t.name} needs ${t.minRadius} m or wider.` };
    for (const o of net.segs.values()) {
      if (mine.has(o.id) || o.a === s.a || o.a === s.b || o.b === s.a || o.b === s.b) continue;
      const B = pathOf(o), w = halfWidth(type) + halfWidth(o.type);
      if (B.minX > path.maxX + w || B.maxX < path.minX - w || B.minZ > path.maxZ + w || B.maxZ < path.minZ - w) continue;
      if (path.pts.some((p) => { const n = nearestOnPath(B, p); return n.d < w && Math.abs(pathAt(B, n.s).y - p.y) < CLEARANCE - 0.7; })) return { why: `No room for ${/^[aeiou]/i.test(t.name) ? 'an' : 'a'} ${t.name.toLowerCase()} here. Another road is too close.` };
    }
    segs.set(id, { ...s, type });
  }
  return { net: { ...net, segs } };
}

function resample(ys: readonly number[], f0: number, f1: number, len: number): number[] {
  const n = Math.max(2, Math.ceil(len / 6));
  return Array.from({ length: n + 1 }, (_, i) => sampleYs(ys, f0 + ((f1 - f0) * i) / n));
}

/** Shifts a height profile so that it starts and ends exactly at the given heights. */
function pinYs(ys: number[], a: number, b: number): number[] {
  const da = a - ys[0]!, db = b - ys[ys.length - 1]!, n = ys.length - 1;
  return ys.map((y, i) => y + da + ((db - da) * i) / n);
}

/** Builds a plan into a new network. The plan must be ok and made against this same network. */
export function commit(net: Network, plan: Plan): Network {
  if (!plan.ok) throw new Error('Cannot build a plan that has blocking issues');
  const nodes = new Map(net.nodes), segs = new Map(net.segs);
  let next = net.nextId;
  const addNode = (p: { x: number; y: number; z: number }): NetNode => {
    const n = { id: next++, x: p.x, y: p.y, z: p.z };
    nodes.set(n.id, n);
    return n;
  };
  const cuts = new Map<number, { s: number; node: NetNode }[]>();
  const nodeFor = (t: Target): NetNode => {
    if ('node' in t) return nodes.get(t.node)!;
    const n = addNode(pathAt(pathOf(net.segs.get(t.seg)!), t.s));
    cuts.set(t.seg, [...(cuts.get(t.seg) ?? []), { s: t.s, node: n }]);
    return n;
  };

  const { path, s0, s1, draft } = plan;
  const stops: { s: number; node: NetNode }[] = [{ s: s0, node: plan.from ? nodeFor(plan.from) : addNode(chainAt(path, s0)) }];
  const mids = plan.crossings.filter((x) => x.action === 'join' && x.s > s0 + 1e-6 && x.s < s1 - 1e-6).map((x) => ({ s: x.s, node: nodeFor(x.target) }));
  stops.push(...mids);
  const last = { s: s1, node: plan.to ? nodeFor(plan.to) : addNode(chainAt(path, s1)) };
  for (const j of plan.joints.slice(1, -1)) {
    if (j > s0 + NEAR && j < s1 - NEAR && mids.every((m) => Math.abs(m.s - j) > NEAR)) stops.push({ s: j, node: addNode(chainAt(path, j)) });
  }
  stops.push(last);
  stops.sort((a, b) => a.s - b.s);

  for (const [id, list] of cuts) {
    const seg = net.segs.get(id)!, arc = new Arc(seg.c), len = arc.length;
    const at = [{ s: 0, node: nodes.get(seg.a)! }, ...list.sort((a, b) => a.s - b.s), { s: len, node: nodes.get(seg.b)! }];
    segs.delete(id);
    for (let i = 1; i < at.length; i++) {
      const p = at[i - 1]!, q = at[i]!;
      const ys = pinYs(resample(seg.ys, p.s / len, q.s / len, q.s - p.s), p.node.y, q.node.y);
      segs.set(next, { ...seg, id: next++, a: p.node.id, b: q.node.id, c: pinEnds(subCurve(seg.c, arc.tAt(p.s), arc.tAt(q.s)), p.node, q.node), ys });
    }
  }
  for (let i = 1; i < stops.length; i++) {
    const p = stops[i - 1]!, q = stops[i]!, mid = (p.s + q.s) / 2;
    let k = 0;
    while (k < draft.curves.length - 1 && mid > plan.joints[k + 1]!) k++;
    const c = draft.curves[k]!, arc = new Arc(c), off = plan.joints[k]!;
    const sub = subCurve(c, arc.tAt(p.s - off), arc.tAt(q.s - off));
    const n = Math.max(2, Math.ceil((q.s - p.s) / 6));
    const ys = Array.from({ length: n + 1 }, (_, j) => chainAt(path, p.s + ((q.s - p.s) * j) / n).y);
    segs.set(next, {
      id: next++, mode: 'road', type: draft.type, bridge: draft.bridge, a: p.node.id, b: q.node.id,
      c: pinEnds(sub, p.node, q.node), ys: pinYs(ys, p.node.y, q.node.y),
    });
  }
  return { nodes, segs, nextId: next };
}

/** Junctions at the ends of a road just built where it can merge into a road instead of meeting it. */
export function mergeable(net: Network, plan: Plan, built: Network): number[] {
  const out: number[] = [];
  for (const t of [plan.from, plan.to]) {
    if (!t) continue;
    const p = 'node' in t ? net.nodes.get(t.node)! : pathAt(pathOf(net.segs.get(t.seg)!), t.s);
    const n = 'node' in t ? built.nodes.get(t.node) : [...built.nodes.values()].find((q) => !net.nodes.has(q.id) && Math.hypot(q.x - p.x, q.z - p.z) < 0.05);
    if (n && mergeFit(armViews(built, n.id))) out.push(n.id);
  }
  return out;
}

/** Convenience used by the starter map and tests. */
export function build(net: Network, terrain: Terrain, d: Partial<Draft> & Pick<Draft, 'curves'>): Network {
  const plan = planRoute(net, terrain, { type: 'street', bridge: 'auto', start: { h: 0 }, end: { h: 0 }, midH: null, cross: 'join', ...d });
  if (!plan.ok) throw new Error(plan.issues.map((i) => i.text).join(' '));
  return commit(net, plan);
}

