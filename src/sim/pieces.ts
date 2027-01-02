import type { Cubic, P2 } from './curve';
import { junctionOf, fitRing, type Control } from './junction';
import { armsOf, nearestOnPath, pathAt, pathOf, setControl, type Network } from './network';
import { commit, planRoute, type CrossMode, type EndSnap, type Plan } from './plan';
import { kindOf, type RoadTypeId } from './roadTypes';
import type { Terrain } from './terrain';

/** A road in a piece's own frame: x along its axis, z to the right. */
interface Road { type: RoadTypeId; pts: readonly (readonly [number, number])[]; cross?: CrossMode; /** The road that an existing highway can stand in for. */ base?: boolean }
export interface PieceSpec {
  readonly id: string; readonly name: string; readonly hint: string;
  /** Roads meeting at the centre, as angles in degrees. */
  readonly arms?: { readonly type: RoadTypeId; readonly length: number; readonly at: readonly number[] };
  readonly control?: Control;
  readonly roads?: readonly Road[];
  /** Junctions to put under signals, in the piece's frame. */
  readonly signals?: readonly (readonly [number, number])[];
}

const line = (a: readonly [number, number], b: readonly [number, number]): Road['pts'] => [a, [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3], [a[0] + ((b[0] - a[0]) * 2) / 3, a[1] + ((b[1] - a[1]) * 2) / 3], b];
const spin = (r: Road, turns: number): Road => ({ ...r, pts: r.pts.map(([x, z]) => { for (let i = 0; i < turns; i++) [x, z] = [-z, x]; return [x, z] as const; }) });
/** Part of a circle as smooth curves. */
function arc(cx: number, cz: number, r: number, a0: number, a1: number, n: number): Road['pts'] {
  const out: [number, number][] = [], d = (a1 - a0) / n, k = (4 / 3) * Math.tan(d / 4) * r;
  for (let i = 0; i < n; i++) {
    const p = a0 + d * i, q = p + d, P = [cx + Math.cos(p) * r, cz + Math.sin(p) * r] as const, Q = [cx + Math.cos(q) * r, cz + Math.sin(q) * r] as const;
    if (!i) out.push([P[0], P[1]]);
    out.push([P[0] - Math.sin(p) * k, P[1] + Math.cos(p) * k], [Q[0] + Math.sin(q) * k, Q[1] - Math.cos(q) * k], [Q[0], Q[1]]);
  }
  return out;
}

// Highway exit: four ramps between a highway and an avenue that flies over it. Traffic keeps left.
const L = 210, D = 82;
const exits: Road[] = [
  { type: 'ramp', pts: [[-L, 0], [-L + 80, -48], [-95, -D], [0, -D]] }, { type: 'ramp', pts: [[0, -D], [95, -D], [L - 80, -48], [L, 0]] },
  { type: 'ramp', pts: [[L, 0], [L - 80, 48], [95, D], [0, D]] }, { type: 'ramp', pts: [[0, D], [-95, D], [-L + 80, 48], [-L, 0]] },
];
// Cloverleaf: loops for right turns, outer curves for left turns.
const R = 46, LEAVE = (37 * Math.PI) / 180, C = R * Math.cos(LEAVE), E = 230;
const loop: Road = { type: 'ramp', pts: arc(C, -C, R, Math.PI / 2 - LEAVE, -Math.PI + LEAVE, 4) };
const outer: Road = { type: 'ramp', pts: [[-E, 0], [-E + 85, -56], [-56, -E + 85], [0, -E]] };

