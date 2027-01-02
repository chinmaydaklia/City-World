import * as THREE from 'three';
import type { Game } from '../game';
import type { Building } from '../sim/town';
import { design } from './architect';
import { grow, Mesh, poly, shrink, type Poly } from './shapes';

/** Height limits that hide everything above `hi` and below `lo`. */
export interface Cut { hi: { value: number }; lo: { value: number } }
interface Site { b: Building; body: THREE.Mesh; frame: THREE.Mesh; deck: THREE.Mesh | null; crane: THREE.Mesh | null; cut: Cut; frameCut: Cut; base: number; top: number; spin: number }

const BAMBOO = 0xa98a58, PLANK = 0x8a7350, YELLOW = 0xe2a51c, DARK = 0x3a4044;
const ease = (p: number) => p * p * (3 - 2 * p) * 0.35 + p * 0.65;

/** Buildings going up: each rises floor by floor inside its scaffolding, with a crane over the tall ones. */
export class Sites {
  readonly group = new THREE.Group();
  private readonly live = new Map<number, Site>();
  private readonly deckGeo = new THREE.BoxGeometry(1, 1, 1);
  private readonly deckMat = new THREE.MeshLambertMaterial({ color: 0x8d8a82 });
  private readonly spare: THREE.Material[][] = [];
  constructor(private readonly game: Game, private readonly facade: (cut: Cut) => THREE.Material) { this.plain = facade({ hi: { value: 1e5 }, lo: { value: -1e5 } }); }
  /** Sites still to be made, one per frame so that a burst of building does not hold up the picture. */
  private readonly queue = new Map<number, { b: Building; detailed: boolean }>();
  get size(): number { return this.live.size + this.queue.size; }
  get waiting(): boolean { return this.queue.size > 0; }
  has(id: number): boolean { return this.live.has(id) || this.queue.has(id); }
  add(b: Building, detailed: boolean): void { if (!this.has(b.id)) this.queue.set(b.id, { b, detailed }); }

