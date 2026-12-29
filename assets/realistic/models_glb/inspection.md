# GLB inspection

`Soldier.glb` is the only realistic-proportion character in the requested batch. Its modern tactical armor makes it unsuitable for a medieval scene. Both knights and the tree have stylized, low-poly geometry.

## Geometry, textures and rigging

Inline Python measured indexed geometry in the default scene and initial skin pose, applying node transforms and inverse bind matrices. Dimensions are in Y-up scene units. Three.js Meshopt supplied decompressed buffer views for the two Realm models. All five files have zero external texture references and zero missing external textures. Python verified the embedded images.

| File | Bytes | Triangles | Min Y … max Y | Height | X × Z span | Texture images | Joints per skin | Animation clips |
| --- | ---: | ---: | --- | ---: | --- | --- | --- | --- |
| [knight.glb](knight.glb) | 232,528 | 1,574 | 0.021 … 1.874 | 1.853 | 0.955 × 1.145 | 1 embedded JPEG, 1024 × 1024 | — | — |
| [Soldier.glb](Soldier.glb) | 2,160,468 | 11,376 | −0.0004 … 1.832 | 1.832 | 1.848 × 0.444 | 2 embedded JPEGs, 1024 × 1024 each | 49, 2 | `Idle`, `Run`, `TPose`, `Walk` |
| [knight-male.glb](knight-male.glb) | 314,516 | 2,992 | 0.000 … 2.010 | 2.010 | 1.814 × 0.756 | 0, material colors | 32 | Shared Realm clips below |
| [soldier-male.glb](soldier-male.glb) | 315,516 | 2,994 | 0.000 … 1.839 | 1.839 | 1.814 × 0.643 | 0, material colors | 32 | Shared Realm clips below |
| [tree_real.glb](tree_real.glb) | 24,796 | 214 | −0.100 … 5.294 | 5.393 | 4.053 × 3.255 | 1 embedded PNG, 16 × 16 | — | — |

Each Realm file contains these 11 clips with the literal prefix `CharacterArmature|CharacterArmature|`. `RecieveHit` preserves the source spelling.

`Defeat`, `Idle`, `PickUp`, `Punch`, `RecieveHit`, `Shoot_OneHanded`, `SitDown`, `StandUp`, `Victory`, `Walk`, `Walk_Carry`

## Meshes, materials and visual findings

| File | Mesh names | Material names | Visual finding |
| --- | --- | --- | --- |
| `knight.glb` | `Soldier_80_Legno02_Mat_0`, `Soldier_80_Ferro03_Mat_0`, `Soldier_80_PG_Mat07_0`, `Soldier_80_Gold_01_Mat_0`, `Soldier_80_PG_Mat02_0`, `Soldier_80_PG_Mat01_0`, `Soldier_80_PG_Mat04_0`, `Soldier_80_lambert1_0`, `Soldier_80_Stendardi_Mat3_0`, `Soldier_80_Ferro01_Mat_0` | `Legno02_Mat`, `Ferro03_Mat`, `PG_Mat07`, `Gold_01_Mat`, `PG_Mat02`, `PG_Mat01`, `PG_Mat04`, `lambert1`, `Stendardi_Mat3`, `Ferro01_Mat` | Static chibi armored soldier with an oversized helmet and shield. |
| `Soldier.glb` | `vanguard_Mesh`, `vanguard_visor` | `Vanguard_VisorMat`, `VanguardBodyMat` | Realistic adult proportions in modern tactical armor. |
| `knight-male.glb` | `Cube.000` | `Skin`, `Armor`, `Armor_Dark`, `Detail`, `Red` | Chibi knight with a large head and short legs. |
| `soldier-male.glb` | `Cube.004` | `Skin`, `Main`, `Black`, `DarkGreen`, `Face`, `Helmet` | Chibi modern soldier with a large helmet and short legs. |
| `tree_real.glb` | Unnamed, node `Icosphere_Material.001_0` | Unnamed | Low-poly tree with a faceted canopy. |

The Realm files require `EXT_meshopt_compression` and `KHR_mesh_quantization`. Three.js loaded both and produced scene bounds consistent with Python, but the live skin previews appeared blank in the inspection renderer. The visual assessment used their CPU-skinned geometry rendered as static meshes. Animation playback is unverified.

## Sources and catalog

