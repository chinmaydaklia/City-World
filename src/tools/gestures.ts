import type { Rig } from '../render/camera';

export interface Pointer { x: number; y: number; touch: boolean }
export interface Handlers {
  /** One finger or the left button went down. Return true to take the drag; otherwise it moves the map. */
  down(p: Pointer): boolean;
  move(p: Pointer): void;
  up(p: Pointer): void;
  /** A second finger arrived while a drag was in progress. */
  abort(): void;
  tap(p: Pointer): void;
  hover(p: Pointer): void;
  /** Two fingers moving together tilt the view when true, and pan when false. */
  tiltWithTwo(): boolean;
}

/** Turns touches and mouse input into map movement and tool actions. */
export function attachGestures(el: HTMLElement, rig: Rig, on: Handlers): void {
  const live = new Map<number, { x: number; y: number; sx: number; sy: number }>();
  let mode: 'none' | 'wait' | 'tool' | 'pan' | 'turn' | 'two' = 'none', grabbed = false;
  let last = { d: 0, a: 0, x: 0, y: 0 }, tilt = 0;
  const at = (e: PointerEvent): Pointer => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, touch: e.pointerType !== 'mouse' }; };
  const pair = () => { const [a, b] = [...live.values()]; if (!a || !b) return last; return { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };

  el.addEventListener('pointerdown', (e) => {
    const p = at(e);
    try { el.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    live.set(e.pointerId, { x: p.x, y: p.y, sx: p.x, sy: p.y });
    if (live.size === 2) {
      if (mode === 'tool') on.abort();
      mode = 'two'; last = pair(); tilt = 0;
      return;
    }
    if (live.size > 2) return;
    if (e.pointerType === 'mouse' && e.button > 2) return;
    if (e.button === 2 || e.button === 1) { mode = e.button === 2 ? 'turn' : 'pan'; return; }
    mode = 'wait';
    grabbed = on.down(p);
  });
  el.addEventListener('pointermove', (e) => {
    const p = at(e), l = live.get(e.pointerId);
    if (!l) { if (!p.touch) on.hover(p); return; }
    const dx = p.x - l.x, dy = p.y - l.y;
    l.x = p.x; l.y = p.y;
    if (mode === 'wait' && Math.hypot(p.x - l.sx, p.y - l.sy) > (p.touch ? 9 : 4)) mode = grabbed ? 'tool' : 'pan';
    if (mode === 'tool') on.move(p);
    else if (mode === 'pan') rig.pan(dx, dy);
    else if (mode === 'turn') rig.turn(-dx * 0.006, dy * 0.005);
    else if (mode === 'two' && live.size === 2) {
      const n = pair();
      let da = n.a - last.a;
      if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
      const mx = n.x - last.x, my = n.y - last.y, spread = Math.abs(n.d - last.d) + Math.abs(da) * n.d * 0.5;
      tilt = tilt * 0.85 + (Math.abs(my) > spread * 1.6 && Math.abs(my) > Math.abs(mx) * 1.3 ? 0.15 : -0.05);
      if (last.d > 10 && n.d > 10) rig.zoom(last.d / n.d, n.x, n.y);
      if (Math.abs(da) < 0.5) rig.turn(da, 0);
      if (on.tiltWithTwo() && tilt > 0.25) rig.turn(0, my * 0.006); else rig.pan(mx, my);
      last = n;
    }
  });
  const end = (e: PointerEvent) => {
    const l = live.get(e.pointerId);
    if (!l) return;
    live.delete(e.pointerId);
    const p = at(e);
    if (mode === 'tool') { if (e.type === 'pointercancel') on.abort(); else on.up(p); }
    else if (mode === 'wait' && e.type === 'pointerup') on.tap(p);
    // After a two-finger move, the remaining finger does nothing until it is lifted.
    if (live.size === 0) mode = 'none';
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('wheel', (e) => { e.preventDefault(); const r = el.getBoundingClientRect(); rig.zoom(Math.exp(Math.max(-0.4, Math.min(0.4, e.deltaY * (e.ctrlKey ? 0.01 : 0.0014)))), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
}
