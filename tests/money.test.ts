import { describe, expect, test } from 'vitest';
import { Game } from '../src/game';
import { makeSave, parseSave } from '../src/save/format';
import { straight } from '../src/sim/curve';
import { GOALS, Money, net, START, TRIPS, type Facts } from '../src/sim/money';
import type { Draft } from '../src/sim/plan';

const draft = (z = 1500, type: Draft['type'] = 'street'): Draft => ({ type, bridge: 'auto', curves: [straight({ x: -2600, z }, { x: -2200, z })], start: { h: 0 }, end: { h: 0 }, midH: null, cross: 'join' });
const rich = () => new Game(7, undefined, undefined, undefined, undefined, 'challenge');
const facts = (f: Partial<Facts> = {}): Facts => ({ people: 0, jobs: 0, arrived: 0, metres: 0, seconds: 0, tolls: 0, roads: 0, villages: [0, 0, 0], towers: 0, full: true, ...f });

describe('money', () => {
  test('building costs its price, demolishing pays back part, undo pays back all', () => {
    const g = rich(), p = g.plan(draft());
    expect(g.balance).toBe(START);
    expect(g.build(p)).toBe(true);
    expect(g.balance).toBeCloseTo(START - p.cost, 2);
    const id = [...g.net.segs.values()].filter((s) => s.own).map((s) => s.id);
    g.demolish(id);
    expect(g.balance).toBeCloseTo(START - p.cost * 0.25, 2);
    g.undo(); expect(g.balance).toBeCloseTo(START - p.cost, 2);
    g.undo(); expect(g.balance).toBe(START);
  });
  test('roads that came with the city pay back nothing', () => {
    const g = rich();
    g.clearRoads();
    expect(g.balance).toBe(START);
  });
  test('a city without the money builds nothing, and sandbox always builds', () => {
    const g = rich(), n = g.net;
    g.money.earned = 1000;
    expect(g.build(g.plan(draft()))).toBe(false);
    expect(g.net).toBe(n);
    g.money.on = false;
    expect(g.build(g.plan(draft()))).toBe(true);
    expect(g.balance).toBe(1000);
  });
  test('widening costs the difference and narrowing pays part of it back', () => {
    const g = rich();
    g.build(g.plan(draft(1500, 'avenue')));
    const s = [...g.net.segs.values()].find((q) => q.own)!, was = g.balance;
    expect(g.retype({ ...g.net, segs: new Map(g.net.segs).set(s.id, { ...s, type: 'avenue6' }) })).toBe(true);
    const wide = was - g.balance;
    expect(wide).toBeGreaterThan(0);
    g.retype({ ...g.net, segs: new Map(g.net.segs).set(s.id, s) });
    expect(was - g.balance).toBeCloseTo(wide * 0.25, 0);
  });
  test('only trips that arrive pay, and books close each month', () => {
    const m = new Money(true);
    m.step(facts());
    m.step(facts({ arrived: 2, tolls: 50 }));
    expect(m.now.trips).toBe(2 * 20 * TRIPS);
    expect(m.now.tolls).toBe(50 * TRIPS);
    for (let i = 0; i < 58; i++) m.step(facts({ arrived: 2, tolls: 50 }));
    expect(m.month).toBe(2);
    expect(m.earned).toBeCloseTo(START + net(m.last!), 2);
  });
  test('a goal pays once', () => {
    const m = new Money(true);
    expect(m.step(facts({ towers: 1 })).map((g) => g.id)).toEqual(['tower']);
    expect(m.step(facts({ towers: 2 }))).toEqual([]);
    expect(m.earned).toBe(START + GOALS.find((g) => g.id === 'tower')!.prize);
  });
  test('the starter city earns more than it costs, and its books survive saving', () => {
    const g = rich(), won: string[] = [];
    g.onGoals = (w) => won.push(...w.map((x) => x.id));
    g.traffic.rate = 90;
    for (let i = 0; i < 2400; i++) g.step();
    const n = net(g.money.last!);
    expect(n).toBeGreaterThan(5e5);
    expect(n).toBeLessThan(1e7);
    expect(won).toEqual([]);
    const r = parseSave(JSON.parse(JSON.stringify(makeSave(g.net, 7, 'x', 'normal', g.zones, g.growth.save(), g.traffic.takingsNow, { on: true, books: g.books }))));
    const b = new Game(7, r.network, r.zones, r.city.growth, r.city.takings, r.save.mode, r.city.money);
    expect(b.money.on).toBe(true);
    expect(b.balance).toBeCloseTo(g.balance, 2);
  });
});
