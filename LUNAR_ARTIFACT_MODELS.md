# Lunar lander and satellite model research

Checked 12 September 2026. This is the companion acquisition brief to `ROCKET_MODELS.md`. It covers historically crucial **lunar landing vehicles** and **lunar-orbit/relay spacecraft** that can become Hangar artifacts. A linked render, animation, or interactive viewer is not automatically a downloadable or redistributable 3D asset.

## Recommendation

Use a small, international **lunar exploration spine**, not a catalogue of every Moon mission. The first release should cover the milestones that changed what humanity could do at the Moon and that already intersect the story's salvage-map beats.

Ship these first:

1. **Apollo Lunar Module** — official, browser-sized NASA GLB.
2. **Lunar Reconnaissance Orbiter** — official, browser-sized NASA GLB.
3. **Clementine** — official NASA GLB and the bridge back to modern lunar mapping.
4. Commission or license one exact model each for **Luna 9**, **Chang'e 4**, **Chandrayaan-3 Vikram**, **SLIM**, **Kaguya**, **Chandrayaan-1**, and **Danuri**.

Do not substitute Chandrayaan-2's Vikram for Chandrayaan-3, a Yutu rover for the Chang'e-4 lander, or an anime character returned by a search for Kaguya.

## Metadata rule: story state is not mission state

`Alive` / `Dead` is a game-state field controlled by story progress. It must not replace historical outcome or real spacecraft status.

| Field | Meaning | Example |
|---|---|---|
| `storyStatus` | Whether Bhoomi has restored or activated this artifact in the current save | `dead` -> `alive` |
| `historicalOutcome` | What happened in the real mission | `success`, `partial`, `failure` |
| `historicalServiceStatus` | Real spacecraft state, when reliably known | `active`, `mission-ended`, `impacted`, `surface-inactive` |
| `modelStatus` | Local asset readiness | `ready`, `candidate`, `gap` |

The Hangar should derive `storyStatus` from progress rather than mutate the research record:

```js
{
  id: 'artifact:lander:luna-9',
  artifactType: 'lunar-lander',
  title: 'Luna 9',
  country: 'USSR',
  year: 1966,
  historicalOutcome: 'success',
  historicalServiceStatus: 'surface-inactive',
  discoveredAfter: 'mission:Luna 9',
  aliveAfter: 'fix:library',
}
```

```js
const storyStatus = PROGRESS.has(entry.aliveAfter) ? 'alive' : 'dead';
```

This lets the player discover a dead artifact, read its real history, and later bring it alive. A mission can be historically successful while its Hangar artifact is still dead.

## Lunar landing vehicles

Model status meanings:

- **Ready** — direct downloadable model, clear usage basis, and within the existing 5 MB release ceiling.
- **Candidate** — plausible exact model exists, but licensing, download, geometry, or browser optimization still needs intake QA.
- **Gap** — no acceptable downloadable model was verified. Commission from authoritative diagrams and imagery.

