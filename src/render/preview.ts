import { grow, poly } from './shapes';
import * as THREE from 'three';
import { halfWidth } from '../sim/roadTypes';
import type { Met, Plan } from '../sim/plan';
import { pathOf, type PathPoint, type Segment } from '../sim/network';
import { CITY_HALF, type Terrain } from '../sim/terrain';

const OK = new THREE.Color(0x2fc4b2), WARN = new THREE.Color(0xf2a93b), BAD = new THREE.Color(0xef4b3f), PICK = new THREE.Color(0x2fc4b2), CALM = new THREE.Color(0xe8f1f2), KILL = new THREE.Color(0xef4b3f);

/** See-through ribbon for the road being drawn, and outlines for roads that are picked. */
export class Preview {
  readonly group = new THREE.Group();
  private readonly ribbon = this.mesh(0.62);
  private readonly boxes = this.mesh(0.24);
  private readonly edges: THREE.LineSegments;
  private readonly drops: THREE.LineSegments;
  private readonly pick = this.mesh(0.45);
  /** Glowing line round the city, shown while drawing. */
  readonly border: THREE.Mesh;
  constructor(private readonly terrain: Terrain) {
    const pos: number[] = [], col: number[] = [], idx: number[] = [], n = 100, E = CITY_HALF;
    for (let k = 0; k <= n * 4; k++) {
      const side = Math.floor(k / n) % 4, t = ((k % n) / n) * 2 - 1, [x, z] = ([[t * E, -E], [E, t * E], [-t * E, E], [-E, -t * E]] as const)[side]!, y = Math.max(0, terrain.heightAt(x, z)), b = pos.length / 3;
      pos.push(x, y - 12, z, x, y + 10, z, x, y + 70, z); col.push(0.25, 0.95, 0.85, 0.85, 0.25, 0.95, 0.85, 0.6, 0.25, 0.95, 0.85, 0);
      if (k) idx.push(b - 3, b, b + 1, b - 3, b + 1, b - 2, b - 2, b + 1, b + 2, b - 2, b + 2, b - 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    this.border = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false }));
    this.border.visible = false; this.border.renderOrder = 7;
    this.group.add(this.border);
    this.drops = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65, depthTest: false, fog: false }));
    this.drops.frustumCulled = false; this.drops.renderOrder = 8;
    this.edges = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, fog: false, toneMapped: false }));
    this.edges.frustumCulled = this.edges.visible = false; this.edges.renderOrder = 8;
    this.group.add(this.boxes, this.edges, this.drops, this.ribbon, this.pick);
  }
  private mesh(opacity: number): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false }));
    m.frustumCulled = false; m.renderOrder = 9; m.visible = false;
    return m;
  }
  private fill(m: THREE.Mesh, lists: { pts: readonly PathPoint[]; w: number; col: (s: number) => THREE.Color }[]): void {
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    for (const l of lists) l.pts.forEach((p, i) => {
      const c = l.col(p.s), b = pos.length / 3;
      for (const o of [-l.w, l.w]) { pos.push(p.x - p.tz * o, p.y + 0.35, p.z + p.tx * o); col.push(c.r, c.g, c.b); }
      if (i) idx.push(b - 2, b - 1, b, b - 1, b + 1, b);
    });
    m.geometry.dispose();
    m.geometry = new THREE.BufferGeometry();
    m.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    m.geometry.setIndex(idx);
    m.visible = idx.length > 0;
  }
  plan(list: readonly Plan[], bad = false): void {
    this.ribbon.visible = this.drops.visible = list.length > 0;
    this.boxes.visible = this.edges.visible = false;
    if (!list.length) return;
    const colour = (p: Plan) => { const all = bad || p.issues.some((i) => i.level === 'block' && i.s0 === undefined); return (s: number) => {
      if (all) return BAD;
      const hit = p.issues.filter((i) => i.s0 !== undefined && s >= i.s0 && s <= i.s1!);
      return hit.some((i) => i.level === 'block') ? BAD : hit.length ? WARN : OK;
    }; };
    this.frames(list.flatMap((p) => p.met));
    this.fill(this.ribbon, list.map((p) => ({ pts: p.path.pts, w: halfWidth(p.draft.type), col: colour(p) })));
    // Lines down to the ground make height readable.
    const v: number[] = [];
    let last = -99;
    for (const p of list) for (const q of p.path.pts) {
      if (q.s === 0) last = -99;
      const g = Math.max(0, this.terrain.heightAt(q.x, q.z));
      if (q.s - last < 18 || Math.abs(q.y - g) < 2) continue;
      last = q.s;
      v.push(q.x, q.y, q.z, q.x, g, q.z);
    }
    this.drops.geometry.dispose();
    this.drops.geometry = new THREE.BufferGeometry();
    this.drops.geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  }
  /** See-through boxes on the buildings a road affects: red for those that would go. */
  private frames(met: readonly Met[]): void {
    this.boxes.visible = this.edges.visible = met.length > 0;
    if (!met.length) return;
    const pos: number[] = [], col: number[] = [], idx: number[] = [], line: number[] = [], lc: number[] = [];
    for (const { building: b, how } of met) {
      const c = how === 'clear' ? BAD : how === 'through' || how === 'roof' ? OK : CALM, co = Math.cos(b.rot), si = Math.sin(b.rot), n = pos.length / 3, w = b.w / 2 + 0.6, d = b.d / 2 + 0.6, y0 = b.y, y1 = b.y + b.h + 1.2;
      const P = (b.plan ? grow(poly([...b.plan]), 0.6).p : [[-w, -d], [w, -d], [w, d], [-w, d]] as const).map(([u, v]) => [b.x + u * co + v * si, b.z - u * si + v * co] as const), m = P.length;
      for (const y of [y0, y1]) for (const [x, z] of P) { pos.push(x, y, z); col.push(c.r, c.g, c.b); }
      for (let i = 0; i < m; i++) {
        const j = (i + 1) % m;
        idx.push(n + i, n + j, n + m + j, n + i, n + m + j, n + m + i);
        for (const [p, q] of [[i, j], [i + m, j + m], [i, i + m]] as const) for (const k of [p, q]) { line.push(P[k % m]![0], k >= m ? y1 : y0, P[k % m]![1]); lc.push(c.r, c.g, c.b); }
        if (i > 1) idx.push(n + m, n + m + i - 1, n + m + i);
      }
    }
    const put = (o: THREE.Mesh | THREE.LineSegments, p: number[], c: number[], i?: number[]) => { o.geometry.dispose(); o.geometry = new THREE.BufferGeometry(); o.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (i) o.geometry.setIndex(i); };
    put(this.boxes, pos, col, idx); put(this.edges, line, lc);
  }
  picked(segs: Segment[], kill: boolean): void {
    this.fill(this.pick, segs.map((s) => ({ pts: pathOf(s).pts, w: halfWidth(s.type) + 0.4, col: () => (kill ? KILL : PICK) })));
  }
}
