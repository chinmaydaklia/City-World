import * as THREE from 'three';
import type { VehicleKind } from '../sim/traffic';
import { rgb } from './geo';

/** Surface kinds, matched by number in the vehicle shader. */
const V = { paint: 0, matte: 1, glass: 2, head: 3, tail: 4, left: 5, right: 6, metal: 7 } as const;
type VK = (typeof V)[keyof typeof V];
type P = [number, number, number];
type Skin = [number, VK];
const BLACK = 0x17191b, RUBBER = 0x1d1e20, DARK = 0x2a2d30, STEEL = 0x9ba1a6, GLASS = 0x1c262c, WHITE = 0xe9e7e0, PLATE = 0xe8d36a, SKIN = 0x8a5a3c;

/** Builds one vehicle: x forward, y up, z to the right. Edges softer than 45 degrees are shaded round. */
class Model {
  private readonly tris: { p: [P, P, P]; n: P; hex: number; kind: VK }[] = [];
  tri(a: P, b: P, c: P, [hex, kind]: Skin): void {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]] as const;
    const n: P = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n);
    if (l < 1e-7) return;
    this.tris.push({ p: [a, b, c], n: [n[0] / l, n[1] / l, n[2] / l], hex, kind });
  }
  quad(a: P, b: P, c: P, d: P, s: Skin): void { this.tri(a, b, c, s); this.tri(a, c, d, s); }
  /** Skin over cross-sections. Each is [x, [half width, height]...] from the sill over to the middle of the roof. */
  loft(st: [number, ...[number, number][]][], skin: (gap: number, band: number) => Skin, caps: Skin | null = [BLACK, V.matte], z = 0): void {
    const ring = (s: (typeof st)[number]): P[] => { const [x, ...h] = s, r = h.map(([w, y]): P => [x, y, z + w]), l = [...h].reverse().filter(([w]) => w > 1e-4).map(([w, y]): P => [x, y, z - w]); return [...r, ...l]; };
    const rs = st.map(ring), m = st[0]!.length - 2;
    for (let i = 0; i < rs.length - 1; i++) {
      const a = rs[i]!, b = rs[i + 1]!, n = a.length;
      for (let k = 0; k < n - 1; k++) { const band = k < m ? k : n - 2 - k; this.quad(b[k]!, b[k + 1]!, a[k + 1]!, a[k]!, skin(i, band)); }
    }
    if (caps) for (const [r, f] of [[rs[0]!, 1], [rs[rs.length - 1]!, 0]] as const) for (let k = 1; k < r.length - 1; k++) { if (f) this.tri(r[0]!, r[k]!, r[k + 1]!, caps); else this.tri(r[0]!, r[k + 1]!, r[k]!, caps); }
  }
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, s: Skin, top: Skin = s): void {
    const p = (x: number, y: number, z: number): P => [x, y, z];
    this.quad(p(x1, y0, z0), p(x1, y1, z0), p(x1, y1, z1), p(x1, y0, z1), s); this.quad(p(x0, y0, z1), p(x0, y1, z1), p(x0, y1, z0), p(x0, y0, z0), s);
    this.quad(p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1), s); this.quad(p(x1, y0, z0), p(x0, y0, z0), p(x0, y1, z0), p(x1, y1, z0), s);
    this.quad(p(x0, y1, z1), p(x1, y1, z1), p(x1, y1, z0), p(x0, y1, z0), top);
  }
  /** Flat panel facing forward (+1) or back (-1). */
  panel(x: number, face: 1 | -1, y0: number, y1: number, z0: number, z1: number, s: Skin): void {
    if (face > 0) this.quad([x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1], s); else this.quad([x, y0, z1], [x, y1, z1], [x, y1, z0], [x, y0, z0], s);
  }
  wheel(x: number, z: number, r: number, w: number, n = 12): void {
    const at = (i: number, k: number, d: number): P => [x + Math.cos((i / n) * Math.PI * 2) * k, r + Math.sin((i / n) * Math.PI * 2) * k, d], a = z - w / 2, b = z + w / 2, out = z >= 0 ? b : a;
    for (let i = 0; i < n; i++) {
      this.quad(at(i, r, a), at(i + 1, r, a), at(i + 1, r, b), at(i, r, b), [RUBBER, V.matte]);
      for (const d of z === 0 ? [a, b] : [out]) {
        const face = (p: P, q: P, s: P, t: P, k: Skin) => { if (d === b) this.quad(p, q, s, t, k); else this.quad(t, s, q, p, k); };
        face(at(i, r * 0.62, d), at(i, r, d), at(i + 1, r, d), at(i + 1, r * 0.62, d), [RUBBER, V.matte]);
        face(at(i, 0.001, d), at(i, r * 0.62, d), at(i + 1, r * 0.62, d), at(i + 1, 0.001, d), [i % 2 ? STEEL : 0x6f757a, V.metal]);
      }
    }
  }
  /** Dark arch behind a wheel. */
  arch(x: number, z: number, r: number, y: number): void {
    const n = 10, s = Math.sign(z);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI, b = ((i + 1) / n) * Math.PI, p: P = [x + Math.cos(a) * r, y + Math.sin(a) * r, z], q: P = [x + Math.cos(b) * r, y + Math.sin(b) * r, z]; if (s > 0) this.tri([x, y, z], p, q, [BLACK, V.matte]); else this.tri([x, y, z], q, p, [BLACK, V.matte]); }
  }
  ball(x: number, y: number, z: number, rx: number, ry: number, rz: number, s: Skin, n = 8): void {
    const m = Math.max(3, n >> 1), at = (i: number, k: number): P => { const a = (i / n) * Math.PI * 2, b = (k / m) * Math.PI - Math.PI / 2; return [x + Math.cos(a) * Math.cos(b) * rx, y + Math.sin(b) * ry, z + Math.sin(a) * Math.cos(b) * rz]; };
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) this.quad(at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k), s);
  }
  limb(a: P, b: P, r: number, s: Skin): void {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, l = Math.hypot(...d) || 1, h = Math.abs(d[1] / l) > 0.9 ? [1, 0, 0] as const : [0, 1, 0] as const;
    let u = [d[1] * h[2] - d[2] * h[1], d[2] * h[0] - d[0] * h[2], d[0] * h[1] - d[1] * h[0]];
    const ul = Math.hypot(...u); u = u.map((q) => (q / ul) * r);
    const w = [d[1] * u[2]! - d[2] * u[1]!, d[2] * u[0]! - d[0] * u[2]!, d[0] * u[1]! - d[1] * u[0]!].map((q) => q / l);
    const at = (p: P, i: number): P => { const an = (i / 5) * Math.PI * 2, c = Math.cos(an), e = Math.sin(an); return [p[0] + u[0]! * c + w[0]! * e, p[1] + u[1]! * c + w[1]! * e, p[2] + u[2]! * c + w[2]! * e]; };
    for (let i = 0; i < 5; i++) this.quad(at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), s);
  }
  lamps(front: number, back: number, y: number, z0: number, z1: number, h: number, yb = y, ind = 0.12): void {
    for (const s of [-1, 1] as const) {
      const [a, b] = s < 0 ? [-z1, -z0] : [z0, z1], [ia, ib] = s < 0 ? [-z1 - ind, -z1] : [z1, z1 + ind], k = s < 0 ? V.left : V.right;
      this.panel(front, 1, y, y + h, a, b, [0xf4f5f0, V.head]); this.panel(back, -1, yb, yb + h * 1.15, a, b, [0xa3140f, V.tail]);
      this.panel(front - 0.02, 1, y, y + h, ia, ib, [0xd9831f, k]); this.panel(back + 0.02, -1, yb, yb + h * 1.15, ia, ib, [0xd9831f, k]);
    }
  }
  bake(): THREE.BufferGeometry {
    const near = new Map<string, P[]>(), key = (p: P) => p.map((q) => Math.round(q * 500)).join();
    for (const t of this.tris) for (const p of t.p) { const k = key(p), l = near.get(k); if (l) l.push(t.n); else near.set(k, [t.n]); }
    const pos: number[] = [], nor: number[] = [], col: number[] = [], kind: number[] = [], idx: number[] = [], seen = new Map<string, number>();
    for (const t of this.tris) for (const p of t.p) {
      const n = [0, 0, 0];
      for (const q of near.get(key(p))!) if (q[0] * t.n[0] + q[1] * t.n[1] + q[2] * t.n[2] > 0.72) { n[0]! += q[0]; n[1]! += q[1]; n[2]! += q[2]; }
      const l = Math.hypot(...n) || 1, m = n.map((q) => Math.round((q / l) * 127)), id = `${key(p)}|${m}|${t.hex}|${t.kind}`;
      let i = seen.get(id);
      if (i === undefined) { i = pos.length / 3; seen.set(id, i); pos.push(...p); nor.push(...m, 0); col.push(...rgb(t.hex).map((c) => c * 65535), 65535); kind.push(t.kind, 0, 0, 0); }
      idx.push(i);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(nor), 4, true));
    g.setAttribute('color', new THREE.BufferAttribute(new Uint16Array(col), 4, true)); g.setAttribute('kind', new THREE.BufferAttribute(new Uint8Array(kind), 4));
    g.setIndex(idx);
    return g;
  }
}

