import { describe, expect, it, test } from 'vitest';
import { controlOf, junctionOf, merges } from '../src/sim/junction';
import { emptyNetwork, pathOf, reverse, roadOf, type Network } from '../src/sim/network';
import { PIECES, planPiece } from '../src/sim/pieces';
import { LaneGraph, type Link } from '../src/sim/lanes';
import { laneOffsets } from '../src/sim/junction';
import { commit, planRoute, retype } from '../src/sim/plan';
import { ROAD_TYPES, type RoadTypeId } from '../src/sim/roadTypes';
import { Game } from '../src/game';
import { run } from './overlap';
import { Traffic } from '../src/sim/traffic';
import { Terrain } from '../src/sim/terrain';

class Flat extends Terrain { override heightAt() { return 10; } }
const F = new Flat(1), spec = (id: string) => PIECES.find((p) => p.id === id)!;
const busy = (n: Network) => [...n.nodes.values()].map((q) => junctionOf(n, q)).filter((j) => j.arms.length > 2);

describe('ready-made junctions', () => {
  test.each(PIECES.map((p) => [p.id, p] as const))('%s can be built on open land at any angle', (_, p) => {
    for (const r of [0, 0.3, 1.1, 2.5]) { const o = planPiece(emptyNetwork(), F, p, { x: 0, z: 0 }, r); expect(o.why).toBeNull(); expect(busy(o.net).length).toBeGreaterThan(0); }
  });
  it('a cloverleaf has eight ramp ends on each highway pair and never stops the highway', () => {
    const n = planPiece(emptyNetwork(), F, spec('clover'), { x: 0, z: 0 }, 0).net, js = busy(n);
    expect(js.length).toBe(8);
    for (const j of js) { expect(j.arms.length).toBe(4); expect(j.through).toBeTruthy(); }
  });
  it('a highway exit has signals only on the avenue', () => {
    const js = busy(planPiece(emptyNetwork(), F, spec('exit'), { x: 0, z: 0 }, 0).net);
    expect(js.map(controlOf).sort()).toEqual(['giveway', 'giveway', 'signals', 'signals']);
  });
  it('fits onto a road that is already there', () => {
    const road = planPiece(emptyNetwork(), F, spec('tee'), { x: 0, z: 0 }, 0).net;
    const o = planPiece(road, F, spec('ring'), { x: 6, z: 5 }, 0);
    expect([o.why, o.on, o.x, o.roads.length]).toEqual([null, 'junction', 0, 1]);
    expect(busy(o.net).map(controlOf)).toEqual(['roundabout']);
    // Again on the finished one: nothing to build, only the control changes.
    const again = planPiece(o.net, F, spec('cross'), { x: 3, z: 0 }, 0);
    expect([again.why, again.roads.length, again.cost]).toEqual([null, 0, 0]);
    expect(busy(again.net).map(controlOf)).toEqual(['giveway']);
  });
});

describe('changing a built road', () => {
  const n = planPiece(emptyNetwork(), F, spec('cross'), { x: 0, z: 0 }, 0).net, ids = [...n.segs.keys()];
  it('changes type in place, or explains why not', () => {
    const r = retype(n, [ids[0]!], 'avenue');
    expect('net' in r && r.net.segs.get(ids[0]!)!.type).toBe('avenue');
    const loop = [...planPiece(emptyNetwork(), F, spec('clover'), { x: 0, z: 0 }, 0).net.segs.values()].filter((s) => s.type === 'ramp').sort((a, b) => pathOf(a).length - pathOf(b).length)[0]!;
    const c = planPiece(emptyNetwork(), F, spec('clover'), { x: 0, z: 0 }, 0).net;
    expect(retype(c, [loop.id], 'highway')).toHaveProperty('why');
  });
  it('flips a road, and flipping twice gives the same road', () => {
    const s = n.segs.get(ids[0]!)!, r = reverse(n, [s.id]).segs.get(s.id)!;
    expect([r.a, r.b, r.c[0]]).toEqual([s.b, s.a, s.c[3]]);
    expect(reverse(reverse(n, [s.id]), [s.id]).segs.get(s.id)).toEqual(s);
  });
  it('finds the whole road through a junction', () => expect(roadOf(n, ids[0]!).length).toBe(2));
});

test.each([['clover', 4], ['exit', 4]] as const)('%s: every way in leads to every way out', (id, ends) => {
  const net = planPiece(emptyNetwork(), F, spec(id), { x: 0, z: 0 }, 0).net, g = new LaneGraph();
  g.update(net);
  const all = [...g.links.values()], tip = (n: number) => all.filter((l) => l.to === n || l.from === n).every((l, _, q) => l.seg === q[0]!.seg);
  const ways = all.filter((l) => tip(l.from) && l.from !== l.to), outs = all.filter((l) => tip(l.to));
  expect([ways.length, outs.length]).toEqual([ends, ends]);
  for (const from of ways) {
    const seen = new Set<Link>([from]), todo = [from];
    // Not turning round at the far end of a road.
    for (const l of todo) if (!outs.includes(l)) for (const n of l.next) if (!seen.has(n.link)) { seen.add(n.link); todo.push(n.link); }
    for (const to of outs) if (to.seg !== from.seg) expect(seen.has(to), `${from.id} to ${to.id}`).toBe(true);
  }
});

