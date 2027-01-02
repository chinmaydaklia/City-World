import { rng, type Terrain } from '../sim/terrain';
import type { Building } from '../sim/town';
import { groundOf, topOf, type Opening, type Shape } from '../sim/meet';
import { aroundRoad, passage, supports, upperFloor } from './shared';
import { inside } from '../sim/lots';
import { bow, chamfer, ell, ellipse, F, FLOOR, grow, notch, poly, rect, rounded, shrink, soften, turn, you, type Mesh, type Poly, type Pt } from './shapes';

const WALLS = [0xc4b496, 0xb59a76, 0xcfc6b2, 0x9f998b, 0xc29c6e, 0xa9705a, 0xc9b78f, 0x8f9c9b, 0xd0ae76, 0xb1b3aa, 0xbf9480, 0x9dac9a, 0xb7a6a0];
const ACCENT = [0xb4553a, 0x3f7f86, 0xd39a3a, 0x7a5a4a, 0x5b7a58, 0x8c4a52, 0x4a6488, 0xe8e3d6];
const HOUSE = [0xd3be90, 0xc79a78, 0xd8d0bc, 0xa9bba8, 0xcf9c80, 0xd6c688, 0x9cb3bd, 0xd6ac98, 0xbbb4cf];
const ROOF = [0x9a5038, 0x864735, 0xab6244, 0x75665b, 0x935640];
const GLASS = [0x6d8b98, 0x587482, 0x7a9690, 0x8a98a0, 0x5f7a80, 0x8d8672];
const SIGN = [0xc24a33, 0x2f7698, 0xdfa531, 0x418a5e, 0x84507f, 0xf0ead8, 0x20343c];
const DECK = [0x9a948a, 0xa89a86, 0x8b8c8a, 0xa8735a, 0xb0aba0, 0x7f8a88, 0x9c8a78];
const SLAB = 0xb8b1a3, TANK = 0x24282a, STEEL = 0xb9bfc1, PAVE = 0xb1a897, GREEN = 0x5d7038, LAWN = 0x687a40;

/** Everything a designer below needs: main shape goes in `m`, close-up detail in `f` when it is wanted. */
interface Site { m: Mesh; f: Mesh | null; r: () => number; w: number; d: number; /** Ground floor level and roof level. */ g: number; top: number; /** Where walls start, and whether that is above a road. */ b: number; up: boolean; /** Colour of the flat roof. */ deck: number; pick: <T>(a: readonly T[]) => T }

function roofKit(s: Site, q: Poly, y: number, w: number, d: number): void {
  const { f, r } = s;
  if (!f) return;
  f.parapet(q, y, 1.05, SLAB);
  const x = (r() - 0.5) * w * 0.35, z = (r() - 0.5) * d * 0.3;
  f.box(x, z, y, y + 2.7, 4, 3.4, 0xcdc6b8, F.plain, SLAB);
  f.box(x, z, y + 2.7, y + 2.9, 4.7, 4.1, SLAB);
  for (let i = 0, n = 1 + Math.floor(r() * 3); i < n; i++) {
    const tx = x + (i - 0.7) * 1.7, black = r() < 0.6;
    f.drum(tx, z, y + 2.9, y + 4.3, 0.72, black ? TANK : 0xd8dcda); f.drum(tx, z, y + 4.3, y + 4.6, 0.72, black ? TANK : 0xd8dcda, 0.25);
  }
  const k = r();
  if (k < 0.4 && w > 11) for (let i = 0; i < 3; i++) {
    const px = -x * 0.9 + (i - 1) * 2.4, pz = -z * 0.8 - Math.sign(z || 1) * 1.6;
    f.sheet([[px - 1, y + 0.35, pz + 0.8], [px + 1, y + 0.35, pz + 0.8], [px + 1, y + 1.3, pz - 0.8], [px - 1, y + 1.3, pz - 0.8]], 0x20344f, F.solar);
  } else if (k < 0.65) f.cap(rect(w * 0.32, d * 0.3, -x * 0.9, -z), y + 0.15, GREEN, F.green);
  else for (let i = 0; i < 3; i++) f.box(-x * 0.9 + (i - 1) * 2, -z, y, y + 1.1, 1.3, 1, STEEL, F.metal);
}

/** Balcony slab with a solid or glass front. */
function balcony(f: Mesh, q: Poly, y: number, col: number, solid: boolean): void {
  f.prism(q, y - 0.16, y, SLAB, F.plain, SLAB);
  f.cap(q, y - 0.16, 0x9b958a, F.plain, true);
  const e = grow(q, -0.07);
  f.loft(q, q, y, y + (solid ? 0.95 : 0.9), solid ? col : 0x8fa9ae, solid ? F.plain : F.metal);
  f.loft({ ...e, p: [...e.p].reverse() }, { ...e, p: [...e.p].reverse() }, y, y + 0.95, solid ? col : 0x8fa9ae, F.plain);
}

