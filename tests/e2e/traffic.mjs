// Stage 2 checks: traffic, junction control and trips, by touch. Used by run.mjs.
import assert from 'node:assert/strict';

export async function trafficSteps({ page, ev, tap, look, step, shot, net, view, J, saved }) {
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
    const id = await ev((j) => [...app.game.net.nodes.values()].filter((n) => app.arms(n.id)?.arms.length === 4 && app.game.traffic.crossAt(n.id).control === 'giveway').sort((a, b) => Math.hypot(a.x - j.x, a.z - j.z) - Math.hypot(b.x - j.x, b.z - j.z))[0].id, J);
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
  await step('traffic view and level', async () => {
    await look({ ...view, dist: 1200 });
    await tap('Traffic view'); await tap('Rush');
    assert.equal(await ev(() => app.game.traffic.rate), 260);
    await page.waitForTimeout(300); await shot('13-traffic');
    await tap('Traffic view');
  });
}
