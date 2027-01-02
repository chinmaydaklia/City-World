import { expect, it } from 'vitest';
import { Game } from '../src/game';
import { design } from '../src/render/architect';
import { Mesh } from '../src/render/shapes';
import { makeSave, parseSave } from '../src/save/format';
import { straight } from '../src/sim/curve';
import { groundOf, HEADROOM, local, peakOf, topOf, type Meet } from '../src/sim/meet';
import { pathOf } from '../src/sim/network';
import type { Draft } from '../src/sim/plan';
import type { Building } from '../src/sim/town';

const g = new Game(7);
/** A short road straight through the middle of a building, along its depth or width. */
const draft = (b: Building, meet?: Meet, way: 'd' | 'w' = 'd', reach = 160, shift = 0): Draft => {
  const c = Math.cos(b.rot), s = Math.sin(b.rot), [ux, uz, vx, vz] = way === 'd' ? [s, c, c, -s] : [c, -s, s, c], at = (k: number) => ({ x: b.x + ux * k + vx * shift, z: b.z + uz * k + vz * shift });
  return { type: 'street', bridge: 'auto', curves: [straight(at(-reach), at(reach))], start: { h: 0 }, end: { h: 0 }, midH: null, cross: meet === 'under' ? 'under' : 'over', ...(meet && { meet }) };
};
const how = (p: ReturnType<Game['plan']>, id: number) => p.met.find((m) => m.building.id === id)?.how;
const usable = (meet: Meet, n: number, way: 'd' | 'w' = 'd') => g.buildings.filter((b) => { const p = g.plan(draft(b, meet, way)); return p.ok && how(p, b.id) === meet; }).slice(0, n);
/** Every corner point of a building's walls, in its own directions, with world heights. */
const points = (b: Building) => { const m = new Mesh(); design(b, g.terrain, m, m, g.shapes.get(b.id)); const p = m.build(0, 0).getAttribute('position'); return Array.from({ length: p.count }, (_, i) => ({ l: local(b, p.getX(i), p.getZ(i)), y: p.getY(i) })); };

