# Transport Network Game: Design

Status: draft for approval. Lines marked **(proposed)** are design calls the owner has not confirmed yet.

## 1. Intent

A premium-looking transport management game, inspired by city builders such as TheoTown, but with transport as the main subject. The player draws smooth, freely curved networks across a living world of countries, states, cities, towns and villages, and watches people and goods use them.

### Owner's requirements

- The focus is transport and traffic management, not city layout.
- Roads can be straight or curved, as the player chooses. Never grid-locked or pixelated.
- Routes can be built across land already allotted to hotels or other buildings, and trains can pass through buildings, as in some Chinese cities.
- All transport systems: roads, railway, subway/metro, water transport, airports.
- Places: residential, commercial, industrial, farmland, skyscrapers, monuments, tourist places, beaches, parking, gardens, stadium, cities and villages.
- A complete town with the variety of TheoTown, but with transportation as the purpose of the game.
- Place, assign plots for, and relocate any building. If the player wants a hospital somewhere, it goes there.
- 200 renowned landmarks from around the world that can be built (see LANDMARKS.md).
- Every kind of road, tunnel, bridge and flyover, with no height limit.
- A whole imaginary world, not Earth, divided into countries, states, cities and towns, all connectable, visible by zooming out.
- Premium look, a little realistic.
- Built with Claude Code.

### Proposed goals

- Congestion comes from the player's network. It is never scripted.
- Modes compete: a good metro line visibly takes cars off a parallel road.
- Comfortable to play on a phone with one or two fingers.
- Fully offline, with saves stored on the device.

### Not in scope (proposed)

- Power, water supply, sewage, detailed taxes, crime, fire service.
- Multiplayer, accounts, servers, ads or purchases.
- Copying TheoTown's art, names or assets. All art is original.

### What would make it a failure

- Drawing a road on a phone feels fiddly.
- Vehicles overlap, jitter, vanish or deadlock forever.
- It looks like a tech demo.

## 2. Approaches considered

| Approach | Gain | Cost |
|---|---|---|
| Smooth 2D from above | Simplest, most vehicles | Skyscrapers, monuments and flyovers look flat |
| **Semi-realistic 3D, tilted camera (proposed)** | Height, shadows and water give the premium look | Needs strict performance limits on phones |
| Unity or Godot | Strong tools, app-store route | Large files, manual editor work, harder to build through Claude Code alone |

Delivery is **in stages (proposed)**, each one playable. The alternative, all systems at once with shallow behaviour, makes traffic faults harder to find.

## 3. Look and feel

- Semi-realistic 3D: true proportions, natural colours and believable materials (glass that reflects the sky, concrete, brick, worn asphalt, rippling water), with balconies, roof tanks, signboards and railings visible up close. Not photo-realistic, which a phone cannot run at this scale. No pixel art and no toy-like shapes.
- Weather haze, soft shadows and warm evening light carry most of the realism, because they cost little.
- Natural palette: varied building colours, muted greens, deep teal water, charcoal roads with crisp markings. One accent colour for selection and tools.
- Tilted camera with pinch zoom, two-finger rotate and pan. A button switches to straight-down view for precise drawing.
- Day and night cycle, with lit windows, street lights and headlights at night.
- Detail changes with distance: individual vehicles up close, coloured flow lines when far out.
- Interface: slim bottom toolbar, one panel open at a time, touch targets at least 44 px, readable in sunlight. Respect safe areas and reduced-motion settings.
- Movement is smooth: trains lean into curves, buildings rise as they are constructed, boats leave wakes.

## 4. World

### World structure

The world is imaginary, not Earth: its own continents, countries, states, cities and names. No real countries, borders or maps. The player can rename any place. Real landmarks can still be built in any of its cities.

