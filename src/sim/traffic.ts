import { Places, type Place } from './demand';
import { capAt, LaneGraph, gateIn, lightFor, type Claim, type Cross, type Elem, type Lane, type Link, type Turn } from './lanes';
import { nearestOnPath, pathOf, type Network } from './network';
import { rng } from './terrain';
import type { Building } from './town';

export const STEP = 0.1;
export type VehicleKind = 'bike' | 'auto' | 'car' | 'van' | 'bus' | 'truck' | 'tractor';
export interface VehicleSpec { name: string; len: number; wid: number; /** m/s */ top: number; acc: number; share: number }
export const VEHICLES: Record<VehicleKind, VehicleSpec> = {
  bike: { name: 'Motorbike', len: 2, wid: 0.8, top: 21, acc: 2.4, share: 30 },
  auto: { name: 'Auto', len: 2.75, wid: 1.35, top: 14, acc: 1.5, share: 22 },
  car: { name: 'Car', len: 4.1, wid: 1.75, top: 34, acc: 2, share: 32 },
  van: { name: 'Van', len: 4.8, wid: 1.9, top: 28, acc: 1.6, share: 7 },
  bus: { name: 'Bus', len: 8.6, wid: 2.4, top: 22, acc: 1.1, share: 3 },
  truck: { name: 'Truck', len: 7, wid: 2.3, top: 21, acc: 1, share: 5 },
  tractor: { name: 'Tractor', len: 6.2, wid: 2, top: 8.5, acc: 0.9, share: 1 },
};
const KINDS = Object.keys(VEHICLES) as VehicleKind[];

/** Trips started each minute at each traffic level. */
export const LEVELS = { off: 0, quiet: 40, normal: 90, busy: 160, rush: 260 } as const;
export type Level = keyof typeof LEVELS;
/** Rupees collected at tolls: in all, and as road, rupees and vehicles. */
export interface Takings { total: number; roads: [number, number, number][] }
/** What each vehicle pays compared with a car. Bikes, autos and tractors go free. */
export const TOLL_SHARE: Record<VehicleKind, number> = { bike: 0, auto: 0, car: 1, van: 1.5, bus: 3, truck: 3, tractor: 0 };
/** Seconds a driver would spend to save one rupee, and seconds taken to pay at a booth. */
const PER_RUPEE = 1;
export const PAYING = 3;
export const MAX_VEHICLES = 1500;

export interface Vehicle {
  readonly id: number; readonly kind: VehicleKind; readonly len: number; readonly wid: number; readonly top: number; readonly acc: number;
  /** Look of this vehicle, 0 to 1. */
  readonly look: number;
  /** The front is `s` metres along path[0]. */
  s: number; v: number; a: number;
  /** Total distance driven, now and one step ago. Drawing slides between the two. */
  odo: number; odo0: number;
  path: Elem[]; trail: Elem[]; route: Link[];
  claims: Claim[];
  /** Lane change: it began `slideFrom` metres to one side (right positive), takes slideLen metres of driving, and `slid` of them are done. */
  slid: number; slideLen: number; slideFrom: number;
  shadow: Lane | null;
  /** Metres driven since turning off the road at the end of the trip. */
  exit: number;
  from: number; to: number; born: number;
  /** Seconds without moving, and seconds waiting to enter a junction. */
  still: number; wait: number;
  blocked: boolean; tick: number; gone: boolean; tried: number;
  /** Seconds spent paying at the gate on this road. Infinity once let through. */
  paid: number;
}
export type FailWhy = 'jam' | 'noway';
export interface Failure { x: number; y: number; z: number; why: FailWhy; t: number; kind: VehicleKind }
export interface Pose { x: number; y: number; z: number }
export interface Pose3 extends Pose { ux: number; uz: number; climb: number }
const F: Pose = { x: 0, y: 0, z: 0 }, B: Pose = { x: 0, y: 0, z: 0 };
/** A vehicle that has just turned off the road into a building. For drawing only. */
export interface Leaving { v: Vehicle }
export const sliding = (v: Vehicle): boolean => v.slid < v.slideLen + v.len;
/** Sideways offset of the part `back` metres behind the front, so the body angles into a lane change. */
function latAt(v: Vehicle, back: number): number {
  if (v.exit > 0) { const f = Math.min(1, Math.max(0, (v.exit - back) / 7)); return -5 * f * f * (3 - 2 * f); }
  if (!sliding(v)) return 0;
  const f = Math.min(1, Math.max(0, 1 - (v.slid - back) / v.slideLen));
  return v.slideFrom * f * f * (3 - 2 * f);
}


/** Speed at which vehicles turn off into a gateway. */
const OFF = 5;
/** Emergency braking that every vehicle can count on, then comfortable braking, m/s². Gap in metres, headway in seconds. */
const HARD = 7, SOFT = 2.2, GAP = 1.7, HEADWAY = 1.15;
const safe = (gap: number, vl: number, b: number): number => (gap <= 0 ? 0 : -b * STEP + Math.sqrt(b * b * STEP * STEP + vl * vl + 2 * b * gap));
/** Seconds to cover d metres, speeding up from v at a towards vm. */
function eta(d: number, v: number, a: number, vm: number): number {
  if (d <= 0) return 0;
  if (v >= vm) return d / Math.max(0.5, v);
  const da = (vm * vm - v * v) / (2 * a);
  return d < da ? (-v + Math.sqrt(v * v + 2 * a * d)) / a : (vm - v) / a + (d - da) / vm;
}
const drop = <T>(l: T[], x: T) => { const i = l.indexOf(x); if (i >= 0) l.splice(i, 1); };

/** Already let into the junction ahead. Nobody may cut in front of it: they would wait for each other forever. */
const cutsIn = (lane: Lane, s: number): boolean => !!lane.turns[0]?.at.claims.some((c) => c.turn.from === lane && c.odo - c.v.odo > lane.length - s);

