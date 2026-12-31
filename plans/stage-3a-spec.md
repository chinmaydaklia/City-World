# Stage 3a: roads and buildings on the same land

Approved in conversation: start Stage 3 with roads through buildings and on their roofs (DESIGN.md, "Building through occupied land").

**Player sees:** a road drawn across buildings offers Clear, Through, Roof, Over and Under, with the best one suggested, the cost, and coloured frames round every building it affects. Only choices that work for at least one of them are shown. Buildings too small for the choice are cleared, and the panel says how many.

**Rules**
- A road remembers the buildings it shares land with (`Segment.keep`). Openings and flattened roofs are worked out from that, so undo, demolish and saving need nothing extra.
- Through: at ground or raised level. Needs both a quarter of the floor area and two storeys left over. One opening per building.
- Roof: flat-roofed kinds only (shop, flats, office, tower). The building carries the road, so no pillars there. A road may end on a roof and be carried on from there.
- Pillars never go through a standing building.
- Buildings are generated around the gap as separate parts, never cut as meshes.

**Approaches considered:** cutting finished meshes (ruled out by DESIGN.md); special gateway buildings only (would not keep the building the player already has); generating around the gap (chosen).
