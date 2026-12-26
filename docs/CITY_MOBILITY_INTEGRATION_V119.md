# v119 City Mobility Integration Spike

## Decision
Keep the existing renderer, city registry, character builder, mission engine and save model. Do not transplant the Luxembourg game or replace Three.js.

The external reference `donmutti/city` uses ES modules and Three.js 0.186. Its pedestrian renderer uses sixteen InstancedMesh body-part batches and depends on its own ragdoll, vehicle-contact, terrain and road-graph modules. Its traffic system depends on its own road graph, lane-path, junction-path, signals and vehicle fleet contracts. This project uses classic scripts and Three.js r128 with a fixed six-corridor city grid.

A direct copy would duplicate engines and create a Three.js API/version conflict. The reference package declares ISC in package.json, but this spike copies no source code or assets; only general design ideas (road-derived routes, crowd distribution and deterministic spawn slots) are independently implemented.

## Implemented
`city-mobility-v119.js` is a dependency-free UMD helper:
- derives pedestrian loops from the current `CITY_ROADS`;
- derives traffic loops from the lane pairs in the same road registry;
- distributes initial citizen/vehicle positions over route corners to avoid repeated spawn coordinates.

Character models, animation, traffic stepping, traffic lights, collisions, city scenes and mission logic remain owned by `three3d.js`. This is a route/spawn adapter, not a replacement crowd engine.

## Limitations
- Does not expand city geometry or add new road geometry.
- Does not add bus schedules, bus stops, boarding, train movement or new vehicle physics.
- Does not create building interiors.
- Does not prove browser runtime behavior; no browser automation or Samsung S23 Ultra test was run.
- Existing citizen count remains 22 (12 in safe3d mode); existing traffic count remains 8.
- Route loops are generated from the current six roads, so this is a first integration slice only.

## Acceptance checks
Node tests verify route generation, in-bounds coordinates, distinct initial route slots for 22 citizens and 8 vehicles, and movement through the existing pure step functions. A browser runtime test must still verify visible movement, no overlaps/teleports, traffic-light response, FPS and mobile touch behavior before merge.

## Source reference
- https://github.com/donmutti/city
- Reviewed: `src/game/pedestrians.js`, `src/game/traffic.js`, `src/world/model.js`, `src/main.js`, `INTERFACES.md`.
