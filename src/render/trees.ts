import * as THREE from 'three';
import { halfWidth, ROAD_TYPES } from '../sim/roadTypes';
import { pathAt, pathOf } from '../sim/network';
import { kindAt } from '../sim/profile';
import { noise, rng } from '../sim/terrain';
import { circlesOf, urbanAt, woodAt } from '../sim/town';
import { zoneAt } from '../sim/zones';
import { Space } from '../sim/space';
import type { Box, Game } from '../game';
import { GLSL, useShared } from './env';

const TILE = 256;
interface Tile { x: number; z: number; near: THREE.InstancedMesh; far: THREE.InstancedMesh; dirty: boolean; used: number }

function treeGeometry(detail: boolean): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], shade: number[] = [];
  const r = rng(77), v = new THREE.Vector3();
  const blob = (cx: number, cy: number, cz: number, rad: number, squash: number, d: number) => {
    const g = new THREE.IcosahedronGeometry(1, d), p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const k = 0.82 + 0.36 * noise(v.x * 2.6 + cx * 3 + 9, v.y * 2.6 + v.z * 2.1 + 9, 5);
      pos.push(cx + v.x * rad * k, cy + v.y * rad * squash * k, cz + v.z * rad * k);
      nor.push(v.x, v.y * 0.8 + 0.35, v.z);
      shade.push(0.62 + 0.38 * Math.max(0, Math.min(1, (v.y + 1) / 2 + (cy - 5) * 0.06)));
    }
  };
  if (detail) {
    const c = new THREE.CylinderGeometry(0.16, 0.3, 3.4, 5, 1, true).toNonIndexed(), p = c.getAttribute('position'), n = c.getAttribute('normal');
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i) + 1.6, p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); shade.push(-1); }
    blob(0, 5.2, 0, 2.1, 0.9, 1);
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + r() * 0.6; blob(Math.cos(a) * (1.5 + r() * 0.7), 3.7 + r() * 2.9, Math.sin(a) * (1.5 + r() * 0.7), 1 + r() * 0.6, 0.75, 0); }
  } else blob(0, 4.6, 0, 3, 1.05, 0);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('shade', new THREE.Float32BufferAttribute(shade, 1));
  return g;
}

