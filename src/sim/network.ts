import type { Keep } from './meet';
import { Arc, evalC, minRadius, tangentC, type Cubic, type P2, type P3 } from './curve';
import type { Control } from './junction';
import { kindOf, type BridgeStyle, type RoadTypeId } from './roadTypes';

export interface NetNode extends P3 { readonly id: number; /** How traffic is controlled here, when the player has chosen. */ readonly ctl?: Control }

/** Immutable. `mode` leaves room for rail, metro and other networks. */
/** A charge for using a road. `fee` is what a car pays, in rupees; `tag` lets vehicles pay without stopping; `at` is how far along the gate stands, 0 to 1. */
export interface Toll { readonly fee: number; readonly tag: boolean; readonly at: number }

export interface Segment {
  readonly id: number;
  readonly mode: 'road';
  readonly type: RoadTypeId;
  readonly a: number;
  readonly b: number;
  readonly c: Cubic;
  /** Surface heights at equal steps of arc length from a to b. */
  readonly ys: readonly number[];
  readonly bridge: BridgeStyle;
  /** Buildings this road passes through or rests on. */
  readonly keep?: readonly Keep[];
  readonly toll?: Toll;
  /** Built by the player, rather than there from the start. */
  readonly own?: true;
  /** A back lane the town opened for itself. */
  readonly auto?: true;
}

/** Never mutated after it is built, so undo can simply keep old ones. */
export interface Network {
  readonly nodes: ReadonlyMap<number, NetNode>;
  readonly segs: ReadonlyMap<number, Segment>;
  readonly nextId: number;
}

export const emptyNetwork = (): Network => ({ nodes: new Map(), segs: new Map(), nextId: 1 });

export interface PathPoint extends P3 { s: number; tx: number; tz: number }

/** A segment sampled finely enough to draw and measure. */
export interface Path {
  readonly pts: readonly PathPoint[];
  readonly length: number;
  readonly minX: number; readonly maxX: number; readonly minZ: number; readonly maxZ: number;
}

export function sampleYs(ys: readonly number[], f: number): number {
  const n = ys.length - 1, u = Math.min(n, Math.max(0, f * n)), i = Math.min(n - 1, Math.floor(u));
  return ys[i]! + (ys[i + 1]! - ys[i]!) * (u - i);
}

export function buildPath(c: Cubic, ys: readonly number[]): Path {
  const arc = new Arc(c), L = arc.length;
  const r = Math.max(5, minRadius(c));
  const step = Math.min(8, Math.max(1.5, Math.sqrt(8 * r * 0.04)));
  const n = Math.max(2, Math.ceil(L / step));
  const pts: PathPoint[] = [];
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i <= n; i++) {
    const f = i / n, t = arc.tAt(f * L), p = evalC(c, t), d = tangentC(c, t);
    pts.push({ x: p.x, z: p.z, y: sampleYs(ys, f), s: f * L, tx: d.x, tz: d.z });
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
  }
  return { pts, length: L, minX, maxX, minZ, maxZ };
}

const paths = new WeakMap<Segment, Path>();
export function pathOf(seg: Segment): Path {
  let p = paths.get(seg);
  if (!p) paths.set(seg, (p = buildPath(seg.c, seg.ys)));
  return p;
}

export function pathAt(path: Path, s: number): PathPoint {
  const { pts, length } = path, n = pts.length - 1;
  const u = Math.min(n, Math.max(0, (s / (length || 1)) * n)), i = Math.min(n - 1, Math.floor(u)), f = u - i;
  const a = pts[i]!, b = pts[i + 1]!;
  let tx = a.tx + (b.tx - a.tx) * f, tz = a.tz + (b.tz - a.tz) * f;
  const l = Math.hypot(tx, tz) || 1;
  tx /= l; tz /= l;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, s: Math.min(length, Math.max(0, s)), tx, tz };
}

