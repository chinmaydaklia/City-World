import { describe, expect, it } from 'vitest';
import { Game } from '../src/game';
import { makeSave, parseSave } from '../src/save/format';
import { straight } from '../src/sim/curve';
import { FIRST_ID } from '../src/sim/growth';
import { pathOf } from '../src/sim/network';
import { footprintHit, VILLAGES, type Building } from '../src/sim/town';
import { noZones, packZones, paint, unpackZones, zoneAt, type ZoneId } from '../src/sim/zones';

const OPEN = [{ x: 720, z: 720, r: 130 }, { x: 740, z: 950, r: 130 }], CENTRE = [{ x: 640, z: -150, r: 250 }];
const run = (g: Game, seconds: number) => { for (let i = 0; i < seconds * 10; i++) g.step(); };
const city = (zone?: ZoneId, dabs = OPEN) => { const g = new Game(7); g.setZones(zone ? paint(noZones(), dabs, zone, g.terrain) : noZones()); return g; };
const grown = (g: Game) => g.buildings.filter((b) => b.id >= FIRST_ID);
const near = (b: Building, v: { x: number; z: number; r: number }) => Math.hypot(b.x - v.x, b.z - v.z) < v.r * 1.3;
const inVillage = (g: Game, name: string) => grown(g).filter((b) => near(b, VILLAGES.find((v) => v.name === name)!)).length;

describe('zones', () => {
  it('paints, clears, undoes in one step, and keeps out of the water', () => {
    const g = new Game(7), before = g.zones;
    g.setZones(paint(g.zones, OPEN, 'homes', g.terrain));
    expect(zoneAt(g.zones, 740, 950)).toBe('homes');
    expect(zoneAt(paint(noZones(), [{ x: 0, z: g.terrain.riverZ(0), r: 20 }], 'homes', g.terrain), 0, g.terrain.riverZ(0))).toBe(null);
    expect(paint(g.zones, OPEN, 'homes', g.terrain)).toBe(g.zones);
    expect(zoneAt(paint(g.zones, OPEN, null, g.terrain), 740, 950)).toBe(null);
    g.undo();
    expect(g.zones).toBe(before);
    g.redo();
    expect(zoneAt(g.zones, 740, 950)).toBe('homes');
  });
  it('survives being packed as text, and refuses text that is not valid', () => {
    const g = city('works'), z = paint(g.zones, CENTRE, 'core', g.terrain);
    expect(packZones(unpackZones(JSON.parse(JSON.stringify(packZones(z))))!)).toEqual(packZones(z));
    for (const bad of [5, [[1]], [[-1, '1024h']], [[1, '1023h']], [[1, '1025h']], [[1, '1024q']], [[9999, '1024h']]]) expect(unpackZones(bad)).toBe(null);
  });
});

