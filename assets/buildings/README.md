# Building GLB pipeline — v117

The city keeps its existing procedural building geometry as the guaranteed fallback.

## Current verified state

- 24 existing city building IDs are represented in `buildings-v115.js`.
- 0 third-party building GLB files are downloaded, committed, license-verified, or enabled.
- No building appearance is changed by this loader-only integration.
- The local Three.js r128 GLTFLoader is loaded after `three.min.js` and before `three3d.js`.
- The Service Worker precaches the loader.
- The building manager continues to reject planned or unverified entries and preserves procedural fallback.

## Asset admission requirements

Before enabling any model, record the exact upstream source URL, asset identifier, source license text, attribution requirements, SHA-256, byte size, triangle counts for each LOD, dimensions, orientation, and entrance alignment. Keep the model local in this repository; do not fetch third-party assets at runtime.

## Compatibility and gameplay constraints

A GLB may replace only the visible facade/visual mesh. Preserve the existing building IDs, world coordinates, doors, collision geometry, minimap markers, navigation, mission references, and interior transitions. A model must pass the existing asset audit and mobile performance budget before it can be enabled.

## License records

- GLTFLoader: Three.js r128 example loader, MIT license; copyright notice retained in the source file.
- Building candidates: none admitted yet. Kenney City Kit Commercial is a research candidate only; no model from it is currently included or treated as verified.

No third-party building model has been downloaded or license-verified. This pipeline is not a claim that the game contains completed GLB building assets.
