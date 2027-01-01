import { Access } from './access';
import { pathAt, pathOf, type Network, type Segment } from './network';
import { kindAt, type Interval } from './profile';
import { halfWidth, ROAD_TYPES } from './roadTypes';
import { Space } from './space';
import { footprintHit, type Building, type BuildingKind } from './town';
import type { Terrain } from './terrain';
import type { Traffic } from './traffic';
import { REACH, zoneAt, type ZoneId, type Zones } from './zones';

/** Most buildings a phone is expected to draw. After this, buildings are only replaced by better ones. */
export const MAX_BUILDINGS = 3000;
/** Grown buildings are numbered from here, well clear of the ones generated from the seed. */
export const FIRST_ID = 100000;
const FLOOR = 3.2;

/** What is saved of a growing city besides its roads and zones. */
export interface GrowthSave { tick: number; nextId: number; /** Buildings from the seed that have been replaced. */ razed: number[]; built: Building[] }

interface Want { kind: BuildingKind; size: readonly [number, number, number, number]; floors: readonly [number, number]; /** Access needed. */ from: number; /** Seconds to build. */ time: number }
const HOUSE: Want = { kind: 'house', size: [8, 4, 8, 4], floors: [1, 2], from: 0.16, time: 18 }, FLATS: Want = { kind: 'flats', size: [16, 12, 13, 5], floors: [4, 9], from: 0.5, time: 40 };
const SHOP: Want = { kind: 'shop', size: [10, 8, 11, 5], floors: [2, 4], from: 0.16, time: 22 }, OFFICE: Want = { kind: 'office', size: [22, 12, 17, 7], floors: [5, 13], from: 0.55, time: 50 };
const TOWER: Want = { kind: 'tower', size: [23, 7, 23, 7], floors: [14, 44], from: 0.76, time: 90 };
/** What each zone builds, smallest first. */
const PLAN: Record<ZoneId, readonly Want[]> = {
  homes: [HOUSE, FLATS, { ...TOWER, from: 0.82, floors: [12, 30] }],
  village: [{ ...HOUSE, from: 0.31 }, { ...SHOP, from: 0.35 }, { ...FLATS, from: 0.5, floors: [3, 6] }],
  shops: [SHOP, OFFICE, { ...TOWER, from: 0.84 }],
  core: [{ ...SHOP, from: 0.3, floors: [3, 5] }, { ...OFFICE, from: 0.5 }, TOWER],
  works: [{ kind: 'shed', size: [14, 8, 12, 5], floors: [2, 2], from: 0.14, time: 20 }, { kind: 'shed', size: [28, 16, 20, 9], floors: [3, 3], from: 0.42, time: 40 }],
  farm: [{ kind: 'barn', size: [10, 4, 14, 5], floors: [2, 2], from: 0.06, time: 20 }],
};
const RANK: Record<BuildingKind, number> = { house: 0, shop: 0, barn: 0, shed: 0, flats: 1, office: 1, tower: 2 };
/** How grand a building is, so that only a better one takes its place. */
const rank = (b: Building): number => RANK[b.kind] + (b.kind === 'shed' && b.w > 25 ? 1 : 0);
/** Kinds that belong in each zone. Others may be replaced even by something as plain. */
const FITS: Record<ZoneId, readonly BuildingKind[]> = { homes: ['house', 'flats', 'tower'], village: ['house', 'shop', 'flats'], shops: ['shop', 'office', 'tower'], core: ['shop', 'office', 'flats', 'tower'], works: ['shed'], farm: ['barn'] };
/** The next step up for a building, or null at the top. */
export function nextUp(b: Building, zone: ZoneId): { kind: BuildingKind; from: number } | null {
  const w = PLAN[zone].find((p) => RANK[p.kind] + (p.kind === 'shed' && p.size[0] > 25 ? 1 : 0) > rank(b));
  return w ? { kind: w.kind, from: w.from } : null;
}
export const firstFrom = (zone: ZoneId): number => PLAN[zone][0]!.from;

interface Front { seg: Segment; side: 1 | -1; s: number; zone: ZoneId }
/** Everything growth needs to know about the city. `Game` provides it. */
export interface Ground {
  terrain: Terrain; net: Network; zones: Zones; structures: ReadonlyMap<number, Interval[]>; space: Space; buildings: Building[];
  gone: ReadonlySet<number>; shapes: ReadonlyMap<number, unknown>; traffic: Traffic;
}
export interface Change { added: Building[]; removed: Building[]; finished: Building[] }

const round = (v: number, k = 100) => Math.round(v * k) / k;

