import * as THREE from 'three';
import { clamp } from '../sim/curve';
import { junctionOf } from '../sim/junction';
import { pathOf, type Network } from '../sim/network';
import { BRIDGE_AT, kindAt, type Interval, type Span } from '../sim/profile';
import { halfWidth } from '../sim/roadTypes';
import { urbanAt, woodAt } from '../sim/town';
import type { Terrain } from '../sim/terrain';
import type { Box } from '../game';
import { GLSL, HOLE, U, useShared } from './env';
import { ZONE_GLSL } from './zones';

/** Land along the river is never coarser than RIVER, so that the river does not break up from far away. */
const ROOT = 24576, MIN = 192, CELLS = 28, RIVER = 1536;
/** Length of open cutting kept in front of and just inside a tunnel mouth. */
export const PORTAL_CUT = 14;

export interface RoadView { net: Network; structures: ReadonlyMap<number, Interval[]>; troughs: ReadonlyMap<number, Span[]>; terrain: Terrain }
interface Tile { x: number; z: number; size: number; key: string; land: THREE.Mesh | null; water: THREE.Mesh | null; dirty: boolean; used: number; kids: Tile[] | null; river: boolean }

/** Shapes the ground to roads: banks up to raised ones, cuts down to sunken ones. */
export function carve(h: Float32Array, road: Float32Array, n: number, x0: number, z0: number, cell: number, view: RoadView): void {
  const x1 = x0 + (n - 1) * cell, z1 = z0 + (n - 1) * cell, cap = new Float32Array(n * n).fill(Infinity);
  for (const seg of view.net.segs.values()) {
    const p = pathOf(seg), half = halfWidth(seg.type), band = half + cell * 1.45, R = band + 22;
    if (p.minX > x1 + R || p.maxX < x0 - R || p.minZ > z1 + R || p.maxZ < z0 - R) continue;
    const iv = view.structures.get(seg.id)!, sunk = view.troughs.get(seg.id) ?? [];
    const trim = (id: number, atA: boolean) => { const j = junctionOf(view.net, view.net.nodes.get(id)!); return j.plain ? 0 : j.arms.find((a) => a.arm.seg === seg && a.arm.atA === atA)?.trim ?? 0; };
    const t0 = trim(seg.a, true), t1 = p.length - trim(seg.b, false);
    const best = new Map<number, [number, number, number]>(), decks = new Map<number, [number, number]>();
    for (let c = 0; c < p.pts.length; c++) {
      const q = p.pts[c]!, q0 = p.pts[c - 1] ?? q, q1 = p.pts[c + 1] ?? q, reach = (q1.s - q0.s) / 2, rise = (q1.y - q0.y) / (q1.s - q0.s || 1);
      let open = kindAt(iv, q.s) === 'open';
      if (!open && kindAt(iv, q.s) === 'tunnel') {
        const t = iv.find((i) => q.s <= i.s1)!;
        // A mouth with a walled approach needs no cutting of its own.
        open = !sunk.some((r) => Math.abs(r.s0 - t.s1) < 1 || Math.abs(r.s1 - t.s0) < 1) && ((t.s0 > 0 && q.s - t.s0 < PORTAL_CUT) || (t.s1 < p.length && t.s1 - q.s < PORTAL_CUT));
      }
      // A bridge at ground level, as over an underpass, still needs the land shaped to meet it.
      if (kindAt(iv, q.s) === 'bridge') { const h = view.terrain.heightAt(q.x, q.z); open = h > 0.6 && Math.abs(q.y - h) < BRIDGE_AT; }
      // Ground nearest to a tunnel or a walled stretch keeps its natural shape, so hills stay whole above them.
      // Walls stop at a junction, which is wider than the road, so the land there slopes instead.
      const mouth = (t0 > 0 && q.s < t0 + 1) || (t1 < p.length && q.s > t1 - 1);
      const walled = mouth ? undefined : sunk.find((r) => q.s > r.s0 + 1 && q.s < r.s1 - 1), natural = (!open && kindAt(iv, q.s) === 'tunnel') || (walled && q.s > walled.s0 + 12 && q.s < walled.s1 - 12);
      const deck = !open && !walled && kindAt(iv, q.s) === 'bridge';
      if ((walled || !open) && !natural && !deck) continue;
      const i0 = Math.max(0, Math.ceil((q.x - R - x0) / cell)), i1 = Math.min(n - 1, Math.floor((q.x + R - x0) / cell));
      const j0 = Math.max(0, Math.ceil((q.z - R - z0) / cell)), j1 = Math.min(n - 1, Math.floor((q.z + R - z0) / cell));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const d = Math.hypot(x0 + i * cell - q.x, z0 + j * cell - q.z);
        if (d > R) continue;
        const k = j * n + i, b = best.get(k);
        if (deck) { const e = decks.get(k); if (!e) decks.set(k, [d, q.y]); else if (d < e[0]) { e[0] = d; e[1] = q.y; } continue; }
        // Height of the road right beside this spot, not just at the nearest point measured along it.
        const along = (x0 + i * cell - q.x) * q.tx + (z0 + j * cell - q.z) * q.tz, y = natural ? NaN : q.y + rise * clamp(along, -reach, reach);
        if (!b) best.set(k, [d, y, mouth ? 4 : 0]); else if (d < b[0]) { b[0] = d; b[1] = y; b[2] = mouth ? 4 : 0; }
      }
    }
    for (const [k, [d, y, more]] of best) {
      if (Number.isNaN(y)) continue;
      const out = Math.max(0, d - band - more), base = y - 0.32;
      h[k] = clamp(h[k]!, base - out * 0.55, base + out * 0.8);
      if (out === 0) cap[k] = Math.min(cap[k]!, base);
      road[k] = Math.max(road[k]!, 1 - clamp((d - half) / 9, 0, 1));
    }
    // The bank that carries a bridge's end must not rise through the bridge itself.
    for (const [k, [d, y]] of decks) if (d < band && d < (best.get(k)?.[0] ?? Infinity)) cap[k] = Math.min(cap[k]!, y - 0.5);
  }
  for (const node of view.net.nodes.values()) {
    const ring = node.ctl?.kind === 'roundabout' ? junctionOf(view.net, node).ring : null;
    if (!ring || Math.abs(node.y - view.terrain.heightAt(node.x, node.z)) > BRIDGE_AT) continue;
    const half = ring.outer + 2.5, band = half + cell * 1.45, R = band + 18;
    if (node.x > x1 + R || node.x < x0 - R || node.z > z1 + R || node.z < z0 - R) continue;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const dx = x0 + i * cell - node.x, dz = z0 + j * cell - node.z, d = Math.hypot(dx, dz);
      if (d > R) continue;
      const k = j * n + i, out = Math.max(0, d - band), base = ring.y(Math.atan2(dz, dx)) - 0.4;
      h[k] = clamp(h[k]!, base - out * 0.55, base + out * 0.8);
      if (out === 0) cap[k] = Math.min(cap[k]!, base);
      road[k] = Math.max(road[k]!, 1 - clamp((d - half) / 9, 0, 1));
    }
  }
  for (let k = 0; k < h.length; k++) if (h[k]! > cap[k]!) h[k] = cap[k]!;
}

