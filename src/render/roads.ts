import * as THREE from 'three';
import { ROAD_TYPES } from '../sim/roadTypes';
import { armsOf, pathOf, type Path } from '../sim/network';
import { kindAt } from '../sim/profile';
import type { Game } from '../game';
import { GLSL, U, useShared } from './env';
import { Geo } from './geo';
import { junctionOf, merges, type Junction } from '../sim/junction';
import { junctionPart, segmentPart, type Lamp, type Part } from './roadMesh';

const CHUNK = 512;

/** Nudges distant roads towards the eye so coarse, far-off ground cannot cover them. */
const NUDGE = (extra: string) => `#include <project_vertex>
  { float dd=length(mvPosition.xyz); vec4 mv=mvPosition; mv.xyz*=1.-(smoothstep(500.,3200.,dd)*.02+${extra}); gl_Position=projectionMatrix*mv; }`;

function roadMaterial(paint: boolean): THREE.Material {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: paint ? THREE.FrontSide : THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    useShared(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind; varying float vKind; varying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind=kind; vW=(modelMatrix*vec4(position,1.)).xyz;')
      .replace('#include <project_vertex>', NUDGE(paint ? '.0009' : '0.'));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vKind; varying vec3 vW;${GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 q=vW.xz; vec4 a=texture2D(uNoise,q/23.), b=texture2D(uNoise,q/3.1); float px=length(fwidth(q)), near=1.-smoothstep(.03,.3,px);
        if(vKind<.5) diffuseColor.rgb*=(.84+.3*a.r)*(1.+near*(b.a-.5)*.28)*(1.-.16*smoothstep(.6,.72,texture2D(uNoise,q/61.).g));
        else if(vKind<1.5) diffuseColor.rgb*=.86+.22*texture2D(uNoise,vec2(q.x+q.y,vW.y*2.3)/19.).r;
        else if(vKind<2.5) diffuseColor.rgb*=.8+.25*b.b;
        else if(vKind<3.5) diffuseColor.rgb*=.7+.6*a.g;
        else if(vKind>5.5){ float cs=vW.y/1.1, j=abs(fract(cs)-.5); diffuseColor.rgb*=(.8+.3*texture2D(uNoise,vec2(q.x+q.y,vW.y*.5)/13.).r)*(1.-.22*smoothstep(.45,.49,j)*(1.-smoothstep(.05,.3,fwidth(cs)))); }
        else if(vKind>4.5){ vec2 t=abs(fract(q/1.2)-.5); diffuseColor.rgb*=(.9+.16*a.r)*mix(1.,1.-.16*smoothstep(.44,.49,max(t.x,t.y)),1.-smoothstep(.05,.3,px)); }
      }`);
  };
  return m;
}

interface Chunk { key: string; solid: THREE.Mesh | null; marks: THREE.Mesh | null; ghost: THREE.Mesh | null; holes: THREE.Mesh | null; lamps: Lamp[] }

/** Road, bridge and tunnel meshes, rebuilt only where the network changed. */
export class Roads {
  readonly group = new THREE.Group();
  readonly ghosts = new THREE.Group();
  /** Drawn from above by Holes, never on screen. */
  readonly holes = new THREE.Group();
  private readonly holeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false, fog: false });
  private readonly solidMat = roadMaterial(false);
  private readonly markMat = roadMaterial(true);
  private readonly ghostMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.4, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false });
  private readonly parts = new Map<string, { key: string; part: Part }>();
  private readonly chunks = new Map<string, Chunk>();
  private readonly posts: THREE.InstancedMesh;
  private readonly pools: THREE.InstancedMesh;
  private static readonly MAX = 6000;

  constructor(private readonly game: Game) {
    const g = new Geo();
    g.cylinder(0, 0, 0, 7.6, 0.1, 0.06, 0x4c5157, 4, 5);
    g.rod({ x: 0, y: 7.5, z: 0 }, { x: 1.9, y: 7.95, z: 0 }, 0.05, 0x4c5157, 4);
    g.box(2.1, 0, 7.86, 8, 1, 0, 0.85, 0.26, 0xd8dadc, 1);
    const pm = new THREE.MeshLambertMaterial({ vertexColors: true });
    pm.onBeforeCompile = (s) => {
      useShared(s);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind; varying float vKind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind=kind;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vKind; uniform float uNight;')
        .replace('#include <emissivemap_fragment>', 'if(vKind<2.) totalEmissiveRadiance+=vec3(1.,.72,.38)*uNight*3.;');
    };
    this.posts = new THREE.InstancedMesh(g.toBuffer(0, 0), pm, Roads.MAX);
    const disc = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.pools = new THREE.InstancedMesh(disc, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv*2.-1.; vec4 mv=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); mv.xyz*=1.-.0016-smoothstep(500.,3200.,length(mv.xyz))*.021; gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'varying vec2 vUv; uniform float uNight; void main(){ float r=length(vUv); float a=pow(max(0.,1.-r),1.8)*uNight; gl_FragColor=vec4(vec3(1.,.6,.26)*a*.42,1.); }',
    }), Roads.MAX);
    for (const m of [this.posts, this.pools]) { m.count = 0; m.frustumCulled = false; this.group.add(m); }
    this.pools.renderOrder = 3;
    this.ghosts.renderOrder = 5;
    this.sync();
  }

  /** Standing buildings close to a road, which decide where its pillars and lamps can go. */
  private crowd(p: Path): string {
    let out = '';
    const { standing } = this.game;
    for (let i = 0, last = ''; i < p.pts.length; i += 4) { const q = p.pts[i]!, e = standing.hit(q.x, q.z, 14, q.y - 200, q.y + 9), k = e ? `${e.owner}${e.y1.toFixed(0)},` : ''; if (k !== last) out += k; last = k; }
    return out;
  }
  sync(): void {
    const { net, structures, troughs, space, standing, terrain } = this.game;
    const joints = new Map<number, Junction>(), byChunk = new Map<string, string[]>(), seen = new Set<string>();
    for (const n of net.nodes.values()) joints.set(n.id, junctionOf(net, n));
    const put = (id: string, x: number, z: number, key: string, make: () => Part) => {
      const c = `${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`, old = this.parts.get(id);
      if (!old || old.key !== key) this.parts.set(id, { key, part: make() });
      seen.add(id);
      const l = byChunk.get(c);
      if (l) l.push(id); else byChunk.set(c, [id]);
    };
    // A road passing below can move a bridge's piers, so nearby lower roads are part of the key.
    for (const seg of net.segs.values()) {
      const iv = structures.get(seg.id)!, ja = joints.get(seg.a)!, jb = joints.get(seg.b)!, p = pathOf(seg);
      const trimA = ja.arms.find((a) => a.arm.seg === seg && a.arm.atA)!.trim, trimB = jb.arms.find((a) => a.arm.seg === seg && !a.arm.atA)!.trim;
      const busy = (j: Junction) => j.arms.length > 2 && !merges(j) && !(j.through && ROAD_TYPES[seg.type].barrier), busyA = busy(ja), busyB = busy(jb);
      const sunk = troughs.get(seg.id) ?? [];
      let below = '';
      if (sunk.length || iv.some((i) => i.kind === 'bridge')) for (const o of net.segs.values()) { if (o === seg) continue; const q = pathOf(o); if (q.minX < p.maxX + 20 && q.maxX > p.minX - 20 && q.minZ < p.maxZ + 20 && q.maxZ > p.minZ - 20) below += `${o.id}${structures.get(o.id)!.map((i) => i.kind[0]! + i.s0.toFixed(1)).join('')},`; }
      const key = `${seg.id}|${seg.type}${seg.a}${seg.toll ? `t${seg.toll.at.toFixed(3)}` : ''}|${seg.bridge}|${trimA.toFixed(2)}|${trimB.toFixed(2)}|${busyA}${busyB}|${iv.map((i) => i.kind[0]! + i.s0.toFixed(1)).join()}|${below}|${sunk.map((r) => `${r.s0.toFixed(1)}-${r.s1.toFixed(1)}`).join()}`;
      const m = p.pts[p.pts.length >> 1]!, key2 = `${key}|${this.crowd(p)}`;
      put(`s${seg.id}`, m.x, m.z, key2, () => segmentPart({ seg, iv, sunk, trimA, trimB, busyA, busyB, space, standing, terrain }));
    }
    for (const j of joints.values()) {
      const kind = (a: Junction['arms'][number]) => { const iv = structures.get(a.arm.seg.id)!; return kindAt(iv, a.arm.atA ? 0 : pathOf(a.arm.seg).length); };
      if (j.plain && armsOf(net, j.node.id).length !== 1) continue;
      const key = `${j.node.id}|${j.through ? 't' : ''}${merges(j) ? 'm' : ''}${j.through || j.arms.length > 2 ? j.arms.map((a) => a.trim.toFixed(1)).join() : ''}|${j.ring ? `o${j.ring.r}|${j.arms.map((a) => a.trim.toFixed(2))}` : ''}|${j.arms.map((a) => `${a.arm.seg.id}${a.arm.seg.type}${a.arm.atA}${kind(a)[0]}`).join()}`;
      put(`n${j.node.id}`, j.node.x, j.node.z, key, () => junctionPart(j, kind, terrain));
    }
    for (const id of this.parts.keys()) if (!seen.has(id)) this.parts.delete(id);
    for (const [c, ids] of byChunk) {
      const key = ids.map((i) => `${i}:${this.parts.get(i)!.key}`).join(';');
      let ch = this.chunks.get(c);
      if (ch?.key === key) continue;
      if (ch) this.drop(ch);
      const [ix, iz] = c.split(',').map(Number) as [number, number], ox = (ix + 0.5) * CHUNK, oz = (iz + 0.5) * CHUNK;
      const solid = new Geo(), marks = new Geo(), ghost = new Geo(), holes = new Geo(), lamps: Lamp[] = [];
      for (const i of ids) { const p = this.parts.get(i)!.part; solid.append(p.solid); marks.append(p.marks); ghost.append(p.ghost); holes.append(p.holes); lamps.push(...p.lamps); }
      const mesh = (g: Geo, m: THREE.Material, group: THREE.Group) => {
        if (!g.idx.length) return null;
        const o = new THREE.Mesh(g.toBuffer(ox, oz), m);
        o.position.set(ox, 0, oz);
        group.add(o);
        return o;
      };
      ch = { key, solid: mesh(solid, this.solidMat, this.group), marks: mesh(marks, this.markMat, this.group), ghost: mesh(ghost, this.ghostMat, this.ghosts), holes: mesh(holes, this.holeMat, this.holes), lamps };
      if (ch.solid) ch.solid.castShadow = ch.solid.receiveShadow = true;
      if (ch.marks) ch.marks.receiveShadow = true;
      if (ch.ghost) ch.ghost.renderOrder = 6;
      this.chunks.set(c, ch);
    }
    for (const [c, ch] of this.chunks) if (!byChunk.has(c)) { this.drop(ch); this.chunks.delete(c); }
    this.lamps();
  }
  private drop(c: Chunk): void {
    for (const m of [c.solid, c.marks, c.ghost, c.holes]) if (m) { m.removeFromParent(); m.geometry.dispose(); }
  }
  private lamps(): void {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), big = new THREE.Vector3(21, 1, 21);
    let i = 0;
    for (const c of this.chunks.values()) for (const l of c.lamps) {
      if (i >= Roads.MAX) break;
      q.setFromAxisAngle(up, Math.atan2(-l.rz, l.rx));
      this.posts.setMatrixAt(i, m.compose(v.set(l.x, l.y, l.z), q, s));
      this.pools.setMatrixAt(i++, m.compose(v.set(l.x + l.rx * 2.4, l.y + 0.1, l.z + l.rz * 2.4), q, big));
    }
    this.posts.count = this.pools.count = i;
    this.posts.instanceMatrix.needsUpdate = this.pools.instanceMatrix.needsUpdate = true;
  }
  /** Small details are dropped when the camera is far away. */
  update(dist: number): void {
    this.posts.visible = dist < 900;
    this.pools.visible = U.uNight.value > 0.02;
    for (const c of this.chunks.values()) if (c.marks) c.marks.visible = dist < 1700;
  }
}
