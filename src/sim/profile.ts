import { clamp } from './curve';
import { armsOf, pathAt, pathOf, segCrossings, type Network, type Path, type Segment } from './network';
import { halfWidth } from './roadTypes';
import type { Terrain } from './terrain';

/** Lowest road surface over water. */
export const WATER_CLEARANCE = 7;
export const BRIDGE_AT = 3.2;
/** Depth below ground at which a road is properly buried: tunnel height plus earth above it. Anything shallower is an underpass. */
export const TUNNEL_AT = 8;

export interface Pin { s: number; y: number; slope?: number }

/** Height the land offers a road at this point: the surface, or a safe height over water. */
export function groundLevel(t: Terrain, x: number, z: number): number {
  const h = t.heightAt(x, z);
  return h < 0.6 ? WATER_CLEARANCE : h + 0.3;
}

/** Terrain-following heights along a path, smoothed and limited to a grade. Steep hills end up tunnelled. */
export function groundProfile(path: { x: number; z: number; s: number }[], t: Terrain, grade: number): number[] {
  const n = path.length, y = new Array<number>(n), wet = new Array<boolean>(n);
  for (let i = 0; i < n; i++) {
    const h = t.heightAt(path[i]!.x, path[i]!.z);
    wet[i] = h < 0.6;
    y[i] = wet[i] ? WATER_CLEARANCE : h + 0.3;
  }
  const step = (i: number, j: number) => Math.abs(path[i]!.s - path[j]!.s) * grade;
  // Approach water at bridge height, so that banks are not dug away.
  for (let i = 1, w = -Infinity; i < n; i++) { w = wet[i] ? WATER_CLEARANCE : w - step(i, i - 1); y[i] = Math.max(y[i]!, w); }
  for (let i = n - 2, w = -Infinity; i >= 0; i--) { w = wet[i] ? WATER_CLEARANCE : w - step(i, i + 1); y[i] = Math.max(y[i]!, w); }
  for (let i = 1; i < n; i++) y[i] = Math.min(y[i]!, y[i - 1]! + step(i, i - 1));
  for (let i = n - 2; i >= 0; i--) y[i] = Math.min(y[i]!, y[i + 1]! + step(i, i + 1));
  for (let i = 0; i < n; i++) if (wet[i]) y[i] = Math.max(y[i]!, WATER_CLEARANCE);
  for (let i = 1; i < n; i++) y[i] = Math.max(y[i]!, y[i - 1]! - step(i, i - 1));
  for (let i = n - 2; i >= 0; i--) y[i] = Math.max(y[i]!, y[i + 1]! - step(i, i + 1));
  let cur = y;
  for (let k = 0; k < 3; k++) {
    const src = cur;
    cur = src.map((_, i) => {
      const r = Math.min(4, i, n - 1 - i);
      let sum = 0;
      for (let j = i - r; j <= i + r; j++) sum += src[j]!;
      return sum / (2 * r + 1);
    });
  }
  return cur;
}

/** Smooth curve through pins that never overshoots them (Fritsch-Carlson). */
export function throughPins(pins: Pin[], s: number): number {
  const n = pins.length;
  if (n === 0) return 0;
  if (n === 1 || s <= pins[0]!.s) return pins[0]!.y;
  if (s >= pins[n - 1]!.s) return pins[n - 1]!.y;
  let i = 0;
  while (i < n - 2 && s > pins[i + 1]!.s) i++;
  const a = pins[i]!, b = pins[i + 1]!, h = b.s - a.s, sec = (b.y - a.y) / h;
  const slopeAt = (k: number): number => {
    const p = pins[k]!;
    let m = p.slope;
    if (m === undefined) {
      if (k === 0 || k === n - 1) return 0;
      const l = (p.y - pins[k - 1]!.y) / (p.s - pins[k - 1]!.s), r = (pins[k + 1]!.y - p.y) / (pins[k + 1]!.s - p.s);
      m = l * r <= 0 ? 0 : (2 * l * r) / (l + r);
    }
    return m;
  };
  const lim = (m: number) => (sec === 0 ? 0 : m / sec < 0 ? 0 : Math.abs(m) > 3 * Math.abs(sec) ? 3 * sec : m);
  const m0 = lim(slopeAt(i)) * h, m1 = lim(slopeAt(i + 1)) * h, t = (s - a.s) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a.y + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b.y + (t3 - t2) * m1;
}

