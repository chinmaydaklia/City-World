import { armsOf, nearestOnPath, pathAt, pathOf, type Arm, type NetNode, type Network } from './network';
import { AVENUE_LANE, halfWidth, HIGHWAY_LANE, kindOf, ROAD_TYPES, type RoadKind, type RoadTypeId } from './roadTypes';

export type ControlKind = 'auto' | 'giveway' | 'signals' | 'roundabout' | 'merge';
/** Chosen by the player for one junction. Kept on the node, so undo and saving cover it. */
export interface Control {
  readonly kind: ControlKind;
  /** Green seconds for each phase. */
  readonly green?: readonly number[];
  /** True gives every road its own turn instead of letting opposite roads share one. */
  readonly split?: boolean;
  /** Turns not allowed, as "fromSegment>toSegment". */
  readonly ban?: readonly string[];
}
export const GREEN = 20, MIN_GREEN = 5, MAX_GREEN = 120;

export interface ArmView { arm: Arm; ang: number; trim: number; c: number; w: number }
export interface Ring { /** Middle of the circulating lane. */ r: number; inner: number; outer: number; /** Surface height at an angle. */ y: (ang: number) => number }
/** A road that carries on in one piece: a highway past side roads, or a wide road where its lanes change. */
export interface Through { a: ArmView; b: ArmView; sides: ArmView[] }
export interface Junction { node: NetNode; arms: ArmView[]; plain: boolean; ring: Ring | null; through?: Through | null }

const RANK: Record<RoadKind, number> = { highway: 5, avenue: 4, street: 3, oneway: 3, ramp: 2, lane: 1 };
export const RING_HALF = 3.2;
/** How far beyond the ring each road stops, leaving room for a gentle curve in and out. */
const FLARE = 4.5;

/** Offset from the centre line of the lane nearest the kerb, and of all lanes, in the direction of travel. Left is negative. */
export function laneOffsets(id: RoadTypeId): number[] {
  const out = (inner: number, step: number) => Array.from({ length: ROAD_TYPES[id].lanes / 2 }, (_, i) => -inner - i * step).reverse();
  switch (kindOf(id)) {
    case 'lane': return [-1.4];
    case 'street': return [-1.875];
    case 'oneway': return [-1.75, 1.75];
    case 'avenue': return out(2.95, AVENUE_LANE);
    case 'highway': return out(3.6, HIGHWAY_LANE);
    case 'ramp': return [0];
  }
}

const turnGap = (a: number, b: number) => { const d = b - a; return d <= 0 ? d + Math.PI * 2 : d; };
/** Angles either side of an arm where vehicles leave and join the ring. */
export const ringReach = (a: ArmView, r: number): number => Math.asin(Math.min(0.9, Math.abs(laneOffsets(a.arm.seg.type)[0]!) / r)) + 6.5 / r;

/** Whether a roundabout fits here, and its size, or the reason it does not. */
export function fitRing(net: Network, node: NetNode, arms: readonly ArmView[]): { r: number } | { why: string } {
  if (arms.length < 3) return { why: 'A roundabout needs three roads or more.' };
  const base = Math.max(15, Math.max(...arms.map((a) => a.c)) + 11.5);
  let r = 0;
  for (let k = base; k <= base + 12 && !r; k++) if (arms.every((a, i) => { const b = arms[(i + 1) % arms.length]!; return turnGap(a.ang, b.ang) > ringReach(a, k) + ringReach(b, k) + 5 / k; })) r = k;
  if (!r) return { why: 'These roads meet too close together for a roundabout.' };
  const outer = r + RING_HALF, need = outer + FLARE;
  for (const a of arms) if (pathOf(a.arm.seg).length * 0.45 < need) return { why: 'A road here is too short for a roundabout.' };
  const mine = new Set(arms.map((a) => a.arm.seg));
  for (const s of net.segs.values()) {
    if (mine.has(s)) continue;
    const p = pathOf(s), R = outer + 2 + halfWidth(s.type);
    if (node.x < p.minX - R || node.x > p.maxX + R || node.z < p.minZ - R || node.z > p.maxZ + R) continue;
    const n = nearestOnPath(p, node);
    if (n.d < R && Math.abs(pathAt(p, n.s).y - node.y) < 5) return { why: 'Another road is in the way of a roundabout.' };
  }
  return { r };
}

const cache = new WeakMap<Network, Map<number, Junction>>();
/** Works out how far back each road stops to leave room for the junction. */
export function junctionOf(net: Network, node: NetNode): Junction {
  let m = cache.get(net);
  if (!m) cache.set(net, (m = new Map()));
  let j = m.get(node.id);
  if (!j) m.set(node.id, (j = work(net, node)));
  return j;
}
export const armViews = (net: Network, id: number): ArmView[] =>
  armsOf(net, id).map((arm): ArmView => ({ arm, ang: Math.atan2(arm.dz, arm.dx), trim: 0, c: ROAD_TYPES[arm.seg.type].carriage / 2, w: halfWidth(arm.seg.type) })).sort((a, b) => a.ang - b.ang);

