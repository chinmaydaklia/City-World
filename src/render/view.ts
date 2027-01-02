import * as THREE from 'three';
import type { Box, Game, What } from '../game';
import { Buildings } from './buildings';
import { Rig, type Pose } from './camera';
import { Flow } from './flow';
import { Signals } from './signals';
import { Tolls } from './tolls';
import { Vehicles } from './vehicles';
import type { Vehicle } from '../sim/traffic';
import { Env, type TimeOfDay } from './env';
import { Holes } from './holes';
import { Land } from './land';
import { Preview } from './preview';
import { Roads } from './roads';
import { Trees } from './trees';
import { U } from './env';
import { ZoneMap } from './zones';
import type { Zones } from '../sim/zones';

export type Quality = 'low' | 'medium' | 'high';
const SET: Record<Quality, { ratio: number; shadow: number; detail: number; trees: number; near: number; fine: number; cars: number }> = {
  low: { ratio: 1, shadow: 0, detail: 1.3, trees: 500, near: 160, fine: 220, cars: 70 },
  medium: { ratio: 1.5, shadow: 1536, detail: 1.9, trees: 950, near: 300, fine: 420, cars: 130 },
  high: { ratio: 2, shadow: 2048, detail: 2.4, trees: 1500, near: 480, fine: 800, cars: 220 },
};

/** Owns the renderer and everything drawn for one city. */
export class View {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly env: Env;
  readonly rig: Rig;
  private land!: Land; private roads!: Roads; private buildings!: Buildings; private trees!: Trees;
  preview!: Preview;
  private zones!: ZoneMap;
  /** Whether painted zones are shown on the ground. */
  showZones = false;
  private standing = 0; private clock = 0;
  quality: Quality = 'medium';
  /** Lowered automatically when frames take too long. */
  private scale = 1;
  private slow = 0; private fast = 0;
  /** Seconds of smooth running needed before sharpening again. Doubles when that proves too much. */
  private patience = 12; private since = 99;
  fps = 60;
  showTunnels = false;
  private city: THREE.Group | null = null;
  private readonly holes = new Holes();
  private readonly vehicles = new Vehicles();
  private readonly signals = new Signals();
  private readonly tolls = new Tolls();
  readonly flow = new Flow();
  /** How far the simulation is into its next step, 0 to 1, and how fast it runs. */
  part = 1; running = 1;
  /** The vehicle whose trip is shown. */
  watched: Vehicle | null = null;
  private lastShadow = '';
  private frames = 0;

