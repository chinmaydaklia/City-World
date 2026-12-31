# Stage 2: Traffic feels right

**Done when (from DESIGN.md):** a badly timed signal causes a queue, fixing it clears the queue, and a 30-minute run has no overlaps or permanent deadlock.

## In
- Seeded simulation at 10 steps a second, separate from drawing. Pause, 1x, 2x, 4x.
- Lane graph worked out from the road network: driving lanes, turning paths, and where those paths conflict. Traffic keeps left.
- Bikes, autos, cars, vans, buses, trucks, tractors. Car-following (IDM with a hard safety limit), lane changing on multi-lane roads.
- Junction rule: enter only with every conflicting path clear and room beyond.
- Control per junction, kept on the network node so undo and saving cover it: automatic, give way, signals (green time per phase, shared or separate phases), roundabout, banned turns.
- Routes by travel time, including current congestion. Re-routing only for a clear gain.
- Temporary fixed trip sources: scenery buildings beside a road, weighted by kind. Four traffic levels.
- Congestion view, tap a vehicle to see its trip, tap a junction to control it.
- A vehicle stuck for long is removed, counted and shown.

## Not in
Parking, bus stops and player bus routes, zones, growth, money (Stage 3). Elevated roundabouts and two-lane rings. Trips that leave the city (Stage 7).

## Code
`src/sim/junction.ts` junction shape and control. `src/sim/lanes.ts` lane graph. `src/sim/demand.ts` trip sources. `src/sim/traffic.ts` vehicles. `src/render/vehicles.ts`, `signals.ts`, `flow.ts` drawing.
