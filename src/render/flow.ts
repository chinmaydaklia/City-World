import * as THREE from 'three';
import type { LaneGraph, Link, Track } from '../sim/lanes';
import type { Traffic, Vehicle } from '../sim/traffic';
import { U } from './env';

const WIDE = 64;
const VERT = `attribute vec4 side; attribute float cid; varying float vAlong; varying vec3 vData; varying float vEdge;
  uniform sampler2D uData; uniform float uPixel;
  void main(){ int i=int(cid+.5); vData=texelFetch(uData,ivec2(i%${WIDE},i/${WIDE}),0).rgb; vAlong=side.w; vEdge=sign(side.z);
    vec3 p=position; float w=max(abs(side.z),uPixel*1.6); p.xz+=side.xy*vEdge*w;
    vec4 mv=viewMatrix*vec4(p,1.); mv.xyz*=1.-.002-smoothstep(500.,3200.,length(mv.xyz))*.021; gl_Position=projectionMatrix*mv; }`;

/** Coloured lines that show how freely each road runs, with dashes moving at the speed of traffic. */
export class Flow {
  readonly group = new THREE.Group();
  /** Always shown when on; otherwise only fades in from far away. */
  on = false;
  private readonly mesh: THREE.Mesh;
  private readonly route: THREE.Mesh;
  private readonly mat: THREE.ShaderMaterial;
  private data = new THREE.DataTexture(new Float32Array(WIDE * 4), WIDE, 1, THREE.RGBAFormat, THREE.FloatType);
  private links: Link[] = [];
  private phase = new Float32Array(0);
  private version = -1; private graph: LaneGraph | null = null;
  private shown = 0;
  private routeKey = '';

