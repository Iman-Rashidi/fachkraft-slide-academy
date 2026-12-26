# Goldstadt Air Mobility & Flight Academy v135

This PR adds an isolated, testable flight-simulation domain module.

## Included
- Police, medical, rescue helicopters and police drone profiles.
- Role/license-gated aircraft access and boarding/disembarking state.
- Fachkraft flight academy lesson progression and in-game license eligibility.
- Takeoff, landing, touch-control inputs, bounded flight physics and altitude limits.
- Air-traffic registry and proximity/separation alerts.
- Dispatch records for patrol, rescue and medical missions.
- Chase, cockpit and top-down camera pose helpers.
- Procedural low-poly helicopter/drone mesh builders using the project's existing Three.js API.

## Existing city integration facts
The current city already has an airport interaction at approximately x=86, z=22 and a hospital interaction near x=52, z=-19.6. This module reuses those coordinates as initial landing-pad anchors; it does not claim that a finished airport runway, hangar, helicopter fleet or flight HUD already exists.

## Deliberate integration boundary
This is the flight-domain foundation, not a completed playable aerial mode. It is not yet loaded by index.html/service worker and is not wired into the main game loop, Three.js scene, player interaction system, HUD, touch buttons, existing mission dispatcher, or 2D map. Those require a separate integration change after this module is reviewed. No external 3D assets are downloaded.

## Validation
Run `node tests/air-mobility-v135.test.js`. Browser rendering, mission dispatch integration, full-city aerial visibility and Samsung S23 Ultra performance remain unverified.

No changes to main, Production, database, or existing PRs.
