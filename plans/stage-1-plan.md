# Stage 1 Implementation Plan

**Goal:** a playable road-drawing build for a mid-range Android phone.
**Architecture:** `src/sim` is pure logic (no DOM or Three.js); `src/render` derives meshes from it; `src/tools` edits a draft and commits it; `src/ui` is plain DOM.
**Tech:** TypeScript, Three.js, Vite, Vitest, Playwright. **Spec:** stage-1-spec.md

## Global constraints
- Metres; x east, z south, y up; city spans +/-3000. Seeded randomness only in sim.
- No run-time downloads. Touch targets at least 44 px. Respect safe areas and reduced motion.
- At least 30 undo steps. Saves are versioned with migrations.

## Review focus (each needs a test)
1. A road ending very near an existing junction joins it, with no sliver segment.
2. A road crossing several roads, or one road twice, splits everything correctly.
3. A draft that crosses itself at one level is refused; a spiral with clearance is allowed.
4. A corrupt or newer save is refused without destroying the current city.
5. Demolishing one arm of a junction leaves no orphan nodes and undo restores all.

## Tasks (tests first for 1 to 3 and 6)
- [ ] 1. `sim/curve.ts`: cubic evaluation, arc-length table, split, nearest point, radius, freehand fit.
- [ ] 2. `sim/terrain.ts`, `sim/profile.ts`: seeded land; height profile through pins; bridge/tunnel intervals.
- [ ] 3. `sim/network.ts`, `sim/plan.ts`, `sim/space.ts`, `sim/history.ts`: network, `planRoute`, `commit`, `demolish`, 3D reservation, undo.
- [ ] 4. `render/`: land with level of detail, water, sky, camera, roads, junctions, bridges, tunnels, scenery.
- [ ] 5. `tools/`, `ui/`: drawing, snapping, magnifier, height slider, select, demolish, menus.
- [ ] 6. `save/`: IndexedDB autosave, export, import, migrations.
- [ ] 7. Visual polish from screenshots; adaptive resolution.
- [ ] 8. Playwright phone-sized test of the three "done when" checks; web build, offline worker, single file.
