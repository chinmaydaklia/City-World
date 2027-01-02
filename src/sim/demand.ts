import { ROAD_TYPES } from './roadTypes';
import type { LaneGraph, Link } from './lanes';
import { pathOf, type Network, type Segment } from './network';
import type { Building } from './town';

/** Where a building meets the road: trips start and end here. */
export interface Place { readonly building: Building; readonly link: Link; /** Distance along the kerb lane. */ readonly s: number; readonly weight: number; /** People live here, rather than work or shop. */ readonly home: boolean }
const WEIGHT: Record<Building['kind'], number> = { house: 1, shop: 3, flats: 4, office: 6, tower: 10, shed: 2, barn: 1 };
export const weightOf = (list: readonly Building[]): number => list.reduce((s, b) => s + WEIGHT[b.kind], 0);
const CELL = 40;

type Cells = Map<number, { seg: Segment; i: number }[]>;
const key = (x: number, z: number): number => Math.floor(x / CELL) * 8192 + Math.floor(z / CELL);
/** Road points by map square, kept for as long as the roads stay the same. */
const known = new WeakMap<Network, Cells>();
function cellsOf(net: Network): Cells {
  let cells = known.get(net);
  if (cells) return cells;
  known.set(net, (cells = new Map()));
  for (const seg of net.segs.values()) {
    if (ROAD_TYPES[seg.type].barrier) continue;
    pathOf(seg).pts.forEach((p, i) => { const k = key(p.x, p.z), l = cells.get(k); if (l) l.push({ seg, i }); else cells.set(k, [{ seg, i }]); });
  }
  return cells;
}

export class Places {
  readonly byBuilding = new Map<number, Place>();
  readonly list: Place[] = [];
  private readonly sums: number[] = [];
  total = 0;

  constructor(net: Network, graph: LaneGraph, buildings: readonly Building[], gone: ReadonlySet<number>) {
    const cells = cellsOf(net), fit = new Map<number, boolean>();
    // A stretch too short to pull over on serves nobody; the next nearest road does.
    const usable = (id: number): boolean => { let v = fit.get(id); if (v === undefined) fit.set(id, (v = (graph.links.get(`${id}+`)?.lanes[0]?.length ?? 0) >= 34)); return v; };
    for (const b of buildings) {
      if (gone.has(b.id) || b.until !== undefined) continue;
      let best = (b.d / 2 + 34) ** 2, hit: { seg: Segment; i: number } | null = null;
      for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) for (const c of cells.get(key(b.x + u * CELL, b.z + w * CELL)) ?? []) {
        const p = pathOf(c.seg).pts[c.i]!, d = (p.x - b.x) ** 2 + (p.z - b.z) ** 2;
        if (d < best && Math.abs(p.y - b.y) < 6 && usable(c.seg.id)) { best = d; hit = c; }
      }
      if (!hit) continue;
      const p = pathOf(hit.seg).pts[hit.i]!, right = (b.x - p.x) * -p.tz + (b.z - p.z) * p.tx > 0;
      const link = (right ? graph.links.get(`${hit.seg.id}-`) : undefined) ?? graph.links.get(`${hit.seg.id}+`), lane = link?.lanes[0];
      if (!link || !lane || lane.length < 34) continue;
      const along = (link.fwd ? p.s - link.s0 : link.s1 - p.s) * (lane.length / link.length);
      const place: Place = { building: b, link, s: Math.min(lane.length - 20, Math.max(12, along)), weight: WEIGHT[b.kind], home: b.kind === 'house' || b.kind === 'flats' };
      this.byBuilding.set(b.id, place);
      this.list.push(place);
      this.sums.push((this.total += place.weight));
    }
  }
  /** `u` from 0 to 1. Busier buildings come up more often. */
  pick(u: number): Place | undefined {
    const t = u * this.total;
    let lo = 0, hi = this.sums.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (this.sums[m]! < t) lo = m + 1; else hi = m; }
    return this.list[lo];
  }
}
