import { inTheWay } from './sim/backlanes';
import { STARTER_LANES } from './sim/starterLanes';
import { demolish, emptyNetwork, pathAt, pathOf, restyle, setControl, type Network } from './sim/network';
import { commit, mergeable, planRoute, type Draft, type Plan } from './sim/plan';
import { kindAt, structures, troughs, type Interval, type Span } from './sim/profile';
import { shapesOf, type Shape } from './sim/meet';
import { reserveNetwork, Space } from './sim/space';
import { Terrain } from './sim/terrain';
import { displaced, standingSpace, starterNetwork, townBuildings, VILLAGES, type Building } from './sim/town';
import { LEVELS, Traffic, type Takings } from './sim/traffic';
import { weightOf } from './sim/demand';
import { FIRST_ID, Growth, type Change, type GrowthSave } from './sim/growth';
import { changedLand, starterZones, type Zones, zoneAt } from './sim/zones';
import { History } from './sim/history';
import type { Control } from './sim/junction';
import { halfWidth, type BridgeStyle } from './sim/roadTypes';
import { TOLL_ROOM } from './sim/lanes';

import { CONTROL_PRICE, Money, REFUND, refundOf, roadValue, TOLL_PRICE, type Facts, type Goal, type MoneySave } from './sim/money';
import { valueOf } from './sim/meet';

export interface Box { x0: number; z0: number; x1: number; z1: number }
/** What the player has decided, and so what undo goes back over. */
interface City { readonly net: Network; readonly zones: Zones; /** Rupees spent on building so far, less refunds. */ readonly spent: number }
/** What kind of change listeners are told about. */
export type What = 'net' | 'zones' | 'buildings';

/** The current city: one source of truth, with everything else worked out from the network. */
export class Game {
  terrain: Terrain;
  buildings: Building[];
  private readonly history: History<City>;
  structures!: ReadonlyMap<number, Interval[]>;
  /** Walled cuttings, for underpasses and tunnel entrances. */
  troughs!: ReadonlyMap<number, Span[]>;
  space!: Space;
  gone = new Set<number>();
  /** Buildings changed to share their land with a road. */
  shapes: ReadonlyMap<number, Shape> = new Map();
  /** Space taken by buildings that are standing, for pillars, lamps and trees to keep clear of. */
  standing = new Space();
  private byId = new Map<number, Building>();
  readonly traffic: Traffic;
  readonly growth: Growth;
  readonly money: Money;
  /** Told when goals are reached. */
  onGoals: (won: Goal[]) => void = () => {};
  private readonly listeners: ((dirty: Box[], what: What) => void)[] = [];

  constructor(public seed: number, net?: Network, zones?: Zones | null, grown?: GrowthSave | null, takings?: Takings, mode: 'sandbox' | 'challenge' = 'sandbox', books?: MoneySave) {
    this.terrain = new Terrain(seed);
    const starter = starterNetwork(this.terrain);
    const first = townBuildings(this.terrain, starter), razed = new Set(grown?.razed);
    this.buildings = [...first.filter((b) => !razed.has(b.id)), ...(grown?.built ?? []).map((b) => ({ ...b }))];
    this.byId = new Map(this.buildings.map((b) => [b.id, b]));
    this.history = new History({ net: net ?? starter, zones: zones ?? starterZones(this.terrain), spent: books?.spent ?? 0 });
    this.money = new Money(mode === 'challenge', books);
    this.derive();
    this.traffic = new Traffic(this.net, this.buildings, this.gone, seed);
    this.traffic.base = weightOf(first) * 0.53; this.traffic.first = new Set(first.map((b) => b.id));
    this.traffic.prime(130);
    this.traffic.openTakings(takings);
    this.growth = new Growth(this, seed, grown ?? undefined);
  }
  get net(): Network { return this.history.value.net; }
  get zones(): Zones { return this.history.value.zones; }
  get canUndo(): boolean { return this.history.canUndo; }
  get canRedo(): boolean { return this.history.canRedo; }
  onChange(f: (dirty: Box[], what: What) => void): void { this.listeners.push(f); }

