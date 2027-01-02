import type { Interval } from './profile';
import type { Segment } from './network';
import { COST_FACTOR, ROAD_TYPES, type RoadTypeId } from './roadTypes';
import type { ControlKind } from './junction';

/** One minute of city time counts as a month. */
export const MONTH = 60;
/** Trips in a month that each vehicle on the map stands for. */
export const TRIPS = 1500;
/** What a challenge city starts with, in rupees. */
export const START = 20e7;
/** Share of its price that a road gives back when it is taken down. */
export const REFUND = 0.75;
/** Rupees a month from each person and each job, and from each trip that arrives. */
const PER_PERSON = 25, PER_JOB = 35, PER_TRIP = 20;
/** Share of its price a road costs to look after each month. */
const UPKEEP = 0.004;
export const CONTROL_PRICE: Partial<Record<ControlKind, number>> = { signals: 15e5, roundabout: 40e5 };
export const TOLL_PRICE = { booth: 60e5, tag: 90e5 } as const;

export const roadValue = (type: RoadTypeId, iv: readonly Interval[]): number => iv.reduce((c, i) => c + (i.s1 - i.s0) * ROAD_TYPES[type].cost * COST_FACTOR[i.kind], 0);
/** Given back for taking a road down. Only for roads the player built, so that a new city cannot be sold off. */
export const refundOf = (s: Segment, iv: readonly Interval[]): number => (s.own ? roadValue(s.type, iv) * REFUND : 0);

/** What came in and went out over one month, in rupees. */
export interface Book { tax: number; trips: number; tolls: number; upkeep: number; prizes: number }
const blank = (): Book => ({ tax: 0, trips: 0, tolls: 0, upkeep: 0, prizes: 0 });
export const net = (b: Book): number => b.tax + b.trips + b.tolls - b.upkeep;

/** What the city looks like to the books, once a second. */
export interface Facts {
  people: number; jobs: number;
  /** Totals since the city was opened: trips that arrived, with their metres and seconds, and rupees paid at gates. */
  arrived: number; metres: number; seconds: number; tolls: number;
  /** Price of every road that stands. */
  roads: number;
  /** New buildings finished in each village, towers finished, and whether traffic is at its heaviest. */
  villages: readonly number[]; towers: number; full: boolean;
}
export interface Goal { id: string; name: string; hint: string; prize: number; /** How near, from 0 to 1. */ near: (f: Facts, m: Money) => number }
const SPEED = 34;
export const GOALS: readonly Goal[] = [
  { id: 'kasarwadi', name: 'Wake up Kasarwadi', hint: 'Build a quicker road to it, until 5 new buildings stand there', prize: 4e7, near: (f) => (f.villages[1] ?? 0) / 5 },
  { id: 'toll', name: 'A road that pays', hint: 'Collect ₹1 Cr at toll gates', prize: 3e7, near: (_, m) => m.tolled / 1e7 },
  { id: 'people55', name: '55,000 people', hint: 'Paint homes where access is good', prize: 3e7, near: (f) => f.people / 55000 },
  { id: 'flow', name: 'Keep it moving', hint: `Trips average ${SPEED} km/h for 3 months running, with Rush traffic`, prize: 6e7, near: (_, m) => m.swift / 3 },
  { id: 'tower', name: 'First new tower', hint: 'Paint Towers where access is best', prize: 4e7, near: (f) => f.towers },
  { id: 'villages', name: 'Three growing villages', hint: '25 new buildings in each village', prize: 8e7, near: (f) => f.villages.reduce((s, n) => s + Math.min(1, n / 25), 0) / Math.max(1, f.villages.length) },
  { id: 'people70', name: '70,000 people', hint: 'Keep homes, work and roads in step', prize: 8e7, near: (f) => f.people / 70000 },
];

export interface MoneySave { earned: number; spent: number; month: number; part: number; now: Book; last: Book | null; done: string[]; swift: number; tolled: number }

/** The city's books. Money spent on building is kept with the roads, so that undo gives it back. */
export class Money {
  earned = START;
  month = 1; now = blank(); last: Book | null = null;
  readonly done = new Set<string>();
  /** Months running that trips have been quick, rupees ever taken at gates, and the speed of trips last month in km/h. */
  swift = 0; tolled = 0; speed: number | null = null;
  facts: Facts | null = null;
  private part = 0;
  private from: Facts | null = null; private prev: Facts | null = null;

  constructor(public on: boolean, save?: MoneySave | null) {
    if (!save) return;
    this.earned = save.earned; this.month = save.month; this.part = save.part; this.now = { ...save.now }; this.last = save.last && { ...save.last }; this.swift = save.swift; this.tolled = save.tolled;
    for (const d of save.done) this.done.add(d);
  }
  save(spent: number): MoneySave { return { earned: this.earned, spent, month: this.month, part: this.part, now: { ...this.now }, last: this.last && { ...this.last }, done: [...this.done], swift: this.swift, tolled: this.tolled }; }

  /** One second of city time. Returns goals reached just now. */
  step(f: Facts): Goal[] {
    const p = this.prev ?? f;
    this.prev = this.facts = f;
    this.from ??= f;
    if (!this.on) { this.from = f; return []; }
    const b = this.now, tax = (f.people * PER_PERSON + f.jobs * PER_JOB) / MONTH, trips = (f.arrived - p.arrived) * PER_TRIP * TRIPS, tolls = (f.tolls - p.tolls) * TRIPS, upkeep = (f.roads * UPKEEP) / MONTH;
    b.tax += tax; b.trips += trips; b.tolls += tolls; b.upkeep += upkeep;
    this.earned += tax + trips + tolls - upkeep;
    this.tolled += tolls;
    if (++this.part >= MONTH) {
      const s = f.seconds - this.from.seconds;
      this.speed = s > 0 ? ((f.metres - this.from.metres) / s) * 3.6 : null;
      this.swift = f.full && f.arrived - this.from.arrived >= 30 && this.speed !== null && this.speed >= SPEED ? this.swift + 1 : 0;
      this.part = 0; this.from = f; this.last = b; this.now = blank(); this.month++;
    }
    const won = GOALS.filter((g) => !this.done.has(g.id) && g.near(f, this) >= 1);
    for (const g of won) { this.done.add(g.id); this.earned += g.prize; this.now.prizes += g.prize; }
    return won;
  }
}

const num = (v: unknown): boolean => typeof v === 'number' && Number.isFinite(v);
const book = (v: unknown): boolean => !!v && ['tax', 'trips', 'tolls', 'upkeep', 'prizes'].every((k) => num((v as Record<string, unknown>)[k]));
export function validMoney(v: unknown): v is MoneySave {
  const m = v as MoneySave;
  return !!m && [m.earned, m.spent, m.month, m.part, m.swift, m.tolled].every(num) && book(m.now) && (m.last === null || book(m.last)) && Array.isArray(m.done) && m.done.every((d) => typeof d === 'string');
}
