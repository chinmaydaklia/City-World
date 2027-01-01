import * as THREE from 'three';

/** Values every shader shares: sun, haze, sky colours and time. */
export const U = {
  uTime: { value: 0 },
  uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.3) },
  uSunCol: { value: new THREE.Color() },
  uSkyTop: { value: new THREE.Color() },
  uSkyLow: { value: new THREE.Color() },
  uNight: { value: 0 },
  /** Map of openings cut in the ground, and the square it covers: corner x, corner z, 1/size. */
  uHole: { value: null as THREE.Texture | null },
  uHoleArea: { value: new THREE.Vector3(0, 0, 0) },
  uNoise: { value: null as THREE.Texture | null },
  /** Painted zones, and how strongly they show. */
  uZone: { value: null as THREE.Texture | null },
  uZoneShow: { value: 0 },
};

interface Look { sun: [number, number, number]; sunCol: number; sunI: number; top: number; low: number; hemiTop: number; hemiLow: number; hemiI: number; night: number; exposure: number }
export type TimeOfDay = 'day' | 'evening' | 'night';
const LOOKS: Record<TimeOfDay, Look> = {
  day: { sun: [-0.52, 0.74, 0.43], sunCol: 0xfff0d8, sunI: 3.1, top: 0x3f78b8, low: 0xc3d6e2, hemiTop: 0xd3dfec, hemiLow: 0x99917a, hemiI: 2.1, night: 0, exposure: 0.92 },
  evening: { sun: [-0.86, 0.3, 0.36], sunCol: 0xffb070, sunI: 3.3, top: 0x5a7199, low: 0xeec3a0, hemiTop: 0xccc6d8, hemiLow: 0xa08870, hemiI: 1.9, night: 0.28, exposure: 1.02 },
  night: { sun: [-0.4, 0.72, 0.5], sunCol: 0x9fb6e2, sunI: 0.9, top: 0x0a1226, low: 0x24324d, hemiTop: 0x6a80ae, hemiLow: 0x3c4048, hemiI: 1.25, night: 1, exposure: 1.15 },
};

function noiseTexture(): THREE.DataTexture {
  const n = 128, d = new Uint8Array(n * n * 4);
  let a = 12345;
  const r = () => { a = Math.imul(a ^ (a >>> 15), 2246822519) + 0x9e3779b9; a ^= a >>> 13; return (a >>> 0) / 4294967296; };
  // Two channels of smooth tiling noise and two of fine grain.
  const layer = (cells: number) => {
    const g = Float32Array.from({ length: cells * cells }, r);
    return (x: number, y: number) => {
      const u = (x / n) * cells, v = (y / n) * cells, i = Math.floor(u), j = Math.floor(v);
      let f = u - i, h = v - j;
      f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h);
      const at = (p: number, q: number) => g[(q % cells) * cells + (p % cells)]!;
      return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - h) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * h;
    };
  };
  const L = [8, 16, 32, 64].map(layer), M = [8, 16, 32, 64].map(layer), F = layer(64);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const f = (l: typeof L) => l[0]!(x, y) * 0.5 + l[1]!(x, y) * 0.26 + l[2]!(x, y) * 0.15 + l[3]!(x, y) * 0.09;
    d.set([f(L) * 255, f(M) * 255, F(x, y) * 255, r() * 255], (y * n + x) * 4);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

export class Env {
  readonly sun = new THREE.DirectionalLight();
  readonly hemi = new THREE.HemisphereLight();
  readonly fog = new THREE.FogExp2(0xffffff, 0.0001);
  readonly sky: THREE.Mesh;
  private from: Look = LOOKS.day;
  private to: Look = LOOKS.day;
  private k = 1;
  time: TimeOfDay = 'day';
  /** True while the light is changing, so shadows keep up. */
  get moving(): boolean { return this.k < 1; }