- The removed `knight_sculpted.glb` was byte-identical to `knight.glb`. Its embedded credits identify BlackSpire’s *Army_Soldier_80* and specify CC BY 4.0. [SAMPart3D file](https://huggingface.co/yhyang-myron/SAMPart3D/blob/main/knight.glb) · [Original model credit](https://sketchfab.com/3d-models/army-soldier-80-790bcd5d1d3e4047a2177167a8fe9f4a)
- `Soldier.glb` is byte-identical to the existing `../characters/Soldier.glb`. Three.js attributes Vanguard to Mixamo, which offers royalty-free use in finished games. The source GLB has no embedded open license. [Three.js example](https://threejs.org/examples/webgl_animation_skinning_blending.html) · [Adobe Mixamo FAQ](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html)
- Realm credits Quaternius’s 52-file `animated-characters` pack under CC0. It has male and female knights, soldiers, Vikings and workers. It has no entries explicitly labeled king, archer, or peasant. [Dataset credits](https://huggingface.co/datasets/XXIautomate/realm-cc0-library/blob/main/README.md)
- `tree_real.glb` comes from the Grenoble demo. Its GLB has no embedded attribution or license. The repository has an MIT license. [Tree source](https://github.com/bertt/grenoble/blob/main/trees/tree.glb) · [Repository license](https://github.com/bertt/grenoble/blob/main/LICENSE)

Realm includes medieval buildings in `medieval-village`, `lowpoly-medieval-village`, and `medieval-hexagon-pack`. Carts appear in `lowpoly-medieval-village` and `fantasy-town-kit`, tents in `medieval-hexagon-pack` and `survival-kit`, trees in `lowpoly-nature` and `stylized-nature`, a horse in `farm-animals`, and swords and shields in `medieval-weapons`. These packs target stylized or low-poly scenes, so the batch is limited to the five explicit downloads.

### All 52 animated character GLBs

`base-character.glb`, `blue-soldier-female.glb`, `blue-soldier-male.glb`, `casual-2-female.glb`, `casual-2-male.glb`, `casual-3-female.glb`, `casual-3-male.glb`, `casual-bald.glb`, `casual-female.glb`, `casual-male.glb`, `chef-female.glb`, `chef-hat.glb`, `chef-male.glb`, `cow.glb`, `cowboy-female.glb`, `cowboy-hair.glb`, `cowboy-male.glb`, `doctor-female-old.glb`, `doctor-female-young.glb`, `doctor-male-old.glb`, `doctor-male-young.glb`, `elf.glb`, `goblin-female.glb`, `goblin-male.glb`, `kimono-female.glb`, `kimono-male.glb`, `knight-golden-female.glb`, `knight-golden-male.glb`, `knight-male.glb`, `ninja-female.glb`, `ninja-male-hair.glb`, `ninja-male.glb`, `ninja-sand-female.glb`, `ninja-sand.glb`, `old-classy-female.glb`, `old-classy-male.glb`, `pirate-female.glb`, `pirate-male.glb`, `pug.glb`, `soldier-female.glb`, `soldier-male.glb`, `suit-female.glb`, `suit-male.glb`, `viking-female.glb`, `viking-helmet.glb`, `viking-male.glb`, `witch.glb`, `wizard.glb`, `worker-female.glb`, `worker-male.glb`, `zombie-female.glb`, `zombie-male.glb`.

### All 76 top-level asset directories

`animated-characters`, `animated-knight`, `animated-mech`, `animated-monsters`, `blocky-characters`, `brick-kit`, `building-kit`, `car-kit`, `castle-kit`, `character-pack-adventures`, `character-pack-skeletons`, `city-builder-bits`, `city-kit-commercial`, `city-kit-industrial`, `city-kit-roads`, `city-kit-suburban`, `coaster-kit`, `cube-pets`, `dungeon-remastered`, `factory-kit`, `fantasy-props`, `fantasy-town-kit`, `farm-animals`, `food-kit`, `furniture-bits`, `furniture-kit`, `graveyard-kit`, `halloween-bits`, `hexagon-kit`, `holiday-kit`, `house-interior`, `lowpoly-crops`, `lowpoly-medieval-village`, `lowpoly-modular-scifi-env`, `lowpoly-nature`, `lowpoly-rpg-characters`, `lowpoly-spaceships`, `marble-kit`, `medieval-hexagon-pack`, `medieval-village`, `medieval-weapons`, `mini-arcade`, `mini-arena`, `mini-characters`, `mini-dungeon`, `mini-forest`, `mini-shop`, `mini-skate`, `minigolf-kit`, `modular-buildings`, `modular-cave-kit`, `modular-dungeon-kit`, `modular-scifi`, `modular-space-kit`, `modular-street`, `nature-kit`, `pirate-kit`, `platformer-kit`, `prototype-bits`, `prototype-kit`, `racing-kit`, `restaurant-bits`, `retro-urban-kit`, `scifi-essentials`, `sky`, `space-base-bits`, `space-kit`, `space-station-kit`, `stylized-nature`, `survival-kit`, `tower-defense-kit`, `toy-car-kit`, `train-kit`, `ual1`, `ual2`, `watercraft-kit`.
