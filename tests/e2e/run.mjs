// Plays Stages 1 and 2 with real touch events on a phone-sized screen.
// Usage: node tests/e2e/run.mjs [url] [screenshot folder]. Without a URL it serves docs/.
// PART=roads or PART=traffic runs one half, so that both can run side by side.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import assert from 'node:assert/strict';
import { trafficSteps } from './traffic.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
let url = process.argv[2], server;
const shots = process.argv[3];
if (!url || url === '-') {
  const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
  server = createServer(async (q, r) => {
    const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    try { const b = await readFile(join('docs', p.endsWith('/') ? `${p}index.html` : p)); r.writeHead(200, { 'content-type': mime[extname(p) || '.html'] ?? 'application/octet-stream' }).end(b); } catch { r.writeHead(404).end(); }
  });
  await new Promise((ok) => server.listen(0, ok));
  url = `http://localhost:${server.address().port}/`;
}
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 412, height: 860 }, hasTouch: true, isMobile: true, deviceScaleFactor: shots ? 2 : 1 });
await ctx.addInitScript(() => { try { localStorage.setItem('quality', 'low'); } catch { /* none */ } });
const page = await ctx.newPage(), errors = [];
page.setDefaultTimeout(6000);
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const cdp = await ctx.newCDPSession(page);
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, id) => ({ ...p, id })) });
const drag = async (a, b, steps = 6) => {
  await touch('touchStart', [a]);
  for (let i = 1; i <= steps; i++) await touch('touchMove', [{ x: a.x + ((b.x - a.x) * i) / steps, y: a.y + ((b.y - a.y) * i) / steps }]);
  await touch('touchEnd', []);
};
const shot = async (n) => { if (shots) await page.screenshot({ path: join(shots, `${n}.png`) }); };
const ready = () => page.waitForFunction(() => window.app, null, { timeout: 30000 });
const tap = (name) => page.getByRole('button', { name, exact: true }).tap();
const ev = (f, a) => page.evaluate(f, a);
const net = () => ev(() => JSON.stringify([...app.game.net.segs.values()]));
const at = (p) => ev((q) => { const v = app.view.rig.project(q); return { x: v.x, y: v.y }; }, p);
const look = (p) => ev((q) => { app.view.rig.jump(q); app.view.settle(); }, p);
const only = process.env.PART;
let group = 'roads';
const step = async (name, f) => { if (only && only !== group) return; const t = Date.now(); await f(); console.log(`ok  ${name} (${Date.now() - t} ms)`); };
// The last checks must see the drawn plan, not one from before the touch arrived.
const settled = () => page.waitForTimeout(150);

