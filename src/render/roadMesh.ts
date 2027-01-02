import { laneOffsets, merges, type ArmView, type Junction, type Through } from '../sim/junction';
import { pathAt, pathOf, type Path, type PathPoint, type Segment } from '../sim/network';
import { kindAt, type Interval, type Span } from '../sim/profile';
import { halfWidth, ROAD_TYPES, type RoadType, type RoadTypeId } from '../sim/roadTypes';
import type { Space } from '../sim/space';
import type { Terrain } from '../sim/terrain';
import { Geo, K, type Kind, type V3 } from './geo';

const C = {
  asphalt: 0x6b6c6d, highway: 0x767777, lane: 0x7a746a, paving: 0x9a948a, kerb: 0xb4b0a6, verge: 0x5f5a3d, concrete: 0xb0aca2, pier: 0xa39f95,
  white: 0xf1efe6, yellow: 0xe3b341, grass: 0x66713f, rail: 0xa9adb0, arch: 0x8f3f35, pylon: 0xd2cdc1, cable: 0xdedcd4, dark: 0x17181a, post: 0x4a4f54, wall: 0xaaa596, coping: 0xcbc5b6,
};
export const PARAPET = 0.25;
const KERB = 0.16;

export interface Lamp { x: number; y: number; z: number; rx: number; rz: number }
export interface Part { solid: Geo; marks: Geo; ghost: Geo; /** Openings to cut in the ground, seen from above. */ holes: Geo; lamps: Lamp[] }
const part = (): Part => ({ solid: new Geo(), marks: new Geo(), ghost: new Geo(), holes: new Geo(), lamps: [] });

type Strip = [number, number, number, number, number, Kind];
const at = (p: PathPoint, o: number, h: number): V3 => ({ x: p.x - p.tz * o, y: p.y + h, z: p.z + p.tx * o });

/** Path points between two distances, leaving out ones that add nothing. */
function slices(path: Path, s0: number, s1: number): PathPoint[] {
  const out = [pathAt(path, s0)];
  let slope = NaN;
  for (let i = 1; i < path.pts.length; i++) {
    const p = path.pts[i]!, prev = path.pts[i - 1]!;
    if (p.s <= s0 + 0.5) continue;
    if (p.s >= s1 - 0.5) break;
    const l = out[out.length - 1]!, next = path.pts[i + 1] ?? p;
    const g = (p.y - prev.y) / (p.s - prev.s), g2 = (next.y - p.y) / (next.s - p.s || 1);
    if (Number.isNaN(slope)) slope = g;
    if (l.tx * next.tx + l.tz * next.tz < 0.9995 || Math.abs(g2 - slope) > 0.004 || p.s - l.s > 40) { out.push(p); slope = g2; }
  }
  out.push(pathAt(path, s1));
  return out;
}

/** Sweeps a cross-section along a road. Sections run clockwise so that faces point outwards. */
function sweep(g: Geo, sl: PathPoint[], strips: Strip[], dim?: (i: number) => number, into?: { strips: Strip[]; at: (s: number) => number }): void {
  strips.forEach(([o0, h0, o1, h1, col, kind], n) => {
    const z = into?.strips[n] ?? [o0, h0, o1, h1];
    const l = Math.hypot(o1 - o0, h1 - h0) || 1, no = -(h1 - h0) / l, nh = (o1 - o0) / l, base = g.count;
    sl.forEach((p, i) => {
      const f = into ? into.at(p.s) : 0, a = at(p, o0 + (z[0] - o0) * f, h0 + (z[1] - h0) * f), b = at(p, o1 + (z[2] - o1) * f, h1 + (z[3] - h1) * f), nx = -p.tz * no, nz = p.tx * no, k = dim ? dim(i) : 1;
      g.v(a.x, a.y, a.z, nx, nh, nz, col, kind, k); g.v(b.x, b.y, b.z, nx, nh, nz, col, kind, k);
    });
    for (let i = 0; i < sl.length - 1; i++) { const a = base + i * 2; g.tri(a, a + 1, a + 2); g.tri(a + 1, a + 3, a + 2); }
  });
}

/** Lines between lanes that go the same way, measured from the middle of the road. */
const dividers = (id: RoadTypeId): number[] => { const o = laneOffsets(id); return o.slice(1).map((v, i) => -(v + o[i]!) / 2).reverse(); };

function section(t: RoadType, bridge: boolean, walled = false): Strip[] {
  const c = t.carriage / 2, w = c + t.footpath, col = t.barrier ? C.highway : t.id === 'lane' ? C.lane : C.asphalt;
  const top = t.footpath ? KERB : 0, out: Strip[] = [];
  if (bridge) {
    const e = w + PARAPET, low = Math.max(1.5, Math.min(2.3, w * 0.2));
    out.push([-w * 0.55, -low, -e, -0.55, C.concrete, K.concrete], [-e, -0.55, -e, 1.05, C.concrete, K.concrete], [-e, 1.05, -w, 1.05, C.concrete, K.concrete], [-w, 1.05, -w, top, C.concrete, K.concrete]);
    out.push([w, top, w, 1.05, C.concrete, K.concrete], [w, 1.05, e, 1.05, C.concrete, K.concrete], [e, 1.05, e, -0.55, C.concrete, K.concrete], [e, -0.55, w * 0.55, -low, C.concrete, K.concrete], [w * 0.55, -low, -w * 0.55, -low, C.pier, K.concrete]);
  } else {
    if (!walled) out.push([-w - 1.7, -1.35, -w - 0.35, top - 0.03, C.verge, K.grass], [-w - 0.35, top - 0.03, -w, top, C.verge, K.grass]);
    if (!walled) out.push([w, top, w + 0.35, top - 0.03, C.verge, K.grass], [w + 0.35, top - 0.03, w + 1.7, -1.35, C.verge, K.grass]);
    if (t.barrier) for (const o of [-w + 0.25, w - 0.25]) out.push([o, 0.75, o, 0.42, C.rail, K.metal], [o, 0.42, o, 0.75, C.rail, K.metal]);
  }
  if (t.footpath) {
    out.push([-w, KERB, -c - 0.18, KERB, C.paving, K.paving], [-c - 0.18, KERB, -c, KERB, C.kerb, K.concrete], [-c, KERB, -c, 0, C.kerb, K.concrete]);
    out.push([c, 0, c, KERB, C.kerb, K.concrete], [c, KERB, c + 0.18, KERB, C.kerb, K.concrete], [c + 0.18, KERB, w, KERB, C.paving, K.paving]);
  }
  out.push([-c, 0, c, 0, col, K.asphalt]);
  return out;
}

