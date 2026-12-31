import { beyond, SLAB as THICK, type Flat, type Opening, type Rest } from '../sim/meet';
import { F, FLOOR, grow, poly, rect, type Face, type Mesh, type Pt } from './shapes';

const STONE = 0xc9c2b4, LINING = 0xa7a196, SOFFIT = 0x8e887d, LIGHT = 0xffe2b0, /** Wall tiles, which catch the lamps at night. */ TILE = 0xa39479;

/** Stretch of the line at distance `off` across the road that lies inside a w by d plot. */
function chord(o: Opening, off: number, w: number, d: number): [number, number] {
  let a = -99, b = 99;
  for (const [p, dir, lim] of [[o.nx * off, -o.nz, w / 2], [o.nz * off, o.nx, d / 2]] as const) {
    if (Math.abs(dir) < 1e-6) continue;
    const u = (-lim - p) / dir, v = (lim - p) / dir;
    a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v));
  }
  return [a, b];
}
/** Outermost outline round some points. */
function hull(p: Flat): Flat {
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (l: Flat) => {
    const o: Flat = [];
    for (const q of l) { while (o.length > 1) { const a = o[o.length - 2]!, b = o[o.length - 1]!; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 1e-9) break; o.pop(); } o.push(q); }
    return o.slice(0, -1);
  };
  return [...half(s), ...half(s.reverse())];
}

/** The paved plot, left open where a road crosses it at ground level. */
export const aroundRoad = (o: Opening, W: number, D: number): Flat[] => {
  const p: Flat = [[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2]];
  return [beyond(p, -o.nx, -o.nz, o.hw - o.o), beyond(p, o.nx, o.nz, o.hw + o.o)].filter((q) => q.length > 2);
};
/** Level at which whole storeys can start again above a passage, so that windows still meet the roof properly. */
export const upperFloor = (o: Opening, y: number, top: number): number => top - Math.floor((top - (o.y1 - y) - THICK) / FLOOR + 1e-6) * FLOOR;

/**
 * Lower part of a building with a road through it, made as separate pieces around the gap:
 * storeys under a raised passage, what stands on each side, and the slab that carries the floors above.
 */
export function passage(m: Mesh, f: Mesh | null, o: Opening, y: number, w: number, d: number, g: number, up: number, wall: number, face: Face): void {
  const ceil = up - THICK, floor = o.y0 === null ? -1 : o.y0 - y, T: Pt = [-o.nz, o.nx], P = (t: number, off: number): Pt => [o.nx * off + T[0] * t, o.nz * off + T[1] * t];
  const strip = (t0: number, t1: number, off: number, wide: number) => poly([P(t0, off - wide / 2), P(t1, off - wide / 2), P(t1, off + wide / 2), P(t0, off + wide / 2)]);
  if (o.y0 !== null) { m.prism(rect(w, d), -1, floor, wall, face, SOFFIT, g); m.band(rect(w, d), floor - 0.7, floor + 0.1, 0.35, STONE, -0.3); }
  const corners: Flat = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
  o.sides.forEach((side, i) => {
    const s = i ? 1 : -1, cut = o.o + s * o.hw;
    if (side.length) {
      const q = poly(side as Pt[]).p;
      q.forEach((a, k) => {
        const b = q[(k + 1) % q.length]!, on = [a, b].every((p) => Math.abs(p[0] * o.nx + p[1] * o.nz - cut) < 0.02);
        if (on) { m.wall(a, b, floor, ceil, LINING, F.plain); f?.wall(...shift(a, b, 0.06), Math.max(floor, g - 1.5), Math.max(floor, g - 1.5) + 3.4, TILE, F.sign); } else m.wall(a, b, floor, ceil, wall, o.y0 === null ? F.shop : face, g);
      });
      const [t0, t1] = chord(o, cut, w, d);
      // Stone frame at both mouths.
      for (const t of [t0, t1]) m.prism(strip(t - 0.75, t + 0.75, cut + s * 0.35, 1), floor, ceil, STONE, F.plain, STONE);
    } else {
      // The road runs along the edge here, so columns carry the floors above.
      const [t0, t1] = chord(o, Math.sign(cut) * Math.min(Math.abs(cut), Math.abs(o.nx) * w / 2 + Math.abs(o.nz) * d / 2 - 3), w, d), n = Math.max(1, Math.round((t1 - t0) / 7));
      for (let k = 0; k <= n; k++) m.prism(strip(t0 + 0.7 + ((t1 - t0 - 1.4) * k) / n - 0.55, t0 + 0.7 + ((t1 - t0 - 1.4) * k) / n + 0.55, cut + s * 0.55, 1.1), floor, ceil, STONE, F.plain, STONE);
      for (const t of [t0, t1]) corners.push(P(t, cut + s * 1.1) as [number, number]);
    }
  });
  const deck = grow(poly(hull(corners) as Pt[]), 0.45);
  m.loft(deck, deck, ceil, up, STONE, F.plain); m.cap(deck, up, SOFFIT); m.cap(deck, ceil, SOFFIT, F.plain, true);
  // Two rows of lights under the ceiling, lit at night.
  const [t0, t1] = chord(o, Math.max(-w / 2, Math.min(w / 2, o.o)), w, d);
  for (const off of [-0.45, 0.45]) if (t1 - t0 > 3) { const q = strip(t0 + 0.8, t1 - 0.8, o.o + off * o.hw, 0.3); m.loft(q, q, ceil - 0.12, ceil, LIGHT, F.sign); m.cap(q, ceil - 0.12, LIGHT, F.sign, true); }
}
/** Moves a wall line a little towards the side it faces. */
function shift(a: Pt, b: Pt, e: number): [Pt, Pt] {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = ((b[1] - a[1]) / l) * e, z = (-(b[0] - a[0]) / l) * e;
  return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z]];
}

/** Flat roof deck and the supports that carry a road standing on the building. */
export function supports(m: Mesh, f: Mesh | null, r: Rest, y: number, w: number, d: number, top: number): void {
  const q = rect(w, d), T = top + 0.25;
  m.prism(q, top - 0.7, T, STONE, F.plain, SOFFIT); m.cap(q, top - 0.7, SOFFIT, F.plain, true);
  f?.band(q, top - 0.2, top + 0.2, 0.25, 0xe0d9cb);
  for (const p of r.at) {
    const cx = -p.tz, cz = p.tx, H = p.y - y - T, half = r.half * 0.95;
    // Distance to the edge of the roof on either side.
    const room = (s: number) => Math.max(0.3, Math.min(half, ...([[p.x, cx * s, w / 2], [p.z, cz * s, d / 2]] as const).map(([a, v, lim]) => (Math.abs(v) < 1e-6 ? 99 : (Math.sign(v) * (lim - 0.8) - a) / v))));
    const bar = (l: number, h: number, t: number) => poly(([[-l, -t], [h, -t], [h, t], [-l, t]] as const).map(([u, v]): Pt => [p.x + cx * u + p.tx * v, p.z + cz * u + p.tz * v]));
    const a = room(-1), b = room(1), cap = Math.min(H, 1.5);
    m.loft(bar(a, b, 0.65), bar(half, half, 0.65), p.y - y - cap, p.y - y + 0.15, STONE, F.plain);
    if (cap < H) for (const u of [-a * 0.72, b * 0.72]) { const c = poly([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([i, k]): Pt => [p.x + cx * (u + i!) + p.tx * k!, p.z + cz * (u + i!) + p.tz * k!])); m.loft(c, c, T, p.y - y - cap, STONE, F.plain); }
  }
}
