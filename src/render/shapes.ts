import * as THREE from 'three';
import { rgb } from './geo';

/** Surface finishes, matched by number in the building shader. */
export const F = { plain: 0, flats: 1, glass: 2, shop: 3, house: 4, ribbon: 5, tile: 6, green: 7, solar: 8, slab: 9, metal: 10, sign: 11 } as const;
export type Face = (typeof F)[keyof typeof F];
/** Window bay widths in metres for each finish; anything else is measured in metres. */
const BAY: Partial<Record<Face, number>> = { [F.flats]: 3.2, [F.glass]: 1.5, [F.shop]: 3.6, [F.house]: 3.4, [F.ribbon]: 2.4 };
export const FLOOR = 3.2;
export type Pt = readonly [number, number];
/** A footprint seen from above. `soft` marks curved outlines, which are shaded smoothly. */
export interface Poly { p: Pt[]; soft?: boolean }

const area = (p: Pt[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]!; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
export const poly = (p: Pt[], soft = false): Poly => ({ p: area(p) < 0 ? [...p].reverse() : p, soft });

export const rect = (w: number, d: number, x = 0, z = 0): Poly => poly([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]]);
/** Rectangle with cut corners. */
export const chamfer = (w: number, d: number, c: number, x = 0, z = 0): Poly => {
  const a = w / 2, b = d / 2;
  return poly([[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]].map(([u, v]): Pt => [u! + x, v! + z]));
};
export const rounded = (w: number, d: number, r: number, n = 4, x = 0, z = 0): Poly => {
  const out: Pt[] = [];
  r = Math.min(r, w / 2 - 0.01, d / 2 - 0.01);
  for (const [k, sx, sz] of [[0, 1, 1], [1, -1, 1], [2, -1, -1], [3, 1, -1]] as const) {
    for (let i = 0; i <= n; i++) { const a = ((k + i / n) * Math.PI) / 2; out.push([x + sx * (w / 2 - r) + Math.cos(a) * r, z + sz * (d / 2 - r) + Math.sin(a) * r]); }
  }
  return poly(out, true);
};
export const ellipse = (w: number, d: number, n = 20, x = 0, z = 0): Poly => poly(Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * Math.PI * 2; return [x + (Math.cos(a) * w) / 2, z + (Math.sin(a) * d) / 2]; }), true);
/** Rectangle whose front bows outwards. */
export const bow = (w: number, d: number, out: number, n = 8): Poly => poly([[-w / 2, -d / 2], [w / 2, -d / 2], ...Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n; return [w / 2 - t * w, d / 2 - out + Math.sin(t * Math.PI) * out]; })], true);
export const ell = (w: number, d: number, a: number, b: number): Poly => poly([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, -d / 2 + b], [-w / 2 + a, -d / 2 + b], [-w / 2 + a, d / 2], [-w / 2, d / 2]]);
export const you = (w: number, d: number, a: number, b: number): Poly => poly([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [w / 2 - a, d / 2], [w / 2 - a, -d / 2 + b], [-w / 2 + a, -d / 2 + b], [-w / 2 + a, d / 2], [-w / 2, d / 2]]);
/** Flat block with a shallow recess down the middle of the front. */
export const notch = (w: number, d: number, nw: number, nd: number): Poly => poly([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [nw / 2, d / 2], [nw / 2, d / 2 - nd], [-nw / 2, d / 2 - nd], [-nw / 2, d / 2], [-w / 2, d / 2]]);

