import * as THREE from 'three';
import type { Game } from '../game';
import { served, SIDE, unpack, type Zones } from '../sim/zones';
import { U } from './env';

/** Colour of each zone, in the order of ZONES. Shared by the map and the buttons. */
export const ZONE_COLOURS = ['#6cc35a', '#3f9fe0', '#a678e8', '#e6a22e', '#d3c43c', '#ee7f56'] as const;

/** Keeps the picture of painted land that the ground is coloured from: zone number in red, road reach in green. */
export class ZoneMap {
  private readonly data = new Uint8Array(SIDE * SIDE * 2);
  private readonly tex = new THREE.DataTexture(this.data, SIDE, SIDE, THREE.RGFormat);
  private net: Game['net'] | null = null;
  constructor(private readonly game: Game) {
    this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter;
    this.tex.unpackAlignment = 2;
    U.uZone.value = this.tex;
    this.show(game.zones);
  }
  /** Shows these zones, which may be a stroke that is still being painted. */
  show(z: Zones): void { unpack(z, this.data, 2); this.tex.needsUpdate = true; }
  /** Works out again which land roads can reach. Only needed while zones are on show. */
  reach(): void {
    if (this.net === this.game.net) return;
    this.net = this.game.net;
    served(this.game.net, this.game.structures, this.data, 2, 1);
    this.tex.needsUpdate = true;
  }
  dispose(): void { this.tex.dispose(); }
}

const col = (h: string) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
/** Reads the zone at a point with rounded edges: x is the zone number, y how far inside it (0.5 at the edge), z the road reach. */
export const ZONE_GLSL = `
  uniform sampler2D uZone; uniform float uZoneShow;
  vec3 zoneAt(vec2 w){
    vec2 g=(w+${(SIDE * 4).toFixed(1)})/8.-.5; ivec2 i=ivec2(floor(g)); vec2 f=g-floor(g);
    if(i.x<0||i.y<0||i.x>${SIDE - 2}||i.y>${SIDE - 2}) return vec3(0.,1.,0.);
    vec2 a=texelFetch(uZone,i,0).rg,b=texelFetch(uZone,i+ivec2(1,0),0).rg,c=texelFetch(uZone,i+ivec2(0,1),0).rg,d=texelFetch(uZone,i+ivec2(1,1),0).rg;
    vec4 t=floor(vec4(a.r,b.r,c.r,d.r)*255.+.5), k=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);
    float road=dot(k,vec4(a.g,b.g,c.g,d.g));
    if(t.x==t.y&&t.x==t.z&&t.x==t.w) return vec3(t.x,1.,road);
    // Near an edge, a wider and softer look round turns square cells into smooth curves.
    vec4 s=vec4(0.); ivec2 n=ivec2(floor(g+.5)); vec2 e=g+.5-floor(g+.5), u0=.5*(1.-e)*(1.-e), u2=.5*e*e, u1=1.-u0-u2;
    for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ float h=(x<0?u0.x:x>0?u2.x:u1.x)*(y<0?u0.y:y>0?u2.y:u1.y); s+=h*vec4(equal(vec4(floor(texelFetch(uZone,n+ivec2(x,y),0).r*255.+.5)),t)); }
    float m=max(max(s.x,s.y),max(s.z,s.w)); float id=m==s.x?t.x:m==s.y?t.y:m==s.z?t.z:t.w;
    return vec3(id,m,road);
  }
  vec3 zoneCol(float t){ ${ZONE_COLOURS.map((c, i) => (i < 5 ? `if(t<${i + 1}.5) return ${col(c)};` : `return ${col(c)};`)).join(' ')} }`;