const paint: Skin = [0xffffff, V.paint], glass: Skin = [GLASS, V.glass], black: Skin = [BLACK, V.matte], dark: Skin = [DARK, V.matte];
/** Station of a car-like body: x, half width, sill, waist, belt, roof heights and half width of the roof. */
const body = (x: number, w: number, y0: number, y1: number, y2: number, y3: number, r: number): [number, ...[number, number][]] => [x, [w * 0.93, y0], [w, y0 + 0.16], [w, y1], [w * 0.955, y2], [r + 0.03, y3 - 0.05], [r * 0.82, y3], [0, y3 + 0.025]];

function rider(m: Model, x: number, y: number, z: number, lean: number, fine: boolean): void {
  m.ball(x + lean * 0.5, y + 0.3, z, 0.17, 0.33, 0.21, paint, fine ? 8 : 5);
  m.ball(x + lean, y + 0.74, z, 0.145, 0.16, 0.135, [0x23272b, V.metal], fine ? 8 : 5);
}

function car(m: Model, fine: boolean): void {
  let st = [
    body(-2.05, 0.72, 0.42, 0.56, 0.74, 0.78, 0.5), body(-1.97, 0.83, 0.28, 0.62, 0.92, 0.96, 0.6), body(-1.72, 0.865, 0.24, 0.66, 0.96, 1.0, 0.63), body(-1.2, 0.875, 0.22, 0.66, 0.95, 1.4, 0.56), body(-0.42, 0.875, 0.22, 0.66, 0.93, 1.475, 0.58),
    body(-0.32, 0.875, 0.22, 0.66, 0.93, 1.475, 0.58), body(0.32, 0.875, 0.22, 0.66, 0.92, 1.43, 0.56), body(1.08, 0.87, 0.22, 0.64, 0.89, 0.93, 0.64), body(1.7, 0.85, 0.24, 0.6, 0.8, 0.84, 0.58), body(1.96, 0.8, 0.3, 0.55, 0.7, 0.73, 0.5), body(2.05, 0.7, 0.38, 0.5, 0.6, 0.62, 0.42),
  ];
  const pick = fine ? null : [0, 2, 3, 6, 7, 8, 10];
  if (pick) st = pick.map((i) => st[i]!);
  const [a, c, d] = fine ? [2, 6, 4] : [1, 3, -1];
  m.loft(st, (g, band) => (g < a || g > c ? paint : band === 3 ? (g === d ? black : glass) : band > 3 && (g === a || g === c) ? glass : band === 0 && fine ? dark : paint), paint);
  m.lamps(2.03, -2.04, 0.56, 0.4, 0.62, 0.13, 0.66, 0.1);
  if (!fine) return;
  m.panel(2.056, 1, 0.4, 0.53, -0.4, 0.4, black); m.panel(2.06, 1, 0.42, 0.5, -0.17, 0.17, [WHITE, V.matte]); m.panel(-2.06, -1, 0.5, 0.6, -0.19, 0.19, [WHITE, V.matte]);
  for (const s of [-1, 1]) { for (const x of [-1.27, 1.28]) { m.arch(x, s * 0.879, 0.38, 0.33); m.wheel(x, s * 0.79, 0.315, 0.2); } m.box(0.62, 0.78, 0.9, 1.02, s < 0 ? -1.0 : 0.86, s < 0 ? -0.86 : 1.0, paint); }
}