function median(t: RoadType): Strip[] {
  const m = t.median / 2;
  if (!m) return [];
  if (t.barrier) return [[-0.32, 0, -0.12, 0.85, C.concrete, K.concrete], [-0.12, 0.85, 0.12, 0.85, C.concrete, K.concrete], [0.12, 0.85, 0.32, 0, C.concrete, K.concrete]];
  return [[-m, 0, -m, 0.2, C.kerb, K.concrete], [-m, 0.2, -m + 0.2, 0.2, C.kerb, K.concrete], [-m + 0.2, 0.2, m - 0.2, 0.2, C.grass, K.grass], [m - 0.2, 0.2, m, 0.2, C.kerb, K.concrete], [m, 0.2, m, 0, C.kerb, K.concrete]];
}

function line(g: Geo, path: Path, s0: number, s1: number, o: number, w: number, dash = 0, gap = 0, col = C.white): void {
  const strip: Strip[] = [[o - w / 2, 0.03, o + w / 2, 0.03, col, K.paint]];
  if (s1 - s0 < 1) return;
  if (!dash) { sweep(g, slices(path, s0, s1), strip); return; }
  for (let s = s0 + gap / 2; s + dash < s1; s += dash + gap) sweep(g, [pathAt(path, s), pathAt(path, s + dash / 2), pathAt(path, s + dash)], strip);
}

export interface SegInput {
  seg: Segment; iv: readonly Interval[]; sunk: readonly Span[]; trimA: number; trimB: number;
  /** Junctions with three or more roads get stop lines, and crossings where there are footpaths. */
  busyA: boolean; busyB: boolean; space: Space; standing: Space; terrain: Terrain;
}

export function segmentPart(inp: SegInput): Part {
  const { seg, iv, trimA, trimB } = inp, t = ROAD_TYPES[seg.type], path = pathOf(seg), L = path.length, out = part();
  const S0 = trimA, S1 = L - trimB, w = halfWidth(seg.type), c = t.carriage / 2;
  for (const i of iv) {
    const s0 = Math.max(S0, i.s0), s1 = Math.min(S1, i.s1);
    if (i.kind === 'tunnel') { if (s1 > s0) tunnel(out, inp, s0, s1, i, t, L); continue; }
    if (s1 - s0 < 0.05) continue;
    const dug = i.kind === 'open' ? inp.sunk.filter((r) => r.s0 < s1 && r.s1 > s0) : [];
    let s = s0;
    for (const r of dug) {
      const a = Math.max(s0, r.s0), b = Math.min(s1, r.s1);
      if (a - s > 0.05) sweep(out.solid, slices(path, s, a), section(t, false));
      sweep(out.solid, slices(path, a, b), section(t, false, true));
      trough(out, inp, a, b, w);
      s = b;
    }
    if (s1 - s > 0.05) sweep(out.solid, slices(path, s, s1), section(t, i.kind === 'bridge'));
    const m0 = s0 === S0 && inp.busyA ? s0 + 7 : s0, m1 = s1 === S1 && inp.busyB ? s1 - 7 : s1;
    if (t.median && m1 - m0 > 4) sweep(out.solid, slices(path, m0, m1), median(t));
    if (i.kind === 'bridge') bridge(out, inp, i, s0, s1, w);
    marks(out.marks, path, s0, s1, m0, m1, t, c);
    if (t.barrier && i.kind === 'open') for (let s = s0 + 2; s < s1; s += 4) for (const o of [-w + 0.25, w - 0.25]) { const p = pathAt(path, s), q = at(p, o, 0); out.solid.box(q.x, q.z, q.y - 0.2, q.y + 0.72, p.tx, p.tz, 0.12, 0.12, C.post, K.metal); }
  }
  // Stop lines and pedestrian crossings.
  for (const [busy, end] of [[inp.busyA, 0], [inp.busyB, 1]] as const) {
    if (!busy || S1 - S0 < 14) continue;
    const s = (d: number) => (end ? S1 - d : S0 + d);
    if (kindAt(iv, s(1)) === 'tunnel') continue;
    if (t.footpath) {
      const a = pathAt(path, s(1)), b = pathAt(path, s(3.6));
      for (let o = -c + 0.6; o < c - 0.3; o += 1.05) {
        const q = [at(a, o, 0.03), at(a, o + 0.5, 0.03), at(b, o + 0.5, 0.03), at(b, o, 0.03)] as const;
        if (end) out.marks.quad(q[3], q[2], q[1], q[0], C.white, K.paint); else out.marks.quad(q[0], q[1], q[2], q[3], C.white, K.paint);
      }
    }
    // Traffic keeps left, so it arrives on the right-hand side of a road leaving the junction.
    if (t.oneWay && end === 0) continue;
    const m = t.median / 2, [o0, o1] = t.oneWay ? [-c + 0.2, c - 0.2] : end ? [-c + 0.2, -m] : [m, c - 0.2];
    const a = pathAt(path, Math.min(s(4.6), s(5.05))), b = pathAt(path, Math.max(s(4.6), s(5.05)));
    out.marks.quad(at(a, o0, 0.03), at(a, o1, 0.03), at(b, o1, 0.03), at(b, o0, 0.03), C.white, K.paint);
  }
  // Street lamps.
  if (t.id !== 'lane' && t.id !== 'ramp') {
    const two = t.lanes > 2, step = 36;
    let k = 0;
    for (let s = S0 + 9; s < S1 - 6; s += step / (two ? 1 : 1.3), k++) {
      if (kindAt(iv, s) === 'tunnel' || (seg.toll && Math.abs(s - seg.toll.at * path.length) < 8)) continue;
      const p = pathAt(path, s);
      for (const side of two ? [-1, 1] : [k % 2 ? 1 : -1]) {
        const q = at(p, side * (t.footpath ? c + 0.6 : w + (kindAt(iv, s) === 'bridge' ? 0.1 : 0.4)), 0);
        // No room for a post beneath a bridge.
        if (inp.space.hit(q.x, q.z, 0.5, q.y + 2, q.y + 8.5, seg.id, deck) || inp.standing.hit(q.x, q.z, 0.4, q.y + 1, q.y + 8.5)) continue;
        out.lamps.push({ ...q, rx: p.tz * side, rz: -p.tx * side });
      }
    }
  }
  return out;
}

function marks(g: Geo, path: Path, s0: number, s1: number, m0: number, m1: number, t: RoadType, c: number): void {
  if (t.id === 'lane') return;
  if (t.barrier) {
    const edge = c - 1.1;
    line(g, path, s0, s1, -edge, 0.18); line(g, path, s0, s1, edge, 0.18);
    if (t.median) {
      line(g, path, s0, s1, -1.5, 0.18, 0, 0, C.yellow); line(g, path, s0, s1, 1.5, 0.18, 0, 0, C.yellow);
      for (const o of dividers(t.id)) for (const k of [-o, o]) line(g, path, s0, s1, k, 0.16, 4, 8);
    }
  } else if (t.median) {
    for (const o of dividers(t.id)) for (const k of [-o, o]) line(g, path, m0, m1, k, 0.14, 3, 6);
    line(g, path, s0, s1, -c + 0.35, 0.12); line(g, path, s0, s1, c - 0.35, 0.12);
  } else line(g, path, m0, m1, 0, 0.14, t.oneWay ? 3 : 4, t.oneWay ? 6 : 4);
  if (t.oneWay) for (let s = s0 + 22; s < s1 - 10; s += 60) for (const o of t.lanes === 1 ? [0] : [-c / 2, c / 2]) {
    const p = pathAt(path, s), q = pathAt(path, s + 2.4), r = pathAt(path, s + 4.4);
    g.quad(at(p, o - 0.12, 0.03), at(p, o + 0.12, 0.03), at(q, o + 0.12, 0.03), at(q, o - 0.12, 0.03), C.white, K.paint);
    g.quad(at(q, o - 0.55, 0.03), at(q, o + 0.55, 0.03), at(r, o + 0.02, 0.03), at(r, o - 0.02, 0.03), C.white, K.paint);
  }
}