function entrance(s: Site, z: number, w: number, col: number): void {
  if (!s.f || s.up) return;
  s.f.prism(rounded(w, 3, 1, 3, 0, z + 1.2), s.g + 3.3, s.g + 3.65, col, F.plain, SLAB);
  for (const k of [-1, 1]) s.f.drum(k * (w / 2 - 0.7), z + 2.1, s.g - 0.6, s.g + 3.3, 0.2, SLAB);
}

function tower(s: Site): void {
  const { m, f, r, w, d, g, top, pick } = s, H = top - g, glass = pick(GLASS), style = Math.floor(r() * 6);
  // Podium with shops, a cornice and planting on its roof. Above a road the tower rises straight from the slab instead.
  const pod = r() < 0.5 ? rounded(w * 1.22, d * 1.18, 5) : chamfer(w * 1.22, d * 1.18, 3), py = s.up ? g : g + FLOOR * 2.6, stone = pick(WALLS), sign = pick(ACCENT);
  if (!s.up) { m.prism(pod, -1, py, stone, F.shop, GREEN, g); m.band(pod, py - 0.6, py + 0.5, 0.45, SLAB, -0.4, false); entrance(s, d * 0.59, 8, sign); }
  const spire = (y: number, h: number) => { m.drum(0, 0, y, y + h * 0.4, 0.55, STEEL, 0.4); m.drum(0, 0, y + h * 0.4, y + h, 0.3, STEEL, 0.05); };
  const slabs = (q: (y: number) => Poly, y0: number, y1: number, every: number, out: number) => { for (let y = y0 + every; y < y1 - 1; y += every) (every > 8 ? m : f)?.band(q(y), y - 0.22, y + 0.22, out, SLAB, 0, true); };
  if (style === 0) {
    // Twisting tower.
    const base = rounded(w * 0.84, d * 0.84, w * 0.16, 3), all = 0.6 + r() * 0.6, n = Math.max(6, Math.round(H / 7));
    const at = (y: number) => { const t = (y - py) / (top - py); return turn(base, all * t, 1 - 0.16 * t); };
    for (let i = 0; i < n; i++) { const a = py + ((top - py) * i) / n, b = py + ((top - py) * (i + 1)) / n; m.loft(at(a), at(b), a, b, glass, F.glass, g); m.band(at(b), b - 0.2, b + 0.25, 0.32, SLAB); }
    m.cap(at(top), top, s.deck); m.parapet(at(top), top, 1.6, SLAB); m.drum(0, 0, top, top + 4, w * 0.2, STEEL);
  } else if (style === 1) {
    // Oval tower with a slanted crown.
    const q = ellipse(w, d * 0.86, 24), y1 = (x: number) => top + (x / w) * w * 0.55;
    m.loft(q, q, py, y1, glass, F.glass, g); m.cap(q, y1, 0x9fb0b6, F.metal); slabs(() => q, py, top - w * 0.3, 3.2 * 4, 0.35);
    for (const x of [-1, 1]) m.box((x * w) / 2, 0, py, top + (x * w) * 0.275 + 2, 0.7, d * 0.2, SLAB);
  } else if (style === 2) {
    // Stepped tower that narrows to a spire.
    let y = py, k = 1;
    for (const share of [0.42, 0.28, 0.18, 0.12]) {
      const q = chamfer(w * k, d * k, w * 0.14 * k), y2 = y + (top - py) * share;
      m.prism(q, y, y2, glass, F.glass, s.deck, g); m.band(q, y2 - 0.5, y2 + 0.8, 0.4, SLAB, -0.35);
      for (const e of [-1, 1]) for (const h of [-0.26, 0.26]) { m.box(e * w * k * 0.5, h * d * k, y, y2 + 1.6, 0.6, 0.9, SLAB); m.box(h * w * k, e * d * k * 0.5, y, y2 + 1.6, 0.9, 0.6, SLAB); }
      y = y2; k *= 0.8;
    }
    spire(y, 14 + r() * 12);
  } else if (style === 3) {
    // Two leaning slabs joined by a core.
    const a = rounded(w * 0.46, d * 0.92, 3, 3, -w * 0.25), b = rounded(w * 0.46, d * 0.92, 3, 3, w * 0.25), low = py + (top - py) * 0.82;
    m.prism(a, py, top, glass, F.glass, s.deck, g); m.prism(b, py, low, pick(GLASS), F.ribbon, s.deck, g);
    m.box(0, 0, py, top + 3, w * 0.2, d * 0.5, pick(WALLS)); m.parapet(a, top, 2, SLAB); m.parapet(b, low, 1.6, SLAB);
    slabs(() => a, py, top, 3.2 * 5, 0.3); m.cap(rounded(w * 0.36, d * 0.7, 2, 3, w * 0.25), low + 0.2, GREEN, F.green);
  } else if (style === 4) {
    // Residential tower wrapped in curving balconies.
    const q = rounded(w * 0.8, d * 0.8, 4), wall = pick(WALLS), phase = r() * 6;
    m.prism(q, py, top, wall, F.ribbon, s.deck, g);
    for (let y = py + FLOOR, i = 0; y < top; y += FLOOR, i++) {
      const o: Poly = { soft: true, p: q.p.map(([x, z]): Pt => { const an = Math.atan2(z, x), e = 1 + (1.3 + 1.1 * Math.sin(an * 2 + i * 0.33 + phase)) / (w * 0.42); return [x * e, z * e]; }) };
      m.loft(o, o, y - 0.3, y + 0.55, 0xcfc8b8, F.plain); m.cap(o, y - 0.02, 0x9f988b, F.plain); f?.cap(o, y - 0.3, 0xa19b8f, F.plain, true);
    }
    m.parapet(q, top, 1.8, SLAB); m.prism(rounded(w * 0.4, d * 0.4, 2), top, top + 3.6, wall, F.plain, SLAB);
  } else {
    // Tapering glass tower with corner cuts and vertical fins.
    const a = chamfer(w * 0.96, d * 0.96, w * 0.08), b = chamfer(w * 0.66, d * 0.66, w * 0.2);
    m.loft(a, b, py, top, glass, F.glass, g); m.cap(b, top, SLAB);
    const crown = grow(b, -0.3); m.loft(crown, crown, top, top + 6, glass, F.glass, g); m.parapet(b, top, 2.2, STEEL); m.cap(crown, top + 6, SLAB); spire(top + 6, 9 + r() * 9);
    if (f) for (let k = 0; k < 8; k++) { const p = a.p[k]!, q = b.p[k]!; const c = (pt: Pt) => rect(0.4, 0.4, pt[0], pt[1]); f.loft(c(p), c(q), py, top + 1, SLAB, F.plain); }
  }
}

