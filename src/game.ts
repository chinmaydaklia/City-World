import { demolish, emptyNetwork, pathOf, restyle, setControl, type Network } from './sim/network';
import { commit, mergeable, planRoute, type Draft, type Plan } from './sim/plan';
import { structures, troughs, type Interval, type Span } from './sim/profile';
import { shapesOf, type Shape } from './sim/meet';
import { reserveNetwork, Space } from './sim/space';
import { Terrain } from './sim/terrain';
import { displaced, standingSpace, starterNetwork, townBuildings, type Building } from './sim/town';
import { Traffic } from './sim/traffic';
import { History } from './sim/history';
import type { Control } from './sim/junction';
import type { BridgeStyle } from './sim/roadTypes';

export interface Box { x0: number; z0: number; x1: number; z1: number }

/** The current city: one source of truth, with everything else worked out from the network. */
export class Game {
  terrain: Terrain;
  buildings: Building[];
  private readonly history: History<Network>;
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
  private readonly listeners: ((dirty: Box[]) => void)[] = [];

  constructor(public seed: number, net?: Network) {
    this.terrain = new Terrain(seed);
    const starter = starterNetwork(this.terrain);
    this.buildings = townBuildings(this.terrain, starter);
    this.byId = new Map(this.buildings.map((b) => [b.id, b]));
    this.history = new History(net ?? starter);
    this.derive();
    this.traffic = new Traffic(this.net, this.buildings, this.gone, seed);
    this.traffic.prime(130);
  }
  get net(): Network { return this.history.value; }
  get canUndo(): boolean { return this.history.canUndo; }
  get canRedo(): boolean { return this.history.canRedo; }
  onChange(f: (dirty: Box[]) => void): void { this.listeners.push(f); }

  private derive(): void {
    this.structures = structures(this.net, this.terrain);
    this.troughs = troughs(this.net, this.structures, this.terrain);
    this.space = reserveNetwork(this.net, this.structures, this.terrain);
    ({ gone: this.gone, shapes: this.shapes } = this.settle(this.net, this.space));
    this.standing = standingSpace(this.buildings.filter((b) => !this.gone.has(b.id)), this.shapes, this.terrain);
  }
  /** Which buildings give way to roads, and which are shaped round them. */
  private settle(net: Network, space: Space): { gone: Set<number>; shapes: Map<number, Shape> } {
    const shapes = shapesOf(net.segs.values(), (s) => pathOf(s).pts, this.byId, this.terrain);
    const spared = (road: number, id: number) => { const sh = shapes.get(id); return !!sh && !!net.segs.get(road)?.keep?.some((k) => k.id === id && (k.how === 'through' ? sh.open : sh.rest)); };
    const gone = displaced(this.buildings, space, shapes.size ? spared : undefined);
    for (const id of gone) shapes.delete(id);
    return { gone, shapes };
  }
  private changed(before: Network): void {
    this.derive();
    this.traffic.setNetwork(this.net, this.gone);
    const dirty: Box[] = [];
    for (const [from, other] of [[before, this.net], [this.net, before]] as const) {
      for (const [id, s] of from.segs) {
        if (other.segs.get(id) === s) continue;
        const p = pathOf(s);
        dirty.push({ x0: p.minX - 50, z0: p.minZ - 50, x1: p.maxX + 50, z1: p.maxZ + 50 });
      }
      for (const [id, n] of from.nodes) if (other.nodes.get(id)?.ctl !== n.ctl) dirty.push({ x0: n.x - 60, z0: n.z - 60, x1: n.x + 60, z1: n.z + 60 });
    }
    for (const f of this.listeners) f(dirty);
  }
  private apply(next: Network): void {
    const before = this.net;
    if (next === before) return;
    this.history.push(next);
    this.changed(before);
  }

  /** `replace` is a road being reshaped: it is taken out first, in the same undo step. */
  without(replace?: number): Network { return replace === undefined ? this.net : demolish(this.net, [replace]); }
  plan(d: Draft, replace?: number): Plan { 
    const base = this.baseFor(replace);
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
  adopt(net: Network): void { this.apply(net); }
  /** `merge` joins the road's ends as merging lanes, without a crossing, wherever that can be done. */
  build(plan: Plan, replace?: number, merge = false): void {
    const base = this.baseFor(replace);
    let net = commit(base, plan);
    if (merge) for (const id of mergeable(base, plan, net)) net = setControl(net, id, { kind: 'merge' });
    this.apply(net);
  }
  /** Whether a planned road could merge at either end. */
  canMerge(plan: Plan, replace?: number): boolean { const base = this.baseFor(replace); return plan.ok && !!(plan.from || plan.to) && mergeable(base, plan, commit(base, plan)).length > 0; }
  demolish(ids: number[]): void { this.apply(demolish(this.net, ids)); }
  setBridge(id: number, bridge: BridgeStyle): void { this.apply(restyle(this.net, id, { bridge })); }
  setControl(node: number, ctl: Control): void { this.apply(setControl(this.net, node, ctl)); }
  clearRoads(): void { this.apply({ ...emptyNetwork(), nextId: this.net.nextId }); }
  undo(): boolean { const b = this.net, ok = this.history.undo(); if (ok) this.changed(b); return ok; }
  redo(): boolean { const b = this.net, ok = this.history.redo(); if (ok) this.changed(b); return ok; }
}