| Level | Proposed amount | What the player sees and does |
|---|---|---|
| World | 1 globe, about 8 countries on 3 continents, plus islands | Flights, shipping lanes, international rail, trade between countries |
| Country | 3 to 5 states each, about 30 in all | National highways, trunk railways, high-speed rail, borders |
| State | 2 to 4 cities, plus towns and villages | State highways, regional trains, rivers, farmland |
| City or town | Detailed map: city about 6 x 6 km, town 3 x 3 km, village 1 x 1 km | Full building, drawing and live traffic |

- **Continuous zoom:** pinching out moves from street to city, state, country and the whole globe with no loading screen. Borders, names and main routes fade in at the right level.
- **Everything can be connected:** any two places can be linked by road, rail, air or, where there is water, by sea. Long routes are drawn on the state, country or world map with the same drawing tool, then join the city networks at gateway points on their edges.
- Distances between cities are shortened on the map so journeys take minutes of play, not hours.
- Border crossings, customs queues and ports of entry affect international journeys. **(proposed)**
- The first city is one coastal city with a river, gentle hills, three nearby villages and farmland. The player begins there and opens the rest of the world by connecting to it. Sandbox mode opens everything at once.
- **World editor (sandbox):** found a new city, town or village on open land, move borders, and rename places. **(proposed)**

### How a whole world runs on a phone

- Only the city on screen simulates individual vehicles.
- Every other place runs as totals: population, trips, goods, income and congestion, updated every few seconds. Totals carry over exactly when a city is opened or closed.
- Long-distance trains, ships and planes are individual vehicles at every zoom level, because there are few of them.
- Each city is stored separately and loaded when needed. Land away from cities is generated from the world seed, so only changes are saved.
- Use a local origin for each city. World-sized coordinates lose precision and make vehicles shake.

### Places and the travel they create

| Place | Grows into | Travel it creates |
|---|---|---|
| Residential | Houses, flats, residential towers | Morning trips out, evening trips home |
| Commercial | Shops, markets, offices | Workers, shoppers, delivery vans |
| Skyscraper district | Commercial or residential land at top density | Heavy peak demand; needs mass transit to grow |
| Industrial | Workshops, factories, warehouses | Workers, plus goods by truck, train and ship |
| Farmland | Fields, dairies, grain stores | Slow tractors, seasonal harvest goods to markets and factories |
| Village | Clustered homes, a small market, a school | Few but long trips; grows to a town when well connected |
| City | Mixed dense districts | Most trips begin or end here |
| Monument | Placed individually: temple, fort, stupa, clock tower, gateway | Tourists, with weekend and festival peaks |
| Tourist place | Hotels, park, viewpoint, fairground | Weekend and holiday trips |
| Beach | Sand along the coast, stalls, promenade | Strong weekend peaks; suits ferry and rail |

### Plots, placement and relocation

- **Place directly:** choose any building, drag it onto the map, rotate it, and confirm. A preview shows its footprint, road access and cost.
- **Assign a plot:** draw a plot of any shape, including curved edges, and reserve it for a chosen building, such as "Hospital" or "Any hotel". Nothing else will build there. It can be built now or later.
- **Relocate:** hold any building, then Move. It keeps its name, level, residents or patients, and history. Routes are recalculated. The empty plot stays reserved until the player releases it.
- Several buildings can be selected and moved together. Zone-grown buildings can also be moved, or locked so growth never replaces them.
- If the place is occupied, the game offers to swap, clear or choose another spot.
- Relocation has a cost in Challenge mode and is free in Sandbox. Undo restores everything.
- A building may be placed without road access, but it shows a warning and receives no visitors until connected.

### World landmarks

- LANDMARKS.md lists 200 landmarks, with their type. Any of them can be built in any city.
- Placement, plots and relocation work as for other buildings.
- Each brings tourists in proportion to its fame and how easily it can be reached. Its type adds behaviour: stadiums hold matches, stations join the rail network, and suitable bridges carry traffic.
- Browse by region or type, with search. In Challenge mode they unlock through goals; in Sandbox all are open.

### Town buildings

The player places these individually. Each one exists because it changes how people travel. The owner asked for parking, gardens and a stadium; the rest are **(proposed)** to complete the town.

