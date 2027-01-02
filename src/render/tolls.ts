import * as THREE from 'three';
import { laneOffsets } from '../sim/junction';
import { gateIn, type LaneGraph, type Lane, type Link } from '../sim/lanes';
import { pathAt, pathOf } from '../sim/network';
import { halfWidth, ROAD_TYPES } from '../sim/roadTypes';
import { PAYING, TOLL_SHARE, type Traffic } from '../sim/traffic';
import { U, useShared } from './env';
import { Geo, K, type V3 } from './geo';

const MAX = 400, LIT = 10 as 0, GREEN = 11 as 0, STEEL = 0x59636c, WHITE = 0xe9ecee, BLUE = 0x1d4f91, AMBER = 0xffb648;
interface Arm { lane: Lane; gate: number; lift: number; base: THREE.Matrix4 }

/** Toll plazas: a canopy with booths and lifting barriers, or a slim gantry where vehicles pay by tag. */
export class Tolls {
  readonly group = new THREE.Group();
  private readonly mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  private readonly arms: THREE.InstancedMesh;
  private readonly signs = new Map<string, THREE.MeshBasicMaterial>();
  private built: THREE.Object3D[] = [];
  private list: Arm[] = [];
  /** Light falling on the road from the canopy after dark. */
  private readonly glow = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: U.uNight },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float uNight; void main(){ vec2 e=1.-smoothstep(vec2(.35),vec2(1.),abs(vUv)); gl_FragColor=vec4(vec3(1.,.74,.44)*e.x*e.y*uNight*.3,1.); }',
  });
  private version = -1;
  private graph: LaneGraph | null = null;
  private key = '';

  constructor() {
    this.mat.onBeforeCompile = (s) => {
      useShared(s);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind; varying float vKind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind=kind;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vKind; uniform float uNight;')
        .replace('#include <emissivemap_fragment>', 'if(vKind>10.5) totalEmissiveRadiance+=vec3(.1,1.,.42)*1.4; else if(vKind>9.5) totalEmissiveRadiance+=vec3(1.,.74,.42)*uNight*2.2;');
    };
    // Lies along x from its hinge.
    const g = new Geo();
    for (let i = 0; i < 6; i++) g.rod({ x: 0.1 + i * 0.44, y: 0, z: 0 }, { x: 0.54 + i * 0.44, y: 0, z: 0 }, 0.05, i % 2 ? WHITE : 0xc8322b, K.metal);
    g.box(-0.25, 0, -0.1, 0.1, 1, 0, 0.5, 0.16, STEEL, K.metal);
    this.arms = new THREE.InstancedMesh(g.toBuffer(0, 0), this.mat, MAX);
    this.arms.frustumCulled = false; this.arms.count = 0; this.arms.castShadow = true;
    this.group.add(this.arms);
  }

  /** True when the gates were rebuilt, so that shadows can be too. */
  update(t: Traffic, dist: number, dt: number): boolean {
    this.group.visible = dist < 2600;
    let fresh = false;
    if (t.graph !== this.graph || t.graph.version !== this.version) {
      this.version = t.graph.version;
      const open = [...t.graph.links.values()].filter((l) => l.gate !== null);
      const key = open.map((l) => `${l.id}${l.seg.type}${l.gate!.toFixed(2)}${l.seg.toll!.fee}${l.seg.toll!.tag}`).join();
      if (t.graph !== this.graph || key !== this.key) { this.place(open); fresh = true; }
      this.graph = t.graph; this.key = key;
    }
    if (!this.group.visible || !this.list.length) return fresh;
    const m = new THREE.Matrix4();
    let moved = fresh;
    this.list.forEach((a, i) => {
      const want = this.opens(a) ? 1 : 0;
      if (a.lift === want && !fresh) return;
      a.lift += Math.max(-dt * 2.2, Math.min(dt * 2.6, want - a.lift));
      this.arms.setMatrixAt(i, m.makeRotationZ(a.lift * a.lift * (3 - 2 * a.lift) * 1.45).premultiply(a.base));
      moved = true;
    });
    if (moved) this.arms.instanceMatrix.needsUpdate = true;
    return fresh;
  }
  /** Up for a vehicle that has paid, or needs not, until its tail is clear. */
  private opens({ lane, gate }: Arm): boolean {
    for (const v of lane.vehs) {
      if (v.s - v.len - 1.2 > gate) continue;
      return v.s > gate || (v.s > gate - 13 && !TOLL_SHARE[v.kind]) || v.paid > PAYING - 0.9;
    }
    return false;
  }

  private place(links: Link[]): void {
    for (const o of this.built) { o.removeFromParent(); if (o instanceof THREE.Mesh) o.geometry.dispose(); }
    this.built = []; this.list = [];
    for (const l of links) {
      const { seg } = l, toll = seg.toll!, q = pathAt(pathOf(seg), l.gate!), type = ROAD_TYPES[seg.type];
      if (l.fwd) {
        const g = new Geo(), W = halfWidth(seg.type) + 0.5, offs = laneOffsets(seg.type), lanes = (type.oneWay ? offs : [...offs, ...offs.map((o) => -o)]).sort((a, b) => a - b);
        if (toll.tag) gantry(g, W, lanes); else plaza(g, W, lanes);
        const mesh = new THREE.Mesh(g.toBuffer(0, 0), this.mat), face = new THREE.PlaneGeometry(4.2, 1.05), text = this.sign(toll.fee, toll.tag), group = new THREE.Group();
        mesh.castShadow = mesh.receiveShadow = true;
        group.add(mesh);
        const pool = new THREE.Mesh(new THREE.PlaneGeometry(W * 2 + 3, toll.tag ? 8 : 17).rotateX(-Math.PI / 2), this.glow);
        pool.position.y = 0.2; pool.renderOrder = 3;
        group.add(pool);
        for (const k of type.oneWay ? [1] : [1, -1]) {
          // Each face is read by the traffic that comes towards it.
          const s = new THREE.Mesh(face, text), side = type.oneWay || W < 5 ? 0 : -k * Math.min(W * 0.5, 6);
          s.position.set(side, toll.tag ? 6.55 : 6.42, k * (toll.tag ? 0.62 : 3.72)); s.rotation.y = k > 0 ? 0 : Math.PI;
          group.add(s);
        }
        group.matrixAutoUpdate = false;
        group.matrix.copy(frame(q, 1));
        this.group.add(group);
        this.built.push(group, mesh, pool);
      }
      if (!toll.tag) for (const lane of l.lanes) {
        if (this.list.length >= MAX) break;
        const base = frame(q, l.fwd ? 1 : -1).multiply(new THREE.Matrix4().makeTranslation(laneOffsets(seg.type)[lane.index]! - 1.45, 0.98, -0.55));
        this.list.push({ lane, gate: gateIn(lane)!, lift: 0, base });
      }
    }
    this.arms.count = this.list.length;
  }
  /** Painted with the device's own font, once for each amount. */
  private sign(fee: number, tag: boolean): THREE.MeshBasicMaterial {
    const key = `${fee}${tag}`, old = this.signs.get(key);
    if (old) return old;
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const x = c.getContext('2d')!;
    x.fillStyle = '#174a8c'; x.fillRect(0, 0, 512, 128);
    x.strokeStyle = '#f2f5f7'; x.lineWidth = 5; x.strokeRect(8, 8, 496, 112);
    x.fillStyle = '#f2f5f7'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.font = '700 66px system-ui, sans-serif';
    x.fillText(`${tag ? 'TAG' : 'TOLL'}  ₹${fee}`, 256, 68, 470);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const m = new THREE.MeshBasicMaterial({ map, color: 0xdfe3e6 });
    this.signs.set(key, m);
    return m;
  }
}