function office(s: Site): void {
  const { m, f, r, w, d, g, top, pick } = s, style = Math.floor(r() * 5), glass = pick(GLASS), wall = pick(WALLS);
  if (style === 0) {
    const q = bow(w, d, d * 0.24);
    m.prism(q, s.b, top, glass, F.glass, s.deck, g);
    for (let y = g + FLOOR; y < top; y += FLOOR * 2) m.band(q, y - 0.2, y + 0.2, 0.55, SLAB);
    m.box(-w * 0.5 + 2.4, -d * 0.1, s.b, top + 3.5, 5, d * 0.7, wall); roofKit(s, q, top, w * 0.7, d * 0.6);
  } else if (style === 1) {
    const q = ell(w, d, w * 0.42, d * 0.5);
    m.prism(q, s.b, top, wall, F.ribbon, s.deck, g); m.band(q, top - 0.4, top + 0.5, 0.5, SLAB, -0.3);
    const b = rounded(w * 0.5, d * 0.42, 3, 3, w * 0.22, d * 0.24), low = g + Math.max(FLOOR * 2, (top - g) * 0.45);
    m.prism(b, s.b, low, glass, F.glass, GREEN, g); m.band(b, low - 0.3, low + 0.6, 0.35, SLAB, -0.3); roofKit(s, q, top, w * 0.3, d * 0.3);
  } else if (style === 2) {
    // Terraces planted on every step.
    const n = 3, step = (top - g) / n;
    for (let i = 0; i < n; i++) { const q = rounded(w * (1 - i * 0.13), d * (1 - i * 0.2), 2.5, 3, 0, -d * i * 0.1), y0 = i ? g + step * i : s.b, y1 = g + step * (i + 1); m.prism(q, y0, y1, i % 2 ? glass : wall, F.ribbon, i < n - 1 ? GREEN : s.deck, g); m.band(q, y1 - 0.4, y1 + 0.7, 0.3, SLAB, -0.35); if (i === n - 1) roofKit(s, q, y1, w * 0.4, d * 0.3); }
  } else if (style === 3) {
    const q = rounded(w, d, Math.min(w, d) * 0.3);
    m.prism(q, s.b, top, wall, F.ribbon, s.deck, g);
    for (let y = g + FLOOR; y < top + 1; y += FLOOR) m.band(q, y - 0.42, y + 0.32, 0.4, 0xc6bfb0); roofKit(s, q, top, w * 0.6, d * 0.6);
  } else {
    // Sun-shading fins in front of glass.
    const q = chamfer(w, d, 1.6), fin = pick(ACCENT);
    m.prism(q, s.b, top, glass, F.glass, s.deck, g); m.band(q, top - 0.7, top + 0.8, 0.9, SLAB, -0.35); m.band(q, g + FLOOR * 1.25, g + FLOOR * 1.45, 0.9, SLAB);
    if (f) { const n = Math.floor(w / 1.9); for (let i = 1; i < n; i++) for (const k of [-1, 1]) f.box((i / n - 0.5) * w, k * (d / 2 + 0.35), g + FLOOR * 1.45, top - 0.7, 0.16, 0.7, i % 5 ? 0xd8d3c7 : fin); }
    roofKit(s, q, top, w * 0.7, d * 0.7);
  }
  entrance(s, d / 2, 6, pick(ACCENT));
}

