import * as THREE from 'three';
import type { Building } from '../sim/town';
import type { Game } from '../game';
import { design } from './architect';
import { GLSL, useShared } from './env';
import { Mesh } from './shapes';

const CHUNK = 260, ROUGH = 1900;

function facade(): THREE.Material {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => {
    useShared(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec2 wall; attribute vec4 info; varying vec2 vU; varying vec3 vW,vWN; flat varying vec3 vI;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vU=wall; vI=info.xyz; vW=(modelMatrix*vec4(position,1.)).xyz; vWN=normal;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vU; varying vec3 vW,vWN; flat varying vec3 vI; vec3 vGlow; ${GLSL}
      vec2 boxIn(vec2 p,vec2 lo,vec2 hi,vec2 px){ return smoothstep(lo-px,lo+px,p)*(1.-smoothstep(hi-px,hi+px,p)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vGlow=vec3(0.);
      { float face=floor(vI.x+.5), id=vI.y*.37; vec3 N=normalize(vWN), V=normalize(cameraPosition-vW);
        vec3 grain=texture2D(uNoise,(abs(N.y)>.5?vW.xz:vec2(vW.x+vW.z,vW.y*.35))/23.+id).rgb;
        vec2 fw=fwidth(vU)+1e-4; float px=max(fw.x,fw.y);
        bool windows=(face>.5&&face<5.5);
        if(!windows){
          diffuseColor.rgb*=.84+.3*grain.r;
          if(face>5.5&&face<6.5){ float r=abs(fract(vU.y/.42)-.5), c=abs(fract(vU.x/.3)-.5); float k=1.-smoothstep(.1,.6,px); diffuseColor.rgb*=1.+k*(.5*(r-.25)+.35*(c-.25)); diffuseColor.rgb*=.86+.3*hash1(floor(vec2(vU.x/.3,vU.y/.42))+id)*k+.15*(1.-k); }
          else if(face>6.5&&face<7.5) diffuseColor.rgb*=.6+.9*texture2D(uNoise,vW.xz/3.).g;
          else if(face>7.5&&face<8.5){ vec2 g=abs(fract(vU/.5)-.5); diffuseColor.rgb+=step(.46,max(g.x,g.y))*.12; vec3 R=reflect(-V,N); vGlow=mix(uSkyLow,uSkyTop,.6)*(.1+.5*pow(1.-max(dot(N,V),0.),3.))*(1.-uNight*.8); }
          else if(face>8.5&&face<9.5){ vec2 g=abs(fract(vW.xz/2.4)-.5); diffuseColor.rgb*=.92-.1*step(.487,max(g.x,g.y))*(1.-smoothstep(.04,.2,px))+.12*(grain.g-.5); }
          else if(face>9.5&&face<10.5) diffuseColor.rgb*=1.-.16*(1.-smoothstep(.06,.3,px))*step(.5,fract(vU.x/.34));
          else if(face>10.5) vGlow=diffuseColor.rgb*smoothstep(.2,.8,uNight)*.7;
        } else {
          bool glass=face>1.5&&face<2.5, shop=face>2.5&&face<3.5, ribbon=face>4.5; float bw=face<1.5?3.2:glass?1.5:shop?3.6:ribbon?2.4:3.4, fh=3.2;
          vec2 cell=floor(vU+1e-3), f=fract(vU); float h=hash1(cell+vec2(id,vI.z)), h2=hash1(cell.yx*1.3+vec2(vI.z,id)+.71);
          bool ground=cell.y<.5&&!shop;
          vec2 lo=glass?vec2(.03,.2):shop?vec2(.05,.06):ribbon?vec2(.02,.32):vec2(.27,.3), hi=glass?vec2(.97,.98):shop?vec2(.95,.82):ribbon?vec2(.98,.86):vec2(.73,.82);
          // Some flats have tall balcony doors, and some walls are left blank.
          bool blank=false;
          if(face<1.5){ float t=hash1(vec2(cell.x*3.1+vI.z,id)); if(t>.62){lo=vec2(.16,.04);hi=vec2(.84,.82);} else if(t<.16){lo=vec2(.38,.52);hi=vec2(.62,.8);} }
          if(face>3.5&&face<4.5) blank=hash1(vec2(cell.x*2.3+vI.z,cell.y+id))<.22;
          vec2 e=boxIn(f,lo,hi,fw*.6); float open=blank?0.:e.x*e.y, far=smoothstep(.22,.8,px), avg=blank?0.:(hi.x-lo.x)*(hi.y-lo.y);
          // Glass sits back from the wall: slide the view into the opening and see whether it meets the side.
          float D=glass?.1:shop?.5:.28, c=max(dot(N,V),.12); vec3 T=vec3(-N.z,0.,N.x);
          vec2 q=f-vec2(dot(V,T)/bw,V.y/fh)*D/c, ee=boxIn(q,lo,hi,fw*.6); float seen=mix(ee.x*ee.y,1.,far);
          vec3 wallCol=diffuseColor.rgb*(.84+.3*grain.r);
          wallCol*=1.-.18*smoothstep(.45,.8,texture2D(uNoise,vec2((vW.x+vW.z)/3.1,vW.y/60.)+id).g);
          vec2 r=(q-lo)/(hi-lo); float frame=glass?.0:.035;
          float bars=glass?max(step(.985,f.x)+step(f.x,.015),0.):max(max(step(r.x,frame*1.6)+step(1.-frame*1.6,r.x),step(r.y,frame*1.4)+step(1.-frame*1.4,r.y)),step(abs(r.x-.5),frame*.7)); bars=clamp(bars,0.,1.)*(1.-far);
          vec3 R=reflect(-V,N); R.xz+=(h-.5)*.05; float fr=(glass?.2:.1)+.75*pow(1.-max(dot(N,V),0.),3.);
          vec3 sky=mix(uSkyLow,uSkyTop,1.-exp(-max(R.y,0.)*3.5)); sky=mix(sky*.38,sky,smoothstep(-.12,.14,R.y));
          // Reflections of a skyline break up large glass walls.
          float line=.1+.16*texture2D(uNoise,vec2(atan(R.x,R.z)*.35,id)).r; if(glass||ribbon) sky*=mix(.62,1.,smoothstep(line-.03,line+.03,R.y));
          float curtain=step(.42,h2)*(1.-(glass?.0:1.)*step(.3,abs(r.x-.5)*step(.75,h2)*0.)); float drape=(glass||shop)?0.:step(r.x,.18+.35*h)+step(.82-.3*h2,r.x);
          vec3 inside=mix(vec3(.035,.045,.052),vec3(.09,.085,.075),h); inside=mix(inside,mix(vec3(.42,.38,.31),vec3(.3,.34,.36),h)*.8,clamp(drape,0.,1.)*curtain);
          if(shop) inside=mix(vec3(.10,.085,.07),vec3(.28,.2,.13),h)*(.5+.7*r.y);
          if(glass) inside=diffuseColor.rgb*(.2+.2*h);
          vec3 pane=mix(inside,glass?diffuseColor.rgb*.75:mix(wallCol,vec3(.75),.35),bars);
          vec3 jamb=wallCol*(q.y>hi.y?.42:q.y<lo.y?1.05:.66);
          vec3 opening=mix(jamb,pane,seen);
          vec3 solid=glass?mix(diffuseColor.rgb*.55,vec3(.5),.12):wallCol;
          if(!glass&&!shop&&!blank){ float sill=step(abs(f.y-lo.y+.018),.02)*step(lo.x-.04,f.x)*step(f.x,hi.x+.04); float lintel=step(abs(f.y-hi.y-.03),.03)*step(lo.x-.05,f.x)*step(f.x,hi.x+.05); solid=mix(solid,mix(solid,vec3(.8,.78,.72),.55),(sill+lintel)*(1.-far)); }
          if(ribbon) solid*=1.-.1*step(.94,f.y);
          // Floor line and the soft dirt near the ground.
          solid*=1.-.1*(1.-far)*step(f.y,.025); solid*=mix(.78,1.,smoothstep(0.,.6,vU.y));
          float w=mix(open,avg,far); diffuseColor.rgb=mix(solid,opening,w);
          float lit=w*seen*(1.-bars);
          vGlow=lit*(sky*fr+uSunCol*pow(max(dot(R,uSunDir),0.),90.)*.9)*(1.-uNight*.55);
          float on=step(shop?.2:glass?.62:.58,hash1(cell*1.7+vec2(vI.z,id)+.37)); vec3 warm=mix(vec3(1.,.6,.27),vec3(1.,.88,.7),hash1(cell.yx+id));
          vGlow+=lit*on*smoothstep(.15,.8,uNight)*warm*(.3+.6*h)*(1.-.45*clamp(drape,0.,1.)*curtain)*.95;
        } }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vGlow;');
  };
  return m;
}

interface Chunk { list: Building[]; x: number; z: number; key: string; far: THREE.Mesh | null; near: THREE.Mesh | null; /** Simplest version, for a town seen from high up. */ rough: THREE.Mesh | null }

/** Scenery buildings. Every chunk has a light version, and a detailed one made only when the eye is close. */
export class Buildings {
  readonly group = new THREE.Group();
  private readonly chunks = new Map<string, Chunk>();
  private readonly mat = facade();
  /** True while detailed buildings nearby are still waiting to be made. */
  busy = false;

  constructor(private readonly game: Game) {
    for (const b of game.buildings) {
      const ix = Math.floor(b.x / CHUNK), iz = Math.floor(b.z / CHUNK), k = `${ix},${iz}`;
      let c = this.chunks.get(k);
      if (!c) this.chunks.set(k, (c = { list: [], x: (ix + 0.5) * CHUNK, z: (iz + 0.5) * CHUNK, key: '?', far: null, near: null, rough: null }));
      c.list.push(b);
    }
    this.sync();
  }
  /** Level the plot is built up to: the highest ground beneath it, within reason. */
  private ground(b: Building): number {
    const t = this.game.terrain, c = Math.cos(b.rot), s = Math.sin(b.rot);
    let y = b.y;
    for (const u of [-0.6, 0, 0.6]) for (const v of [-0.6, 0, 0.6]) y = Math.max(y, t.heightAt(b.x + u * b.w * c + v * b.d * s, b.z - u * b.w * s + v * b.d * c));
    return Math.min(y, b.y + 3);
  }
  private put(c: Chunk, m: Mesh): THREE.Mesh | null {
    if (m.empty) return null;
    const o = new THREE.Mesh(m.build(c.x, c.z), this.mat);
    o.position.set(c.x, 0, c.z);
    o.castShadow = o.receiveShadow = true;
    this.group.add(o);
    return o;
  }
  private make(c: Chunk, detailed: boolean, rough = false): THREE.Mesh | null {
    const m = new Mesh(rough);
    for (const b of c.list) if (!this.game.gone.has(b.id)) design(b, this.ground(b), m, detailed ? m : null);
    return this.put(c, m);
  }
  private drop(o: THREE.Mesh | null): null { o?.removeFromParent(); o?.geometry.dispose(); return null; }
  sync(): void {
    for (const c of this.chunks.values()) {
      const key = c.list.filter((b) => this.game.gone.has(b.id)).map((b) => b.id).join();
      if (key === c.key) continue;
      c.key = key;
      if (this.job?.c === c) this.job = null;
      const near = c.near !== null;
      this.drop(c.far); c.near = this.drop(c.near); c.rough = this.drop(c.rough);
      c.far = this.make(c, false);
      if (near) { c.near = this.make(c, true); if (c.far) c.far.visible = c.near === null; }
    }
  }
  /** Detailed chunk being made, a few buildings per frame so that moving stays smooth. */
  private job: { c: Chunk; m: Mesh; i: number } | null = null;
  /** Swaps in detail within `reach` metres, nearest first, spending about `ms` per frame on it. */
  update(eye: THREE.Vector3, reach: number, ms: number): void {
    let next: Chunk | null = null, best = Infinity;
    const end = performance.now() + ms;
    for (const c of this.chunks.values()) {
      if (!c.far) continue;
      const d = Math.hypot(Math.max(0, Math.abs(eye.x - c.x) - CHUNK / 2), Math.max(0, eye.y - c.far.geometry.boundingSphere!.center.y), Math.max(0, Math.abs(eye.z - c.z) - CHUNK / 2));
      if (c.near && d > reach * 1.25) c.near = this.drop(c.near);
      if (!c.near && d < reach && d < best) { best = d; next = c; }
      if (d > ROUGH && !c.rough && performance.now() < end) c.rough = this.make(c, false, true);
      const rough = c.rough !== null && d > ROUGH;
      if (c.rough) c.rough.visible = rough;
      c.far.visible = !c.near && !rough;
    }
    this.busy = next !== null;
    if (!next) { this.job = null; return; }
    const j = (this.job ??= { c: next, m: new Mesh(), i: 0 });
    while (j.i < j.c.list.length && performance.now() < end) { const b = j.c.list[j.i++]!; if (!this.game.gone.has(b.id)) design(b, this.ground(b), j.m, j.m); }
    if (j.i < j.c.list.length) return;
    j.c.near = this.put(j.c, j.m);
    if (j.c.near) j.c.far!.visible = false;
    this.job = null;
  }
}
