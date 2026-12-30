import * as THREE from 'three';
import { rng } from '../sim/terrain';
import type { Building } from '../sim/town';
import type { Game } from '../game';
import { GLSL, useShared } from './env';

const CHUNK = 420;
/** How a face is finished: plain, flats, glass, shop front, house, tiled roof. */
const F = { plain: 0, flats: 1, glass: 2, shop: 3, house: 4 } as const;
interface Box { x: number; y: number; z: number; w: number; h: number; d: number; rot: number; col: number; face: number; seed: number; fine?: boolean }

const WALLS = [0xcfc6b4, 0xb9ab95, 0xd8d3c7, 0xa7a398, 0xc2a98a, 0xb58f78, 0xc9bfae, 0x9fa6a6, 0xd2bfa0, 0xb7b9b4];
const HOUSE = [0xd6c7a8, 0xc7a98a, 0xe0dccf, 0xb9c0b6, 0xcfa98c, 0xd9cfae, 0xa9b7bd];
const ROOF = [0x8a4a35, 0x7a4334, 0x9a5b40, 0x6e6259, 0x84523c];
const GLASS = [0x5f7885, 0x4e6571, 0x6d8580, 0x7a8791, 0x56666e];
const SIGN = [0xb5442f, 0x2f6e8c, 0xd29a2e, 0x3f7a55, 0x7b4a78, 0xe8e2d4];

function parts(b: Building): { boxes: Box[]; roof: Box | null } {
  const r = rng(Math.floor(b.seed * 4294967295)), boxes: Box[] = [], pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)]!;
  const co = Math.cos(b.rot), si = Math.sin(b.rot);
  const add = (lx: number, ly: number, lz: number, w: number, h: number, d: number, col: number, face: number = F.plain, fine = false) =>
    boxes.push({ fine, x: b.x + lx * co + lz * si, y: b.y + ly, z: b.z - lx * si + lz * co, w, h, d, rot: b.rot, col, face, seed: b.seed });
  const { w, d, h } = b;
  const services = (top: number, tw: number, td: number) => {
    add((r() - 0.5) * tw * 0.4, top, (r() - 0.5) * td * 0.4, 4.2, 2.7, 3.6, 0xb7b1a5, F.plain, true);
    for (let i = 0; i < 1 + Math.floor(r() * 3); i++) add((r() - 0.5) * tw * 0.7, top, (r() - 0.5) * td * 0.7, 1.7, 1.8, 1.7, r() < 0.5 ? 0x2e3134 : 0xc4c6c4, F.plain, true);
  };
  const parapet = (top: number, tw: number, td: number, col: number) => {
    for (const s of [-1, 1]) { add(0, top, s * (td / 2 - 0.12), tw, 1, 0.24, col, F.plain, true); add(s * (tw / 2 - 0.12), top, 0, 0.24, 1, td, col, F.plain, true); }
  };
  if (b.kind === 'house') {
    const col = pick(HOUSE);
    add(0, -1, 0, w, h + 1, d, col, F.house);
    add(0, 0, d / 2 + 0.7, w * 0.4, 0.3, 1.5, 0x9d978c, F.plain, true);
    add(0, 2.7, d / 2 + 0.8, w * 0.46, 0.16, 1.7, 0xa09a8e, F.plain, true);
    if (r() < 0.62) return { boxes, roof: { x: b.x, y: b.y + h, z: b.z, w: w + 1.1, h: 2.2 + r() * 1.1, d: d + 1.1, rot: b.rot, col: pick(ROOF), face: 0, seed: b.seed } };
    parapet(h, w, d, col);
    add(w * 0.25, h, -d * 0.2, 1.5, 1.6, 1.5, 0x2e3134, F.plain, true);
    return { boxes, roof: null };
  }
  if (b.kind === 'shed') {
    add(0, -1, 0, w, h + 1, d, pick([0x9aa3a6, 0xa8a596, 0x8597a0]));
    return { boxes, roof: { x: b.x, y: b.y + h, z: b.z, w: w + 0.8, h: 2.4, d: d + 0.8, rot: b.rot, col: 0x7f8a8e, face: 0, seed: b.seed } };
  }
  const col = pick(WALLS);
  if (b.kind === 'shop') {
    add(0, -1, 0, w, 4.8, d, 0x8b867c, F.shop);
    add(0, 3.8, 0, w, h - 3.8, d, col, F.flats);
    add(0, 3.35, d / 2 + 0.75, w * 0.96, 0.14, 1.5, pick(SIGN));
    add((r() - 0.5) * w * 0.2, 3.7, d / 2 + 0.12, w * 0.7, 1, 0.2, pick(SIGN), F.plain, true);
  } else if (b.kind === 'flats') {
    add(0, -1, 0, w, h + 1, d, col, F.flats);
    const bays = Math.max(1, Math.floor(w / 6.5));
    for (let f = 1; f < Math.floor(h / 3.2); f++) for (let k = 0; k < bays; k++) {
      const x = ((k + 0.5) / bays - 0.5) * w;
      add(x, f * 3.2 - 0.1, d / 2 + 0.6, 3.2, 1.05, 1.2, f % 2 ? 0xd9d4c8 : col, F.plain, true);
    }
  } else if (b.kind === 'office') {
    add(0, -1, 0, w, h + 1, d, r() < 0.55 ? pick(GLASS) : col, r() < 0.55 ? F.glass : F.flats);
    if (r() < 0.6) add(w * 0.32, -1, d * 0.1, w * 0.28, h + 4, d * 0.92, pick(WALLS));
    add(0, 4.2, d / 2 + 1.1, w * 0.4, 0.25, 2.4, 0xc9c6be, F.plain, true);
  } else {
    const gl = pick(GLASS), step = 0.55 + r() * 0.25;
    add(0, -1, 0, w * 1.25, 9.4, d * 1.2, col, F.shop);
    add(0, 8.4, 0, w, h * step - 8.4, d, gl, F.glass);
    add(0, h * step, 0, w * 0.82, h * (1 - step), d * 0.82, gl, F.glass);
    for (const s of [-1, 1]) add((s * w) / 2, 8.4, 0, 0.9, h * step - 7, d * 0.24, 0xc7c3ba);
    parapet(h * step, w, d, 0xb9b6ae);
    parapet(h, w * 0.82, d * 0.82, 0xb9b6ae);
    services(h, w * 0.6, d * 0.6);
    if (r() < 0.45) add(0, h, 0, 0.4, 12 + r() * 14, 0.4, 0xc5c8ca);
    return { boxes, roof: null };
  }
  parapet(h, w, d, col);
  services(h, w, d);
  return { boxes, roof: null };
}