function flats(s: Site): void {
  const { m, f, r, w, d, g, top, pick } = s, style = Math.floor(r() * 4), wall = pick(WALLS), accent = r() < 0.6 ? pick(ACCENT) : pick(WALLS), solid = r() < 0.5, floors = Math.round((top - g) / FLOOR);
  const q = style === 0 ? notch(w, d, w * 0.24, 1.8) : style === 1 ? you(w, d, w * 0.36, d * 0.55) : style === 2 ? rounded(w, d, 2.6, 3) : ell(w, d, w * 0.55, d * 0.6);
  m.prism(q, s.b, top, wall, F.flats, s.deck, g);
  m.band(q, g - 0.1, g + 0.35, 0.12, 0x9c9486, 0, false); m.band(q, top - 0.25, top + 0.15, 0.55, SLAB, -0.2);
  if (style === 0) { m.box(0, d / 2 - 1.5, s.b, top + 3, w * 0.2, 1.2, accent); if (f) for (let i = 1; i < floors; i++) f.box(0, d / 2 - 0.88, g + i * FLOOR + 0.6, g + i * FLOOR + 2.4, 1.3, 0.08, 0x7f99a2, F.metal); }
  else m.box(style === 1 ? 0 : w * 0.2, style === 1 ? -d / 2 + d * 0.55 : style === 2 ? d / 2 : -d / 2 + d * 0.6, s.b, top + 2.6, 3, 1, accent);
  const spots: [number, number, number][] = style === 0 ? [[-w * 0.31, d / 2, w * 0.27], [w * 0.31, d / 2, w * 0.27]] : style === 1 ? [[-w * 0.32, d / 2, w * 0.26], [w * 0.32, d / 2, w * 0.26]] : style === 2 ? [[-w * 0.27, d / 2, w * 0.32], [w * 0.36, d / 2, w * 0.18]] : [[-w * 0.24, d / 2, w * 0.36]];
  const curved = r() < 0.45;
  for (let i = 1; i < floors; i++) for (const [x, z, bw] of spots) {
    if (style === 2 && x > 0 && i % 2) continue;
    const y = g + i * FLOOR, b = curved ? poly([[x - bw / 2, z - 0.1], ...Array.from({ length: 7 }, (_, k): Pt => [x - bw / 2 + (bw * k) / 6, z + 0.5 + Math.sin((k / 6) * Math.PI) * 1.1]), [x + bw / 2, z - 0.1]], true) : rect(bw, 1.5, x, z + 0.65);
    if (f) balcony(f, b, y, i % 3 === 0 ? accent : 0xcbc4b4, solid);
    else m.loft(b, b, y - 0.16, y + 0.9, solid && i % 3 === 0 ? accent : 0xc2bbac, F.plain);
  }
  // Air-conditioners and shades on the side walls.
  if (f) for (let i = 0; i < floors * 1.4; i++) { const k = r() < 0.5 ? -1 : 1, n = Math.max(1, Math.round(d / 3.2)), z = -d / 2 + (Math.ceil(r() * n * 0.4) * d) / n; if (style === 1 || style === 0) { const y = g + Math.floor(r() * floors) * FLOOR + 0.3; f.box(k * (w / 2 + 0.28), z, y, y + 0.65, 0.5, 0.9, STEEL); } }
  roofKit(s, q, top, w * 0.6, d * 0.35);
  entrance(s, style === 0 ? d / 2 - 1.2 : d / 2, 4.5, accent);
}

