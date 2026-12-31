import { clamp, lerp, smoothstep } from './curve';

/** Half the width of the buildable city square. */
export const CITY_HALF = 3000;
/** Roads may be drawn up to here, so that their full width stays inside the city. */
export const ROAD_EDGE = CITY_HALF - 20;
export const inside = <T extends { x: number; z: number }>(p: T): T => ({ ...p, x: clamp(p.x, -ROAD_EDGE, ROAD_EDGE), z: clamp(p.z, -ROAD_EDGE, ROAD_EDGE) });
export const WATER_Y = 0;

function hash(ix: number, iz: number, seed: number): number {
  let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth value noise in 0..1. */
export function noise(x: number, z: number, seed: number): number {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
  return lerp(
    lerp(hash(ix, iz, seed), hash(ix + 1, iz, seed), u),
    lerp(hash(ix, iz + 1, seed), hash(ix + 1, iz + 1, seed), u), v);
}

function fbm(x: number, z: number, seed: number, oct: number): number {
  let a = 0.5, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * noise(x, z, seed + i * 17); n += a; a *= 0.5; x = x * 2.03 + 11.3; z = z * 2.03 - 7.1; }
  return s / n;
}

/** Repeatable random stream for simulation use. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Land generated from a seed. Only the seed is saved. */
export class Terrain {
  constructor(readonly seed: number) {}

  riverZ(x: number): number {
    return 420 + 330 * Math.sin(x / 830 + 0.6) + 130 * Math.sin(x / 370 + 2.1);
  }
  /** True when the river may cross this square. */
  riverIn(x: number, z: number, size: number): boolean {
    if (x - size / 2 > 2600) return false;
    for (let i = 0; i <= 16; i++) if (Math.abs(this.riverZ(clamp(x + (i / 16 - 0.5) * size, -9000, 2600)) - z) < size / 2 + size / 16 + 100) return true;
    return false;
  }
  coastX(z: number): number {
    return 2050 + 210 * Math.sin(z / 900 + 1.2) + 260 * (noise(z / 420, 3.7, this.seed + 5) - 0.5);
  }

  /** `wide` keeps the river at least that far across from middle to bank, for coarse far away land. */
  heightAt(x: number, z: number, wide = 0): number {
    const s = this.seed;
    const plain = 7.5 + 5 * fbm(x / 620, z / 620, s, 2);
    // Hills rise to the west and north, mountains beyond the city edge.
    const mask = smoothstep(-500, -2900, x + 700 * (noise(x / 1500, z / 1500, s + 31) - 0.5))
      + 0.75 * smoothstep(-900, -2900, z + 700 * (noise(x / 1300, z / 1300, s + 47) - 0.5));
    let h = plain;
    if (mask > 0) {
      const f = fbm(x / 900, z / 900, s + 71, 5);
      const far = 1 + 2.6 * smoothstep(3200, 9500, Math.max(-x, -z));
      h += clamp(mask, 0, 1.3) * Math.pow(clamp((f - 0.22) * 1.5, 0, 1.4), 1.5) * 230 * far;
    }
    // River, wider towards its mouth.
    const rx = clamp(x, -9000, 2600);
    const slope = (330 / 830) * Math.cos(rx / 830 + 0.6) + (130 / 370) * Math.cos(rx / 370 + 2.1);
    const dr = Math.abs(z - this.riverZ(rx)) / Math.sqrt(1 + slope * slope);
    const w = Math.max(wide, lerp(38, 95, smoothstep(-2500, 2200, x)));
    if (dr < w + 420) {
      const bed = -5.5, valley = Math.min(h, 6.5 + 0.0009 * dr * dr);
      h = lerp(valley, h, smoothstep(w + 120, w + 420, dr));
      h = lerp(bed, h, smoothstep(w * 0.72, w + 26, dr));
    }
    // Coast: dunes, a wide beach, then a shelving sea bed.
    const dc = x - this.coastX(z);
    if (dc > -330) {
      const beach = -dc * 0.028;
      const sea = Math.max(-26, -dc * 0.05);
      h = dc > 0 ? Math.min(h, sea) : lerp(h, Math.min(h, beach), smoothstep(-330, -110, dc));
      if (dc > 1400) {
        const isle = fbm(x / 1500, z / 1500, s + 91, 4);
        h = Math.max(h, -26 + smoothstep(1400, 3200, dc) * ((isle - 0.6) * 420 + 26));
      }
    }
    return h;
  }
}