function work(net: Network, node: NetNode): Junction {
  const arms = armViews(net, node.id);
  if (arms.length < 2) return { node, arms, plain: true, ring: null };
  if (arms.length === 2) {
    const [a, b] = arms as [ArmView, ArmView];
    if (a.arm.seg.type === b.arm.seg.type && a.arm.dx * b.arm.dx + a.arm.dz * b.arm.dz < -0.998) return { node, arms, plain: true, ring: null };
  }
  if (node.ctl?.kind === 'roundabout') {
    const f = fitRing(net, node, arms);
    if ('r' in f) {
      const outer = f.r + RING_HALF;
      for (const a of arms) a.trim = outer + FLARE;
      const ys = arms.map((a) => { const p = pathOf(a.arm.seg); return pathAt(p, a.arm.atA ? a.trim : p.length - a.trim).y; });
      const y = (ang: number): number => {
        for (let i = 0; i < arms.length; i++) {
          const k = (i + 1) % arms.length, span = turnGap(arms[i]!.ang, arms[k]!.ang), d = (((ang - arms[i]!.ang) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          if (d <= span) { const t = d / span, u = t * t * (3 - 2 * t); return ys[i]! + (ys[k]! - ys[i]!) * u; }
        }
        return ys[0]!;
      };
      return { node, arms, plain: false, ring: { r: f.r, inner: f.r - RING_HALF, outer, y } };
    }
  }
  if (arms.length === 2) {
    const [a, b] = arms as [ArmView, ArmView], A = ROAD_TYPES[a.arm.seg.type], B = ROAD_TYPES[b.arm.seg.type];
    if (A.median && A.kind === B.kind && a.arm.dx * b.arm.dx + a.arm.dz * b.arm.dz < -0.9) {
      // Lanes are added or lost gradually.
      for (const v of arms) v.trim = Math.min(2 + Math.abs(A.lanes - B.lanes) * 5, pathOf(v.arm.seg).length * 0.42);
      return { node, arms, plain: false, ring: null, through: { a, b, sides: [] } };
    }
  }
  arms.forEach((a, i) => {
    const b = arms[(i + 1) % arms.length]!, th = turnGap(a.ang, b.ang);
    const round = arms.length === 2 ? 2 : Math.min(7, 2.5 + (a.c + b.c) * 0.22);
    if (th < Math.PI * 0.97) {
      const s = Math.sin(th), c = Math.cos(th);
      a.trim = Math.max(a.trim, (b.w + a.w * c) / s + round);
      b.trim = Math.max(b.trim, (a.w + b.w * c) / s + round);
    } else { a.trim = Math.max(a.trim, round); b.trim = Math.max(b.trim, round); }
  });
  // Roads that bend near the junction stay close for longer than straight ones would.
  const clears = (a: ArmView, side: number, b: ArmView) => {
    const p = pathOf(a.arm.seg), k = a.arm.atA ? 1 : -1, lim = Math.min(p.length * 0.42, a.trim + 45), q = pathOf(b.arm.seg);
    for (; a.trim < lim; a.trim++) {
      const m = pathAt(p, a.arm.atA ? a.trim : p.length - a.trim), o = side * k * a.w;
      if (nearestOnPath(q, { x: m.x - m.tz * o, z: m.z + m.tx * o }).d > b.w + 0.6) break;
    }
  };
  if (arms.length > 2) arms.forEach((a, i) => { const b = arms[(i + 1) % arms.length]!; if (turnGap(a.ang, b.ang) < Math.PI * 0.97) { clears(a, 1, b); clears(b, -1, a); } });
  for (const a of arms) a.trim = Math.min(a.trim, pathOf(a.arm.seg).length * 0.42);
  const j: Junction = { node, arms, plain: false, ring: null };
  j.through = throughOf(j);
  return j;
}

/** Splits a junction into a road that runs straight on and the roads that join its sides, at most one on each. */
function alongside(arms: ArmView[], a: ArmView, b: ArmView): Through | null {
  const sides = arms.filter((s) => s !== a && s !== b), n = arms.length;
  if (n > 4 || (sides.length === 2 && (arms.indexOf(b) - arms.indexOf(a) + n) % n !== 2)) return null;
  return { a, b, sides };
}
/** Fits side roads as lanes that merge into a road running straight on, or null where nothing runs straight on. */
export function mergeFit(arms: ArmView[]): Through | null {
  if (arms.length < 3) return null;
  let best = -Infinity, out: Through | null = null;
  for (const a of arms) for (const b of arms) {
    const dot = a.arm.dx * b.arm.dx + a.arm.dz * b.arm.dz, v = rank(a) * 2 - dot;
    if (a.arm.seg.id >= b.arm.seg.id || kindOf(a.arm.seg.type) !== kindOf(b.arm.seg.type) || dot > -0.9 || v <= best) continue;
    // Two one-way roads that both leave, or both arrive, are not one road.
    if (ROAD_TYPES[a.arm.seg.type].oneWay && a.arm.atA === b.arm.atA) continue;
    const t = alongside(arms, a, b);
    if (t) { best = v; out = t; }
  }
  return out;
}
/** True where side roads merge in without a crossing. */
export const merges = (j: Junction): boolean => !!j.through && j.node.ctl?.kind === 'merge' && j.through.sides.length > 0;

function throughOf(j: Junction): Through | null {
  if (j.node.ctl?.kind === 'merge') { const t = mergeFit(j.arms); if (t) return t; }
  const big = j.arms.filter((a) => kindOf(a.arm.seg.type) === 'highway'), [a, b] = big;
  if (big.length !== 2 || !a || !b || j.arms.length > 4 || a.arm.dx * b.arm.dx + a.arm.dz * b.arm.dz > -0.9 || controlOf(j) !== 'giveway') return null;
  return alongside(j.arms, a, b);
}
/** Ramps, and lanes that merge, only reach the near side of the road they join. */
export function canTurn(j: Junction, from: ArmView, to: ArmView): boolean {
  const ramp = (a: ArmView) => a.arm.seg.type === 'ramp';
  if (!j.through || from === to) return true;
  const side = j.through.sides.includes(from) || j.through.sides.includes(to);
  if (!(ramp(from) || ramp(to)) && !(merges(j) && side)) return true;
  if (j.through.sides.includes(from) && j.through.sides.includes(to)) return false;
  if (merges(j) && ROAD_TYPES[j.through.a.arm.seg.type].oneWay) return true;
  return -from.arm.dx * to.arm.dz + from.arm.dz * to.arm.dx < 0;
}

const rank = (a: ArmView) => RANK[kindOf(a.arm.seg.type)];
/** The two arms that form the main road: the most important, then the straightest. */
export function mainPair(arms: readonly ArmView[]): [ArmView, ArmView] | null {
  let best = -Infinity, out: [ArmView, ArmView] | null = null;
  for (let i = 0; i < arms.length; i++) for (let k = i + 1; k < arms.length; k++) {
    const a = arms[i]!, b = arms[k]!, v = (rank(a) + rank(b)) * 2 - (a.arm.dx * b.arm.dx + a.arm.dz * b.arm.dz) * 2.5;
    if (v > best) { best = v; out = [a, b]; }
  }
  return out;
}

/** What actually controls a junction once "automatic", and roundabouts that do not fit, are settled. */
export function controlOf(j: Junction): 'none' | 'giveway' | 'signals' | 'roundabout' {
  if (j.arms.length < 3) return 'none';
  if (j.ring) return 'roundabout';
  const k = j.node.ctl?.kind ?? 'auto';
  if (k === 'signals') return 'signals';
  // Two big roads crossing get signals by themselves.
  if (k === 'auto' && j.arms.filter((a) => rank(a) >= 4).length >= 3) return 'signals';
  return 'giveway';
}

/** Groups of roads that have green together. Roads that nobody can arrive on are left out. */
export function phasesOf(j: Junction): ArmView[][] {
  const inbound = j.arms.filter((a) => !(ROAD_TYPES[a.arm.seg.type].oneWay && a.arm.atA));
  if (j.node.ctl?.split) return inbound.map((a) => [a]);
  const left = [...inbound], out: ArmView[][] = [];
  while (left.length) {
    const pair = mainPair(left);
    if (pair && pair[0].arm.dx * pair[1].arm.dx + pair[0].arm.dz * pair[1].arm.dz < -0.6) { out.push([...pair]); for (const p of pair) left.splice(left.indexOf(p), 1); } else {
      // No opposite partner remains: these take turns.
      const k = left.findIndex((a) => !left.some((b) => b !== a && a.arm.dx * b.arm.dx + a.arm.dz * b.arm.dz < -0.6));
      out.push(left.splice(Math.max(0, k), 1));
    }
  }
  return out;
}
export const greenOf = (j: Junction, phase: number): number => j.node.ctl?.green?.[phase] ?? GREEN;
export const banned = (j: Junction, from: number, to: number): boolean => j.node.ctl?.ban?.includes(`${from}>${to}`) ?? false;
export const armName = (i: number): string => String.fromCharCode(65 + i);
