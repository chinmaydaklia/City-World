import { Access } from './access';
import { pathAt, pathOf, type Network, type Segment } from './network';
import { kindAt, type Interval } from './profile';
import { halfWidth, ROAD_TYPES } from './roadTypes';
import { Space } from './space';
import { BackLanes } from './backlanes';
import { fitLot, planMiddle, type Plan2 } from './lots';
import { circlesOf, footprintHit, urbanAt, type Building, type BuildingKind } from './town';
import { noise, type Terrain } from './terrain';
import type { Traffic } from './traffic';
import { REACH, zoneAt, type ZoneId, type Zones } from './zones';

/** Most buildings a phone is expected to draw. After this, buildings are only replaced by better ones. */
export const MAX_BUILDINGS = 3000;
/** Grown buildings are numbered from here, well clear of the ones generated from the seed. */
export const FIRST_ID = 100000;
const FLOOR = 3.2;
/** How quickly land nobody painted builds, next to painted land. */
const PACE = 0.3;

/** What is saved of a growing city besides its roads and zones. */
export interface GrowthSave { tick: number; nextId: number; /** Buildings from the seed that have been replaced. */ razed: number[]; built: Building[]; /** Where the player took down back lanes. */ barred?: [number, number][] }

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

/** Whether an outline has a long edge at an angle to its street. */
const slanted = (p: Plan2): boolean => p.some((a, i) => { const b = p[(i + 1) % p.length]!, x = Math.abs(b[0] - a[0]), z = Math.abs(b[1] - a[1]); return Math.hypot(x, z) > 9 && Math.min(x, z) > Math.max(x, z) * 0.2; });
interface Front { seg: Segment; side: 1 | -1; s: number; zone: ZoneId }
/** Everything growth needs to know about the city. `Game` provides it. */
export interface Ground {
  terrain: Terrain; net: Network; zones: Zones; structures: ReadonlyMap<number, Interval[]>; space: Space; buildings: Building[];
  gone: ReadonlySet<number>; shapes: ReadonlyMap<number, unknown>; traffic: Traffic; standing: Space;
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
  /** Whether the town also grows, and opens back lanes, where nothing is painted. */
  private self = false;
  get auto(): boolean { return this.self; }
  set auto(on: boolean) { if (on === this.self) return; this.self = on; this.survey(); }
  readonly lanes: BackLanes;
  /** A lane the town wants to open, if any. Asked once a second. */
  lane(): Network | null { return this.self ? this.lanes.step(this.dice(777)) : null; }
  /** Land taken by buildings, whatever their height, and buildings by number. */
  private taken = new Space();
  private byId = new Map<number, Building>();
  private sites: Building[] = [];

  constructor(private readonly g: Ground, private readonly seed: number, save?: GrowthSave) {
    if (save) { this.tick = save.tick; this.nextId = save.nextId; for (const id of save.razed) this.razed.add(id); }
    this.access = new Access(g.traffic);
    this.lanes = new BackLanes(g);
    if (save?.barred) this.lanes.barred = save.barred.map(([x, z]) => [x, z]);
    for (const b of g.buildings) this.claim(b);
    this.survey();
  }
  save(): GrowthSave { return { tick: this.tick, nextId: this.nextId, razed: [...this.razed], built: this.g.buildings.filter((b) => b.id >= FIRST_ID).map((b) => ({ ...b })), ...(this.lanes.barred.length && { barred: this.lanes.barred }) }; }

