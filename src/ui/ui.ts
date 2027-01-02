import { BRUSHES, type App } from '../app';
import { offerOf, type Need } from '../sim/access';
import { firstFrom, nextUp } from '../sim/growth';
import { zoneAt, ZONE_NAMES, ZONES, type ZoneId } from '../sim/zones';
import { ZONE_COLOURS } from '../render/zones';
import { halfWidth, kindOf, ROAD_TYPES, widths, type BridgeStyle, type RoadType, type RoadTypeId } from '../sim/roadTypes';
import { pathOf, roadOf, type Segment } from '../sim/network';
import { COST_FACTOR } from '../sim/roadTypes';
import { CONTROL_PRICE, GOALS, net as left, REFUND, TOLL_PRICE, TRIPS } from '../sim/money';
import type { HandleId } from '../tools/draw';
import { canTurn, armName, armViews, controlOf, fitRing, greenOf, MAX_GREEN, mergeFit, merges, MIN_GREEN, phasesOf, type Control, type ControlKind } from '../sim/junction';
import { lightFor } from '../sim/lanes';
import { TOWN, VILLAGES, type Building } from '../sim/town';
import { VEHICLES, type Level, type Vehicle } from '../sim/traffic';
import { PIECES, type PieceSpec } from '../sim/pieces';
import type { CrossMode, Plan } from '../sim/plan';
import type { Meet } from '../sim/meet';
import type { Quality } from '../render/view';
import './style.css';

type Child = Node | string | null | undefined;
type Props = Record<string, string | boolean | ((e: Event) => void)>;
function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (typeof v === 'function') e.addEventListener(k, v);
    else if (typeof v === 'boolean') { if (k.startsWith('aria-')) e.setAttribute(k, String(v)); else e.toggleAttribute(k, v); }
    else e.setAttribute(k, v);
  }
  e.append(...kids.filter((c): c is Node | string => c != null));
  return e;
}
const icon = (d: string, size = 22): SVGElement => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', String(size)); s.setAttribute('height', String(size)); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
  return s;
};
const I = {
  look: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  road: '<path d="M8 3 4 21M16 3l4 18M12 4v3M12 11v3M12 18v3"/>',
  zone: '<path d="M4 20V10l5-4 5 4v10zM14 20V4h6v16zM2 20h20M8 20v-4h2v4M17 8v.01M17 12v.01M17 16v.01"/>',
  bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  undo: '<path d="M8 5 4 9l4 4M4 9h9a6 6 0 0 1 0 12h-3"/>', redo: '<path d="m16 5 4 4-4 4M20 9h-9a6 6 0 0 0 0 12h3"/>',
  flow: '<path d="M4 18c5 0 5-12 10-12h6M17 3l3 3-3 3M4 12h3M13 18h7"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  left: '<path d="M4 4v5h5M4.600 9A8 8 0 1 1 4 13"/>', right: '<path d="M20 4v5h-5M19.400 9A8 8 0 1 0 20 13"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  day: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  evening: '<path d="M3 18h18M6 14a6 6 0 0 1 12 0M12 4v2M4.5 8 6 9.2M19.5 8 18 9.2M7 21.5h10"/>', night: '<path d="M19 14.5A8 8 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500Z"/>',
};
const rupee = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: 'compact', maximumFractionDigits: 1 });
export const money = (n: number) => rupee.format(n);
/** Amounts a toll can be set to, in rupees. */
const FEES = [10, 20, 30, 40, 50, 60, 80, 100, 150, 200, 300, 500];
const metres = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(2)} km` : `${Math.round(n)} m`);
const signed = (n: number) => `${n > 0.05 ? '+' : n < -0.05 ? '−' : ''}${Math.abs(n) >= 100 ? Math.abs(n).toFixed(0) : Math.abs(n).toFixed(1).replace(/\.0$/, '')} m`;

const MEETS: readonly (readonly [Meet, string])[] = [['clear', 'Clear'], ['through', 'Through'], ['roof', 'On roof'], ['over', 'Over'], ['under', 'Under']];
const KINDS = Object.values(ROAD_TYPES).filter((t) => t.id === t.kind);
/** Small picture of a road seen from above. */
function cut(t: RoadType): HTMLElement {
  const s = 2.1, w = halfWidth(t.id) * s * 1.3, c = (t.carriage / 2) * s * 1.3, W = 72, H = 30, y = H / 2;
  const line = (at: number, dash: string, col = '#fff') => `<path d="M0 ${y + at}H${W}" stroke="${col}" stroke-width="1.300" stroke-dasharray="${dash}"/>`;
  let m = `<rect y="${y - w / 2}" width="${W}" height="${w}" fill="${t.footpath ? '#b9b2a6' : '#7d7358'}"/><rect y="${y - c / 2}" width="${W}" height="${c}" fill="${t.id === 'lane' ? '#77716a' : '#4b5155'}"/>`;
  if (t.id === 'street') m += line(0, '7 5');
  if (t.id === 'oneway') m += line(0, '5 6') + `<path d="M46 ${y - 3}l5 3-5 3z" fill="#fff"/>`;
  if (t.id === 'avenue') m += `<rect y="${y - 1.5}" width="${W}" height="3" fill="#6f9448"/>` + line(-c / 4 - 0.5, '5 6') + line(c / 4 + 0.5, '5 6');
  if (t.id === 'highway') m += line(-1.2, '', '#eebc4a') + line(1.2, '', '#eebc4a') + line(-c / 4 - 1, '6 6') + line(c / 4 + 1, '6 6');
  if (t.id === 'ramp') m += `<path d="M28 ${y}h12m-4-3 4 3-4 3" fill="none" stroke="#fff" stroke-width="1.500"/>`;
  const d = h('span', { class: 'cut' });
  d.innerHTML = `<svg width="${W * 0.86}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" style="border-radius:6px" aria-hidden="true">${m}</svg>`;
  return d;
}

/** Small picture of what a zone builds, on its own colour. */
const ZONE_ART: Record<ZoneId | 'none', string> = {
  homes: '<path d="M14 27V17l9-7 9 7v10zM40 27V19l7-5 7 5v8z"/><path d="M21 27v-6h4v6" fill="#14282e"/>',
  shops: '<path d="M10 27V13h22v14zM38 27V6h18v21z"/><path d="M9 13h24l-2 5H11zM42 11h10M42 16h10M42 21h10" fill="#14282e" stroke="#14282e" stroke-width="1.500"/>',
  core: '<path d="M14 27V12h9v15zM27 27V5l6-3 6 3v22zM43 27V9h11v18z"/><path d="M33 7v17M17 16v8M48 13v11" stroke="#14282e" stroke-width="1.800"/>',
  works: '<path d="M10 27V16l10-6v6l10-6v6l10-6v17zM45 27V4h5v23z"/>',
  farm: '<path d="M10 27V16l8-7 8 7v11zM30 27v-9a4 4 0 0 1 8 0v9z"/><path d="M43 27c0-9 1-12 3-15M50 27c0-9 1-12 3-15M57 27c0-9 1-12 3-15" fill="none" stroke-width="2.500"/>',
  village: '<path d="M8 27v-7l6-5 6 5v7zM25 27v-9l7-6 7 6v9zM45 27v-7l6-5 6 5v7z"/>',
  none: '<path d="M26 8l18 15M44 8L26 23" stroke="#f0f5f2" stroke-width="3"/>',
};
const zoneArt = (z: ZoneId | null): HTMLElement => {
  const d = h('span', { class: 'cut' }), c = z ? ZONE_COLOURS[ZONES.indexOf(z)]! : '#45626a';
  d.innerHTML = `<svg width="62" height="30" viewBox="0 0 66 30" aria-hidden="true"><rect width="66" height="30" rx="6" fill="${c}"/><g fill="#fff" stroke="#fff" stroke-width=".6" stroke-linejoin="round">${ZONE_ART[z ?? 'none']}</g></svg>`;
  return d;
};
const ZONE_HINT: Record<ZoneId, string> = {
  homes: 'Houses, then flats where work and shops are close', shops: 'Shops, then offices where many people can reach them', core: 'Towers, only where the roads are excellent',
  works: 'Workshops, then factories. They send out trucks', farm: 'Fields, barns and grain stores. Tractors are slow', village: 'Houses and small shops. Grows into a town when well connected',
};
const KIND: Record<Building['kind'], string> = { house: 'House', shop: 'Shop', flats: 'Flats', office: 'Office', tower: 'Tower', shed: 'Workshop', barn: 'Farm' };
const NEED: Record<Need, string> = { people: 'People', jobs: 'Work', shops: 'Shops', goods: 'Goods' };
const rating = (v: number): string => (v < 0.3 ? 'Poor' : v < 0.5 ? 'Fair' : v < 0.72 ? 'Good' : 'Excellent');

/** Small plan of an intersection. */
function plan(p: PieceSpec): HTMLElement {
  const W = 60, H = 34, col = (t: RoadTypeId) => (t === 'highway' ? '#eebc4a' : t === 'ramp' ? '#8fd8cd' : '#dfe5e6'), wide = (t: RoadTypeId) => (t === 'highway' || t === 'avenue' ? 5 : t === 'ramp' ? 1.8 : 3.4);
  let m = '';
  if (p.arms) {
    for (const a of p.arms.at) { const r = (a * Math.PI) / 180; m += `<path d="M${W / 2} ${H / 2}l${Math.cos(r) * 22} ${Math.sin(r) * 16}" stroke="${col(p.arms.type)}" stroke-width="${wide(p.arms.type)}"/>`; }
    if (p.control?.kind === 'roundabout') { const r = p.arms.type === 'avenue' ? 8.500 : 7; m += `<circle cx="${W / 2}" cy="${H / 2}" r="${r}" fill="#6f9448" stroke="#dfe5e6" stroke-width="${wide(p.arms.type) - 0.6}"/>`; }
    if (p.control?.kind === 'signals') m += `<circle cx="${W / 2}" cy="${H / 2}" r="4.500" fill="#14282e"/><circle cx="${W / 2}" cy="${H / 2}" r="2.600" fill="#3ddc84"/>`;
  } else for (const r of [...p.roads!].sort((a, b) => Number(a.type !== 'ramp') - Number(b.type !== 'ramp'))) {
    const k = 0.062, q = r.pts.map(([x, z]) => `${(W / 2 + x * k * 1.25).toFixed(1)} ${(H / 2 + z * k * 0.9).toFixed(1)}`);
    let d = `M${q[0]}`;
    for (let i = 1; i < q.length; i += 3) d += `C${q[i]} ${q[i + 1]} ${q[i + 2]}`;
    if (r.cross === 'over') m += `<path d="${d}" stroke="#14282e" stroke-width="${wide(r.type) + 2}"/>`;
    m += `<path d="${d}" stroke="${col(r.type)}" stroke-width="${r.type === 'ramp' ? 1.8 : 3.600}"/>`;
  }
  const e = h('span', { class: 'cut' });
  e.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" aria-hidden="true">${m}</svg>`;
  return e;
}

