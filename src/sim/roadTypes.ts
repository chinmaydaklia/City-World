export type RoadTypeId = 'lane' | 'street' | 'oneway' | 'avenue' | 'highway' | 'ramp';
export type BridgeStyle = 'auto' | 'beam' | 'arch' | 'cable';

export interface RoadType {
  id: RoadTypeId; name: string; hint: string;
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

const t = (r: RoadType) => r;
export const ROAD_TYPES: Record<RoadTypeId, RoadType> = {
  lane: t({ id: 'lane', name: 'Lane', hint: 'Narrow, no footpath', carriage: 5.5, footpath: 0, median: 0, lanes: 2, oneWay: false, barrier: false, minRadius: 10, maxGrade: 0.13, speed: 30, cost: 9000 }),
  street: t({ id: 'street', name: 'Street', hint: 'Two-way with footpaths', carriage: 7.5, footpath: 2, median: 0, lanes: 2, oneWay: false, barrier: false, minRadius: 14, maxGrade: 0.1, speed: 40, cost: 18000 }),
  oneway: t({ id: 'oneway', name: 'One-way', hint: 'Runs the way you draw it', carriage: 7, footpath: 2, median: 0, lanes: 2, oneWay: true, barrier: false, minRadius: 14, maxGrade: 0.1, speed: 40, cost: 17000 }),
  avenue: t({ id: 'avenue', name: 'Avenue', hint: 'Four lanes and a median', carriage: 16.4, footpath: 2.5, median: 2.4, lanes: 4, oneWay: false, barrier: false, minRadius: 28, maxGrade: 0.08, speed: 60, cost: 42000 }),
  highway: t({ id: 'highway', name: 'Highway', hint: 'Four fast lanes, barriers', carriage: 22, footpath: 0, median: 2.4, lanes: 4, oneWay: false, barrier: true, minRadius: 110, maxGrade: 0.06, speed: 100, cost: 78000 }),
  ramp: t({ id: 'ramp', name: 'Ramp', hint: 'One-way link for highways', carriage: 6.5, footpath: 0, median: 0, lanes: 1, oneWay: true, barrier: true, minRadius: 22, maxGrade: 0.08, speed: 50, cost: 26000 }),
};

export const halfWidth = (id: RoadTypeId) => ROAD_TYPES[id].carriage / 2 + ROAD_TYPES[id].footpath;
export const COST_FACTOR = { open: 1, bridge: 4.5, tunnel: 7 } as const;
