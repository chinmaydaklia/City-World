# Stage 1 spec: Roads feel right

Status: approved by the owner on 2026-12-30. Parent design: ../DESIGN.md.

**Why:** prove that drawing curved, stacked roads with a finger feels good and looks premium, before traffic is added.

**Done when:** a curved flyover over a junction can be drawn on a phone in under a minute, three routes can be stacked at any height, and all of it survives a reload.

## Decided with the owner
- Test phone: mid-range Android. A public web link is acceptable (GitHub Pages).
- Reduced road set: lane, two-way street, one-way, four-lane avenue, highway, ramp.
- Bridges: beam, arch, cable-stayed. Tunnels with entrances.
- Buildings are scenery only. A road through one removes it; undo or demolishing the road restores it.
- Junction arms must be at least 25 degrees apart.
- Crossing height gap: under 1 m joins, 1 to 5.5 m is refused with a one-tap fix, 5.5 m or more passes over or under.
- Cost is information only. A frame-rate display is included.

## Approaches
- **TypeScript + Three.js + Vite (chosen):** buildable and testable entirely in code.
- Unity/Godot: manual editor work. Flat 2D: weak flyovers.

## Builder's calls
- A segment = plan-view cubic Bezier + sampled absolute height profile. Heights are unlimited numbers.
- Ground roads follow smoothed, grade-limited terrain; bridges and tunnels are derived from profile versus land.
- Hidden scenery, bridges, tunnels and junction shapes are all derived from the network, never stored, so undo is a snapshot swap.
- Records carry `mode` (road now; rail, metro and others later). A save holds a list of cities with their own origin and gateways.
- A small starter road network and town exist on first run so there is something to build over.
- `docs/` holds the web build so GitHub Pages can serve the branch directly; `release/city-world.html` is the single file.

## Not in Stage 1
Traffic, money, zoning, plots, over/through/under/clear for buildings, ready-made interchanges, custom roads, landmarks.