function van(m: Model, fine: boolean): void {
  let st = [body(-2.4, 0.86, 0.36, 0.7, 1.0, 1.82, 0.7), body(-2.34, 0.93, 0.3, 0.75, 1.08, 1.92, 0.76), body(-0.5, 0.95, 0.28, 0.75, 1.08, 1.98, 0.78), body(-0.38, 0.95, 0.28, 0.75, 1.08, 1.98, 0.78), body(1.05, 0.95, 0.28, 0.75, 1.06, 1.93, 0.75), body(1.78, 0.94, 0.28, 0.75, 1.02, 1.12, 0.72), body(2.28, 0.88, 0.32, 0.65, 0.84, 0.9, 0.64), body(2.4, 0.78, 0.4, 0.56, 0.7, 0.73, 0.54)];
  if (!fine) st = [0, 2, 4, 5, 7].map((i) => st[i]!);
  const ws = fine ? 4 : 2;
  m.loft(st, (g, band) => (band === 3 && g <= ws ? (fine && (g === 0 || g === 2) ? paint : glass) : band > 3 && g === ws ? glass : band === 0 && fine ? dark : paint), paint);
  m.lamps(2.4, -2.41, 0.6, 0.45, 0.7, 0.15, 0.75, 0.1);
  if (!fine) return;
  m.panel(-2.415, -1, 1.15, 1.68, -0.62, 0.62, glass); m.panel(2.41, 1, 0.42, 0.55, -0.42, 0.42, black); m.panel(-2.415, -1, 0.52, 0.63, -0.2, 0.2, [PLATE, V.matte]);
  for (const s of [-1, 1]) { for (const x of [-1.5, 1.55]) { m.arch(x, s * 0.955, 0.4, 0.35); m.wheel(x, s * 0.86, 0.33, 0.21); } m.box(1.25, 1.42, 1.02, 1.24, s < 0 ? -1.12 : 0.94, s < 0 ? -0.94 : 1.12, black); }
}