/** All on-screen controls. Rebuilds only the panel that changed. */
export class UI {
  private readonly root = document.getElementById('ui')!;
  private readonly panel = h('section', { class: 'panel hit', 'aria-live': 'polite' });
  private readonly bar: Record<string, HTMLButtonElement> = {};
  private readonly rail: HTMLElement; private readonly val: HTMLButtonElement; private readonly wheel: HTMLElement; private readonly ticks = h('i');
  private readonly knobs: Record<HandleId, HTMLElement>;
  private readonly ring = h('div', { class: 'ring' });
  private readonly guide: SVGSVGElement;
  private readonly lens = h('canvas', { class: 'lens', width: '264', height: '264' });
  private readonly toastEl = h('div', { class: 'toast', role: 'status', hidden: true });
  private readonly nameEl = h('b'); private readonly infoEl = h('span');
  private readonly needle: SVGElement; private readonly flatBtn: HTMLButtonElement; private readonly timeBtn: HTMLButtonElement;
  private readonly speeds: HTMLButtonElement[]; private readonly flowBtn: HTMLButtonElement; private readonly gaveUp: HTMLButtonElement;
  private readonly purse = h('button', { class: 'purse', hidden: true, click: () => this.app.showBudget(!this.app.budget) });
  private readonly tags = Array.from({ length: 8 }, () => h('div', { class: 'tag', hidden: true }));
  private readonly pin = h('div', { class: 'pin', hidden: true }, h('i'));
  private live: (() => void) | null = null; private tick = 0; private fromArm = 0; private turnsOpen = false;
  private key = ''; private toastT = 0; private turn = 0;
  readonly menu = h('dialog', { 'aria-label': 'Menu' });
  private readonly ask = h('dialog', { 'aria-label': 'Height' });

  constructor(private readonly app: App) {
    const b = (id: string, label: string, ic: string, f: () => void) => (this.bar[id] = h('button', { click: f, 'aria-label': label }, icon(ic), label));
    const bar = h('nav', { class: 'bar hit', 'aria-label': 'Tools' },
      b('look', 'Explore', I.look, () => app.setMode('look')), b('road', 'Roads', I.road, () => app.setMode('road')), b('zone', 'Zones', I.zone, () => app.setMode('zone')), b('kill', 'Demolish', I.bin, () => app.setMode('kill')),
      h('span', { class: 'gap' }), b('undo', 'Undo', I.undo, () => app.undo()), b('redo', 'Redo', I.redo, () => app.redo()));
    this.needle = icon('<path d="M12 3l4 9H8z" fill="#ff7a68" stroke="none"/><path d="M12 21l4-9H8z" fill="currentColor" stroke="none"/>', 28);
    const compass = h('button', { class: 'compass', 'aria-label': 'Compass. Tap for north, drag to turn and tilt' }, this.needle);
    this.dragCompass(compass);
    this.flatBtn = h('button', { 'aria-label': 'Straight-down view', click: () => app.toggleFlat() }, '2D');
    this.timeBtn = h('button', { 'aria-label': 'Change time of day', click: () => app.nextTime() });
    const top = h('div', { class: 'top' }, h('button', { 'aria-label': 'Menu', click: () => this.openMenu() }, icon(I.menu)), compass, this.flatBtn, this.timeBtn, (this.flowBtn = h('button', { 'aria-label': 'Traffic view', click: () => app.toggleOverlay() }, icon(I.flow))));
    this.speeds = ([0, 1, 2, 4] as const).map((v) => h('button', { 'aria-label': v ? `Speed ${v} times` : 'Pause', click: () => app.setSpeed(v) }, v ? `${v}×` : icon(I.pause, 18)));
    this.gaveUp = h('button', { class: 'gave', hidden: true, click: () => app.showFailure() });
    this.wheel = h('div', { class: 'wheel hit', role: 'slider', tabindex: '0', 'aria-label': 'Height above ground', 'aria-orientation': 'vertical' }, this.ticks);
    this.val = h('button', { class: 'val', 'aria-label': 'Type an exact height', click: () => this.askHeight() });
    this.rail = h('div', { class: 'rail' }, this.wheel, this.val);
    this.dragWheel();
    this.knobs = { a: h('div', { class: 'knob' }), m: h('div', { class: 'knob mid' }), b: h('div', { class: 'knob' }) };
    this.guide = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.guide.setAttribute('class', 'guide');
    this.guide.innerHTML = '<line stroke="#35c9b6" stroke-width="2.500" stroke-dasharray="8 6"/>';
    this.root.append(this.guide as unknown as Node, this.ring, this.knobs.a, this.knobs.b, this.knobs.m, ...this.tags, this.pin, h('div', { class: 'place' }, this.nameEl, this.infoEl, this.purse, h('div', { class: 'speed', role: 'group', 'aria-label': 'Game speed' }, ...this.speeds), this.gaveUp), top, this.rail, h('div', { class: 'dock' }, this.panel, bar), this.lens, this.toastEl, this.menu, this.ask);
    this.lens.hidden = true;
    this.menu.addEventListener('click', (e) => { if (e.target === this.menu) this.menu.close(); });
  }

