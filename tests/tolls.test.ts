import { describe, expect, test } from 'vitest';
import { straight } from '../src/sim/curve';
import { Game } from '../src/game';
import { makeSave, parseSave } from '../src/save/format';
import type { NetNode, Network, Segment, Toll } from '../src/sim/network';
import { TOLL_ROOM } from '../src/sim/lanes';
import type { Building } from '../src/sim/town';
import { Traffic } from '../src/sim/traffic';
import { build } from '../src/sim/plan';
import { run } from './overlap';

const NONE: ReadonlySet<number> = new Set();
const home = (id: number, x: number, z: number): Building => ({ id, kind: 'flats', x, z, y: 0, rot: 0, w: 10, d: 10, h: 10, seed: 0 });
const homes = [home(1, -560, -14), home(2, -560, 14), home(3, -480, 14), home(4, 560, 14), home(5, 560, -14), home(6, 480, -14)];
/** Two ways across: straight on through node 2 to 3, and a longer way round by node 5. */
function ways(toll?: Toll): Network {
  const pts: [number, number][] = [[-700, 0], [-300, 0], [300, 0], [700, 0], [0, 210]], nodes = new Map<number, NetNode>(), segs = new Map<number, Segment>();
  pts.forEach(([x, z], i) => nodes.set(i + 1, { id: i + 1, x, y: 0, z }));
  ([[1, 2], [2, 3], [3, 4], [2, 5], [5, 3]] as const).forEach(([a, b], i) => segs.set(100 + i, { id: 100 + i, mode: 'road', type: 'street', a, b, c: straight(nodes.get(a)!, nodes.get(b)!), ys: [0, 0], bridge: 'auto', ...(toll && i === 1 && { toll }) }));
  return { nodes, segs, nextId: 1000 };
}
/** Vehicles that used each way, over ten minutes. */
function used(toll?: Toll) {
  const t = new Traffic(ways(toll), homes, NONE, 5), direct = new Set<number>(), round = new Set<number>();
  t.rate = 14;
  for (let i = 0; i < 600; i++) { run(t, 1); for (const v of t.vehicles) { const e = v.path[0]!; if (e.kind === 'lane') { if (e.link.seg.id === 101) direct.add(v.id); if (e.link.seg.id === 103) round.add(v.id); } } }
  return { t, direct: direct.size, round: round.size };
}

