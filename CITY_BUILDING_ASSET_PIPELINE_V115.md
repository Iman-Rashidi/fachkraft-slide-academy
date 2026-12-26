# City Building Asset Pipeline v115

## Purpose
Add a version-matched GLB loading foundation for the existing city registry. The current procedural building geometry, doors, collision rectangles, minimap, navigation and mission identifiers remain authoritative.

## Runtime compatibility
- The game uses the classic global Three.js build at r128.
- `GLTFLoader-r128.js` is vendored from the official Three.js r128 examples and is loaded lazily by `city-building-assets-v115.js`.
- Do not use a newer GLTFLoader with the r128 runtime.
- The loader accepts repository-local asset paths only. Remote URLs are rejected.

## Asset policy
No third-party building model is enabled in v115. This is intentional: the repository does not yet contain verified GLB building files, and a model must not be referenced before its exact filename, scale, orientation, license and mobile weight have been checked.

Candidate sources for the first asset review:
- Quaternius CC0 building packs: https://quaternius.com/
- Kenney CC0 City Kit: https://kenney.nl/assets/city-kit-commercial

Before committing a model:
1. Confirm the individual pack's license and attribution requirements.
2. Confirm that the downloaded archive actually contains GLB/glTF files.
3. Inspect the model in a viewer; verify front direction, origin, dimensions and materials.
4. Optimize for mobile; avoid uncompressed large textures and unnecessary mesh/material counts.
5. Add the exact file under `assets/buildings/<district>/`.
6. Add a registry entry with the verified local URL, scale, vertical offset and rotation.
7. Integrate the model through a per-building render group so the old procedural facade can be disabled without removing collision, doors or mission logic.
8. Test entry/exit, collision, minimap, mission targeting, offline loading and Samsung S23 Ultra performance.

## Important implementation boundary
The current v115 loader is an isolated asset-loading primitive. It does not replace procedural buildings by itself. Do not call it with an asset until the per-building render-group replacement path is implemented and the asset is committed. This prevents duplicate buildings and broken door/collision geometry.

## Fallback
If a GLB is missing, invalid, too large or fails to load, the existing procedural city remains the fallback. No mission, scene transition or collision state may depend on GLB loading.