  toast(text: string, ms = 3200): void {
    this.toastEl.textContent = text; this.toastEl.hidden = false;
    clearTimeout(this.toastT);
    this.toastT = window.setTimeout(() => { this.toastEl.hidden = true; }, ms);
  }
  private dragCompass(el: HTMLElement): void {
    let x = 0, y = 0, moved = false, on = false;
    el.addEventListener('pointerdown', (e) => { on = true; moved = false; x = e.clientX; y = e.clientY; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', (e) => { if (!on) return; const dx = e.clientX - x, dy = e.clientY - y; if (!moved && Math.hypot(dx, dy) < 6) return; moved = true; this.app.view.rig.turn(-dx * 0.01, dy * 0.008); x = e.clientX; y = e.clientY; });
    el.addEventListener('pointerup', () => { on = false; });
    el.addEventListener('click', () => { if (!moved) this.app.north(); moved = false; });
  }
  private dragWheel(): void {
    const w = this.wheel, d = this.app.draw;
    let y = 0, raw = 0, on = false;
    w.addEventListener('pointerdown', (e) => { on = true; y = e.clientY; raw = d.height(); w.setPointerCapture(e.pointerId); });
    w.addEventListener('pointermove', (e) => {
      if (!on) return;
      const dy = y - e.clientY;
      y = e.clientY;
      // Slow drags are precise; quick ones cover a lot of height.
      raw += dy * (0.12 + Math.min(1.6, Math.abs(dy) * 0.035));
      this.turn += dy;
      d.setHeight(Math.abs(raw) < 0.6 ? 0 : Math.round(raw * 2) / 2);
    });
    const stop = () => { on = false; };
    w.addEventListener('pointerup', stop); w.addEventListener('pointercancel', stop);
    w.addEventListener('keydown', (e) => {
      const k = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
      if (k) { e.preventDefault(); d.setHeight(Math.round(d.height()) + k); }
    });
  }
  private askHeight(): void {
    const d = this.app.draw, input = h('input', { type: 'text', inputmode: 'text', value: String(Math.round(d.height() * 10) / 10), 'aria-label': 'Height in metres' });
    const done = () => { const v = Number(input.value.replace('−', '-')); if (input.value.trim() && Number.isFinite(v)) { d.setHeight(v); this.ask.close(); } else this.toast('Type a number, such as 12 or -8.'); };
    this.ask.replaceChildren(h('form', { class: 'stack', submit: (e) => { e.preventDefault(); done(); } }, h('h2', {}, 'Height above ground, in metres'), h('p', {}, 'Any height works. Use a minus sign to go underground.'), input,
      h('div', { class: 'row' }, h('button', { type: 'button', class: 'no', click: () => this.ask.close() }, 'Cancel'), h('button', { type: 'submit', class: 'go' }, 'Set height'))));
    this.ask.showModal();
    input.select();
  }

  openMenu(): void {
    const a = this.app, m = this.menu, close = () => m.close();
    const quality = (q: Quality, t: string) => h('button', { 'aria-pressed': a.view.quality === q, click: () => { a.setQuality(q); this.openMenu(); } }, t);
    const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, change: () => { const f = file.files?.[0]; if (f) { close(); void a.importFile(f); } } });
    let sure = false;
    const fresh = h('button', { class: 'chip', click: () => { if (sure) { close(); a.newCity(); } else { sure = true; fresh.textContent = 'Tap again to replace this city'; } } }, 'New city');
    const name = h('input', { type: 'text', value: a.name, maxlength: '30', 'aria-label': 'City name', change: () => a.rename(name.value) });
    m.replaceChildren(h('div', { class: 'stack' },
      h('div', { class: 'row' }, h('h2', {}, 'City World'), h('button', { class: 'no', click: close }, 'Close')),
      name,
      this.choices<'sandbox' | 'challenge'>('Play', [['sandbox', 'Sandbox'], ['challenge', 'Challenge']], a.game.money.on ? 'challenge' : 'sandbox', (v) => { a.setChallenge(v === 'challenge'); this.openMenu(); }),
      h('div', { class: 'note' }, a.game.money.on ? 'The city has a budget: roads cost money, and trips, taxes and tolls bring it in. Goals pay a prize.' : 'Everything is free. Costs are shown only so you know them.'),
      this.choices<'on' | 'off'>('Town growth', [['on', 'By itself'], ['off', 'Only zones']], a.game.growth.auto ? 'on' : 'off', (v) => { a.setAuto(v === 'on'); this.openMenu(); }),
      h('div', { class: 'note' }, a.game.growth.auto ? 'The town fills its gaps, spreads along good roads, and opens small lanes to buildings that have none. Sometimes one building makes way for a lane.' : 'Buildings rise only where you paint a zone.'),
      h('div', { class: 'row' }, h('span', { class: 'label' }, 'Picture quality'), h('div', { class: 'seg' }, quality('low', 'Low'), quality('medium', 'Medium'), quality('high', 'High'))),
      h('button', { class: 'chip', 'aria-pressed': a.showFps, click: () => { a.showFps = !a.showFps; close(); } }, a.showFps ? 'Hide frame rate' : 'Show frame rate'),
      h('button', { class: 'chip', click: () => { close(); a.exportFile(); } }, 'Save a copy to a file'),
      h('button', { class: 'chip', click: () => file.click() }, 'Open a saved file'), file,
      h('button', { class: 'chip', click: () => { a.clearRoads(); close(); } }, 'Remove all roads (can be undone)'), fresh,
      h('dl', { class: 'help' },
        ...([['Move', 'One finger in Explore, two while drawing'], ['Zoom, turn', 'Pinch and twist with two fingers'], ['Tilt', 'In Explore, slide two fingers up or down. Or drag the compass'], ['Draw', 'Choose Roads, then drag. Pull the middle handle to curve'], ['Height', 'Tap a handle, then use the wheel or a height button'], ['Edit', 'In Explore, tap a road to change its type, curve, ends or height'], ['Zones', 'Choose Zones, pick a kind, then paint beside a road. Better roads bring bigger buildings'], ['Buildings', 'In Explore, tap one to see what it lacks'], ['Auto-join', 'When on, a new road joins roads and junctions near its ends']] as const).flatMap(([t, d]) => [h('dt', {}, t), h('dd', {}, d)]))));
    if (!m.open) m.showModal();
  }

  private choices<T extends string>(label: string, list: readonly (readonly [T, string])[], cur: T, f: (v: T) => void): HTMLElement {
    return h('div', { class: 'row' }, h('span', { class: 'label' }, label), h('div', { class: 'seg', role: 'group', 'aria-label': label }, ...list.map(([v, t]) => h('button', { 'aria-pressed': v === cur, click: () => f(v) }, t))));
  }

