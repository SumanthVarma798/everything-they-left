# Rocket Hangar model research

Checked 12 September 2026. This is an acquisition and implementation brief, not an assertion that every linked asset is already cleared and packaged in this repository.

## Recommendation

Do not try to catalogue every launch vehicle ever flown. Build a chronological **memory spine**: each vehicle must either mark a genuine first, unlock a new space-flight capability, or connect directly to a moment already in `content.js`. That keeps the Hangar readable and gives Bhoomi a coherent story rather than a parts encyclopaedia.

The first release should add the eleven historical entries below, then join the existing Artemis dashboard catalogue at Falcon 1/Falcon 9. Five of the eleven have excellent official NASA `.glb` files. Four have usable downloadable CC-BY candidates that still require visual/geometry QA. Two historically important vehicles have no acceptable downloadable model yet and should remain honest poster-only entries until a model is commissioned or found.

## Salvage taxonomy: dead and alive artifacts

The developer's artifact distinction is the primary narrative taxonomy. `rocket`, `engine`, `spacecraft`, `instrument`, `power`, `communications`, and similar values describe **what the artifact is**; they are not top-level Hangar kinds.

| Artifact state | Meaning in the game | Required presentation |
|---|---|---|
| **Dead** | The physical artifact Bhoomi finds cannot function or directly teach her through operation. Understanding it requires returning to the historical moment when people made, assembled, tested, or first used it. | A sourced relive video using authentic contemporary footage in its original medium/aspect where available, followed by the artifact record and optional 3D inspection. |
| **Alive** | The artifact still functions, contains usable mechanical knowledge, or can contribute to her repair. Bhoomi studies it in the present. | A sketchbook entry showing overall design, major parts, flows, and operating principle; an optional interactive 3D model supports inspection. |

This state is about the **specific object Bhoomi encounters in 2150**, not whether its real-world vehicle family is currently active or retired. A preserved Saturn V component could be mechanically useful and therefore alive; a destroyed modern Raptor controller could be dead. Keep a separate historical `serviceStatus` field for `active`, `retired`, `development`, or `projected`.

A downloadable 3D model is not automatically a salvage artifact. It becomes one only when the story establishes what Bhoomi found, where she found it, why it matters to the immediate repair, and whether it is dead or alive. Otherwise it remains an unlocked Archive/Hangar reference.

### Truth rule for dead-artifact video

“Exactly as shot during the time” must mean authentic period footage, not newly generated footage with scratches, grain, VHS noise, or an invented archival timestamp. Store both the event/development date and the footage's actual capture date when known.

If no rights-cleared contemporary footage exists, use one of these fallbacks and label it visibly:

1. contemporary stills/documents with sourced narration;
2. a later documentary excerpt whose actual date is shown;
3. a clearly labelled reconstruction.

Never present a reconstruction as recovered historical film. `eraFrame` currently gives still images a period treatment; it does not prove that an image or future video was captured in that era.

### Minimum content gate

Every proposed artifact must pass all of these checks before production:

- real mission or documented development programme;
- direct connection to Bhoomi's current salvage problem;
- exact artifact identity and condition in 2150;
- dead/alive classification with a written reason;
- authoritative sources for design, operation, and mission history;
- cleared rights for every video, image, sound, sketch source, and 3D model;
- an honest fallback when video, WebGL, or the model is unavailable.

## What the reference dashboard actually contains