/** Chooses a style to suit the water it crosses. */
export function autoBridge(path: Path, i: Interval, terrain: Terrain): { style: 'beam' | 'arch' | 'cable'; a: number; b: number } {
  let a = 0, b = 0, run = -1;
  for (let s = i.s0; s <= i.s1 + 5; s += 5) {
    const p = pathAt(path, Math.min(s, i.s1)), wet = s <= i.s1 && terrain.heightAt(p.x, p.z) < 0.4;
    if (wet && run < 0) run = s;
    if (!wet && run >= 0) { if (s - run > b - a) { a = run; b = s; } run = -1; }
  }
  const span = b - a;
  return { style: span > 130 ? 'cable' : span > 45 ? 'arch' : 'beam', a, b };
}

function bridge(out: Part, inp: SegInput, i: Interval, s0: number, s1: number, w: number): void {
  const { seg, terrain, space } = inp, path = pathOf(seg), g = out.solid, len = i.s1 - i.s0;
  const auto = autoBridge(path, i, terrain), style = seg.bridge === 'auto' ? auto.style : seg.bridge;
  const mid = auto.b > auto.a ? (auto.a + auto.b) / 2 : (i.s0 + i.s1) / 2;
  let from = Infinity, to = -Infinity;
  if (style !== 'beam' && len > 30) {
    const span = Math.min(len - 4, Math.max(style === 'arch' ? 50 : 130, (auto.b - auto.a) * (style === 'arch' ? 1.15 : 1.25)));
    const m = Math.min(i.s1 - span / 2 - 2, Math.max(i.s0 + span / 2 + 2, mid));
    from = m - span / 2; to = m + span / 2;
    if (style === 'arch') arch(g, path, from, to, w, terrain); else cable(g, path, i, from, to, w, terrain);
  }
  // Piers, moved or left out where they would stand on another road.
  const step = 32, n = Math.max(1, Math.round(len / step));
  for (let k = n > 1 || len > 24 ? 0 : 1; k <= n; k++) {
    const want = i.s0 + (len * k) / n;
    for (const shift of [0, 7, -7, 13, -13]) {
      const s = want + shift;
      if (s < Math.max(s0 + 1, i.s0 + 1) || s > Math.min(s1 - 1, i.s1 - 1) || (s > from - 6 && s < to + 6)) continue;
      const p = pathAt(path, s), y = terrain.heightAt(p.x, p.z), top = p.y - Math.max(1.5, Math.min(2.3, w * 0.2));
      if (top - y < 1.2) break;
      if (space.hit(p.x, p.z, w * 0.5 + 0.6, Math.min(y, p.y - 1) - 1, p.y - 2.6, seg.id) || inp.standing.hit(p.x, p.z, w * 0.5 + 0.6, y - 1, p.y - 2.6)) continue;
      pier(g, p, y, top, w);
      break;
    }
  }
}

function pier(g: Geo, p: PathPoint, ground: number, top: number, w: number): void {
  const tall = top - ground, r = Math.min(1.5, 0.62 + tall * 0.018 + w * 0.03);
  if (w > 5) {
    g.box(p.x, p.z, top - 1.1, top + 0.25, p.tx, p.tz, 1.7, w * 1.25, C.pier, K.concrete);
    for (const o of w > 9 ? [-w * 0.42, w * 0.42] : [0]) { const q = at(p, o, 0); g.cylinder(q.x, q.z, ground - 4, top - 1, r * 1.12, r, C.pier, K.concrete); }
  } else g.cylinder(p.x, p.z, ground - 4, top + 0.25, r * 1.1, r, C.pier, K.concrete);
}

function arch(g: Geo, path: Path, s0: number, s1: number, w: number, terrain: Terrain): void {
  const span = s1 - s0, rise = span * 0.19, n = Math.max(10, Math.round(span / 7)), h = (k: number) => { const u = k / n; return 4 * rise * u * (1 - u); };
  const o = w + 0.75;
  for (const side of [-o, o]) {
    let prev: V3 | null = null;
    for (let k = 0; k <= n; k++) {
      const p = pathAt(path, s0 + (span * k) / n), q = at(p, side, h(k) - 0.3);
      if (prev) g.rod(prev, q, 0.62, C.arch, K.metal);
      if (k > 0 && k < n && h(k) > 1.6) g.rod(at(p, side, -0.4), q, 0.08, C.cable, K.metal);
      prev = q;
    }
  }
  for (let k = 1; k < n; k++) if (h(k) > 6.8) { const p = pathAt(path, s0 + (span * k) / n); g.rod(at(p, -o, h(k) - 0.3), at(p, o, h(k) - 0.3), 0.3, C.arch, K.metal); }
  for (const s of [s0, s1]) {
    const p = pathAt(path, s), y = Math.min(terrain.heightAt(p.x, p.z), p.y - 2);
    g.box(p.x, p.z, y - 4, p.y - 1.4, p.tx, p.tz, 3.2, o * 2 + 2.2, C.pier, K.concrete);
  }
}

function cable(g: Geo, path: Path, i: Interval, s0: number, s1: number, w: number, terrain: Terrain): void {
  const span = s1 - s0, tall = Math.max(18, span * 0.24), o = w + 0.9;
  for (const [s, out] of [[s0, -1], [s1, 1]] as const) {
    const p = pathAt(path, s), y = Math.min(terrain.heightAt(p.x, p.z), p.y - 2);
    for (const side of [-1, 1]) {
      const foot = at(p, side * (o + 1.6), 0), neck = at(p, side * (o + 0.4), 0), head = at(p, side * 1.3, tall * 0.72);
      g.rod({ ...foot, y: y - 4 }, neck, 1.15, C.pylon, K.concrete);
      g.rod(neck, head, 0.95, C.pylon, K.concrete);
    }
    g.box(p.x, p.z, p.y + tall * 0.7, p.y + tall, p.tx, p.tz, 2, 3.4, C.pylon, K.concrete);
    g.rod(at(p, -o - 1, -1.6), at(p, o + 1, -1.6), 0.9, C.pylon, K.concrete);
    const back = Math.min(span * 0.46, out < 0 ? s0 - i.s0 : i.s1 - s1), n = Math.max(5, Math.round(span / 18));
    for (let k = 1; k <= n; k++) {
      const f = k / n, top = at(p, 0, tall * (0.74 + 0.24 * f));
      for (const [dir, reach] of [[-out, span * 0.485], [out, back]] as const) {
        if (reach < 12) continue;
        const q = pathAt(path, s + dir * reach * f);
        for (const side of [-w - 0.12, w + 0.12]) g.rod(top, at(q, side, 0.9), 0.075, C.cable, K.metal);
      }
    }
  }
}