/** Decides what gets built, once a second of city time. The same save always grows the same way. */
export class Growth {
  tick = 0;
  nextId = FIRST_ID;
  readonly razed = new Set<number>();
  readonly access: Access;
  /** Zoned road frontage, sampled every few metres. */
  private fronts: Front[] = [];
  private owed = 0;
  /** Land taken by buildings, whatever their height, and buildings by number. */
  private taken = new Space();
  private byId = new Map<number, Building>();
  private sites: Building[] = [];

  constructor(private readonly g: Ground, private readonly seed: number, save?: GrowthSave) {
    if (save) { this.tick = save.tick; this.nextId = save.nextId; for (const id of save.razed) this.razed.add(id); }
    this.access = new Access(g.traffic);
    for (const b of g.buildings) this.claim(b);
    this.survey();
  }
  save(): GrowthSave { return { tick: this.tick, nextId: this.nextId, razed: [...this.razed], built: this.g.buildings.filter((b) => b.id >= FIRST_ID).map((b) => ({ ...b })) }; }

  /** Lists the frontage again after roads or zones have changed. */
  survey(): void {
    this.fronts = [];
    const { net, zones, structures } = this.g;
    if (!zones.blocks.size) return;
    for (const seg of net.segs.values()) {
      if (ROAD_TYPES[seg.type].barrier) continue;
      const p = pathOf(seg), iv = structures.get(seg.id)!, off = halfWidth(seg.type) + 11;
      for (let s = 9; s < p.length - 9; s += 7) {
        if (kindAt(iv, s) !== 'open') continue;
        const q = pathAt(p, s);
        for (const side of [1, -1] as const) { const zone = zoneAt(zones, q.x - q.tz * side * off, q.z + q.tx * side * off); if (zone) this.fronts.push({ seg, side, s, zone }); }
      }
    }
  }
  get frontage(): number { return this.fronts.length * 7; }
  private circles(b: Building): { x: number; z: number; r: number }[] {
    const r = Math.min(b.w, b.d) / 2, long = Math.max(b.w, b.d), n = Math.max(1, Math.ceil(long / (r * 1.5))), c = Math.cos(b.rot), q = Math.sin(b.rot), out = [];
    for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : ((i / (n - 1)) * 2 - 1) * (long / 2 - r), [u, v] = b.w >= b.d ? [k, 0] : [0, k]; out.push({ x: b.x + u * c + v * q, z: b.z - u * q + v * c, r }); }
    return out;
  }
  private claim(b: Building): void { this.byId.set(b.id, b); for (const c of this.circles(b)) this.taken.add({ owner: b.id, ...c, y0: 0, y1: 1 }); if (b.until !== undefined) this.sites.push(b); }
  private free(b: Building): void { this.byId.delete(b.id); for (const c of this.circles(b)) this.taken.remove(b.id, c.x, c.z); this.sites = this.sites.filter((s) => s !== b); }

  /** One second of city time. */
  step(): Change | null {
    this.tick++;
    const out: Change = { added: [], removed: [], finished: [] };
    for (const b of this.sites) if (b.until! <= this.tick) out.finished.push(b);
    if (out.finished.length) { this.sites = this.sites.filter((b) => b.until! > this.tick); for (const b of out.finished) { delete b.from; delete b.until; } }
    if (this.fronts.length) {
      this.owed += Math.min(6, Math.max(0.6, this.fronts.length / 60));
      for (let k = 0; this.owed >= 1; k++, this.owed--) this.attempt(k, out);
    }
    return out.added.length || out.removed.length || out.finished.length ? out : null;
  }
  private attempt(k: number, out: Change): void {
    // A short chain of numbers that depends only on the seed, the time and the attempt.
    let h = (Math.imul(this.seed + 1, 2654435761) ^ Math.imul(this.tick + 1, 1597334677) ^ Math.imul(k + 1, 3812015801)) | 0;
    const rand = () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), h | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const { g } = this, f = this.fronts[Math.floor(rand() * this.fronts.length)]!;
    const link = (f.side > 0 ? g.traffic.graph.links.get(`${f.seg.id}-`) : undefined) ?? g.traffic.graph.links.get(`${f.seg.id}+`);
    if (!link) return;
    const { score } = this.access.score(link, (link.fwd ? f.s - link.s0 : link.s1 - f.s) / link.length, f.zone), plan = PLAN[f.zone], need = this.access.demand();
    // The best building this access can carry, but often a plainer one, so that streets stay mixed.
    let i = plan.length - 1;
    while (i >= 0 && plan[i]!.from > score) i--;
    if (i < 0) return;
    while (i > 0 && rand() < (f.zone === 'village' ? 0.55 : 0.3)) i--;
    const w = plan[i]!, pull = w.kind === 'house' || w.kind === 'flats' ? need.homes : w.kind === 'shop' ? need.shops : w.kind === 'barn' ? 1 : f.zone === 'core' ? Math.max(0.5, need.work) : need.work;
    if (rand() > pull) return;
    const extra = Math.min(1, Math.max(0, (score - w.from) / (1 - w.from) * 1.5)), floors = w.floors[0] + Math.floor((w.floors[1] - w.floors[0] + 0.99) * rand() * (0.35 + 0.65 * extra));
    const p = pathOf(f.seg), q = pathAt(p, f.s), wide = w.size[0] + rand() * w.size[1], deep = w.size[2] + rand() * w.size[3];
    // Small homes also stand in a second row behind the first.
    const back = (w.kind === 'house' && rand() < 0.35) ? 22 : 0, off = halfWidth(f.seg.type) + (w.kind === 'house' ? 5 : w.kind === 'barn' ? 9 : 3.8) + deep / 2 + back;
    if (off + deep / 2 > halfWidth(f.seg.type) + REACH + 4) return;
    const x = round(q.x - q.tz * f.side * off), z = round(q.z + q.tx * f.side * off), rot = round(Math.atan2(-q.tz, q.tx) + (f.side > 0 ? Math.PI : 0), 1e4);
    if (zoneAt(g.zones, x, z) !== f.zone) return;
    const t = g.terrain, c = Math.cos(rot), s = Math.sin(rot), corner = (u: number, v: number) => t.heightAt(x + u * c + v * s, z - u * s + v * c);
    const y = t.heightAt(x, z), low = Math.min(corner(wide / 2, deep / 2), corner(-wide / 2, deep / 2), corner(wide / 2, -deep / 2), corner(-wide / 2, -deep / 2));
    if (low < 2.6 || y - low > 4 || Math.abs(y - q.y) > 5.5) return;
    if (footprintHit(g.space, x, z, c, -s, wide + 1, deep + 1, low - 5, low + 220)) return;
    const b: Building = { id: this.nextId, kind: w.kind, x, z, y: round(low), rot, w: round(wide), d: round(deep), h: round(floors * FLOOR + (y - low)), seed: round(rand(), 1e6), from: this.tick, until: this.tick + Math.round(w.time * (0.8 + floors / (w.floors[1] * 2.5))) };
    // Neighbours may be cleared only for something grander, and never if they share land with a road.
    const gap = w.kind === 'barn' ? 24 : w.kind === 'house' ? 2.2 : 1.3, clear = new Set<Building>();
    let worth = 0;
    for (const o of this.circles(b)) for (const id of this.taken.all(o.x, o.z, o.r + gap)) {
      const n = this.byId.get(id)!;
      if (clear.has(n)) continue;
      if (!g.gone.has(id)) {
        const nz = zoneAt(g.zones, n.x, n.z), odd = nz !== null && id >= FIRST_ID && !FITS[nz].includes(n.kind);
        if (g.shapes.has(id) || n.until !== undefined || nz !== f.zone || (!odd && rank(n) >= rank(b))) return;
        worth += odd ? 0 : n.w * n.d * n.h;
      }
      clear.add(n);
    }
    if (worth > b.w * b.d * b.h * 0.8) return;
    if (!clear.size && g.buildings.length - g.gone.size >= MAX_BUILDINGS) return;
    this.nextId++;
    for (const n of clear) { this.free(n); if (n.id < FIRST_ID) this.razed.add(n.id); out.removed.push(n); }
    if (clear.size) g.buildings = g.buildings.filter((n) => !clear.has(n));
    g.buildings.push(b);
    this.claim(b);
    out.added.push(b);
  }
}

const num = (v: unknown, lo: number, hi: number): boolean => typeof v === 'number' && v >= lo && v <= hi;
/** Checks the growth part of a save file. */
export function validGrowth(v: unknown): v is GrowthSave {
  const g = v as GrowthSave;
  return !!g && num(g.tick, 0, 1e12) && num(g.nextId, FIRST_ID, 1e12) && Array.isArray(g.razed) && g.razed.every((i) => num(i, 1, FIRST_ID)) && Array.isArray(g.built) && g.built.length < 20000
    && new Set(g.built.map((b) => b?.id)).size === g.built.length
    && g.built.every((b) => b && num(b.id, FIRST_ID, g.nextId - 1) && Object.hasOwn(RANK, b.kind) && num(b.x, -4000, 4000) && num(b.z, -4000, 4000) && num(b.y, -50, 1000) && num(b.rot, -10, 10)
      && num(b.w, 4, 80) && num(b.d, 4, 80) && num(b.h, 2, 400) && num(b.seed, 0, 1) && (b.until === undefined ? b.from === undefined : num(b.from, 0, g.tick) && num(b.until, b.from!, g.tick + 1000)));
}
