import { describe, expect, it } from 'vitest';
import { Arc, bend, dist, evalC, fitFreehand, minRadius, straight, subCurve, tangentArc, tangentC, type Cubic, type P2 } from '../src/sim/curve';
import { armsOf, demolish, emptyNetwork, pathOf, setControl, type Network } from '../src/sim/network';
import { build, commit, planRoute, type Draft } from '../src/sim/plan';
import { structures, troughs } from '../src/sim/profile';
import { reserveNetwork } from '../src/sim/space';
import { rng, Terrain } from '../src/sim/terrain';
import { starterNetwork } from '../src/sim/town';
import { History } from '../src/sim/history';
import { makeSave, parseSave } from '../src/save/format';

const T = new Terrain(7);
/** Level land, so that heights in these tests are easy to read. */
class Flat extends Terrain { override heightAt() { return 10; } }
const F = new Flat(1);
const line = (x0: number, z0: number, x1: number, z1: number) => [straight({ x: x0, z: z0 }, { x: x1, z: z1 })];
const draft = (d: Partial<Draft> & Pick<Draft, 'curves'>): Draft => ({ type: 'street', bridge: 'auto', start: { h: 0 }, end: { h: 0 }, midH: null, cross: 'join', ...d });
const codes = (net: Network, d: Draft, t: Terrain = F) => planRoute(net, t, d).issues.map((i) => i.code);
/** Plain checks rather than expect(), which is slow when called many thousands of times. */
function sound(net: Network) {
  const must = (ok: boolean, what: string) => { if (!ok) throw new Error(what); };
  for (const s of net.segs.values()) {
    const a = net.nodes.get(s.a)!, b = net.nodes.get(s.b)!;
    must(dist(s.c[0], a) < 1e-6 && dist(s.c[3], b) < 1e-6, `segment ${s.id} is not attached`);
    must(Math.abs(s.ys[0]! - a.y) < 1e-6 && Math.abs(s.ys[s.ys.length - 1]! - b.y) < 1e-6, `segment ${s.id} has a height step`);
    must(pathOf(s).length > 5, `segment ${s.id} is a sliver`);
  }
  for (const n of net.nodes.keys()) must(armsOf(net, n).length > 0, `node ${n} is an orphan`);
}

describe('curves', () => {
  it('moves evenly along the arc-length table', () => {
    const c = bend({ x: 0, z: 0 }, { x: 200, z: 0 }, { x: 100, z: 80 }), arc = new Arc(c);
    const pts = Array.from({ length: 21 }, (_, i) => evalC(c, arc.tAt((arc.length * i) / 20)));
    const gaps = pts.slice(1).map((p, i) => dist(p, pts[i]!));
    expect(Math.max(...gaps) / Math.min(...gaps)).toBeLessThan(1.03);
  });
  it('keeps the shape when split', () => {
    const c = bend({ x: 0, z: 0 }, { x: 200, z: 50 }, { x: 80, z: 90 }), p = subCurve(c, 0.3, 0.8);
    expect(dist(evalC(p, 0.5), evalC(c, 0.55))).toBeLessThan(1e-6);
  });
  it('makes tangent arcs that are round', () => {
    const c = tangentArc({ x: 0, z: 0 }, { x: 1, z: 0 }, { x: 100, z: 100 })!;
    expect(minRadius(c)).toBeGreaterThan(95);
    expect(minRadius(c)).toBeLessThan(105);
    expect(tangentC(c, 1).z).toBeCloseTo(1, 3);
    expect(tangentArc({ x: 0, z: 0 }, { x: 1, z: 0 }, { x: -100, z: 5 })).toBeNull();
  });
  it('fits a shaky finger stroke with a few smooth curves', () => {
    const raw: P2[] = Array.from({ length: 120 }, (_, i) => ({ x: i * 5 + Math.sin(i * 9) * 1.5, z: 120 * Math.sin(i / 20) + Math.cos(i * 7) * 1.5 }));
    const f = fitFreehand(raw, 8);
    expect(f.length).toBeGreaterThan(0);
    expect(f.length).toBeLessThan(9);
    f.slice(1).forEach((c, i) => {
      expect(dist(c[0], f[i]![3])).toBeLessThan(1e-9);
      const a = tangentC(f[i]!, 1), b = tangentC(c, 0);
      expect(a.x * b.x + a.z * b.z).toBeGreaterThan(0.999);
    });
    for (const p of raw) expect(Math.min(...f.flatMap((c) => Array.from({ length: 41 }, (_, i) => dist(evalC(c, i / 40), p))))).toBeLessThan(14);
  });
});