  /** Redraws the panel to match the app. Skipped when nothing it shows has changed. */
  refresh(): void {
    const a = this.app, d = a.draw, p = d.plan, sel = a.selected;
    for (const [k, b] of Object.entries(this.bar)) if (k !== 'undo' && k !== 'redo') b.setAttribute('aria-pressed', String(a.mode === k));
    this.bar['undo']!.disabled = !a.game.canUndo && !d.active; this.bar['redo']!.disabled = !a.game.canRedo;
    this.flatBtn.setAttribute('aria-pressed', String(a.view.rig.flat));
    this.timeBtn.replaceChildren(icon(I[a.view.env.time]));
    this.nameEl.textContent = a.name;
    this.speeds.forEach((b, i) => b.setAttribute('aria-pressed', String(a.speed === [0, 1, 2, 4][i])));
    this.flowBtn.setAttribute('aria-pressed', String(a.overlay));
    const jn = a.junction === null ? null : a.game.net.nodes.get(a.junction);
    const issue = p?.issues.find((i) => i.level === 'block') ?? p?.issues[0];
    const key = JSON.stringify([a.mode, d.type, d.shape, d.snapping, d.merge, d.canMerge, d.active, d.sel, d.cross, d.bridge, d.midAuto, d.isBent, d.canBend, a.shelf, a.piece && [a.piece.spec.id, a.piece.why, a.piece.on, a.piece.roads.length, Math.round(a.piece.cost / 1e5)], p && [p.length.toFixed(0), p.cost.toFixed(0), p.minRadius.toFixed(0), p.maxSlope.toFixed(3), issue?.text, p.crossings.length, p.structure.some((i) => i.kind === 'bridge'), a.lost, p.meet, p.choices, p.met.map((m) => m.how)], sel.map((s) => [s.id, s.bridge, s.type, s.toll]), jn && [jn.id, jn.ctl, this.fromArm, this.turnsOpen, a.arms(jn.id)?.arms.map((q) => q.arm.seg.id)], a.watched?.id, a.looked, a.looked !== null && a.game.building(a.looked)?.until, a.zone, a.brush, a.following, a.overlay, a.level, a.budget, a.game.money.on && [a.game.money.done.size, p && a.game.can(a.game.priceOf(p, d.replaceId)), a.piece && a.game.can(a.piece.cost)]]);
    if (key === this.key) return;
    this.key = key;
    this.panel.hidden = false;
    this.live = null;
    const seen = a.looked === null ? undefined : a.game.building(a.looked);
    if (a.mode === 'zone') this.panel.replaceChildren(...this.zoneRows());
    else if (a.mode === 'road') this.panel.replaceChildren(...(a.shelf ? this.shelfRows().filter((e) => e !== null) : p ? this.draftRows() : this.typeRows()));
    else if (sel.length) this.panel.replaceChildren(...this.pickedRows());
    else if (a.watched) this.panel.replaceChildren(...this.vehicleRows(a.watched));
    else if (seen) this.panel.replaceChildren(...this.buildingRows(seen));
    else if (jn && a.arms(jn.id)) this.panel.replaceChildren(...this.junctionRows(jn.id));
    else if (a.budget && a.game.money.on) this.panel.replaceChildren(...this.budgetRows());
    else if (a.overlay && a.mode === 'look') this.panel.replaceChildren(...this.trafficRows());
    else if (a.mode === 'kill') this.panel.replaceChildren(h('div', { class: 'note' }, 'Tap the roads you want to demolish.'));
    else this.panel.hidden = true;
    (this.live as (() => void) | null)?.();
  }
  private typeRows(): HTMLElement[] {
    const a = this.app, d = a.draw;
    const types = h('div', { class: 'types', role: 'group', 'aria-label': 'Road type' }, ...KINDS.map((t) => h('button', { 'aria-pressed': t.id === kindOf(d.type), 'aria-label': `${t.name}. ${t.hint}`, click: () => { if (t.id !== kindOf(d.type)) d.setType(t.id); a.ui.refresh(); } }, cut(t), t.name)));
    const keep = this.panel.querySelector('.types')?.scrollLeft ?? 0;
    requestAnimationFrame(() => { types.scrollLeft = keep; });
    const more = this.laneRow([d.type], (id) => { d.setType(id); a.ui.refresh(); });
    return [types, ...(more ? [more] : []), this.styleRow(),
      h('div', { class: 'note' }, d.active ? 'Now tap or drag to where the road should end.' : `${ROAD_TYPES[d.type].hint}. Drag on the map to draw.`)];
  }
  /** Number of lanes, for roads that come in several widths. */
  private laneRow(now: readonly RoadTypeId[], f: (id: RoadTypeId) => void): HTMLElement | null {
    const all = widths(now[0]!);
    if (all.length < 2 || now.some((t) => kindOf(t) !== kindOf(now[0]!))) return null;
    return h('div', { class: 'row' }, h('span', { class: 'label' }, 'Lanes'), h('div', { class: 'seg', role: 'group', 'aria-label': 'Lanes' }, ...all.map((t) => h('button', { 'aria-pressed': now.every((x) => x === t.id), 'aria-label': `${t.lanes} lanes`, click: () => f(t.id) }, String(t.lanes)))));
  }
  private styleRow(): HTMLElement {
    const a = this.app, d = a.draw, way = (on: boolean, text: string, f: () => void) => h('button', { 'aria-pressed': on, click: () => { f(); this.refresh(); } }, text);
    return h('div', { class: 'row' }, h('div', { class: 'seg', role: 'group', 'aria-label': 'Drawing style' },
      way(!a.shelf && d.shape === 'line', 'Line', () => { a.setShelf(false); d.shape = 'line'; }), way(!a.shelf && d.shape === 'free', 'Freehand', () => { a.setShelf(false); d.shape = 'free'; }), way(a.shelf, 'Intersections', () => a.setShelf(true))),
      h('button', { class: 'chip', 'aria-pressed': d.snapping, click: () => a.setSnapping(!d.snapping) }, d.snapping ? 'Auto-join on' : 'Auto-join off'));
  }
  private shelfRows(): (HTMLElement | null)[] {
    const a = this.app, p = a.piece, list = h('div', { class: 'types', role: 'group', 'aria-label': 'Intersections' }, ...PIECES.map((s) => h('button', { 'aria-pressed': p?.spec === s, 'aria-label': `${s.name}. ${s.hint}`, click: () => a.pickPiece(s) }, plan(s), s.name)));
    const keep = this.panel.querySelector('.types')?.scrollLeft ?? 0;
    requestAnimationFrame(() => { list.scrollLeft = keep; });
    if (!p) return [list, this.styleRow(), h('div', { class: 'note' }, 'Choose one, then drag it into place. It fits itself to roads already there.')];
    const lost = a.lost ? ` Replaces ${a.lost} building${a.lost > 1 ? 's' : ''}.` : '';
    const where = p.why ?? (p.on === 'junction' ? (p.roads.length ? 'Adds the missing roads to this junction.' : 'Changes this junction to a new kind.') : p.on === 'road' ? 'Joined to the road here.' : 'Drag to move. Put it on a road to join it.') + lost;
    return [list, h('div', { class: `note ${p.why ? 'bad' : ''}` }, where), this.short(p.cost),
      h('div', { class: 'row' }, h('button', { class: 'no', click: () => { a.dropPiece(); this.refresh(); } }, 'Cancel'), h('button', { class: 'no', 'aria-label': 'Turn left', click: () => a.turnPiece(-1) }, icon(I.left)), h('button', { class: 'no', 'aria-label': 'Turn right', click: () => a.turnPiece(1) }, icon(I.right)),
        h('button', { class: 'go', disabled: !p.ok || !a.game.can(p.cost), click: () => a.buildPiece() }, p.cost ? `Build, ${money(p.cost)}` : 'Change'))];
  }
  private draftRows(): HTMLElement[] {
    const a = this.app, d = a.draw, p = d.plan!, t = ROAD_TYPES[d.type], rows: HTMLElement[] = [], price = a.game.money.on ? a.game.priceOf(p, d.replaceId) : p.cost, short = this.short(price);
    const issue = p.issues.find((i) => i.level === 'block') ?? p.issues[0], has = (c: string) => p.issues.some((i) => i.code === c);
    const stat = (v: string, l: string, c = '') => h('div', { class: c }, h('b', {}, v), h('span', {}, l));
    rows.push(h('div', { class: 'stats' }, stat(metres(p.length), 'Length'), stat(money(Math.abs(price)), price < 0 ? 'Paid back' : 'Cost', a.game.can(price) ? '' : 'bad'),
      stat(p.minRadius > 5000 ? 'Straight' : `${Math.round(p.minRadius)} m`, 'Tightest curve', has('radius') ? 'bad' : ''), stat(`${(p.maxSlope * 100).toFixed(1)}%`, 'Steepest', has('steep') ? 'warn' : '')));
    if (issue) rows.push(h('div', { class: `note ${issue.level === 'block' ? 'bad' : 'warn'}` }, issue.text));
    if (short && p.ok) rows.push(short);
    if (p.met.length && issue?.level !== 'block') rows.push(h('div', { class: 'note' }, this.meeting(p)));
    if (p.choices.length) rows.push(this.choices<Meet>('Buildings', MEETS.filter(([m]) => p.choices.includes(m)), p.meet, (m) => d.setMeet(m)));
    if (p.crossings.length || d.cross !== 'join') rows.push(this.choices<CrossMode>('Roads crossed', [['join', 'Join'], ['over', 'Fly over'], ['under', 'Go under']], d.cross, (c) => d.setCross(c)));
    if (d.canMerge) rows.push(this.choices<string>('Joins as', [['cross', 'Junction'], ['merge', 'Merging lane']], d.merge ? 'merge' : 'cross', (v) => { d.merge = v === 'merge'; this.refresh(); }));
    const name = d.sel === 'm' ? 'Middle' : d.sel === 'a' ? 'Start' : 'End', cur = d.height();
    rows.push(h('div', { class: 'row' }, h('span', { class: 'label' }, name), h('div', { class: 'seg', role: 'group', 'aria-label': `${name} height` },
      ...([['Deep', -25], ['Tunnel', -10], ['Ground', 0], ['Flyover', 8], ['High', 16]] as const).map(([l, v]) => h('button', { 'aria-pressed': d.sel === 'm' && d.midAuto ? false : Math.abs(cur - v) < 0.05, 'aria-label': `${l}, ${v} metres`, click: () => d.setHeight(v) }, l)))));
    if (innerWidth > 700 && p.structure.some((i) => i.kind === 'bridge')) rows.push(this.choices<BridgeStyle>('Bridge', [['auto', 'Auto'], ['beam', 'Beam'], ['arch', 'Arch'], ['cable', 'Cable']], d.bridge, (b) => d.setBridge(b)));
    rows.push(h('div', { class: 'row' }, h('button', { class: 'no', click: () => d.cancel() }, 'Cancel'),
      d.canBend ? (d.isBent ? h('button', { class: 'no', click: () => d.straighten() }, 'Straighten') : null) : h('button', { class: 'no', click: () => d.simplify() }, 'One curve'),
      h('button', { class: 'go', disabled: !p.ok || !a.game.can(price), click: () => a.build() }, d.replacing ? 'Rebuild road' : `Build ${t.name.toLowerCase()}`)));
    return rows;
  }
  /** One line on what happens to the buildings in a road's way. */
  private meeting(p: Plan): string {
    const n = (k: Meet) => p.met.filter((m) => m.how === k).length, some = (c: number) => `${c} building${c > 1 ? 's' : ''}`;
    const kept = ([['through', 'Goes through'], ['roof', 'Rests on'], ['over', 'Passes over'], ['under', 'Passes under']] as const).filter(([k]) => n(k)).map(([k, t], i) => `${i ? t.toLowerCase() : t} ${some(n(k))}`).join(', ');
    const lost = n('clear');
    return `${kept ? `${kept}. ` : ''}${lost ? `Removes ${some(lost)}${kept && (p.meet === 'through' || p.meet === 'roof') ? (p.meet === 'roof' ? ' that cannot hold it' : ' too small for that') : ''}. Undo brings ${lost > 1 ? 'them' : 'it'} back.` : ''}`.trim();
  }
  /** Toll on the picked road: kind of gate, what a car pays, and what it has earned. */
  private tollRows(seg: Segment): HTMLElement[] {
    const a = this.app, t = seg.toll, fee = t?.fee ?? 40, rows = [this.choices<'none' | 'booth' | 'tag'>('Toll', [['none', 'None'], ['booth', 'Booths'], ['tag', 'Tag gate']], t ? (t.tag ? 'tag' : 'booth') : 'none', (v) => { if (v !== 'none' || t) a.toll(seg.id, v === 'none' ? null : { fee, tag: v === 'tag' }); })];
    if (!t) { if (a.game.money.on) rows.push(h('div', { class: 'note' }, `Booths cost ${money(TOLL_PRICE.booth)}, a tag gate ${money(TOLL_PRICE.tag)}.`)); return rows; }
    const step = (k: 1 | -1) => a.toll(seg.id, { fee: FEES[Math.min(FEES.length - 1, Math.max(0, FEES.findIndex((f) => f >= fee) + k))]!, tag: t.tag }), got = h('div', { class: 'note' });
    rows.push(h('div', { class: 'row phase' }, h('span', { class: 'label' }, 'A car pays'), h('button', { class: 'no', disabled: fee <= FEES[0]!, 'aria-label': 'Lower toll', click: () => step(-1) }, '−'), h('output', {}, money(fee)), h('button', { class: 'no', disabled: fee >= FEES[FEES.length - 1]!, 'aria-label': 'Higher toll', click: () => step(1) }, '+')), got);
    this.live = () => {
      const g = a.game.traffic.tolls.get(seg.id), n = g?.count ?? 0;
      got.textContent = `${n ? `${(n * TRIPS).toLocaleString('en-IN')} trips paid ${money(g!.rupees * TRIPS)} here. All tolls so far: ${money(a.game.traffic.takings * TRIPS)}.` : 'Nobody has paid here yet.'} Buses and trucks pay 3 times as much. Bikes, autos and tractors go free.`;
    };
    return rows;
  }
  private pickedRows(): HTMLElement[] {
    const a = this.app, s = a.selected, one = s.length === 1 ? s[0]! : null, len = s.reduce((n, x) => n + pathOf(x).length, 0);
    const cost = s.reduce((n, x) => n + (a.game.structures.get(x.id) ?? []).reduce((c, i) => c + (i.s1 - i.s0) * ROAD_TYPES[x.type].cost * COST_FACTOR[i.kind], 0), 0);
    const back = a.game.refund(s.map((x) => x.id));
    const rows: HTMLElement[] = [h('div', { class: 'row' }, h('h2', {}, one ? ROAD_TYPES[one.type].name : `${s.length} roads`), a.mode === 'look' && roadOf(a.game.net, s[0]!.id).length > s.length ? h('button', { class: 'chip', click: () => a.wholeRoad() }, 'Pick whole road') : null, h('span', { class: 'note' }, `${metres(len)}${one ? `, ${ROAD_TYPES[one.type].speed} km/h` : ''}`))];
    if (a.mode === 'look' && s.length) {
      const oneWay = s.every((x) => ROAD_TYPES[x.type].oneWay), types = h('div', { class: 'types small', role: 'group', 'aria-label': 'Change to' }, ...KINDS.map((t) => h('button', { 'aria-pressed': s.every((x) => kindOf(x.type) === t.id), 'aria-label': `Change to ${t.name}`, click: () => { if (!s.every((x) => kindOf(x.type) === t.id)) a.retype(t.id); } }, cut(t), t.name)));
      const keep = this.panel.querySelector('.types')?.scrollLeft ?? 0;
      requestAnimationFrame(() => { types.scrollLeft = keep; });
      rows.push(types);
      const more = this.laneRow(s.map((x) => x.type), (id) => a.retype(id));
      if (more) rows.push(more);
      const extra = [oneWay ? h('button', { class: 'chip', click: () => a.reverse() }, 'Flip direction') : null];
      if (extra.some(Boolean)) rows.push(h('div', { class: 'row' }, ...extra));
      if (one && a.game.structures.get(one.id)?.some((i) => i.kind === 'bridge')) rows.push(this.choices<BridgeStyle>('Bridge', [['auto', 'Auto'], ['beam', 'Beam'], ['arch', 'Arch'], ['cable', 'Cable']], one.bridge, (b) => a.restyle(one.id, b)));
      if (one) rows.push(...this.tollRows(one));
      rows.push(h('div', { class: 'row' }, h('button', { class: 'no', click: () => a.select([]) }, 'Close'), h('button', { class: 'no', click: () => a.demolishSelected() }, 'Demolish'), one ? h('button', { class: 'go', click: () => a.reshape(one) }, 'Move and curve') : null));
    } else rows.push(h('div', { class: 'note' }, !a.game.money.on ? `Refund ${money(cost * REFUND)}` : back ? `Refund ${money(back)}` : 'Refund nothing. This road came with the city.'), h('div', { class: 'row' }, h('button', { class: 'no', click: () => a.select([]) }, 'Cancel'), h('button', { class: 'kill', click: () => a.demolishSelected() }, 'Demolish')));
    return rows;
  }