function shop(s: Site): void {
  const { m, f, r, w, d, g, top, pick } = s, wall = pick(WALLS), sign = pick(SIGN), corner = r() < 0.4, y1 = g + 3.9;
  const base = corner ? rounded(w, d, 3.2, 4) : rect(w, d), upper = corner ? rounded(w, d * 0.92, 3.2, 4, 0, -d * 0.04) : r() < 0.5 ? notch(w, d, w * 0.4, 1.5) : chamfer(w, d, 1.1);
  m.prism(base, s.b, y1, 0xa69f92, F.shop, s.deck, g); m.prism(upper, y1, top, wall, F.flats, s.deck, g + 0.7);
  m.band(base, y1 - 0.15, y1 + 0.25, 0.7, SLAB); m.band(upper, top - 0.3, top + 0.35, 0.5, pick(ACCENT), -0.25);
  // Awnings and signs, one per shop.
  if (!s.up) awnings(s, sign, corner, y1);
  if (f && !corner) for (let y = y1 + FLOOR; y < top - 1; y += FLOOR) balcony(f, rect(w * 0.26, 1.2, -w * 0.33, d / 2 + 0.55), y, pick(ACCENT), false);
  roofKit(s, upper, top, w * 0.6, d * 0.6);
}
function awnings(s: Site, sign: number, corner: boolean, y1: number): void {
  const { m, f, w, d, g, pick } = s, n = Math.max(2, Math.round(w / 4.5)), sw = (w - (corner ? 5 : 0.6)) / n;
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * sw, c = i % 2 ? pick(SIGN) : sign, board = pick(SIGN), z = d / 2;
    m.sheet([[x - sw * 0.46, g + 2.55, z + 1.9], [x + sw * 0.46, g + 2.55, z + 1.9], [x + sw * 0.46, g + 3.15, z], [x - sw * 0.46, g + 3.15, z]], c, F.sign);
    f?.box(x, z + 0.78, y1 + 0.25, y1 + 1.15, sw * 0.86, 0.14, board, F.sign);
  }
}

function house(s: Site): void {
  const { m, f, r, w, d, g, top, pick } = s, wall = pick(HOUSE), tile = pick(ROOF), style = Math.floor(r() * 4), trim = 0xd9d2c2;
  const plinth = (q: Poly) => m.band(q, g - 0.6, g + 0.2, 0.12, 0x9a8f80, 0, false);
  if (style === 0) {
    // Two wings with crossing gables.
    const a = rect(w, d * 0.56, 0, -d * 0.22), b = rect(w * 0.46, d, -w * 0.27, 0);
    m.prism(a, -1, top, wall, F.house, wall, g); m.prism(b, -1, top, wall, F.house, wall, g); plinth(a);
    m.pitched(0, -d * 0.22, w + 1.2, d * 0.56 + 1.2, top, 2.1, 0, tile, wall);
    // The front wing's ridge runs towards the street.
    const x = -w * 0.27, e = w * 0.23 + 0.6, z0 = -d * 0.2, z1 = d / 2 + 0.6, h = 1.95;
    m.sheet([[x - e, top, z0], [x - e, top, z1], [x, top + h, z1], [x, top + h, z0]], tile, F.tile); m.sheet([[x + e, top, z1], [x + e, top, z0], [x, top + h, z0], [x, top + h, z1]], tile, F.tile);
    m.sheet([[x - e + 0.6, top, d / 2], [x + e - 0.6, top, d / 2], [x, top + h - 0.35, d / 2]], wall, F.plain, false);
  } else if (style === 1) {
    const q = rect(w, d);
    m.prism(q, -1, top, wall, F.house, wall, g); plinth(q); m.pitched(0, 0, w + 1.5, d + 1.5, top, 2.4, d * 0.42, tile, wall);
    m.box(w * 0.28, -d * 0.12, top + 0.6, top + 3, 0.7, 0.7, 0xa3624b);
  } else if (style === 2) {
    // Modern flat-roofed home with a terrace over the ground floor.
    const a = chamfer(w, d, 0.5), b = rect(w * 0.62, d * 0.8, -w * 0.17, -d * 0.08), low = g + FLOOR, y2 = Math.max(top, low + FLOOR);
    m.prism(a, -1, low, wall, F.house, 0xc3a98c, g); plinth(a); m.prism(b, low, y2, pick(HOUSE), F.house, s.deck, g); m.band(b, y2 - 0.15, y2 + 0.4, 0.6, trim, -0.2);
    if (f) { f.parapet(a, low, 0.9, 0xcbc4b4); f.drum(-w * 0.2, -d * 0.2, y2 + 0.4, y2 + 1.8, 0.7, TANK); f.box(w * 0.34, d / 2 - 0.4, low, y2, 0.5, 0.5, pick(ACCENT)); }
  } else {
    const q = rounded(w, d, 1.8, 3);
    m.prism(q, -1, top, wall, F.house, 0xb9ae9c, g); plinth(q); m.band(q, top - 0.1, top + 0.25, 0.5, trim, -0.2);
    if (f) { f.parapet(q, top, 0.95, wall); f.box(-w * 0.2, -d * 0.2, top, top + 2.5, 3, 2.8, wall, F.plain, SLAB); f.drum(-w * 0.2, -d * 0.2, top + 2.5, top + 3.9, 0.7, TANK); }
  }
  if (f) {
    // Porch, steps and a small balcony or shade.
    const x = w * 0.2, z = d / 2;
    f.box(x, z + 1, g + 2.75, g + 2.95, 3.6, 2.4, trim); for (const k of [-1, 1]) f.drum(x + k * 1.5, z + 1.9, g - 0.7, g + 2.75, 0.13, trim);
    f.box(x, z + 1, -1, g + 0.1, 3.4, 2.3, 0xaaa08f); f.box(x, z + 2.4, -1, g - 0.15, 2, 0.6, 0xaaa08f); f.box(x, z + 0.03, g, g + 2.2, 1.1, 0.1, 0x6e4a32);
  }
}

