import { emptyNetwork, type NetNode, type Network, type Segment } from '../sim/network';
import { ROAD_TYPES } from '../sim/roadTypes';
import type { P2 } from '../sim/curve';
import { MAX_GREEN, MIN_GREEN, type Control } from '../sim/junction';
import { LEVELS, type Level, type Takings } from '../sim/traffic';
import { validGrowth, type GrowthSave } from '../sim/growth';
import { validMoney, type MoneySave } from '../sim/money';
import { packZones, unpackZones, type Zones } from '../sim/zones';

export const SAVE_VERSION = 3;

/** Where a long-distance route will join this city's network. Used from Stage 7. */
export interface Gateway { id: number; mode: string; node: number }
export interface CitySave {
  id: number; name: string;
  /** Position of the city's local origin in the world. */
  origin: P2;
  seed: number;
  network: { nextId: number; nodes: NetNode[]; segs: Segment[] };
  gateways: Gateway[];
  /** How busy the roads are. Junction control is kept on the network's nodes. */
  traffic: { level: Level };
  /** Rupees collected at tolls: in all, and for each road with the number of vehicles that paid. Left out until there are any. */
  takings?: Takings;
  /** The books of a challenge city. Left out until it has any. */
  money?: MoneySave;
  /** False when the town does not grow by itself. */
  auto?: boolean;
  /** Painted land. Null, as in saves from before zones, stands for the zones a new city starts with. */
  zones: [number, string][] | null;
  /** Buildings grown so far. */
  growth: GrowthSave | null;
}
export interface Save { app: 'city-world'; version: number; savedAt: string; mode: 'sandbox' | 'challenge'; activeCity: number; cities: CitySave[] }

export function packNetwork(n: Network): CitySave['network'] {
  return { nextId: n.nextId, nodes: [...n.nodes.values()], segs: [...n.segs.values()] };
}

export function makeSave(net: Network, seed: number, name: string, level: Level = 'normal', zones: Zones | null = null, growth: GrowthSave | null = null, takings?: Takings, money?: { on: boolean; books: MoneySave | null }, auto = true, now = new Date()): Save {
  return {
    app: 'city-world', version: SAVE_VERSION, savedAt: now.toISOString(), mode: money?.on ? 'challenge' : 'sandbox', activeCity: 1,
    cities: [{ id: 1, name, origin: { x: 0, z: 0 }, seed, network: packNetwork(net), gateways: [], traffic: { level }, zones: zones && packZones(zones), growth, ...(takings?.total && { takings }), ...(money?.books && { money: money.books }), ...(!auto && { auto }) }],
  };
}

/** migrations[n] turns a version n save into version n + 1. */
const migrations: Record<number, (s: Record<string, unknown>) => Record<string, unknown>> = {
  1: (s) => ({ ...s, version: 2, cities: Array.isArray(s['cities']) ? s['cities'].map((c: object) => ({ ...c, traffic: { level: 'normal' } })) : [] }),
  2: (s) => ({ ...s, version: 3, cities: Array.isArray(s['cities']) ? s['cities'].map((c: object) => ({ ...c, zones: null, growth: null })) : [] }),
};

export class SaveError extends Error {}
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const pt = (v: unknown): boolean => typeof v === 'object' && v !== null && num((v as P2).x) && num((v as P2).z);

const control = (c: Control | undefined): boolean => c === undefined || (typeof c === 'object' && c !== null && ['auto', 'giveway', 'signals', 'roundabout', 'merge'].includes(c.kind)
  && (c.green === undefined || (Array.isArray(c.green) && c.green.length < 12 && c.green.every((g) => num(g) && g >= MIN_GREEN && g <= MAX_GREEN)))
  && (c.split === undefined || typeof c.split === 'boolean') && (c.ban === undefined || (Array.isArray(c.ban) && c.ban.every((b) => typeof b === 'string'))));

/** Checks a save completely before anything is replaced. Throws SaveError with a message for the player. */
export function parseSave(raw: unknown): { save: Save; city: CitySave; network: Network; zones: Zones | null } {
  let s = raw as Record<string, unknown>;
  if (typeof s !== 'object' || s === null || s['app'] !== 'city-world' || !num(s['version'])) throw new SaveError('This is not a City World save file.');
  if ((s['version'] as number) > SAVE_VERSION) throw new SaveError('This save was made by a newer version of the game.');
  while ((s['version'] as number) < SAVE_VERSION) {
    const m = migrations[s['version'] as number];
    if (!m) throw new SaveError('This save is too old to open.');
    s = m(s);
  }
  const save = s as unknown as Save, bad = () => new SaveError('This save file is damaged.');
  const city = Array.isArray(save.cities) ? save.cities.find((c) => c?.id === save.activeCity) : undefined;
  if (!city || !num(city.seed) || !city.network || !Array.isArray(city.network.nodes) || !Array.isArray(city.network.segs) || !city.traffic || !Object.hasOwn(LEVELS, city.traffic.level)) throw bad();
  const nodes = new Map<number, NetNode>(), segs = new Map<number, Segment>();
  let top = emptyNetwork().nextId;
  for (const n of city.network.nodes) {
    if (!n || !num(n.id) || !pt(n) || !num(n.y) || !control(n.ctl)) throw bad();
    nodes.set(n.id, n);
    top = Math.max(top, n.id + 1);
  }
  for (const g of city.network.segs) {
    if (!g || !num(g.id) || g.mode !== 'road' || !Object.hasOwn(ROAD_TYPES, g.type) || !nodes.has(g.a) || !nodes.has(g.b)
      || !Array.isArray(g.c) || g.c.length !== 4 || !g.c.every(pt) || !Array.isArray(g.ys) || g.ys.length < 2 || !g.ys.every(num)
      || !['auto', 'beam', 'arch', 'cable'].includes(g.bridge)
      || (g.toll !== undefined && !(g.toll && num(g.toll.fee) && g.toll.fee > 0 && g.toll.fee <= 5000 && typeof g.toll.tag === 'boolean' && num(g.toll.at) && g.toll.at > 0 && g.toll.at < 1))
      || (g.own !== undefined && g.own !== true) || (g.auto !== undefined && g.auto !== true)
      || (g.keep !== undefined && !(Array.isArray(g.keep) && g.keep.every((k) => k && num(k.id) && ['through', 'roof'].includes(k.how))))) throw bad();
    segs.set(g.id, g);
    top = Math.max(top, g.id + 1);
  }
  const zones = city.zones === null ? null : unpackZones(city.zones);
  if ((city.zones !== null && !zones) || (city.growth !== null && !validGrowth(city.growth))) throw bad();
  const got = city.takings;
  if (got !== undefined && !(got && num(got.total) && got.total >= 0 && Array.isArray(got.roads) && got.roads.every((r) => Array.isArray(r) && r.length === 3 && r.every((v) => num(v) && v >= 0)))) throw bad();
  if (city.money !== undefined && !validMoney(city.money)) throw bad();
  return { save, city, network: { nodes, segs, nextId: top }, zones };
}