try {
  await page.goto(url);
  await ready();
  // The town stands still while roads are counted; a later step lets it grow.
  await ev(() => app.setAuto(false));
  // The busiest four-way junction near the middle of the town.
  const J = await ev(() => {
    const n = app.game.net, c = new Map();
    for (const s of n.segs.values()) for (const k of [s.a, s.b]) c.set(k, (c.get(k) ?? 0) + 1);
    return [...n.nodes.values()].filter((v) => c.get(v.id) === 4).sort((a, b) => Math.hypot(a.x - 1000, a.z + 280) - Math.hypot(b.x - 1000, b.z + 280))[0];
  });
  const view = { x: J.x, z: J.z, dist: 760, yaw: 0, pitch: 1.0 };
  await look(view);
  await shot('1-start');
  const g = (dx, dz) => ({ x: J.x + dx, y: 9, z: J.z + dz });
  const draw = async (a, b, bendBy, name) => {
    await tap('Roads');
    await drag(await at(a), await at(b));
    await settled();
    assert.ok(await ev(() => !!app.draw.plan), `${name}: nothing was drawn, from ${JSON.stringify(await at(a))} to ${JSON.stringify(await at(b))}`);
    if (bendBy) {
      const m = await ev(() => app.view.rig.project(app.draw.handle('m')));
      await drag(m, { x: m.x + bendBy.x, y: m.y + bendBy.y });
      await settled();
    }
    await tap('Fly over');
    await settled();
    await shot(name);
    assert.deepEqual(await ev(() => app.draw.plan.issues.filter((i) => i.level === 'block').map((i) => i.text)), []);
    await page.getByRole('button', { name: /^Build/ }).tap();
  };
  const before = await ev(() => [...app.game.net.segs.values()].filter((s) => s.own).length);
  let t0;
  await step('a curved flyover over a junction, by touch', async () => {
    t0 = Date.now();
    await draw(g(-115, 140), g(110, -190), { x: 28, y: 22 }, '2-flyover-draft');
    assert.ok(Date.now() - t0 < 60000);
    const r = await ev(() => { const s = [...app.game.net.segs.values()].at(-1); return { top: Math.max(...s.ys) - s.ys[0], bent: Math.abs((s.c[1].x - s.c[0].x) * (s.c[3].z - s.c[0].z) - (s.c[1].z - s.c[0].z) * (s.c[3].x - s.c[0].x)) }; });
    assert.ok(r.top > 4 && r.bent > 500, JSON.stringify(r));
  });
  await ev(() => app.view.settle()); await shot('3-flyover');
  await step('a third route stacked above both', async () => {
    await draw(g(-130, -150), g(110, 145), null, '4-third-draft');
    const tops = await ev((j) => { const near = []; for (const s of app.game.net.segs.values()) { const ys = s.ys, n = ys.length - 1; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, x = u*u*u*s.c[0].x+3*u*u*t*s.c[1].x+3*u*t*t*s.c[2].x+t*t*t*s.c[3].x, z = u*u*u*s.c[0].z+3*u*u*t*s.c[1].z+3*u*t*t*s.c[2].z+t*t*t*s.c[3].z; if (Math.hypot(x - j.x, z - j.z) < 45) near.push(Math.round(ys[i] - j.y)); } } return near; }, J);
    const levels = [tops.some((y) => y < 1), tops.some((y) => y > 4 && y < 9.5), tops.some((y) => y > 10)];
    assert.deepEqual(levels, [true, true, true], tops.join());
    assert.equal(await ev(() => [...app.game.net.segs.values()].filter((s) => s.own).length), before + 2);
  });
  await ev(() => { app.setMode('look'); app.view.rig.jump({ dist: 330, pitch: 0.42, yaw: 0.5 }); app.view.settle(); });
  await shot('5-stacked');
  await step('undo and redo', async () => {
    const now = await net();
    await tap('Undo'); assert.equal(await ev(() => [...app.game.net.segs.values()].filter((s) => s.own).length), before + 1);
    await tap('Redo'); assert.equal(await net(), now);
  });
  await step('typed height with no limit', async () => {
    await look(view);
    await tap('Roads');
    await drag(await at(g(-60, 120)), await at(g(-30, 40)));
    await settled();
    await page.getByRole('button', { name: 'Type an exact height' }).tap();
    await page.getByLabel('Height in metres').fill('350');
    await tap('Set height');
    assert.equal(await ev(() => app.draw.height('m')), 350);
    await tap('Cancel');
  });
  await step('two fingers move the map without drawing', async () => {
    const d0 = await ev(() => app.view.rig.goal.dist);
    await touch('touchStart', [{ x: 150, y: 300 }]);
    await touch('touchStart', [{ x: 150, y: 300 }, { x: 260, y: 400 }]);
    for (let i = 1; i <= 5; i++) await touch('touchMove', [{ x: 150 - i * 10, y: 300 - i * 10 }, { x: 260 + i * 10, y: 400 + i * 10 }]);
    await touch('touchEnd', []);
    assert.ok((await ev(() => app.view.rig.goal.dist)) < d0 * 0.8);
    assert.equal(await ev(() => app.draw.active), false);
  });
  const saved = await net();
  await step('everything survives a reload', async () => {
    await page.waitForTimeout(800);
    await page.reload();
    await ready();
    assert.equal(await net(), saved);
  });
  await step('demolish with refund, then undo', async () => {
    await look(view);
    await tap('Demolish');
    const p = await at(await ev(() => { const s = [...app.game.net.segs.values()].at(-1), n = s.ys.length >> 2, t = n / (s.ys.length - 1), u = 1 - t; return { x: u*u*u*s.c[0].x+3*u*u*t*s.c[1].x+3*u*t*t*s.c[2].x+t*t*t*s.c[3].x, y: s.ys[n], z: u*u*u*s.c[0].z+3*u*u*t*s.c[1].z+3*u*t*t*s.c[2].z+t*t*t*s.c[3].z }; }));
    await page.touchscreen.tap(p.x, p.y);
    await page.getByText(/^Refund/).waitFor({ timeout: 5000 });
    await shot('6-demolish');
    await page.locator('.kill').tap();
    assert.notEqual(await net(), saved);
    await tap('Undo');
    assert.equal(await net(), saved);
  });
  await step('freehand stroke', async () => {
    await look(view);
    await tap('Roads'); await tap('Freehand');
    const pts = await Promise.all([g(-100, -110), g(-70, -60), g(-95, -20), g(-70, 40), g(-110, 110)].map(at));
    await touch('touchStart', [pts[0]]);
    for (const [i, p] of pts.slice(1).entries()) for (let k = 1; k <= 4; k++) await touch('touchMove', [{ x: pts[i].x + ((p.x - pts[i].x) * k) / 4, y: pts[i].y + ((p.y - pts[i].y) * k) / 4 }]);
    await touch('touchEnd', []);
    await settled();
    assert.ok(await ev(() => app.draw.plan && app.draw.plan.draft.curves.length >= 1 && app.draw.plan.length > 150));
    await tap('Cancel'); await tap('Line');
  });
  await step('reshape a built road in one undo step', async () => {
    await ev(() => { app.select([[...app.game.net.segs.values()].filter((s) => s.own).at(-1)]); app.reshape(app.selected[0]); });
    await tap('One curve');
    const m = await ev(() => app.view.rig.project(app.draw.handle('m')));
    await drag(m, { x: m.x - 20, y: m.y + 14 });
    await settled();
    assert.deepEqual(await ev(() => app.draw.plan.issues.filter((i) => i.level === 'block').map((i) => i.text)), []);
    await page.getByRole('button', { name: 'Rebuild road' }).tap();
    assert.equal(await ev(() => [...app.game.net.segs.values()].filter((s) => s.own).length), before + 2);
    assert.notEqual(await net(), saved);
    await tap('Undo');
    assert.equal(await net(), saved);
  });
  await step('a road dragged past the city edge stops at it', async () => {
    await look({ x: -2700, z: 100, dist: 900, yaw: 0, pitch: 1.2 });
    await tap('Roads');
    const w = (x, z) => ev(([x, z]) => app.view.rig.project({ x, y: Math.max(0, app.game.terrain.heightAt(x, z)), z }), [x, z]);
    await drag(await w(-2560, 60), await w(-3060, 0));
    await settled();
    const r = await ev(() => ({ ok: app.draw.plan.ok, x: app.draw.handle('b').x, border: app.view.preview.border.visible, issues: app.draw.plan.issues.map((i) => i.text) }));
    assert.ok(r.ok, r.issues.join());
    assert.ok(Math.abs(r.x + 2980) < 1, `ended at ${r.x}`);
    assert.ok(r.border);
    if (shots) await page.screenshot({ path: `${shots}/9-edge.png` });
    await tap('Cancel');
  });
  group = 'traffic';
  await trafficSteps({ page, drag, ev, tap, look, step, shot, net, view, J, saved });
  group = 'roads';
  await step('export, new city, refuse a damaged file, import', async () => {
    const [d] = await Promise.all([page.waitForEvent('download'), ev(() => app.exportFile())]);
    const text = await readFile(await d.path(), 'utf8');
    await ev(() => app.newCity());
    const other = await net();
    assert.notEqual(other, saved);
    await ev((t) => app.importFile(new File([t.slice(0, 500)], 'x.json')), text);
    assert.equal(await net(), other);
    await ev((t) => app.importFile(new File([t], 'x.json')), text);
    assert.equal(await net(), saved);
  });
  if (server) await step('starts without a connection', async () => {
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise((r) => { if (navigator.serviceWorker.controller) r(); else navigator.serviceWorker.addEventListener('controllerchange', r); })));
    await page.waitForTimeout(700);
    await ctx.setOffline(true);
    server.closeAllConnections(); server.close();
    await page.reload();
    await ready();
    assert.equal(await net(), saved);
  });
  assert.deepEqual(errors, []);
  console.log(only ? `Phone checks passed: ${only}` : 'All phone checks passed');
} catch (e) {
  await shot('fail');
  console.error(e.message, errors);
  process.exitCode = 1;
} finally {
  await browser.close();
  server?.close();
}