function shed(s: Site): void {
  const { m, f, r, w, d, g, top, pick } = s, wall = pick([0xa9b2b4, 0xbdb8a4, 0x93a7b0, 0xc3b49c]), roof = pick([0x8d999d, 0x6f8b97, 0xa35d48]);
  m.prism(rect(w, d), -1, top, wall, F.metal, roof, g);
  if (r() < 0.5) {
    // Barrel roof.
    const n = 8, a = w / 2 + 0.4, e = d / 2 + 0.4, y = (k: number) => top + Math.sin((k / n) * Math.PI) * 3.2, x = (k: number) => -a + (2 * a * k) / n;
    for (let k = 0; k < n; k++) m.sheet([[x(k), y(k), e], [x(k + 1), y(k + 1), e], [x(k + 1), y(k + 1), -e], [x(k), y(k), -e]], roof, F.metal);
    for (const z of [-1, 1]) m.sheet((z > 0 ? Array.from({ length: n + 1 }, (_, k) => k) : Array.from({ length: n + 1 }, (_, k) => n - k)).reverse().map((k): [number, number, number] => [x(k), y(k), (z * d) / 2]), wall, F.metal, false);
  } else {
    // Saw-tooth factory roof with north lights.
    const n = Math.max(2, Math.round(w / 7)), t = w / n;
    for (let k = 0; k < n; k++) { const a = -w / 2 + k * t; m.sheet([[a, top, d / 2], [a + t, top + 2.6, d / 2], [a + t, top + 2.6, -d / 2], [a, top, -d / 2]], roof, F.metal); m.sheet([[a + t, top, d / 2], [a + t, top, -d / 2], [a + t, top + 2.6, -d / 2], [a + t, top + 2.6, d / 2]], 0x7f99a2, F.metal, false); for (const z of [1, -1]) { const l: [number, number, number][] = [[a, top, (z * d) / 2], [a + t, top, (z * d) / 2], [a + t, top + 2.6, (z * d) / 2]]; m.sheet(z > 0 ? l : l.reverse(), wall, F.metal, false); } }
    m.drum(w * 0.32, -d * 0.3, g, top + 11, 0.9, 0xb0674f, 0.65);
  }
  if (f) for (let i = 0; i < 2; i++) f.box((i - 0.5) * w * 0.4, d / 2 + 0.04, g, g + 4, 4.2, 0.14, 0x5f7684, F.metal);
}

function barn(s: Site): void {
  const { m, f, r, w, d, g, top, pick } = s, wall = pick([0x9a4b35, 0xb0886a, 0xa39a84, 0x8f5a3c]), roof = pick([0x6f6a62, 0x8a5a44, 0x7f8c90]), trim = 0xe2dac8;
  m.prism(rect(w, d), -1, top, wall, F.metal, roof, g);
  // Ridge runs back from the road, with a steeper lower slope.
  const a = w / 2 + 0.6, e = d / 2 + 0.6, k = w * 0.3, h1 = w * 0.22, h2 = w * 0.34;
  for (const s1 of [-1, 1]) { m.sheet([[s1 * a, top - 0.2, e], [s1 * k, top + h1, e], [s1 * k, top + h1, -e], [s1 * a, top - 0.2, -e]], roof, F.metal); m.sheet([[s1 * k, top + h1, e], [0, top + h2, e], [0, top + h2, -e], [s1 * k, top + h1, -e]], roof, F.metal); }
  for (const z of [1, -1]) { const p: [number, number, number][] = [[-w / 2, top, (z * d) / 2], [w / 2, top, (z * d) / 2], [k, top + h1, (z * d) / 2], [0, top + h2, (z * d) / 2], [-k, top + h1, (z * d) / 2]]; m.sheet(z > 0 ? p : p.reverse(), wall, F.metal, false); }
  // Grain stores beside it.
  const n = 1 + Math.floor(r() * 2);
  for (let i = 0; i < n; i++) { const z = -d * 0.28 + i * 5.2, x = w / 2 + 3, y = top + 2 + r() * 3; m.drum(x, z, -1, y, 2.2, 0xb4babb); m.drum(x, z, y, y + 1.5, 2.3, 0x9aa2a4, 0.4); }
  if (!f) return;
  const z = d / 2 + 0.05;
  f.box(0, z, g - 0.2, g + 3.6, w * 0.42, 0.14, 0x6a3526, F.metal); for (const x of [-1, 1]) f.box(x * w * 0.22, z + 0.04, g - 0.2, g + 3.8, 0.22, 0.16, trim); f.box(0, z + 0.04, g + 3.6, g + 3.85, w * 0.46, 0.16, trim);
  f.box(0, z, top + h1 * 0.3, top + h1 * 0.3 + 1.3, 1.3, 0.14, 0x3b2a20);
  for (let i = 0; i < 5; i++) { const x = -w / 2 - 1.7 - (i % 2) * 1.3, q = -d * 0.3 + Math.floor(i / 2) * 1.9; f.drum(x, q, g - 0.3, g + 1.1, 0.7, 0xc9a853); }
}