/** Ribbon whose cross-section changes along the road. Returning null leaves a gap. */
function ribbon(g: Geo, sl: PathPoint[], strip: (i: number) => readonly [number, number, number, number] | null, col: number, kind: Kind): void {
  for (let i = 0; i < sl.length - 1; i++) {
    const a = strip(i), b = strip(i + 1);
    if (!a || !b) continue;
    const l = Math.hypot(a[2] - a[0], a[3] - a[1]) || 1, no = -(a[3] - a[1]) / l, nh = (a[2] - a[0]) / l, base = g.count;
    for (const [p, q] of [[sl[i]!, a], [sl[i + 1]!, b]] as const) for (const k of [0, 2] as const) { const v = at(p, q[k]!, q[k + 1]!); g.v(v.x, v.y, v.z, -p.tz * no, nh, p.tx * no, col, kind); }
    g.tri(base, base + 1, base + 2); g.tri(base + 1, base + 3, base + 2);
  }
}

/** Bridges take a thin layer of space; roads on the ground reserve everything beneath them. */
const deck = (e: { y0: number; y1: number }) => e.y1 - e.y0 < 12;
const COPING = 0.55, HEAD = 6.2;

/** Sunken road between retaining walls, with coping and a handrail along the top. */
function trough(out: Part, inp: SegInput, s0: number, s1: number, w: number): void {
  const { seg, terrain, space } = inp, path = pathOf(seg), g = out.solid, n = Math.max(1, Math.ceil((s1 - s0) / 1.5));
  const sl = Array.from({ length: n + 1 }, (_, k) => pathAt(path, s0 + ((s1 - s0) * k) / n));
  sweep(out.holes, sl, [[-w - COPING / 2, 0, w + COPING / 2, 0, C.white, K.paint]]);
  for (const side of [-1, 1]) {
    const e = side * w, o = side * (w + COPING);
    const tops = sl.map((p) => {
      const q = at(p, side * (w + COPING), 0), free = Math.max(terrain.heightAt(q.x, q.z) + 0.4, p.y + 0.8), over = space.hit(q.x, q.z, -0.7, p.y + 2, free + 3, seg.id, deck);
      return over ? { h: Math.min(free, over.y0 + 0.4) - p.y, rail: false } : { h: free - p.y, rail: free - p.y > 1.5 };
    });
    const h = (i: number) => tops[i]!.h;
    // Wall face with a darker foot, then the coping, which stands slightly proud.
    ribbon(g, sl, (i) => (side < 0 ? [e, h(i) - 0.35, e, 0.7] : [e, 0.7, e, h(i) - 0.35]), C.wall, K.wall);
    ribbon(g, sl, () => (side < 0 ? [e, 0.7, e, -0.4] : [e, -0.4, e, 0.7]), C.pier, K.concrete);
    const lip = e - side * 0.12;
    ribbon(g, sl, (i) => (side < 0 ? [lip, h(i), lip, h(i) - 0.35] : [lip, h(i) - 0.35, lip, h(i)]), C.coping, K.concrete);
    ribbon(g, sl, (i) => (side < 0 ? [o, h(i), lip, h(i)] : [lip, h(i), o, h(i)]), C.coping, K.concrete);
    ribbon(g, sl, (i) => (side < 0 ? [o, -1, o, h(i)] : [o, h(i), o, -1]), C.wall, K.concrete);
    // Handrail.
    const r = side * (w + COPING * 0.45);
    for (const y of [0.55, 1.05]) ribbon(g, sl, (i) => (tops[i]!.rail ? [r, h(i) + y - 0.045, r, h(i) + y + 0.045] : null), C.rail, K.metal);
    ribbon(g, sl, (i) => (tops[i]!.rail ? [r - 0.05, h(i) + 1.1, r + 0.05, h(i) + 1.1] : null), C.rail, K.metal);
    sl.forEach((p, i) => {
      if (i % 2 === 0 && tops[i]!.rail) { const q = at(p, r, h(i)); g.box(q.x, q.z, q.y - 0.05, q.y + 1.1, p.tx, p.tz, 0.08, 0.08, C.post, K.metal); }
      // Shallow buttresses give the wall rhythm.
      if (i % 4 === 2 && h(i) > 1.6) { const q = at(p, e - side * 0.06, 0); g.box(q.x, q.z, q.y - 0.3, q.y + h(i) - 0.36, p.tx, p.tz, 0.55, 0.2, C.pier, K.concrete); }
    });
    // Close the wall where it starts and stops.
    for (const [p, i, d] of [[sl[0]!, 0, -1], [sl[n]!, n, 1]] as const) {
      const a = Math.min(lip, o), b = Math.max(lip, o), q = [at(p, a, -1), at(p, b, -1), at(p, b, h(i)), at(p, a, h(i))] as const;
      if (d < 0) g.quad(q[0], q[1], q[2], q[3], C.wall, K.concrete); else g.quad(q[3], q[2], q[1], q[0], C.wall, K.concrete);
    }
  }
}