/**
 * Adds level points either side of a raised or lowered pin so that a ramp is only as long as it needs to be.
 * Offsets are relative to the ground profile.
 */
export function withRamps(pins: Pin[], grade: number): Pin[] {
  const out: Pin[] = [];
  pins.forEach((p, i) => {
    const need = (Math.abs(p.y) * 1.5) / (grade * 0.85);
    const prev = pins[i - 1], next = pins[i + 1];
    if (Math.abs(p.y) > 1.5 && prev) {
      const from = p.s - need, busy = prev.s + (Math.abs(prev.y) * 1.5) / (grade * 0.85);
      if (from > busy + 5) out.push({ s: from, y: 0 });
    }
    out.push(p);
    if (Math.abs(p.y) > 1.5 && next) {
      const to = p.s + need, busy = next.s - (Math.abs(next.y) * 1.5) / (grade * 0.85);
      if (to < busy - 5) out.push({ s: to, y: 0 });
    }
  });
  return out.sort((a, b) => a.s - b.s).filter((p, i, l) => i === 0 || p.s - l[i - 1]!.s > 0.01);
}

export type Structure = 'open' | 'bridge' | 'tunnel';
export interface Interval { kind: Structure; s0: number; s1: number }

/**
 * Works out where a road is on the land, on a bridge or in a tunnel. It must bridge around the `forced` places,
 * and stay in tunnel at the `keep` distances, where another road runs above.
 */
export function structureOf(path: Path, t: Terrain, forced: readonly { s: number; r: number }[] = [], keep: readonly number[] = []): Interval[] {
  const kinds = path.pts.map((p): Structure => {
    const h = t.heightAt(p.x, p.z);
    if (h < 0.6) return p.y > 1 ? 'bridge' : 'tunnel';
    if (forced.some((f) => Math.abs(f.s - p.s) <= f.r)) return 'bridge';
    if (p.y - h > BRIDGE_AT) return 'bridge';
    return h - p.y > TUNNEL_AT ? 'tunnel' : 'open';
  });
  let runs: Interval[] = [];
  path.pts.forEach((p, i) => {
    const last = runs[runs.length - 1];
    if (last && last.kind === kinds[i]) last.s1 = p.s;
    else {
      const s0 = last ? (last.s1 + p.s) / 2 : 0;
      if (last) last.s1 = s0;
      runs.push({ kind: kinds[i]!, s0, s1: p.s });
    }
  });
  // A short, shallow tunnel is better as an open cutting.
  for (const r of runs) {
    if (r.kind !== 'tunnel' || r.s1 - r.s0 > 45 || r.s0 <= 0 || r.s1 >= path.length || keep.some((s) => s >= r.s0 && s <= r.s1)) continue;
    if (path.pts.every((p) => p.s < r.s0 || p.s > r.s1 || t.heightAt(p.x, p.z) - p.y < 11 && t.heightAt(p.x, p.z) > 0.6)) r.kind = 'open';
  }
  runs = merge(runs);
  // Drop slivers: a few metres of open road between two bridges is still bridge.
  for (;;) {
    let k = -1;
    runs.forEach((r, i) => { if (r.s1 - r.s0 < 14 && i > 0 && i < runs.length - 1 && (k < 0 || r.s1 - r.s0 < runs[k]!.s1 - runs[k]!.s0)) k = i; });
    if (k < 0) break;
    runs[k]!.kind = runs[k - 1]!.kind;
    runs = merge(runs);
  }
  return runs;
}

const merge = (runs: Interval[]): Interval[] => runs.reduce<Interval[]>((o, r) => {
  const l = o[o.length - 1];
  if (l && l.kind === r.kind) l.s1 = r.s1; else o.push({ ...r });
  return o;
}, []);

const cache = new WeakMap<Segment, { key: string; v: Interval[] }>();
const netCache = new WeakMap<Network, Map<number, Interval[]>>();