describe('land and heights', () => {
  it('is the same for the same seed', () => {
    expect(new Terrain(7).heightAt(123, 456)).toBe(T.heightAt(123, 456));
    expect(new Terrain(8).heightAt(123, 456)).not.toBe(T.heightAt(123, 456));
  });
  it('has river, sea, plain and hills', () => {
    expect(T.heightAt(0, T.riverZ(0))).toBeLessThan(-3);
    expect(T.heightAt(2900, 0)).toBeLessThan(-5);
    expect(T.heightAt(300, -300)).toBeGreaterThan(3);
    let top = 0;
    for (let x = -3000; x < -1500; x += 50) for (let z = -3000; z < 0; z += 50) top = Math.max(top, T.heightAt(x, z));
    expect(top).toBeGreaterThan(80);
  });
  it('bridges a river on its own', () => {
    const z = T.riverZ(0), n = build(emptyNetwork(), T, { curves: line(0, z - 260, 0, z + 260) });
    const kinds = structures(n, T).get([...n.segs.keys()][0]!)!.map((i) => i.kind);
    expect(kinds).toContain('bridge');
    expect(kinds).not.toContain('tunnel');
  });
  it('does not dig into river banks', () => {
    for (const x of [-1000, -800, -600, 0, 700]) {
      const z = T.riverZ(x), p = planRoute(emptyNetwork(), T, draft({ curves: line(x, z - 230, x + 20, z + 230) }));
      expect(p.structure.map((i) => i.kind)).not.toContain('tunnel');
    }
  });
  it('goes beneath a river bed when both ends are deep', () => {
    const z = T.riverZ(0), p = planRoute(emptyNetwork(), T, draft({ curves: line(0, z - 700, 0, z + 700), start: { h: -12 }, end: { h: -12 } }));
    expect(p.issues.filter((i) => i.level === 'block')).toEqual([]);
    expect(p.structure.map((i) => i.kind)).toEqual(['tunnel']);
  });
  it('accepts any height', () => {
    for (const h of [500, -300]) {
      const p = planRoute(emptyNetwork(), F, draft({ curves: line(0, 0, 400, 0), start: { h }, end: { h } }));
      expect(p.ok).toBe(true);
      expect(p.path.pts[0]!.y).toBeCloseTo(10.3 + h);
    }
  });
});