/** Arched tunnel mouth in a headwall, with a tube that fades into the dark. */
function tunnel(out: Part, inp: SegInput, s0: number, s1: number, i: Interval, t: RoadType, L: number): void {
  const path = pathOf(inp.seg), w = halfWidth(t.id), len = s1 - s0, g = out.solid;
  sweep(out.ghost, slices(path, s0, s1), [[-w, 0, w, 0, 0x7fd0e8, K.paint], [-w, 0, -w, 5, 0x3f8fb0, K.paint], [w, 5, w, 0, 0x3f8fb0, K.paint]]);
  const N = 16, spring = 3.6, arc = Array.from({ length: N + 1 }, (_, k): [number, number] => { const a = Math.PI * (1 - k / N); return [Math.cos(a) * w, spring + Math.sin(a) * (HEAD - spring)]; });
  const ring: [number, number][] = [[-w, 0], ...arc, [w, 0]];
  for (const end of [0, 1]) {
    // Only where the tunnel meets open road, not where it carries on into the next piece.
    if (end ? i.s1 >= L - 0.01 : i.s0 <= 0.01) continue;
    const deep = Math.min(38, len * 0.48), dir = end ? 1 : -1, face = end ? s1 : s0, M = 10;
    const sl = Array.from({ length: M + 1 }, (_, k) => pathAt(path, end ? s1 - deep + (deep * k) / M : s0 + (deep * k) / M));
    const fade = (k: number) => { const f = end ? k / M : 1 - k / M; return 0.03 + 0.75 * f * f * f; };
    sweep(g, sl, section(t, false, true).filter((q) => q[5] !== K.metal), fade);
    const tube: Strip[] = [];
    for (let k = 0; k < ring.length - 1; k++) tube.push([ring[k + 1]![0], ring[k + 1]![1], ring[k]![0], ring[k]![1], C.wall, K.concrete]);
    sweep(g, sl, tube, fade);
    const p = end ? sl[0]! : sl[M]!, back = [at(p, -w, 0), at(p, w, 0), at(p, w, HEAD), at(p, -w, HEAD)] as const;
    if (end) g.quad(back[0], back[1], back[2], back[3], C.dark, K.concrete, 0.1); else g.quad(back[3], back[2], back[1], back[0], C.dark, K.concrete, 0.1);
    // Headwall up to ground level, with the arch cut out of it.
    const f = pathAt(path, face), e = w + COPING + 0.6;
    const ground = Math.max(...[-e, 0, e].map((o) => { const q = at(f, o, 0); return inp.terrain.heightAt(q.x, q.z); })), top = Math.max(HEAD + 1.1, Math.min(ground - f.y + 0.5, HEAD + 6));
    const plate = (a: V3, b: V3, c: V3, d: V3, col: number) => { if (dir > 0) g.quad(d, c, b, a, col, K.concrete); else g.quad(a, b, c, d, col, K.concrete); };
    const F = (o: number, h: number, fwd = 0): V3 => { const q = at(f, o, h); return { x: q.x + f.tx * dir * fwd, y: q.y, z: q.z + f.tz * dir * fwd }; };
    plate(F(-e, -1), F(-w, -1), F(-w, top), F(-e, top), C.wall); plate(F(w, -1), F(e, -1), F(e, top), F(w, top), C.wall);
    for (let k = 0; k < N; k++) { const a = arc[k]!, b = arc[k + 1]!; plate(F(a[0], a[1]), F(b[0], b[1]), F(b[0], top), F(a[0], top), C.wall); }
    // Raised stone ring round the arch.
    const grow = ([x, y]: readonly [number, number]): [number, number] => { const a = Math.atan2(Math.max(0, y - spring) * (w / (HEAD - spring)), x); return [x + Math.cos(a) * 0.5, y + (y > spring ? Math.sin(a) * 0.55 : 0)]; };
    for (let k = 0; k < ring.length - 1; k++) {
      const a = ring[k]!, b = ring[k + 1]!, c = grow(b), d = grow(a);
      plate(F(a[0], a[1], 0.18), F(b[0], b[1], 0.18), F(c[0], c[1], 0.18), F(d[0], d[1], 0.18), C.coping);
      plate(F(d[0], d[1], 0.18), F(c[0], c[1], 0.18), F(c[0], c[1]), F(d[0], d[1]), C.coping); plate(F(a[0], a[1]), F(b[0], b[1]), F(b[0], b[1], 0.18), F(a[0], a[1], 0.18), C.coping);
    }
    const m = F(0, 0, -0.25);
    g.box(m.x, m.z, f.y + top - 0.45, f.y + top + 0.1, f.tx, f.tz, 1.2, e * 2 + 0.5, C.coping, K.concrete);
    for (const y of [0.6, 1.1]) g.rod(F(-e, top + y, -0.25), F(e, top + y, -0.25), 0.05, C.rail, K.metal);
    for (let o = -e; o <= e + 0.01; o += (e * 2) / Math.round(e)) { const q = F(o, 0, -0.25); g.box(q.x, q.z, f.y + top, f.y + top + 1.12, f.tx, f.tz, 0.08, 0.08, C.post, K.metal); }
  }
}

// ---------------- Junctions ----------------

/** Edge of an arm at its trim, on the side `o` to the right of someone leaving the junction. */
function mouth(a: ArmView, o: number, h: number): V3 {
  const p = pathOf(a.arm.seg), q = pathAt(p, a.arm.atA ? a.trim : p.length - a.trim), k = a.arm.atA ? 1 : -1;
  return at(q, o * k, h);
}