describe('tolls', () => {
  test('a higher toll sends more drivers the long way round', () => {
    const free = used(), low = used({ fee: 20, tag: true, at: 0.5 }), high = used({ fee: 200, tag: true, at: 0.5 });
    const share = (u: typeof free) => u.direct / (u.direct + u.round);
    expect(share(free)).toBeGreaterThan(0.9);
    expect(share(low)).toBeLessThan(share(free));
    expect(share(high)).toBeLessThan(share(low) - 0.15);
    expect(free.t.takings).toBe(0);
    expect(low.t.takings).toBeGreaterThan(0);
  }, 30000);
  test('vehicles stop and pay once at booths, and bikes go free', () => {
    const { t } = used({ fee: 10, tag: false, at: 0.5 }), got = t.tolls.get(101)!;
    expect(got.count).toBeGreaterThan(10);
    expect(got.rupees).toBe(t.takings);
    expect(got.rupees / got.count).toBeGreaterThanOrEqual(10);
    expect(got.rupees / got.count).toBeLessThan(30);
    expect(t.failed).toBe(0);
  }, 30000);
  test('nobody who owes passes a booth without stopping', () => {
    const t = new Traffic(ways({ fee: 10, tag: false, at: 0.5 }), homes, NONE, 9), stood = new Set<number>();
    t.rate = 14;
    let seen = 0;
    for (let i = 0; i < 5000; i++) {
      const was = new Map(t.vehicles.filter((v) => { const e = v.path[0]!; return e.kind === 'lane' && e.link.seg.id === 101; }).map((v) => [v.id, v.s]));
      t.step();
      for (const v of t.vehicles) {
        const e = v.path[0]!, s = was.get(v.id);
        if (e.kind !== 'lane' || e.link.seg.id !== 101 || s === undefined || v.kind === 'bike' || v.kind === 'auto' || v.kind === 'tractor') continue;
        if (v.v < 0.6 && Math.abs(v.s - e.length / 2) < 4) stood.add(v.id);
        if (s < e.length / 2 && v.s >= e.length / 2) { seen++; expect(stood.has(v.id)).toBe(true); }
      }
    }
    expect(seen).toBeGreaterThan(10);
  }, 30000);
  test('changing a toll leaves the vehicles on the road where they are', () => {
    const t = new Traffic(ways(), homes, NONE, 5);
    t.rate = 20; run(t, 200);
    t.setNetwork(ways({ fee: 50, tag: false, at: 0.5 }), NONE);
    const net = (t as unknown as { net: Network }).net;
    const now = t.vehicles.map((v) => [v.id, v.s]);
    expect(now.length).toBeGreaterThan(5);
    t.setNetwork({ ...net, segs: new Map([...net.segs].map(([id, s]) => [id, s.toll ? { ...s, toll: { ...s.toll, fee: 80 } } : s])) }, NONE);
    expect(t.vehicles.map((v) => [v.id, v.s])).toEqual(now);
    expect(t.graph.links.get('101+')!.seg.toll!.fee).toBe(80);
    run(t, 120);
  });
  test('the city sets, prices, splits, saves and undoes a toll', () => {
    const g = new Game(7), long = [...g.net.segs.values()].filter((s) => s.type.startsWith('avenue')).sort((a, b) => g.traffic.graph.links.get(`${b.id}+`)!.length - g.traffic.graph.links.get(`${a.id}+`)!.length)[0]!, id = long.id, plain = g.net, n = g.traffic.vehicles.map((v) => v.id);
    expect(g.setToll(id, { fee: 40, tag: false })).toBe(true);
    expect(g.traffic.vehicles.map((v) => v.id)).toEqual(n);
    expect(g.setToll(id, { fee: 60, tag: true })).toBe(true);
    const back = parseSave(JSON.parse(JSON.stringify(makeSave(g.net, 7, 'x', 'normal', null, null, { total: 90, roads: [[id, 90, 2]] }))));
    expect(back.network.segs.get(id)!.toll).toMatchObject({ fee: 60, tag: true });
    expect(new Game(7, back.network, back.zones, back.city.growth, back.city.takings).traffic.takings).toBe(90);
    g.undo(); g.undo();
    expect(g.net).toBe(plain);
    const short = [...g.net.segs.values()].find((s) => g.traffic.graph.links.get(`${s.id}+`)!.length < TOLL_ROOM);
    if (short) expect(g.setToll(short.id, { fee: 40, tag: false })).toBe(false);
  });
  test('a road cut in two by another keeps one gate', () => {
    const g = new Game(7);
    const n0 = build({ nodes: new Map(), segs: new Map(), nextId: 1 }, g.terrain, { curves: [straight({ x: -2600, z: 1500 }, { x: -2200, z: 1500 })] }), s = [...n0.segs.values()][0]!;
    const n1 = { ...n0, segs: new Map([[s.id, { ...s, toll: { fee: 40, tag: false, at: 0.7 } }]]) };
    const n2 = build(n1, g.terrain, { curves: [straight({ x: -2440, z: 1500 }, { x: -2440, z: 1620 })], start: { h: 0, snap: { kind: 'seg', id: s.id } } }), tolled = [...n2.segs.values()].filter((q) => q.toll);
    expect(n2.segs.size).toBe(3);
    expect(tolled).toHaveLength(1);
    expect(tolled[0]!.toll!.at).toBeCloseTo(0.5, 1);
  });
});