The deployed [Artemis III Rocket Hangar](https://sumanthvarma798.github.io/artemis3-dashboard/) lists eleven entries:

`Falcon 9`, `Falcon Heavy`, `Starship`, `Super Heavy`, `Raptor 3`, `Falcon 1`, `Space Launch System`, `New Glenn`, `New Shepard`, `Blue Moon`, and `BE-4`.

Only eight have models in its repository manifest: Falcon 9, Falcon Heavy, Starship, Super Heavy, Raptor 3, SLS, New Glenn, and BE-4. Falcon 1, New Shepard, and Blue Moon are placeholders. The working assets are multi-file `.gltf` packages, not `.glb` files.

Approximate model payloads in that repository, including textures and buffers:

| Existing model | Payload |
|---|---:|
| Starship | 0.28 MB |
| New Glenn | 1.13 MB |
| Falcon Heavy | 1.61 MB |
| SLS | 1.79 MB |
| Falcon 9 | 5.75 MB |
| Raptor 3 | 8.15 MB |
| BE-4 | 17.76 MB |
| Super Heavy | 25.61 MB |

That is roughly 62 MB for the eight models. The reference UI creates one `<model-viewer>` only after a Hangar item is selected, but explicitly uses `loading="eager"`. We should preserve the one-active-model behavior and improve it with a poster plus an explicit **View in 3D** action.

The dashboard repository has no repository-level software license. Do not copy its JavaScript or CSS merely because it is public. Its eight model folders do contain per-asset CC-BY-4.0 attribution files, so the model assets can be considered separately after those files are rechecked and retained.

## Historical memory spine

Status meanings:

- **Ready**: authoritative single-file GLB, direct public download, and clear NASA usage terms.
- **Candidate**: downloadable GLB metadata and a permissive Creative Commons licence were verified; visual accuracy, normals, scale, and attribution still need intake QA.
- **Gap**: no accurate, downloadable, browser-sized model was verified. Do not substitute a similar rocket and call it exact.

| Year | Vehicle and memory | Model | Status | Notes |
|---:|---|---|---|---|
| 1957 | **Sputnik 8K71PS / R-7** — first artificial satellite | No acceptable exact model found | **Gap** | A later Vostok/Soyuz booster is visibly related but not the same configuration. Commission a low-poly model from public diagrams rather than mislabel one. NASA's [R-7 history](https://sma.nasa.gov/LaunchVehicle/assets/astonautix-r7-document.pdf) identifies it as the launcher of the first artificial Earth satellite. |
| 1958 | **Jupiter-C / Juno I** — Explorer 1, first successful US satellite | [NASA Explorer Jupiter-C Rocket](https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Explorer%20Jupiter-C%20Rocket) | **Ready** | Official 0.15 MB GLB. [NASA Explorer 1](https://science.nasa.gov/mission/explorer-1/about/) confirms the mission and launcher. |
| 1961 | **Vostok-K** — Yuri Gagarin, first human in space and orbit | [Vostok 1 Kaluga by White.Noise](https://sketchfab.com/3d-models/vostok-1-kaluga-9f37e1a0770149f5b92ce5d2d05066b5) | **Candidate** | Downloadable CC Attribution and described by its creator as the full launch vehicle; visual accuracy is not yet approved. Source GLB is about 65 MB and 884k faces, so it must be decimated and texture-compressed before browser use. Do not use the tiny `Vostok-1` model by AstrocatmanK; its own description identifies it as the spacecraft, not the rocket. [NASA confirms Gagarin's first](https://www.nasa.gov/image-article/april-1961-first-human-entered-space/). |
| 1961 | **Mercury-Redstone 3** — Alan Shepard, first American in space | [NASA Redstone 3 (Freedom 7)](https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Redstone%203%20%28Freedom%207%29) | **Ready** | Official 1.03 MB GLB. NASA's [human spaceflight record](https://www.nasa.gov/wp-content/uploads/2023/10/presrep1994.pdf) distinguishes this suborbital first from Glenn's later orbit. |
| 1962 | **Atlas LV-3B / Mercury-Atlas 6** — John Glenn, first American to orbit | [NASA Atlas 6 (Friendship 7)](https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Atlas%206%20%28Friendship%207%29) | **Ready** | Official 1.03 MB GLB. [NASA's Friendship 7 history](https://www.nasa.gov/history/friendship7/) confirms an Atlas launched Glenn into three Earth orbits. |
| 1967 | **Saturn V** — heavy lift that carried Apollo crews to the Moon | [NASA Saturn V](https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Saturn%20V) | **Ready** | Official 0.93 MB GLB. Prefer this over the attractive Sketchfab Saturn V model licensed CC BY-ND; conversion/optimization of a NoDerivatives asset is legally awkward. |
| 1967–present | **Soyuz family** — durable R-7 lineage; Rakesh Sharma flew on Soyuz T-11 | [Soyuz-FG by Paculino](https://sketchfab.com/3d-models/soyuz-fg-1320bf0fd1b242cd8cfda77d381a147f) | **Candidate** | Downloadable CC Attribution, about 0.18 MB. It is a later Soyuz-FG, **not** the Soyuz-U configuration that launched T-11 in 1984. Present it as the evolving Soyuz family unless an exact Soyuz-U model is acquired. |
| 1980 | **SLV-3** — Rohini RS-1 and India's first indigenous orbital launch capability | No acceptable exact model found | **Gap** | This is central to the game's Dhawan/Kalam memory and deserves a commissioned low-poly model. [ISRO's SLV page](https://www.isro.gov.in/SLV.html) gives the exact 22 m, 17 t, four-stage configuration and the successful 18 July 1980 flight. |
| 1981 | **Space Shuttle launch system** — first reusable orbital spacecraft system | [NASA Space Shuttle (A)](https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Space%20Shuttle%20%28A%29) | **Ready** | Official 1.19 MB GLB. Verify in the intake preview that this variant includes the external tank and solid boosters; NASA also supplies the parts as separate GLBs. |
| 1993–present | **PSLV** — India's workhorse; launched Chandrayaan-1, Mangalyaan, and Aditya-L1 | [PSLV in color by srichakradhar](https://sketchfab.com/3d-models/pslv-in-color-6b7c74b794564f158a52d4395b6a13c5) | **Candidate** | Downloadable CC Attribution, about 0.3 MB and 3.7k faces. Low weight is promising, but markings and proportions need comparison with ISRO imagery. [ISRO's mission catalogue](https://www.isro.gov.in/SpacecraftMissions.html) ties those missions to PSLV-C11, C25, and C57. |
| 2017–present | **LVM3 / GSLV Mk III** — indigenous cryogenic heavy lift; Chandrayaan-2/3 and human-rating path | [GSLV MK III by durvesh123](https://sketchfab.com/3d-models/gslv-mk-iii-9b39ee975a664e1484efc9c554b68ef1) | **Candidate** | Downloadable CC Attribution, about 0.3 MB and 5.2k faces. QA against the [ISRO LVM3 specification](https://www.isro.gov.in/GSLVmk3_CON.html). Chandrayaan-3 used LVM3 M4. |

### Deliberate omissions from release one

- **Gemini-Titan II** is historically important for rendezvous, docking, EVA, and long-duration flight, but no acceptable downloadable full-stack model was verified. Add it later; a capsule-only model does not satisfy a rocket catalogue.
- **Ariane 1** connects to the game's APPLE memory, but no acceptable exact downloadable model was verified. The available [Ariane 5 CC-BY candidate](https://sketchfab.com/3d-models/ariane-5-model-88a1de562245402da653bc1ae92b1b91) is 15.7 MB, 355k faces, and its author says it is not fully accurate. It is not an Ariane 1 substitute.
- **Nike-Apache** connects to Thumba in 1963, but it was a sounding rocket rather than an orbital launcher and no acceptable downloadable model was verified. Keep the existing photograph until an exact model is sourced.
- Country-by-country first satellites are out of scope for this first release. They would turn the memory sequence into a national scoreboard and obscure the game's existing story.

## Acquisition and rights gate

No model enters `assets/models/` until it has an adjacent `license.txt` containing:

1. exact model title and creator;
2. stable source page and model UID;
3. licence name and URL;
4. download date;
5. original archive filename and SHA-256;
6. modifications made (conversion, decimation, texture resizing/compression, material fixes);
7. final `.glb` SHA-256 and byte size.

NASA's [3D Resources](https://science.nasa.gov/3d-resources/) says its assets are free to download and use and points to NASA media usage guidelines. NASA names and insignia still must not imply endorsement. For Sketchfab CC Attribution models, show creator, title, source link, licence link, and a “modified” note when optimized. Do not accept CC BY-ND for an asset that needs conversion or reduction, and avoid NC assets unless this project's distribution model is explicitly confirmed compatible.

## Browser delivery contract

Use `.glb` for the shipped result. The Khronos [glTF 2.0 specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) defines GLB as the single-binary-container form of glTF, avoiding the extra requests of JSON + `.bin` + texture packages.

Per final asset target:

- ideal transfer size: **under 3 MB**;
- hard release ceiling: **5 MB**, unless a measured exception is approved;
- under **100k rendered triangles** for a hero vehicle; much lower for simple rockets;
- at most 1K textures for the normal Hangar view;
- no external texture references from the final GLB;
- physically plausible scale and upright +Y orientation;
- poster/WebP supplied beside every GLB;
- one line of accessible alt text that describes shape, not historical prose.

The existing reference payloads for BE-4 and Super Heavy fail the proposed budget. Convert and optimize them before copying them into this game; do not inherit a 62 MB catalogue unchanged.

## Lazy-loading design for this repository

This game deliberately vendors its runtime and has no build step. Do not add the reference site's CDN `<model-viewer>` tag unchanged.

Recommended implementation:

1. Keep the current image/poster in `.hangar-viz` as the default and render no model viewer during page startup.
2. Show **View in 3D** only on an unlocked rocket entry with a verified local model.
3. On that user action, dynamically import a vendored Three r170-compatible `GLTFLoader` and `OrbitControls`; `hangar.html` must then get the same `three` import map used by `prototypes.html`.
4. Maintain one canvas and one loaded rocket at a time. When selection changes, remove and dispose the old scene's geometries, materials, and textures before loading the next. Three.js specifically warns that image bitmaps used by `GLTFLoader` are not automatically garbage-collected.
5. Use a monotonically increasing request token so a slow previous selection cannot replace a newer selection when its promise resolves.
6. Keep the poster visible with byte progress and a Cancel/Back action. On load error or unavailable WebGL, return to the poster and readable specs.
7. Do not preload every GLB. Optionally fetch one model only during browser idle time after the player explicitly opens the Rocket section and only when `navigator.connection.saveData` is false.
8. Stop auto-rotation when the tab is hidden and honor `prefers-reduced-motion`.

The simpler alternative is to vendor Google's `<model-viewer>` runtime (Apache-2.0), use `loading="lazy"`, and retain one element. It provides controls and accessibility quickly, but adds another Three-based runtime beside the game's existing Three r170. Reusing the project's Three instance is the cleaner long-term choice.

## Integration boundary

The present Hangar reads exactly 75 progress-derived story entries. It already has an `artifact` kind, but those entries have no dead/alive state or discriminated media contract. Adding the new artifact system properly needs an agreed change to shared `content.js` and `lib/progress.js`; it should not be hard-coded into `lib/hangar.js`.

Proposed data fields:

```js
{
  id: 'artifact:saturn-v-guidance-platform',
  kind: 'artifact',
  artifactType: 'rocket-component',
  condition: 'dead',
  name: 'Saturn V instrument-unit guidance platform',
  vehicle: 'Saturn V',
  country: 'United States',
  serviceStatus: 'retired',
  mission: 'Apollo programme',
  foundAt: 'Heritage storage bay',
  salvageUse: 'Shows Bhoomi how inertial guidance was isolated and redundantly powered.',
  memoryIds: ['moment:finale:0'],
  relive: {
    video: 'assets/video/saturn-v-instrument-unit-assembly.mp4',
    poster: 'assets/video/saturn-v-instrument-unit-assembly.webp',
    authenticity: 'archival',
    capturedAt: '1967',
    depictedAt: '1967',
    source: 'SOURCE_URL',
    license: 'RIGHTS_BASIS',
  },
  model: {
    src: 'assets/models/saturn-v/model.glb',
    poster: 'assets/models/saturn-v/poster.webp',
    bytes: 927212,
    credit: 'NASA 3D Resources',
    source: 'https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/Saturn%20V',
    license: 'NASA media usage guidelines',
  },
}
```

An alive entry replaces `relive` with a notebook contract:

```js
notebook: {
  sketch: 'assets/sketches/rtg-cutaway.svg',
  design: ['heat-source capsule', 'thermoelectric couples', 'radiator fins'],
  operation: ['radioactive decay makes heat', 'temperature difference produces current'],
  source: 'AUTHORITATIVE_DESIGN_SOURCE',
}
```

Unlock the artifact when Bhoomi actually finds it. Unlock its linked historical vehicle/model record when the related memory is encountered; do not create a separate scavenger hunt merely to expose models. Hangar filters should remain `Artifacts` plus an artifact-type subfilter such as `Rockets` or `Engines`. Both dead and alive entries must retain readable text and sources when video or WebGL is unavailable.

## Implementation order

1. Get agreement from both developers on the dead/alive definitions, artifact selection gate, shared progress/content changes, and vendored loader add-ons.
2. Choose one dead pilot and one alive pilot already grounded in the story. Good candidates are a dead Saturn V guidance component and the still-warm Apollo 12 RTG as an alive artifact; final condition and salvage use remain story decisions.
3. Rights-clear the dead pilot's actual archival footage and source the alive pilot's engineering references before designing either presentation.
4. Intake the five NASA GLBs first; verify renders, dimensions, hashes, and posters.
5. Add the one-active-model loader and test it with Saturn V at desktop and 390 x 844.
6. Add a video player that never autoplays audio, preserves the source aspect ratio, captions all speech, and clearly labels archival/reconstruction status.
7. Add the notebook technical-sketch view with design and operating-principle sections; keep its source links visible.
8. Intake/optimize Vostok, Soyuz-FG, PSLV, and LVM3 one at a time with attribution QA.
9. Copy the reference dashboard's eight model assets only after their `license.txt` files and final optimized payloads are checked; keep the three current placeholders explicit.
10. Commission the exact Sputnik 8K71PS and SLV-3 gaps. Add Gemini-Titan II, Ariane 1, and Nike-Apache only when accurate models exist.
11. Test slow network, Save-Data, video/model-load failure, no WebGL, reduced motion, captions, keyboard controls, and repeated model switching for memory leaks.
