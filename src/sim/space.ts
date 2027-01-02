import { junctionOf } from './junction';
import { pathOf, type Network } from './network';
import { kindAt, type Interval } from './profile';
import { halfWidth } from './roadTypes';
import type { Terrain } from './terrain';

/**
 * 3D space reservation: who occupies a patch of ground between two heights.
 * Routes can share land with other things as long as their height ranges do not meet.
 */
export interface Reservation { owner: number; x: number; z: number; r: number; y0: number; y1: number }
const CELL = 48;

export class Space {
  private readonly grid = new Map<number, Reservation[]>();
  private maxR = 0;
  private key(ix: number, iz: number) { return ix * 100003 + iz; }

  add(e: Reservation): void {
    this.maxR = Math.max(this.maxR, e.r);
    const k = this.key(Math.floor(e.x / CELL), Math.floor(e.z / CELL)), l = this.grid.get(k);
    if (l) l.push(e); else this.grid.set(k, [e]);
  }

  /** Takes out an owner's reservation centred here. */
  remove(owner: number, x: number, z: number): void {
    const k = this.key(Math.floor(x / CELL), Math.floor(z / CELL)), l = this.grid.get(k);
    if (l) this.grid.set(k, l.filter((e) => e.owner !== owner || e.x !== x || e.z !== z));
  }
  /** Owners of everything within a circle, at any height. */
  all(x: number, z: number, r: number): Set<number> {
    const out = new Set<number>();
    this.hit(x, z, r, -Infinity, Infinity, undefined, (e) => { out.add(e.owner); return false; });
    return out;
  }

  /** Everything meeting a cylinder. */
  around(x: number, z: number, r: number, y0: number, y1: number): Reservation[] {
    const out: Reservation[] = [];
    this.hit(x, z, r, y0, y1, undefined, (e) => { out.push(e); return false; });
    return out;
  }

  /** The first reservation meeting a cylinder, or undefined when the space is free. */
  hit(x: number, z: number, r: number, y0: number, y1: number, ignore?: number, only?: (e: Reservation) => boolean): Reservation | undefined {
    const R = r + this.maxR;
    for (let ix = Math.floor((x - R) / CELL); ix <= Math.floor((x + R) / CELL); ix++) {
      for (let iz = Math.floor((z - R) / CELL); iz <= Math.floor((z + R) / CELL); iz++) {
        for (const e of this.grid.get(this.key(ix, iz)) ?? []) {
          if (e.owner !== ignore && e.y1 > y0 && e.y0 < y1 && Math.hypot(e.x - x, e.z - z) < e.r + r && (!only || only(e))) return e;
        }
      }
    }
    return undefined;
  }
}

export function reserveNetwork(net: Network, st: ReadonlyMap<number, Interval[]>, t: Terrain): Space {
  const space = new Space();
  for (const seg of net.segs.values()) {
    const p = pathOf(seg), w = halfWidth(seg.type), iv = st.get(seg.id)!;
    let last = -Infinity;
    for (const q of p.pts) {
      if (q.s - last < w * 0.7 && q.s < p.length) continue;
      last = q.s;
      // A sunken road also takes the ground above it, plus room for its walls.
      const k = kindAt(iv, q.s), h = k === 'open' ? t.heightAt(q.x, q.z) : 0, sunk = k === 'open' && h - q.y > 0.9;
      space.add({
        owner: seg.id, x: q.x, z: q.z, r: w + (sunk ? 2.5 : 1),
        y0: k === 'bridge' ? q.y - 2 : k === 'tunnel' ? q.y - 1.5 : q.y - 60, y1: k === 'tunnel' ? q.y + 6 : Math.max(q.y, h) + 5,
      });
    }
  }
  for (const n of net.nodes.values()) {
    const ring = n.ctl?.kind === 'roundabout' ? junctionOf(net, n).ring : null;
    if (!ring) continue;
    const up = n.y - t.heightAt(n.x, n.z) > 3.2;
    for (const [k, d, r] of [[16, ring.outer - 5, 8.5], [7, ring.outer * 0.45, 8], [1, 0, 6]] as const) for (let i = 0; i < k; i++) {
      const a = (i / k) * Math.PI * 2;
      space.add({ owner: -n.id, x: n.x + Math.cos(a) * d, z: n.z + Math.sin(a) * d, r, y0: up ? n.y - 2 : n.y - 60, y1: n.y + 5 });
    }
  }
  return space;
}
