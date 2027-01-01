import * as THREE from 'three';
import { MAX_VEHICLES, VEHICLES, type Pose3, type Traffic, type Vehicle, type VehicleKind } from '../sim/traffic';
import { GLSL, U, useShared } from './env';
import { paintOf, vehicleModel } from './models';

const KINDS = Object.keys(VEHICLES) as VehicleKind[], MAX = MAX_VEHICLES + 100;

function material(): THREE.Material {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => {
    useShared(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 kind; attribute vec3 iPaint; attribute vec4 iLight; varying float vKind; varying vec3 vP; varying vec3 vNw; flat varying vec4 vLight; varying vec3 vPaint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind=kind.x; vLight=iLight; vPaint=iPaint; vP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz; vNw=mat3(instanceMatrix)*normal;')
      // Kept just in front of the road, which is itself nudged forward when far away.
      .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 mv=mvPosition; mv.xyz*=1.-(smoothstep(500.,3200.,length(mv.xyz))*.0205+.0004); gl_Position=projectionMatrix*mv; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vKind; varying vec3 vP; varying vec3 vNw; flat varying vec4 vLight; varying vec3 vPaint;${GLSL}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nif(vKind<.5) diffuseColor.rgb*=vPaint;')
      .replace('#include <opaque_fragment>', `
      { vec3 N=normalize(vNw), E=normalize(cameraPosition-vP), R=reflect(-E,N);
        float glossy=vKind<.5?1.:(vKind>1.5&&vKind<2.5)?1.7:vKind>6.5?.8:vKind<1.5?.0:.5;
        if(glossy>0.){
          vec3 sky=mix(uSkyLow,uSkyTop,1.-exp(-max(R.y,0.)*3.)); sky=mix(sky*.22,sky,smoothstep(-.08,.16,R.y));
          float fr=.045+.75*pow(1.-max(dot(N,E),0.),4.);
          outgoingLight=mix(outgoingLight,sky,clamp(fr*glossy,0.,.85));
          outgoingLight+=uSunCol*pow(max(dot(R,uSunDir),0.),90.)*.9*glossy*(1.-uNight*.7);
        }
        float blink=step(.5,fract(uTime*1.4)); vec3 c=diffuseColor.rgb;
        if(vKind>2.5&&vKind<3.5) outgoingLight=mix(outgoingLight,vec3(1.,.93,.76)*3.2,clamp(uNight*1.4,0.,1.));
        else if(vKind>3.5&&vKind<4.5) outgoingLight=diffuseColor.rgb*.8+vec3(1.,.012,.006)*(vLight.x*.75+uNight*.45);
        else if(vKind>4.5&&vKind<5.5) outgoingLight+=vec3(1.,.42,.02)*vLight.y*blink*2.4;
        else if(vKind>5.5&&vKind<6.5) outgoingLight+=vec3(1.,.42,.02)*vLight.z*blink*2.4;
      }
      #include <opaque_fragment>`);
  };
  return m;
}
/** Soft contact shadow under each vehicle, and its headlight beam on the road at night. */
function underMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U },
    vertexShader: 'attribute float part; varying vec2 vUv; varying float vPart; varying float vFar; void main(){ vUv=uv*2.-1.; vPart=part; vec4 mv=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); vFar=length(mv.xyz); mv.xyz*=1.-.0012-smoothstep(500.,3200.,vFar)*.0202; gl_Position=projectionMatrix*mv; }',
    fragmentShader: `varying vec2 vUv; varying float vPart; varying float vFar; uniform float uNight;
      void main(){ if(vPart<.5){ vec2 d=max(abs(vUv)-vec2(.68,.5),0.)/vec2(.32,.5); float a=1.-smoothstep(0.,1.,length(d)); gl_FragColor=vec4(0.,0.,0.,a*.62*(1.-.35*uNight)); }
        else { float x=vUv.x*.5+.5, w=.22+.78*x, a=pow(1.-x,1.4)*smoothstep(0.,.1,x)*(1.-smoothstep(.25,1.,abs(vUv.y)/w))*uNight; gl_FragColor=vec4(vec3(1.,.82,.55)*a*.55,0.); } }`,
  });
}

interface Batch { mesh: THREE.InstancedMesh; paint: Float32Array; light: Float32Array; n: number }

/** Draws every vehicle, sliding smoothly between simulation steps. */
export class Vehicles {
  readonly group = new THREE.Group();
  private readonly near = new Map<VehicleKind, Batch>();
  private readonly far = new Map<VehicleKind, Batch>();
  private readonly under: THREE.InstancedMesh;
  private readonly at: Pose3 = { x: 0, y: 0, z: 0, ux: 1, uz: 0, climb: 0 };
  private readonly frustum = new THREE.Frustum();
  private readonly ball = new THREE.Sphere(new THREE.Vector3(), 7);
  private readonly pv = new THREE.Matrix4();
  drawn = 0;