| Year | Vehicle · country | Why it belongs | 3D source | Model status | Historical source |
|---:|---|---|---|---|---|
| 1966 | **Luna 9 · USSR** | First survivable landing on another celestial body; first photos returned from the lunar surface. | [Sketchfab model by tashtego](https://sketchfab.com/3d-models/luna-9-ba03f46f5a6f4187842d041706850518), 6k triangles, downloadable CC BY-NC. | **Candidate with restriction** — noncommercial only; do not package until the project's distribution is confirmed compatible. | [NASA, Beyond Earth](https://www.nasa.gov/wp-content/uploads/2018/09/beyond-earth-tagged.pdf) |
| 1966 | **Surveyor 1/3 · USA** | Surveyor 1 was the first US soft landing; Surveyor 3 sampled soil and helped show that an Apollo LM could stand on it. | No exact downloadable, browser-ready model verified. | **Gap** | [NASA Surveyor 3](https://science.nasa.gov/mission/surveyor-3/) |
| 1969 | **Apollo Lunar Module · USA** | First crewed lunar landing system; the clearest bridge between the game's launch-vehicle and surface-machine collections. | [NASA Apollo Lunar Module](https://science.nasa.gov/3d-resources/apollo-lunar-module/), official GLB, 700.04 KB. | **Ready** | [NASA Apollo 11 mission](https://science.nasa.gov/mission/apollo-11/) |
| 1970 | **Luna 16 · USSR** | First robotic sample return from the Moon; introduced autonomous drilling, ascent, and Earth return. | No acceptable exact downloadable model verified. | **Gap** | [NASA Luna 16](https://science.nasa.gov/photojournal/luna-16/) |
| 2019 | **Chang'e 4 lander · China** | First soft landing and in-situ exploration on the lunar far side; directly tied to the story's 2019 beat. | [Commercial TurboSquid model](https://www.turbosquid.com/3d-models/e-chang-4-lunar-lander-3d-model-1445442), exact lander claimed, Blender source and 4K PBR textures. | **Candidate** — price, licence, geometry, markings, and optimized export must be reviewed before purchase. The free Sketchfab assets found are terrain reconstructions or the Yutu-2 rover, not an exact lander model. | [CNSA Chang'e-4 landing](https://www.cnsa.gov.cn/english/n6465652/n6465653/c6805049/content.html) |
| 2023 | **Chandrayaan-3 Vikram · India** | Demonstrated India's first lunar soft landing and the first landing in the Moon's southern high latitudes; already a core salvage beat. | ISRO supplies authoritative multi-angle renders on its [Chandrayaan-3 page](https://www.isro.gov.in/Chandrayaan3_New.html), suitable as modelling reference. The exact [Sketchfab display model](https://sketchfab.com/3d-models/chandrayaan-3-vikram-lander-52f548f401584fd9abe0fa5336e45e74) has no verified download/licence. | **Gap / commission** — use ISRO views as reference. Do not reuse the downloadable CC-BY Chandrayaan-2 Vikram model as Chandrayaan-3. | [ISRO Science Data Archive](https://pradan.issdc.gov.in/ch3/) |
| 2024 | **SLIM · Japan** | Demonstrated pinpoint landing about 55 m from its target; directly matches the story's 2024 beat. | [Commercial XRISM + SLIM model](https://www.turbosquid.com/3d-models/xrism-slim-jaxa-mission-spacecraft-3d-2517777) was found, but no open exact model was verified. | **Candidate** — confirm the package contains a separable, accurate SLIM mesh and permits web-game redistribution before purchase. | [JAXA landing outcome](https://global.jaxa.jp/press/2024/01/20240125-1_e.html) |

### Later landing-vehicle additions

- **Chang'e 5/6** — robotic sample-return architecture; Chang'e 6 returned the first far-side samples. Add when an exact, rights-clear descent/ascent stack is sourced.
- **IM-1 Odysseus** and **Blue Ghost Mission 1** — important commercial-landings chapter and already present in the story timeline, but they do not broaden country coverage. Add after the national milestone spine and only with provider-cleared models.
- **Luna 17 + Lunokhod 1** — the first wheeled vehicle on the Moon. Treat the carrier lander and rover as separate artifacts.

## Lunar exploration satellites

Here “satellite” means a spacecraft that explored the Moon from lunar orbit or enabled exploration by relay. It does not include launch vehicles, surface rovers, or generic Earth satellites.

| Year | Spacecraft · country/agency | Why it belongs | 3D source | Model status | Historical source |
|---:|---|---|---|---|---|
| 1959 | **Luna 3 · USSR** | First images of the Moon's far side. | No acceptable exact downloadable model verified. | **Gap** | [NASA deep-space firsts](https://science.nasa.gov/deep-space-exploration/) |
| 1966 | **Luna 10 · USSR** | First spacecraft to orbit the Moon. | No acceptable exact downloadable model verified. | **Gap** | [NASA Moon missions](https://science.nasa.gov/moon/missions/) |
| 1966 | **Lunar Orbiter 1 · USA** | Began systematic photography of candidate Apollo landing areas and returned the first Earth-from-Moon-distance image. | No browser-ready exact model verified in NASA's current 3D catalogue. | **Gap** | [NASA Lunar Orbiter 1](https://science.nasa.gov/mission/lunar-orbiter-1/) |
| 1994 | **Clementine · USA** | Returned global multispectral mapping and helped reopen the modern era of robotic lunar exploration. | [NASA Clementine](https://science.nasa.gov/3d-resources/clementine/), official GLB, 2.89 MB. | **Ready** | Same official NASA page |
| 2003 | **SMART-1 · ESA/Europe** | First European lunar mission and a major solar-electric-propulsion demonstration. | ESA publishes imagery and a physical-model photograph, but no downloadable 3D mesh was verified. | **Gap / commission** | [ESA SMART-1 overview](https://www.esa.int/Science_Exploration/Space_Science/SMART-1/SMART-1_overview) |
| 2007 | **Kaguya/SELENE · Japan** | Main orbiter plus two small satellites mapped lunar composition, terrain, and gravity and captured landmark HDTV views. | No exact, rights-clear downloadable spacecraft model verified. Search results for “Kaguya” are dominated by unrelated character models. | **Gap / commission** | [JAXA Kaguya overview](https://global.jaxa.jp/countdown/f13/overview_kaguya_e.html) |
| 2007 | **Chang'e 1 · China** | China's first lunar probe and first full lunar map returned to China. | No acceptable exact downloadable model verified. | **Gap / commission** | [CNSA Chang'e-1 mission end](https://www.cnsa.gov.cn/english/n6465652/n6465653/c6478763/content.html) |
| 2008 | **Chandrayaan-1 · India** | India's first lunar mission; mapped the Moon and supplied decisive evidence for lunar water/hydroxyl. | No acceptable exact downloadable model verified. ISRO imagery is an authoritative reconstruction reference, not a redistributable mesh. | **Gap / commission** | [ISRO Chandrayaan-1](https://www.isro.gov.in/Chandrayaan_1.html) and [science results](https://www.isro.gov.in/Chandrayaan-1_science.html) |
| 2009 | **Lunar Reconnaissance Orbiter · USA** | High-resolution mapping, landing-site imaging, polar illumination and resource studies; strong connection to the game's south-pole setting. | [NASA LRO](https://science.nasa.gov/3d-resources/lunar-reconnaissance-orbiter-a/), official GLB, 639.16 KB. | **Ready** | [NASA LRO mission](https://science.nasa.gov/mission/lro/about/) |
| 2018 | **Queqiao · China** | Relay that made the first far-side surface mission operational by linking Chang'e 4 with Earth. | A [Sketchfab display model](https://sketchfab.com/3d-models/change-4-queqiao-relay-satellite-96612e5142214753a3db28853b66c7cf) exists at 6.5k triangles, but no downloadable licence was verified. | **Gap / contact creator** | [CNSA Chang'e-4 landing](https://www.cnsa.gov.cn/english/n6465652/n6465653/c6805049/content.html) |
| 2019 | **Chandrayaan-2 orbiter · India** | The lander failed, but the orbiter continued mapping topography, mineralogy, the exosphere, and polar water ice; this distinction is already central to the story. | No acceptable exact downloadable model verified. | **Gap / commission** | [ISRO spacecraft status](https://www.isro.gov.in/SpacecraftMissions.html) and [mission payloads](https://www.isro.gov.in/media_isro/pdf/GSLVMkIII_M1.pdf) |
| 2022 | **Danuri/KPLO · South Korea** | South Korea's first lunar orbiter; carries a multinational payload including ShadowCam for permanently shadowed regions. | No downloadable, rights-clear exact model verified. A live orbital viewer is not an asset licence. | **Gap / contact KARI** | [KARI Danuri](https://www.kari.re.kr/eng/contents/193) |

### Deliberate omissions from release one

- **GRAIL**, **LADEE**, **LCROSS**, and **Lunar Prospector** are scientifically important US missions, but Apollo LM, Clementine, and LRO already give the first release strong US representation. Add them when their specific discoveries serve a story beat.
- **Gateway** is projected rather than historical for this story snapshot. NASA's official GLB is also 63.15 MB, far above the Hangar's 5 MB release ceiling.
- A rover is not a landing vehicle, and a relay satellite is not an orbiter merely because both operate near the Moon. Keep `artifactType` exact.

## Proposed Hangar records

Keep the research catalogue in data, not hard-coded in `lib/hangar.js`. The renderer should only display fields and derive story status from progress.

```js
{
  id: 'artifact:orbiter:lro',
  kind: 'artifact',
  artifactType: 'lunar-orbiter',
  title: 'Lunar Reconnaissance Orbiter',
  country: 'USA',
  agency: 'NASA',
  year: 2009,
  historicalOutcome: 'success',
  historicalServiceStatus: 'active',
  discoveredAfter: 'screen:map',
  aliveAfter: 'fix:library',
  model: {
    status: 'ready',
    source: 'https://science.nasa.gov/3d-resources/lunar-reconnaissance-orbiter-a/',
    format: 'glb',
    sourceBytes: 654500,
    localSrc: null,
    credit: 'NASA/Christopher R. Meaney',
    rights: 'NASA media usage guidelines',
  },
  sources: [
    ['NASA LRO mission', 'https://science.nasa.gov/mission/lro/about/'],
  ],
}
```

Required artifact metadata in the UI:

- `Story status: ALIVE | DEAD` — computed from `aliveAfter` and updated on `etl:unlock`;
- `Type`, `Country/agency`, `Year`;
- `Historical outcome` and `Historical service status`;
- `Found` and `Story use` once narrative placement is approved;
- model credit, licence/usage basis, and source;
- mission/history sources.

Do not expose `DEAD` as if it means a mission failed. Label it **Story status** everywhere.

## Acquisition gate

Apply the same gate and browser budgets as `ROCKET_MODELS.md`:

1. Download only from a page that states the exact asset and licence or from a completed commercial purchase.
2. Save original filename, source URL, creator, licence, download date, and SHA-256.
3. Compare silhouette, appendages, instruments, markings, and scale against the relevant agency source.
4. Convert the final artifact to a self-contained GLB, ideally under 3 MB and never over 5 MB without an approved exception.
5. Supply a local WebP poster and accessible alt text.
6. Keep one active 3D canvas; do not preload the catalogue.
7. Never scrape a model from an agency's interactive viewer unless its terms explicitly allow asset extraction and redistribution.

## Integration order

1. Add the data schema and render **Story status** separately from historical metadata.
2. Pilot Apollo Lunar Module and LRO, the two cleanest assets.
3. Add Clementine after render, scale, and attribution QA.
4. Commission Luna 9, Chandrayaan-3 Vikram, and Kaguya from official diagrams/renders; these give the best early international spread.
5. Review commercial licences for Chang'e 4 and SLIM before spending money.
6. Contact KARI for a Danuri mesh or permission to use an official engineering model.
7. Add the remaining gaps only as exact models become rights-clear; until then, retain an honest poster-only artifact card.
