import * as THREE from 'three';
import { U } from './env';

const SIZE = 2048;

/** Draws the openings of sunken roads from above, so that the ground can leave them out exactly. */
export class Holes {
  private readonly scene = new THREE.Scene();
  private readonly cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 20000);
  private target: THREE.WebGLRenderTarget | null = null;
  private key = '';
  constructor() { this.cam.up.set(0, 0, -1); }
  set(group: THREE.Group): void { this.scene.clear(); this.scene.add(group); this.key = ''; }
  refresh(): void { this.key = ''; }

  update(r: THREE.WebGLRenderer, x: number, z: number, dist: number): void {
    const group = this.scene.children[0];
    if (!group?.children.length) { U.uHoleArea.value.z = 0; return; }
    const size = 500 * Math.pow(1.6, Math.ceil(Math.log(Math.max(1, (dist * 7) / 500)) / Math.log(1.6))), step = size / 16;
    const cx = Math.round(x / step) * step, cz = Math.round(z / step) * step, key = `${size.toFixed(0)},${cx.toFixed(1)},${cz.toFixed(1)}`;
    if (key === this.key) return;
    this.key = key;
    this.target ??= new THREE.WebGLRenderTarget(SIZE, SIZE, { depthBuffer: false, samples: 4, format: THREE.RedFormat, generateMipmaps: false });
    const c = this.cam, h = size / 2;
    c.left = c.bottom = -h; c.right = c.top = h; c.position.set(cx, 10000, cz); c.lookAt(cx, 0, cz); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const was = r.getRenderTarget(), clear = r.getClearColor(new THREE.Color()), alpha = r.getClearAlpha(), shadows = r.shadowMap.needsUpdate;
    r.shadowMap.needsUpdate = false;
    r.setRenderTarget(this.target); r.setClearColor(0x000000, 1); r.clear(); r.render(this.scene, c);
    r.setRenderTarget(was); r.setClearColor(clear, alpha);
    r.shadowMap.needsUpdate = shadows;
    U.uHole.value = this.target.texture;
    U.uHoleArea.value.set(cx - h, cz - h, 1 / size);
  }
}
