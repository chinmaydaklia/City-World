import * as THREE from 'three';

/** Surface kinds, used by the road material for texture and shine. */
export const K = { asphalt: 0, concrete: 1, paint: 2, grass: 3, metal: 4, paving: 5, wall: 6 } as const;
export type Kind = (typeof K)[keyof typeof K];
export interface V3 { x: number; y: number; z: number }

const cols = new Map<number, [number, number, number]>();
const tmp = new THREE.Color();
export function rgb(hex: number): [number, number, number] {
  let c = cols.get(hex);
  if (!c) { tmp.set(hex); cols.set(hex, (c = [tmp.r, tmp.g, tmp.b])); }
  return c;
}

/** Growable triangle mesh. */
export class Geo {
  pos: number[] = []; nor: number[] = []; col: number[] = []; kind: number[] = []; idx: number[] = [];
  get count(): number { return this.pos.length / 3; }
  v(x: number, y: number, z: number, nx: number, ny: number, nz: number, hex: number, kind: Kind, dim = 1): number {
    const c = rgb(hex);
    this.pos.push(x, y, z); this.nor.push(nx, ny, nz); this.col.push(c[0] * dim, c[1] * dim, c[2] * dim); this.kind.push(kind);
    return this.pos.length / 3 - 1;
  }
  tri(a: number, b: number, c: number): void { this.idx.push(a, b, c); }
  /** Flat quad, corners anticlockwise seen from the front. */
  quad(a: V3, b: V3, c: V3, d: V3, hex: number, kind: Kind, dim = 1): void {
    // Across the diagonals, so a corner squeezed to nothing still faces the right way.
    const ux = c.x - a.x, uy = c.y - a.y, uz = c.z - a.z, wx = d.x - b.x, wy = d.y - b.y, wz = d.z - b.z;
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    const i = [a, b, c, d].map((p) => this.v(p.x, p.y, p.z, nx, ny, nz, hex, kind, dim));
    this.tri(i[0]!, i[1]!, i[2]!); this.tri(i[0]!, i[2]!, i[3]!);
  }
  /** Box standing on y0, with its length along the unit direction (ux, uz). */
  box(x: number, z: number, y0: number, y1: number, ux: number, uz: number, len: number, wid: number, hex: number, kind: Kind): void {
    const p = (a: number, b: number, y: number): V3 => ({ x: x + ux * a * len * 0.5 - uz * b * wid * 0.5, y, z: z + uz * a * len * 0.5 + ux * b * wid * 0.5 });
    const ring: [number, number][] = [[-1, -1], [-1, 1], [1, 1], [1, -1]];
    ring.forEach(([a, b], i) => { const [c, d] = ring[(i + 1) % 4]!; this.quad(p(a, b, y0), p(c, d, y0), p(c, d, y1), p(a, b, y1), hex, kind); });
    this.quad(p(-1, -1, y1), p(-1, 1, y1), p(1, 1, y1), p(1, -1, y1), hex, kind);
    this.quad(p(-1, 1, y0), p(-1, -1, y0), p(1, -1, y0), p(1, 1, y0), hex, kind, 0.7);
  }
  cylinder(x: number, z: number, y0: number, y1: number, r0: number, r1: number, hex: number, kind: Kind, n = 10): void {
    const base = this.count;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      this.v(x + c * r0, y0, z + s * r0, c, 0, s, hex, kind); this.v(x + c * r1, y1, z + s * r1, c, 0, s, hex, kind);
    }
    for (let i = 0; i < n; i++) { const a = base + i * 2; this.tri(a, a + 1, a + 2); this.tri(a + 1, a + 3, a + 2); }
  }
  /** Square rod between two points. */
  rod(p: V3, q: V3, r: number, hex: number, kind: Kind): void {
    const d = new THREE.Vector3(q.x - p.x, q.y - p.y, q.z - p.z).normalize();
    const u = new THREE.Vector3(0, 1, 0).cross(d);
    if (u.lengthSq() < 1e-4) u.set(1, 0, 0);
    u.normalize().multiplyScalar(r);
    const w = new THREE.Vector3().crossVectors(d, u);
    const at = (o: V3, i: number): V3 => { const a = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i % 4]!; return { x: o.x + u.x * a[0]! + w.x * a[1]!, y: o.y + u.y * a[0]! + w.y * a[1]!, z: o.z + u.z * a[0]! + w.z * a[1]! }; };
    for (let i = 0; i < 4; i++) this.quad(at(p, i), at(p, i + 1), at(q, i + 1), at(q, i), hex, kind);
  }
  append(g: Geo): void {
    const o = this.count;
    for (const k of ['pos', 'nor', 'col', 'kind'] as const) { const a = this[k], b = g[k]; for (let i = 0; i < b.length; i++) a.push(b[i]!); }
    for (const i of g.idx) this.idx.push(i + o);
  }
  toBuffer(ox: number, oz: number): THREE.BufferGeometry {
    const b = new THREE.BufferGeometry(), p = new Float32Array(this.pos);
    for (let i = 0; i < p.length; i += 3) { p[i]! -= ox; p[i + 2]! -= oz; }
    b.setAttribute('position', new THREE.BufferAttribute(p, 3));
    b.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(this.nor, (v) => Math.round(v * 127)), 3, true));
    b.setAttribute('color', new THREE.BufferAttribute(Uint16Array.from(this.col, (v) => Math.round(Math.min(1, v) * 65535)), 3, true));
    b.setAttribute('kind', new THREE.BufferAttribute(new Uint8Array(this.kind), 1));
    b.setIndex(this.idx);
    return b;
  }
}