  private mesh(m: Mesh, b: Building, mat: THREE.Material): THREE.Mesh {
    const o = new THREE.Mesh(m.build(b.x, b.z), mat);
    o.position.set(b.x, 0, b.z); o.receiveShadow = true;
    this.group.add(o);
    return o;
  }
  private readonly cuts = new WeakMap<THREE.Material, Cut>();
  private material(): THREE.Material[] {
    const old = this.spare.pop();
    if (old) return old;
    return [0, 1].map(() => { const c: Cut = { hi: { value: 0 }, lo: { value: -1e4 } }, m = this.facade(c); this.cuts.set(m, c); return m; });
  }
  /** Scaffolding round an outline of any shape. */
  private wrap(s: Mesh, q: Poly, H: number): void {
    q.p.forEach((a, i) => {
      const b = q.p[(i + 1) % q.p.length]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, n = Math.max(1, Math.round(l / 3.4));
      const bar = (o0: number, o1: number, y0: number, y1: number, hex: number) => s.prism(poly([[a[0] - uz * o0, a[1] + ux * o0], [b[0] - uz * o0, b[1] + ux * o0], [b[0] - uz * o1, b[1] + ux * o1], [a[0] - uz * o1, a[1] + ux * o1]]), y0, y1, hex, 0, hex);
      for (let k = 0; k < n; k++) s.box(a[0] + (b[0] - a[0]) * (k / n), a[1] + (b[1] - a[1]) * (k / n), -1, H, 0.13, 0.13, BAMBOO);
      for (let y = 2.2; y < H; y += 3.2) { bar(0, 0.7, y, y + 0.1, PLANK); bar(-0.04, 0.04, y + 1, y + 1.1, BAMBOO); }
    });
  }
  private make(b: Building, detailed: boolean): void {
    const mats = this.material(), m = new Mesh(!detailed), base = this.game.terrain.heightAt(b.x, b.z);
    design(b, this.game.terrain, m, detailed ? m : null, this.game.shapes.get(b.id) ?? null);
    const body = this.mesh(m, b, mats[0]!), big = b.kind === 'tower' ? 1.24 : 1, W = b.w * big + 1.9, D = b.d * big + 1.9, top = b.y + b.h + 1.5;
    body.geometry.computeBoundingBox();
    const s = new Mesh(), nx = Math.max(2, Math.round(W / 3.4)), nz = Math.max(2, Math.round(D / 3.4)), H = top - b.y + 2;
    s.at(b.x, b.y, b.z, b.rot, 0.5);
    if (b.plan) this.wrap(s, grow(poly([...b.plan]), 0.95), H);
    else {
    for (let i = 0; i <= nx; i++) for (const k of [-1, 1]) s.box((i / nx - 0.5) * W, (k * D) / 2, -1, H, 0.13, 0.13, BAMBOO);
    for (let i = 1; i < nz; i++) for (const k of [-1, 1]) s.box((k * W) / 2, (i / nz - 0.5) * D, -1, H, 0.13, 0.13, BAMBOO);
    for (let y = 2.2; y < H; y += 3.2) for (const k of [-1, 1]) {
      s.box(0, (k * D) / 2 - k * 0.35, y, y + 0.1, W, 0.7, PLANK); s.box((k * W) / 2 - k * 0.35, 0, y, y + 0.1, 0.7, D, PLANK);
      s.box(0, (k * D) / 2, y + 1, y + 1.1, W, 0.08, BAMBOO); s.box((k * W) / 2, 0, y + 1, y + 1.1, 0.08, D, BAMBOO);
    }
    }
    const frame = this.mesh(s, b, mats[1]!);
    let deck: THREE.Mesh | null = null, crane: THREE.Mesh | null = null;
    if (b.kind !== 'house' && b.kind !== 'barn') {
      if (b.plan) { const q = new Mesh(); q.at(b.x, 0, b.z, b.rot, 0.5); q.prism(shrink(poly([...b.plan]), 0.78), -0.2, 0.2, 0x8d8a82, 0); deck = new THREE.Mesh(q.build(b.x, b.z), this.deckMat); }
      else { deck = new THREE.Mesh(this.deckGeo, this.deckMat); deck.scale.set(b.w * 0.8, 0.4, b.d * 0.78); deck.rotation.y = b.rot; }
      deck.position.set(b.x, 0, b.z); deck.receiveShadow = true;
      this.group.add(deck);
    }
    if (b.h > 15) {
      const c = new Mesh(), h = H + 9, L = Math.min(34, 14 + b.w * 0.6), cx = b.x + Math.cos(b.rot) * (W / 2 + 1.6), cz = b.z - Math.sin(b.rot) * (W / 2 + 1.6);
      c.at(0, 0, 0, 0, 0.5);
      for (const u of [-0.7, 0.7]) for (const v of [-0.7, 0.7]) c.box(u, v, -2, h, 0.16, 0.16, YELLOW);
      for (let y = 0; y < h; y += 2) { c.box(0, 0.7, y, y + 0.12, 1.5, 0.1, YELLOW); c.box(0, -0.7, y, y + 0.12, 1.5, 0.1, YELLOW); c.box(0.7, 0, y, y + 0.12, 0.1, 1.5, YELLOW); c.box(-0.7, 0, y, y + 0.12, 0.1, 1.5, YELLOW); }
      for (const v of [-0.45, 0.45]) c.box(L / 2 - 4, v, h, h + 0.18, L + 8, 0.16, YELLOW);
      c.box(L / 2 - 4, 0, h + 1, h + 1.16, L + 2, 0.14, YELLOW);
      for (let x = -4; x < L - 2; x += 2.2) c.box(x, 0, h, h + 1.1, 0.1, 0.5, YELLOW);
      c.box(0.9, 1.3, h - 1.6, h + 0.3, 1.6, 1.3, DARK); c.box(-6.6, 0, h - 1.4, h + 0.4, 1.9, 1.5, 0x9a9890); c.box(L * 0.7, 0, h - 9, h, 0.07, 0.07, DARK); c.box(L * 0.7, 0, h - 9.6, h - 9, 0.9, 0.5, DARK);
      crane = new THREE.Mesh(c.build(0, 0), this.plain); crane.position.set(cx, b.y, cz); crane.castShadow = true;
      this.group.add(crane);
    }
    this.live.set(b.id, { b, body, frame, deck, crane, cut: this.cuts.get(mats[0]!)!, frameCut: this.cuts.get(mats[1]!)!, base, top: Math.max(top, body.geometry.boundingBox!.max.y + 0.2), spin: b.seed * 6 });
  }
  /** Cranes never hide anything, so they share one ordinary surface. */
  private readonly plain: THREE.Material;
  remove(id: number): void {
    this.queue.delete(id);
    const s = this.live.get(id);
    if (!s) return;
    for (const o of [s.body, s.frame, s.crane]) { o?.removeFromParent(); o?.geometry.dispose(); }
    s.deck?.removeFromParent();
    if (s.deck && s.deck.geometry !== this.deckGeo) s.deck.geometry.dispose();
    this.spare.push([s.body.material as THREE.Material, s.frame.material as THREE.Material]);
    this.live.delete(id);
  }
  /** `now` is city time in growth seconds. Small parts are left out beyond `reach` metres. */
  update(now: number, eye: THREE.Vector3, reach: number, clock: number): void {
    const [next] = this.queue.values();
    if (next) { this.queue.delete(next.b.id); this.make(next.b, next.detailed); }
    for (const s of this.live.values()) {
      const { b } = s, done = b.until === undefined, p = done ? 1 : Math.min(1, Math.max(0, (now - b.from!) / (b.until! - b.from!))), near = Math.hypot(eye.x - b.x, eye.y - s.base, eye.z - b.z) < reach;
      // Foundations first, then floor by floor, then the scaffolding comes down.
      const q = ease(Math.min(1, Math.max(0, (p - 0.05) / 0.85))), y = s.base + 0.15 + (s.top - s.base) * q, here = !this.game.gone.has(b.id);
      s.cut.hi.value = q >= 1 ? 1e5 : y;
      s.frameCut.hi.value = Math.min(s.top + 1, y + 2.6) - (p > 0.92 ? ((p - 0.92) / 0.08) * (s.top - s.base + 4) : 0);
      s.frameCut.lo.value = y - 13;
      s.body.visible = here; s.body.castShadow = p > 0.5;
      s.frame.visible = here && near && !done;
      if (s.deck) { s.deck.visible = here && near && q > 0.02 && y < b.y + b.h - 0.6; s.deck.position.y = y - 0.25; }
      if (s.crane) { s.crane.visible = here && near && p < 0.94; s.crane.rotation.y = s.spin + Math.sin(clock * 0.07 + s.spin) * 1.4; }
    }
  }
}