function facade(): THREE.Material {
  const m = new THREE.MeshLambertMaterial();
  m.onBeforeCompile = (s) => {
    useShared(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 dims; varying vec3 vL,vLN,vW,vWN; flat varying vec4 vDim; attribute float bid; flat varying float vId; flat varying float vSide;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vL=(position+vec3(.5,0.,.5))*dims.xyz; vLN=normal; vDim=dims; vId=floor(bid*997.)/97.; vSide=normal.x*1.3+normal.z*2.1; vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz; vWN=normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0],instanceMatrix[0]),dot(instanceMatrix[1],instanceMatrix[1]),dot(instanceMatrix[2],instanceMatrix[2]))));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vL,vLN,vW,vWN; flat varying vec4 vDim; flat varying float vId; flat varying float vSide; vec3 vGlow; ${GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vGlow=vec3(0.);
      { float side=step(abs(vLN.y),.5), face=vDim.w; float grime=texture2D(uNoise,vec2(vL.x+vL.z,vL.y*.4)/27.+vId).r;
        if(side<.5){ diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.41,.39),face>.5?.75:.15)*(.78+.4*texture2D(uNoise,vW.xz/17.).r); }
        else {
          diffuseColor.rgb*=.8+.32*grime;
          if(face>.5){
            float u=abs(vLN.x)>.5?vL.z:vL.x, W=abs(vLN.x)>.5?vDim.z:vDim.x;
            float fh=3.2, bw=face<1.5?3.1:face<2.5?1.55:face<3.5?3.4:3.6; float nb=max(1.,floor(W/bw)); bw=W/nb;
            vec2 cell=vec2(floor(u/bw+1e-3),floor(vL.y/fh+1e-3)), f=vec2(fract(u/bw),fract(vL.y/fh)); vec2 px=fwidth(vec2(u/bw,vL.y/fh))+1e-4;
            vec2 lo=face<1.5?vec2(.24,.3):face<2.5?vec2(.045,.13):face<3.5?vec2(.06,.12):vec2(.3,.32), hi=face<1.5?vec2(.76,.82):face<2.5?vec2(.955,.98):face<3.5?vec2(.94,.8):vec2(.7,.8);
            vec2 e=smoothstep(lo-px,lo+px,f)*(1.-smoothstep(hi-px,hi+px,f)); float win=e.x*e.y;
            float avg=(hi.x-lo.x)*(hi.y-lo.y); win=mix(win,avg,smoothstep(.35,1.1,max(px.x,px.y)));
            float h=hash1(cell+vec2(vId,vSide));
            vec3 V=normalize(cameraPosition-vW), R=reflect(-V,vWN); float fr=.1+.75*pow(1.-max(dot(vWN,V),0.),3.);
            R.xz+=(h-.5)*.05; vec3 sky=mix(uSkyLow,uSkyTop,1.-exp(-max(R.y,0.)*3.5)); sky=mix(sky*.42,sky,smoothstep(-.12,.12,R.y));
            vec3 pane=face>1.5&&face<2.5?diffuseColor.rgb*.3:vec3(.05,.065,.075); pane*=.7+.6*h;
            float sun=pow(max(dot(R,uSunDir),0.),90.);
            diffuseColor.rgb=mix(diffuseColor.rgb*(face>1.5&&face<2.5?1.2:1.),pane,win);
            vGlow=win*(sky*fr*(face>1.5&&face<2.5?1.:.55)+uSunCol*sun*.9)*(1.-uNight*.55);
            float on=step(face>2.5&&face<3.5?.3:.7,hash1(cell*1.7+vec2(vSide,vId)+.37)); float warm=hash1(cell.yx+vId);
            vGlow+=win*on*smoothstep(.15,.8,uNight)*mix(vec3(1.,.62,.28),vec3(.95,.9,.78),warm)*(.35+.65*h)*.95;
          }
        } }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vGlow;');
  };
  return m;
}

