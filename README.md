# City World

A transport game: draw roads, bridges and tunnels across a living city. See [DESIGN.md](DESIGN.md) for the whole idea and [LANDMARKS.md](LANDMARKS.md) for the landmarks to come.

**Now:** Stage 1, "Roads feel right". Traffic arrives in Stage 2.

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
