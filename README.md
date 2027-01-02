# City World

A transport game: draw roads, bridges and tunnels across a living city. See [DESIGN.md](DESIGN.md) for the whole idea and [LANDMARKS.md](LANDMARKS.md) for the landmarks to come.

**Now:** Stage 2, "Traffic feels right". Vehicles choose routes, queue and obey junctions. Tap a junction to give it signals or a roundabout, tap a vehicle to see its trip. Roads has Intersections to place whole, from a T-junction to a cloverleaf. Tap a built road in Explore to change its type, number of lanes, direction, curve or height. A road can also join another as a merging lane, with no junction.

**Stage 3 so far:** roads can go through buildings or over their roofs, and zones grow. Choose Zones, pick a kind and paint beside a road: buildings rise by themselves, and better connected land gets bigger ones. Tap a building to see what it lacks. Tap a road to put a toll on it: drivers weigh the charge against the time it saves. In Menu, Challenge gives the city a budget and goals; Sandbox stays free. The town also grows by itself, slowly, and opens small back lanes to buildings with no road; Menu can limit growth to painted zones. Buildings take the shape of odd plots. Parking and buses come later.

## Play
- **Web app:** `docs/` is the ready-built site. In GitHub: Settings, Pages, Deploy from a branch, then choose the branch and `/docs`. Open the link in Chrome on Android and choose "Add to Home screen"; it then works offline.
- **Single file:** `release/city-world.html` needs no internet. Some phones do not keep saves for a file opened this way, so use Menu, "Save a copy to a file".

## Work on it
```
npm install
npm run dev        # live version
npm test           # road, height, saving and undo logic
npm run build      # rebuilds docs/ and release/
npm run e2e        # plays the built game by touch on a phone-sized screen (needs Playwright)
```

| Folder | Holds |
|---|---|
| `src/sim` | Curves, land, road network, planning, 3D space, undo. No graphics code |
| `src/render` | Land, water, sky, roads, buildings, trees, camera |
| `src/tools`, `src/ui` | Drawing, touch gestures, panels |
| `src/save` | Save format, checks, autosave |
| `plans` | Stage specs and plans |
