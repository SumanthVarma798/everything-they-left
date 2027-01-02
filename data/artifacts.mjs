// Model-backed Hangar records. Keep acquisition facts here; the renderer only consumes them.
// Only assets that passed the local-file, rights, and 5 MB delivery gates belong in this list.
export const ARTIFACTS = [
  {
    id: 'artifact:rocket:jupiter-c', kind: 'artifact', artifactType: 'rocket', title: 'Jupiter-C / Juno I',
    year: 1958, country: 'United States', agency: 'NASA / ABMA', historicalOutcome: 'success',
    historicalServiceStatus: 'retired', discoveredAfter: 'screen:map', where: 'Launch archive',
    text: 'The four-stage Jupiter-C configuration launched Explorer 1, the first successful United States satellite, and carried the instrument that discovered the Van Allen radiation belts.',
    model: nasaModel('jupiter-c', 149372, 'Explorer Jupiter-C Rocket', 'A slender black-and-white Jupiter-C rocket with clustered upper stages.'),
    sources: [['NASA Explorer 1', 'https://science.nasa.gov/mission/explorer-1/about/']],
  },
  {
    id: 'artifact:rocket:mercury-redstone-3', kind: 'artifact', artifactType: 'rocket', title: 'Mercury-Redstone 3',
    year: 1961, country: 'United States', agency: 'NASA', historicalOutcome: 'success',
    historicalServiceStatus: 'retired', discoveredAfter: 'screen:map', where: 'Launch archive',
    text: 'Freedom 7 rode this Redstone configuration on the first United States crewed spaceflight, a fifteen-minute suborbital mission flown by Alan Shepard.',
    model: nasaModel('mercury-redstone-3', 1028400, 'Redstone 3 (Freedom 7)', 'A narrow Redstone rocket topped by the Freedom 7 Mercury capsule and escape tower.'),
    sources: [['NASA Freedom 7', 'https://www.nasa.gov/history/60-years-ago-alan-shepard-becomes-the-first-american-in-space/']],
  },
  {
    id: 'artifact:rocket:mercury-atlas-6', kind: 'artifact', artifactType: 'rocket', title: 'Atlas LV-3B / Mercury-Atlas 6',
    year: 1962, country: 'United States', agency: 'NASA', historicalOutcome: 'success',
    historicalServiceStatus: 'retired', discoveredAfter: 'screen:map', where: 'Launch archive',
    text: 'This Atlas configuration launched Friendship 7 and John Glenn into three Earth orbits, the first orbital flight by a United States astronaut.',
    model: nasaModel('mercury-atlas-6', 1026724, 'Atlas 6 (Friendship 7)', 'A silver Atlas rocket topped by the Friendship 7 Mercury capsule and escape tower.'),
    sources: [['NASA Friendship 7', 'https://www.nasa.gov/history/friendship7/']],
  },
  {
    id: 'artifact:rocket:saturn-v', kind: 'artifact', artifactType: 'rocket', title: 'Saturn V',
    year: 1967, country: 'United States', agency: 'NASA', historicalOutcome: 'success',
    historicalServiceStatus: 'retired', discoveredAfter: 'screen:map', where: 'Lunar archive',
    text: 'The Saturn V heavy-lift rocket sent Apollo crews toward the Moon. Thirteen launched between 1967 and 1973; none lost a crew or payload.',
    model: nasaModel('saturn-v', 927212, 'Saturn V', 'The tall black-and-white three-stage Saturn V Moon rocket.'),
    sources: [['NASA Saturn V', 'https://www.nasa.gov/reference/the-saturn-v-rocket/']],
  },
  {
    id: 'artifact:rocket:space-shuttle', kind: 'artifact', artifactType: 'rocket', title: 'Space Shuttle launch system',
    year: 1981, country: 'United States', agency: 'NASA', historicalOutcome: 'operational programme',
    historicalServiceStatus: 'retired', discoveredAfter: 'screen:map', where: 'Launch archive',
    text: 'The Space Shuttle combined a reusable crewed orbiter with a disposable external tank and recoverable solid rocket boosters, opening a thirty-year era of orbital construction and research.',
    model: nasaModel('space-shuttle', 1194068, 'Space Shuttle (A)', 'A winged Space Shuttle orbiter mounted to its orange external tank and twin boosters.'),
    sources: [['NASA Space Shuttle', 'https://www.nasa.gov/space-shuttle/']],
  },
  {
    id: 'artifact:lunar-lander:apollo-lm', kind: 'artifact', artifactType: 'lunar-lander', title: 'Apollo Lunar Module',
    year: 1969, country: 'United States', agency: 'NASA', historicalOutcome: 'success',
    historicalServiceStatus: 'retired', discoveredAfter: 'screen:map', where: 'Lunar archive',
    text: 'The Apollo Lunar Module was the first crewed vehicle built solely for space. Its descent stage landed two astronauts; its ascent stage returned them to the command module in lunar orbit.',
    model: nasaModel('apollo-lm', 716840, 'Apollo Lunar Module', 'A gold-foil Apollo Lunar Module with four landing legs and a compact ascent cabin.'),
    sources: [['NASA Apollo 11', 'https://science.nasa.gov/mission/apollo-11/']],
  },
  {
    id: 'artifact:satellite:clementine', kind: 'artifact', artifactType: 'satellite', title: 'Clementine',
    year: 1994, country: 'United States', agency: 'BMDO / NASA', historicalOutcome: 'partial success',
    historicalServiceStatus: 'mission ended', discoveredAfter: 'screen:map', where: 'Lunar archive',
    text: 'Clementine mapped nearly the entire lunar surface in multiple wavelengths. Its data renewed scientific interest in possible water ice near the lunar poles.',
    model: nasaModel('clementine', 3025380, 'Clementine', 'A compact lunar orbiter with two long solar panels and instrument housings.'),
    sources: [['NASA Clementine', 'https://science.nasa.gov/mission/clementine/']],
  },
  {
    id: 'artifact:satellite:lro', kind: 'artifact', artifactType: 'satellite', title: 'Lunar Reconnaissance Orbiter',
    year: 2009, country: 'United States', agency: 'NASA', historicalOutcome: 'success',
    historicalServiceStatus: 'active', discoveredAfter: 'screen:map', where: 'Lunar archive',
    text: 'LRO maps lunar terrain, temperature, radiation, illumination, and resources at high resolution. Its observations support landing-site selection and the study of the Moon’s polar regions.',
    model: nasaModel('lro', 654500, 'Lunar Reconnaissance Orbiter (A)', 'A boxy lunar orbiter with one solar array, a dish antenna, and instrument booms.'),
    sources: [['NASA LRO mission', 'https://science.nasa.gov/mission/lro/about/']],
  },
  {
    id: 'artifact:engine:raptor-3', kind: 'artifact', artifactType: 'engine', title: 'Raptor 3',
    year: 2024, country: 'United States', agency: 'SpaceX', historicalOutcome: 'development programme',
    historicalServiceStatus: 'development', discoveredAfter: 'screen:map', where: 'Propulsion archive',
    text: 'Raptor is a reusable full-flow staged-combustion engine burning liquid methane and liquid oxygen. The simplified Raptor 3 moves sensors and controllers inside the engine and is built for the Starship launch system.',
    model: ccModel('raptor-3', 417704, 8548986, 'SpaceX Starship Raptor 3 engine', 'A dense Raptor 3 rocket engine with a broad bell nozzle and compact integrated plumbing.', 'VoitAa', 'https://sketchfab.com/3d-models/spacex-starship-raptor-3-engine-2d3918a9edcb4eedbf2d180391113e3a'),
    sources: [['SpaceX Starship and Raptor', 'https://www.spacex.com/vehicles/starship/']],
  },
  {
    id: 'artifact:engine:be-4', kind: 'artifact', artifactType: 'engine', title: 'BE-4',
    year: 2024, country: 'United States', agency: 'Blue Origin', historicalOutcome: 'operational',
    historicalServiceStatus: 'in production', discoveredAfter: 'screen:map', where: 'Propulsion archive',
    text: 'BE-4 is an oxygen-rich staged-combustion engine using liquid oxygen and liquefied natural gas. Two power Vulcan’s first stage, while seven power New Glenn’s reusable booster.',
    model: ccModel('be-4', 166860, 18617807, 'Blue Origin BE-4', 'A detailed BE-4 rocket engine with a dark bell nozzle, turbomachinery, and silver propellant lines.', 'MartianDays', 'https://sketchfab.com/3d-models/blue-origin-be-4-9ddaccacc2fa4beaa4f2e576ca1e7b6e'),
    sources: [['Blue Origin BE-4', 'https://www.blueorigin.com/engines/be-4']],
  },
];

function nasaModel(folder, sourceBytes, title, alt) {
  return {
    status: 'ready', format: 'glb', src: `assets/models/${folder}/model.glb`,
    poster: `assets/models/${folder}/poster.webp`, bytes: sourceBytes, sourceBytes, title, alt,
    credit: 'NASA 3D Resources',
    source: `https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/${encodeURIComponent(title)}`,
    rights: 'NASA media usage guidelines',
    rightsUrl: 'https://www.nasa.gov/nasa-brand-center/images-and-media/',
  };
}

function ccModel(folder, bytes, sourceBytes, title, alt, creator, source) {
  return {
    status: 'ready', format: 'glb', src: `assets/models/${folder}/model.glb`,
    poster: `assets/models/${folder}/poster.webp`, bytes, sourceBytes, title, alt,
    credit: `${title} by ${creator}, modified`, source,
    rights: 'Creative Commons Attribution 4.0',
    rightsUrl: 'https://creativecommons.org/licenses/by/4.0/',
  };
}