const RIGHT = [0, 180, 90, 270] as const;
export const PIECES: readonly PieceSpec[] = [
  { id: 'tee', name: 'T-junction', hint: 'A side street joins a main one', arms: { type: 'street', length: 70, at: [0, 180, 90] } },
  { id: 'cross', name: 'Crossroads', hint: 'Four streets, the side ones give way', arms: { type: 'street', length: 70, at: RIGHT }, control: { kind: 'giveway' } },
  { id: 'signals', name: 'Signals', hint: 'Two avenues with traffic signals', arms: { type: 'avenue', length: 100, at: RIGHT }, control: { kind: 'signals' } },
  { id: 'ring', name: 'Roundabout', hint: 'Four streets round a garden island', arms: { type: 'street', length: 85, at: RIGHT }, control: { kind: 'roundabout' } },
  { id: 'bigring', name: 'Big circle', hint: 'Four avenues round a large island', arms: { type: 'avenue', length: 120, at: RIGHT }, control: { kind: 'roundabout' } },
  { id: 'five', name: 'Five-way', hint: 'Five streets round one circle', arms: { type: 'street', length: 90, at: [0, 72, 144, 216, 288] }, control: { kind: 'roundabout' } },
  { id: 'exit', name: 'Highway exit', hint: 'An avenue over a highway, with four ramps', roads: [{ type: 'highway', pts: line([-330, 0], [330, 0]), base: true }, { type: 'avenue', pts: line([0, -260], [0, 260]), cross: 'over' }, ...exits], signals: [[0, -D], [0, D]] },
  { id: 'clover', name: 'Cloverleaf', hint: 'Two highways, every turn without stopping', roads: [{ type: 'highway', pts: line([-340, 0], [340, 0]), base: true }, { type: 'highway', pts: line([0, -340], [0, 340]), cross: 'over' }, ...[0, 1, 2, 3].map((k) => spin(outer, k)), ...[0, 1, 2, 3].map((k) => spin(loop, k))] },
];

export interface PiecePlan {
  spec: PieceSpec; x: number; z: number; rot: number;
  ok: boolean; why: string | null; cost: number;
  /** The new roads, for drawing. Empty when only the control of a junction changes. */
  roads: Plan[]; net: Network;
  /** What it was placed on. */
  on: 'land' | 'road' | 'junction';
}

