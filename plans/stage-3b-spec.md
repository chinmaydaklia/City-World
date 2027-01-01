# Stage 3b: zones and growth

Approved in conversation: "yes, start zones and growth" (DESIGN.md, "Zones and growth").

**Done when:** painted land beside a road fills with buildings that rise as they are built; a well-connected village grows and a badly connected one does not; towers appear only where access is excellent; a road drawn over zoned land simply takes it.

**In**
- Zones: Homes, Shops and offices, Skyscrapers, Industry, Farmland, Village. Painted with a brush in three sizes, or erased. Each stroke is one undo step.
- Zones are 8 m cells shown with smooth edges. Land within reach of a road is solid; the rest is striped, because nothing can be built there. Buildings line up along the road and face it, so a zone follows the curve of its road.
- Access is worked out from real driving times in present traffic to people, work and shops. Congestion slows growth by itself; nothing is scripted.
- Each zone climbs: house, flats, tower; shop, office, tower; workshop, factory; barns among fields. A better building may replace smaller ones in the same zone, including those the city started with. Buildings that share land with a road are never replaced.
- The three starting villages are zoned Village.
- More buildings make more trips, mostly between homes and other places. Workshops send trucks, farms send tractors.
- Tapping a building shows what it is, how good its access is, and what it lacks.
- Saves hold zones and grown buildings (version 3). Older saves open with the starting villages zoned.

**Not in yet:** decline, parking, money, moving or locking a building, schools and other services, monuments and tourist places.

**Code:** `sim/zones.ts` painted cells; `sim/access.ts` driving times; `sim/growth.ts` what is built where. `Game` holds `{net, zones}` in its undo history. Grown buildings are not in the history: time does not run backwards on undo, but a road that returns takes its land back. `render/sites.ts` draws buildings going up.