export function junctionPart(j: Junction, kindOf: (a: ArmView) => string, terrain: Terrain): Part {
  const out = part(), { node, arms } = j;
  if (j.plain) {
    const a = arms[0];
    if (arms.length === 1 && a && kindOf(a) !== 'tunnel') {
      // Rounded end to a road that stops here.
      const g = out.solid, foot = ROAD_TYPES[a.arm.seg.type].footpath, n = 12, base = Math.atan2(a.arm.dz, a.arm.dx) + Math.PI / 2;
      const P = (r: number, k: number, h: number): V3 => { const an = base + (Math.PI * k) / n; return { x: node.x + Math.cos(an) * r, y: node.y + h, z: node.z + Math.sin(an) * r }; };
      const k0 = foot ? KERB : 0;
      for (let k = 0; k < n; k++) {
        const o = { x: node.x, y: node.y, z: node.z }, p = P(a.c, k, 0), q = P(a.c, k + 1, 0), col = a.arm.seg.type === 'lane' ? C.lane : C.asphalt;
        g.tri(g.v(o.x, o.y, o.z, 0, 1, 0, col, K.asphalt), g.v(q.x, q.y, q.z, 0, 1, 0, col, K.asphalt), g.v(p.x, p.y, p.z, 0, 1, 0, col, K.asphalt));
        if (foot) { g.quad(P(a.c, k, 0), P(a.c, k + 1, 0), P(a.c, k + 1, KERB), P(a.c, k, KERB), C.kerb, K.concrete); g.quad(P(a.c, k, KERB), P(a.c, k + 1, KERB), P(a.w, k + 1, KERB), P(a.w, k, KERB), C.paving, K.paving); }
        const br = kindOf(a) === 'bridge';
        g.quad(P(a.w, k, k0), P(a.w, k + 1, k0), P(a.w + (br ? 0 : 1.6), k + 1, -1.5), P(a.w + (br ? 0 : 1.6), k, -1.5), br ? C.concrete : C.verge, br ? K.concrete : K.grass);
        if (br) for (const s of [0, 1]) g.quad(P(a.w, k + (s ? 0 : 1), k0), P(a.w, k + (s ? 1 : 0), k0), P(a.w, k + (s ? 1 : 0), 1.05), P(a.w, k + (s ? 0 : 1), 1.05), C.concrete, K.concrete);
      }
    }
    return out;
  }
  if (j.ring) { roundabout(out, j, arms.some((a) => kindOf(a) === 'bridge'), terrain); return out; }
  const th = j.through && [j.through.a, j.through.b].every((a) => kindOf(a) !== 'tunnel') ? j.through : null, curves = new Map<ArmView, { before: V3[]; after: V3[] }>();
  for (const s of th?.sides ?? []) curves.set(s, { before: [], after: [] });
  const g = out.solid, up = arms.some((a) => kindOf(a) === 'bridge'), inner: V3[] = [], rim: V3[] = [];
  arms.forEach((a, i) => {
    const b = arms[(i + 1) % arms.length]!;
    inner.push(mouth(a, -a.c, 0), mouth(a, a.c, 0));
    rim.push(mouth(a, -a.w, 0), mouth(a, a.w, 0));
    const ha = a.w > a.c ? KERB : 0, hb = b.w > b.c ? KERB : 0;
    const ci = corner(mouth(a, a.c, 0), mouth(b, -b.c, 0), a, b), main = th !== null && !curves.has(a) && !curves.has(b), co = corner(mouth(a, a.w, 0), mouth(b, -b.w, 0), a, b), n = ci.length - 1;
    const lift = (p: V3, h: number): V3 => ({ ...p, y: p.y + h }), hk = (k: number) => ha + ((hb - ha) * k) / n;
    if (curves.has(b)) curves.get(b)!.before = ci;
    if (curves.has(a)) curves.get(a)!.after = ci;
    for (let k = 0; k < n && !main; k++) {
      const p = ci[k]!, q = ci[k + 1]!, r = co[k]!, s = co[k + 1]!, h0 = hk(k), h1 = hk(k + 1);
      if (h0 + h1 > 0) {
        g.quad(p, q, lift(q, h1), lift(p, h0), C.kerb, K.concrete);
        g.quad(lift(p, h0), lift(q, h1), lift(s, h1), lift(r, h0), C.paving, K.paving);
      }
      const dx = s.x - r.x, dz = s.z - r.z, l = Math.hypot(dx, dz) || 1, ox = -dz / l, oz = dx / l;
      const away = (r.x + ox - node.x) ** 2 + (r.z + oz - node.z) ** 2 > (r.x - node.x) ** 2 + (r.z - node.z) ** 2 ? 1 : -1;
      const e = up ? 0 : 1.6, drop = (v: V3): V3 => ({ x: v.x + ox * e * away, y: v.y - 1.5, z: v.z + oz * e * away });
      g.quad(lift(r, h0), lift(s, h1), drop(s), drop(r), up ? C.concrete : C.verge, up ? K.concrete : K.grass);
      if (up) {
        g.quad(lift(r, h0), lift(s, h1), lift(s, 1.05), lift(r, 1.05), C.concrete, K.concrete);
        g.quad(lift(s, h1), lift(r, h0), lift(r, 1.05), lift(s, 1.05), C.concrete, K.concrete);
      }
    }
    for (const p of ci.slice(1, -1)) inner.push(p);
    for (const p of co.slice(1, -1)) rim.push(p);
  });
  const fan = (pts: V3[], dy: number, col: number, kind: Kind, flip: boolean) => {
    const c = g.v(node.x, node.y + dy, node.z, 0, flip ? -1 : 1, 0, col, kind), i0 = g.count;
    for (const p of pts) g.v(p.x, p.y + dy, p.z, 0, flip ? -1 : 1, 0, col, kind);
    for (let i = 0; i < pts.length; i++) { const a = i0 + i, b = i0 + ((i + 1) % pts.length); if (flip) g.tri(c, a, b); else g.tri(c, b, a); }
  };
  if (th) throughRoad(out, j, th, curves, up);
  else fan(inner, 0, arms.every((a) => a.arm.seg.type === 'lane') ? C.lane : C.asphalt, K.asphalt, false);
  if (up) {
    fan(rim, -1.5, C.pier, K.concrete, true);
    const y = terrain.heightAt(node.x, node.z);
    if (node.y - y > 4) g.cylinder(node.x, node.z, y - 4, node.y - 1.4, 1.7, 1.5, C.pier, K.concrete);
  }
  return out;
}