function bus(m: Model, fine: boolean): void {
  const s = (x: number, w: number, y3: number, r: number, y0 = 0.42): [number, ...[number, number][]] => [x, [w * 0.97, y0], [w, 0.75], [w, 1.28], [w * 0.985, 2.35], [w * 0.95, y3 - 0.2], [r, y3], [0, y3 + 0.04]];
  const xs = fine ? [-4.24, -3.1, -3.02, -1.9, -1.82, -0.7, -0.62, 0.5, 0.58, 1.7, 1.78, 2.9, 2.98, 4.0] : [-4.24, 3.4, 4.0];
  const st = [s(-4.3, 1.1, 2.9, 0.92, 0.55), ...xs.map((x) => s(x, 1.2, 3, 1)), s(4.22, 1.15, 2.92, 0.95, 0.5), s(4.3, 1.02, 2.8, 0.85, 0.6)];
  m.loft(st, (g, band) => (band === 2 ? (fine && g >= 1 && g < xs.length && g % 2 === 0 ? [0xd8d6cd, V.matte] : g === 0 ? paint : glass) : band === 1 ? paint : band === 0 ? (fine ? dark : paint) : [0xe6e3da, V.metal]), paint);
  m.panel(4.31, 1, 1.3, 2.3, -0.98, 0.98, glass); m.panel(4.315, 1, 2.42, 2.7, -0.7, 0.7, [0xe08a1e, V.matte]); m.panel(-4.31, -1, 1.5, 2.3, -0.8, 0.8, glass);
  m.lamps(4.32, -4.32, 0.78, 0.6, 0.88, 0.2, 0.85, 0.12);
  if (!fine) return;
  m.box(-1.6, 0.9, 3.0, 3.22, -0.7, 0.7, [0xcfccc3, V.matte]); m.panel(4.33, 1, 0.6, 0.7, -0.22, 0.22, [PLATE, V.matte]);
  for (const z of [-1, 1]) { for (const x of [-2.6, 2.75]) { m.arch(x, z * 1.207, 0.56, 0.48); m.wheel(x, z * 1.09, 0.47, 0.26, 14); } m.box(4.1, 4.3, 1.7, 2.15, z < 0 ? -1.42 : 1.2, z < 0 ? -1.2 : 1.42, black); }
}