  constructor() {
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, uData: { value: this.data }, uPixel: { value: 0.1 }, uShow: { value: 0 } }, vertexShader: VERT,
      fragmentShader: `varying float vAlong; varying vec3 vData; varying float vEdge; uniform float uShow;
        void main(){ float e=vData.r; vec3 c=e>.55?mix(vec3(.98,.74,.16),vec3(.10,.74,.62),smoothstep(.55,.8,e)):mix(vec3(.86,.12,.10),vec3(.98,.74,.16),smoothstep(.16,.55,e));
          float f=fract(vAlong/26.-vData.g), dash=smoothstep(0.,.12,f)*(1.-smoothstep(.42,.55,f));
          float a=mix(.5,.92,vData.b); c=mix(c*.8,c*1.12+.05,dash*vData.b); a*=1.-smoothstep(.8,1.,abs(vEdge));
          gl_FragColor=vec4(c,a*uShow); }`,
    });
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.mat);
    const line = new THREE.MeshBasicMaterial({ color: 0x46e0cc, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false });
    line.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 mv=mvPosition; mv.xyz*=1.-.002-smoothstep(500.,3200.,length(mv.xyz))*.0205; gl_Position=projectionMatrix*mv; }'); };
    this.route = new THREE.Mesh(new THREE.BufferGeometry(), line);
    this.mesh.frustumCulled = this.route.frustumCulled = false;
    this.mesh.renderOrder = 3; this.route.renderOrder = 4; this.route.visible = false;
    this.group.add(this.mesh, this.route);
  }

  update(t: Traffic, dt: number, dist: number, metresPerPixel: number, running: number): void {
    const want = this.on ? 0.92 : Math.min(0.85, Math.max(0, (dist - 1300) / 900));
    this.shown += (want - this.shown) * Math.min(1, dt * 6);
    if (Math.abs(want - this.shown) < 0.01) this.shown = want;
    this.mesh.visible = this.shown > 0.01;
    this.mat.uniforms['uShow']!.value = this.shown; this.mat.uniforms['uPixel']!.value = metresPerPixel;
    if (!this.mesh.visible) return;
    if (t.graph !== this.graph || t.graph.version !== this.version) this.rebuild(t.graph);
    const d = this.data.image.data as Float32Array;
    this.links.forEach((l, i) => {
      this.phase[i] = (this.phase[i]! + (Math.max(0.03, l.ease) * l.speed * dt * running) / 26) % 1;
      d[i * 4] = l.ease; d[i * 4 + 1] = this.phase[i]!; d[i * 4 + 2] = Math.min(1, l.count / Math.max(1.5, l.length / 45));
    });
    this.data.needsUpdate = true;
  }
  private rebuild(g: LaneGraph): void {
    this.graph = g; this.version = g.version;
    this.links = [...g.links.values()];
    this.phase = new Float32Array(this.links.length);
    const rows = Math.max(1, Math.ceil(this.links.length / WIDE));
    this.data.dispose();
    this.data = new THREE.DataTexture(new Float32Array(rows * WIDE * 4), WIDE, rows, THREE.RGBAFormat, THREE.FloatType);
    this.mat.uniforms['uData']!.value = this.data;
    const pos: number[] = [], side: number[] = [], cid: number[] = [], idx: number[] = [];
    this.links.forEach((l, id) => {
      const a = l.lanes[0]!, b = l.lanes[l.lanes.length - 1]!, n = Math.max(1, Math.ceil(a.n / 4)), w = l.lanes.length * 1.35;
      for (let i = 0; i <= n; i++) {
        const p = Math.round((i / n) * a.n) * 5, q = Math.round((i / n) * b.n) * 5, k = cid.length;
        const x = (a.p[p]! + b.p[q]!) / 2, y = a.p[p + 1]! + 0.14, z = (a.p[p + 2]! + b.p[q + 2]!) / 2;
        for (const s of [-1, 1]) { pos.push(x, y, z); side.push(-a.p[p + 4]!, a.p[p + 3]!, s * w, (i / n) * a.length); cid.push(id); }
        if (i) idx.push(k - 2, k - 1, k, k - 1, k + 1, k);
      }
    });
    this.mesh.geometry.dispose();
    const geo = (this.mesh.geometry = new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('side', new THREE.Float32BufferAttribute(side, 4)); geo.setAttribute('cid', new THREE.Float32BufferAttribute(cid, 1));
    geo.setIndex(idx);
  }

  /** Line along the rest of one vehicle's trip. */
  showRoute(t: Traffic, v: Vehicle | null, metresPerPixel: number): void {
    this.route.visible = v !== null;
    if (!v) { this.routeKey = ''; return; }
    const here0 = v.path[0];
    if (!here0) { this.route.visible = false; this.routeKey = ''; return; }
    const w = Math.max(0.7, metresPerPixel * 2), key = `${v.id}|${v.route.length}|${here0.kind}|${Math.round(v.s / 8)}|${w.toFixed(1)}`;
    if (key === this.routeKey) return;
    this.routeKey = key;
    const pos: number[] = [], idx: number[] = [], dest = t.places.byBuilding.get(v.to);
    const add = (k: Track, s0: number, s1: number) => {
      const i0 = Math.floor(s0 / k.step), i1 = Math.min(k.n, Math.ceil(s1 / k.step)), skip = k.n > 30 ? 4 : 1;
      for (let i = i0; i <= i1; i += i === i1 ? 1 : Math.min(skip, i1 - i)) {
        const a = i * 5, b = pos.length / 3;
        for (const s of [-w, w]) pos.push(k.p[a]! - k.p[a + 4]! * s, k.p[a + 1]! + 0.12, k.p[a + 2]! + k.p[a + 3]! * s);
        if (b) idx.push(b - 2, b - 1, b, b - 1, b + 1, b);
      }
    };
    const end = (l: Link) => (dest && l === dest.link && l === v.route[v.route.length - 1] ? dest.s : Infinity), here = v.path[0]!;
    let lane = here.kind === 'lane' ? here : here.to;
    if (here.kind === 'turn') { add(here, v.s, here.length); add(lane, 0, Math.min(lane.length, end(lane.link))); } else add(lane, v.s, Math.min(lane.length, v.route.length === 1 ? end(lane.link) : Infinity));
    for (let i = 1; i < v.route.length; i++) {
      const next = v.route[i]!;
      let turn = lane.turns.find((q) => q.to.link === next);
      for (const o of lane.link.lanes) turn ??= o.turns.find((q) => q.to.link === next);
      if (!turn) break;
      add(turn, 0, turn.length); lane = turn.to; add(lane, 0, Math.min(lane.length, end(next)));
    }
    this.route.geometry.dispose();
    const g = (this.route.geometry = new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  }
}
