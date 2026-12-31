import * as THREE from 'three';
import { expect, test } from 'vitest';
import { carve, Land } from '../src/render/land';
import { Game } from '../src/game';
import { pathAt, pathOf, emptyNetwork } from '../src/sim/network';
import { Terrain } from '../src/sim/terrain';

test.each([4000, 9000, 14000])('the river has no gaps seen from %i m up', (height) => {
  const terrain = new Terrain(7), land = new Land(terrain, { net: emptyNetwork(), structures: new Map(), troughs: new Map(), terrain });
  const eye = new THREE.Vector3(-1500, height, 0);
  for (let i = 0; i < 400 && (i < 3 || land.busy); i++) land.update(eye, 1.9, 1000);
  land.group.updateMatrixWorld(true);
  const shown = land.group.children.filter((m) => m.visible && (m as THREE.Mesh).geometry.index) as THREE.Mesh[];
  const ray = new THREE.Raycaster(), dry: number[] = [];
  for (let x = -7000; x < 1800; x += 40) {
    ray.set(new THREE.Vector3(x, 5000, terrain.riverZ(x)), new THREE.Vector3(0, -1, 0));
    // Water is flat at height 0, so the river shows wherever the ground there is lower.
    const y = ray.intersectObjects(shown.filter((m) => !m.geometry.getAttribute('depth')))[0]?.point.y ?? 99;
    if (y >= 0) dry.push(x);
  }
  expect(dry).toEqual([]);
  console.log(height, 'tiles', shown.length);
});

test('ground stays below the surface of steep roads', () => {
  const g = new Game(7), high: string[] = [];
  g.clearRoads();
  for (let k = 0; k < 6; k++) {
    const a = { x: -2750, z: 1300 + k * 90 }, b = { x: -2450, z: 1310 + k * 90 }, mid = (f: number) => ({ x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f });
    const p = g.plan({ type: 'street', bridge: 'auto', curves: [[a, mid(1 / 3), mid(2 / 3), b]], start: { h: 0 }, end: { h: 0 }, midH: null, cross: 'join' });
    if (p.ok) g.build(p);
  }
  expect(g.net.segs.size).toBeGreaterThan(3);
  let seen = 0;
  const n = 61, cell = 192 / 28;
  for (const s of g.net.segs.values()) {
    const path = pathOf(s), x0 = path.minX - 20, z0 = (path.minZ + path.maxZ) / 2 - (n / 2) * cell, h = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[j * n + i] = g.terrain.heightAt(x0 + i * cell, z0 + j * cell);
    carve(h, new Float32Array(n * n), n, x0, z0, cell, g);
    for (let d = 3; d < path.length - 3; d++) {
      const iv = g.structures.get(s.id)!.find((i) => d <= i.s1)!;
      // Between retaining walls the ground is cut open instead.
      if (iv.kind !== 'open' || g.troughs.get(s.id)?.some((r) => d > r.s0 - 1 && d < r.s1 + 1)) continue;
      seen++;
      for (const o of [-3, 0, 3]) {
        const q = pathAt(path, d), u = (q.x - q.tz * o - x0) / cell, v = (q.z + q.tx * o - z0) / cell, i = Math.floor(u), j = Math.floor(v), f = u - i, e = v - j;
        const y = (h[j * n + i]! * (1 - f) + h[j * n + i + 1]! * f) * (1 - e) + (h[(j + 1) * n + i]! * (1 - f) + h[(j + 1) * n + i + 1]! * f) * e;
        if (y > q.y - 0.05) high.push(`${s.id} at ${d}: ${(y - q.y).toFixed(2)}`);
      }
    }
  }
  expect(high).toEqual([]);
  expect(seen).toBeGreaterThan(300);
});