| Building | Effect on transport |
|---|---|
| Roadside parking | Cheap, but narrows the road and slows traffic as cars pull in and out |
| Parking lot, multi-storey, underground parking | Takes cars off the road; entrances can queue back onto it |
| Park-and-ride | Parking beside a station; drivers continue by train or metro |
| Garden, park, lake, playground | Evening and weekend walkers; raises nearby home values |
| Stadium | Huge crowd before and after each match; the toughest test of a network |
| School, college | Sharp morning and afternoon peaks, school buses |
| Hospital | Steady visits all day; ambulances need clear routes |
| Police and fire station | Emergency vehicles that other traffic gives way to |
| Mall, cinema, market | Evening and weekend peaks, heavy parking demand |
| Temple, mosque, church, gurdwara and other places of worship | Weekly and festival crowds |
| Fairground, exhibition centre | Occasional large events |
| Bus terminal, taxi and auto stand, fuel and charging station, depot | Support the transport systems directly |

- **Parking rule:** a car trip needs a parking space near its destination. If none is free, the car circles, adding traffic, and then parks further away or the person switches mode next time. Homes and offices include a little parking of their own.
- **Events:** match days and festivals appear on a calendar in advance, so the player can add trains, buses or parking.
- Services are not managed for coverage or budgets. They matter only through the travel they create.

- The player paints zones with a brush. Zones follow the curve of nearby roads and need access to a road.
- Buildings turn to face the road. New buildings keep clear of existing routes unless the player places one over a route (see Building through occupied land).
- Growth depends on access: how quickly residents reach jobs, shops and leisure, and how reliably goods arrive.
- Skyscrapers appear only where access is excellent, so they are a reward for good transport.

## 5. Drawing tool (shared by all networks)

- Drag for a straight segment. Pull its middle handle to curve it. Drag its ends to move it.
- A freehand mode turns a finger stroke into a smooth curve.
- Snaps to existing ends, segments and tangents, with a visible guide. Snapping can be turned off.
- A magnifier shows the point under the finger.
- Shows length, cost and tightest curve while drawing. Curves too tight for that type turn red and explain why.
- **No height limit.** The player raises or lowers any point of a route to any height or depth with a vertical slider, or types the exact value. Quick buttons give ground, flyover, high flyover, tunnel and deep tunnel. There is no fixed number of levels, so many routes can stack over one another.
- Buildings have no height limit either. Taller structures cost more, and pillars, pylons and foundations grow to suit.
- Ramps are created automatically. A slope too steep for ordinary vehicles shows a warning and a suggested fix, such as a longer ramp or a spiral, but the player may still build it in Sandbox.
- Crossing at the same level creates a junction (road with road) or a level crossing (road with rail). Crossing at different levels creates a bridge or tunnel.
- Undo and redo at least 30 steps. Demolish shows the refund first.

### Building through occupied land

Zoned or built-up land never blocks a route. When a route meets a building, the game previews the result and the player chooses:

| Choice | What happens | Cost (proposed) |
|---|---|---|
| **Over** | The route is raised above the building, with a longer ramp suggested if the slope is too steep | Higher construction cost |
| **Through** | The building stays and gets a framed opening that the road, train or metro passes through | Highest cost; the building loses some floor space |
| **Under** | A tunnel runs below it | Tunnel cost |
| **Clear** | The building is demolished and its owner compensated | Building value plus compensation |

- The game suggests the best choice; one tap changes it. Costs, and any buildings to be lost, are shown before confirming. Sandbox mode is free.
- Through works for roads, railway and metro, at ground or elevated level. Buildings too small for the opening offer the other three choices.
- A station can sit inside a building. Residents and hotel guests there get direct access, which raises its value.
- Noise lowers the value of homes with a route through them; metro is quieter than railway. **(proposed)**
- Monuments and landmarks can only be passed over or under, never cut through or cleared. The player can relocate them instead. **(proposed)**
- Removing a route closes the opening and restores the building.
- Empty zoned land is simply taken by the route, and the rest of the zone reshapes around it.
- Undo restores both the route and every affected building.