  constructor() {
    const mat = material();
    const batch = (kind: VehicleKind, fine: boolean): Batch => {
      const cap = fine ? 260 : MAX, g = vehicleModel(kind, fine), paint = new Float32Array(cap * 3), light = new Float32Array(cap * 4), mesh = new THREE.InstancedMesh(g, mat, cap);
      for (const [n, a, k] of [['iPaint', paint, 3], ['iLight', light, 4]] as const) { const b = new THREE.InstancedBufferAttribute(a, k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); }
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.count = 0;
      this.group.add(mesh);
      return { mesh, paint, light, n: 0 };
    };
    for (const k of KINDS) { this.near.set(k, batch(k, true)); this.far.set(k, batch(k, false)); }
    // One quad beneath the vehicle and one ahead of it, sized in vehicle lengths by the matrix.
    const g = new THREE.BufferGeometry(), q = (x0: number, x1: number, z: number) => [x0, 0, -z, x1, 0, -z, x1, 0, z, x0, 0, z];
    g.setAttribute('position', new THREE.Float32BufferAttribute([...q(-0.62, 0.62, 0.86), ...q(0.45, 3.4, 1.9)], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
    g.setAttribute('part', new THREE.Float32BufferAttribute([0, 0, 0, 0, 1, 1, 1, 1], 1));
    g.setIndex([0, 2, 1, 0, 3, 2, 4, 6, 5, 4, 7, 6]);
    this.under = new THREE.InstancedMesh(g, underMaterial(), MAX);
    this.under.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.under.frustumCulled = false; this.under.renderOrder = 2; this.under.count = 0;
    this.group.add(this.under);
  }

  /** `ago` runs from 1, at the last step, to 0, at the present one. */
  update(t: Traffic, ago: number, cam: THREE.PerspectiveCamera, dist: number, fine: number): void {
    this.group.visible = dist < 3600;
    if (!this.group.visible) return;
    cam.updateMatrixWorld();
    this.frustum.setFromProjectionMatrix(this.pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const m of [this.near, this.far]) for (const b of m.values()) b.n = 0;
    const eye = cam.position, p = this.at, um = this.under.instanceMatrix.array as Float32Array;
    // Slightly larger from high up, so that traffic can still be read.
    const big = 1 + 0.55 * Math.min(1, Math.max(0, (dist - 500) / 1300));
    let n = 0;
    const put = (v: Vehicle, size: number) => {
      t.pose(v, p, ago);
      this.ball.center.set(p.x, p.y, p.z);
      if (!this.frustum.intersectsSphere(this.ball)) return;
      const d = Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z), nb = this.near.get(v.kind)!, fb = this.far.get(v.kind)!, b = d < fine && nb.n < 260 ? nb : fb;
      if (b.n >= b.mesh.instanceMatrix.count) return;
      const i = b.n++;
      const m = b.mesh.instanceMatrix.array as Float32Array, k = i * 16, wide = size * (1 + (big - 1) * 1.25), long = size * (1 + (big - 1) * 0.45), tall = size * (v.kind === 'car' ? 0.95 + v.look * 0.14 : 0.98 + v.look * 0.05);
      const { ux, uz, climb } = p;
      m[k] = ux * long; m[k + 1] = climb * long; m[k + 2] = uz * long; m[k + 3] = 0;
      m[k + 4] = -ux * climb * tall; m[k + 5] = tall; m[k + 6] = -uz * climb * tall; m[k + 7] = 0;
      m[k + 8] = -uz * wide; m[k + 9] = 0; m[k + 10] = ux * wide; m[k + 11] = 0;
      m[k + 12] = p.x; m[k + 13] = p.y + 0.02; m[k + 14] = p.z; m[k + 15] = 1;
      b.paint.set(paintOf(v.kind, v.look), i * 3);
      const turn = signal(v);
      b.light[i * 4] = v.a < -0.7 || v.v < 0.2 ? 1 : 0; b.light[i * 4 + 1] = turn < 0 ? 1 : 0; b.light[i * 4 + 2] = turn > 0 ? 1 : 0;
      if (n < MAX) {
        const j = n++ * 16, L = v.len * long, W = v.wid * wide * 0.8;
        um[j] = ux * L; um[j + 1] = climb * L; um[j + 2] = uz * L; um[j + 3] = 0; um[j + 4] = 0; um[j + 5] = 1; um[j + 6] = 0; um[j + 7] = 0;
        um[j + 8] = -uz * W; um[j + 9] = 0; um[j + 10] = ux * W; um[j + 11] = 0; um[j + 12] = p.x; um[j + 13] = p.y + 0.05; um[j + 14] = p.z; um[j + 15] = 1;
      }
    };
    for (const v of t.vehicles) put(v, 1);
    for (const l of t.leaving) put(l.v, Math.min(1, Math.max(0.01, (8 - l.v.exit) / 1.6)));
    this.drawn = n;
    const send = (a: THREE.BufferAttribute, len: number) => { a.clearUpdateRanges(); a.addUpdateRange(0, len); a.needsUpdate = true; };
    for (const m of [this.near, this.far]) for (const b of m.values()) {
      b.mesh.count = b.n; b.mesh.visible = b.n > 0;
      if (!b.n) continue;
      send(b.mesh.instanceMatrix, b.n * 16); send(b.mesh.geometry.getAttribute('iPaint') as THREE.BufferAttribute, b.n * 3); send(b.mesh.geometry.getAttribute('iLight') as THREE.BufferAttribute, b.n * 4);
    }
    this.under.count = n;
    if (n) send(this.under.instanceMatrix, n * 16);
  }
}

/** Which way the indicators show: -1 left, 1 right. */
function signal(v: Vehicle): number {
  if (v.exit > 0) return -1;
  if (v.slid < v.slideLen) return v.slideFrom < 0 ? 1 : -1;
  const e = v.path[0];
  if (!e) return 0;
  const t = e.kind === 'turn' ? e : v.path[1];
  if (!t || t.kind !== 'turn' || t.at.j.arms.length < 3 || (e.kind === 'lane' && e.length - v.s > 45)) return 0;
  return Math.abs(t.bearing) < 0.6 ? 0 : t.at.j.ring && e.kind === 'turn' && e.length - v.s < 14 ? -1 : Math.sign(t.bearing);
}