/** Everything that moves. No drawing code here, so it can be tested alone. */
export class Traffic {
  readonly graph = new LaneGraph();
  places!: Places;
  vehicles: Vehicle[] = [];
  leaving: Leaving[] = [];
  failures: Failure[] = [];
  /** Metres and seconds of the trips that arrived. */
  metres = 0; seconds = 0;
  arrived = 0; failed = 0; cleared = 0;
  /** Seconds of simulated time. */
  time = 0;
  /** Trips started per minute. */
  rate: number = LEVELS.normal;
  private ticks = 0; private owed = 0; private nextId = 1; private stamp = 0;
  private readonly rand: () => number;
  private acc = 0; private top = 0;

  constructor(private net: Network, private buildings: readonly Building[], gone: ReadonlySet<number>, seed: number) {
    this.rand = rng(seed * 7919 + 13);
    this.graph.update(net);
    this.places = new Places(net, this.graph, buildings, gone);
    this.base = this.places.total;
  }
  /** Size of the city that the traffic levels are meant for. */
  base: number;
  /** Trips follow the size of the city: twice the buildings, twice the trips. */
  get bustle(): number { return Math.min(4, Math.max(0.25, this.places.total / ((this.base || 1) * this.joined))); }
  /** How much larger the first town is than on its first roads, counting those since joined to them. */
  get joined(): number {
    if (this.sized !== this.places) { this.sized = this.places; this.old = this.places.list.reduce((n, p) => n + (this.first.has(p.building.id) ? p.weight : 0), 0); }
    return Math.max(1, this.old / (this.base || 1));
  }
  /** Buildings that were always here. Getting a road does not make the city any larger. */
  first: ReadonlySet<number> = new Set();
  private sized: Places | null = null; private old = 0;
  /** Buildings have been finished or cleared. Vehicles whose destination is gone pick another. */
  setBuildings(list: readonly Building[], gone: ReadonlySet<number>): void {
    this.buildings = list;
    this.places = new Places(this.net, this.graph, list, gone);
    for (const v of [...this.vehicles]) if (!this.places.byBuilding.has(v.to)) this.redirect(v, true);
  }

  // ---- Changing the roads under the traffic ----
  setNetwork(net: Network, gone: ReadonlySet<number>): void {
    const before = this.graph.crosses;
    this.net = net;
    this.graph.update(net);
    this.places = new Places(net, this.graph, this.buildings, gone);
    // Vehicles inside a junction that was rebuilt carry on if their own turn still exists.
    const swap = new Map<Turn, Turn>();
    for (const [id, c] of this.graph.crosses) {
      const old = before.get(id);
      if (!old || old === c) continue;
      for (const t of old.turns) { const n = c.turns.find((q) => q.from === t.from && q.to === t.to && Math.abs(q.length - t.length) < 0.05); if (n) swap.set(t, n); }
      for (const k of old.claims) { const n = swap.get(k.turn); if (n) { k.turn = n; c.claims.push(k); } }
    }
    const live = (t: Turn) => this.graph.crosses.get(t.at.node) === t.at;
    const ok = (e: Elem) => (e.kind === 'lane' ? e.link.alive && this.graph.links.get(e.link.id) === e.link : live(e));
    for (const l of this.graph.links.values()) for (const k of l.lanes) k.coming = [];
    for (const v of [...this.vehicles]) {
      v.path = v.path.map((e) => (e.kind === 'turn' ? swap.get(e) ?? e : e));
      v.trail = v.trail.map((e) => (e.kind === 'turn' ? swap.get(e) ?? e : e));
      v.claims = v.claims.filter((c) => live(c.turn));
      const here = v.path[0]!, prev = v.trail[v.trail.length - 1];
      const swapped = here.kind === 'turn' && !here.vehs.includes(v);
      if (!ok(here) || (here.kind === 'lane' && v.s < v.len && prev?.kind === 'turn' && !ok(prev))) { this.rehome(v); continue; }
      if (swapped) { here.vehs.push(v); here.vehs.sort((p, q) => q.s - p.s); }
      if (v.shadow && !ok(v.shadow)) v.shadow = null;
      const cut = v.path.findIndex((e) => !ok(e));
      if (cut > 0) v.path.length = cut;
      for (const c of v.claims) if (c.turn.to !== here && !v.trail.includes(c.turn.to)) c.turn.to.coming.push(v);
      this.redirect(v, true);
    }
    for (const c of this.graph.crosses.values()) c.claims = c.claims.filter((k) => !k.v.gone && k.v.claims.includes(k));
  }
  /** Puts a vehicle whose road was rebuilt back on the nearest matching lane, or clears it away. */
  private rehome(v: Vehicle): void {
    const at = this.point(v, 0), back = this.point(v, v.len);
    const hx = at.x - back.x, hz = at.z - back.z;
    this.unhook(v);
    let best = 2.2, lane: Lane | null = null, s = 0;
    for (const l of this.graph.links.values()) {
      const p = pathOf(l.seg);
      if (at.x < p.minX - 12 || at.x > p.maxX + 12 || at.z < p.minZ - 12 || at.z > p.maxZ + 12) continue;
      const n = nearestOnPath(p, at), f = l.fwd ? (n.s - l.s0) / l.length : (l.s1 - n.s) / l.length;
      if (f < 0 || f > 1 || n.d > 12) continue;
      for (const k of l.lanes) {
        const i = Math.round(f * k.n) * 5, d = Math.hypot(k.p[i]! - at.x, k.p[i + 2]! - at.z);
        if (d < best + 1.2 && k.p[i + 3]! * hx + k.p[i + 4]! * hz > 0.7 * Math.hypot(hx, hz) && Math.abs(k.p[i + 1]! - at.y) < 3 && d < best) { best = d; lane = k; s = f * k.length; }
      }
    }
    if (lane && s > v.len + 0.5 && s < lane.stop && this.insert(v, lane, s, 0.8)) {
      v.trail = []; v.claims = []; v.slideLen = 0; v.slid = 99;
      this.redirect(v, true);
      return;
    }
    this.cleared++;
    this.forget(v);
  }
  private insert(v: Vehicle, lane: Lane, s: number, room: number): boolean {
    let i = lane.vehs.findIndex((o) => o.s < s);
    if (i < 0) i = lane.vehs.length;
    const f = lane.vehs[i - 1], b = lane.vehs[i];
    if (cutsIn(lane, s)) return false;
    if ((f && f.s - f.len < s + room) || (b && s - v.len < b.s + room)) return false;
    lane.vehs.splice(i, 0, v);
    v.s = s; v.path = [lane];
    return true;
  }