describe('more lanes', () => {
  const wide = ['avenue', 'avenue6', 'avenue8', 'highway', 'highway6', 'highway8'] as const;
  it('lanes fit inside the road and never touch each other or the middle', () => {
    for (const id of wide) {
      const t = ROAD_TYPES[id], o = laneOffsets(id);
      expect(o.length).toBe(t.lanes / 2);
      o.forEach((v, i) => { expect(-v + 1.3).toBeLessThan(t.carriage / 2); expect(-v - 1.3).toBeGreaterThan(t.median / 2); if (i) expect(v - o[i - 1]!).toBeGreaterThan(3.2); });
    }
  });
  it.each([['avenue', 'avenue8'], ['avenue6', 'avenue'], ['highway', 'highway6'], ['highway8', 'highway']] as const)('every lane of %s leads on into %s', (a, b) => {
    const at = (x: number) => ({ x, z: 0 }), line = (type: RoadTypeId, x0: number, x1: number, net: Network, id?: number) => commit(net, planRoute(net, F, { type, bridge: 'auto', curves: [[at(x0), at(x0 + (x1 - x0) / 3), at(x1 - (x1 - x0) / 3), at(x1)]], start: { h: 0, ...(id !== undefined && { snap: { kind: 'node' as const, id } }) }, end: { h: 0 }, midH: null, cross: 'join' }));
    let net = line(a, -400, 0, emptyNetwork());
    net = line(b, 0, 400, net, [...net.nodes.values()].find((n) => n.x === 0)!.id);
    expect(junctionOf(net, [...net.nodes.values()].find((n) => n.x === 0)!).through).toBeTruthy();
    const t = new Traffic(net, [], new Set(), 3);
    const ends = [...net.nodes.values()].filter((n) => n.x !== 0);
    expect(ends.length).toBe(2);
    expect([...t.graph.links.values()].every((l) => l.lanes.every((k) => k.turns.length > 0))).toBe(true);
  });
  it('a town of eight-lane avenues, narrowing here and there, runs without touching or blocking', () => {
    const g = new Game(7), av = [...g.net.segs.values()].filter((s) => s.type === 'avenue');
    let done = 0;
    av.forEach((s, i) => { const r = retype(g.net, [s.id], i % 4 ? 'avenue8' : 'avenue6'); if ('net' in r) { g.adopt(r.net); done++; } });
    expect(done).toBeGreaterThan(av.length / 2);
    g.traffic.rate = 200; g.traffic.prime(300);
    const before = g.traffic.arrived;
    run(g.traffic, 300);
    expect(g.traffic.arrived - before).toBeGreaterThan(300);
    const used = new Set(g.traffic.vehicles.map((v) => v.path[0]!).flatMap((k) => (k.kind === 'lane' && k.link.lanes.length === 4 ? [k.index] : [])));
    expect([...used].sort()).toEqual([0, 1, 2, 3]);
  });
});

describe('merging instead of a junction', () => {
  const L = (x0: number, z0: number, x1: number, z1: number) => [{ x: x0, z: z0 }, { x: x0 + (x1 - x0) / 3, z: z0 + (z1 - z0) / 3 }, { x: x1 - (x1 - x0) / 3, z: z1 - (z1 - z0) / 3 }, { x: x1, z: z1 }] as const;
  const make = (main: RoadTypeId, side: RoadTypeId) => {
    const g = new Game(7); g.clearRoads();
    const road = (type: RoadTypeId, c: ReturnType<typeof L>, on: boolean) => { const seg = [...g.net.segs.keys()][0]; const p = g.plan({ type, bridge: 'auto', curves: [[...c]], start: { h: 0 }, end: { h: 0, ...(on && { snap: { kind: 'seg' as const, id: seg! } }) }, midH: null, cross: 'join' }); expect(p.issues.filter((i) => i.level === 'block')).toEqual([]); return p; };
    // Driving on the left, a road on the north side of an eastbound one is on its near side.
    g.build(road(main, L(500, -100, 1100, -100), false));
    const p = road(side, L(600, -320, 800, -100), true);
    expect(g.canMerge(p)).toBe(true);
    g.build(p, undefined, true);
    return g;
  };
  it.each([['street', 'street'], ['avenue', 'oneway'], ['avenue8', 'ramp'], ['highway', 'street'], ['oneway', 'lane']] as const)('%s takes in %s without a crossing', (main, side) => {
    const g = make(main, side), j = [...g.net.nodes.values()].map((n) => junctionOf(g.net, n)).find((q) => q.arms.length === 3)!;
    expect(merges(j)).toBe(true);
    expect(j.through!.sides.map((s) => s.arm.seg.type)).toEqual([side]);
    const x = [...g.traffic.graph.crosses.values()].find((c) => c.j.arms.length === 3)!, s = j.through!.sides[0]!.arm.seg.id;
    expect(x.control).toBe('giveway');
    const into = x.turns.filter((t) => t.from.link.seg.id === s);
    expect(into.length).toBeGreaterThan(0);
    // Everything from the side road lands in one single lane of the main road.
    expect(new Set(into.map((t) => t.to)).size).toBe(1);
    expect(x.turns.filter((t) => !t.from.link.seg.id || t.from.link.seg.id !== s).filter((t) => t.to.link.seg.id !== s).every((t) => t.main)).toBe(true);
    expect(g.undo()).toBe(true);
    expect([...g.net.nodes.values()].every((n) => !n.ctl)).toBe(true);
  });
});