/** Structures for the whole network. An upper road always spans a lower one that is in the open. */
export function structures(net: Network, t: Terrain): ReadonlyMap<number, Interval[]> {
  const done = netCache.get(net);
  if (done) return done;
  const list = [...net.segs.values()];
  const forced = new Map<number, { s: number; r: number }[]>(), keeps = new Map<number, number[]>();
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const A = pathOf(list[i]!), B = pathOf(list[j]!);
      for (const h of segCrossings(list[i]!, list[j]!)) {
        const ya = pathAt(A, h.sA).y, yb = pathAt(B, h.sB).y;
        if (Math.abs(ya - yb) < 3) continue;
        const [up, s, low, sl] = ya > yb ? [list[i]!, h.sA, list[j]!, h.sB] : [list[j]!, h.sB, list[i]!, h.sA];
        const q = pathAt(pathOf(low), sl);
        if (t.heightAt(q.x, q.z) - q.y > TUNNEL_AT) { keeps.set(low.id, [...(keeps.get(low.id) ?? []), sl]); continue; }
        // Long enough to clear the lower road and its walls, however slanted the crossing is.
        const an = (h.angle * Math.PI) / 180, r = (halfWidth(low.type) + 3 + halfWidth(up.type) * Math.abs(Math.cos(an))) / Math.max(0.35, Math.sin(an));
        const l = forced.get(up.id) ?? [];
        l.push({ s, r: clamp(r, 9, 60) });
        forced.set(up.id, l);
      }
    }
  }
  const out = new Map<number, Interval[]>();
  for (const seg of list) {
    const f = forced.get(seg.id) ?? [], k = keeps.get(seg.id) ?? [], key = `${f.map((x) => `${x.s.toFixed(1)}:${x.r.toFixed(1)}`).join()}|${k.map((x) => x.toFixed(1)).join()}`;
    let c = cache.get(seg);
    if (!c || c.key !== key) cache.set(seg, (c = { key, v: structureOf(pathOf(seg), t, f, k) }));
    out.set(seg.id, c.v);
  }
  netCache.set(net, out);
  return out;
}

export const kindAt = (iv: readonly Interval[], s: number): Structure =>
  (iv.find((i) => s <= i.s1) ?? iv[iv.length - 1])?.kind ?? 'open';

export interface Span { s0: number; s1: number }
const troughCache = new WeakMap<Network, ReadonlyMap<number, Span[]>>();

/**
 * Stretches where a road runs below ground level between retaining walls: underpasses and the way into tunnels.
 * They stop short of junctions, which sit in an ordinary cutting.
 */
export function troughs(net: Network, st: ReadonlyMap<number, Interval[]>, t: Terrain): ReadonlyMap<number, Span[]> {
  const done = troughCache.get(net);
  if (done) return done;
  const out = new Map<number, Span[]>();
  const margin = (id: number) => {
    const a = armsOf(net, id);
    return a.length === 2 && a[0]!.seg.type === a[1]!.seg.type && a[0]!.dx * a[1]!.dx + a[0]!.dz * a[1]!.dz < -0.998 ? 0 : a.length === 1 ? 7 : 20;
  };
  for (const seg of net.segs.values()) {
    const path = pathOf(seg), iv = st.get(seg.id)!, from = margin(seg.a), to = path.length - margin(seg.b), list: Span[] = [];
    iv.forEach((i, k) => {
      if (i.kind !== 'open') return;
      let run: (Span & { deep: number }) | null = null;
      const close = () => {
        if (!run) return;
                const portal = (run.s0 === i.s0 && iv[k - 1]?.kind === 'tunnel') || (run.s1 === i.s1 && iv[k + 1]?.kind === 'tunnel');
        // A tunnel mouth close to a junction still gets as much wall as fits.
        const near = portal ? 0.6 : 1, s0 = Math.max(from * near, run.s0), s1 = Math.min(path.length - (path.length - to) * near, run.s1);
        if (s1 - s0 > (portal ? 1 : 4) && (run.deep > 3 || portal)) list.push({ s0, s1 });
        run = null;
      };
      const pts = [pathAt(path, i.s0), ...path.pts.filter((p) => p.s > i.s0 && p.s < i.s1), pathAt(path, i.s1)];
      for (const p of pts) {
        const h = t.heightAt(p.x, p.z), d = h - p.y;
        if (d < 0.9 || h < 0.6) { close(); continue; }
        run ??= { s0: p.s, s1: p.s, deep: 0 };
        run.s1 = p.s; run.deep = Math.max(run.deep, d);
      }
      close();
    });
    if (list.length) out.set(seg.id, list);
  }
  troughCache.set(net, out);
  return out;
}