/** A building whose walls follow the edges of its land. `q` is that outline, `room` the clear distance round its middle. */
function fitted(s: Site, kind: Building['kind'], q: Poly, room: number): void {
  const { m, f, r, g, top, pick } = s, wall = pick(WALLS), glass = pick(GLASS), accent = pick(ACCENT), style = r(), H = top - g;
  const kit = (o: Poly, y: number) => {
    if (!f) return;
    f.parapet(o, y, 1.05, SLAB);
    const k = Math.min(1, room / 5.5), black = r() < 0.6 ? TANK : 0xd8dcda;
    f.box(0, 0, y, y + 2.7, 4 * k, 3.2 * k, 0xcdc6b8, F.plain, SLAB); f.box(0, 0, y + 2.7, y + 2.9, 4.5 * k, 3.7 * k, SLAB);
    f.drum(0, 0, y + 2.9, y + 4.4, 0.8 * k, black); f.drum(0, 0, y + 4.4, y + 4.7, 0.8 * k, black, 0.25);
  };
  if (kind === 'house') {
    const body = grow(q, -0.5), paint = pick(HOUSE), o = soften(body, 1.2, 2);
    if (style < 0.55) {
      m.prism(body, -1, top, paint, F.house, paint, g);
      const e = grow(body, 0.7), ridge = shrink(body, 0.22), y = top + Math.min(2.6, room * 0.42);
      m.loft(e, ridge, top, y, pick(ROOF), F.tile); m.cap(ridge, y, 0x75665b, F.tile); m.cap(e, top - 0.02, 0x8d8578, F.plain, true); m.band(e, top - 0.2, top + 0.02, 0.05, 0xd8d2c4, 0, false);
    } else { m.prism(o, -1, top, paint, F.house, 0xb9ae9c, g); m.band(o, top - 0.1, top + 0.25, 0.5, 0xd9d2c2, -0.2); kit(o, top); }
    m.band(body, g - 0.6, g + 0.2, 0.12, 0x9a8f80, 0, false);
  } else if (kind === 'tower') {
    const pod = soften(q, 5), py = g + FLOOR * 2.6, a = soften(shrink(q, 0.82), 6, 5), b = shrink(a, style < 0.5 ? 0.78 : 1);
    m.prism(pod, -1, py, wall, F.shop, GREEN, g); m.band(pod, py - 0.6, py + 0.5, 0.45, SLAB, -0.4, false);
    m.loft(a, b, py, top, glass, style < 0.75 ? F.glass : F.ribbon, g); m.cap(b, top, s.deck);
    for (let i = 1, n = Math.max(2, Math.round(H / 16)); i < n; i++) { const t = i / n, y = py + (top - py) * t; m.band(shrink(a, 1 - t * (style < 0.5 ? 0.22 : 0)), y - 0.25, y + 0.25, 0.35, SLAB); }
    m.parapet(b, top, 2, SLAB); const c = shrink(b, 0.5); m.prism(c, top, top + 4, glass, F.glass, SLAB, g); m.drum(0, 0, top + 4, top + 14, 0.4, STEEL, 0.06);
  } else if (kind === 'office') {
    const o = soften(q, style < 0.5 ? 5 : 2.2, 5);
    m.prism(o, s.b, top, style < 0.5 ? wall : glass, style < 0.5 ? F.ribbon : F.glass, s.deck, g);
    for (let y = g + FLOOR, k = style < 0.5 ? 1 : 2; y < top + 1; y += FLOOR * k) m.band(o, y - 0.35, y + 0.28, 0.42, style < 0.5 ? 0xc6bfb0 : SLAB);
    m.band(o, top - 0.5, top + 0.7, 0.7, accent, -0.35); kit(o, top);
  } else if (kind === 'shop') {
    const o = soften(q, 2.6, 4), y1 = g + 3.9;
    m.prism(o, s.b, y1, 0xa69f92, F.shop, s.deck, g); const u = shrink(o, 0.97); m.prism(u, y1, top, wall, F.flats, s.deck, g + 0.7);
    m.loft(grow(o, 1.5), o, g + 2.6, g + 3.25, pick(SIGN), F.sign); m.band(o, y1 - 0.5, y1 + 0.55, 0.35, pick(SIGN), 0); m.band(u, top - 0.3, top + 0.35, 0.5, accent, -0.25); kit(u, top);
  } else {
    // Flats with balconies that run right round the corners.
    const o = soften(q, 2.4, 4), body = grow(q, -1.1), core = soften(body, 2, 4), every = style < 0.5 ? 1 : 2;
    m.prism(core, s.b, top, wall, F.flats, s.deck, g); m.band(core, g - 0.1, g + 0.35, 0.12, 0x9c9486, 0, false);
    for (let y = g + FLOOR, i = 0; y < top - 1; y += FLOOR * every, i++) { m.loft(o, o, y - 0.16, y + 0.85, i % 3 ? 0xcbc4b4 : accent, F.plain); m.cap(o, y, SLAB, F.plain); f?.cap(o, y - 0.16, 0x9b958a, F.plain, true); }
    m.band(core, top - 0.25, top + 0.15, 0.9, SLAB, -0.2); kit(core, top);
  }
}