  constructor(readonly canvas: HTMLCanvasElement, private game: Game) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.env = new Env(this.scene, this.renderer);
    this.rig = new Rig(game.terrain);
    this.scene.add(this.rig.cam, this.vehicles.group, this.signals.mesh, this.tolls.group, this.flow.group);
    this.load(game);
    this.setQuality('medium');
  }
  load(game: Game): void {
    this.game = game;
    this.zones?.dispose(); this.zones = new ZoneMap(game);
    if (this.city) { this.scene.remove(this.city); this.city.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); }
    this.city = new THREE.Group();
    this.land = new Land(game.terrain, game); this.roads = new Roads(game); this.buildings = new Buildings(game); this.trees = new Trees(game); this.preview = new Preview(game.terrain);
    this.city.add(this.land.group, this.roads.group, this.roads.ghosts, this.buildings.group, this.trees.group, this.preview.group);
    this.scene.add(this.city);
    this.holes.set(this.roads.holes);
    this.rig.setTerrain(game.terrain);
    game.onChange((d, what) => { if (this.game === game) this.sync(d, what); });
    this.lastShadow = '';
  }
  /** Shows zones as they are being painted, before they count. */
  draftZones(z: Zones): void { this.zones.show(z); }
  private sync(dirty: Box[], what: What): void {
    if (what === 'zones') { this.zones.show(this.game.zones); this.trees.sync(dirty); return; }
    if (what === 'buildings') { this.buildings.grow(this.rig.cam.position, SET[this.quality].fine); if (dirty.length) this.trees.sync(dirty, true); return; }
    this.land.setRoads(this.game, dirty); this.roads.sync(); this.holes.refresh(); this.buildings.sync(); this.trees.sync(dirty);
    this.lastShadow = '';
  }
  setQuality(q: Quality): void {
    this.quality = q;
    this.scale = 1;
    const s = SET[q], sun = this.env.sun;
    this.renderer.shadowMap.enabled = s.shadow > 0;
    sun.castShadow = s.shadow > 0;
    sun.shadow.map?.dispose(); sun.shadow.map = null;
    sun.shadow.mapSize.set(s.shadow || 512, s.shadow || 512);
    this.scene.traverse((o) => { if (o instanceof THREE.Mesh) (o.material as THREE.Material).needsUpdate = true; });
    this.lastShadow = '';
    this.resize();
  }
  setTime(t: TimeOfDay, instant = false): void { this.env.set(t, instant); this.lastShadow = ''; }
  resize(): void {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, SET[this.quality].ratio) * this.scale);
    this.renderer.setSize(w, h, false);
    this.rig.resize(w, h);
  }
  get pixelRatio(): number { return this.renderer.getPixelRatio(); }

  private shadows(): void {
    const sun = this.env.sun, c = sun.shadow.camera, t = this.rig.target, half = Math.min(1500, Math.max(90, this.rig.dist * 0.85));
    const texel = (half * 2) / sun.shadow.mapSize.x, snap = Math.max(texel * 4, half * 0.08);
    const x = Math.round(t.x / snap) * snap, z = Math.round(t.z / snap) * snap, size = Math.pow(1.12, Math.ceil(Math.log(half) / Math.log(1.12)));
    const key = `${x.toFixed(1)},${z.toFixed(1)},${size.toFixed(1)}`;
    const want = key !== this.lastShadow || this.env.moving || this.land.busy || this.trees.busy || this.buildings.busy;
    if (!want || (this.frames % 3 && this.lastShadow !== '')) return;
    this.lastShadow = key;
    const y = Math.max(0, this.game.terrain.heightAt(x, z)), far = size * 2 + 900;
    sun.target.position.set(x, y, z);
    sun.position.set(x, y, z).addScaledVector(this.sunDir(), size + 450);
    sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
    c.left = c.bottom = -size; c.right = c.top = size; c.near = 1; c.far = far;
    c.updateProjectionMatrix();
    sun.shadow.normalBias = texel * 1.6;
    this.renderer.shadowMap.needsUpdate = true;
  }
  private readonly dir = new THREE.Vector3();
  private sunDir(): THREE.Vector3 { return this.dir.copy((this.env.sky.material as THREE.ShaderMaterial).uniforms['uSunDir']!.value as THREE.Vector3); }

  /** Draws one frame. dt is in seconds. */
  frame(dt: number, draw = true): void {
    this.frames++;
    const s = SET[this.quality];
    const moved = this.rig.update(Math.min(dt, 0.1));
    this.env.update(Math.min(dt, 0.1), this.rig.dist);
    const eye = this.rig.cam.position, budget = moved ? 4 : 9;
    this.land.update(eye, s.detail, budget);
    this.trees.group.visible = this.rig.dist < 2600;
    if (this.trees.group.visible) this.trees.update(eye, this.rig.target, Math.min(s.trees * 1.8, s.trees + this.rig.dist * 0.4), s.near, budget);
    this.clock += Math.min(dt, 0.1) * this.running;
    this.buildings.update(eye, s.fine * this.scale, draw ? budget * 0.6 : 50, this.game.now + this.part / 10, this.clock);
    if (this.buildings.version !== this.standing || (this.buildings.rising && this.running && this.frames % 50 === 0)) { this.standing = this.buildings.version; this.lastShadow = ''; }
    if (this.showZones) this.zones.reach();
    const show = this.showZones ? 1 : 0;
    U.uZoneShow.value += (show - U.uZoneShow.value) * Math.min(1, dt * 9);
    this.roads.update(this.rig.dist);
    this.roads.ghosts.visible = this.showTunnels;
    if (!draw) return;
    const t = this.game.traffic, mpp = this.rig.metresPerPixel;
    this.vehicles.update(t, 1 - this.part, this.rig.cam, this.rig.dist, s.cars);
    this.signals.update(t.graph, this.rig.dist);
    if (this.tolls.update(t, this.rig.dist, dt * Math.max(1, this.running))) this.lastShadow = '';
    this.flow.update(t, dt, this.rig.dist, mpp, this.running);
    this.flow.showRoute(t, this.watched, mpp);
    if (s.shadow) this.shadows();
    // Resizing clears the canvas, so it has to happen before drawing.
    this.adapt(dt);
    this.holes.update(this.renderer, this.rig.target.x, this.rig.target.z, this.rig.dist);
    this.renderer.render(this.scene, this.rig.cam);
    // Prepares the far away look early, so that zooming out does not pause the first time.
    if (this.frames === 40) this.renderer.compile(this.scene, this.rig.cam);
  }
  private adapt(dt: number): void {
    if (dt <= 0 || dt > 0.5) return;
    this.fps += (1 / dt - this.fps) * 0.05;
    if (this.land.busy || this.trees.busy || this.buildings.busy) return;
    // First give up a little sharpness to stay smooth, and more only when it is really slow.
    this.since += dt;
    this.slow = this.fps < (this.scale > 0.75 ? 50 : 29) ? this.slow + dt : 0;
    this.fast = this.fps > 52 ? this.fast + dt : 0;
    if (this.slow > 2.5 && this.scale > 0.55) { if (this.since < 15) this.patience = Math.min(200, this.patience * 2); this.scale = Math.max(0.55, this.scale - 0.12); this.slow = 0; this.resize(); }
    else if (this.fast > this.patience && this.scale < 1) { this.scale = Math.min(1, this.scale + 0.12); this.fast = 0; this.since = 0; this.resize(); }
  }
  /** Runs frames until all nearby land and trees are ready. For tests and first load. */
  settle(max = 400): void { for (let i = 0; i < max && (i < 3 || this.land.busy || this.trees.busy || this.buildings.busy); i++) this.frame(0.016, false); this.lastShadow = ''; this.frame(0.016); }
  pose(): Pose { return { ...this.rig.goal }; }
}