  // ---- Money ----
  /** Says how much is missing, or nothing when the city can pay. */
  private short(cost: number): HTMLElement | null { const g = this.app.game; return g.can(cost) ? null : h('div', { class: 'note bad' }, `The city is ${money(cost - g.balance)} short of this.`); }
  private red = false;
  private wallet(): void {
    const g = this.app.game, m = g.money;
    this.purse.hidden = !m.on;
    if (!m.on) return;
    const n = m.last && left(m.last), text = `${money(g.balance)}${n === null ? '' : `  ${n < 0 ? '−' : '+'}${money(Math.abs(n))} a month`}`;
    if (this.purse.textContent !== text) { this.purse.textContent = text; this.purse.setAttribute('aria-label', `Budget: ${text}`); }
    const red = g.balance < 0;
    this.purse.classList.toggle('low', red || (n ?? 0) < 0);
    if (red && !this.red) this.toast('The city is out of money, so nothing new can be built. Ease jams, add tolls, or take down roads you built.', 7000);
    this.red = red;
  }
  private budgetRows(): HTMLElement[] {
    const a = this.app, m = a.game.money, cell = (l: string) => { const b = h('b', {}, '–'); return [b, h('div', {}, b, h('span', {}, l))] as const; };
    const head = h('span', { class: 'note' }), [tx, txE] = cell('Taxes'), [tr, trE] = cell('Trips'), [to, toE] = cell('Tolls'), [up, upE] = cell('Upkeep'), why = h('div', { class: 'note' });
    const goals = GOALS.filter((g) => !m.done.has(g.id)).slice(0, 3).map((g) => { const i = h('i'); return { g, i, el: h('div', { class: 'goal' }, h('div', { class: 'row' }, h('b', {}, g.name), h('span', { class: 'note' }, money(g.prize))), h('div', { class: 'note' }, g.hint), h('div', { class: 'want' }, i)) }; });
    this.live = () => {
      const b = m.last ?? m.now;
      head.textContent = `Month ${m.month}${m.last ? ', figures for last month' : ', figures so far'}`;
      tx.textContent = money(b.tax); tr.textContent = money(b.trips); to.textContent = money(b.tolls); up.textContent = `−${money(b.upkeep)}`;
      why.textContent = `A month is one minute at 1×. Each vehicle stands for ${TRIPS.toLocaleString('en-IN')} trips a month, and pays only if it arrives.${m.speed === null ? '' : ` Trips averaged ${Math.round(m.speed)} km/h last month.`}`;
      if (m.facts) for (const { g, i } of goals) i.style.width = `${Math.min(1, g.near(m.facts, m)) * 100}%`;
    };
    return [h('div', { class: 'row' }, h('h2', {}, 'Budget'), head), h('div', { class: 'stats' }, txE, trE, toE, upE), why,
      h('div', { class: 'row' }, h('h2', {}, 'Goals'), h('span', { class: 'note' }, `${m.done.size} of ${GOALS.length} reached`)), ...goals.map((x) => x.el), h('div', { class: 'row' }, h('button', { class: 'no', click: () => a.showBudget(false) }, 'Close'))];
  }

