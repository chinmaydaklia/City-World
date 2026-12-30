import { expect, it } from 'vitest';
import { Game } from '../src/game';
import { straight } from '../src/sim/curve';


it('starts with a connected town, and a road displaces buildings only until it is undone', () => {
  const g = new Game(7);
  expect(g.net.segs.size).toBeGreaterThan(35);
  expect(g.buildings.length).toBeGreaterThan(300);
  expect(g.gone.size).toBe(0);
  const p = g.plan({ type: 'street', bridge: 'auto', curves: [straight({ x: 300, z: -380 }, { x: 960, z: 120 })], start: { h: 0 }, end: { h: 0 }, midH: null, cross: 'join' });
  if (!p.ok) console.log(p.issues);
  const high = g.plan({ ...p.draft, start: { h: 400 }, end: { h: 400 } });
  g.build(high);
  expect(g.gone.size).toBe(0);
  g.undo();
  const low = g.plan({ ...p.draft, cross: 'over' });
  g.build(low);
  expect(g.gone.size).toBeGreaterThan(3);
  g.undo();
  expect(g.gone.size).toBe(0);
});
