/** The kinds of road a player picks from. Avenues and highways also come wider. */
export type RoadKind = 'lane' | 'street' | 'oneway' | 'avenue' | 'highway' | 'ramp';
export type RoadTypeId = RoadKind | 'avenue6' | 'avenue8' | 'highway6' | 'highway8';
export type BridgeStyle = 'auto' | 'beam' | 'arch' | 'cable';

export interface RoadType {
  id: RoadTypeId; kind: RoadKind; name: string; hint: string;
  /** Paved width, not counting footpaths. */
  carriage: number;
  footpath: number;
  /** Raised or barrier median width. */
  median: number;
  lanes: number; oneWay: boolean; barrier: boolean;
  minRadius: number; maxGrade: number; speed: number;
  /** Rupees per metre at ground level. */
  cost: number;
}

const t = (r: Omit<RoadType, 'kind'> & { id: RoadKind }): RoadType => ({ ...r, kind: r.id });
/** The same road with more lanes: `each` metres wider and `cost` dearer per extra lane. */
const wider = (r: RoadType, id: RoadTypeId, lanes: number, word: string, each: number, cost: number): RoadType => ({ ...r, id, lanes, name: `${word}-lane ${r.name.toLowerCase()}`, hint: r.hint.replace('Four', word), carriage: r.carriage + (lanes - r.lanes) * each, cost: r.cost + (lanes - r.lanes) * cost });
export const AVENUE_LANE = 3.45, HIGHWAY_LANE = 4.2;
const BASE: Record<RoadKind, RoadType> = {
  lane: t({ id: 'lane', name: 'Lane', hint: 'Narrow, no footpath', carriage: 5.5, footpath: 0, median: 0, lanes: 2, oneWay: false, barrier: false, minRadius: 10, maxGrade: 0.13, speed: 30, cost: 9000 }),
  street: t({ id: 'street', name: 'Street', hint: 'Two-way with footpaths', carriage: 7.5, footpath: 2, median: 0, lanes: 2, oneWay: false, barrier: false, minRadius: 14, maxGrade: 0.1, speed: 40, cost: 18000 }),
  oneway: t({ id: 'oneway', name: 'One-way', hint: 'Runs the way you draw it', carriage: 7, footpath: 2, median: 0, lanes: 2, oneWay: true, barrier: false, minRadius: 14, maxGrade: 0.1, speed: 40, cost: 17000 }),
  avenue: t({ id: 'avenue', name: 'Avenue', hint: 'Four lanes and a median', carriage: 16.4, footpath: 2.5, median: 2.4, lanes: 4, oneWay: false, barrier: false, minRadius: 28, maxGrade: 0.08, speed: 60, cost: 42000 }),
  highway: t({ id: 'highway', name: 'Highway', hint: 'Four fast lanes, barriers', carriage: 22, footpath: 0, median: 2.4, lanes: 4, oneWay: false, barrier: true, minRadius: 110, maxGrade: 0.06, speed: 100, cost: 78000 }),
  ramp: t({ id: 'ramp', name: 'Ramp', hint: 'One-way link for highways', carriage: 6.5, footpath: 0, median: 0, lanes: 1, oneWay: true, barrier: true, minRadius: 22, maxGrade: 0.08, speed: 50, cost: 26000 }),
};
export const ROAD_TYPES: Record<RoadTypeId, RoadType> = {
  ...BASE,
  avenue6: wider(BASE.avenue, 'avenue6', 6, 'Six', AVENUE_LANE, 8000), avenue8: wider(BASE.avenue, 'avenue8', 8, 'Eight', AVENUE_LANE, 8000),
  highway6: wider(BASE.highway, 'highway6', 6, 'Six', HIGHWAY_LANE, 14000), highway8: wider(BASE.highway, 'highway8', 8, 'Eight', HIGHWAY_LANE, 14000),
};
export const kindOf = (id: RoadTypeId): RoadKind => ROAD_TYPES[id].kind;
/** Versions of a road with fewer or more lanes, narrowest first. Only one when there is no choice. */
export const widths = (id: RoadTypeId): RoadType[] => Object.values(ROAD_TYPES).filter((r) => r.kind === kindOf(id));

export const halfWidth = (id: RoadTypeId) => ROAD_TYPES[id].carriage / 2 + ROAD_TYPES[id].footpath;
export const COST_FACTOR = { open: 1, bridge: 4.5, tunnel: 7 } as const;
