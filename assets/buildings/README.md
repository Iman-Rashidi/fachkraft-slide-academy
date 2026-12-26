# Building GLB assets (v115)

No third-party building model has been downloaded, copied into this
repository, or license-verified yet. The procedural city in
`three3d.js` remains the visible fallback for every building.

`buildings-v115.js` contains the registry, loader, distance-LOD
manager, license audit, and fallback logic. Registry entries start as
`status: "planned"`, `enabled: false`, and
`licenseStatus: "unverified"`; planned or unverified files are never
requested by the game.

## Intended layout

```text
assets/buildings/
  residential/
  commercial/
  office/
  industrial/
  public/
  parks/
  roads/
  transport/
  interiors/
```

For a building id such as `mall`, the planned files are:

```text
assets/buildings/commercial/mall.glb       # high LOD, <= 28 m
assets/buildings/commercial/mall-lod1.glb  # medium LOD, <= 55 m
assets/buildings/commercial/mall-lod2.glb  # low LOD, <= 95 m
```

Beyond the low-LOD distance the model is unloaded and disposed,
unless it is the active mission/enterable keep-alive building.

## Before enabling any model

Record and verify all of the following in the registry entry:

1. Exact source URL and source pack.
2. The actual license text for the exact downloaded files. A pack
   claim such as “CC0” is not enough by itself.
3. Attribution text when the license is CC-BY.
4. SHA-256 of the enabled model package/file set.
5. Byte size and triangle count for high/medium/low LOD.
6. Origin at the feet, `+Y` up, front facing `+Z`.
7. Entrance and interior scene for enterable buildings.
8. Mobile check on Samsung Galaxy S23 Ultra: frame rate, memory,
   entrance alignment, collider alignment, sign readability, and
   fallback after deleting/blocking the GLB.

Budgets enforced by `validateBuildingAsset()`:

| LOD | Distance | Max bytes | Max triangles |
| --- | ---: | ---: | ---: |
| High | 28 m | 4 MiB | 60,000 |
| Medium | 55 m | 1.5 MiB | 25,000 |
| Low | 95 m | 512 KiB | 8,000 |

Allowed licenses after verification: `project-original`, `CC0`,
`MIT`, `Apache-2.0`, and `CC-BY` with attribution. Copied franchise
assets are rejected; the art direction may be inspired by high-quality
stylized games, but assets must be original or properly licensed.

Candidate packs currently recorded only as unverified leads:
Low Poly City Kit, Kenney City Kit Commercial, Retro Town Buildings,
and FPS Buildings Environment Kit. Do not enable them until the exact
downloaded files and license text have been checked.


## v117 loader integration

The project now loads the local Three.js r128 GLTFLoader after the matching Three.js core and before `three3d.js`; the Service Worker precaches it. This enables the existing building manager to construct a loader when a building entry later passes the asset/license audit. It does not activate or add any model: all 24 third-party building entries remain planned/unverified and the procedural city remains the fallback. No third-party building model has been downloaded or license-verified in this change.