  /** Lists the frontage again after roads or zones have changed. */
  survey(): void {
    this.fronts = [];
    const { net, zones, structures } = this.g;
    if (!zones.blocks.size && !this.auto) return;
    for (const seg of net.segs.values()) {
      if (ROAD_TYPES[seg.type].barrier) continue;
      const p = pathOf(seg), iv = structures.get(seg.id)!, off = halfWidth(seg.type) + 11;
      for (let s = 9; s < p.length - 9; s += 7) {
        if (kindAt(iv, s) !== 'open') continue;
        const q = pathAt(p, s);
        for (const side of [1, -1] as const) { const zone = this.zone(q.x - q.tz * side * off, q.z + q.tx * side * off); if (zone) this.fronts.push({ seg, side, s, zone }); }
      }
    }
  }
  get frontage(): number { return this.fronts.length * 7; }
  private claim(b: Building): void { this.byId.set(b.id, b); for (const c of circlesOf(b)) this.taken.add({ owner: b.id, ...c, y0: 0, y1: 1 }); if (b.until !== undefined) this.sites.push(b); }
  private free(b: Building): void { this.byId.delete(b.id); for (const c of circlesOf(b)) this.taken.remove(b.id, c.x, c.z); this.sites = this.sites.filter((s) => s !== b); }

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
  /** A short chain of numbers that depends only on the seed, the time and the attempt. */
  private dice(k: number): () => number {
    let h = (Math.imul(this.seed + 1, 2654435761) ^ Math.imul(this.tick + 1, 1597334677) ^ Math.imul(k + 1, 3812015801)) | 0;
    return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), h | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  /** Zone of a place: the one painted there or, in a town that grows by itself, what suits the spot. */
  zone(x: number, z: number): ZoneId | null {
    const painted = zoneAt(this.g.zones, x, z);
    if (painted || !this.auto) return painted;
    const u = urbanAt(x, z), n = noise(x / 46, z / 46, this.seed + 61);
    // Beyond the town it spreads only from buildings already there.
    if (u < 0.06 && !this.taken.hit(x, z, 55, 0, 1)) return null;
    return u > 0.6 ? 'core' : n > (u > 0.35 ? 0.56 : 0.68) ? 'shops' : 'homes';
  }
  /** Neighbours that would have to go for a building, or null when it may not stand here. */
  private clears(b: Building, zone: ZoneId): Set<Building> | null {
    // Neighbours may be cleared only for something grander, and never if they share land with a road.
    const { g } = this, gap = b.kind === 'barn' ? 24 : b.kind === 'house' ? 2.2 : 1.3, clear = new Set<Building>();
    let worth = 0;
    for (const o of circlesOf(b)) for (const id of this.taken.all(o.x, o.z, o.r + gap)) {
      const n = this.byId.get(id)!;
      if (clear.has(n)) continue;
      if (!g.gone.has(id)) {
        const nz = this.zone(n.x, n.z), odd = nz !== null && id >= FIRST_ID && !FITS[nz].includes(n.kind);
        if (g.shapes.has(id) || n.until !== undefined || nz !== zone || (!odd && rank(n) >= rank(b))) return null;
        worth += odd ? 0 : n.w * n.d * n.h;
      }
      clear.add(n);
    }
    return worth > b.w * b.d * b.h * 0.8 ? null : clear;
  }
  /** A building cut to fit between roads and neighbours. */
  private shaped(q: { x: number; y: number; z: number; tx: number; tz: number }, side: number, set: number, rot: number, w: Want, make: (x: number, z: number, W: number, D: number, plan?: Plan2) => Building | null): Building | null {
    const { g } = this, W = (w.size[0] + w.size[1]) * 1.15, D = (w.size[2] + w.size[3]) * 1.15, nx = -q.tz * side, nz = q.tx * side, at = (u: number, v: number): [number, number] => [q.x + q.tx * u + nx * (set + v), q.z + q.tz * u + nz * (set + v)];
    const c = at(0, Math.min(8, D * 0.45)), mid = at(0, D / 2), R = Math.hypot(W, D) / 2 + 3, y = g.terrain.heightAt(c[0], c[1]);
    const things = [...g.space.around(mid[0], mid[1], R, y - 6, y + 220).map((e) => ({ e, gap: 3 })), ...this.taken.around(mid[0], mid[1], R, 0, 1).filter((e) => !g.gone.has(e.owner)).map((e) => ({ e, gap: 2 }))];
    const lot = fitLot([at(-W / 2, 0), at(W / 2, 0), at(W / 2, D), at(-W / 2, D)], c, things, w.kind === 'house' ? 70 : w.kind === 'tower' ? 300 : 120);
    if (!lot) return null;
    const m = planMiddle(lot), x = round(m[0]), z = round(m[1]), co = Math.cos(rot), si = Math.sin(rot);
    const plan = lot.map(([a, b]) => [round((a - x) * co - (b - z) * si), round((a - x) * si + (b - z) * co)] as const);
    return make(x, z, 2 * Math.max(...plan.map((p) => Math.abs(p[0]))), 2 * Math.max(...plan.map((p) => Math.abs(p[1]))), plan);
  }
  private attempt(k: number, out: Change): void {
    const rand = this.dice(k);
    const { g } = this, f = this.fronts[Math.floor(rand() * this.fronts.length)]!;
    const link = (f.side > 0 ? g.traffic.graph.links.get(`${f.seg.id}-`) : undefined) ?? g.traffic.graph.links.get(`${f.seg.id}+`);
    if (!link) return;
    const { score } = this.access.score(link, (link.fwd ? f.s - link.s0 : link.s1 - f.s) / link.length, f.zone), plan = PLAN[f.zone], need = this.access.demand();
    // The best building this access can carry, but often a plainer one, so that streets stay mixed.
    let i = plan.length - 1;
    const at = pathAt(pathOf(f.seg), f.s), out1 = halfWidth(f.seg.type) + 11, painted = zoneAt(g.zones, at.x - at.tz * f.side * out1, at.z + at.tx * f.side * out1) !== null;
    // Land nobody painted builds slowly, and never towers: those are the player's to ask for.
    if (!painted && rand() > PACE) return;
    while (i >= 0 && (plan[i]!.from > score || (!painted && plan[i]!.kind === 'tower'))) i--;
    if (i < 0) return;
    while (i > 0 && rand() < (f.zone === 'village' ? 0.55 : 0.3)) i--;
    const w = plan[i]!, pull = w.kind === 'house' || w.kind === 'flats' ? need.homes : w.kind === 'shop' ? need.shops : w.kind === 'barn' ? 1 : f.zone === 'core' ? Math.max(0.5, need.work) : need.work;
    if (rand() > pull) return;
    const extra = Math.min(1, Math.max(0, (score - w.from) / (1 - w.from) * 1.5)), floors = w.floors[0] + Math.floor((w.floors[1] - w.floors[0] + 0.99) * rand() * (0.35 + 0.65 * extra));
    const p = pathOf(f.seg), q = pathAt(p, f.s), wide = w.size[0] + rand() * w.size[1], deep = w.size[2] + rand() * w.size[3];
    // Small homes also stand in a second row behind the first.
    const back = (w.kind === 'house' && rand() < 0.35) ? 22 : 0, set = halfWidth(f.seg.type) + (w.kind === 'house' ? 5 : w.kind === 'barn' ? 9 : 3.8), off = set + deep / 2 + back;
    if (off + deep / 2 > halfWidth(f.seg.type) + REACH + 4) return;
    const rot = round(Math.atan2(-q.tz, q.tx) + (f.side > 0 ? Math.PI : 0), 1e4), seed = round(rand(), 1e6);
    const make = (x: number, z: number, W: number, D: number, plan?: Plan2): Building | null => {
      const t = g.terrain, c = Math.cos(rot), s = Math.sin(rot), corner = (u: number, v: number) => t.heightAt(x + u * c + v * s, z - u * s + v * c);
      const y = t.heightAt(x, z), low = Math.min(corner(W / 2, D / 2), corner(-W / 2, D / 2), corner(W / 2, -D / 2), corner(-W / 2, -D / 2));
      if (this.zone(x, z) !== f.zone || low < 2.6 || y - low > 4 || Math.abs(y - q.y) > 5.5) return null;
      return { id: this.nextId, kind: w.kind, x, z, y: round(low), rot, w: round(W), d: round(D), h: round(floors * FLOOR + (y - low)), seed, from: this.tick, until: this.tick + Math.round(w.time * (0.8 + floors / (w.floors[1] * 2.5))), ...(plan && { plan }) };
    };
    const plain = make(round(q.x - q.tz * f.side * off), round(q.z + q.tx * f.side * off), wide, deep);
    let b = plain && !footprintHit(g.space, plain.x, plain.z, Math.cos(rot), -Math.sin(rot), wide + 1, deep + 1, plain.y - 5, plain.y + 220) ? plain : null, clear = b && this.clears(b, f.zone);
    // Where a plain block has no room, or the land is cut at an angle, one is shaped to the land there is.
    if (w.kind !== 'shed' && w.kind !== 'barn' && (!clear || (!clear.size && rand() < 0.6))) {
      const c = this.shaped(q, f.side, set, rot, w, make);
      if (c && (!clear || slanted(c.plan!))) { b = c; clear = new Set<Building>(); }
    }
    if (!b || !clear) return;
    // It fills its gaps first, and only now and then builds something grander.
    if (clear.size && !painted && rand() > 0.25) return;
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
  return !!g && num(g.tick, 0, 1e12) && num(g.nextId, FIRST_ID, 1e12) && Array.isArray(g.razed) && g.razed.every((i) => num(i, 1, FIRST_ID)) && Array.isArray(g.built) && g.built.length < 20000 && (g.barred === undefined || (Array.isArray(g.barred) && g.barred.every((p) => Array.isArray(p) && num(p[0], -4000, 4000) && num(p[1], -4000, 4000))))
    && new Set(g.built.map((b) => b?.id)).size === g.built.length
    && g.built.every((b) => b && num(b.id, FIRST_ID, g.nextId - 1) && Object.hasOwn(RANK, b.kind) && num(b.x, -4000, 4000) && num(b.z, -4000, 4000) && num(b.y, -50, 1000) && num(b.rot, -10, 10)
      && num(b.w, 4, 80) && num(b.d, 4, 80) && num(b.h, 2, 400) && num(b.seed, 0, 1) && (b.plan === undefined || (Array.isArray(b.plan) && b.plan.length > 2 && b.plan.length < 12 && b.plan.every((p) => Array.isArray(p) && num(p[0], -60, 60) && num(p[1], -60, 60)))) && (b.until === undefined ? b.from === undefined : num(b.from, 0, g.tick) && num(b.until, b.from!, g.tick + 1000)));
}