Technical note: generate buildings with an opening from code, as separate parts around the gap. Do not cut meshes at run time. Reserve space in 3D (area plus height range), not only on the ground, so routes and buildings can share the same land.

## 6. Transport systems

### Roads
- Types: footpath, cycle track, village mud road, lane, two-way street, one-way road, four-lane and six-lane avenue, boulevard with trees, ring road, highway, expressway, ghat road, coastal road, service road and ramp. A custom road lets the player set lanes, width, direction, median, footpaths, bus lane and speed limit.
- Bridges: beam, arch, truss, suspension, cable-stayed, movable (opens for ships), double-deck road and rail, and footbridge. The game suggests a type for the span; the player can choose any.
- Tunnels: cut-and-cover, bored, mountain and undersea, with a choice of entrance style.
- Flyovers and interchanges: single flyover, stacked flyovers, loop ramp, cloverleaf, trumpet, spiral ramp and elevated roundabout. Ready-made interchanges can be placed whole and then reshaped by hand.
- Vehicles: bikes, autos, cars, vans, buses, trucks, tractors. Traffic drives on the left.
- Junctions: give way, priority road, roundabout, traffic signals. The player can edit phases, green times and permitted turns.
- Bus stops and player-drawn bus routes.
- Parking as described in Town buildings, with entrances the player can position.

### Railway
- Single and double track, points, signals, stations, goods yards.
- Passenger and goods trains on player-defined lines, with train count and length.
- Trains never share an occupied block. Level crossings stop road traffic.

### Metro/subway
- One system that runs underground, at ground level or elevated.
- Lines with colours, frequency and train length. Interchange stations.
- Underground view fades the surface.

### Water
- Ferry routes between jetties, passenger and vehicle ferries.
- Cargo port linked to industry, road and rail.
- Boats stay on navigable water. Bridges need enough clearance for ships.

### Airport
- The player places a runway, terminal and car park, then connects them. The runway needs clear approaches.
- Flights link to other cities and countries and bring passengers and tourists in waves.
- Capacity depends on runway and gates. Poor ground links cause delays.

## 7. Simulation rules

- Distances in metres, speeds in km/h on screen.
- Fixed simulation step of 10 per second, separate from drawing. Drawing interpolates between steps. Pause, 1x, 2x and 4x speeds.
- A seeded random generator, so the same save and inputs give the same result. This makes faults reproducible.
- Networks are graphs. Curves are cubic Béziers with arc-length tables, so vehicles move at true speed along them.
- Road following uses the Intelligent Driver Model. Lane changing uses a simple gap-and-benefit rule.
- Junctions reserve conflict points, and vehicles do not enter a junction they cannot clear.
- Trips choose a route over one combined graph covering walking and every mode. Cost = travel time + waiting + transfers + fare. Current congestion affects road time.
- Vehicles may re-route at junctions, but only when the gain is meaningful, so they do not flip back and forth.
- A vehicle stuck for a long time is removed, counted as a failed trip, and shown to the player. It is never hidden silently.
- When zoomed out or under heavy load, distant traffic may be simulated as flow rather than single vehicles, keeping totals consistent.

## 8. Play

- **Challenge mode:** a budget, income from completed trips and fares, running costs, and goals such as "connect three villages" or "cut average commute to 15 minutes".
- **Sandbox mode:** unlimited money, everything unlocked.
- Overlays: congestion, parking use, average speed, mode share, passenger waiting, access.
- Tap any vehicle, stop or building to see where it is going or what it lacks.
- A short tutorial done by playing, not by reading.

## 9. Technical choices (proposed)