/** Outline with its corners rounded off. */
export function soften(q: Poly, r: number, n = 4): Poly {
  const { p } = q, out: Pt[] = [];
  p.forEach((b, i) => {
    const a = p[(i + p.length - 1) % p.length]!, c = p[(i + 1) % p.length]!, l1 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, k = Math.min(r, l1 * 0.42, l2 * 0.42);
    const s: Pt = [b[0] + ((a[0] - b[0]) / l1) * k, b[1] + ((a[1] - b[1]) / l1) * k], e: Pt = [b[0] + ((c[0] - b[0]) / l2) * k, b[1] + ((c[1] - b[1]) / l2) * k];
    for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t; out.push([u * u * s[0] + 2 * u * t * b[0] + t * t * e[0], u * u * s[1] + 2 * u * t * b[1] + t * t * e[1]]); }
  });
  return { p: out, soft: true };
}
/** Outline shrunk towards its middle. */
export const shrink = (q: Poly, k: number): Poly => ({ ...q, p: q.p.map(([x, z]): Pt => [x * k, z * k]) });
export const turn = (q: Poly, a: number, k = 1): Poly => ({ ...q, p: q.p.map(([x, z]): Pt => [(x * Math.cos(a) - z * Math.sin(a)) * k, (x * Math.sin(a) + z * Math.cos(a)) * k]) });
/** Grows (or shrinks) an outline evenly. */
export function grow(q: Poly, e: number): Poly {
  const { p } = q, n = p.length;
  return { ...q, p: p.map((b, i): Pt => {
    const a = p[(i + n - 1) % n]!, c = p[(i + 1) % n]!, l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const n1 = [(b[1] - a[1]) / l1, -(b[0] - a[0]) / l1] as const, n2 = [(c[1] - b[1]) / l2, -(c[0] - b[0]) / l2] as const, k = e / Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [b[0] + (n1[0] + n2[0]) * k, b[1] + (n1[1] + n2[1]) * k];
  }) };
}

