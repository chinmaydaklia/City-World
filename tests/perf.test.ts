import { expect, it } from 'vitest';
import { bend } from '../src/sim/curve';
import { emptyNetwork } from '../src/sim/network';
import { commit, planRoute, type Draft } from '../src/sim/plan';
import { structures } from '../src/sim/profile';
import { rng, Terrain } from '../src/sim/terrain';

it('plans a road quickly enough to follow a finger', () => {
  const T = new Terrain(7), r = rng(3);
  let n = emptyNetwork(), plan = 0, st = 0, k = 0, vals: number[] = [];
  for (let i = 0; i < 400; i++) {
    const a = { x: r() * 1400 - 700, z: r() * 1400 - 700 }, b = { x: a.x + r() * 800 - 400, z: a.z + r() * 800 - 400 };
    const d: Draft = { type: 'street', bridge: 'auto', curves: [bend(a, b, { x: (a.x + b.x) / 2 + r() * 160 - 80, z: (a.z + b.z) / 2 + r() * 160 - 80 })], start: { h: 0 }, end: { h: 0 }, midH: null, cross: i % 2 ? 'over' : 'join' };
    let t = performance.now();
    const p = planRoute(n, T, d);
    vals.push(performance.now() - t); plan += vals.at(-1)!; k++;
    if (!p.ok) continue;
    n = commit(n, p);
    t = performance.now(); structures(n, T); st += performance.now() - t;
  }
  vals = vals.slice(-60).sort((a, b) => a - b);
  console.log(`segs ${n.segs.size}, plan avg ${(plan / k).toFixed(2)} ms, late median ${vals[30]!.toFixed(2)} ms, structures avg ${(st / k).toFixed(2)} ms`);
  expect(vals[30]!).toBeLessThan(12);
}, 60000);