  // ---- Removing vehicles ----
  private unhook(v: Vehicle): void {
    drop(v.path[0]!.vehs, v);
    if (v.shadow) { drop(v.shadow.ghosts, v); v.shadow = null; }
    for (const c of v.claims) { drop(c.turn.at.claims, c); drop(c.turn.to.coming, v); }
  }
  private forget(v: Vehicle): void { v.gone = true; drop(this.vehicles, v); }
  private fail(v: Vehicle, why: FailWhy): void {
    const p = this.point(v, v.len / 2);
    this.failed++;
    this.failures.push({ ...p, why, t: this.time, kind: v.kind });
    if (this.failures.length > 30) this.failures.shift();
    this.unhook(v);
    this.forget(v);
  }

  // ---- Tolls ----
  takings = 0;
  readonly tolls = new Map<number, { rupees: number; count: number }>();
  /** What a toll feels like in seconds. Some drivers mind it more than others; freight and buses share it among more. */
  private tollTime(l: Link, v?: Vehicle): number {
    const t = l.seg.toll;
    if (!t || l.gate === null) return 0;
    const share = v ? TOLL_SHARE[v.kind] : 1;
    return (t.tag ? 2 : share ? 7 : 3) + t.fee * PER_RUPEE * (share > 1 ? share / 2 : share) * (v ? 0.5 + v.look : 1);
  }
  /** Slows for a toll gate `gap` metres ahead, and stops to pay where there are booths. */
  private gate(v: Vehicle, gap: number, l: Link): number {
    const stops = !l.seg.toll!.tag && TOLL_SHARE[v.kind] > 0 && v.paid !== Infinity;
    if (stops) this.see(v, gap, 0, 0.3);
    return Math.sqrt((l.seg.toll!.tag ? 8 : 4) ** 2 + 2 * 1.8 * Math.max(0, gap));
  }
  private pay(v: Vehicle, l: Link): void {
    const r = l.seg.toll!.fee * TOLL_SHARE[v.kind];
    v.paid = Infinity;
    if (!r) return;
    this.takings += r;
    const t = this.tolls.get(l.seg.id) ?? { rupees: 0, count: 0 };
    t.rupees += r; t.count++;
    this.tolls.set(l.seg.id, t);
  }
  get takingsNow(): Takings { return { total: this.takings, roads: [...this.tolls].filter(([id]) => this.net.segs.get(id)?.toll).map(([id, t]) => [id, t.rupees, t.count]) }; }
  openTakings(t: Takings | undefined): void { if (!t) return; this.takings = t.total; for (const [id, rupees, count] of t.roads) this.tolls.set(id, { rupees, count }); }