interface Chunk { list: Building[]; x: number; z: number; walls: THREE.InstancedMesh | null; fine: THREE.InstancedMesh | null; roofs: THREE.InstancedMesh | null; key: string }

/** Scenery buildings, drawn as instanced boxes with windows worked out in the shader. */
export class Buildings {
  readonly group = new THREE.Group();
  private readonly chunks = new Map<string, Chunk>();
  private readonly wall = facade();
  private readonly tile = new THREE.MeshLambertMaterial({ flatShading: true });
  private readonly cube = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  private readonly gable: THREE.BufferGeometry;

  constructor(private readonly game: Game) {
    const g = new THREE.BufferGeometry(), a = 0.5, t = 0.28;
    // Hipped roof.
    const p = { a: [-a, 0, -a], b: [a, 0, -a], c: [a, 0, a], d: [-a, 0, a], e: [-t, 1, 0], f: [t, 1, 0] };
    const tri = [p.a, p.e, p.f, p.a, p.f, p.b, p.c, p.f, p.e, p.c, p.e, p.d, p.d, p.e, p.a, p.b, p.f, p.c, p.a, p.b, p.c, p.a, p.c, p.d];
    g.setAttribute('position', new THREE.Float32BufferAttribute(tri.flat(), 3));
    g.computeVertexNormals();
    this.gable = g;
    for (const b of game.buildings) {
      const ix = Math.floor(b.x / CHUNK), iz = Math.floor(b.z / CHUNK), k = `${ix},${iz}`;
      let c = this.chunks.get(k);
      if (!c) this.chunks.set(k, (c = { list: [], x: (ix + 0.5) * CHUNK, z: (iz + 0.5) * CHUNK, walls: null, fine: null, roofs: null, key: '?' }));
      c.list.push(b);
    }
    this.sync();
  }
  sync(): void {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
    for (const c of this.chunks.values()) {
      const key = c.list.filter((b) => this.game.gone.has(b.id)).map((b) => b.id).join();
      if (key === c.key) continue;
      c.key = key;
      for (const o of [c.walls, c.fine, c.roofs]) if (o) { o.removeFromParent(); o.geometry.dispose(); o.dispose(); }
      const boxes: Box[] = [], roofs: Box[] = [];
      for (const b of c.list) { if (this.game.gone.has(b.id)) continue; const p = parts(b); boxes.push(...p.boxes); if (p.roof) roofs.push(p.roof); }
      const make = (list: Box[], geo: THREE.BufferGeometry, mat: THREE.Material) => {
        if (!list.length) return null;
        const g = geo.clone(), dims = new Float32Array(list.length * 4), ids = new Float32Array(list.length), o = new THREE.InstancedMesh(g, mat, list.length);
        list.forEach((b, i) => {
          q.setFromAxisAngle(up, b.rot);
          o.setMatrixAt(i, m.compose(v.set(b.x - c.x, b.y, b.z - c.z), q, s.set(b.w, b.h, b.d)));
          o.setColorAt(i, col.set(b.col));
          dims.set([b.w, b.h, b.d, b.face], i * 4); ids[i] = b.seed;
        });
        g.setAttribute('dims', new THREE.InstancedBufferAttribute(dims, 4));
        g.setAttribute('bid', new THREE.InstancedBufferAttribute(ids, 1));
        o.position.set(c.x, 0, c.z);
        o.castShadow = o.receiveShadow = true;
        o.computeBoundingSphere();
        this.group.add(o);
        return o;
      };
      c.walls = make(boxes.filter((b) => !b.fine), this.cube, this.wall);
      c.fine = make(boxes.filter((b) => b.fine), this.cube, this.wall);
      c.roofs = make(roofs, this.gable, this.tile);
    }
  }
  /** Balconies, tanks and parapets are left out beyond `reach` metres. */
  update(eye: THREE.Vector3, reach: number): void {
    for (const c of this.chunks.values()) if (c.fine) c.fine.visible = Math.hypot(eye.x - c.x, eye.y, eye.z - c.z) < reach;
  }
}