const near = (a: number, b: number) => Math.abs(((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
const nodeAt = (net: Network, p: P2, r: number) => { let best = r, out: number | null = null; for (const n of net.nodes.values()) { const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < best) { best = d; out = n.id; } } return out; };
function segAt(net: Network, p: P2, r: number, only?: RoadTypeId): { id: number; s: number; d: number } | null {
  let out: { id: number; s: number; d: number } | null = null;
  for (const s of net.segs.values()) {
    if (only && kindOf(s.type) !== only) continue;
    const q = pathOf(s);
    if (p.x < q.minX - r || p.x > q.maxX + r || p.z < q.minZ - r || p.z > q.maxZ + r) continue;
    const n = nearestOnPath(q, p);
    if (n.d < (out?.d ?? r)) out = { id: s.id, ...n };
  }
  return out;
}

/** Works out a ready-made junction at a place, fitted to any road or junction already there. */
export function planPiece(net0: Network, terrain: Terrain, spec: PieceSpec, at: P2, turn: number, snap = true): PiecePlan {
  let net = net0, x = at.x, z = at.z, rot = turn, on: PiecePlan['on'] = 'land', why: string | null = null, cost = 0;
  const roads: Plan[] = [];
  const world = ([u, v]: readonly [number, number]): P2 => ({ x: x + Math.cos(rot) * u - Math.sin(rot) * v, z: z + Math.sin(rot) * u + Math.cos(rot) * v });
  const add = (type: RoadTypeId, curves: Cubic[], cross: CrossMode, start?: EndSnap, end?: EndSnap): boolean => {
    const p = planRoute(net, terrain, { type, bridge: 'auto', curves, start: { h: 0, ...(start && { snap: start }) }, end: { h: 0, ...(end && { snap: end }) }, midH: null, cross });
    roads.push(p); cost += p.cost;
    if (!p.ok) { why ??= p.issues.find((i) => i.level === 'block')!.text; return false; }
    net = commit(net, p, 'own');
    return true;
  };
  /** A loose end nearby that this end should meet. */
  const loose = (p: P2, reach: number): number | null => { let best = reach, out: number | null = null; for (const n of net0.nodes.values()) { const d = Math.hypot(n.x - p.x, n.z - p.z); if (d < best && net.nodes.has(n.id) && armsOf(net, n.id).length === 1) { best = d; out = n.id; } } return out; };

  if (spec.arms) {
    let node: number | null = null, seg: ReturnType<typeof segAt> = null, have: number[] = [];
    if (snap && (node = nodeAt(net, at, 26)) !== null) {
      const n = net.nodes.get(node)!;
      x = n.x; z = n.z; on = 'junction'; have = armsOf(net, node).map((a) => Math.atan2(a.dz, a.dx));
    } else if (snap && (seg = segAt(net, at, 24))) {
      const q = pathAt(pathOf(net.segs.get(seg.id)!), seg.s);
      x = q.x; z = q.z; on = 'road'; have = [Math.atan2(q.tz, q.tx), Math.atan2(-q.tz, -q.tx)];
    }
    const angles = spec.arms.at.map((d) => (d * Math.PI) / 180);
    if (have.length) {
      // Turn the piece so that one of its roads lies along a road already here.
      let best = Infinity;
      const ways = have.flatMap((h) => angles.map((a) => h - a));
      const lost = (r: number) => have.filter((h) => !angles.some((a) => near(a + r, h) < 0.45)).length;
      for (const r of ways) { const v = near(r, turn) + lost(r) * 4; if (v < best) { best = v; rot = r; } }
    }
    let start: EndSnap | undefined = node !== null ? { kind: 'node', id: node } : seg ? { kind: 'seg', id: seg.id } : undefined;
    const c = { x, z };
    for (const a of angles) {
      if (have.some((h) => near(h, a + rot) < 0.7)) continue;
      const dir = { x: Math.cos(a + rot), z: Math.sin(a + rot) }, len = spec.arms.length, far = { x: x + dir.x * len, z: z + dir.z * len }, meet = snap ? loose(far, 38) : null, m = meet !== null && meet !== node ? net.nodes.get(meet)! : null;
      const end = m ?? far, d = Math.hypot(end.x - x, end.z - z) / 3, back = m ? armsOf(net, m.id)[0]! : null;
      const curve = (soft: boolean): Cubic => [c, { x: x + dir.x * d, z: z + dir.z * d }, soft && back ? { x: end.x - back.dx * d, z: end.z - back.dz * d } : { x: end.x - dir.x * d, z: end.z - dir.z * d }, { x: end.x, z: end.z }];
      if (!add(spec.arms.type, [curve(true)], 'join', start, m ? { kind: 'node', id: m.id } : undefined)) continue;
      const id = nodeAt(net, c, 12);
      if (id !== null) start = { kind: 'node', id };
    }
    const id = nodeAt(net, c, 12);
    if (id !== null && spec.control && !why) {
      net = setControl(net, id, spec.control);
      const n = net.nodes.get(id)!, j = junctionOf(net, n);
      if (spec.control.kind === 'roundabout' && !j.ring) { const f = fitRing(net, n, j.arms); why = 'why' in f ? f.why : 'A roundabout does not fit here.'; }
    }
    if (!why && !roads.length && !spec.control) why = 'These roads already meet here.';
  } else {
    // Use a highway that is already there as the main road of an interchange.
    const seg = snap ? segAt(net, at, 60, 'highway') : null;
    if (seg) {
      const q = pathAt(pathOf(net.segs.get(seg.id)!), seg.s), a = Math.atan2(q.tz, q.tx);
      x = q.x; z = q.z; on = 'road'; rot = near(a, turn) < Math.PI / 2 ? a : a + Math.PI;
    }
    for (const r of spec.roads!) {
      if (seg && r.base) continue;
      const pts = r.pts.map(world), last = pts.length - 1, ramp = r.type === 'ramp';
      const grip = (i: number): EndSnap | undefined => {
        if (!ramp) { const n = snap ? loose(pts[i]!, 60) : null; if (n === null) return undefined; pts[i] = { ...net.nodes.get(n)! }; return { kind: 'node', id: n }; }
        const n = nodeAt(net, pts[i]!, 14);
        if (n !== null) { pts[i] = { ...net.nodes.get(n)! }; return { kind: 'node', id: n }; }
        const s = segAt(net, pts[i]!, 30);
        if (!s) { why ??= 'The highway here is too short or bends too much for this.'; return undefined; }
        const q = pathAt(pathOf(net.segs.get(s.id)!), s.s);
        pts[i] = { x: q.x, z: q.z };
        return { kind: 'seg', id: s.id };
      };
      const s = grip(0), e = grip(last), curves: Cubic[] = [];
      for (let i = 0; i < last; i += 3) curves.push([pts[i]!, pts[i + 1]!, pts[i + 2]!, pts[i + 3]!].map((p) => ({ x: p.x, z: p.z })) as unknown as Cubic);
      add(r.type, curves, r.cross ?? 'join', s, e);
    }
    if (!why) for (const p of spec.signals ?? []) { const id = nodeAt(net, world(p), 12); if (id !== null) net = setControl(net, id, { kind: 'signals' }); }
  }
  return { spec, x, z, rot, ok: why === null, why, cost, roads, net, on };
}