/** Bounding boxes over runs of path points, so most of a path can be skipped at once. */
interface Block { i0: number; i1: number; x0: number; x1: number; z0: number; z1: number }
const RUN = 8;
const blockCache = new WeakMap<object, Block[]>();
function blocksOf(path: Path): Block[] {
  let b = blockCache.get(path.pts);
  if (!b) {
    b = [];
    for (let i = 0; i < path.pts.length - 1; i += RUN) {
      const k: Block = { i0: i + 1, i1: Math.min(path.pts.length - 1, i + RUN), x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
      for (let j = i; j <= k.i1; j++) {
        const p = path.pts[j]!;
        k.x0 = Math.min(k.x0, p.x); k.x1 = Math.max(k.x1, p.x); k.z0 = Math.min(k.z0, p.z); k.z1 = Math.max(k.z1, p.z);
      }
      b.push(k);
    }
    blockCache.set(path.pts, b);
  }
  return b;
}

export function nearestOnPath(path: Path, p: P2): { s: number; d: number } {
  let best = Infinity, s = 0;
  for (const k of blocksOf(path)) {
    const ox = Math.max(k.x0 - p.x, 0, p.x - k.x1), oz = Math.max(k.z0 - p.z, 0, p.z - k.z1);
    if (ox * ox + oz * oz >= best * best) continue;
    for (let i = k.i0; i <= k.i1; i++) {
      const a = path.pts[i - 1]!, b = path.pts[i]!;
      const dx = b.x - a.x, dz = b.z - a.z;
      const f = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)));
      const d = Math.hypot(a.x + dx * f - p.x, a.z + dz * f - p.z);
      if (d < best) { best = d; s = a.s + (b.s - a.s) * f; }
    }
  }
  return { s, d: best };
}

export interface Arm { seg: Segment; atA: boolean; /** Unit direction leaving the node. */ dx: number; dz: number; slope: number }

const armCache = new WeakMap<Network, Map<number, Arm[]>>();
export function armsOf(net: Network, node: number): readonly Arm[] {
  let m = armCache.get(net);
  if (!m) {
    m = new Map();
    for (const seg of net.segs.values()) {
      const { pts } = pathOf(seg), p = pts[0]!, q = pts[pts.length - 1]!, p1 = pts[1]!, q1 = pts[pts.length - 2]!;
      const add = (id: number, arm: Arm) => { const l = m!.get(id); if (l) l.push(arm); else m!.set(id, [arm]); };
      add(seg.a, { seg, atA: true, dx: p.tx, dz: p.tz, slope: (p1.y - p.y) / (p1.s - p.s) });
      add(seg.b, { seg, atA: false, dx: -q.tx, dz: -q.tz, slope: (q1.y - q.y) / (q.s - q1.s) });
    }
    armCache.set(net, m);
  }
  return m.get(node) ?? [];
}

export interface Hit { sA: number; sB: number; x: number; z: number; /** 0..90 degrees between the two. */ angle: number }

/** Where two paths cross in plan view. */
export function crossings(A: Path, B: Path): Hit[] {
  const out: Hit[] = [];
  if (A.minX > B.maxX || B.minX > A.maxX || A.minZ > B.maxZ || B.minZ > A.maxZ) return out;
  for (const p of blocksOf(A)) for (const q of blocksOf(B)) {
    if (p.x0 <= q.x1 && p.x1 >= q.x0 && p.z0 <= q.z1 && p.z1 >= q.z0) crossRuns(A, B, p, q, out);
  }
  return out;
}