describe('building', () => {
  const cross = () => build(build(emptyNetwork(), F, { curves: line(-200, 0, 200, 0) }), F, { curves: line(0, -200, 0, 200) });

  it('makes a four-way junction at one level', () => {
    const n = cross();
    sound(n);
    expect(n.segs.size).toBe(4);
    expect([...n.nodes.keys()].filter((id) => armsOf(n, id).length === 4)).toHaveLength(1);
  });
  it('flies over a junction, and stacks three routes', () => {
    const over = commit(cross(), planRoute(cross(), F, draft({ curves: line(-300, -300, 300, 300), cross: 'over' })));
    sound(over);
    expect(over.segs.size).toBe(5);
    const p = planRoute(over, F, draft({ curves: line(-400, 250, 400, -250), cross: 'over' }));
    expect(p.ok).toBe(true);
    const n = commit(over, p);
    expect(n.segs.size).toBe(6);
    const top = Math.max(...[...n.segs.values()].at(-1)!.ys);
    expect(top).toBeGreaterThan(10.3 + 12.5);
    expect(structures(n, F).get([...n.segs.keys()].at(-1)!)!.some((i) => i.kind === 'bridge')).toBe(true);
  });
  it('clears every road it flies over, wherever the middle was set', () => {
    const two = commit(cross(), planRoute(cross(), F, draft({ curves: line(-300, -300, 300, 300), cross: 'over' })));
    for (let k = -40; k <= 40; k += 8) for (const midH of [null, 8, 13, 20]) {
      const p = planRoute(two, F, draft({ curves: [bend({ x: -300, z: 260 }, { x: 300, z: -260 }, { x: k, z: k / 2 })], cross: 'over', midH }));
      expect(p.issues.filter((i) => i.code === 'clearance')).toEqual([]);
      expect(p.crossings.length).toBeGreaterThan(1);
    }
  });
  it('passes under in a walled underpass, with the upper road on a bridge', () => {
    const p = planRoute(cross(), F, draft({ curves: line(-300, 60, 300, 90), cross: 'under' }));
    expect(p.ok).toBe(true);
    expect(p.structure.every((i) => i.kind === 'open')).toBe(true);
    const n = commit(cross(), p), st = structures(n, F), id = [...n.segs.keys()].at(-1)!, dug = troughs(n, st, F).get(id)!;
    expect(dug.length).toBe(1);
    for (const x of p.crossings) expect(x.s > dug[0]!.s0 && x.s < dug[0]!.s1).toBe(true);
    expect([...st].some(([k, iv]) => k !== id && iv.some((i) => i.kind === 'bridge'))).toBe(true);
  });
  it('uses a real tunnel only with earth above it, entered through a walled cutting', () => {
    const n = build(emptyNetwork(), F, { curves: line(-500, 0, 500, 0), midH: -16 }), st = structures(n, F), id = [...n.segs.keys()][0]!;
    const t = st.get(id)!.find((i) => i.kind === 'tunnel')!, dug = troughs(n, st, F).get(id)!;
    expect(dug.length).toBe(2);
    expect(dug[0]!.s1).toBeCloseTo(t.s0, 3);
    expect(dug[1]!.s0).toBeCloseTo(t.s1, 3);
    for (const p of pathOf([...n.segs.values()][0]!).pts) if (p.s > t.s0 + 2 && p.s < t.s1 - 2) expect((F as Terrain).heightAt(p.x, p.z) - p.y).toBeGreaterThan(7.2);
  });
  it('refuses a height gap that is neither a junction nor a bridge', () => {
    const one = build(emptyNetwork(), F, { curves: line(-200, 0, 200, 0) });
    const d = draft({ curves: line(0, -200, 0, 200), midH: 4 });
    expect(codes(one, d)).toContain('clearance');
    expect(planRoute(one, F, { ...d, cross: 'over' }).ok).toBe(true);
  });
  it('joins an existing junction instead of leaving a sliver', () => {
    const n = cross(), p = planRoute(n, F, draft({ curves: line(6, 4, 200, 150) }));
    expect(p.ok).toBe(true);
    const m = commit(n, p);
    sound(m);
    expect(m.segs.size).toBe(5);
    expect(Math.max(...[...m.nodes.keys()].map((id) => armsOf(m, id).length))).toBe(5);
  });
  it('trims a stub that runs just past a road', () => {
    const one = build(emptyNetwork(), F, { curves: line(-200, 0, 200, 0) });
    const m = build(one, F, { curves: line(0, -200, 0, 8) });
    sound(m);
    expect(m.segs.size).toBe(3);
  });
  it('splits every road it crosses, and one road crossed twice', () => {
    let n = emptyNetwork();
    for (const x of [-100, 0, 100]) n = build(n, F, { curves: line(x, -200, x, 200) });
    n = build(n, F, { curves: line(-200, 0, 200, 0) });
    sound(n);
    expect(n.segs.size).toBe(3 * 2 + 4);
    const base = build(emptyNetwork(), F, { curves: line(-300, 0, 300, 0) });
    const u: Cubic = bend({ x: -120, z: -100 }, { x: 120, z: -100 }, { x: 0, z: 120 });
    const twice = build(base, F, { curves: [u] });
    sound(twice);
    expect(twice.segs.size).toBe(3 + 3);
  });
  it('refuses tight curves, sharp angles, overlaps, stubs and leaving the city', () => {
    const one = build(emptyNetwork(), F, { curves: line(-200, 0, 200, 0) }), e = emptyNetwork();
    expect(codes(e, draft({ type: 'highway', curves: [bend({ x: 0, z: 0 }, { x: 100, z: 0 }, { x: 50, z: 50 })] }))).toContain('radius');
    expect(codes(one, draft({ curves: line(-200, -30, 200, 30) }))).toContain('angle');
    expect(codes(one, draft({ curves: line(-150, 5, 150, 5) }))).toContain('overlap');
    expect(codes(e, draft({ curves: line(0, 0, 5, 0) }))).toContain('short');
    expect(codes(e, draft({ curves: line(2900, 0, 3100, 0) }))).toContain('bounds');
  });
  it('warns about a steep slope but still allows it', () => {
    const p = planRoute(emptyNetwork(), F, draft({ curves: line(0, 0, 60, 0), end: { h: 20 } }));
    expect(p.ok).toBe(true);
    expect(p.issues.map((i) => i.code)).toEqual(['steep']);
  });
  it('refuses a level self-crossing but allows a climbing spiral', () => {
    const loop: P2[] = Array.from({ length: 80 }, (_, i) => { const a = (i / 79) * 7.6; return { x: 70 * Math.sin(a), z: 70 - 70 * Math.cos(a) + (a > 6 ? (a - 6) * 25 : 0) }; });
    const curves = fitFreehand(loop, 4);
    const flat = draft({ type: 'lane', curves });
    expect(codes(emptyNetwork(), flat)).toContain('self');
    const p = planRoute(emptyNetwork(), F, { ...flat, end: { h: 40 }, start: { h: 0 } });
    expect(p.issues.filter((i) => i.level === 'block')).toEqual([]);
  });
  it('continues a dead end smoothly without a junction', () => {
    const one = build(emptyNetwork(), F, { curves: line(-200, 0, 0, 0) }), end = [...one.nodes.values()].find((n) => n.x === 0)!;
    const c = tangentArc(end, { x: 1, z: 0 }, { x: 150, z: 80 })!;
    const n = build(one, F, { curves: [c], start: { h: 0, snap: { kind: 'node', id: end.id } } });
    sound(n);
    const [a, b] = armsOf(n, end.id);
    expect(a!.dx * b!.dx + a!.dz * b!.dz).toBeLessThan(-0.999);
  });
  it('demolishes one arm cleanly and undo restores it', () => {
    const n = cross(), h = new History<Network>(n), id = [...n.segs.keys()][0]!;
    h.push(demolish(n, [id]));
    sound(h.value);
    expect(h.value.nodes.size).toBe(4);
    expect(h.undo()).toBe(true);
    expect(h.value).toBe(n);
    h.redo();
    expect(h.value.segs.size).toBe(3);
  });
  it('keeps at least 30 undo steps', () => {
    const h = new History(0);
    for (let i = 1; i <= 60; i++) h.push(i);
    let k = 0;
    while (h.undo()) k++;
    expect(k).toBe(60);
  });
  it('reserves space by height as well as by area', () => {
    const n = commit(cross(), planRoute(cross(), F, draft({ curves: line(-300, -300, 300, 300), start: { h: 40 }, end: { h: 40 } })));
    const s = reserveNetwork(n, structures(n, F), F);
    expect(s.hit(150, 150, 5, 10, 30)).toBeUndefined();
    expect(s.hit(150, 150, 5, 10, 60)).toBeDefined();
    expect(s.hit(100, 0, 5, 10, 20)).toBeDefined();
  });
});