/** x points right across the road and z back at the traffic that is coming, as for signals. */
function frame(q: { x: number; y: number; z: number; tx: number; tz: number }, k: 1 | -1): THREE.Matrix4 {
  return new THREE.Matrix4().makeBasis(new THREE.Vector3(-q.tz * k, 0, q.tx * k), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-q.tx * k, 0, -q.tz * k)).setPosition(q.x, q.y, q.z);
}

/** Places between lanes wide enough for a booth. */
const between = (lanes: number[]) => lanes.slice(1).flatMap((b, i) => (b - lanes[i]! >= 3.3 ? [{ x: (b + lanes[i]!) / 2, w: Math.min(1.5, b - lanes[i]! - 2.95) }] : []));

/** A curved white canopy on slim leaning columns, with a booth between lanes. */
function plaza(g: Geo, W: number, lanes: number[]): void {
  const n = 18, D = 3.7, rise = Math.min(1.5, W * 0.13), y = (u: number) => 5.95 + rise * Math.sin(Math.PI * u), at = (i: number, z: number, up: number): V3 => ({ x: -W - 0.5 + ((2 * W + 1) * i) / n, y: y(i / n) + up, z });
  for (let i = 0; i < n; i++) {
    // Thicker in the middle and thin at the front and back edges.
    for (const [z0, z1, t0, t1] of [[-D, -1.2, 0.12, 0.42], [-1.2, 1.2, 0.42, 0.42], [1.2, D, 0.42, 0.12]] as const) {
      g.quad(at(i, z1, t1), at(i + 1, z1, t1), at(i + 1, z0, t0), at(i, z0, t0), WHITE, K.concrete);
      g.quad(at(i, z0, -0.06), at(i + 1, z0, -0.06), at(i + 1, z1, -0.06), at(i, z1, -0.06), 0xc9ced2, K.concrete);
    }
    for (const k of [1, -1]) g.quad(at(i, k * D, -0.06), at(i + 1, k * D, -0.06), at(i + 1, k * D, 0.14), at(i, k * D, 0.14), BLUE, K.metal);
    if (i % 2) for (const z of [-2, 2]) g.quad(at(i, z - 0.12, -0.08), at(i + 1, z - 0.12, -0.08), at(i + 1, z + 0.12, -0.08), at(i, z + 0.12, -0.08), AMBER, LIT);
  }
  // Boards that carry the signs.
  for (const k of [1, -1]) g.rod({ x: -W, y: 6.02, z: k * 3.55 }, { x: W, y: 6.02, z: k * 3.55 }, 0.07, STEEL, K.metal);
  const posts = [-W, W, ...(W > 9 ? [0] : [])];
  for (const x of posts) for (const z of [-2.1, 2.1]) g.rod({ x, y: -0.1, z: z * 0.62 }, { x, y: 6 + (x ? 0.05 : rise), z }, 0.13, STEEL, K.metal);
  const gaps = between(lanes), spots = gaps.length ? gaps : [{ x: W - 0.45, w: 0.8 }];
  for (const { x, w } of spots) {
    const h = Math.max(0.34, w);
    // Island with a rounded striped nose, then the booth itself: base, glass, roof.
    g.box(x, 0, 0, 0.2, 0, 1, 7.6, h, 0xb9bdc0, K.concrete);
    for (const k of [1, -1]) { g.cylinder(x, k * 3.8, 0, 0.9, h * 0.5, h * 0.43, AMBER, K.concrete, 12); g.cylinder(x, k * 3.8, 0.9, 1.02, h * 0.43, 0, AMBER, K.concrete, 12); g.cylinder(x, k * 3.8, 0.34, 0.6, h * 0.51, h * 0.47, 0x23272b, K.concrete, 10); }
    g.box(x, 0, 0.2, 1.15, 0, 1, 1.9, h * 0.86, BLUE, K.metal);
    g.box(x, 0, 1.15, 2.15, 0, 1, 1.8, h * 0.78, AMBER, LIT);
    g.box(x, 0, 1.15, 2.15, 0, 1, 1.86, h * 0.5, 0x2b3a44, K.metal);
    g.box(x, 0, 2.15, 2.3, 0, 1, 2.2, h, WHITE, K.concrete);
  }
  for (const x of lanes) { g.box(x, 3.66, 5.45, 5.85, 1, 0, 0.9, 0.12, 0x15191c, K.metal); g.box(x, 3.66, 5.6, 5.7, 1, 0, 0.6, 0.2, 0x35e08a, GREEN); }
}

