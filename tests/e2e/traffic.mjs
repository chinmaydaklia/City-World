// Stage 2 checks: traffic, junction control and trips, by touch. Used by run.mjs.
import assert from 'node:assert/strict';

export async function trafficSteps({ page, drag, ev, tap, look, step, shot, net, view, J, saved }) {
  await step('traffic drives, pauses and speeds up', async () => {
    await tap('Explore'); await look(view);
    const time = () => ev(() => app.game.traffic.time);
    const a = await time(); await page.waitForTimeout(600);
    assert.ok((await time()) > a, 'time stands still');
    assert.ok(await ev(() => app.game.traffic.vehicles.length > 60));
    await tap('Pause');
    const c = await time(); await page.waitForTimeout(400);
    assert.equal(await time(), c);
  });
  await step('a junction becomes signals, then a roundabout, by touch', async () => {
    const id = await ev((j) => [...app.game.net.nodes.values()].filter((n) => app.arms(n.id)?.arms.length === 4 && app.arms(n.id).arms.every((a) => !a.arm.seg.auto) && app.game.traffic.crossAt(n.id).control === 'giveway').sort((a, b) => Math.hypot(a.x - j.x, a.z - j.z) - Math.hypot(b.x - j.x, b.z - j.z))[0].id, J);
    const control = () => ev((i) => app.game.traffic.crossAt(i).control, id);
    const p = await ev((i) => {
      const n = app.game.net.nodes.get(i), t = app.game.traffic;
      // A vehicle under the finger would be picked first.
      for (const v of [...t.vehicles]) { const q = t.pose(v, {}); if (Math.hypot(q.x - n.x, q.z - n.z) < 45) { t.unhook(v); t.forget(v); } }
      app.view.rig.jump({ x: n.x, z: n.z + 20, dist: 190, yaw: 0, pitch: 1.2 }); app.view.settle();
      return app.view.rig.project(n);
    }, id);
    await page.touchscreen.tap(p.x, p.y);
    await page.getByRole('heading', { name: 'Junction' }).waitFor();
    await tap('Signals');
    assert.equal(await control(), 'signals');
    await page.getByRole('button', { name: /^More green for/ }).first().tap();
    assert.equal(await ev((i) => app.game.traffic.crossAt(i).green[0], id), 25);
    await shot('10-signals');
    await tap('Circle');
    assert.equal(await control(), 'roundabout');
    await ev(() => app.view.settle()); await shot('11-roundabout');
    await tap('Undo'); assert.equal(await control(), 'signals');
    await tap('Undo'); await tap('Undo');
    assert.equal(await control(), 'giveway');
    assert.equal(await net(), saved);
    await tap('Close');
  });
  await step('tapping a vehicle shows its trip', async () => {
    const p = await ev(() => {
      const t = app.game.traffic, v = t.vehicles.find((q) => q.path[0].kind === 'lane' && q.route.length > 2 && q.s > 30 && q.path[0].length - q.s > 60), o = t.pose(v, {});
      app.view.rig.jump({ x: o.x, z: o.z, dist: 60, pitch: 1.4, yaw: 0 }); app.view.settle();
      return app.view.rig.project(t.pose(v, {}));
    });
    await page.touchscreen.tap(p.x, p.y);
    await page.getByText(/^From .* to /).waitFor();
    await tap('Follow'); await tap('Speed 1 times'); await page.waitForTimeout(300);
    assert.ok(await ev(() => app.following)); await shot('12-vehicle');
    await ev(() => app.watch(null));
  });
  await step('a roundabout from Intersections is placed, moved, turned, built and undone', async () => {
    await look(view);
    await tap('Roads'); await tap('Intersections');
    await page.getByRole('button', { name: /^Roundabout\. / }).tap();
    const at = () => ev(() => [app.piece.x, app.piece.z, app.piece.rot]);
    const a = await at();
    await drag({ x: 200, y: 380 }, { x: 150, y: 300 });
    assert.notDeepEqual(await at(), a);
    await tap('Turn right');
    // Clear land, so that the result does not depend on the town around it.
    await ev(() => { app.hand = { x: -2600, z: 1500, turn: 0.4 }; app.placePiece(); app.view.rig.jump({ x: -2600, z: 1540, dist: 420, yaw: 0, pitch: 1.1 }); app.view.settle(); });
    assert.equal(await ev(() => app.piece.why), null);
    await shot('14-piece');
    await page.getByRole('button', { name: /^Build, / }).tap();
    assert.ok(await ev(() => [...app.game.traffic.graph.crosses.values()].some((c) => c.control === 'roundabout')));
    await ev(() => app.view.settle()); await shot('15-piece-built');
    await tap('Undo'); assert.equal(await net(), saved);
    await tap('Line');
  });
  await step('a built road changes type, and back with undo', async () => {
    await tap('Explore');
    await ev(() => { const s = [...app.game.net.segs.values()].find((q) => q.type === 'lane'); const n = app.game.net.nodes.get(s.a); app.view.rig.jump({ x: n.x, z: n.z, dist: 200, yaw: 0, pitch: 1.1 }); app.view.settle(); app.select([s]); });
    await tap('Change to Street');
    assert.ok(await ev(() => app.selected[0].type === 'street'));
    await ev(() => app.view.settle()); await shot('16-edit');
    await tap('Undo'); assert.equal(await net(), saved);
    await tap('Close');
  });
  await step('a toll is added to a road, priced, and removed with undo', async () => {
    await tap('Explore');
    await ev(() => { const s = [...app.game.net.segs.values()].filter((q) => q.type.startsWith('avenue')).sort((a, b) => app.game.traffic.graph.links.get(`${b.id}+`).length - app.game.traffic.graph.links.get(`${a.id}+`).length)[0]; app.select([s]); });
    await tap('Booths'); await tap('Higher toll'); await page.waitForTimeout(900);
    const seen = await ev(() => { const s = app.selected[0], l = app.game.traffic.graph.links.get(`${s.id}+`).lanes[0], i = Math.round(l.n * s.toll.at) * 5, q = app.view.rig.project({ x: l.p[i], y: l.p[i + 1], z: l.p[i + 2] }); return [q.y, app.ui.clearHeight]; });
    assert.ok(seen[0] > 0 && seen[0] < seen[1], `gate at ${seen}`);
    assert.deepEqual(await ev(() => { const { fee, tag } = app.selected[0].toll; return [fee, tag]; }), [50, false]);
    await ev(() => { const s = app.selected[0], l = app.game.traffic.graph.links.get(`${s.id}+`), p = l.lanes[0].p, i = Math.round((l.gate - l.s0) / l.length * l.lanes[0].n) * 5; app.view.rig.jump({ x: p[i], z: p[i + 2], dist: 90, yaw: 0.6, pitch: 0.5 }); app.view.settle(); app.showGate(s.id); });
    await page.waitForTimeout(1500); await shot('16-toll');
    await tap('Tag gate'); await shot('16-toll-tag');
    for (let i = 0; i < 3; i++) await tap('Undo');
    assert.equal(await net(), saved); await tap('Close');
  });
  await step('lanes are added to a built avenue, and a road merges without a junction', async () => {
    await tap('Explore');
    await ev(() => { const s = [...app.game.net.segs.values()].filter((q) => q.type === 'avenue')[1]; const n = app.game.net.nodes.get(s.a); app.view.rig.jump({ x: n.x, z: n.z, dist: 200, yaw: 0, pitch: 1.1 }); app.view.settle(); app.select([s]); });
    await tap('6 lanes');
    assert.equal(await ev(() => app.selected[0].type), 'avenue6');
    await ev(() => app.view.settle()); await shot('17-lanes');
    await tap('Undo'); assert.equal(await net(), saved); await tap('Close');
    // A road on open land, then another drawn by touch onto its side.
    await ev(() => {
      const L = (a, b) => [a, { x: a.x + (b.x - a.x) / 3, z: a.z + (b.z - a.z) / 3 }, { x: b.x - (b.x - a.x) / 3, z: b.z - (b.z - a.z) / 3 }, b];
      app.game.build(app.game.plan({ type: 'street', bridge: 'auto', curves: [L({ x: -2750, z: 1500 }, { x: -2450, z: 1500 })], start: { h: 0 }, end: { h: 0 }, midH: null, cross: 'join' }));
      app.view.rig.jump({ x: -2600, z: 1500, dist: 260, yaw: 0, pitch: 1.3 }); app.view.settle();
    });
    await tap('Roads'); await tap('Line');
    const at = (x, z) => ev(([px, pz]) => { const q = app.view.rig.project({ x: px, y: app.game.terrain.heightAt(px, pz), z: pz }); return { x: q.x, y: q.y }; }, [x, z]);
    await drag(await at(-2630, 1420), await at(-2590, 1500));
    await tap('Merging lane'); await shot('18-merge');
    await page.getByRole('button', { name: /^Build / }).tap();
    assert.equal(await ev(() => [...app.game.net.nodes.values()].filter((n) => n.ctl?.kind === 'merge').length), 1);
    await ev(() => { app.setMode('look'); app.open([...app.game.net.nodes.values()].find((n) => n.ctl?.kind === 'merge').id); app.view.settle(); }); await shot('19-merged');
    await tap('Undo'); await tap('Undo'); assert.equal(await net(), saved);
    await ev(() => { app.open(null); app.draw.merge = false; });
  });
  await step('a road goes through a building, rests on its roof, or clears it, as chosen', async () => {
    const shaped = () => ev(() => JSON.stringify([[...app.game.shapes], [...app.game.gone]])), before = await shaped();
    const id = await ev(() => {
      const g = app.game, L = (a, b) => [a, { x: a.x + (b.x - a.x) / 3, z: a.z + (b.z - a.z) / 3 }, { x: b.x - (b.x - a.x) / 3, z: b.z - (b.z - a.z) / 3 }, b];
      const line = (b, r) => L({ x: b.x - Math.sin(b.rot) * r, z: b.z - Math.cos(b.rot) * r }, { x: b.x + Math.sin(b.rot) * r, z: b.z + Math.cos(b.rot) * r });
      const fits = (b, meet) => { const p = g.plan({ type: 'street', bridge: 'auto', curves: [line(b, 60)], start: { h: 0 }, end: { h: 0 }, midH: null, cross: meet === 'roof' ? 'over' : 'join', meet }); return p.ok && p.met.some((m) => m.building === b && m.how === meet); };
      const b = g.buildings.find((x) => x.kind === 'office' && fits(x, 'through') && fits(x, 'roof'));
      app.view.rig.jump({ x: b.x + Math.sin(b.rot) * 5, z: b.z + Math.cos(b.rot) * 5, dist: 270, yaw: b.rot, pitch: 1.2 }); app.view.settle();
      window.ends = [line(b, 60)[0], line(b, 60)[3]];
      return b.id;
    });
    await tap('Roads'); await tap('Line');
    await ev(() => { app.draw.setType('street'); app.draw.snapping = false; });
    const at = (i) => ev((k) => { const p = window.ends[k], q = app.view.rig.project({ ...p, y: app.game.terrain.heightAt(p.x, p.z) }); return { x: q.x, y: q.y }; }, i);
    const seen = [await at(1), await at(0)], dock = await ev(() => app.ui.clearHeight);
    for (const p of seen) assert.ok(p.x > 60 && p.x < 330 && p.y > 130 && p.y < dock - 20, `drawing on open map: ${JSON.stringify([seen, dock])}`);
    await drag(await at(1), await at(0));
    const how = () => ev((k) => app.draw.plan.met.find((m) => m.building.id === k)?.how, id);
    assert.equal(await how(), 'through'); await shot('20-through');
    await page.getByRole('button', { name: /^Build / }).tap();
    assert.ok(await ev((k) => app.game.shapes.get(k)?.open && !app.game.gone.has(k), id));
    await ev(() => { app.setMode('look'); app.view.settle(); }); await shot('21-through-built');
    await tap('Undo'); assert.equal(await net(), saved);
    await tap('Roads'); await drag(await at(1), await at(0));
    await tap('Clear'); assert.equal(await how(), 'clear');
    await tap('On roof'); assert.equal(await how(), 'roof'); await shot('22-roof');
    await page.getByRole('button', { name: /^Build / }).tap();
    assert.ok(await ev((k) => app.game.shapes.get(k)?.rest && !app.game.gone.has(k), id));
    await tap('Undo'); assert.equal(await net(), saved);
    assert.equal(await shaped(), before);
    await ev(() => { app.draw.snapping = true; app.setMode('look'); });
  });
  await step('a challenge city has a budget, and building is paid from it', async () => {
    await tap('Explore'); await tap('Menu'); await tap('Challenge'); await shot('18-mode'); await page.getByRole('dialog').getByRole('button', { name: 'Close' }).tap();
    assert.equal(await ev(() => app.game.money.on), true);
    await page.waitForTimeout(700); await shot('18-budget');
    const was = await ev(() => { const s = [...app.game.net.segs.values()].find((q) => q.type === 'street'); app.showBudget(false); app.select([s]); return app.game.balance; });
    await tap('Change to Avenue');
    assert.ok(await ev((w) => app.game.balance < w - 1e5, was), 'widening was free');
    await tap('Undo'); assert.equal(await net(), saved); await tap('Close');
    await ev(() => { app.setChallenge(false); });
  });
  await step('traffic view and level', async () => {
    await look({ ...view, dist: 1200 });
    await tap('Traffic view'); await tap('Rush');
    assert.equal(await ev(() => app.game.traffic.rate), 260);
    await page.waitForTimeout(300); await shot('13-traffic');
    await tap('Traffic view');
  });
  await step('zones are painted by touch, buildings rise, and one tells what it lacks', async () => {
    await tap('Explore');
    await look({ x: 740, z: 900, dist: 620, yaw: 0, pitch: 1.1 });
    await tap('Zones');
    await page.getByRole('button', { name: /^Shops\./ }).tap();
    await tap('Large');
    const on = (x, z) => ev(([x, z]) => app.view.rig.project({ x, y: Math.max(0, app.game.terrain.heightAt(x, z)), z }), [x, z]);
    const zones = () => ev(() => app.game.zones.blocks.size), before = await zones();
    await drag(await on(730, 760), await on(745, 900));
    assert.ok((await zones()) > before);
    await ev(() => app.view.settle()); await shot('20-zones');
    await tap('Undo'); assert.equal(await zones(), before);
    await tap('Redo'); assert.ok((await zones()) > before);
    await ev(() => { for (let i = 0; i < 900; i++) app.game.step(); });
    const b = await ev(() => { const b = app.game.buildings.filter((q) => q.id >= 1e5 && q.until === undefined && Math.hypot(q.x - 740, q.z - 840) < 200).sort((a, c) => c.h - a.h)[0]; return b && { id: b.id, x: b.x, y: b.y + b.h / 2, z: b.z }; });
    assert.ok(b, 'nothing was built');
    await tap('Explore');
    await look({ x: b.x, z: b.z + 15, dist: 170, yaw: 0.4, pitch: 0.9 }); await shot('21-grown');
    const q = await ev((b) => { const t = app.game.traffic; for (const v of [...t.vehicles]) { const p = t.pose(v, {}); if (Math.hypot(p.x - b.x, p.z - b.z) < 60) { t.unhook(v); t.forget(v); } } return app.view.rig.project(b); }, b);
    await page.touchscreen.tap(q.x, q.y);
    await page.getByText('How easy it is to drive to').waitFor();
    assert.equal(await ev(() => app.looked), b.id);
    await shot('22-building');
    await tap('Close');
  });
  await step('the town grows by itself, opens a lane, and undo leaves that lane alone', async () => {
    await tap('Explore'); await tap('Menu'); await tap('By itself'); await shot('19-growth-menu');
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).tap();
    const r = await ev(() => {
      const g = app.game, lanes = () => [...g.net.segs.values()].filter((s) => s.auto).length, gone = [...g.net.segs.values()].filter((s) => s.auto).slice(0, 25).map((s) => s.id);
      g.demolish(gone); g.growth.lanes.barred = [];
      const road = [...g.net.segs.values()].find((s) => !s.auto && s.type === 'street').id, was = g.buildings.length, n = lanes();
      g.demolish([road]);
      for (let i = 0; i < 5000 && lanes() <= n; i++) g.step();
      const opened = lanes(); g.undo();
      return { was, now: g.buildings.length, n, opened, kept: lanes(), back: g.net.segs.has(road) };
    });
    assert.ok(r.opened > r.n && r.back && r.kept > r.n && r.now >= r.was, JSON.stringify(r));
    await ev(() => app.setAuto(false));
  });
}
