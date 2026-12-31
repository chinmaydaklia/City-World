import { expect, test } from 'vitest';
import { Game } from '../src/game';
import type { Control } from '../src/sim/junction';
import { roadOf } from '../src/sim/network';
import { retype } from '../src/sim/plan';
import { rng } from '../src/sim/terrain';
import { overlaps, run } from './overlap';

test('random edits under heavy traffic never break it', () => {
  const g = new Game(7), t = g.traffic, r = rng(11), pick = <T>(l: T[]) => l[Math.floor(r() * l.length)]!;
  t.rate = 260;
  t.prime(300);
  const kinds: Control[] = [{ kind: 'auto' }, { kind: 'giveway' }, { kind: 'signals', green: [10, 35] }, { kind: 'signals', split: true }, { kind: 'roundabout' }, { kind: 'merge' }];
  for (let i = 0; i < 120; i++) {
    const u = r();
    if (u < 0.55) g.setControl(pick([...g.net.nodes.keys()]), pick(kinds));
    else if (u < 0.7) g.demolish([pick([...g.net.segs.keys()])]);
    else if (u < 0.82) { const id = pick([...g.net.segs.keys()]), n = retype(g.net, r() < 0.5 ? [id] : roadOf(g.net, id), pick(['avenue', 'avenue6', 'avenue8', 'street'] as const)); if ('net' in n) g.adopt(n.net); }
    else if (u < 0.92) g.undo();
    else g.redo();
    for (let k = 0; k < 40; k++) t.step();
    expect(overlaps(t).map(([a, b, d]) => `${a.kind}/${b.kind} ${d.toFixed(2)} edit ${i}`)).toEqual([]);
    for (const v of t.vehicles) if (!v.path[0]!.vehs.includes(v)) throw new Error('a vehicle lost its place');
  }
  while (g.undo());
  for (const n of [...g.net.nodes.keys()]) g.setControl(n, { kind: 'roundabout' });
  t.rate = 90;
  const before = t.arrived;
  run(t, 420);
  expect(t.arrived - before).toBeGreaterThan(300);
}, 60000);
