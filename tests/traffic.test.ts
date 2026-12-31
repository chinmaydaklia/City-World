import { describe, expect, test } from 'vitest';
import { straight } from '../src/sim/curve';
import { controlOf, fitRing, junctionOf, armViews, type Control } from '../src/sim/junction';
import { capAt } from '../src/sim/lanes';
import { demolish, setControl, type NetNode, type Network, type Segment } from '../src/sim/network';
import type { RoadTypeId } from '../src/sim/roadTypes';
import type { Building } from '../src/sim/town';
import { Traffic } from '../src/sim/traffic';
import { run } from './overlap';

const NONE: ReadonlySet<number> = new Set();
/** Flat test network from points and pairs of them. */
function net(pts: [number, number][], roads: [number, number, RoadTypeId?][], ctl: Record<number, Control> = {}): Network {
  const nodes = new Map<number, NetNode>(), segs = new Map<number, Segment>();
  pts.forEach(([x, z], i) => nodes.set(i + 1, { id: i + 1, x, y: 0, z, ...(ctl[i + 1] ? { ctl: ctl[i + 1]! } : {}) }));
  roads.forEach(([a, b, type = 'street'], i) => segs.set(100 + i, { id: 100 + i, mode: 'road', type, a, b, c: straight(nodes.get(a)!, nodes.get(b)!), ys: [0, 0], bridge: 'auto' }));
  return { nodes, segs, nextId: 1000 };
}
const home = (id: number, x: number, z: number, kind: Building['kind'] = 'flats'): Building => ({ id, kind, x, z, y: 0, rot: 0, w: 10, d: 10, h: 10, seed: 0 });
/** Four 300 m streets meeting at node 1, with homes near the far end of each. */
const ARMS: [number, number][] = [[0, 0], [300, 0], [0, 300], [-300, 0], [0, -300]];
const plus = (ctl?: Control, type: RoadTypeId = 'street') => net(ARMS, [[1, 2, type], [1, 3, type], [1, 4, type], [1, 5, type]], ctl ? { 1: ctl } : {});
const homes = [home(1, 240, -14), home(2, 240, 14), home(3, 14, 240), home(4, -14, 240), home(5, -240, 14), home(6, -240, -14), home(7, -14, -240), home(8, 14, -240)];
const queued = (t: Traffic) => t.vehicles.filter((v) => v.still > 2).length;

describe('traffic', () => {
  test('a badly timed signal causes a queue, and fixing it clears the queue', () => {
    const t = new Traffic(plus({ kind: 'signals', green: [5, 70] }), homes, NONE, 3);
    t.rate = 24;
    run(t, 600);
    const bad = queued(t);
    expect(bad).toBeGreaterThan(12);
    t.setNetwork(plus({ kind: 'signals', green: [20, 20] }), NONE);
    // The player's edit keeps the same roads, as setControl does.
    run(t, 420);
    let worst = 0;
    for (let i = 0; i < 12; i++) { run(t, 10); worst = Math.max(worst, queued(t)); }
    expect(worst).toBeLessThan(bad / 2);
    expect(t.failed).toBe(0);
  });

  test.each<[string, Control]>([['give way', { kind: 'giveway' }], ['signals', { kind: 'signals' }], ['separate phases', { kind: 'signals', split: true }], ['roundabout', { kind: 'roundabout' }]])('%s keeps traffic moving without touching', (_, ctl) => {
    const t = new Traffic(plus(ctl), homes, NONE, 5);
    t.rate = 14;
    run(t, 900);
    expect(t.arrived).toBeGreaterThan(150);
    expect(t.failed).toBe(0);
    expect(queued(t)).toBeLessThan(15);
  });

  test('avenues change lanes, turn and pass each other safely', () => {
    const t = new Traffic(plus(undefined, 'avenue'), homes, NONE, 9);
    expect(t.crossAt(1)!.control).toBe('signals');
    t.rate = 40;
    let slid = 0;
    for (let i = 0; i < 600; i++) { run(t, 1); slid += t.vehicles.filter((v) => v.shadow).length; }
    expect(slid).toBeGreaterThan(20);
    expect(t.arrived).toBeGreaterThan(250);
  });

  test('keeps left', () => {
    const t = new Traffic(plus(), homes, NONE, 1), east = t.graph.links.get('100+')!.lanes[0]!;
    // Going east, left is north, which is negative z.
    expect(east.p[2]!).toBeCloseTo(-1.875, 2);
  });

  test('vehicles go by true speed and slow for bends', () => {
    const t = new Traffic(plus(), homes, NONE, 1), link = t.graph.links.get('100-')!, lane = link.lanes[0]!;
    expect(lane.length).toBeCloseTo(link.length, 1);
    for (const u of lane.turns) if (Math.abs(u.bearing) > 1) expect(u.speed).toBeLessThan(8);
    expect(capAt(lane, 100)).toBeGreaterThan(12);
  });

  test('routes avoid a slow road', () => {
    // Two ways from 1 to 4: straight through 2, or slightly longer through 3.
    const n = net([[0, 0], [400, -60], [400, 90], [800, 0], [-200, 0], [1000, 0]], [[1, 2], [2, 4], [1, 3], [3, 4], [5, 1], [4, 6]]);
    const t = new Traffic(n, [home(1, -100, 14), home(2, 900, 14), home(3, 900, -14)], NONE, 1), from = t.graph.links.get('104+')!, to = t.places.byBuilding.get(3)!;
    expect(t.route(from, 0, to)!.links.map((l) => l.seg.id)).toContain(100);
    t.graph.links.get('100+')!.ease = 0.15;
    expect(t.route(from, 0, to)!.links.map((l) => l.seg.id)).toContain(102);
  });

  test('a banned turn is not taken', () => {
    const t = new Traffic(plus({ kind: 'auto', ban: ['100>101'] }), homes, NONE, 2);
    expect(t.graph.links.get('100-')!.next.map((q) => q.link.seg.id)).not.toContain(101);
    expect(t.graph.links.get('100-')!.next).toHaveLength(2);
  });

  test('a roundabout is only built where it fits', () => {
    const n = plus({ kind: 'roundabout' });
    expect(controlOf(junctionOf(n, n.nodes.get(1)!))).toBe('roundabout');
    const small = net([[0, 0], [30, 0], [0, 30], [-30, 0]], [[1, 2], [1, 3], [1, 4]], { 1: { kind: 'roundabout' } });
    expect(fitRing(small, small.nodes.get(1)!, armViews(small, 1))).toHaveProperty('why');
    expect(controlOf(junctionOf(small, small.nodes.get(1)!))).toBe('giveway');
  });

  test('the same seed gives the same traffic', () => {
    const go = () => { const t = new Traffic(plus(), homes, NONE, 4); t.rate = 30; run(t, 200, false); return t.vehicles.map((v) => [v.id, v.odo]); };
    expect(go()).toEqual(go());
  });

  test('traffic survives roads being cut, split, restored and wiped', () => {
    const base = plus(), t = new Traffic(base, homes, NONE, 6);
    t.rate = 40;
    run(t, 120);
    t.setNetwork(demolish(base, [100]), NONE); run(t, 60);
    t.setNetwork(base, NONE); run(t, 60);
    for (const kind of ['roundabout', 'signals', 'giveway'] as const) { t.setNetwork(setControl(base, 1, { kind }), NONE); run(t, 60); }
    expect(t.vehicles.length).toBeGreaterThan(5);
    t.setNetwork(demolish(base, base.segs.keys()), NONE);
    run(t, 5);
    expect(t.vehicles).toHaveLength(0);
  });
});