/** Triangle mesh for buildings, compact enough to hold a whole town. */
export class Mesh {
  private pos: number[] = []; private nor: number[] = []; private col: number[] = []; private uv: number[] = []; private data: number[] = []; private idx: number[] = [];
  private bx = 0; private by = 0; private bz = 0; private co = 1; private si = 0; private seed = 0;
  /** `rough` leaves out ledges, roof clutter and fine curves, for buildings seen from far away. */
  constructor(private readonly rough = false) {}
  private plain(q: Poly): Poly { return this.rough && q.soft && q.p.length >= 12 ? { ...q, p: q.p.filter((_, i) => i % 2 === 0) } : q; }
  get empty(): boolean { return this.idx.length === 0; }
  /** Nothing is made above this height, for buildings whose roof carries a road. */
  lid = Infinity;
  /** One flat wall from a to b, seen from its right-hand side. */
  wall(a: Pt, b: Pt, y0: number, y1: number, hex: number, face: Face, floor0 = 0): void {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), bay = BAY[face] ?? 1, nx = (b[1] - a[1]) / (l || 1), nz = -(b[0] - a[0]) / (l || 1), u = bay === 1 ? l : Math.max(1, Math.round(l / bay)), f = (y: number) => (bay === 1 ? y : (y - floor0) / FLOOR);
    if (l < 0.02 || y1 <= y0) return;
    const A = this.v(a[0], y0, a[1], nx, 0, nz, 0, f(y0), hex, face), B = this.v(b[0], y0, b[1], nx, 0, nz, u, f(y0), hex, face), C = this.v(b[0], y1, b[1], nx, 0, nz, u, f(y1), hex, face), D = this.v(a[0], y1, a[1], nx, 0, nz, 0, f(y1), hex, face);
    this.idx.push(A, C, B, A, D, C);
  }
  /** Later shapes are placed relative to this point, with +z facing the street. */
  at(x: number, y: number, z: number, rot: number, seed: number): void { this.bx = x; this.by = y; this.bz = z; this.co = Math.cos(rot); this.si = Math.sin(rot); this.seed = Math.floor(seed * 255); }
  private v(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, w: number, hex: number, face: Face, side = 0): number {
    const c = rgb(hex), { co, si } = this;
    this.pos.push(this.bx + x * co + z * si, this.by + y, this.bz - x * si + z * co);
    this.nor.push((nx * co + nz * si) * 127, ny * 127, (-nx * si + nz * co) * 127, 0);
    this.col.push(c[0] * 65535, c[1] * 65535, c[2] * 65535, 65535);
    this.uv.push(u, w); this.data.push(face, this.seed, side, 0);
    return this.pos.length / 3 - 1;
  }
  /** Walls between two outlines with the same number of points, which may lean, taper or twist. */
  loft(a: Poly, b: Poly, y0: number, y1: number | ((x: number, z: number) => number), hex: number, face: Face, floor0 = 0): void {
    if (y0 >= this.lid - 0.05) return;
    if (this.lid < Infinity) { const h = y1, lid = this.lid; y1 = typeof h === 'number' ? Math.min(h, lid) : (x: number, z: number) => Math.min(h(x, z), lid); }
    a = this.plain(a); b = this.plain(b);
    const n = a.p.length, bay = BAY[face] ?? 1, top = typeof y1 === 'number' ? () => y1 : y1;
    const len = a.p.map((p, i) => { const q = a.p[(i + 1) % n]!; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
    const norm = a.p.map((p, i) => { const q = a.p[(i + 1) % n]!; return [(q[1] - p[1]) / (len[i]! || 1), -(q[0] - p[0]) / (len[i]! || 1)] as const; });
    const all = len.reduce((s, l) => s + l, 0), smoothK = Math.max(1, Math.round(all / bay)) / all;
    let u = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, p = a.p[i]!, q = a.p[j]!, r = b.p[i]!, s = b.p[j]!;
      if (len[i]! < 0.02) continue;
      const du = a.soft ? len[i]! * smoothK : bay === 1 ? len[i]! : Math.max(1, Math.round(len[i]! / bay)), nn = norm[i]!;
      // Smooth only across gentle bends, so a curved front still has crisp corners.
      const blend = (k: number) => { const m = norm[(k + n) % n]!; if (!a.soft || m[0] * nn[0] + m[1] * nn[1] < 0.8) return nn; const l = Math.hypot(m[0] + nn[0], m[1] + nn[1]); return [(m[0] + nn[0]) / l, (m[1] + nn[1]) / l] as const; };
      const na = blend(i - 1), nb = blend(i + 1), f = (y: number) => (bay === 1 ? y : (y - floor0) / FLOOR), side = a.soft ? 0 : (i * 37) % 200;
      const tp = top(r[0], r[1]), tq = top(s[0], s[1]);
      const A = this.v(p[0], y0, p[1], na[0], 0, na[1], u, f(y0), hex, face, side), B = this.v(q[0], y0, q[1], nb[0], 0, nb[1], u + du, f(y0), hex, face, side);
      const C = this.v(s[0], tq, s[1], nb[0], 0, nb[1], u + du, f(tq), hex, face, side), D = this.v(r[0], tp, r[1], na[0], 0, na[1], u, f(tp), hex, face, side);
      this.idx.push(A, C, B, A, D, C);
      u += du;
    }
  }
  /** Level (or sloping) surface filling an outline. */
  cap(q: Poly, y: number | ((x: number, z: number) => number), hex: number, face: Face = F.slab, down = false): void {
    if ((this.rough && down) || (typeof y === 'number' && y > this.lid + 0.01)) return;
    q = this.plain(q);
    const top = typeof y === 'number' ? () => y : (x: number, z: number) => Math.min(y(x, z), this.lid), base = this.pos.length / 3;
    for (const [x, z] of q.p) this.v(x, top(x, z), z, 0, down ? -1 : 1, 0, x, z, hex, face);
    for (const t of THREE.ShapeUtils.triangulateShape(q.p.map(([x, z]) => new THREE.Vector2(x, z)), [])) {
      const [a, b, c] = t as [number, number, number], [p, r, s] = [q.p[a]!, q.p[b]!, q.p[c]!];
      const up = (r[0] - p[0]) * (s[1] - p[1]) - (r[1] - p[1]) * (s[0] - p[0]) < 0;
      if (up !== down) this.idx.push(base + a, base + b, base + c); else this.idx.push(base + a, base + c, base + b);
    }
  }
  prism(q: Poly, y0: number, y1: number, hex: number, face: Face, roof = 0xa8a49b, floor0 = 0): void { this.loft(q, q, y0, y1, hex, face, floor0); this.cap(q, y1, roof); }
  /** Thin ledge running round an outline: floor slabs, cornices, parapets. */
  band(q: Poly, y0: number, y1: number, out: number, hex: number, inner = 0, under = true): void {
    if (this.rough) return;
    const o = grow(q, out), i = grow(q, inner);
    this.loft(o, o, y0, y1, hex, F.plain);
    this.ring(i, o, y1, hex, false);
    if (under) this.ring(i, o, y0, hex, true);
  }
  parapet(q: Poly, y: number, h: number, hex: number): void {
    if (this.rough) return;
    const i = grow(q, -0.25);
    this.loft(q, q, y, y + h, hex, F.plain);
    this.ring(i, q, y + h, hex, false);
    this.loft({ ...i, p: [...i.p].reverse() }, { ...i, p: [...i.p].reverse() }, y, y + h, hex, F.plain);
  }
  private ring(i: Poly, o: Poly, y: number, hex: number, down: boolean): void {
    if (y > this.lid + 0.01) return;
    const n = o.p.length, base = this.pos.length / 3, ny = down ? -1 : 1;
    for (let k = 0; k < n; k++) { const a = i.p[k]!, b = o.p[k]!; this.v(a[0], y, a[1], 0, ny, 0, a[0], a[1], hex, F.plain); this.v(b[0], y, b[1], 0, ny, 0, b[0], b[1], hex, F.plain); }
    for (let k = 0; k < n; k++) { const a = base + k * 2, b = base + ((k + 1) % n) * 2; if (down) this.idx.push(a, a + 1, b + 1, a, b + 1, b); else this.idx.push(a, b + 1, a + 1, a, b, b + 1); }
  }
  box(x: number, z: number, y0: number, y1: number, w: number, d: number, hex: number, face: Face = F.plain, roof = hex): void { if (!this.rough || Math.max(w, d) > 5) this.prism(rect(w, d, x, z), y0, y1, hex, face, roof); }
  drum(x: number, z: number, y0: number, y1: number, r: number, hex: number, r1 = r): void { if (this.rough && r < 1.5) return; const a = ellipse(r * 2, r * 2, 10, x, z), b = ellipse(r1 * 2, r1 * 2, 10, x, z); this.loft(a, b, y0, y1, hex, F.plain); this.cap(b, y1, hex, F.plain); }
  /** Any flat shape, corners in order round the edge, lit from the side it faces. */
  sheet(pts: [number, number, number][], hex: number, face: Face, up = true): void {
    if (Math.max(...pts.map((p) => p[1])) > this.lid) return;
    const [a, b, c] = pts as [[number, number, number], [number, number, number], [number, number, number]];
    const n = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize();
    const flip = up ? n.y < 0 : false;
    if (flip) n.negate();
    const e = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), g = new THREE.Vector3().crossVectors(n, e), base = this.pos.length / 3;
    for (const p of pts) { const d = new THREE.Vector3(p[0] - a[0], p[1] - a[1], p[2] - a[2]); this.v(p[0], p[1], p[2], n.x, n.y, n.z, d.dot(e), Math.abs(d.dot(g)), hex, face); }
    for (let i = 1; i < pts.length - 1; i++) if (flip) this.idx.push(base, base + i + 1, base + i); else this.idx.push(base, base + i, base + i + 1);
  }
  /** Pitched roof with eaves. `hip` 0 gives plain gables, larger values slope the ends as well. */
  pitched(x: number, z: number, w: number, d: number, y: number, h: number, hip: number, hex: number, wall: number): void {
    const a = w / 2, b = d / 2, t = a - hip, P = (px: number, py: number, pz: number): [number, number, number] => [x + px, y + py, z + pz];
    this.sheet([P(-a, 0, b), P(a, 0, b), P(t, h, 0), P(-t, h, 0)], hex, F.tile);
    this.sheet([P(a, 0, -b), P(-a, 0, -b), P(-t, h, 0), P(t, h, 0)], hex, F.tile);
    for (const s of [-1, 1]) {
      const tri = s > 0 ? [P(a, 0, b), P(a, 0, -b), P(t, h, 0)] : [P(-a, 0, -b), P(-a, 0, b), P(-t, h, 0)];
      this.sheet(tri, hip > 0.1 ? hex : wall, hip > 0.1 ? F.tile : F.plain, hip > 0.1);
    }
    if (this.rough) return;
    this.cap(rect(w, d, x, z), y - 0.02, 0x8d8578, F.plain, true);
    this.loft(rect(w, d, x, z), rect(w, d, x, z), y - 0.18, y + 0.02, 0xd8d2c4, F.plain);
  }
  build(ox: number, oz: number): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(), p = new Float32Array(this.pos);
    for (let i = 0; i < p.length; i += 3) { p[i]! -= ox; p[i + 2]! -= oz; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.nor), 4, true));
    g.setAttribute('color', new THREE.BufferAttribute(new Uint16Array(this.col), 4, true));
    g.setAttribute('wall', new THREE.BufferAttribute(new Float32Array(this.uv), 2));
    g.setAttribute('info', new THREE.BufferAttribute(new Uint8Array(this.data), 4));
    g.setIndex(p.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.idx), 1) : new THREE.BufferAttribute(new Uint16Array(this.idx), 1));
    g.computeBoundingSphere();
    return g;
  }
}