  // ---- Traffic panels ----
  private trafficRows(): HTMLElement[] {
    const a = this.app, cell = (l: string) => { const b = h('b', {}, '–'); return [b, h('div', {}, b, h('span', {}, l))] as const; };
    const [on, onE] = cell('On the road'), [av, avE] = cell('Average'), [st, stE] = cell('Standing'), [ok, okE] = cell('Arrived');
    this.live = () => {
      const t = a.game.traffic, n = t.vehicles.length;
      on.textContent = String(n); st.textContent = String(t.waiting()); ok.textContent = String(t.arrived);
      av.textContent = n ? `${Math.round((t.vehicles.reduce((s, v) => s + v.v, 0) / n) * 3.6)} km/h` : '–';
    };
    return [h('div', { class: 'stats' }, onE, avE, stE, okE),
      h('div', { class: 'row' }, h('span', { class: 'label' }, 'Jammed'), h('div', { class: 'ramp', role: 'img', 'aria-label': 'Red is jammed, yellow is slow, green is free' }), h('span', { class: 'label' }, 'Free')),
      this.choices<Level>('Traffic', [['off', 'None'], ['quiet', 'Quiet'], ['normal', 'Normal'], ['busy', 'Busy'], ['rush', 'Rush']], a.level, (l) => a.setLevel(l))];
  }
  // ---- Zones and buildings ----
  private zoneRows(): HTMLElement[] {
    const a = this.app, list = h('div', { class: 'types zones', role: 'group', 'aria-label': 'Zone' }, ...[...ZONES, null].map((z) => h('button', { 'aria-pressed': a.zone === z, 'aria-label': z ? `${ZONE_NAMES[z]}. ${ZONE_HINT[z]}` : 'Clear zones', click: () => a.setZone(z) }, zoneArt(z), z ? ZONE_NAMES[z] : 'Clear')));
    const keep = this.panel.querySelector('.types')?.scrollLeft ?? 0;
    requestAnimationFrame(() => { list.scrollLeft = keep; });
    const bar = (t: string) => { const i = h('i'); return [i, h('div', {}, h('span', {}, t), h('div', { class: 'want' }, i))] as const; };
    const [hm, hE] = bar('Homes'), [wk, wE] = bar('Work'), [sh, sE] = bar('Shops');
    this.live = () => { const d = a.game.growth.access.demand(); hm.style.width = `${d.homes * 100}%`; wk.style.width = `${d.work * 100}%`; sh.style.width = `${d.shops * 100}%`; };
    return [list, this.choices<keyof typeof BRUSHES>('Brush', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']], a.brush, (b) => a.setBrush(b)),
      h('div', { class: 'row wants' }, h('span', { class: 'label' }, 'City wants'), hE, wE, sE),
      h('div', { class: 'note' }, a.zone ? `${ZONE_HINT[a.zone]}. Paint beside a road.` : 'Paint to clear zones. Buildings already there stay.')];
  }
  private buildingRows(b: Building): HTMLElement[] {
    const a = this.app, g = a.game, o = offerOf(b), zone = g.growth.zone(b.x, b.z), painted = zoneAt(g.zones, b.x, b.z), state = h('span', { class: 'note' }), why = h('div', { class: 'note' }), cells = h('div', { class: 'stats' });
    const has = [o.people ? `Home to ${o.people} people` : '', o.jobs ? `${o.people ? 'work' : 'Work'} for ${o.jobs}` : ''].filter(Boolean).join(', ');
    this.live = () => {
      state.textContent = b.until === undefined ? (painted ? `${ZONE_NAMES[painted]} zone` : zone ? 'Grows by itself' : '') : `Being built, ${Math.round(Math.min(1, (g.now - b.from!) / (b.until - b.from!)) * 100)}%`;
      const at = g.traffic.places.byBuilding.get(b.id);
      if (!at) { why.textContent = b.until === undefined ? 'No road reaches this building, so nobody can come or go.' : 'Trips begin once it is finished.'; cells.replaceChildren(); return; }
      const z = zone ?? ({ house: 'homes', flats: 'homes', shop: 'shops', office: 'shops', tower: 'core', shed: 'works', barn: 'farm' } as const)[b.kind], { score, lacks, reach } = g.growth.access.score(at.link, at.s / at.link.lanes[0]!.length, z);
      cells.replaceChildren(...(['jobs', 'shops', 'people', 'goods'] as const).map((k) => h('div', { class: reach[k] < 0.3 ? 'warn' : '' }, h('b', {}, rating(reach[k])), h('span', {}, NEED[k]))));
      const up = zone && nextUp(b, zone), wants = { people: 'for people to get here', jobs: 'to work', shops: 'to the shops', goods: 'for goods to arrive' }[lacks];
      why.textContent = !zone ? 'Not in a zone, so it stays as it is. Paint a zone over it to let it grow.' : !up ? 'This is as big as this zone builds.'
        : score < firstFrom(zone) ? `Too cut off for anything new here. It needs a quicker way ${wants}.`
          : score < up.from ? `To grow into ${{ house: 'a house', shop: 'a shop', flats: 'flats', office: 'an office', tower: 'a tower', shed: 'a factory', barn: 'a farm' }[up.kind]}, it needs a quicker way ${wants}.` : 'Well connected. It may be rebuilt bigger.';
    };
    return [h('div', { class: 'row' }, h('h2', {}, b.kind === 'shed' && b.w > 25 ? 'Factory' : KIND[b.kind]), state), h('div', {}, `${has}${has ? ', in ' : 'In '}${this.area(b)}`), h('div', { class: 'label' }, 'How easy it is to drive to'), cells, why, h('div', { class: 'row' }, h('button', { class: 'no', click: () => a.look(null) }, 'Close'))];
  }
  private area(b: Building): string {
    const v = VILLAGES.find((q) => Math.hypot(q.x - b.x, q.z - b.z) < q.r * 1.6);
    return v ? v.name : Math.hypot(b.x - TOWN.x, b.z - TOWN.z) < TOWN.r * 1.3 ? this.app.name : 'the countryside';
  }
  private place(b: Building | undefined): string {
    if (!b) return 'an old address';
    const kind = { house: 'a house', shop: 'a shop', flats: 'flats', office: 'an office', tower: 'a tower', shed: 'a workshop', barn: 'a farm' }[b.kind];
    return `${kind} in ${this.area(b)}`;
  }
  private vehicleRows(v: Vehicle): HTMLElement[] {
    const a = this.app, t = a.game.traffic, find = (id: number) => a.game.building(id), now = h('span', { class: 'note' }), why = h('div', { class: 'note' });
    this.live = () => {
      now.textContent = `${Math.round(v.v * 3.6)} km/h`;
      const e = v.path[0]!, n = v.path[1], c = n?.kind === 'turn' ? n.at : null, left = Math.max(1, Math.round((v.route.reduce((s, l) => s + t.linkTime(l), 0) - v.s / 10) / 60)), mins = Math.max(0, Math.round((t.time - v.born) / 60));
      why.textContent = v.still > 1.5 ? (v.blocked ? 'Waiting: the road beyond the junction is full.' : e.kind === 'lane' && e.stop - v.s < 6 && c ? (lightFor(c, e.link.seg) === 'green' ? 'Giving way at the junction.' : 'Waiting at a red light.') : 'Waiting in a queue.') : `On the road ${mins} min, about ${left} min to go.`;
    };
    return [h('div', { class: 'row' }, h('h2', {}, VEHICLES[v.kind].name), now), h('div', {}, `From ${this.place(find(v.from))} to ${this.place(find(v.to))}`), why,
      h('div', { class: 'row' }, h('button', { class: 'no', click: () => a.watch(null) }, 'Close'), h('button', { class: 'go', click: () => a.follow(!a.following) }, a.following ? 'Stop following' : 'Follow'))];
  }
  private junctionRows(id: number): HTMLElement[] {
    const a = this.app, j = a.arms(id)!, ctl: Control = j.node.ctl ?? { kind: 'auto' }, real = controlOf(j), rows: HTMLElement[] = [], name = (seg: number) => armName(j.arms.findIndex((v) => v.arm.seg.id === seg));
    const words = { none: 'No control', giveway: 'Side roads give way', signals: 'Traffic signals', roundabout: 'Roundabout' } as const;
    rows.push(h('div', { class: 'row' }, h('h2', {}, 'Junction'), h('span', { class: 'note' }, merges(j) ? 'Merging lanes' : words[real])));
    const set = (c: Partial<Control>) => a.control({ ...ctl, ...c });
    const kind = (k: ControlKind) => {
      if (k === 'roundabout') { const f = fitRing(a.game.net, j.node, armViews(a.game.net, id)); if ('why' in f) { this.toast(f.why, 4500); return; } }
      if (k === 'merge' && !mergeFit(armViews(a.game.net, id))) { this.toast('One road has to run straight on here, with at most one other road on each side.', 4500); return; }
      set({ kind: k });
    };
    rows.push(this.choices<ControlKind>('Control', [['auto', 'Auto'], ['giveway', 'Give way'], ['signals', 'Signals'], ['roundabout', 'Circle'], ['merge', 'Merge']], ctl.kind, kind));
    rows.push(h('div', { class: 'note' }, merges(j) ? 'No crossing. Side roads join and leave the nearest lane, slowing only to find a gap.' : {
      none: 'The road simply carries on.', giveway: 'No lights. The smaller road waits for a gap; the bigger one does not stop.',
      signals: 'Each side gets a turn. Set how long it stays green.', roundabout: 'Everyone goes round, giving way to vehicles already on the circle.' }[real]));
    if (a.game.money.on && real !== 'signals' && real !== 'roundabout') rows.push(h('div', { class: 'note' }, `Signals cost ${money(CONTROL_PRICE.signals!)}, a circle ${money(CONTROL_PRICE.roundabout!)}.`));
    if (real === 'signals') {
      const phases = phasesOf(j), dots: HTMLElement[] = [];
      phases.forEach((p, i) => {
        const g = greenOf(j, i), dot = h('i', { class: 'lamp' }), put = (v: number) => set({ kind: 'signals', green: phases.map((_, k) => (k === i ? Math.min(MAX_GREEN, Math.max(MIN_GREEN, v)) : greenOf(j, k))) });
        dots.push(dot);
        rows.push(h('div', { class: 'row phase' }, dot, h('b', {}, p.map((v) => name(v.arm.seg.id)).join(' + ')), h('span', { class: 'label' }, 'green for'),
          h('button', { class: 'no', disabled: g <= MIN_GREEN, 'aria-label': `Less green for ${p.map((v) => name(v.arm.seg.id)).join(' and ')}`, click: () => put(g - 5) }, '−'), h('output', {}, `${g} s`), h('button', { class: 'no', disabled: g >= MAX_GREEN, 'aria-label': `More green for ${p.map((v) => name(v.arm.seg.id)).join(' and ')}`, click: () => put(g + 5) }, '+')));
      });
      this.live = () => { const c = a.game.traffic.crossAt(id); if (c) dots.forEach((d, i) => { d.dataset['on'] = c.phase === i ? c.light : 'red'; }); };
    }
    if (this.turnsOpen) {
      const inn = j.arms.filter((v) => !(ROAD_TYPES[v.arm.seg.type].oneWay && v.arm.atA)), out = j.arms.filter((v) => !(ROAD_TYPES[v.arm.seg.type].oneWay && !v.arm.atA)), from = inn[Math.min(this.fromArm, inn.length - 1)]!, ban = ctl.ban ?? [];
      rows.push(this.choices<string>('Coming from', inn.map((v, i) => [String(i), name(v.arm.seg.id)] as const), String(inn.indexOf(from)), (v) => { this.fromArm = Number(v); this.refresh(); }));
      rows.push(h('div', { class: 'row' }, h('span', { class: 'label' }, 'May go to'), h('div', { class: 'seg' }, ...out.filter((v) => v !== from && canTurn(j, from, v)).map((v) => {
        const k = `${from.arm.seg.id}>${v.arm.seg.id}`, no = ban.includes(k);
        return h('button', { 'aria-pressed': !no, 'aria-label': `${name(from.arm.seg.id)} to ${name(v.arm.seg.id)}`, click: () => set({ ban: no ? ban.filter((q) => q !== k) : [...ban, k] }) }, `${name(v.arm.seg.id)} ${no ? '✕' : '✓'}`);
      }))));
    }
    rows.push(h('div', { class: 'row' }, h('button', { class: 'no', click: () => a.open(null) }, 'Close'), h('button', { class: 'chip', 'aria-pressed': this.turnsOpen, click: () => { this.turnsOpen = !this.turnsOpen; this.refresh(); } }, 'Turns'),
      real === 'signals' ? h('button', { class: 'chip', 'aria-pressed': !!ctl.split, click: () => set({ kind: 'signals', split: !ctl.split, green: [] }) }, 'One road at a time') : null));
    return rows;
  }

  /** Height in pixels of the map that is not covered by the bottom panel. */
  get clearHeight(): number { return innerWidth > innerHeight && innerHeight < 520 ? innerHeight : this.panel.getBoundingClientRect().top; }

  /** Runs every frame: things pinned to places on the map. */
  track(): void {
    const a = this.app, d = a.draw, rig = a.view.rig, show = a.mode === 'road' && d.active;
    for (const id of ['a', 'm', 'b'] as const) {
      const k = this.knobs[id], p = show && (id !== 'm' || d.plan) ? d.handle(id) : null, q = p && rig.project(p);
      k.hidden = !q?.front;
      if (q) { k.style.transform = `translate(${q.x}px,${q.y}px)`; k.classList.toggle('on', d.sel === id && d.hasRoad); k.textContent = id === 'm' ? '' : id === 'a' ? 'A' : 'B'; }
    }
    const r = show && d.ring ? rig.project(d.ring) : null;
    this.ring.hidden = !r;
    if (r) this.ring.style.transform = `translate(${r.x}px,${r.y}px)`;
    const g = show ? d.guide : null, l = this.guide.firstElementChild!;
    this.guide.style.display = g ? '' : 'none';
    if (g) { const p = rig.project(g.from), x1 = p.x, y1 = p.y, q = rig.project(g.to); l.setAttribute('x1', String(x1)); l.setAttribute('y1', String(y1)); l.setAttribute('x2', String(q.x)); l.setAttribute('y2', String(q.y)); }
    this.rail.hidden = !(show && d.hasRoad);
    if (!this.rail.hidden) {
      const v = d.height(), t = signed(v);
      if (this.val.dataset['v'] !== t) { this.val.dataset['v'] = t; this.val.replaceChildren(t, h('small', {}, 'height')); this.wheel.setAttribute('aria-valuenow', v.toFixed(1)); this.wheel.setAttribute('aria-valuetext', t); }
      this.ticks.style.transform = `translateY(${-(((this.turn % 10) + 10) % 10)}px)`;
      const bottom = this.panel.offsetHeight + 84;
      this.rail.style.bottom = innerHeight < 520 ? '8px' : `calc(${bottom}px + var(--sb))`;
    }
    const jn = a.junction === null ? null : a.arms(a.junction);
    this.tags.forEach((t, i) => {
      const v = jn?.arms[i], far = v && Math.max(v.trim + 6, 26 * rig.metresPerPixel), q = v && jn && rig.project({ x: jn.node.x + v.arm.dx * far!, y: jn.node.y + 1, z: jn.node.z + v.arm.dz * far! });
      t.hidden = !q?.front;
      if (q) { t.style.transform = `translate(${q.x}px,${q.y}px)`; if (t.textContent !== armName(i)) t.textContent = armName(i); }
    });
    const b = a.looked !== null ? a.game.building(a.looked) : a.watched && a.game.building(a.watched.to), p = b && rig.project({ x: b.x, y: b.y + b.h, z: b.z });
    this.pin.hidden = !p?.front;
    if (p) this.pin.style.transform = `translate(${p.x}px,${p.y}px)`;
    if (performance.now() - this.tick > 250) {
      this.tick = performance.now();
      this.live?.();
      this.wallet();
      const f = a.game.traffic.failed;
      this.gaveUp.hidden = f === 0;
      if (f) this.gaveUp.textContent = `${f} trip${f > 1 ? 's' : ''} given up`;
    }
    this.needle.style.transform = `rotate(${rig.yaw}rad)`;
    const info = a.showFps ? `${Math.round(a.view.fps)} fps, ${a.view.pixelRatio.toFixed(2)}x` : `${a.game.traffic.vehicles.length} vehicles`;
    if (this.infoEl.textContent !== info) this.infoEl.textContent = info;
  }
  /** Copies the picture under the finger into the magnifier. Must run straight after drawing. */
  magnify(at: { x: number; y: number } | null): void {
    this.lens.hidden = !at;
    if (!at) return;
    const c = this.lens.getContext('2d')!, src = this.app.view.canvas, k = src.width / src.clientWidth, z = 1.9, w = (132 / z) * k;
    c.clearRect(0, 0, 264, 264);
    c.save();
    c.beginPath(); c.arc(132, 132, 132, 0, 7); c.clip();
    c.drawImage(src, at.x * k - w / 2, at.y * k - w / 2, w, w, 0, 0, 264, 264);
    c.strokeStyle = '#fff'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(132, 112); c.lineTo(132, 124); c.moveTo(132, 140); c.lineTo(132, 152); c.moveTo(112, 132); c.lineTo(124, 132); c.moveTo(140, 132); c.lineTo(152, 132); c.stroke();
    c.restore();
    const above = at.y > 190, x = above ? Math.min(innerWidth - 74, Math.max(74, at.x)) : at.x < innerWidth / 2 ? at.x + 118 : at.x - 118, y = above ? at.y - 112 : Math.max(76, at.y);
    this.lens.style.transform = `translate(${x}px,${y}px)`;
  }
}