describe('random drawing', () => {
  it('stays sound over hundreds of random roads, saves and demolitions', () => {
    const r = rng(42), types = ['lane', 'street', 'avenue', 'ramp'] as const;
    let n = emptyNetwork(), built = 0;
    for (let i = 0; i < 500; i++) {
      const a = { x: r() * 1400 - 700, z: r() * 1400 - 700 }, b = { x: a.x + r() * 800 - 400, z: a.z + r() * 800 - 400 };
      const m = { x: (a.x + b.x) / 2 + r() * 160 - 80, z: (a.z + b.z) / 2 + r() * 160 - 80 };
      const nodes = [...n.nodes.values()], near = nodes[Math.floor(r() * nodes.length)];
      const snap = near && r() < 0.5 ? { kind: 'node' as const, id: near.id } : undefined;
      const from = snap ? near! : a;
      const p = planRoute(n, T, draft({
        type: types[Math.floor(r() * 4)]!, curves: [bend(from, b, m)], cross: (['join', 'over', 'under'] as const)[Math.floor(r() * 3)]!,
        start: { h: 0, ...(snap ? { snap } : {}) }, end: { h: r() < 0.3 ? r() * 40 - 20 : 0 }, midH: r() < 0.2 ? r() * 30 : null,
      }));
      expect(Number.isFinite(p.length + p.cost + p.maxSlope)).toBe(true);
      if (!p.ok) continue;
      n = commit(n, p);
      built++;
      if (r() < 0.15) n = demolish(n, [[...n.segs.keys()][Math.floor(r() * n.segs.size)]!]);
      sound(n);
      if ([...n.nodes.keys()].some((id) => armsOf(n, id).length > 6)) throw new Error('too many arms');
      structures(n, T);
    }
    expect(built).toBeGreaterThan(60);
    parseSave(JSON.parse(JSON.stringify(makeSave(n, 7, 'T'))));
  }, 30000);
});