- TypeScript, Three.js, Vite. No backend.
- Two outputs from one codebase: a single self-contained HTML file, and an installable web app that works offline.
- No fonts, models or scripts loaded from the internet at run time. Models are generated in code.
- Simulation code has no Three.js or DOM imports, so it can be tested alone and run in a Web Worker.
- Autosave to IndexedDB, plus export and import of a save file, because phone browsers may clear stored data. Saves carry a version number and migrations.
- Vitest for the simulation, Playwright for drawing and saving.

### Suggested folders

```
src/world/    globe, countries, states, city loading, totals for inactive places
src/landmarks/ one generator per landmark
src/sim/      networks, traffic, trips, growth, economy (pure logic)
src/render/   scene, roads, buildings, vehicles, water, lighting
src/tools/    drawing, zoning, demolish, undo
src/ui/       toolbar, panels, overlays, tutorial
src/save/     autosave, export, import, migrations
tests/
```

### Performance targets

- Mid-range Android phone: at least 30 frames per second with 1,000 active vehicles and 2,000 buildings.
- Laptop: 60 frames per second with 3,000 active vehicles.
- Moving from street to globe: no pause longer than half a second on the phone.
- Load landmark models only when needed.
- Use instanced meshes, chunked roads and level of detail. Provide Low, Medium and High quality settings.

## 10. Stages

Each stage ends with a playable build. Do not begin the next until the owner has tried it.

1. **Roads feel right.** First city's land, camera, lighting, premium look, drawing tool with curves, junctions, bridges and tunnels, undo, save.
   *Done when:* a curved flyover over a junction can be drawn on a phone in under a minute, three routes can be stacked at any height, and all of it survives a reload.
2. **Traffic feels right.** Vehicles, routing, signals, roundabouts, congestion overlay, temporary fixed trip sources.
   *Done when:* a badly timed signal causes a queue, fixing it clears the queue, and a 30-minute run has no overlaps or permanent deadlock.
3. **Living region.** All zones, villages, city, farmland, skyscrapers, growth, parking, gardens, schools, hospital and other everyday buildings, plots, placement and relocation, buses, money, both modes.
   *Done when:* a well-connected village grows and a badly connected one does not, removing a market's parking visibly makes cars circle, and a road can be taken over, through, under or in place of a hotel. A hospital can be placed on a chosen plot, then moved, and ambulances use the new location.
4. **Railway and metro.** Lines, stations, goods, level crossings, mode choice.
   *Done when:* a metro line measurably reduces traffic on a parallel road, and a train passes cleanly through a tower with a station inside it.
5. **Water, beaches and tourism.** Ferries, port, beach, tourist places, the 20 starred landmarks, stadium, fairground, event calendar, weekend and festival peaks.
   *Done when:* ferries carry a share of beach and cross-river trips, and a stadium crowd clears faster when a metro station is added.
6. **Airport.** Airport, flights, passenger waves, sound, tutorial.
   *Done when:* arrivals create visible waves on the connected networks.
7. **State.** Several cities, towns and villages in one state, zoom from city to state, highways and railways between them, totals for places not on screen.
   *Done when:* a new highway between two cities changes traffic inside both, and closing and reopening a city keeps its totals.
8. **World.** All countries and states, globe view, international flights, shipping and rail, borders, world editor.
   *Done when:* the player can pinch out from a street to the whole globe and follow one flight between two countries.
9. **All 200 landmarks, goals and balancing.** The remaining 180 in batches of about 20.
   *Done when:* the owner has checked every batch on a phone.

Stages 1 to 3 must already allow for multiple modes, unlimited heights, 3D space reservation, gateway points, and several separately stored cities with local origins in their data model, so later stages add to it without a rewrite.

## 11. Later ideas

- Monsoon effects, custom vehicle liveries.

## 12. First message to give Claude Code

> Read DESIGN.md and LANDMARKS.md fully. Build Stage 1 only. First write a short plan and show me, then wait for my approval. Keep simulation code separate from rendering, write tests for the network and curve logic, and build the single offline HTML file at the end so I can try it on my phone. Tell me anything in the design you think is wrong or risky before you start.