  private derive(): void {
    this.structures = structures(this.net, this.terrain);
    this.troughs = troughs(this.net, this.structures, this.terrain);
    this.space = reserveNetwork(this.net, this.structures, this.terrain);
    ({ gone: this.gone, shapes: this.shapes } = this.settle(this.net, this.space));
    this.standing = this.stood();
  }
  private stood(): Space { return standingSpace(this.buildings.filter((b) => !this.gone.has(b.id)), this.shapes, this.terrain); }
  /** Which buildings give way to roads, and which are shaped round them. */
  private settle(net: Network, space: Space): { gone: Set<number>; shapes: Map<number, Shape> } {
    const shapes = shapesOf(net.segs.values(), (s) => pathOf(s).pts, this.byId, this.terrain);
    const spared = (road: number, id: number) => { const sh = shapes.get(id); return !!sh && !!net.segs.get(road)?.keep?.some((k) => k.id === id && (k.how === 'through' ? sh.open : sh.rest)); };
    const gone = displaced(this.buildings, space, shapes.size ? spared : undefined);
    for (const id of gone) shapes.delete(id);
    return { gone, shapes };
  }
  private tell(dirty: Box[], what: What): void { for (const f of this.listeners) f(dirty, what); }
  private changed(city: City): void {
    if (city.zones !== this.zones) { if (city.net === this.net) this.growth.survey(); this.tell(changedLand(city.zones, this.zones), 'zones'); }
    if (city.net === this.net) return;
    const before = city.net;
    this.derive();
    this.traffic.setNetwork(this.net, this.gone);
    this.growth.survey(); this.growth.access.recount();
    const dirty: Box[] = [];
    for (const [from, other] of [[before, this.net], [this.net, before]] as const) {
      for (const [id, s] of from.segs) {
        if (other.segs.get(id) === s) continue;
        const p = pathOf(s);
        dirty.push({ x0: p.minX - 50, z0: p.minZ - 50, x1: p.maxX + 50, z1: p.maxZ + 50 });
      }
      for (const [id, n] of from.nodes) if (other.nodes.get(id)?.ctl !== n.ctl) dirty.push({ x0: n.x - 60, z0: n.z - 60, x1: n.x + 60, z1: n.z + 60 });
    }
    this.tell(dirty, 'net');
  }
  /** Makes a change as one undo step. False, changing nothing, when the city cannot pay for it. */
  private apply(next: Partial<Omit<City, 'spent'>>, cost = 0): boolean {
    if (!this.can(cost)) return false;
    const before = this.history.value, now = { ...before, ...next, spent: before.spent + (this.money.on ? cost : 0) };
    if (now.net === before.net && now.zones === before.zones) return true;
    this.history.push(now);
    if (now.net !== before.net) this.growth.lanes.forget(before.net, now.net);
    this.changed(before);
    return true;
  }
  /** Takes on newly painted zones, as one undo step. */
  setZones(zones: Zones): void { this.apply({ zones }); }

  /** City time as growth counts it, in seconds. */
  get now(): number { return this.growth.tick + this.part / 10; }
  private part = 0;
  /** One tenth of a second of city time. */
  step(): void {
    this.traffic.step();
    if (++this.part < 10) return;
    this.part = 0;
    const c = this.growth.step();
    if (c) this.grew(c);
    const lane = this.mayOpen() ? this.growth.lane() : null;
    if (lane) { const before = this.history.value; this.history.amend({ ...before, net: lane }); this.changed(before); }
    const won = this.money.step(this.facts());
    if (won.length) this.onGoals(won);
  }
  /** Whether the town may open a lane just now. Not while the player is drawing. */
  mayOpen: () => boolean = () => true;
  /** Opens the starting town's back lanes, so that a new city does not begin with half its buildings cut off. */
  openTown(): this { const b = this.history.value, net = this.growth.lanes.lay(b.net, STARTER_LANES); this.history.amend({ ...b, net }); this.changed(b); return this; }
  // ---- Money ----
  get balance(): number { return this.money.earned - this.history.value.spent; }
  /** Whether the city can pay. In sandbox it always can. */
  can(cost: number): boolean { return !this.money.on || cost <= 0 || cost <= this.balance; }
  get books(): MoneySave | null { return this.money.on || this.money.month > 1 ? this.money.save(this.history.value.spent) : null; }
  private worth: { net: Network; value: number } | null = null;
  private facts(): Facts {
    if (this.worth?.net !== this.net) { let value = 0; for (const s of this.net.segs.values()) if (!s.auto || s.type !== 'lane') value += roadValue(s.type, this.structures.get(s.id)!); this.worth = { net: this.net, value }; }
    const t = this.traffic, { people, jobs } = this.growth.access.total, villages = VILLAGES.map(() => 0);
    let towers = 0;
    for (const b of this.buildings) {
      if (b.id < FIRST_ID || b.until !== undefined) continue;
      if (b.kind === 'tower') towers++;
      VILLAGES.forEach((v, i) => { if (Math.hypot(b.x - v.x, b.z - v.z) < v.r * 1.3 && zoneAt(this.zones, b.x, b.z)) villages[i]!++; });
    }
    return { people, jobs, arrived: t.arrived, metres: t.metres, seconds: t.seconds, tolls: t.takings, roads: this.worth.value, villages, towers, full: t.rate >= LEVELS.rush };
  }
  refund(ids: readonly number[]): number { return ids.reduce((n, id) => { const s = this.net.segs.get(id); return n + (s ? refundOf(s, this.structures.get(id)!) : 0); }, 0); }
  /** What a planned road really costs, once the one it replaces is paid back. */
  priceOf(plan: Plan, replace?: number): number { return plan.cost - (replace === undefined ? 0 : this.refund([replace])); }
  /** Price of changing roads to another type, with the buildings that have to go. Negative when it pays back. */
  private priceOfChange(net: Network): number {
    const iv = structures(net, this.terrain), { gone } = this.settle(net, reserveNetwork(net, iv, this.terrain));
    let cost = 0;
    for (const [id, s] of net.segs) { const old = this.net.segs.get(id); if (!old || old.type === s.type) continue; const d = roadValue(s.type, iv.get(id)!) - roadValue(old.type, this.structures.get(id)!); cost += d > 0 ? d : s.own ? d * REFUND : 0; }
    for (const id of gone) if (!this.gone.has(id)) cost += valueOf(this.byId.get(id)!) * 1.2;
    return cost;
  }
  private grew(c: Change): void {
    for (const b of c.removed) { this.byId.delete(b.id); this.gone.delete(b.id); }
    for (const b of c.added) this.byId.set(b.id, b);
    this.stand = null;
    if (c.added.length || c.removed.length) this.standing = this.stood();
    // Trips start once a building is finished, and stop when it is cleared.
    if (c.finished.length || c.removed.some((b) => b.until === undefined)) { this.traffic.setBuildings(this.buildings, this.gone); this.growth.access.recount(false); }
    this.tell([...c.added, ...c.removed].map((b) => { const r = Math.hypot(b.w, b.d) / 2 + 2; return { x0: b.x - r, z0: b.z - r, x1: b.x + r, z1: b.z + r }; }), 'buildings');
  }
  building(id: number): Building | undefined { return this.byId.get(id); }