function crossRuns(A: Path, B: Path, p: Block, q: Block, out: Hit[]): void {
  for (let i = p.i0; i <= p.i1; i++) {
    const a = A.pts[i - 1]!, b = A.pts[i]!;
    const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), z0 = Math.min(a.z, b.z), z1 = Math.max(a.z, b.z);
    if (x0 > q.x1 || x1 < q.x0 || z0 > q.z1 || z1 < q.z0) continue;
    for (let j = q.i0; j <= q.i1; j++) {
      const c = B.pts[j - 1]!, d = B.pts[j]!;
      if (Math.min(c.x, d.x) > x1 || Math.max(c.x, d.x) < x0 || Math.min(c.z, d.z) > z1 || Math.max(c.z, d.z) < z0) continue;
      const rx = b.x - a.x, rz = b.z - a.z, qx = d.x - c.x, qz = d.z - c.z, den = rx * qz - rz * qx;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((c.x - a.x) * qz - (c.z - a.z) * qx) / den, u = ((c.x - a.x) * rz - (c.z - a.z) * rx) / den;
      if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      const sA = a.s + (b.s - a.s) * t, sB = c.s + (d.s - c.s) * u;
      if (out.some((h) => Math.abs(h.sA - sA) < 0.5 && Math.abs(h.sB - sB) < 0.5)) continue;
      const cos = Math.abs(rx * qx + rz * qz) / (Math.hypot(rx, rz) * Math.hypot(qx, qz));
      out.push({ sA, sB, x: a.x + rx * t, z: a.z + rz * t, angle: (Math.acos(Math.min(1, cos)) * 180) / Math.PI });
    }
  }
}

const pairCache = new WeakMap<Segment, WeakMap<Segment, Hit[]>>();
/** Crossings between two built segments, remembered because segments never change. */
export function segCrossings(a: Segment, b: Segment): Hit[] {
  const A = pathOf(a), B = pathOf(b);
  if (A.minX > B.maxX || B.minX > A.maxX || A.minZ > B.maxZ || B.minZ > A.maxZ) return [];
  let m = pairCache.get(a);
  if (!m) pairCache.set(a, (m = new WeakMap()));
  let h = m.get(b);
  if (!h) m.set(b, (h = crossings(A, B)));
  return h;
}

/** Removes segments and any node left without a road. */
export function demolish(net: Network, ids: Iterable<number>): Network {
  const segs = new Map(net.segs);
  for (const id of ids) segs.delete(id);
  const used = new Set<number>();
  for (const s of segs.values()) { used.add(s.a); used.add(s.b); }
  const nodes = new Map([...net.nodes].filter(([id]) => used.has(id)));
  return { nodes, segs, nextId: net.nextId };
}

export function restyle(net: Network, id: number, change: Partial<Pick<Segment, 'bridge' | 'toll'>>): Network {
  const old = net.segs.get(id);
  if (!old) return net;
  return { ...net, segs: new Map(net.segs).set(id, { ...old, ...change }) };
}

/** Turns a one-way road round. */
export function reverse(net: Network, ids: readonly number[]): Network {
  const segs = new Map(net.segs);
  for (const id of ids) { const s = segs.get(id); if (s) segs.set(id, { ...s, ...(s.toll && { toll: { ...s.toll, at: 1 - s.toll.at } }), a: s.b, b: s.a, c: [s.c[3], s.c[2], s.c[1], s.c[0]], ys: [...s.ys].reverse() }); }
  return { ...net, segs };
}
/** Whole road that a piece belongs to: follows the same kind straight on through junctions. */
export function roadOf(net: Network, id: number): number[] {
  const first = net.segs.get(id), out = new Set<number>([id]);
  if (!first) return [];
  for (const start of [true, false]) {
    let seg = first, atA = start;
    for (;;) {
      const node = atA ? seg.a : seg.b, arms = armsOf(net, node), me = arms.find((a) => a.seg === seg && a.atA === atA);
      const next = me && arms.filter((a) => a.seg !== seg && kindOf(a.seg.type) === kindOf(seg.type) && a.dx * me.dx + a.dz * me.dz < -0.8).sort((p, q) => p.dx * me.dx + p.dz * me.dz - (q.dx * me.dx + q.dz * me.dz))[0];
      if (!next || out.has(next.seg.id)) break;
      out.add(next.seg.id); seg = next.seg; atA = !next.atA;
    }
  }
  return [...out];
}

export function setControl(net: Network, id: number, ctl: Control): Network {
  const n = net.nodes.get(id);
  return n ? { ...net, nodes: new Map(net.nodes).set(id, { ...n, ctl }) } : net;
}