function truck(m: Model, fine: boolean): void {
  // A painted Indian goods carrier: bright cab with a crown board, wooden body with a tarpaulin.
  const c = (x: number, w: number, y2: number, y3: number, r: number): [number, ...[number, number][]] => [x, [w * 0.96, 0.62], [w, 0.8], [w, 1.42], [w * 0.97, y2], [r, y3], [0, y3 + 0.04]];
  m.loft([c(1.72, 1.08, 2.2, 2.42, 0.92), c(3.05, 1.1, 2.18, 2.4, 0.92), c(3.4, 1.06, 1.5, 1.56, 0.92), c(3.5, 0.98, 1.3, 1.34, 0.86)], (g, band) => (g === 0 && band === 2 ? glass : g === 1 && band >= 2 ? glass : paint), paint);
  m.box(1.9, 3.1, 2.44, 2.72, -0.95, 0.95, [0xf0b429, V.metal]);
  m.box(-3.5, 1.55, 0.95, 1.1, -1.13, 1.13, dark);
  const wood: Skin = [0xb5562b, V.matte], rib: Skin = [0xe9b53a, V.matte];
  m.box(-3.48, 1.5, 1.1, 2.25, -1.15, 1.15, wood);
  m.loft([[-3.46, [1.13, 2.25], [1.0, 2.75], [0, 3.0]], [1.48, [1.13, 2.25], [1.0, 2.85], [0, 3.08]]], () => [0x54604a, V.matte], [0x4a5541, V.matte]);
  m.lamps(3.52, -3.5, 0.92, 0.55, 0.82, 0.2, 0.7, 0.12);
  if (!fine) return;
  for (let x = -3.4; x < 1.5; x += 0.8) for (const z of [-1, 1]) m.box(x, x + 0.09, 1.1, 2.3, z < 0 ? -1.19 : 1.15, z < 0 ? -1.15 : 1.19, rib);
  for (const z of [-1, 1]) m.box(-3.48, 1.5, 1.62, 1.72, z < 0 ? -1.18 : 1.15, z < 0 ? -1.15 : 1.18, [0x2f6f8f, V.matte]);
  m.panel(3.51, 1, 0.86, 1.2, -0.42, 0.42, black); m.panel(3.53, 1, 0.68, 0.79, -0.2, 0.2, [PLATE, V.matte]); m.panel(-3.5, -1, 1.35, 1.95, -0.8, 0.8, [0x2f7d4f, V.matte]); m.panel(-3.51, -1, 1.5, 1.8, -0.55, 0.55, [0xf3d25a, V.matte]);
  for (const z of [-1, 1]) { m.wheel(2.6, z * 0.98, 0.46, 0.26); m.wheel(-1.55, z * 0.96, 0.46, 0.36); m.wheel(-2.6, z * 0.96, 0.46, 0.36); m.box(2.95, 3.1, 1.6, 2.0, z < 0 ? -1.34 : 1.1, z < 0 ? -1.1 : 1.34, black); }
}