/** A ring road round a planted island, with its outer edge flared to meet each road. */
function roundabout(out: Part, j: Junction, up: boolean, terrain: Terrain): void {
  const ring = j.ring!, { node, arms } = j, g = out.solid, m = out.marks, TAU = Math.PI * 2, foot = arms.some((a) => a.w > a.c) ? 2 : 0;
  const away = (a: number, b: number) => Math.abs(((a - b + Math.PI * 3) % TAU) - Math.PI);
  const edge = (an: number, wide: boolean) => {
    let r = ring.outer + (wide ? foot : 0);
    for (const a of arms) {
      const w = wide ? a.w : a.c, half = Math.atan2(w, a.trim), d = away(an, a.ang);
      if (d <= half + 1e-6) return a.trim / Math.cos(d);
      const f = Math.min(1, (d - half) / (6.5 / ring.outer)), corner = Math.hypot(w, a.trim);
      if (corner > r) r += (corner - r) * (1 - f) ** 2;
    }
    return r;
  };
  const angs: number[] = [];
  for (let i = 0; i < 72; i++) angs.push((i / 72) * TAU);
  for (const a of arms) for (const w of [a.c, a.w]) for (const s of [-1, 1]) angs.push((a.ang + s * Math.atan2(w, a.trim) + TAU * 2) % TAU);
  angs.sort((p, q) => p - q);
  const list = angs.filter((a, i) => i === 0 || a - angs[i - 1]! > 1e-4);
  const at = (an: number, r: number, h: number): V3 => ({ x: node.x + Math.cos(an) * r, y: ring.y(an) + h, z: node.z + Math.sin(an) * r });
  for (let i = 0; i < list.length; i++) {
    const a = list[i]!, b = list[(i + 1) % list.length]! + (i === list.length - 1 ? TAU : 0), mid = (a + b) / 2, ra = edge(a, false), rb = edge(b, false), ea = edge(a, true), eb = edge(b, true);
    const open = arms.some((k) => away(mid, k.ang) < Math.atan2(k.c, k.trim)), mouth = arms.some((k) => away(mid, k.ang) < Math.atan2(k.w, k.trim));
    g.quad(at(a, ring.inner, 0), at(b, ring.inner, 0), at(b, rb, 0), at(a, ra, 0), C.asphalt, K.asphalt);
    const h = foot ? KERB : 0;
    if (!open) {
      if (foot) { g.quad(at(b, rb, 0), at(a, ra, 0), at(a, ra, h), at(b, rb, h), C.kerb, K.concrete); if (ea - ra > eb - rb) g.quad(at(a, ra, h), at(b, rb, h), at(b, eb, h), at(a, ea, h), C.paving, K.paving); else g.quad(at(b, eb, h), at(a, ea, h), at(a, ra, h), at(b, rb, h), C.paving, K.paving); }
      if (!mouth) {
        if (up) { g.quad(at(a, ea, h - 1.5), at(b, eb, h - 1.5), at(b, eb, 1.05), at(a, ea, 1.05), C.concrete, K.concrete); g.quad(at(b, eb, h), at(a, ea, h), at(a, ea, 1.05), at(b, eb, 1.05), C.concrete, K.concrete); }
        else g.quad(at(a, ea, h), at(b, eb, h), at(b, eb + 1.8, -1.5), at(a, ea + 1.8, -1.5), C.verge, K.grass);
      }
    }
    // Island: kerb, a paved rim that lorries may cut across, then planting.
    const I = ring.inner, r1 = I - 0.25, r2 = I - 1.6, r3 = I * 0.42;
    g.quad(at(a, I, 0), at(b, I, 0), at(b, I, 0.2), at(a, I, 0.2), i % 2 ? C.white : 0x3a3c3e, K.concrete);
    g.quad(at(a, r1, 0.2), at(b, r1, 0.2), at(b, I, 0.2), at(a, I, 0.2), C.kerb, K.concrete);
    g.quad(at(a, r2, 0.24), at(b, r2, 0.24), at(b, r1, 0.2), at(a, r1, 0.2), 0xa8705a, K.paving);
    g.quad(at(a, r3, 0.9), at(b, r3, 0.9), at(b, r2, 0.24), at(a, r2, 0.24), C.grass, K.grass);
    const c = g.v(node.x, node.y + 1.05, node.z, 0, 1, 0, C.grass, K.grass), p = at(a, r3, 0.9), q = at(b, r3, 0.9);
    g.tri(c, g.v(q.x, q.y, q.z, 0, 1, 0, C.grass, K.grass), g.v(p.x, p.y, p.z, 0, 1, 0, C.grass, K.grass));
    if (up) { const k = g.v(node.x, node.y - 1.5, node.z, 0, -1, 0, C.pier, K.concrete), u = at(a, ea, -1.5), v = at(b, eb, -1.5); g.tri(k, g.v(u.x, u.y, u.z, 0, -1, 0, C.pier, K.concrete), g.v(v.x, v.y, v.z, 0, -1, 0, C.pier, K.concrete)); }
  }
  // Clipped hedges and a small stone monument in the middle.
  for (let k = 0; k < 6; k++) { const an = (k / 6) * TAU + 0.3, r = ring.inner * 0.56, x = node.x + Math.cos(an) * r, z = node.z + Math.sin(an) * r, y = ring.y(an); g.box(x, z, y - 0.2, y + 1.5, -Math.sin(an), Math.cos(an), ring.inner * 0.4, 0.8, 0x3f5a2a, K.grass); }
  const y = node.y + 0.9;
  g.cylinder(node.x, node.z, y, y + 0.7, 2.1, 2, 0xc9bda6, K.concrete, 16); g.cylinder(node.x, node.z, y + 0.69, y + 0.7, 2, 0.02, 0xd8cdb8, K.concrete, 16);
  g.cylinder(node.x, node.z, y + 0.7, y + 4.6, 0.75, 0.5, 0xd8cdb8, K.concrete, 12); g.cylinder(node.x, node.z, y + 4.6, y + 5, 0.9, 0.9, 0xc9bda6, K.concrete, 12); g.cylinder(node.x, node.z, y + 5, y + 6.1, 0.9, 0.02, 0xb98a3e, K.metal, 12);
  // Entry lines: dashes along the ring where each road joins.
  for (const a of arms) {
    if (ROAD_TYPES[a.arm.seg.type].oneWay && a.arm.atA) continue;
    for (let k = 0; k < 5; k++) { const p = a.ang + (0.6 + k * 1.15) / ring.outer, q = p + 0.65 / ring.outer, r = ring.outer + 0.15; m.quad(at(p, r, 0.03), at(q, r, 0.03), at(q, r + 0.3, 0.03), at(p, r + 0.3, 0.03), C.white, K.paint); }
  }
  if (up) { const t = terrain.heightAt(node.x, node.z); if (node.y - t > 4) g.cylinder(node.x, node.z, t - 4, node.y - 1.4, 2.4, 2, C.pier, K.concrete); }
}

