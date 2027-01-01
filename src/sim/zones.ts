import { pathOf, type Network } from './network';
import { kindAt, type Interval } from './profile';
import { halfWidth, ROAD_TYPES } from './roadTypes';
import { VILLAGES } from './town';
import type { Terrain } from './terrain';

/** What the player has asked to be built on a patch of land. The number is its place in this list, plus one. */
export const ZONES = ['homes', 'shops', 'core', 'works', 'farm', 'village'] as const;
export type ZoneId = (typeof ZONES)[number];
export const ZONE_NAMES: Record<ZoneId, string> = { homes: 'Homes', shops: 'Shops', core: 'Towers', works: 'Industry', farm: 'Farmland', village: 'Village' };

/** Painted land is kept as square cells, in blocks that are copied only when they change. */
export const CELL = 8, SIDE = 768, FROM = -(CELL * SIDE) / 2;
const BLOCK = 32, BLOCKS = SIDE / BLOCK;
export interface Zones { readonly blocks: ReadonlyMap<number, Uint8Array> }
export const noZones = (): Zones => ({ blocks: new Map() });

const cellOf = (v: number): number => Math.floor((v - FROM) / CELL);
/** Zone number at a cell, 0 for none. */
export function at(z: Zones, i: number, j: number): number {
  if (i < 0 || j < 0 || i >= SIDE || j >= SIDE) return 0;
  return z.blocks.get(Math.floor(j / BLOCK) * BLOCKS + Math.floor(i / BLOCK))?.[(j % BLOCK) * BLOCK + (i % BLOCK)] ?? 0;
}
export const zoneAt = (z: Zones, x: number, zz: number): ZoneId | null => ZONES[at(z, cellOf(x), cellOf(zz)) - 1] ?? null;

export interface Dab { x: number; z: number; r: number }
/** Paints round dabs of one zone, or clears them with null. Returns the same object when nothing changed. Water is left out. */
export function paint(z: Zones, dabs: readonly Dab[], zone: ZoneId | null, t: Terrain): Zones {
  const to = zone ? ZONES.indexOf(zone) + 1 : 0, blocks = new Map(z.blocks), fresh = new Set<number>();
  for (const d of dabs) {
    for (let j = Math.max(0, cellOf(d.z - d.r)); j <= Math.min(SIDE - 1, cellOf(d.z + d.r)); j++) for (let i = Math.max(0, cellOf(d.x - d.r)); i <= Math.min(SIDE - 1, cellOf(d.x + d.r)); i++) {
      const x = FROM + (i + 0.5) * CELL, y = FROM + (j + 0.5) * CELL;
      if (Math.hypot(x - d.x, y - d.z) > d.r || at({ blocks }, i, j) === to || (to && t.heightAt(x, y) < 2.6)) continue;
      const k = Math.floor(j / BLOCK) * BLOCKS + Math.floor(i / BLOCK);
      if (!fresh.has(k)) { fresh.add(k); blocks.set(k, blocks.get(k)?.slice() ?? new Uint8Array(BLOCK * BLOCK)); }
      blocks.get(k)![(j % BLOCK) * BLOCK + (i % BLOCK)] = to;
    }
  }
  if (!fresh.size) return z;
  for (const k of fresh) if (blocks.get(k)!.every((v) => v === 0)) blocks.delete(k);
  return { blocks };
}
/** Land that differs between two versions. */
export function changedLand(a: Zones, b: Zones): { x0: number; z0: number; x1: number; z1: number }[] {
  const out = [], size = BLOCK * CELL;
  for (const k of new Set([...a.blocks.keys(), ...b.blocks.keys()])) {
    if (a.blocks.get(k) === b.blocks.get(k)) continue;
    const x0 = FROM + (k % BLOCKS) * size, z0 = FROM + Math.floor(k / BLOCKS) * size;
    out.push({ x0, z0, x1: x0 + size, z1: z0 + size });
  }
  return out;
}
/** Writes every cell into one square picture. */
export function unpack(z: Zones, out: Uint8Array, stride = 1, offset = 0): void {
  for (let i = offset; i < out.length; i += stride) out[i] = 0;
  for (const [k, b] of z.blocks) {
    const i0 = (k % BLOCKS) * BLOCK, j0 = Math.floor(k / BLOCKS) * BLOCK;
    for (let c = 0; c < b.length; c++) out[((j0 + Math.floor(c / BLOCK)) * SIDE + i0 + (c % BLOCK)) * stride + offset] = b[c]!;
  }
}

/** How far from the edge of a road a building can stand and still be reached. */
export const REACH = 40;
/** Cells that a road can serve. Roads with barriers, bridges and tunnels serve nothing. */
export function served(net: Network, st: ReadonlyMap<number, Interval[]>, out: Uint8Array, stride = 1, offset = 0): void {
  for (let i = offset; i < out.length; i += stride) out[i] = 0;
  for (const s of net.segs.values()) {
    if (ROAD_TYPES[s.type].barrier) continue;
    const r = halfWidth(s.type) + REACH, iv = st.get(s.id)!;
    let last = -99;
    for (const p of pathOf(s).pts) {
      if (p.s - last < 9 || kindAt(iv, p.s) !== 'open') continue;
      last = p.s;
      for (let j = Math.max(0, cellOf(p.z - r)); j <= Math.min(SIDE - 1, cellOf(p.z + r)); j++) {
        const h = r * r - (FROM + (j + 0.5) * CELL - p.z) ** 2;
        if (h <= 0) continue;
        const w = Math.sqrt(h);
        for (let i = Math.max(0, cellOf(p.x - w)); i <= Math.min(SIDE - 1, cellOf(p.x + w)); i++) out[(j * SIDE + i) * stride + offset] = 255;
      }
    }
  }
}

/** The villages of a new city grow by themselves once they are well connected. */
export const starterZones = (t: Terrain): Zones => paint(noZones(), VILLAGES.map((v) => ({ x: v.x, z: v.z + 40, r: 230 })), 'village', t);

/** Compact text for saving: for each block, runs of equal cells as count and zone number. */
export function packZones(z: Zones): [number, string][] {
  return [...z.blocks].sort((a, b) => a[0] - b[0]).map(([k, b]) => {
    const runs: string[] = [];
    for (let i = 0; i < b.length;) { let n = 1; while (i + n < b.length && b[i + n] === b[i]) n++; runs.push(`${n}${'.hscwfv'[b[i]!]}`); i += n; }
    return [k, runs.join('')];
  });
}
/** Returns null when the text is not valid. */
export function unpackZones(raw: unknown): Zones | null {
  if (!Array.isArray(raw)) return null;
  const blocks = new Map<number, Uint8Array>();
  for (const e of raw as unknown[]) {
    if (!Array.isArray(e) || !Number.isInteger(e[0]) || e[0] < 0 || e[0] >= BLOCKS * BLOCKS || typeof e[1] !== 'string' || !/^(\d{1,4}[.hscwfv])+$/.test(e[1])) return null;
    const b = new Uint8Array(BLOCK * BLOCK);
    let i = 0;
    for (const m of e[1].matchAll(/(\d+)(.)/g)) { const n = Number(m[1]); if (i + n > b.length) return null; b.fill('.hscwfv'.indexOf(m[2]!), i, i + n); i += n; }
    if (i !== b.length) return null;
    blocks.set(e[0], b);
  }
  return { blocks };
}
