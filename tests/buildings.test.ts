import { expect, it } from 'vitest';
import { design } from '../src/render/architect';
import { Mesh } from '../src/render/shapes';
import { bend } from '../src/sim/curve';
import { emptyNetwork } from '../src/sim/network';
import { planRoute } from '../src/sim/plan';
import { CITY_HALF, inside, Terrain } from '../src/sim/terrain';
import type { Building, BuildingKind } from '../src/sim/town';

const land = { heightAt: () => 6 } as unknown as Terrain;
const KINDS: BuildingKind[] = ['house', 'shop', 'flats', 'office', 'tower', 'shed'];
const one = (kind: BuildingKind, seed: number, h: number): Building => ({ id: 1, kind, x: 50, z: 60, y: 5, rot: seed * 6, w: 20, d: 15, h, seed });
const shape = (b: Building, detailed: boolean) => { const m = new Mesh(); design(b, land, m, detailed ? m : null); return m.build(0, 0); };

it('designs sound, repeatable shapes of every kind, with more detail close up', () => {
  for (const kind of KINDS) for (let i = 0; i < 40; i++) {
    const b = one(kind, (i + 0.5) / 40, kind === 'tower' ? 110 : kind === 'house' ? 3.4 : 22), far = shape(b, false), near = shape(b, true);
    for (const g of [far, near]) {
      const p = g.getAttribute('position'), idx = g.getIndex()!;
      expect(Array.from(p.array).every(Number.isFinite)).toBe(true);
      expect(Math.max(...Array.from(idx.array))).toBeLessThan(p.count);
      g.computeBoundingBox();
      const bb = g.boundingBox!;
      expect(Math.hypot(bb.max.x - bb.min.x, bb.max.z - bb.min.z)).toBeLessThan(60);
      expect(bb.min.y).toBeGreaterThan(2);
    }
    expect(near.getIndex()!.count).toBeGreaterThanOrEqual(far.getIndex()!.count);
    expect(Array.from(shape(b, true).getAttribute('position').array)).toEqual(Array.from(near.getAttribute('position').array));
  }
});
it('gives buildings of one kind different shapes', () => {
  for (const kind of ['house', 'flats', 'office', 'tower'] as const) expect(new Set(Array.from({ length: 30 }, (_, i) => shape(one(kind, (i + 0.5) / 30, 60), false).getAttribute('position').count)).size).toBeGreaterThan(3);
});
it('allows roads right up to the city edge', () => {
  const T = new Terrain(7), a = { x: -2600, z: 200 }, far = inside({ x: -5200, z: 380 });
  expect(Math.abs(far.x)).toBeLessThan(CITY_HALF);
  const p = planRoute(emptyNetwork(), T, { type: 'highway', bridge: 'auto', curves: [bend(a, far, { x: -2790, z: 290 })], start: { h: 0 }, end: { h: 0 }, midH: null, cross: 'join' });
  expect(p.issues.map((i) => i.code)).not.toContain('bounds');
});
