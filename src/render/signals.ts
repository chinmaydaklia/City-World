import * as THREE from 'three';
import { lightFor, type Cross, type LaneGraph, type Link } from '../sim/lanes';
import { pathAt, pathOf } from '../sim/network';
import { ROAD_TYPES } from '../sim/roadTypes';
import { useShared } from './env';
import { Geo, K } from './geo';

const MAX = 1600, LOOK = { green: 0, yellow: 1, red: 2 } as const;

/** Traffic light posts, one for each road that arrives at a junction with signals. */
export class Signals {
  readonly mesh: THREE.InstancedMesh;
  private readonly state: THREE.InstancedBufferAttribute;
  private list: { c: Cross; l: Link }[] = [];
  private version = -1;
  private graph: LaneGraph | null = null;

  constructor() {
    // x points across the road to the right, z faces the traffic that has to stop.
    const g = new Geo(), pole = 0x33383d, yellow = 0xe2b02e;
    g.cylinder(0, 0, 0, 5.6, 0.1, 0.075, pole, K.metal, 6);
    g.rod({ x: 0, y: 5.5, z: 0 }, { x: 3.4, y: 5.75, z: 0 }, 0.05, pole, K.metal);
    g.box(0, 0, 0, 0.5, 1, 0, 0.34, 0.34, yellow, K.concrete);
    const head = (x: number, y: number) => {
      g.box(x, 0, y, y + 1.12, 1, 0, 0.4, 0.26, 0x1c1f22, K.metal);
      for (const [i, col] of [[2, 0xff3a26], [1, 0xffb21a], [0, 0x2fe07a]] as const) {
        const cy = y + 0.2 + i * 0.36, k = (10 + i) as 0, n = 8, m = g.v(x, cy, 0.145, 0, 0, 1, col, k), b = g.count;
        for (let q = 0; q < n; q++) { const a = (q / n) * Math.PI * 2; g.v(x + Math.cos(a) * 0.135, cy + Math.sin(a) * 0.135, 0.145, 0, 0, 1, col, k); }
        for (let q = 0; q < n; q++) g.tri(m, b + q, b + ((q + 1) % n));
      }
    };
    head(0, 2.5); head(3.3, 4.75);
    const geo = g.toBuffer(0, 0);
    this.state = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1);
    geo.setAttribute('iState', this.state);
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    mat.onBeforeCompile = (s) => {
      useShared(s);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind,iState; varying float vKind,vState;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind=kind; vState=iState;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vKind,vState; uniform float uNight;')
        .replace('#include <opaque_fragment>', `if(vKind>9.5){ float i=floor(vKind-9.5); float on=1.-step(.5,abs(i-vState)); outgoingLight=diffuseColor.rgb*(on>.5?2.6:.07); }
        #include <opaque_fragment>`);
    };
    this.mesh = new THREE.InstancedMesh(geo, mat, MAX);
    this.mesh.frustumCulled = false; this.mesh.count = 0;
  }

  update(graph: LaneGraph, dist: number): void {
    this.mesh.visible = dist < 1500;
    if (graph !== this.graph || graph.version !== this.version) { this.graph = graph; this.version = graph.version; this.place(graph); }
    if (!this.mesh.visible || !this.list.length) return;
    const a = this.state.array as Float32Array;
    let changed = false;
    this.list.forEach(({ c, l }, i) => { const s = LOOK[lightFor(c, l.seg)]; if (a[i] !== s) { a[i] = s; changed = true; } });
    if (changed) this.state.needsUpdate = true;
  }
  private place(graph: LaneGraph): void {
    this.list = [];
    const m = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3();
    for (const c of graph.crosses.values()) {
      if (c.control !== 'signals') continue;
      for (const l of c.inbound) {
        if (this.list.length >= MAX) break;
        const t = ROAD_TYPES[l.seg.type], p = pathAt(pathOf(l.seg), l.fwd ? l.s1 - 1 : l.s0 + 1), k = l.fwd ? 1 : -1, tx = p.tx * k, tz = p.tz * k, out = -(t.carriage / 2 + (t.footpath ? 0.45 : 0.5));
        X.set(-tz, 0, tx); Z.set(-tx, 0, -tz);
        m.makeBasis(X, Y, Z).setPosition(p.x - tz * out, p.y + (t.footpath ? 0.16 : 0), p.z + tx * out);
        this.mesh.setMatrixAt(this.list.length, m);
        this.list.push({ c, l });
      }
    }
    (this.state.array as Float32Array).fill(-1);
    this.mesh.count = this.list.length;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
