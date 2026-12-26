# CHARACTER VISUAL QUALITY STANDARD — V1 (v113)

Project objective: upgrade all game characters to a high-quality
Nintendo-inspired Stylized 3D visual direction — attractive, expressive,
clearly recognizable, professionally designed characters. Original art
direction inspired by the visual quality of Nintendo games (Animal
Crossing variety, Splatoon outfit style, Link's Awakening stylized 3D).
Do not copy Nintendo copyrighted characters or assets. The game remains
a professional security simulator; only the characters are stylized.

## Reference characters first (approve before mass-producing NPCs)
1. Male security officer — pompadour, jaw beard, blue uniform, full kit.
2. Female security officer — long hair to the waist, feminine uniform
   with skirt, gold hair clip, full kit.
3. Male citizen — casual outfit, backpack.
4. Female citizen — ponytail, skirt, bag.
Implemented in `characters-v113.js` (`PROFILES`), built on the existing
animator skeleton so walk/run/sit/equipment attach points keep working.

## Appearance rules
- Attractive, readable faces; big expressive eyes (white/iris/pupil/
  double highlight), brows, blush, smile mouth; female lashes.
- Clearly defined hairstyles: pompadour, long, ponytail, bun, curly,
  bob, buzz, bald, cap.
- Natural proportions with controlled stylization (bigger head, chunky
  shoes, mitten hands readable at gameplay distance).
- Distinct male/female silhouettes without relying on labels.
- No faceless, mannequin-like, cubic or primitive box people.

## Equipment must be physically visible and attached
Cap, radio + antenna + shoulder mic, bodycam, vest + reflective
stripes, badge, nameplate, epaulettes, German flag sleeve patch, duty
belt + buckle, flashlight, handcuffs, first-aid pouch, holster.
Wardrobe/inventory equipment (v112) attaches on top of the base kit.

## Variety
Citizens are deterministic variants (skin, hair colour/style, outfit
kind/colour, trousers, shoes, accessory glasses/scarf/bag/backpack/cap,
height, build, skirt, beard) seeded by citizen id — NPCs are not
duplicated copies. Police vary skin/gender/hair.

## Animation
Pure pose clips in `characters-v113.js`: idle, walk, run, talk, wave,
punch, kick, guard, handcuff, sit — plus expressions (neutral, happy,
serious, surprised, talking) and blinking. Wired in game: player punch
clip + blink, partner talk gesture + blink, citizens talk pose + blink,
existing walk/run/sit gait unchanged.

## Technical / honest limits
- Current models are procedural stylized geometry, not rigged GLB.
  Optional GLB drop-in (`assets/characters/*.glb`) still replaces them
  when a real model + GLTFLoader are present; failure keeps stylized.
- LOD: existing citizen LOD (animation/label/update rate by distance).
- Acceptance: face, hair, silhouette, clothing and equipment
  distinguishable at normal gameplay camera distance; male/female
  identifiable without labels; smooth on Samsung Galaxy S23 Ultra.
- Runtime visual validation (cloud + real phone) is mandatory before
  calling the visual upgrade complete; code parsing alone is not proof.

## Animation manager, registry, blending (v113)
- `ANIMATION_REGISTRY`: every clip declares fa/de name, duration, loop,
  category (locomotion/social/action), joints, source, license and
  retarget skeleton. `registerAnimation()` rejects clips without a
  duration or pose function.
- `createAnimationManager(character)`: `play(id,{fade,speed,base})`,
  `update(dt)` crossfades current/previous clip poses (`blendPoses`,
  weights sum to 1); one-shot clips (punch/kick/handcuff) return to the
  base clip automatically. Wired in game: player punch, partner talk.

## Facial retarget architecture (v113)
- `FACE_RIG.channels`: eyeOpenL/R, eyeLookX/Y, browRaise, browAnger,
  mouthSmile, mouthOpen, cheekBlush — with a morph-target name map for
  future GLB faces, so animation code never changes per model.
- Expressions, blink and speech visemes (`speechWeights`) all write
  channel weights; `retargetFace(character, weights)` maps them onto
  the built face parts (eyes/brows/mouth/blush).

## Asset license check (v113)
- Every character/animation asset declares `id`, `source`, `license`.
  Allowed: `project-original`, MIT, CC0, CC-BY (attribution required),
  Apache-2.0. Rejected: unknown/missing license, all-rights-reserved,
  and copied franchise assets (Nintendo/Mario/Zelda/Splatoon/Animal
  Crossing/Pokemon) — inspiration is allowed, copying is not.
- `validateAssetLicense()` / `auditAssetLicenses()` enforce this; GLB
  drop-ins in `assets/characters/` must pass before use. Built-in
  procedural characters/clips are project-original; Three.js is MIT.
