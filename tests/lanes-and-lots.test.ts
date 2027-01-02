import { describe, expect, it } from 'vitest';
import { Game } from '../src/game';
import { makeSave, parseSave } from '../src/save/format';
import { straight } from '../src/sim/curve';
import { inside, planArea } from '../src/sim/lots';
import { pathOf } from '../src/sim/network';
import { halfWidth } from '../src/sim/roadTypes';
import { paint } from '../src/sim/zones';
import { circlesOf } from '../src/sim/town';

const grow = (seconds: number, g = new Game(7)) => { g.growth.auto = true; for (let i = 0; i < seconds * 10; i++) g.step(); return g; };
const painted = () => { const g = new Game(7); g.setZones(paint(g.zones, [{ x: 640, z: -150, r: 250 }, { x: 250, z: 200, r: 250 }], 'shops', g.terrain)); return g; };
const cut = (g: Game) => g.buildings.filter((b) => b.until === undefined && !g.gone.has(b.id) && !g.traffic.places.byBuilding.has(b.id)).length;
const lanes = (g: Game) => [...g.net.segs.values()].filter((s) => s.auto);

describe('a town left to itself', () => {
  const first = new Game(7), before = cut(first), g = grow(240, painted());
  it('opens lanes to buildings without a road, taking down one building at most for each, and never a tower', () => {
    expect(lanes(g).length).toBeGreaterThan(5);
    expect(cut(g)).toBeLessThan(before - 100);
    const down = [...g.gone].filter((id) => !first.gone.has(id));
    expect(down.length).toBeLessThan(lanes(g).length);
    expect(down.some((id) => first.building(id)?.kind === 'tower')).toBe(false);
  }, 60000);
  it('fits shaped buildings between roads and neighbours without touching either', () => {
    const shaped = g.buildings.filter((b) => b.plan);
    expect(shaped.length).toBeGreaterThan(10);
    for (const b of shaped) {
      expect(planArea(b.plan!)).toBeGreaterThan(69);
      const c = Math.cos(b.rot), s = Math.sin(b.rot), at = (x: number, z: number) => inside(b.plan!, (x - b.x) * c - (z - b.z) * s, (x - b.x) * s + (z - b.z) * c);
      for (const q of g.net.segs.values()) for (const p of pathOf(q).pts) if (Math.hypot(p.x - b.x, p.z - b.z) < 60 && Math.abs(p.y - b.y) < 6) expect(at(p.x, p.z)).toBeLessThan(-halfWidth(q.type) + 0.6);
      for (const o of g.buildings) if (o !== b && !g.gone.has(o.id) && Math.hypot(o.x - b.x, o.z - b.z) < 80) for (const k of circlesOf(o)) expect(at(k.x, k.z)).toBeLessThan(0);
    }
  }, 60000);
  it('saves and opens the same town, lanes and shapes included', () => {
    const r = parseSave(JSON.parse(JSON.stringify(makeSave(g.net, 7, 'T', 'normal', g.zones, g.growth.save()))));
    const h = new Game(7, r.network, r.zones, r.city.growth);
    expect(lanes(h).length).toBe(lanes(g).length);
    expect(h.buildings.filter((b) => b.plan).map((b) => b.plan)).toEqual(g.buildings.filter((b) => b.plan).map((b) => b.plan));
    expect(r.city.auto).toBe(undefined);
    expect(parseSave(makeSave(g.net, 7, 'T', 'normal', g.zones, g.growth.save(), undefined, undefined, false)).city.auto).toBe(false);
  });
  it('a new city begins with its lanes, and nobody gives up at the normal level', () => {
    const h = new Game(7).openTown();
    expect(cut(h)).toBeLessThan(before * 0.4);
    expect(h.gone.size - first.gone.size).toBeLessThan(50);
    expect([...h.gone].some((id) => first.building(id)?.kind === 'tower')).toBe(false);
    for (let i = 0; i < 3000; i++) h.step();
    expect(h.traffic.failed).toBe(0);
    expect(h.traffic.metres / h.traffic.seconds * 3.6).toBeGreaterThan(28);
  }, 60000);
  it('stands still when told to, and keeps its lanes through undo', () => {
    const still = new Game(7);
    for (let i = 0; i < 600; i++) still.step();
    expect(lanes(still).length).toBe(0);
    const h = new Game(7), id = [...h.net.segs.values()][0]!.id;
    h.demolish([id]); grow(60, h);
    const n = lanes(h).length;
    expect(n).toBeGreaterThan(0);
    h.undo();
    expect(h.net.segs.has(id)).toBe(true);
    expect(lanes(h).length).toBeGreaterThanOrEqual(n - 1);
    const s = lanes(h)[0]!; h.demolish([s.id]);
    expect(h.growth.lanes.barred.length).toBe(1);
    // Back lanes make way for a road that could not be built beside them, and come back with undo.
    const w = new Game(7).openTown(), q = pathOf(lanes(w).sort((a, b) => pathOf(b).length - pathOf(a).length)[0]!).pts, u = q[4]!, e = q.at(-5)!, before = w.net;
    const p = w.plan({ type: 'street', bridge: 'auto', curves: [straight({ x: u.x + 4, z: u.z + 4 }, { x: e.x + 4, z: e.z + 4 })], start: { h: 0 }, end: { h: 0 }, midH: null, cross: 'join' });
    expect(p.issues.filter((i) => i.level === 'block')).toEqual([]);
    expect(p.yields!.length).toBeGreaterThan(0);
    w.build(p);
    for (const k of p.yields!) expect(w.net.segs.has(k)).toBe(false);
    w.undo(); expect(w.net).toBe(before);
    // In a city full of lanes, undo and redo give back exactly what was there.
    const c = new Game(7).openTown(), all = [...c.net.segs.keys()].join(), lane = lanes(c)[40]!;
    c.demolish([lane.id]);
    const less = [...c.net.segs.keys()].join();
    c.undo(); expect([...c.net.segs.keys()].join()).toBe(all);
    c.redo(); expect([...c.net.segs.keys()].join()).toBe(less);
  }, 60000);
});
