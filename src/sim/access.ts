import { planArea } from './lots';
import type { Link } from './lanes';
import type { Building } from './town';
import type { ZoneId } from './zones';
import type { Traffic } from './traffic';

/** What a building offers the rest of the city: people who live there, places to work, room for shoppers, and goods made. */
export interface Offer { people: number; jobs: number; shops: number; goods: number }
export function offerOf(b: Building): Offer {
  const area = (b.plan ? planArea(b.plan) : b.w * b.d * 0.7) * Math.max(1, Math.round(b.h / 3.2)), n = (v: number) => Math.round(v);
  switch (b.kind) {
    case 'house': return { people: 5, jobs: 0, shops: 0, goods: 0 };
    case 'flats': return { people: n(area / 20), jobs: 0, shops: 0, goods: 0 };
    case 'shop': return { people: 0, jobs: n(area / 45), shops: n(area / 14), goods: 0 };
    case 'office': return { people: 0, jobs: n(area / 34), shops: 0, goods: 0 };
    case 'tower': return { people: n(area / 50), jobs: n(area / 90), shops: 20, goods: 0 };
    case 'shed': return { people: 0, jobs: n(area / 40), shops: 0, goods: n(area / 20) };
    case 'barn': return { people: 2, jobs: 4, shops: 0, goods: 40 };
  }
}
export type Need = 'people' | 'jobs' | 'shops' | 'goods';
const NEEDS = ['people', 'jobs', 'shops', 'goods'] as const;
/** Reachable amount that counts as about two thirds of what anyone could wish for. */
const ENOUGH: Record<Need, number> = { people: 5200, jobs: 3200, shops: 1500, goods: 900 };
/** Seconds of driving after which a place is worth a third as much. */
const FADE = 110, LIMIT = 540;

/** What each kind of zone wants within reach, adding up to 1. */
export const WANTS: Record<ZoneId, Partial<Record<Need, number>>> = {
  homes: { jobs: 0.6, shops: 0.4 }, village: { jobs: 0.6, shops: 0.4 }, shops: { people: 0.75, goods: 0.25 },
  core: { people: 0.5, jobs: 0.25, shops: 0.25 }, works: { people: 0.6, shops: 0.4 }, farm: { shops: 0.6, people: 0.4 },
};
export type Reach = Record<Need, number>;

/** How well each road is connected to the rest of the city, from driving times in present traffic. */
export class Access {
  private readonly kept = new Map<Link, { t: number; sum: Offer }>();
  private offers = new Map<Link, Offer>();
  total: Offer = { people: 0, jobs: 0, shops: 0, goods: 0 };
  constructor(private readonly traffic: Traffic) { this.recount(); }

  /** Call when buildings or roads have changed. */
  recount(roads = true): void {
    this.offers = new Map();
    this.total = { people: 0, jobs: 0, shops: 0, goods: 0 };
    for (const p of this.traffic.places.list) {
      const o = offerOf(p.building), s = this.offers.get(p.link) ?? { people: 0, jobs: 0, shops: 0, goods: 0 };
      for (const k of NEEDS) { s[k] += o[k]; this.total[k] += o[k]; }
      this.offers.set(p.link, s);
    }
    if (roads) this.kept.clear();
  }
  /**
   * Each need from 0 to 1 for a place `along` this road (0 at its start, 1 at its end), by its better direction.
   * Worth fades evenly with time, so the drive to either end of the road simply scales what lies beyond it.
   */
  from(link: Link, along = 0.5, age = 45): Reach {
    const back = this.traffic.graph.links.get(`${link.seg.id}${link.fwd ? '-' : '+'}`), a = this.leaving(link, age), b = back && this.leaving(back, age), r = { people: 0, jobs: 0, shops: 0, goods: 0 };
    const ka = Math.exp((-(1 - along) * this.traffic.linkTime(link)) / FADE), kb = back ? Math.exp((-along * this.traffic.linkTime(back)) / FADE) : 0, here = this.offers.get(link), there = back && this.offers.get(back), { joined } = this.traffic;
    for (const k of NEEDS) r[k] = 1 - Math.exp(-(Math.max(a[k] * ka, b ? b[k] * kb : 0) + 0.8 * ((here?.[k] ?? 0) + (there?.[k] ?? 0))) / (ENOUGH[k] * joined));
    return r;
  }
  /** What can be reached beyond the end of a road, worth less the longer it takes. Kept for `age` seconds. */
  private leaving(link: Link, age: number): Offer {
    const now = this.traffic.time, old = this.kept.get(link);
    if (old && now - old.t < age) return old.sum;
    const sum: Offer = { people: 0, jobs: 0, shops: 0, goods: 0 };
    this.traffic.spread(link, LIMIT, (l, sec) => { const o = l === link ? undefined : this.offers.get(l); if (o) { const w = Math.exp(-sec / FADE); for (const k of NEEDS) sum[k] += o[k] * w; } });
    this.kept.set(link, { t: now, sum });
    return sum;
  }
  /** One figure from 0 to 1 for a zone, and the need that holds it back most. */
  score(link: Link, along: number, zone: ZoneId): { score: number; lacks: Need; reach: Reach } {
    const r = this.from(link, along);
    let score = 0, lacks: Need = 'jobs', worst = -1;
    for (const k of NEEDS) { const w = WANTS[zone][k]; if (!w) continue; score += w * r[k]; if (w * (1 - r[k]) > worst) { worst = w * (1 - r[k]); lacks = k; } }
    return { score, lacks, reach: r };
  }
  /** How much more of each the city could use, 0 to 1. Homes wait for work, work for people, shops for customers. */
  demand(): { homes: number; work: number; shops: number } {
    const { people, jobs, shops } = this.total, k = (v: number) => Math.min(1, Math.max(0.25, v)), hands = people * 0.55;
    return { homes: k(0.5 + (1.5 * (jobs - hands)) / (jobs + hands + 200)), work: k(0.5 + (1.5 * (hands - jobs)) / (jobs + hands + 200)), shops: k(0.5 + (1.5 * (people * 0.3 - shops)) / (people * 0.3 + shops + 100)) };
  }
}