function auto(m: Model, fine: boolean): void {
  // Three-wheeler: narrow nose, raked windscreen, curved canopy, open sides.
  const lower = (x: number, w: number, y0: number, y1: number): [number, ...[number, number][]] => [x, [w * 0.9, y0], [w, y0 + 0.14], [w, y1 - 0.08], [w * 0.92, y1], [0, y1 + 0.01]];
  m.loft([lower(-1.36, 0.58, 0.34, 0.86), lower(-1.26, 0.66, 0.26, 0.96), lower(-0.55, 0.67, 0.24, 0.92), lower(-0.45, 0.67, 0.24, 0.42), lower(0.45, 0.63, 0.24, 0.42), lower(0.6, 0.6, 0.26, 0.86), lower(0.98, 0.42, 0.34, 0.94), lower(1.2, 0.24, 0.44, 0.84), lower(1.3, 0.14, 0.5, 0.72)].filter((_, i) => fine || ![1, 7].includes(i)), () => paint, paint);
  const top: Skin = [0xf0bd1c, V.metal], roof = (x: number, w: number, y0: number, y1: number): [number, ...[number, number][]] => [x, [w, y0], [w * 0.97, y1 - 0.12], [w * 0.78, y1], [0, y1 + 0.03]];
  m.loft([roof(-1.34, 0.6, 0.95, 1.52), roof(-1.2, 0.66, 0.95, 1.68), roof(-0.62, 0.67, 0.95, 1.74), roof(-0.6, 0.67, 1.46, 1.74), roof(0.3, 0.64, 1.46, 1.7), roof(0.5, 0.58, 1.44, 1.6)], (g, b) => (fine && g < 2 && b === 0 ? [0x24282b, V.matte] : top), [0x24282b, V.matte]);
  m.quad([0.5, 1.5, -0.55], [0.5, 1.5, 0.55], [0.76, 0.9, 0.5], [0.76, 0.9, -0.5], glass); m.quad([0.76, 0.9, -0.5], [0.76, 0.9, 0.5], [0.5, 1.5, 0.55], [0.5, 1.5, -0.55], glass);
  m.panel(1.31, 1, 0.58, 0.74, -0.09, 0.09, [0xf4f5f0, V.head]);
  for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-0.55, -0.38] : [0.38, 0.55]; m.panel(-1.37, -1, 0.55, 0.7, a, b, [0xa3140f, V.tail]); m.panel(-1.375, -1, 0.72, 0.8, a, b, [0xd9831f, s < 0 ? V.left : V.right]); }
  if (!fine) return;
  for (const s of [-1, 1]) { m.limb([0.72, 0.9, s * 0.52], [0.48, 1.52, s * 0.57], 0.025, black); m.limb([-0.5, 0.9, s * 0.63], [-0.55, 1.5, s * 0.64], 0.03, black); m.wheel(-0.86, s * 0.58, 0.24, 0.13, 10); }
  m.wheel(0.98, 0, 0.23, 0.12, 10); m.box(-0.95, -0.45, 0.42, 0.66, -0.58, 0.58, [0x3a2a26, V.matte]);
  m.ball(0.02, 0.86, 0, 0.17, 0.32, 0.22, [0xa98f63, V.matte]); m.ball(0.06, 1.27, 0, 0.11, 0.13, 0.1, [SKIN, V.matte]);
}

function bike(m: Model, fine: boolean): void {
  m.loft([[-0.75, [0.05, 0.7], [0.09, 0.78], [0, 0.84]], [-0.1, [0.13, 0.55], [0.15, 0.72], [0, 0.8]], [0.1, [0.15, 0.55], [0.18, 0.82], [0, 0.95]], [0.5, [0.08, 0.6], [0.1, 0.84], [0, 0.9]]], (g) => (g === 0 ? black : paint), black);
  m.panel(0.66, 1, 0.76, 0.94, -0.1, 0.1, [0xf4f5f0, V.head]); m.panel(-0.8, -1, 0.66, 0.78, -0.1, 0.1, [0xa3140f, V.tail]);
  rider(m, -0.22, 0.82, 0, 0.1, fine);
  m.wheel(-0.65, 0, 0.31, 0.11, fine ? 12 : 6); m.wheel(0.66, 0, 0.31, 0.09, fine ? 12 : 6);
  if (!fine) return;
  m.box(-0.25, 0.2, 0.3, 0.6, -0.12, 0.12, [0x5b6065, V.metal]);
  for (const s of [-1, 1]) {
    m.panel(0.62, 1, 0.8, 0.88, s < 0 ? -0.24 : 0.16, s < 0 ? -0.16 : 0.24, [0xd9831f, s < 0 ? V.left : V.right]); m.panel(-0.78, -1, 0.68, 0.76, s < 0 ? -0.22 : 0.14, s < 0 ? -0.14 : 0.22, [0xd9831f, s < 0 ? V.left : V.right]);
    m.limb([0.66, 0.31, s * 0.07], [0.45, 0.95, s * 0.09], 0.022, [STEEL, V.metal]); m.limb([0.42, 1.0, 0], [0.38, 1.02, s * 0.34], 0.02, black);
    m.limb([-0.12, 1.3, s * 0.2], [0.14, 1.08, s * 0.3], 0.05, paint); m.limb([0.14, 1.08, s * 0.3], [0.38, 1.04, s * 0.3], 0.042, [SKIN, V.matte]);
    m.limb([-0.25, 0.86, s * 0.12], [0.12, 0.76, s * 0.22], 0.075, [0x2c3442, V.matte]); m.limb([0.12, 0.76, s * 0.22], [-0.02, 0.36, s * 0.2], 0.06, [0x2c3442, V.matte]);
  }
}