describe('growth', () => {
  it('builds beside roads and facing them, never on a road or on each other', () => {
    const g = city('homes');
    run(g, 150);
    const all = grown(g);
    expect(all.length).toBeGreaterThan(20);
    expect(all.some((b) => b.until === undefined)).toBe(true);
    for (const b of all) {
      expect(zoneAt(g.zones, b.x, b.z)).toBe('homes');
      expect(footprintHit(g.space, b.x, b.z, Math.cos(b.rot), -Math.sin(b.rot), b.w, b.d, b.y - 4, b.y + b.h)).toBe(false);
      for (const o of g.buildings) if (o !== b) expect(Math.hypot(o.x - b.x, o.z - b.z)).toBeGreaterThan(Math.min(o.w, o.d, b.w, b.d) / 2 + 2);
      // A few steps out of the front door is closer to the road than a few steps behind.
      const gap = (k: number) => { const x = b.x + Math.sin(b.rot) * k, z = b.z + Math.cos(b.rot) * k; let d = 1e9; for (const s of g.net.segs.values()) for (const p of pathOf(s).pts) d = Math.min(d, Math.hypot(p.x - x, p.z - z)); return d; };
      expect(gap(6)).toBeLessThan(gap(-6));
    }
    expect(g.traffic.failed).toBe(0);
  });
  it('builds nothing without a road, or without zones', () => {
    const g = city('homes', [{ x: -300, z: 1000, r: 100 }]);
    run(g, 60);
    expect(grown(g)).toEqual([]);
    const h = city();
    run(h, 30);
    expect(grown(h)).toEqual([]);
  });
  it('a well-connected village grows; one that is cut off does not', () => {
    const g = new Game(7), cut = new Game(7), v = VILLAGES[0]!;
    // Neempur's only way to the town is the road that ends in it.
    const road = [...cut.net.segs.values()].filter((s) => { const p = pathOf(s).pts, far = (q: { x: number; z: number }) => Math.hypot(q.x - v.x, q.z - v.z); return Math.min(far(p[0]!), far(p.at(-1)!)) < 30 && pathOf(s).length > 400; });
    expect(road.length).toBe(1);
    cut.demolish(road.map((s) => s.id));
    run(g, 240); run(cut, 240);
    expect(inVillage(g, 'Neempur')).toBeGreaterThan(5);
    expect(inVillage(cut, 'Neempur')).toBe(0);
    // Kasarwadi is joined to the town, but by a long way round.
    expect(inVillage(g, 'Kasarwadi')).toBe(0);
  });
  it('towers rise only where access is excellent', () => {
    const mid = city('core', CENTRE), far = city('core', [{ x: VILLAGES[1]!.x, z: VILLAGES[1]!.z, r: 250 }]);
    run(mid, 200); run(far, 200);
    expect(grown(mid).filter((b) => b.kind === 'tower').length).toBeGreaterThan(2);
    expect(grown(far).filter((b) => b.kind === 'tower')).toEqual([]);
    expect(mid.growth.save().razed.length).toBeGreaterThan(0);
  });
  it('a finished building shows the good access it was built for, whichever side of the road it is on', () => {
    const g = city('shops');
    run(g, 120);
    const offices = grown(g).filter((b) => b.kind === 'office' && b.until === undefined), seen = new Map<number, number>();
    expect(offices.length).toBeGreaterThan(0);
    for (const b of offices) { const p = g.traffic.places.byBuilding.get(b.id)!; expect(g.growth.access.score(p.link, p.s / p.link.length, 'shops').score).toBeGreaterThan(0.45); }
    for (const l of g.traffic.graph.links.values()) { const v = g.growth.access.from(l, l.fwd ? 0.3 : 0.7).jobs; expect(seen.get(l.seg.id) ?? v).toBeCloseTo(v, 9); seen.set(l.seg.id, v); }
  });
  it('jams make a place harder to reach', () => {
    const g = city(), link = [...g.traffic.graph.links.values()].find((l) => l.length > 150 && l.seg.type === 'avenue')!, free = g.growth.access.from(link, 0.5, 0);
    for (const l of g.traffic.graph.links.values()) l.ease = 0.15;
    expect(g.growth.access.from(link, 0.5, 0).jobs).toBeLessThan(free.jobs * 0.6);
  });
  it('a road takes zoned land and what stood on it; undo gives the building back', () => {
    const g = city('homes');
    run(g, 120);
    const b = grown(g).find((q) => q.until === undefined && q.kind === 'flats')!, c = Math.cos(b.rot), s = -Math.sin(b.rot);
    const p = g.plan({ type: 'street', bridge: 'auto', curves: [straight({ x: b.x - c * 30, z: b.z - s * 30 }, { x: b.x + c * 30, z: b.z + s * 30 })], start: { h: 0 }, end: { h: 0 }, midH: null, cross: 'join' });
    expect(p.met.some((m) => m.building === b)).toBe(true);
    g.build(p);
    expect(g.gone.has(b.id)).toBe(true);
    g.undo();
    expect(g.gone.has(b.id)).toBe(false);
    expect(g.building(b.id)).toBe(b);
  });
  it('grows the same way each time, and carries on from a save', () => {
    const go = () => { const g = city('shops'); run(g, 60); return g; }, a = go(), b = go();
    expect(a.growth.save()).toEqual(b.growth.save());
    const text = JSON.stringify(makeSave(a.net, 7, 'T', 'normal', a.zones, a.growth.save()));
    const open = () => { const r = parseSave(JSON.parse(text)); return new Game(r.city.seed, r.network, r.zones, r.city.growth); }, c = open(), d = open();
    expect(c.growth.save()).toEqual(a.growth.save());
    expect(c.buildings.length).toBe(a.buildings.length);
    run(c, 40); run(d, 40);
    expect(c.growth.save()).toEqual(d.growth.save());
    expect(c.growth.nextId).toBeGreaterThan(a.growth.nextId);
  });
  it('opens older saves with the villages zoned, and refuses damaged growth', () => {
    const g = new Game(7), old = JSON.parse(JSON.stringify(makeSave(g.net, 7, 'T')));
    old.version = 2; delete old.cities[0].zones; delete old.cities[0].growth;
    const r = parseSave(old);
    expect(zoneAt(new Game(7, r.network, r.zones, r.city.growth).zones, VILLAGES[0]!.x, VILLAGES[0]!.z)).toBe('village');
    for (const spoil of [(c: any) => { c.zones = 'x'; }, (c: any) => { c.growth.built[0].kind = 'castle'; }, (c: any) => { c.growth.built[0].x = null; }, (c: any) => { c.growth.built.push(c.growth.built[0]); }, (c: any) => { delete c.growth; }]) {
      const s = city('homes'); run(s, 20);
      const bad = JSON.parse(JSON.stringify(makeSave(s.net, 7, 'T', 'normal', s.zones, s.growth.save())));
      spoil(bad.cities[0]);
      expect(() => parseSave(bad)).toThrow('damaged');
    }
  });
});
