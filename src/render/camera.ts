import * as THREE from 'three';
import { clamp, lerp } from '../sim/curve';
import type { Terrain } from '../sim/terrain';
import type { V3 } from './geo';

const REACH = 3600;
export interface Pose { x: number; z: number; dist: number; yaw: number; pitch: number }

/** Orbit camera around a point on the ground, eased towards its goal. */
export class Rig {
  readonly cam = new THREE.PerspectiveCamera(38, 1, 1, 30000);
  readonly target = new THREE.Vector3();
  goal: Pose = { x: 560, z: -120, dist: 620, yaw: 0.5, pitch: 0.62 };
  private cur: Pose = { ...this.goal };
  private y = 10;
  flat = false;
  private keep = { yaw: 0.5, pitch: 0.62 };
  w = 1; h = 1;
  instant = false;

  constructor(private terrain: Terrain) { this.y = Math.max(0, terrain.heightAt(this.goal.x, this.goal.z)); }
  get dist(): number { return this.cur.dist; }
  get yaw(): number { return this.cur.yaw; }
  /** Metres covered by one CSS pixel at the centre of the view. */
  get metresPerPixel(): number { return (2 * this.cur.dist * Math.tan((this.cam.fov * Math.PI) / 360)) / this.h; }

  setTerrain(t: Terrain): void { this.terrain = t; }
  resize(w: number, h: number): void { this.w = w; this.h = h; this.cam.aspect = w / h; this.cam.fov = w < h ? 46 : 38;
    // On a tall screen the panel covers the bottom, so the map centre sits a little higher.
    if (w < h) this.cam.setViewOffset(w, h, 0, Math.round(h * 0.1), w, h); else this.cam.clearViewOffset();
    this.cam.updateProjectionMatrix(); }
  setFlat(on: boolean): void {
    if (on === this.flat) return;
    this.flat = on;
    if (on) { this.keep = { yaw: this.goal.yaw, pitch: this.goal.pitch }; this.goal.pitch = Math.PI / 2 - 0.002; this.goal.yaw = 0; } else Object.assign(this.goal, this.keep);
  }
  jump(p: Partial<Pose>): void { Object.assign(this.goal, p); this.cur = { ...this.goal }; this.y = Math.max(0, this.terrain.heightAt(this.goal.x, this.goal.z)); }
  /** Drags the ground by a number of pixels. */
  pan(dx: number, dy: number): void {
    const m = this.metresPerPixel, c = Math.cos(this.goal.yaw), s = Math.sin(this.goal.yaw), f = (dy * m) / Math.max(0.35, Math.sin(this.cur.pitch));
    this.goal.x = clamp(this.goal.x - dx * m * c - f * s, -REACH, REACH);
    this.goal.z = clamp(this.goal.z + dx * m * s - f * c, -REACH, REACH);
  }
  /** Zooms while keeping the ground under the pointer still. */
  zoom(k: number, sx: number, sy: number): void {
    const d = clamp(this.goal.dist * k, 28, 6500), r = d / this.goal.dist;
    const g = this.ground(sx, sy);
    this.goal.dist = d;
    if (g) { this.goal.x = clamp(g.x + (this.goal.x - g.x) * r, -REACH, REACH); this.goal.z = clamp(g.z + (this.goal.z - g.z) * r, -REACH, REACH); }
  }
  turn(dyaw: number, dpitch: number): void {
    this.goal.yaw += dyaw;
    if (!this.flat) this.goal.pitch = clamp(this.goal.pitch + dpitch, 0.16, 1.5);
  }
  update(dt: number): boolean {
    const k = this.instant ? 1 : 1 - Math.exp(-dt * 13), c = this.cur, g = this.goal;
    const before = c.x + c.z * 3 + c.dist * 7 + c.yaw * 1e3 + c.pitch * 1e3;
    c.x = lerp(c.x, g.x, k); c.z = lerp(c.z, g.z, k); c.yaw = lerp(c.yaw, g.yaw, k); c.pitch = lerp(c.pitch, g.pitch, k);
    c.dist = Math.exp(lerp(Math.log(c.dist), Math.log(g.dist), k));
    const ground = Math.max(0, this.terrain.heightAt(c.x, c.z));
    this.y = lerp(this.y, ground, this.instant ? 1 : 1 - Math.exp(-dt * 6));
    this.target.set(c.x, this.y, c.z);
    const r = Math.cos(c.pitch) * c.dist, e = this.cam.position;
    e.set(c.x + Math.sin(c.yaw) * r, this.y + Math.sin(c.pitch) * c.dist, c.z + Math.cos(c.yaw) * r);
    e.y = Math.max(e.y, this.terrain.heightAt(e.x, e.z) + 4);
    this.cam.up.set(-Math.sin(c.yaw), c.pitch > 1.45 ? 0 : 1, -Math.cos(c.yaw));
    if (c.pitch <= 1.45) this.cam.up.set(0, 1, 0);
    this.cam.lookAt(this.target);
    this.cam.near = Math.max(0.8, c.dist * 0.03); this.cam.far = Math.max(9000, c.dist * 5 + 6000);
    this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    return Math.abs(before - (c.x + c.z * 3 + c.dist * 7 + c.yaw * 1e3 + c.pitch * 1e3)) > 0.01;
  }
  private ray(sx: number, sy: number): THREE.Ray {
    const p = new THREE.Vector3((sx / this.w) * 2 - 1, 1 - (sy / this.h) * 2, 0.5).unproject(this.cam);
    return new THREE.Ray(this.cam.position.clone(), p.sub(this.cam.position).normalize());
  }
  /** Where a screen point meets the land or water. */
  ground(sx: number, sy: number): V3 | null {
    const r = this.ray(sx, sy), at = (t: number) => { const x = r.origin.x + r.direction.x * t, z = r.origin.z + r.direction.z * t; return r.origin.y + r.direction.y * t - Math.max(0, this.terrain.heightAt(x, z)); };
    let a = 0, step = Math.max(2, this.cur.dist * 0.03);
    for (let i = 0; i < 260; i++) {
      const b = a + step;
      if (at(b) <= 0) {
        let lo = a, hi = b;
        for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (at(m) > 0) lo = m; else hi = m; }
        const p = r.at(hi, new THREE.Vector3());
        return { x: p.x, y: p.y, z: p.z };
      }
      a = b;
      if (a > 20000) break;
      step *= 1.012;
    }
    return null;
  }
  /** Where a screen point meets a level plane, so raised handles stay under the finger. */
  plane(sx: number, sy: number, y: number): V3 | null {
    const r = this.ray(sx, sy);
    if (Math.abs(r.direction.y) < 0.02) return null;
    const t = (y - r.origin.y) / r.direction.y;
    if (t <= 0 || t > 20000) return null;
    return { x: r.origin.x + r.direction.x * t, y, z: r.origin.z + r.direction.z * t };
  }
  private readonly tmp = new THREE.Vector3();
  project(p: V3): { x: number; y: number; front: boolean } {
    const v = this.tmp.set(p.x, p.y, p.z).project(this.cam);
    return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h, front: v.z < 1 && v.z > -1 };
  }
}