it('keeps a building with a clear opening when a road goes through, until undo', () => {
  const list = usable('through', 12);
  expect(list.length).toBe(12);
  for (const b of list) {
    const p = g.plan(draft(b));
    expect(p.meet).toBe('through');
    expect(p.choices).toEqual(expect.arrayContaining(['clear', 'through', 'over', 'under']));
    g.build(p);
    expect(g.gone.has(b.id)).toBe(false);
    const o = g.shapes.get(b.id)!.open!, ground = groundOf(b, g.terrain);
    // Nothing of the building stands where vehicles drive.
    for (const seg of g.net.segs.values()) if (seg.keep?.some((k) => k.id === b.id)) for (const q of pathOf(seg).pts) {
      const [x, z] = local(b, q.x, q.z);
      if (Math.abs(x) > b.w / 2 || Math.abs(z) > b.d / 2) continue;
      expect(o.y1 - q.y).toBeGreaterThanOrEqual(HEADROOM - 0.01);
      for (const v of points(b)) if (v.y > ground + 1 && v.y < q.y + 5.5) expect(Math.abs(v.l[0] * o.nx + v.l[1] * o.nz - o.o)).toBeGreaterThan(o.hw - 1);
    }
    g.undo();
    expect(g.shapes.size).toBe(0);
  }
});
it('rests a road on roofs with nothing sticking up through it, and carries on from there', () => {
  const list = usable('roof', 10);
  expect(list.length).toBe(10);
  for (const b of list) {
    g.build(g.plan(draft(b, 'roof')));
    const r = g.shapes.get(b.id)!.rest!;
    expect(g.gone.has(b.id)).toBe(false);
    expect(r.at.length).toBeGreaterThan(0);
    const high = Math.max(...points(b).map((v) => v.y)), top = topOf(b, groundOf(b, g.terrain));
    expect(high).toBeLessThanOrEqual(Math.max(top + 0.3, ...r.at.map((a) => a.y + 0.2)));
    g.undo();
  }
  // End on a roof, then draw on from that end.
  const b = list.find((x) => { const d = draft(x, 'roof'), c = straight({ x: d.curves[0]![0].x, z: d.curves[0]![0].z }, { x: x.x, z: x.z }), p = g.plan({ ...d, curves: [c] }); return p.ok && how(p, x.id) === 'roof'; })!;
  const d = draft(b, 'roof'), from = d.curves[0]![0], far = d.curves[0]![3];
  g.build(g.plan({ ...d, curves: [straight(from, { x: b.x, z: b.z })] }));
  expect(g.shapes.get(b.id)?.rest).toBeTruthy();
  const end = [...g.net.nodes.values()].find((n) => Math.hypot(n.x - b.x, n.z - b.z) < 0.5)!;
  expect(end.y).toBeGreaterThan(topOf(b, groundOf(b, g.terrain)));
  const on = g.plan({ ...d, curves: [straight({ x: b.x, z: b.z }, far)], start: { h: 0, snap: { kind: 'node', id: end.id } }, meet: 'clear' });
  expect(on.issues.filter((i) => i.level === 'block')).toEqual([]);
  expect(how(on, b.id)).toBe('roof');
  g.undo();
});
it('goes over or under every building in the way', () => {
  for (const b of g.buildings.filter((_, i) => i % 23 === 0)) for (const meet of ['over', 'under'] as const) {
    const p = g.plan(draft(b, meet, 'd', 300));
    if (!p.ok || p.maxSlope > 0.4) continue;
    expect(how(p, b.id)).toBe(meet);
    for (const q of p.path.pts) { const [x, z] = local(b, q.x, q.z); if (Math.abs(x) < b.w / 2 && Math.abs(z) < b.d / 2) expect(meet === 'over' ? q.y - peakOf(b) : b.y - q.y).toBeGreaterThan(2.9); }
    g.build(p);
    expect(g.gone.has(b.id)).toBe(false);
    g.undo();
  }
}, 30000);
it('clears when asked, clears what is too small, and says so', () => {
  const b = usable('through', 1)[0]!, p = g.plan(draft(b, 'clear'));
  expect(how(p, b.id)).toBe('clear');
  expect(p.cost).toBeGreaterThan(0);
  g.build(p);
  expect(g.gone.has(b.id)).toBe(true);
  expect(g.gone.size).toBe(p.met.filter((m) => m.how === 'clear').length);
  g.undo();
  const house = g.buildings.find((x) => x.kind === 'house')!;
  expect(how(g.plan(draft(house, 'through')), house.id)).toBe('clear');
});
it('closes the opening again when the road is demolished, and saves it', () => {
  const b = usable('through', 1)[0]!;
  g.build(g.plan(draft(b)));
  const back = parseSave(JSON.parse(JSON.stringify(makeSave(g.net, 7, 'x')))), h = new Game(7, back.network);
  expect(h.shapes.get(b.id)).toEqual(g.shapes.get(b.id));
  g.demolish([...g.net.segs.values()].filter((s) => s.keep).map((s) => s.id));
  expect(g.shapes.size).toBe(0);
  expect(g.gone.has(b.id)).toBe(false);
  g.undo(); g.undo();
});
it('plans quickly while dragging across the whole town', () => {
  const d: Draft = { type: 'avenue', bridge: 'auto', curves: [straight({ x: -200, z: -500 }, { x: 1400, z: 200 })], start: { h: 0 }, end: { h: 0 }, midH: null, cross: 'over', meet: 'roof' };
  g.plan(d);
  const t = performance.now();
  for (let i = 0; i < 10; i++) g.plan(d);
  const ms = (performance.now() - t) / 10;
  console.log('plan ms', ms.toFixed(1));
  expect(ms).toBeLessThan(60);
});
it('tells the truth beforehand about which buildings go', () => {
  let seen = 0;
  for (const b of g.buildings.filter((_, i) => i % 31 === 0)) for (const meet of ['clear', 'through', 'roof', 'over', 'under'] as const) {
    const p = g.plan(draft(b, meet, 'd', 300));
    if (!p.ok) continue;
    seen++;
    g.build(p);
    const said = new Set(p.met.filter((m) => m.how === 'clear').map((m) => m.building.id));
    if (p.maxSlope < 0.4) expect([...g.gone].sort()).toEqual([...said].sort()); else for (const id of g.gone) expect(said.has(id)).toBe(true);
    g.undo();
  }
  expect(seen).toBeGreaterThan(80);
}, 30000);