function tractor(m: Model, fine: boolean): void {
  // Length 6.2: tractor in front, trolley of straw behind.
  m.loft([[1.55, [0.26, 0.62], [0.32, 0.9], [0.3, 1.32], [0, 1.4]], [2.75, [0.24, 0.62], [0.3, 0.88], [0.26, 1.2], [0, 1.26]], [2.95, [0.2, 0.68], [0.25, 0.86], [0.22, 1.1], [0, 1.14]]], () => paint, paint);
  m.box(0.55, 1.6, 0.55, 0.85, -0.3, 0.3, dark); m.ball(0.85, 1.28, 0, 0.18, 0.34, 0.22, [0xe6dfcf, V.matte]); m.ball(0.9, 1.72, 0, 0.12, 0.14, 0.12, [0xd05a2a, V.matte]);
  m.box(0.35, 1.5, 2.12, 2.18, -0.72, 0.72, paint);
  m.lamps(2.96, -3.1, 0.85, 0.05, 0.2, 0.14, 0.8, 0.08);
  m.box(-3.08, -0.1, 0.82, 1.4, -0.98, 0.98, [0x2f6fa0, V.matte]);
  m.loft([[-3.05, [0.95, 1.4], [0.85, 1.75], [0, 1.95]], [-1.6, [1.0, 1.4], [0.95, 1.95], [0, 2.2]], [-0.13, [0.95, 1.4], [0.85, 1.75], [0, 1.95]]], () => [0xc9a24d, V.matte], [0xb8923f, V.matte]);
  for (const s of [-1, 1]) { m.wheel(0.75, s * 0.68, 0.68, 0.3, fine ? 16 : 8); m.wheel(2.5, s * 0.5, 0.36, 0.18, fine ? 10 : 6); m.wheel(-1.7, s * 0.82, 0.42, 0.24, fine ? 10 : 6); }
  if (!fine) return;
  for (const s of [-1, 1]) for (const x of [0.4, 1.45]) m.limb([x, 0.85, s * 0.62], [x, 2.14, s * 0.66], 0.03, dark);
  m.limb([0.4, 0.6, 0], [-0.2, 0.75, 0], 0.05, dark); m.limb([2.1, 1.3, 0.12], [2.1, 1.95, 0.12], 0.035, dark);
}

const MAKE: Record<VehicleKind, (m: Model, fine: boolean) => void> = { bike, auto, car, van, bus, truck, tractor };
export function vehicleModel(kind: VehicleKind, fine: boolean): THREE.BufferGeometry { const m = new Model(); MAKE[kind](m, fine); return m.bake(); }

const PAINTS: Record<VehicleKind, number[]> = {
  car: [0xf2f2ef, 0xf2f2ef, 0xd5d7d9, 0xb4b8bc, 0x5b6167, 0x24272b, 0x8e1f22, 0x274a7c, 0x6e4a35, 0x31566a, 0xb8501f],
  van: [0xf2f2ef, 0xe9e7df, 0xc9cccf, 0x3f6f8f, 0xd9b03a], bus: [0xb3282d, 0x1f5fa3, 0x2f7f55, 0xe07b1f, 0x7b2f6b], truck: [0xd9641c, 0xc9342c, 0x2a6fa5, 0xe3a51f, 0x2f7a4c],
  auto: [0x1f6b3a, 0x1f6b3a, 0x202427, 0x1f6b3a, 0x2c4f8c], bike: [0xb3262b, 0x26292d, 0x2a4f86, 0xe2e0da, 0x4d7a58, 0xd18b2a, 0x7a4a86], tractor: [0xc62f22, 0x1f62a3, 0x2f7f3f],
};
export const paintOf = (kind: VehicleKind, look: number): [number, number, number] => { const l = PAINTS[kind]; return rgb(l[Math.floor(look * 977) % l.length]!); };