describe('saves', () => {
  const net = build(emptyNetwork(), F, { curves: line(-200, 0, 200, 0) });
  it('survives a round trip exactly', () => {
    const r = parseSave(JSON.parse(JSON.stringify(makeSave(net, 7, 'Test'))));
    expect([...r.network.segs]).toEqual([...net.segs]);
    expect([...r.network.nodes]).toEqual([...net.nodes]);
    expect(r.network.nextId).toBe(net.nextId);
  });
  it('keeps junction control and traffic level, and still opens older saves', () => {
    const net = starterNetwork(new Terrain(7)), id = [...net.nodes.keys()][3]!, pack = (o: unknown) => JSON.parse(JSON.stringify(o));
    const ctl = { kind: 'signals', green: [35, 10], split: false, ban: ['1>2'] } as const, n = setControl(net, id, ctl);
    const r = parseSave(pack(makeSave(n, 7, 'T', 'busy')));
    expect(r.network.nodes.get(id)!.ctl).toEqual(ctl);
    expect(r.city.traffic.level).toBe('busy');
    const old = pack(makeSave(net, 7, 'T'));
    old.version = 1; delete old.cities[0].traffic;
    expect(parseSave(old).city.traffic.level).toBe('normal');
    const bad = pack(makeSave(n, 7, 'T'));
    bad.cities[0].network.nodes[3].ctl.green = [1e9];
    expect(() => parseSave(bad)).toThrow('damaged');
  });
  it('refuses foreign, newer and damaged files with a clear message', () => {
    expect(() => parseSave(null)).toThrow('not a City World');
    expect(() => parseSave({ ...makeSave(net, 7, 'T'), version: 99 })).toThrow('newer');
    const bad = JSON.parse(JSON.stringify(makeSave(net, 7, 'T')));
    bad.cities[0].network.segs[0].a = 999;
    expect(() => parseSave(bad)).toThrow('damaged');
  });
});