  /** `replace` is a road being reshaped: it is taken out first, in the same undo step. */
  without(replace?: number): Network { return replace === undefined ? this.net : demolish(this.net, [replace]); }
  plan(d: Draft, replace?: number): Plan {
    const base = this.baseFor(replace), p = this.planOn(base, d);
    if (p.ok) return p;
    // The town's own little lanes never stand in the player's way.
    const ids = inTheWay(base, p.path, halfWidth(d.type), (s) => [p.from, p.to].some((t) => t && ('node' in t ? s.a === t.node || s.b === t.node : t.seg === s.id)));
    if (!ids.length) return p;
    const q = this.planOn(this.sparing(base, ids), d);
    if (!q.ok || !!q.from !== !!p.from || !!q.to !== !!p.to) return p;
    return { ...q, yields: ids, issues: [...q.issues, { level: 'warn', code: 'yields', text: ids.length > 1 ? 'Small back lanes here make way.' : 'A small back lane here makes way.' }] };
  }
  private spared: { base: Network; key: string; net: Network } | null = null;
  /** Roads without some back lanes. Kept, as the same ones are asked for while a road is being drawn. */
  private sparing(base: Network, ids: readonly number[]): Network {
    const key = ids.join();
    if (this.spared?.base !== base || this.spared.key !== key) this.spared = { base, key, net: demolish(base, ids) };
    return this.spared.net;
  }
  private planOn(base: Network, d: Draft): Plan {
    if (this.stand?.net !== base) {
      const gone = base === this.net ? this.gone : this.settle(base, reserveNetwork(base, structures(base, this.terrain), this.terrain)).gone;
      this.stand = { net: base, list: this.buildings.filter((b) => !gone.has(b.id)) };
    }
    return planRoute(base, this.terrain, d, this.stand.list);
  }
  private stand: { net: Network; list: Building[] } | null = null;
  private base: { net: Network; id: number; value: Network } | null = null;
  private baseFor(replace?: number): Network {
    if (replace === undefined) return this.net;
    if (this.base?.net !== this.net || this.base.id !== replace) this.base = { net: this.net, id: replace, value: this.without(replace) };
    return this.base.value;
  }
  /** Takes on a network worked out elsewhere, as one undo step. */
  adopt(net: Network, cost = 0): boolean { return this.apply({ net }, cost); }
  /** Takes on roads of another type. */
  retype(net: Network): boolean { return this.apply({ net }, this.money.on ? this.priceOfChange(net) : 0); }
  private baseOf(plan: Plan, replace?: number): Network { const base = this.baseFor(replace); return plan.yields ? this.sparing(base, plan.yields) : base; }
  /** `merge` joins the road's ends as merging lanes, without a crossing, wherever that can be done. */
  build(plan: Plan, replace?: number, merge = false): boolean {
    const base = this.baseOf(plan, replace);
    let net = commit(base, plan, 'own');
    if (merge) for (const id of mergeable(base, plan, net)) net = setControl(net, id, { kind: 'merge' });
    // A road that is moved keeps its toll, on its longest piece.
    const toll = replace === undefined ? undefined : this.net.segs.get(replace)?.toll;
    if (toll) {
      const mine = [...net.segs.values()].filter((s) => !base.segs.has(s.id) && s.type === plan.draft.type).sort((a, b) => pathOf(b).length - pathOf(a).length)[0];
      if (mine && pathOf(mine).length >= TOLL_ROOM) net = restyle(net, mine.id, { toll: { ...toll, at: 0.5 } });
    }
    return this.apply({ net }, this.priceOf(plan, replace));
  }
  /** Whether a planned road could merge at either end. */
  canMerge(plan: Plan, replace?: number): boolean { const base = this.baseOf(plan, replace); return plan.ok && !!(plan.from || plan.to) && mergeable(base, plan, commit(base, plan)).length > 0; }
  demolish(ids: number[]): void {
    for (const id of ids) { const s = this.net.segs.get(id); if (s?.auto) { const p = pathOf(s), m = pathAt(p, p.length / 2); this.growth.lanes.barred.push([Math.round(m.x), Math.round(m.z)]); } }
    this.apply({ net: demolish(this.net, ids) }, -this.refund(ids)); }
  setBridge(id: number, bridge: BridgeStyle): void { this.apply({ net: restyle(this.net, id, { bridge }) }); }
  /** Puts a toll on a road, changes it, or takes it off with null. False when the road has no open stretch long enough for a gate. */
  setToll(id: number, toll: { fee: number; tag: boolean } | null): boolean | 'poor' {
    const seg = this.net.segs.get(id);
    if (!seg) return false;
    if (!toll) { const { toll: _, ...rest } = seg; if (seg.toll) this.apply({ net: { ...this.net, segs: new Map(this.net.segs).set(id, rest) } }); return true; }
    const at = seg.toll?.at ?? this.tollSpot(id);
    if (at === null) return false;
    return this.apply({ net: restyle(this.net, id, { toll: { ...toll, at } }) }, seg.toll?.tag === toll.tag ? 0 : TOLL_PRICE[toll.tag ? 'tag' : 'booth']) || 'poor';
  }
  /** The open place nearest the middle of a road, clear of tunnels, buildings and junctions. */
  private tollSpot(id: number): number | null {
    const seg = this.net.segs.get(id)!, p = pathOf(seg), l = this.traffic.graph.links.get(`${id}+`), iv = this.structures.get(id)!, w = halfWidth(seg.type) + 0.6;
    if (!l || l.length < TOLL_ROOM) return null;
    for (let d = 0; d < l.length / 2 - 26; d += 4) for (const s of [(l.s0 + l.s1) / 2 + d, (l.s0 + l.s1) / 2 - d]) {
      const q = pathAt(p, s);
      if ([-6, 0, 6].every((k) => kindAt(iv, s + k) !== 'tunnel') && !this.standing.hit(q.x, q.z, w - 0.5, q.y + 0.5, q.y + 8) && !this.space.hit(q.x, q.z, w, q.y + 2, q.y + 9, id)) return s / p.length;
    }
    return null;
  }
  setControl(node: number, ctl: Control): boolean { return this.apply({ net: setControl(this.net, node, ctl) }, (this.net.nodes.get(node)?.ctl?.kind ?? 'auto') === ctl.kind ? 0 : CONTROL_PRICE[ctl.kind] ?? 0); }
  clearRoads(): void { this.apply({ net: { ...emptyNetwork(), nextId: this.net.nextId } }, -this.refund([...this.net.segs.keys()])); }
  undo(): boolean { const b = this.history.value, ok = this.history.undo(); if (ok) this.settleLanes(b); return ok; }
  redo(): boolean { const b = this.history.value, ok = this.history.redo(); if (ok) this.settleLanes(b); return ok; }
  /** Lanes the town opened meanwhile are not part of what is undone. */
  private settleLanes(b: City): void { const v = this.history.value, net = v.net === b.net ? v.net : this.growth.lanes.again(v.net, b.net); if (net !== v.net) this.history.amend({ ...v, net }); this.changed(b); }
}