/** Paved plot, garden and compound wall, so that a building belongs to its ground. */
function plot(s: Site, kind: Building['kind'], gap: Opening | null): void {
  const { m, f, r, w, d, g } = s, big = kind === 'tower' ? 1.22 : 1, home = kind === 'house', W = w * big + (home ? 4.4 : kind === 'tower' ? 1 : 2.6), D = d * big + (home ? 6.2 : kind === 'tower' ? 1.4 : 3.4);
  const pad = rect(W, D, 0, 0.1);
  if (gap && gap.y0 === null) { for (const q of aroundRoad(gap, W, D)) m.prism(poly(q), -1.5, g - 0.02, 0x9f978a, F.plain, PAVE); return; }
  m.prism(pad, -1.5, g - 0.02, 0x9f978a, F.plain, kind === 'house' ? LAWN : kind === 'barn' ? 0x94805c : PAVE);
  if (!f || kind === 'barn') return;
  if (kind === 'house') {
    const wall = r() < 0.5 ? 0xd6cbb4 : 0xb98f74, y0 = g - 0.5, y1 = g + 0.95, z = D / 2 + 0.05;
    f.box(-W / 2 + 0.1, 0.1, y0, y1, 0.2, D, wall); f.box(W / 2 - 0.1, 0.1, y0, y1, 0.2, D, wall); f.box(0, -D / 2 + 0.2, y0, y1, W, 0.2, wall);
    f.box(-W * 0.17, z, y0, y1, W * 0.64, 0.2, wall); f.box(W * 0.44, z, y0, y1, W * 0.1, 0.2, wall); f.cap(rect(2, 2.2, w * 0.2, D / 2 - 1), g + 0.02, PAVE, F.slab);
  } else for (const k of [-1, 1]) if (r() < 0.7) { const x = k * (W / 2 - 0.9), l = D * (0.35 + r() * 0.3); f.box(x, 0, g - 0.1, g + 0.4, 1.1, l, 0xa69d8e, F.plain, GREEN); f.box(x, 0, g + 0.4, g + 1, 0.8, l - 0.4, 0x52682f, F.green, GREEN); }
}

/** Designs one building, shaped round any road that shares its land. The same building always comes out the same. */
export function design(b: Building, t: Terrain, m: Mesh, f: Mesh | null, shape: Shape | null = null): void {
  for (const x of [m, f]) x?.at(b.x, b.y, b.z, b.rot, b.seed);
  const r = rng(Math.floor(b.seed * 4294967295)), ground = groundOf(b, t), g = ground - b.y + 0.18, top = topOf(b, ground) - b.y, gap = shape?.open ?? null, rest = shape?.rest ?? null, { w, d } = b;
  const s: Site = { m, f, r, deck: DECK[Math.floor(b.seed * 7919) % DECK.length]!, w, d, g, top, b: -1, up: false, pick: (a) => a[Math.floor(r() * a.length)]! };
  if (b.plan) {
    const q = poly(b.plan.map(([x, z]): Pt => [x, z])), pad = grow(q, b.kind === 'house' ? 1.6 : 1.2);
    fitted(s, b.kind, q, inside(b.plan, 0, 0));
    m.prism(pad, -1.5, g - 0.02, 0x9f978a, F.plain, b.kind === 'house' ? LAWN : PAVE);
    return;
  }
  if (gap) {
    const up = upperFloor(gap, b.y, top), glass = b.kind === 'tower' || b.kind === 'office';
    passage(m, f, gap, b.y, w, d, g, up, glass ? GLASS[Math.floor(b.seed * 977) % GLASS.length]! : WALLS[Math.floor(b.seed * 977) % WALLS.length]!, glass ? F.ribbon : F.flats);
    s.g = s.b = up; s.up = true;
  }
  if (rest) for (const x of [m, f]) if (x) x.lid = top;
  ({ tower, office, flats, shop, house, shed, barn })[b.kind](s);
  for (const x of [m, f]) if (x) x.lid = Infinity;
  if (rest) supports(m, f, rest, b.y, w, d, top);
  s.g = g;
  plot(s, b.kind, gap);
}
