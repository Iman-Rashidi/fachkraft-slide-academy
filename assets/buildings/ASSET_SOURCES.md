# Building asset source review — v115

## Selected source family
**Kenney City Kit (Commercial)**, 41 models, distributed under CC0 1.0. The pack contains modular commercial buildings and skyscrapers. The creator's pack page is https://kenney.nl/assets/city-kit-commercial. A current pack index and license review is available at https://screenrove.com/assets/packs/kenney-city-kit-commercial.

## First candidate reviewed: Building D
- GLB format, 106 KB
- 1,100 triangles, 1,806 vertices, one material
- CC0 source pack
- Preview: https://screenrove.com/assets/building-d-city-kit-commercial-kenney
- This is a compact low-poly block, **not an approved mall model**. It is only a possible visual-pipeline test asset.

## Larger candidates
- Building J: 451 KB, approximately 5,246 triangles. https://screenrove.com/assets/building-j-city-kit-commercial-kenney
- Building M: 312 KB, approximately 3,740 triangles. https://screenrove.com/assets/building-m-city-kit-commercial-kenney

Their appearance and suitability for specific districts still require visual inspection.

## Important limitation
The actual GLB binaries have not yet been committed to this repository. The catalog therefore records candidates as `candidate-not-downloaded`; it does not activate a nonexistent model path. The current procedural city remains the only runtime building renderer.

## Required next steps
1. Obtain the original Kenney pack from its source page.
2. Select suitable commercial and residential models; do not assume one model is a mall.
3. Put verified GLB files under `assets/buildings/<district>/`.
4. Record original filename, SHA-256, license and model dimensions.
5. Wire one test building through the new loader using a render-group that can hide the procedural facade while leaving collision and door logic intact.
6. Test offline cache, entry/exit, mission interactions and performance on Samsung S23 Ultra.