/** Seen from higher than this, the finest patterns are too small to show, so they are left out. */
const FAR = 4500;
const FAR_DEF = { FAR: '' };
function landMaterial(far: boolean): THREE.Material {
  const m = new THREE.MeshLambertMaterial();
  if (far) m.defines = { ...FAR_DEF };
  m.onBeforeCompile = (s) => {
    useShared(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aux; varying vec3 vAux; varying vec3 vW; varying vec3 vN2;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAux=aux; vW=(modelMatrix*vec4(position,1.)).xyz; vN2=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAux; varying vec3 vW; varying vec3 vN2;${GLSL}${HOLE}${ZONE_GLSL}
      vec3 crop(float h){ if(h<.22) return vec3(.17,.215,.075); if(h<.4) return vec3(.33,.285,.125); if(h<.6) return vec3(.12,.18,.06); if(h<.74) return vec3(.235,.18,.115); if(h<.88) return vec3(.155,.21,.075); return vec3(.27,.28,.115); }`)
      .replace('#include <color_fragment>', `
      cutHole(vW.xz);
      vec4 n1=texture2D(uNoise,vW.xz/1900.), n2=texture2D(uNoise,vW.zx/310.);
      #ifdef FAR
      vec4 n3=vec4(.5);
      #else
      vec4 n3=texture2D(uNoise,vW.xz/37.);
      #endif
      float px=length(fwidth(vW.xz));
      float near=1.-smoothstep(.25,1.6,px);
      float slope=1.-normalize(vN2).y;
      vec3 c=mix(vec3(.105,.145,.05),vec3(.175,.195,.08),n1.r);
      c=mix(c,vec3(.25,.225,.115),smoothstep(.5,.78,n2.r)*.55);
      c*=.8+.4*n3.r;
      // Farmland on open, level ground, in plots of uneven size.
      float farm=smoothstep(.45,.5,n1.g+.08*(n2.g-.5))*smoothstep(45.,24.,vW.y)*smoothstep(4.2,5.4,vW.y)*smoothstep(.05,.02,slope)*smoothstep(.16,.02,vAux.y)*smoothstep(.62,.5,vAux.z);
      // Painted farmland is always fields; any other zone is cleared of them.
      vec3 zn=zoneAt(vW.xz); float mine=zn.x>4.5&&zn.x<5.5?1.:0.;
      farm=mine>.5?smoothstep(.5,.6,zn.y)*smoothstep(.3,.1,slope):zn.x>.5?0.:farm;
      if(farm>.01){
        vec4 wp=texture2D(uNoise,vW.xz/2600.); vec2 q=mat2(.94,-.34,.34,.94)*vW.xz+(wp.rg-.5)*150.+(n2.rg-.5)*5.;
        vec2 cs=vec2(260.,190.); vec2 id=floor(q/cs), f=q-id*cs; float k=1.;
        for(int i=0;i<3;i++){ float r=hash1(id+k*7.3), cut=mix(.32,.68,hash1(id.yx+k*3.1)); if(i==2&&r<.4) break;
          if(cs.x>cs.y*(.7+r*.6)){ float m=cs.x*cut; if(f.x<m){ cs.x=m; id+=vec2(.13,.31)*k; } else { f.x-=m; cs.x-=m; id+=vec2(.57,.11)*k; } }
          else { float m=cs.y*cut; if(f.y<m){ cs.y=m; id+=vec2(.29,.41)*k; } else { f.y-=m; cs.y-=m; id+=vec2(.07,.73)*k; } } k+=1.; }
        float hh=hash1(id+.5); vec3 fc=crop(hh)*(.8+.4*n3.r)*(.9+.2*hash1(id*1.7));
        float w=px*.7, fur=.5+.5*sin((hh>.5?q.x:q.y)*2.2); fc*=mix(1.,.84+.26*fur,near*.8);
        float ed=min(min(f.x,cs.x-f.x),min(f.y,cs.y-f.y)); float hedge=(1.-smoothstep(.8,2.6+w,ed+n3.g*1.8))/(1.+px*.25);
        fc=mix(fc,vec3(.07,.1,.035),hedge*.75);
        c=mix(c,fc,farm);
      }
      // Woodland floor, which also stands in for distant trees.
      c=mix(c,vec3(.055,.085,.03)*(.6+.8*n3.r),smoothstep(.49,.6,vAux.z)*.85*(1.-mine)*smoothstep(3.5,6.,vW.y)*(1.-smoothstep(.0,.06,vAux.y)));
      // Town ground: paved plots and worn grass.
      vec3 paved=mix(vec3(.25,.235,.205),vec3(.13,.16,.07),smoothstep(.4,.56,texture2D(uNoise,vW.xz/140.).g))*(.8+.4*n3.g);
      c=mix(c,paved,smoothstep(.02,.4,vAux.y)*.88*smoothstep(3.,4.5,vW.y));
      // Verges.
      c=mix(c,mix(vec3(.23,.195,.13),vec3(.13,.17,.06),n3.r*1.3-.1),smoothstep(.0,.9,vAux.x)*.75);
      // Rock and sand.
      c=mix(c,vec3(.23,.21,.185)*(.7+.6*n3.r),smoothstep(.17,.34,slope+n2.r*.08));
      float beach=1.-smoothstep(2.1,3.6,vW.y+n2.g*1.4);
      vec3 sand=mix(vec3(.56,.46,.31),vec3(.48,.385,.255),n3.g); sand=mix(sand,vec3(.27,.22,.155),1.-smoothstep(.1,.75,vW.y));
      c=mix(c,sand,beach*(1.-smoothstep(.25,.4,slope)));
      // Zones on show: solid where a road can serve them, striped where none can, with a firm edge.
      if(uZoneShow>.01&&zn.x>.5){
        vec3 zc=zoneCol(zn.x); float wide=px*.14, stripe=smoothstep(.5-wide,.5+wide,abs(fract((vW.x+vW.z)/17.)-.5)*2.);
        float in2=smoothstep(.45,.55,zn.z), edge=1.-smoothstep(.60,.60+.05+px*.06,zn.y);
        float a=mix(.16+.3*stripe*(1.-smoothstep(4.,9.,px)),.55,in2); a=max(a,edge*.95);
        c=mix(c,mix(zc,min(zc*1.5,vec3(1.)),edge),a*uZoneShow);
      }
      diffuseColor.rgb=c;`);
  };
  return m;
}

function waterMaterial(far: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    defines: far ? { ...FAR_DEF } : {},
    transparent: true, depthWrite: false, fog: true,
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...U },
    vertexShader: `attribute float depth; varying float vDepth; varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vDepth=depth; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying float vDepth; varying vec3 vW;
      #include <common>
      #include <fog_pars_fragment>
      ${GLSL}${HOLE}
      vec2 rip(vec2 p,float s,vec2 v){ vec4 a=texture2D(uNoise,p/s+v*uTime); return a.rg+a.bb*.25; }
      void main(){
        cutHole(vW.xz);
        vec3 V=normalize(cameraPosition-vW); float dist=length(cameraPosition-vW);
        vec2 g=vec2(0.);
        #ifndef FAR
        g=rip(vW.xz,34.,vec2(.011,.006))+rip(vW.zx,21.,vec2(-.009,.012))-1.2;
        #endif
        g+= (rip(vW.xz,190.,vec2(.0016,-.002))-.6)*.8;
        float amp=.17/(1.+dist*.0011);
        vec3 N=normalize(vec3(g.x*amp,1.,g.y*amp));
        float fres=.03+.97*pow(1.-max(dot(N,V),0.),5.);
        vec3 R=reflect(-V,N); R.y=abs(R.y);
        vec3 sky=mix(uSkyLow,uSkyTop,1.-exp(-R.y*4.));
        float day=1.-uNight*.86;
        vec3 shallow=vec3(.12,.36,.34)*day, deep=vec3(.012,.085,.115)*day;
        vec3 body=mix(shallow,deep,1.-exp(-vDepth*.32));
        body*=.85+.3*texture2D(uNoise,vW.xz/900.).r;
        vec3 c=mix(body,sky,fres);
        float sp=max(dot(R,uSunDir),0.); c+=uSunCol*(pow(sp,260.)*1.7+pow(sp,28.)*.1);
        float wave=.5;
        #ifndef FAR
        wave=texture2D(uNoise,vW.xz/26.+vec2(uTime*.012,0.)).r;
        #endif
        float foam=smoothstep(.62,.0,vDepth-wave*.75+.22*sin(uTime*.7+vW.x*.02+vW.z*.03));
        c=mix(c,vec3(.86,.9,.9)*day,foam*.5);
        gl_FragColor=vec4(c,clamp(.32+vDepth*.62,0.,.985));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}

/** Ground and water as a quadtree: small tiles near the camera, large ones far away. */
export class Land {
  readonly group = new THREE.Group();
  private readonly mats = [landMaterial(false), landMaterial(true)] as const;
  private readonly wmats = [waterMaterial(false), waterMaterial(true)] as const;
  private far: 0 | 1 = 0;
  private readonly root: Tile;
  private frame = 0;
  private ready = 0;
  private readonly live = new Set<Tile>();
  private readonly index: Uint16Array;
  busy = true;

  constructor(private readonly terrain: Terrain, private view: RoadView) {
    this.root = this.tile(0, 0, ROOT);
    // Never drawn: these only let the far away materials be prepared in advance.
    for (const m of [this.mats[1], this.wmats[1]]) { const o = new THREE.Mesh(new THREE.BufferGeometry(), m); o.visible = false; o.receiveShadow = m === this.mats[1]; this.group.add(o); }
    const n = CELLS + 1, idx: number[] = [];
    for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) {
      const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
      if ((i + j) & 1) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b);
    }
    // Skirt hides hairline gaps where tile sizes meet.
    const edge: number[] = [];
    for (let i = 0; i < CELLS; i++) edge.push(i);
    for (let j = 0; j < CELLS; j++) edge.push(j * n + CELLS);
    for (let i = CELLS; i > 0; i--) edge.push(CELLS * n + i);
    for (let j = CELLS; j > 0; j--) edge.push(j * n);
    this.edge = edge;
    const s0 = n * n;
    edge.forEach((v, k) => { const k2 = (k + 1) % edge.length; idx.push(v, edge[k2]!, s0 + k, edge[k2]!, s0 + k2, s0 + k); });
    this.index = new Uint16Array(idx);
  }
  private readonly edge: number[];

  private tile(x: number, z: number, size: number): Tile {
    return { x, z, size, key: `${x},${z},${size}`, land: null, water: null, dirty: true, used: 0, kids: null, river: size > RIVER && this.terrain.riverIn(x, z, size) };
  }
  setRoads(view: RoadView, dirty: Box[]): void {
    this.view = view;
    for (const t of this.live) {
      const h = t.size / 2;
      if (dirty.some((b) => b.x0 < t.x + h && b.x1 > t.x - h && b.z0 < t.z + h && b.z1 > t.z - h)) t.dirty = true;
    }
    this.busy = true;
  }

  private make(t: Tile): void {
    const cell = t.size / CELLS, n = CELLS + 3, x0 = t.x - t.size / 2 - cell, z0 = t.z - t.size / 2 - cell;
    const h = new Float32Array(n * n), road = new Float32Array(n * n);
    let low = Infinity;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) low = Math.min(low, (h[j * n + i] = this.terrain.heightAt(x0 + i * cell, z0 + j * cell, cell > 40 ? cell * 0.95 : 0)));
    if (cell <= 40) carve(h, road, n, x0, z0, cell, this.view);
    const m = CELLS + 1, count = m * m + this.edge.length;
    const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), aux = new Float32Array(count * 3);
    const depth = low < 0 ? new Float32Array(m * m) : null;
    let ymin = Infinity, ymax = -Infinity;
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
      const k = j * m + i, q = (j + 1) * n + i + 1, y = h[q]!;
      const nx = h[q - 1]! - h[q + 1]!, nz = h[q - n]! - h[q + n]!, l = Math.hypot(nx, 2 * cell, nz);
      pos[k * 3] = (i - CELLS / 2) * cell; pos[k * 3 + 1] = y; pos[k * 3 + 2] = (j - CELLS / 2) * cell;
      nor[k * 3] = nx / l; nor[k * 3 + 1] = (2 * cell) / l; nor[k * 3 + 2] = nz / l;
      aux[k * 3] = road[q]!; aux[k * 3 + 1] = urbanAt(t.x + pos[k * 3]!, t.z + pos[k * 3 + 2]!); aux[k * 3 + 2] = woodAt(t.x + pos[k * 3]!, t.z + pos[k * 3 + 2]!, this.terrain.seed);
      if (depth) depth[k] = -y;
      ymin = Math.min(ymin, y); ymax = Math.max(ymax, y);
    }
    this.edge.forEach((v, e) => {
      const k = m * m + e;
      for (let c = 0; c < 3; c++) { pos[k * 3 + c] = pos[v * 3 + c]!; nor[k * 3 + c] = nor[v * 3 + c]!; aux[k * 3 + c] = aux[v * 3 + c]!; }
      pos[k * 3 + 1]! -= t.size * 0.03 + 2;
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('aux', new THREE.BufferAttribute(aux, 3));
    g.setIndex(new THREE.BufferAttribute(this.index, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, (ymin + ymax) / 2, 0), Math.hypot(t.size * 0.71, (ymax - ymin) / 2 + t.size * 0.03));
    const vis = t.land?.visible ?? false;
    this.drop(t);
    t.land = new THREE.Mesh(g, this.mats[this.far]);
    t.land.receiveShadow = true;
    t.land.position.set(t.x, 0, t.z);
    t.land.visible = vis;
    this.group.add(t.land);
    if (depth) {
      const idx: number[] = [];
      for (let e = 0; e < CELLS * CELLS * 6; e += 3) {
        const [a, b, c] = [this.index[e]!, this.index[e + 1]!, this.index[e + 2]!];
        if (depth[a]! > 0 || depth[b]! > 0 || depth[c]! > 0) idx.push(a, b, c);
      }
      if (idx.length) {
        const w = new THREE.BufferGeometry(), wp = pos.slice(0, m * m * 3);
        for (let k = 1; k < wp.length; k += 3) wp[k] = 0;
        w.setAttribute('position', new THREE.BufferAttribute(wp, 3));
        w.setAttribute('depth', new THREE.BufferAttribute(depth, 1));
        w.setIndex(idx);
        t.water = new THREE.Mesh(w, this.wmats[this.far]);
        t.water.position.copy(t.land.position);
        t.water.visible = vis;
        this.group.add(t.water);
      }
    }
    t.dirty = false;
    this.live.add(t);
  }
  private drop(t: Tile): void {
    for (const m of [t.land, t.water]) if (m) { this.group.remove(m); m.geometry.dispose(); }
    t.land = t.water = null;
    this.live.delete(t);
  }

  /** Picks the tiles to draw, building a few missing ones per frame. `budget` is in milliseconds. */
  update(eye: THREE.Vector3, detail: number, budget: number): void {
    this.frame++;
    const far = eye.y > FAR ? 1 : 0;
    if (far !== this.far) { this.far = far; for (const t of this.live) { t.land!.material = this.mats[far]; if (t.water) t.water.material = this.wmats[far]; } }
    for (const t of this.live) { t.land!.visible = false; if (t.water) t.water.visible = false; }
    const until = performance.now() + budget;
    let pending = false;
    const want: { t: Tile; d: number }[] = [];
    const show = (t: Tile): void => { t.used = this.frame; t.land!.visible = true; if (t.water) t.water.visible = true; if (t.dirty) want.push({ t, d: 0 }); };
    const visit = (t: Tile): void => {
      t.used = this.frame;
      const h = t.size / 2, dx = Math.max(0, Math.abs(eye.x - t.x) - h), dz = Math.max(0, Math.abs(eye.z - t.z) - h);
      const d = Math.hypot(dx, dz, Math.max(0, eye.y - 20));
      if (t.river || (t.size > MIN && d < t.size * detail)) {
        const q = t.size / 4;
        t.kids ??= [this.tile(t.x - q, t.z - q, t.size / 2), this.tile(t.x + q, t.z - q, t.size / 2), this.tile(t.x - q, t.z + q, t.size / 2), this.tile(t.x + q, t.z + q, t.size / 2)];
        const missing = t.kids.filter((k) => !k.land);
        if (!missing.length || !t.land) { for (const k of t.kids) if (k.land) visit(k); else want.push({ t: k, d: d / t.size }); if (!missing.length) return; }
        else for (const k of missing) { k.used = this.frame; want.push({ t: k, d: d / t.size }); }
      }
      if (t.land) show(t);
    };
    if (!this.root.land) this.make(this.root);
    visit(this.root);
    want.sort((a, b) => a.d - b.d);
    for (const { t } of want) {
      if (performance.now() > until) { pending = true; break; }
      if (t.dirty || !t.land) { this.make(t); if (t.used !== this.frame) t.used = this.frame; pending = true; }
    }
    for (const t of this.live) if (t !== this.root && this.frame - t.used > 400) this.drop(t);
    this.ready = want.length;
    this.busy = pending || this.ready > 0;
  }
}
