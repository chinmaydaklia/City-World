import { describe, expect, it, test } from 'vitest';
import { controlOf, junctionOf } from '../src/sim/junction';
import { emptyNetwork, pathOf, reverse, roadOf, type Network } from '../src/sim/network';
import { PIECES, planPiece } from '../src/sim/pieces';
import { LaneGraph, type Link } from '../src/sim/lanes';
import { retype } from '../src/sim/plan';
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