/** A wide road carried through a junction in one piece, with each side road flaring into it. Its width may change on the way. */
function throughRoad(out: Part, j: Junction, th: Through, curves: Map<ArmView, { before: V3[]; after: V3[] }>, up: boolean): void {
  const t = ROAD_TYPES[th.a.arm.seg.type], t2 = ROAD_TYPES[th.b.arm.seg.type], g = out.solid, m = out.marks, len = th.a.trim + th.b.trim, n = Math.max(6, Math.ceil(len / 3)), { arms } = j;
  const ease = (s: number) => { const u = Math.min(1, Math.max(0, s / len)); return u * u * (3 - 2 * u); }, wide = (s: number, p: number, q: number) => p + (q - p) * ease(s), cAt = (s: number) => wide(s, t.carriage / 2, t2.carriage / 2);
  // Points from the mouth of a, through the junction, to the mouth of b.
  const sl = Array.from({ length: n + 1 }, (_, i): PathPoint => {
    const s = (len * i) / n - th.a.trim, v = s < 0 ? th.a : th.b, p = pathOf(v.arm.seg), d = Math.abs(s), q = pathAt(p, v.arm.atA ? d : p.length - d), k = (s < 0) === v.arm.atA ? -1 : 1;
    return { ...q, s: s + th.a.trim, tx: q.tx * k, tz: q.tz * k };
  });
  // Leaving along a, its right-hand neighbour lies on the left of someone driving from a to b.
  const next = arms[(arms.indexOf(th.a) + 1) % arms.length]!, left = th.sides.find((s) => s === next), right = th.sides.find((s) => s !== next);
  const has = (o: number) => (o < 0 ? left : right);
  const c = t.carriage / 2, keep = section(t, up).map(([o0, h0, o1, h1]) => !(up && h0 <= -1.5 && h1 <= -1.5) && !(Math.max(Math.abs(o0), Math.abs(o1)) > c - 0.3 && o0 * o1 > 0 && has(o0)));
  sweep(g, sl, section(t, up).filter((_, i) => keep[i]), undefined, { strips: section(t2, up).filter((_, i) => keep[i]), at: ease });
  // The barrier opens only for side roads that may cross it.
  const open = merges(j) ? [] : th.sides.filter((s) => s.arm.seg.type !== 'ramp'), gap = open.length ? Math.max(...open.map((s) => s.c)) + 5 : 0;
  const cut = (g0: Geo, strips: Strip[], keep: (s: number) => boolean) => { let run: PathPoint[] = []; for (const p of [...sl, null]) if (p && keep(p.s)) run.push(p); else { if (run.length > 1) sweep(g0, run, strips); run = []; } };
  const clear = (s: number) => Math.abs(s - th.a.trim) >= gap;
  cut(g, median(t), clear);
  const margin = t.barrier ? 1.1 : 0.35, edgeAt = (s: number) => cAt(s) - margin, paint = (o: number, wd: number, col = C.white): Strip[] => [[o - wd / 2, 0.03, o + wd / 2, 0.03, col, K.paint]];
  if (t.barrier) for (const o of [-1.5, 1.5]) cut(m, paint(o, 0.18, C.yellow), clear);
  const point = (s: number): PathPoint => { const u = Math.min(n - 1e-6, Math.max(0, (s / len) * n)), i = Math.floor(u), f = u - i, a = sl[i]!, b = sl[i + 1]!, mix = (p: number, q: number) => p + (q - p) * f; return { s, x: mix(a.x, b.x), y: mix(a.y, b.y), z: mix(a.z, b.z), tx: mix(a.tx, b.tx), tz: mix(a.tz, b.tz) }; };
  const dashes = (o: (s: number) => number, wd: number, dash: number, step: number) => { const k = Math.max(1, Math.round(len / step)), l = len / k; for (let i = 0; i < k; i++) { const s = (i + 0.5) * l - dash / 2; sweep(m, [point(s), point(s + dash)], paint(o(s), wd), undefined, { strips: paint(o(s + dash), wd), at: (q) => (q - s) / dash }); } };
  const inner = dividers((t.lanes < t2.lanes ? t : t2).id);
  if (!t.median && t.id !== 'lane') dashes(() => 0, 0.14, t.oneWay ? 3 : 4, t.oneWay ? 9 : 8);
  for (const o of [-1, 1]) {
    if (t.median) for (const d of inner) dashes(() => o * d, 0.16, t.barrier ? 4 : 3, t.barrier ? 12 : 9);
    if (has(o)) dashes((s) => o * edgeAt(s), 0.18, 1.6, 3.4); else if (t.median) sweep(m, sl, paint(o * edgeAt(0), t.barrier ? 0.18 : 0.12), undefined, { strips: paint(o * edgeAt(len), t.barrier ? 0.18 : 0.12), at: ease });
    if (t.barrier && !has(o) && !up) for (let s = 2; s < len; s += 4) { const p = point(s), q = at(p, o * (cAt(s) - 0.25), 0); g.box(q.x, q.z, q.y - 0.2, q.y + 0.72, p.tx, p.tz, 0.12, 0.12, C.post, K.metal); }
  }
  for (const s of th.sides) {
    const { before, after } = curves.get(s)!, isLeft = s === left, K0 = before.length - 1;
    const row = (k: number): V3[] => {
      // `before` runs from the highway to the side road, `after` runs back.
      const P = before[k]!, Q = after[K0 - k]!, P0 = before[0]!, Q0 = after[K0]!, f = (1 - k / K0) ** 2;
      return Array.from({ length: n + 1 }, (_, i) => {
        const u = i / n, at0 = sl[isLeft ? i : n - i]!, e = at(at0, isLeft ? -cAt(at0.s) : cAt(at0.s), 0), mix = (p: number, q: number, p0: number, q0: number, e0: number) => p + (q - p) * u + (e0 - p0 - (q0 - p0) * u) * f;
        return { x: mix(P.x, Q.x, P0.x, Q0.x, e.x), y: mix(P.y, Q.y, P0.y, Q0.y, e.y), z: mix(P.z, Q.z, P0.z, Q0.z, e.z) };
      });
    };
    const base = g.count;
    for (let k = 0; k <= K0; k++) for (const p of row(k)) g.v(p.x, p.y, p.z, 0, 1, 0, t.barrier ? C.highway : t.id === 'lane' ? C.lane : C.asphalt, K.asphalt);
    for (let k = 0; k < K0; k++) for (let i = 0; i < n; i++) { const p = base + k * (n + 1) + i, q = p + n + 1; g.tri(p, p + 1, q); g.tri(p + 1, q + 1, q); }
    if (s.arm.seg.type !== 'ramp') continue;
    // Edge lines and guard rails follow the curve into the ramp.
    for (const [l, sg] of [[before, 1], [after, 1]] as const) {
      const off = l.map((p, i) => { const a = l[Math.max(0, i - 1)]!, b = l[Math.min(l.length - 1, i + 1)]!, d = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { p, nx: (-(b.z - a.z) / d) * sg, nz: ((b.x - a.x) / d) * sg }; });
      const mid = { x: (before[K0]!.x + after[0]!.x) / 2, z: (before[K0]!.z + after[0]!.z) / 2 }, e = l === before ? off[K0]! : off[0]!, flip = (mid.x - e.p.x) * e.nx + (mid.z - e.p.z) * e.nz > 0 ? 1 : -1;
      const inn = (i: number, d: number, h: number): V3 => { const q = off[i]!; return { x: q.p.x + q.nx * d * flip, y: q.p.y + h, z: q.p.z + q.nz * d * flip }; };
      for (let i = 0; i < K0; i++) {
        const a = [inn(i, 1.01, 0.03), inn(i + 1, 1.01, 0.03), inn(i + 1, 1.19, 0.03), inn(i, 1.19, 0.03)] as const;
        if (flip > 0) m.quad(a[3], a[2], a[1], a[0], C.white, K.paint); else m.quad(a[0], a[1], a[2], a[3], C.white, K.paint);
        if (up) continue;
        const r0 = inn(i, 0.25, 0.42), r1 = inn(i + 1, 0.25, 0.42), r2 = inn(i + 1, 0.25, 0.75), r3 = inn(i, 0.25, 0.75), dx = r1.x - r0.x, dz = r1.z - r0.z, d = Math.hypot(dx, dz);
        g.quad(r0, r1, r2, r3, C.rail, K.metal); g.quad(r1, r0, r3, r2, C.rail, K.metal);
        if (d > 0.05) for (let q = 0; q < Math.max(1, Math.round(d / 4)); q++) { const f = q / Math.max(1, Math.round(d / 4)); g.box(r0.x + dx * f, r0.z + dz * f, r0.y - 0.62, r0.y + 0.3, dx / d, dz / d, 0.12, 0.12, C.post, K.metal); }
      }
    }
  }
}

/** Rounded corner between two road edges. */
function corner(p: V3, q: V3, a: ArmView, b: ArmView): V3[] {
  // Edges run back towards the junction from each mouth; round off where they meet.
  const back = (v: ArmView) => { const l = pathOf(v.arm.seg), e = pathAt(l, v.arm.atA ? v.trim : l.length - v.trim), s = v.arm.atA ? -1 : 1; return [e.tx * s, e.tz * s] as const; };
  const [ax, az] = back(a), [bx, bz] = back(b), den = ax * bz - az * bx;
  let m: V3 = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, z: (p.z + q.z) / 2 };
  if (Math.abs(den) > 0.05) {
    const t = ((q.x - p.x) * bz - (q.z - p.z) * bx) / den, u = ((q.x - p.x) * az - (q.z - p.z) * ax) / den, lim = Math.hypot(q.x - p.x, q.z - p.z) * 1.5;
    if (t > 0 && u > 0 && t < lim && u < lim) m = { x: p.x + ax * t, y: m.y, z: p.z + az * t };
  }
  const n = 8;
  return Array.from({ length: n + 1 }, (_, k) => {
    const t = k / n, u = 1 - t, f = (s: number, v: number, w: number) => u * u * s + 2 * u * t * v + t * t * w;
    return { x: f(p.x, m.x, q.x), y: f(p.y, m.y, q.y), z: f(p.z, m.z, q.z) };
  });
}