  constructor(scene: THREE.Scene, private readonly renderer: THREE.WebGLRenderer) {
    U.uNoise.value = noiseTexture();
    scene.fog = this.fog;
    scene.add(this.sun, this.sun.target, this.hemi);
    this.sun.shadow.bias = -0.0004;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { ...U },
      vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
      fragmentShader: `varying vec3 vD; uniform vec3 uSkyTop,uSkyLow,uSunCol,uSunDir; uniform float uNight; uniform sampler2D uNoise;
        void main(){ vec3 d=normalize(vD); float h=max(d.y,0.); vec3 c=mix(uSkyLow,uSkyTop,1.-exp(-h*4.5));
        float s=max(dot(d,uSunDir),0.); c+=uSunCol*(pow(s,900.)*4.*(1.-uNight*.6)+pow(s,14.)*.16);
        vec2 q=d.xz/(d.y+.18); float cl=texture2D(uNoise,q*.07).r*.65+texture2D(uNoise,q*.19).g*.35;
        c=mix(c,mix(uSkyLow*1.12,uSunCol,.12),smoothstep(.52,.74,cl)*.55*smoothstep(.02,.2,d.y)*(1.-uNight*.8));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }`,
    }));
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    scene.add(this.sky);
    this.apply(1);
  }
  set(t: TimeOfDay, instant = false): void {
    this.time = t;
    this.from = this.current();
    this.to = LOOKS[t];
    this.k = instant ? 1 : 0;
    if (instant) this.apply(1);
  }
  private current(): Look {
    if (this.k >= 1) return this.to;
    const f = this.k * this.k * (3 - 2 * this.k), a = this.from, b = this.to;
    const col = (x: number, y: number) => new THREE.Color(x).lerp(new THREE.Color(y), f).getHex();
    const n = (x: number, y: number) => x + (y - x) * f;
    return {
      sun: [n(a.sun[0], b.sun[0]), n(a.sun[1], b.sun[1]), n(a.sun[2], b.sun[2])], sunCol: col(a.sunCol, b.sunCol), sunI: n(a.sunI, b.sunI), top: col(a.top, b.top), low: col(a.low, b.low),
      hemiTop: col(a.hemiTop, b.hemiTop), hemiLow: col(a.hemiLow, b.hemiLow), hemiI: n(a.hemiI, b.hemiI), night: n(a.night, b.night), exposure: n(a.exposure, b.exposure),
    };
  }
  private apply(_k: number): void {
    const l = this.current();
    U.uSunDir.value.set(...l.sun).normalize();
    U.uSunCol.value.set(l.sunCol).multiplyScalar(l.sunI / 3);
    U.uSkyTop.value.set(l.top); U.uSkyLow.value.set(l.low); U.uNight.value = l.night;
    this.sun.color.set(l.sunCol); this.sun.intensity = l.sunI;
    this.hemi.color.set(l.hemiTop); this.hemi.groundColor.set(l.hemiLow); this.hemi.intensity = l.hemiI;
    this.fog.color.set(l.low);
    this.renderer.toneMappingExposure = l.exposure;
  }
  update(dt: number, viewDist: number): void {
    U.uTime.value += dt;
    if (this.k < 1) { this.k = Math.min(1, this.k + dt / 1.6); this.apply(this.k); }
    this.fog.density = 0.42 / (viewDist * 1.6 + 2600);
  }
}

/** Declarations and helpers added to built-in materials. */
export const GLSL = /* glsl */ `
uniform sampler2D uNoise; uniform float uTime,uNight; uniform vec3 uSunDir,uSunCol,uSkyTop,uSkyLow;
float hash1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
`;
/** Skips ground and water where a sunken road opens it up. */
export const HOLE = /* glsl */ `
uniform sampler2D uHole; uniform vec3 uHoleArea;
void cutHole(vec2 p){ vec2 u=(p-uHoleArea.xy)*uHoleArea.z; if(uHoleArea.z>0.&&u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.&&texture2D(uHole,vec2(u.x,1.-u.y)).r>.5) discard; }
`;
export function useShared(shader: { uniforms: Record<string, THREE.IUniform> }): void { Object.assign(shader.uniforms, U); }