  // ---- Routes ----
  linkTime(l: Link): number { return l.length / (l.speed * Math.max(0.07, l.ease)); }
  /** Quickest way by present traffic. `from` itself is not included in the cost. */
  route(from: Link, s: number, to: Place, v?: Vehicle, only?: Set<Link>): { links: Link[]; cost: number } | null {
    if (from === to.link && s < to.s - 5 && !only) return { links: [from], cost: 0 };
    const st = ++this.stamp, heap: { f: number; l: Link }[] = [], big = v !== undefined && v.len > 6;
    const goal = to.link, gx = to.building.x, gz = to.building.z;
    const push = (f: number, l: Link) => { let i = heap.push({ f, l }) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p]!.f <= heap[i]!.f) break; [heap[p], heap[i]] = [heap[i]!, heap[p]!]; i = p; } };
    const pop = () => {
      const r = heap[0]!, e = heap.pop()!;
      if (heap.length) { heap[0] = e; for (let i = 0; ;) { let k = i * 2 + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1]!.f < heap[k]!.f) k++; if (heap[k]!.f >= heap[i]!.f) break; [heap[k], heap[i]] = [heap[i]!, heap[k]!]; i = k; } }
      return r;
    };
    const visit = (from1: Link, g0: number, first: boolean) => {
      for (const n of from1.next) {
        const l = n.link;
        if (first && only && !only.has(l)) continue;
        const g = g0 + n.cost + this.linkTime(l) * (big && l.seg.type === 'lane' ? 2.5 : 1) + this.tollTime(l, v);
        if (l.mark === st && l.g <= g) continue;
        l.mark = st; l.g = g; l.prev = first ? null : from1; l.done = false;
        const c = this.graph.crosses.get(l.to)!;
        push(g + Math.max(0, Math.hypot(c.x - gx, c.z - gz) - 60) / 28, l);
      }
    };
    visit(from, 0, true);
    while (heap.length) {
      const { l } = pop();
      if (l.done) continue;
      l.done = true;
      if (l === goal) {
        const links: Link[] = [];
        for (let k: Link | null = l; k; k = k.prev) links.push(k);
        links.push(from);
        return { links: links.reverse(), cost: l.g };
      }
      visit(l, l.g, false);
    }
    return null;
  }
  /** Visits every road that can be reached within `limit` seconds of present driving, nearest first. */
  spread(from: Link, limit: number, visit: (l: Link, seconds: number) => void): void {
    const st = ++this.stamp, heap: { f: number; l: Link }[] = [{ f: 0, l: from }];
    from.mark = st; from.g = 0; from.done = false;
    while (heap.length) {
      const { l, f } = heap[0]!, e = heap.pop()!;
      if (heap.length) { heap[0] = e; for (let i = 0; ;) { let k = i * 2 + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1]!.f < heap[k]!.f) k++; if (heap[k]!.f >= heap[i]!.f) break; [heap[k], heap[i]] = [heap[i]!, heap[k]!]; i = k; } }
      if (l.done || f > l.g) continue;
      l.done = true;
      // Half the road, as places lie all along it.
      visit(l, f - (l === from ? 0 : this.linkTime(l) / 2));
      for (const n of l.next) {
        const g = f + n.cost + this.linkTime(n.link) + this.tollTime(n.link);
        if (g > limit || (n.link.mark === st && n.link.g <= g)) continue;
        n.link.mark = st; n.link.g = g; n.link.done = false;
        let i = heap.push({ f: g, l: n.link }) - 1;
        while (i) { const p = (i - 1) >> 1; if (heap[p]!.f <= heap[i]!.f) break; [heap[p], heap[i]] = [heap[i]!, heap[p]!]; i = p; }
      }
    }
  }
  private costOf(route: readonly Link[], v: Vehicle): number {
    let t = 0;
    for (let i = 1; i < route.length; i++) t += (route[i - 1]!.next.find((n) => n.link === route[i])?.cost ?? 1e4) + this.linkTime(route[i]!) + this.tollTime(route[i]!, v);
    return t;
  }
  /** Keeps going the same way unless the way is cut, or another is clearly quicker. */
  private redirect(v: Vehicle, must: boolean, slack = 0.8): void {
    let dest = this.places.byBuilding.get(v.to);
    if (!dest) { dest = this.places.pick(this.rand()); if (!dest) { this.fail(v, 'noway'); return; } v.to = dest.building.id; }
    // Never change a turn that has already been promised.
    let fixed = 0;
    for (let i = 0; i < v.path.length; i++) { const e = v.path[i]!; if (e.kind === 'lane' && (i === 0 || i === 1 || v.claims.some((c) => c.turn.to === e))) fixed = i; }
    const base = v.path[fixed] as Lane, head: Link[] = [];
    if (base.kind !== 'lane') return;
    for (let i = 0; i < fixed; i++) { const e = v.path[i]!; if (e.kind === 'lane') head.push(e.link); }
    const k = v.route.indexOf(base.link), old = k < 0 ? [] : v.route.slice(k), s = fixed === 0 ? v.s : 0;
    const whole = old.length > 0 && old[old.length - 1] === dest.link && old.every((l, i) => l.alive && this.graph.links.get(l.id) === l && (i === 0 || old[i - 1]!.next.some((n) => n.link === l))) && (old.length > 1 || s < dest.s);
    if (whole && !must) {
      const r = this.route(base.link, s, dest, v);
      if (!r || r.cost > this.costOf(old, v) * slack - 4) return;
      v.route = [...head, ...r.links];
    } else if (whole) return;
    else {
      let r = this.route(base.link, s, dest, v);
      for (let n = 0; !r && n < 6; n++) { const d = this.places.pick(this.rand()); if (d && (r = this.route(base.link, s, d, v))) v.to = d.building.id; }
      if (!r) { this.fail(v, 'noway'); return; }
      v.route = [...head, ...r.links];
    }
    v.path.length = fixed + 1;
  }

  /** Works out the lanes ahead. Stops where a lane change is needed first. */
  private extend(v: Vehicle, look: number): void {
    let d = -v.s;
    for (const e of v.path) d += e.length;
    let at = 0;
    for (let i = 1; i < v.path.length; i++) if (v.path[i]!.kind === 'lane' && v.path[0]!.kind === 'lane') at++; else if (v.path[i]!.kind === 'lane' && i > 1) at++;
    while (d < look && v.path.length < 9) {
      const last = v.path[v.path.length - 1]!;
      if (last.kind === 'turn') { v.path.push(last.to); d += last.to.length; continue; }
      const next = v.route[at + 1], after = v.route[at + 2];
      if (!next) return;
      let pick: Turn | undefined;
      for (const t of last.turns) if (t.to.link === next && (!pick || (after && !pick.to.turns.some((q) => q.to.link === after) && t.to.turns.some((q) => q.to.link === after)))) pick = t;
      if (!pick) return;
      v.path.push(pick, pick.to);
      d += pick.length + pick.to.length;
      at++;
    }
  }

  // ---- Seeing what is ahead ----
  /** Slows down for something `gap` metres ahead moving at vl. */
  private see(v: Vehicle, gap: number, vl: number, s0 = GAP): void {
    const g = Math.max(0.05, gap), want = s0 + Math.max(0, v.v * HEADWAY + (v.v * (v.v - vl)) / (2 * Math.sqrt(v.acc * SOFT)));
    this.acc = Math.min(this.acc, v.acc * (1 - (want / g) ** 2));
    const hard = gap - Math.min(0.5, s0);
    this.top = Math.min(this.top, safe(hard, vl, HARD), Math.max(0, hard) / STEP);
  }
  /** Keeps the way clear for vehicles that go first inside a junction. */
  private hold(v: Vehicle, claim: Claim): void {
    const me = v.odo - claim.odo;
    for (const c of claim.turn.at.claims) {
      if (c === claim) return;
      if (c.turn === claim.turn) continue;
      const zs = claim.turn.zones.get(c.turn);
      if (!zs) continue;
      const front = c.v.odo - c.odo, rear = front - c.v.len;
      for (const z of zs) {
        if (rear >= z.b1 || me > z.a1) continue;
        if (z.sameStart) { if (rear - me > -c.v.len) this.see(v, rear - me, c.v.v); continue; }
        if (z.follow) {
          const at = rear - z.off;
          if (at > z.a0) { this.see(v, at - me, c.v.v); continue; }
        }
        if (me > z.a0) continue;
        const g = z.a0 - me - 0.1;
        this.top = Math.min(this.top, safe(g, 0, 3.2), Math.max(0, g) / STEP);
      }
    }
  }

  // ---- Junctions ----
  /** Asks to enter. Granted only when every conflicting path is, or will be, clear and there is room beyond. */
  private ask(v: Vehicle, t: Turn, dist: number): boolean {
    const c = t.at, stop = dist - (t.from.length - t.from.stop), lane = t.to;
    v.blocked = false;
    // Still half in the next lane, it could be held up there by someone waiting for it to go.
    if (v.shadow) return false;
    const light = lightFor(c, t.from.link.seg);
    if (light === 'red') return false;
    if (light === 'yellow' && !(stop < (v.v * v.v) / 6.4 || (t.rank < 3 && v.wait > 2 && stop < 5))) return false;
    // Room to leave the junction.
    let free = lane.length, used = 0;
    const last = lane.vehs[lane.vehs.length - 1];
    if (last) free = last.s - last.len + (last.v > 2 ? Math.min(5, last.v * 0.6) : 0);
    for (const g of lane.ghosts) free = Math.min(free, g.s - g.len);
    for (const o of lane.coming) used += o.len + GAP + 0.4;
    if (used + (used ? v.len + GAP + 0.4 : Math.min(v.len + GAP + 0.4, lane.length - 0.6)) > free) { v.blocked = true; return false; }

    const vm = Math.min(t.speed + 1, v.top, t.from.link.speed), list = c.claims;
    let lo = 0;
    const first: number[] = [];
    for (let i = 0; i < list.length; i++) {
      const o = list[i]!;
      if (o.turn.from === t.from) { lo = i + 1; continue; }
      const zs = t.zones.get(o.turn);
      if (!zs) continue;
      const pos = o.v.odo - o.odo, ov = Math.min(o.turn.speed + 1, o.v.top, o.turn.from.link.speed);
      let after = true, before = true;
      for (const z of zs) {
        if (pos - o.v.len >= z.b1) continue;
        const clear = eta((z.follow ? Math.min(z.b1, z.b0 + 2) : z.b1) + o.v.len - pos, o.v.v, o.v.acc, ov);
        if (eta(dist + z.a0, v.v, v.acc, vm) + 0.4 < clear) after = false;
        const mine = eta(dist + (z.follow ? Math.min(z.a1, z.a0 + 3) : z.a1) + v.len, v.v, v.acc, vm);
        if (z.b0 - pos < (o.v.v * o.v.v) / 5 + 3 || mine + 0.9 > eta(z.b0 - pos, o.v.v, o.v.acc, ov)) before = false;
      }
      if (after) continue;
      if (!before) return false;
      first.push(i);
    }
    let at = list.length;
    if (first.length) {
      at = first[0]!;
      if (at < lo) return false;
      // Going ahead of one means going ahead of everyone ranked behind it too.
      for (let i = at; i < list.length; i++) if (!first.includes(i) && t.zones.has(list[i]!.turn)) return false;
    }
    // Give way to those with priority who are nearly here.
    if (v.wait < 45) {
      for (const [o, zs] of t.zones) {
        if (o.rank <= t.rank || lightFor(c, o.from.link.seg) === 'red') continue;
        const w = o.from.vehs.find((q) => !q.claims.some((k) => k.turn.from === o.from));
        if (!w || w.path[1] !== o || w.blocked || w.wait > 1.5) continue;
        const wd = o.from.length - w.s, ov = Math.min(o.speed + 1, w.top, o.from.link.speed), ease = v.wait > 15 ? 0 : 0.8;
        for (const z of zs) if (eta(dist + z.a1 + v.len, v.v, v.acc, vm) + ease > eta(wd + z.b0, w.v, w.acc, ov)) return false;
      }
    }
    // Nor ahead of someone on the way to the same road who has already been let into the junction beyond it.
    for (let i = at; i < list.length; i++) { const o = list[i]!; if (o.turn.to === lane && o.v.claims.some((k) => k.turn.from === lane)) return false; }
    const claim: Claim = { v, turn: t, odo: v.odo + dist };
    list.splice(at, 0, claim);
    v.claims.push(claim);
    lane.coming.push(v);
    v.wait = 0;
    return true;
  }

  // ---- Changing lanes ----
  private lanes(v: Vehicle, lane: Lane, gap: number, lead: Vehicle | undefined): void {
    const all = lane.link.lanes, left = lane.stop - v.s, need = Math.max(11, v.v * 2.4);
    if (v.s < v.len + 1 || left < need + 3 || sliding(v)) return;
    const gate = gateIn(lane);
    // Nobody changes lanes between the booths.
    if (gate !== null && v.s + need + 6 > gate && v.s - v.len - 8 < gate) return;
    const next = v.route[1], final = v.route.length === 1;
    const suits = (l: Lane) => (final ? l.index === 0 : !next || l.turns.some((t) => t.to.link === next));
    let to = -1;
    const here = suits(lane), near = left < 260 + v.v * 6;
    if (!here && near) { for (const l of all) if (suits(l) && (to < 0 || Math.abs(l.index - lane.index) < Math.abs(to - lane.index))) to = l.index; } else {
      const want = Math.min(v.top, lane.link.speed);
      if (lane.index > 0 && v.top < 16) to = lane.index - 1;
      else if (lead && gap < 15 + v.v * 2.5 && Math.min(lead.v, lead.top) < want * 0.8) to = lane.index < all.length - 1 ? lane.index + 1 : lane.index - 1;
      if (to < 0 || !all[to] || (!suits(all[to]!) && left < 500)) return;
    }
    if (to < 0) return;
    const target = all[to > lane.index ? lane.index + 1 : lane.index - 1]!, s = (v.s * target.length) / lane.length;
    if (target.ghosts.length || (target.coming.length && s < v.len + 40)) return;
    let i = target.vehs.findIndex((o) => o.s < s);
    if (i < 0) i = target.vehs.length;
    const f = target.vehs[i - 1], b = target.vehs[i], ok = !cutsIn(target, s), fg = f ? f.s - f.len - s : 999, bg = b ? s - v.len - b.s : 999;
    if (!ok) return;
    if (f && (fg < 1.2 + v.v * 0.35 + Math.max(0, (v.v * (v.v - f.v)) / 4) || (here && fg < gap * 1.4 + 8))) return;
    if (b && bg < 1.2 + b.v * 0.35 + Math.max(0, (b.v * (b.v - v.v)) / (here ? 3 : 5))) return;
    drop(lane.vehs, v);
    target.vehs.splice(i, 0, v);
    lane.ghosts.push(v);
    v.shadow = lane;
    v.s = s;
    v.path = [target];
    const a = lane.p, k = Math.round((s / target.length) * target.n) * 5, q = Math.min(lane.n, Math.round((s / target.length) * lane.n)) * 5;
    v.slideFrom = (a[q]! - target.p[k]!) * -target.p[k + 4]! + (a[q + 2]! - target.p[k + 2]!) * target.p[k + 3]!;
    v.slideLen = need; v.slid = 0;
  }

  // ---- One vehicle, one step ----
  private drive(v: Vehicle, i: number): void {
    v.tick = this.ticks;
    v.odo0 = v.odo;
    const here = v.path[0]!, look = (v.v * v.v) / (2 * SOFT) + v.v * 1.5 + 32;
    this.extend(v, look);
    const link = here.kind === 'lane' ? here.link : here.to.link;
    let v0 = Math.min(v.top, link.speed * (0.94 + v.look * 0.14), capAt(here, v.s));
    this.acc = 99; this.top = 99;

    let lead: Vehicle | undefined = here.vehs[i - 1], gap = lead ? lead.s - lead.len - v.s : 999;
    if (lead) this.see(v, gap, lead.v);
    if (here.kind === 'lane') for (const g of here.ghosts) { const at = g.path[0] === here ? g.s : (g.s * here.length) / g.path[0]!.length; if (at > v.s && g !== v) this.see(v, at - g.len - v.s, g.v); }
    if (v.shadow) {
      const s = (v.s * v.shadow.length) / here.length;
      let near: Vehicle | undefined;
      for (const o of v.shadow.vehs) if (o.s > s) near = o; else break;
      if (near) this.see(v, near.s - near.len - s, near.v);
    }
    for (const c of v.claims) if (v.odo - c.odo <= c.turn.length && c.odo - v.odo < 70) this.hold(v, c);

    const ends = v.route.length === 1 ? this.places.byBuilding.get(v.to)?.s ?? 0 : Infinity, mine = here.kind === 'lane' ? gateIn(here) : null;
    if (mine !== null && v.s < mine && ends > mine) {
      v0 = Math.min(v0, this.gate(v, mine - v.s, link));
      if (mine - v.s < 2.5 && v.v < 0.6 && v.paid !== Infinity) { v.paid += STEP; if (v.paid >= PAYING) this.pay(v, link); }
    }
    let dist = here.length - v.s, open = !lead, second = false;
    // A follower may ask as well once everyone in front has been let through.
    const mayAsk = (t: Turn) => open || (lead !== undefined && lead.path[0] === t.from && lead.claims.some((c) => c.turn.from === t.from));
    for (let k = 1; k < v.path.length && dist < look; k++) {
      const e = v.path[k]!;
      if (e.kind === 'turn') {
        if (!e.free && !v.claims.some((c) => c.turn === e)) {
          // The tail of a long vehicle turning off can still be in this lane.
          for (const c of e.at.claims) if (c.turn.from === e.from) { const rear = c.v.odo - c.odo - c.v.len; if (rear < 0) this.see(v, dist + rear, c.v.v); }
          const stop = dist - (e.from.length - e.from.stop);
          const again = v.v > 0.5 || (this.ticks + v.id) % 3 === 0;
          if (!(again && !second && mayAsk(e) && stop < (v.v * v.v) / (2 * SOFT) + v.v + 9 && this.ask(v, e, dist))) { if (open) this.see(v, stop, 0, 0.3); if (open && stop < 3) v.wait += STEP; break; }
        }
        v0 = Math.min(v0, Math.sqrt(capAt(e, 0) ** 2 + 2 * 1.6 * dist));
      }
      if (open) {
        const l = e.vehs[e.vehs.length - 1];
        if (l) { lead = l; gap = dist + l.s - l.len; open = false; this.see(v, gap, l.v); }
        if (e.kind === 'lane') for (const g of e.ghosts) this.see(v, dist + g.s - g.len, g.v);
      }
      // Someone else turns into this road first, so the junction after it is theirs to ask for first.
      if (e.kind === 'lane' && e.coming.length > 1) { const t = v.path[k - 1] as Turn; for (const c of t.at.claims) { if (c.v === v && c.turn === t) break; if (c.turn.to === e) { second = true; break; } } }
      if (e.kind === 'lane') { const g = gateIn(e); if (g !== null && (v.route.length > 2 || v.route[v.route.length - 1] !== e.link || (this.places.byBuilding.get(v.to)?.s ?? 0) > g)) { const was = v.paid; v.paid = 0; v0 = Math.min(v0, this.gate(v, dist + g, e.link)); v.paid = was; } }
      dist += e.length;
    }
    if (v.route.length > 1 && here.kind === 'lane' && v.path.length === 1) {
      // This lane does not go the right way. Stop at the line at worst.
      this.see(v, here.stop - v.s, 0, 0.3);
      if (here.stop - v.s < Math.max(13, v.v * 2.6) && here.turns.length) this.settleFor(v, here);
    } else if (here.kind === 'lane' && !here.turns.length && v.route.length > 1) this.see(v, here.stop - v.s, 0, 0.3);

    const dest = this.places.byBuilding.get(v.to);
    if (v.route.length === 1 && here.kind === 'lane' && dest) v0 = Math.min(v0, Math.sqrt(OFF * OFF + 2 * 1.8 * Math.max(0, dest.s - v.s)));

    const free = v.v <= v0 ? v.acc * (1 - (v.v / Math.max(0.1, v0)) ** 4) : Math.max(-2.6, (v0 - v.v) * 1.5);
    const a = Math.max(-HARD, Math.min(free, this.acc));
    const v1 = Math.max(0, Math.min(v.v + a * STEP, this.top));
    v.a = v.a * 0.7 + ((v1 - v.v) / STEP) * 0.3;
    v.v = v1;
    const move = v1 * STEP;
    // Those who need not stop are charged as they pass.
    if (mine !== null && v.s < mine && v.s + move >= mine && v.paid !== Infinity) this.pay(v, link);
    v.s += move; v.odo += move;
    v.slid += move;
    if (v.shadow && v.slid - v.len * 0.8 > v.slideLen * 0.7) { drop(v.shadow.ghosts, v); v.shadow = null; }
    v.still = v1 < 0.15 ? v.still + STEP : 0;

    while (v.s >= v.path[0]!.length) {
      const e = v.path[0]!, n = v.path[1];
      if (!n) { v.s = e.length; break; }
      drop(e.vehs, v);
      v.s -= e.length;
      v.trail.push(e);
      if (v.trail.length > 5) v.trail.shift();
      v.path.shift();
      n.vehs.push(v);
      if (n.kind === 'turn') v.route.shift();
      else { v.paid = 0; drop(n.coming, v); if (v.route.length > 2 && this.rand() < 0.3) this.redirect(v, false); }
    }
    const c = v.claims[0];
    if (c && v.odo - c.odo - v.len > c.turn.length) { v.claims.shift(); drop(c.turn.at.claims, c); }

    const now = v.path[0]!;
    if (now.kind === 'lane') {
      if (v.route.length === 1 && dest && v.s >= dest.s && now.link === dest.link) { this.arrive(v, now); return; }
      if (now.link.lanes.length > 1 && (this.ticks + v.id) % 6 === 0 && !v.claims.some((k) => k.turn.from === now)) this.lanes(v, now, gap, lead);
    }
    if (v.still > (v.blocked ? 100 : 420)) this.fail(v, 'jam');
    else if (v.blocked && v.still > 15 && this.time - v.tried > 12) { v.tried = this.time; if (now.kind === 'lane' && !v.claims.some((k) => k.turn.from === now)) this.redirect(v, false, 1.4); }
  }
  /** Missed the right lane: take the best way this lane does allow. */
  private settleFor(v: Vehicle, lane: Lane): void {
    const dest = this.places.byBuilding.get(v.to);
    const r = dest && this.route(lane.link, v.s, dest, v, new Set(lane.turns.map((t) => t.to.link)));
    if (r) v.route = r.links; else this.fail(v, 'noway');
  }
  private arrive(v: Vehicle, lane: Lane): void {
    this.arrived++; this.metres += v.odo; this.seconds += this.time - v.born;
    this.unhook(v);
    this.forget(v);
    v.claims = [];
    if (lane.index === 0 && !sliding(v)) { v.exit = 0.01; this.leaving.push({ v }); }
  }

  // ---- Trips ----
  private kindFor(p: Place): VehicleKind {
    let u = this.rand() * 100;
    const at = p.building.kind;
    if (at === 'house' && this.rand() < 0.03) return 'tractor';
    if (at === 'barn' && u < 70) return 'tractor';
    if (at === 'shed' && u < 50) return u < 32 ? 'truck' : 'van';
    if (at === 'shop' && u > 88) return 'van';
    for (const k of KINDS) { u -= VEHICLES[k].share; if (u < 0) return k; }
    return 'car';
  }
  private make(kind: VehicleKind, from: number, to: number): Vehicle {
    const k = VEHICLES[kind], look = this.rand();
    return { id: this.nextId++, kind, len: k.len, wid: k.wid, top: k.top * (0.92 + look * 0.16), acc: k.acc, look, s: 0, v: 0, a: 0, odo: 0, odo0: 0, path: [], trail: [], route: [], claims: [], slid: 99, slideLen: 0, slideFrom: 0, shadow: null, exit: 0, from, to, born: this.time, still: 0, wait: 0, blocked: false, tick: this.ticks, gone: false, tried: 0, paid: 0 };
  }
  /** Mostly between homes and other places, and rather near than far. */
  private destination(from: { x: number; z: number }, home?: boolean): Place | undefined {
    for (let i = 0; i < 10; i++) {
      const p = this.places.pick(this.rand());
      if (!p) return undefined;
      if (p.home === home && this.rand() < 0.6) continue;
      const d = Math.hypot(p.building.x - from.x, p.building.z - from.z);
      if (d > 220 && this.rand() < Math.exp(-d / 2600)) return p;
    }
    return undefined;
  }
  /** Starts one trip if there is a gap to pull out into. */
  spawn(): boolean {
    const from = this.places.pick(this.rand()), to = from && this.destination(from.building, from.home);
    if (!from || !to) return false;
    const lane = from.link.lanes[0]!, v = this.make(this.kindFor(from), from.building.id, to.building.id), s = from.s;
    if (s - v.len < 1 || (lane.coming.length && s < 60) || lane.ghosts.length) return false;
    const b = lane.vehs.find((o) => o.s < s), f = [...lane.vehs].reverse().find((o) => o.s >= s);
    if ((b && s - v.len - b.s < 3 + (b.v * b.v) / 4 + b.v * 0.5) || (f && f.s - f.len - s < 4)) return false;
    const r = this.route(from.link, s, to, v);
    if (!r) return false;
    if (!this.insert(v, lane, s, 1)) return false;
    v.route = r.links;
    v.v = 1.5;
    v.slideLen = 9; v.slid = 0; v.slideFrom = -4.5;
    this.vehicles.push(v);
    return true;
  }
  /** Fills the roads as if the city had been running for a while. */
  prime(n: number): void {
    const links = [...this.graph.links.values()].filter((l) => l.length > 45);
    if (!links.length || !this.places.list.length) return;
    for (let i = 0, made = 0; made < n && i < n * 5; i++) {
      const link = links[Math.floor(this.rand() * links.length)]!, lane = link.lanes[Math.floor(this.rand() * link.lanes.length)]!;
      const from = this.places.pick(this.rand())!, v = this.make(this.kindFor(from), from.building.id, 0), s = v.len + 2 + this.rand() * (lane.stop - v.len - 12);
      if (s > lane.stop - 10 || s < v.len + 1) continue;
      const to = this.destination({ x: lane.p[0]!, z: lane.p[2]! }), r = to && this.route(link, s, to, v);
      if (!to || !r || !this.insert(v, lane, s, 9)) continue;
      v.to = to.building.id;
      v.route = r.links;
      v.v = Math.min(link.speed, v.top, capAt(lane, s)) * 0.5;
      this.vehicles.push(v);
      made++;
    }
  }

  private lights(): void {
    for (const c of this.graph.crosses.values()) {
      if (c.phases.length < 1) continue;
      c.clock += STEP;
      const g = c.green[c.phase]!;
      if (c.light === 'green' && c.clock >= g) { c.light = 'yellow'; c.clock = 0; } else if (c.light === 'yellow' && c.clock >= 3) { c.light = 'red'; c.clock = 0; } else if (c.light === 'red' && c.clock >= 2) { c.light = 'green'; c.clock = 0; c.phase = (c.phase + 1) % c.phases.length; }
    }
  }

  /** One tenth of a second. */
  step(): void {
    this.ticks++;
    this.time += STEP;
    this.lights();
    this.owed = Math.min(8, this.owed + (this.rate / 60) * this.bustle * STEP);
    if (this.owed >= 1) { this.owed--; for (let i = 0; i < 4 && this.vehicles.length < MAX_VEHICLES && !this.spawn(); i++); }
    const run = (l: Vehicle[]) => { for (let i = 0; i < l.length;) { const v = l[i]!; if (v.tick !== this.ticks) this.drive(v, i); if (l[i] === v) i++; } };
    for (const c of this.graph.crosses.values()) for (const t of c.turns) if (t.vehs.length) run(t.vehs);
    for (const l of this.graph.links.values()) for (const k of l.lanes) if (k.vehs.length) run(k.vehs);
    if (this.ticks % 10 === 0) {
      for (const l of this.graph.links.values()) { l.count = 0; l.sum = 0; }
      for (const v of this.vehicles) { const e = v.path[0]!, l = e.kind === 'lane' ? e.link : e.to.link; l.count++; l.sum += v.v / Math.min(l.speed, v.top); }
      for (const l of this.graph.links.values()) { const now = l.count ? Math.min(1, l.sum / l.count) : 1; l.ease += (now - l.ease) * (l.count ? 0.04 : 0.08); }
    }
    // Turning off through a gateway, already out of everybody's way.
    let done = false;
    for (const { v } of this.leaving) { const d = OFF * 0.85 * STEP; v.odo0 = v.odo; v.odo += d; v.s += d; v.exit += d; v.a = 0; v.v = OFF * 0.85; if (v.exit > 8) done = true; }
    if (done) this.leaving = this.leaving.filter((l) => l.v.exit <= 8);
  }

  // ---- For drawing ----
  /** The point `back` metres behind the front, on the path actually driven. */
  point(v: Vehicle, back: number, out: Pose = { x: 0, y: 0, z: 0 }, lat = 0): Pose {
    let e = v.path[0]!, s = v.s - back, i = v.trail.length;
    while (s < 0 && i > 0) { e = v.trail[--i]!; s += e.length; }
    const u = Math.min(e.n, s / (e.step || 1)), k = Math.max(0, Math.min(e.n - 1, Math.floor(u))), f = u - k, a = k * 5, p = e.p;
    const tx = p[a + 3]!, tz = p[a + 4]!;
    out.x = p[a]! + (p[a + 5]! - p[a]!) * f - tz * lat;
    out.y = p[a + 1]! + (p[a + 6]! - p[a + 1]!) * f;
    out.z = p[a + 2]! + (p[a + 7]! - p[a + 2]!) * f + tx * lat;
    return out;
  }
  /** Middle and heading of the body, steered by its axles like a real one. `ago` slides back towards the last step. */
  pose(v: Vehicle, out: Pose3, ago = 0): Pose3 {
    const back = (v.odo - v.odo0) * ago, f = this.point(v, back + v.len * 0.18, F, latAt(v, back + v.len * 0.18)), b = this.point(v, back + v.len * 0.8, B, latAt(v, back + v.len * 0.8));
    const dx = f.x - b.x, dz = f.z - b.z, l = Math.hypot(dx, dz) || 1, k = v.len * 0.32;
    out.ux = dx / l; out.uz = dz / l; out.climb = (f.y - b.y) / l;
    out.x = f.x - out.ux * k; out.z = f.z - out.uz * k; out.y = f.y - out.climb * k;
    return out;
  }
  waiting(): number { let n = 0; for (const v of this.vehicles) if (v.still > 4) n++; return n; }
  crossAt(node: number): Cross | undefined { return this.graph.crosses.get(node); }
}