/** A light steel truss with a reader over every lane. */
function gantry(g: Geo, W: number, lanes: number[]): void {
  for (const k of [-1, 1]) { g.cylinder(k * W, 0, -0.1, 7.5, 0.24, 0.17, STEEL, K.metal, 12); g.cylinder(k * W, 0, 0, 0.5, 0.42, 0.34, 0xb9bdc0, K.concrete, 12); }
  const n = Math.max(4, Math.round(W / 1.2)), p = (i: number, y: number, z: number): V3 => ({ x: -W + (2 * W * i) / n, y, z });
  for (const [y, z] of [[6, 0.42], [6, -0.42], [7.1, 0]] as const) g.rod(p(0, y, z), p(n, y, z), 0.075, WHITE, K.metal);
  for (let i = 0; i < n; i++) for (const z of [0.42, -0.42]) { g.rod(p(i, 6, z), p(i + 0.5, 7.1, 0), 0.035, WHITE, K.metal); g.rod(p(i + 0.5, 7.1, 0), p(i + 1, 6, z), 0.035, WHITE, K.metal); }
  for (const x of lanes) {
    g.box(x, 0, 5.55, 5.75, 1, 0, 0.8, 0.5, WHITE, K.metal);
    g.box(x, 0.3, 5.36, 5.56, 1, 0, 0.22, 0.34, 0x15191c, K.metal);
    g.box(x, 0, 5.5, 5.55, 1, 0, 0.5, 0.12, 0x35e08a, GREEN);
  }
}