/** Woods, scattered trees and street trees. Tiles are planted as the camera approaches. */
export class Trees {
  readonly group = new THREE.Group();
  private readonly tiles = new Map<string, Tile>();
  private readonly nearGeo = treeGeometry(true);
  private readonly farGeo = treeGeometry(false);
  private readonly mat: THREE.Material;
  private built = new Space();
  private frame = 0;
  busy = true;
  constructor(private readonly game: Game) {
    const m = new THREE.MeshLambertMaterial();
    m.onBeforeCompile = (s) => {
      useShared(s);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float shade; varying float vS; varying vec3 vP; uniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvS=shade; vP=position+instanceMatrix[3].xyz;
        transformed.xz+=step(0.,shade)*sin(uTime*1.3+instanceMatrix[3].x*.3+position.y)*.035*position.y*.4;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vS; varying vec3 vP;${GLSL}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        if(vS<0.) diffuseColor.rgb=vec3(.16,.115,.075); else { float n=texture2D(uNoise,vP.xy*.13+vP.z*.11).b*.6+texture2D(uNoise,vP.zy*.31).a*.4; diffuseColor.rgb*=vS*(.55+.9*n); }`);
    };
    this.mat = m;
    this.settle();
  }
  private settle(): void { this.built = new Space(); for (const b of this.game.buildings) if (b.plan) for (const c of circlesOf(b)) this.built.add({ owner: b.id, ...c, r: c.r + 1.5, y0: 0, y1: 1 }); else this.built.add({ owner: b.id, x: b.x, z: b.z, r: Math.hypot(b.w, b.d) / 2, y0: 0, y1: 1 }); }
  /** `grown` when buildings have come or gone. */
  sync(dirty: Box[], grown = false): void {
    if (grown) this.settle();
    for (const t of this.tiles.values()) if (dirty.some((b) => b.x0 < t.x + TILE && b.x1 > t.x && b.z0 < t.z + TILE && b.z1 > t.z)) t.dirty = true;
    this.busy = true;
  }
  private plant(tx: number, tz: number, old?: Tile): Tile {
    const { terrain, space, standing, net, structures, seed, zones } = this.game, r = rng(((tx * 73856093) ^ (tz * 19349663) ^ seed) >>> 0);
    const spots: [number, number, number, number, number][] = [];
    for (let i = 0; i < 400; i++) {
      const x = tx + r() * TILE, z = tz + r() * TILE, a = r(), size = 0.85 + r() * 0.75, tint = r();
      const wood = woodAt(x, z, seed), u = urbanAt(x, z);
      const y = terrain.heightAt(x, z);
      const density = u > 0.02 ? 0.42 * (1 - u * 0.5) : wood > 0.56 ? 0.95 : wood > 0.5 ? 0.3 : y > 24 ? 0.24 : 0.045;
      if (a > density || y < 3.8 || y > 210) continue;
      if (Math.abs(terrain.heightAt(x + 4, z) - y) > 2.6 || (a > 0.02 && zoneAt(zones, x, z) === 'farm')) continue;
      if (space.hit(x, z, 2.6, y - 1, y + 7) || this.built.hit(x, z, 1.4, 0, 1)) continue;
      spots.push([x, y - 0.2, z, size, tint]);
    }
    // Street trees along avenues.
    for (const seg of net.segs.values()) {
      const t = ROAD_TYPES[seg.type];
      if (t.kind !== 'avenue') continue;
      const p = pathOf(seg), iv = structures.get(seg.id)!;
      if (p.minX > tx + TILE || p.maxX < tx || p.minZ > tz + TILE || p.maxZ < tz) continue;
      for (let s = 27, k = 0; s < p.length - 24; s += 12, k++) {
        const q = pathAt(p, s);
        if (kindAt(iv, s) !== 'open' || (seg.toll && Math.abs(s - seg.toll.at * p.length) < 9)) continue;
        for (const o of [-halfWidth(seg.type) + 0.9, halfWidth(seg.type) - 0.9]) {
          const x = q.x - q.tz * o, z = q.z + q.tx * o;
          if (x >= tx && x < tx + TILE && z >= tz && z < tz + TILE && !space.hit(x, z, 0.2, q.y + 0.5, q.y + 7, seg.id) && !standing.hit(x, z, 0.8, q.y + 0.5, q.y + 7)) spots.push([x, q.y, z, 0.72 + ((k * 7) % 5) * 0.03, 0.4]);
        }
        if (t.median) { const x = q.x, z = q.z; if (x >= tx && x < tx + TILE && z >= tz && z < tz + TILE && !space.hit(x, z, 0.2, q.y + 0.5, q.y + 4, seg.id) && !standing.hit(x, z, 0.8, q.y + 0.5, q.y + 7)) spots.push([x, q.y - 0.3, z, 0.4, 0.8]); }
      }
    }
    if (old) this.drop(old);
    const make = (geo: THREE.BufferGeometry) => {
      const o = new THREE.InstancedMesh(geo, this.mat, Math.max(1, spots.length)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
      spots.forEach(([x, y, z, s, tint], i) => {
        q.setFromAxisAngle(up, tint * 17);
        o.setMatrixAt(i, m.compose(new THREE.Vector3(x - tx, y, z - tz), q, new THREE.Vector3(s, s * (0.9 + tint * 0.35), s)));
        o.setColorAt(i, c.setHSL(0.2 + tint * 0.075, 0.46 - tint * 0.1, 0.15 + tint * 0.06));
      });
      o.count = spots.length;
      o.position.set(tx, 0, tz);
      o.computeBoundingSphere();
      this.group.add(o);
      return o;
    };
    const near = make(this.nearGeo), far = make(this.farGeo);
    near.castShadow = near.receiveShadow = far.castShadow = true;
    return { x: tx, z: tz, near, far, dirty: false, used: this.frame };
  }
  private drop(t: Tile): void { for (const o of [t.near, t.far]) { o.removeFromParent(); o.dispose(); } }

  update(eye: THREE.Vector3, target: THREE.Vector3, range: number, nearRange: number, budget: number): void {
    this.frame++;
    this.busy = false;
    const until = performance.now() + budget, R = Math.ceil(range / TILE);
    for (const t of this.tiles.values()) t.near.visible = t.far.visible = false;
    const cx = Math.floor((eye.x * 0.4 + target.x * 0.6) / TILE), cz = Math.floor((eye.z * 0.4 + target.z * 0.6) / TILE);
    for (let ring = 0; ring <= R; ring++) for (let i = -ring; i <= ring; i++) for (let j = -ring; j <= ring; j++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== ring) continue;
      const tx = (cx + i) * TILE, tz = (cz + j) * TILE, k = `${tx},${tz}`;
      if (Math.hypot(tx + TILE / 2 - target.x, tz + TILE / 2 - target.z) > range + TILE) continue;
      let t = this.tiles.get(k);
      if (!t || t.dirty) {
        if (performance.now() < until) this.tiles.set(k, (t = this.plant(tx, tz, t))); else this.busy = true;
      }
      if (!t) continue;
      t.used = this.frame;
      const near = Math.hypot(tx + TILE / 2 - eye.x, tz + TILE / 2 - eye.z, eye.y - t.near.boundingSphere!.center.y) < nearRange;
      t.near.visible = near; t.far.visible = !near;
    }
    for (const [k, t] of this.tiles) if (this.frame - t.used > 600) { this.drop(t); this.tiles.delete(k); }
  }
}
