// World constants, upgrades and expedition design. Metres, seconds, kilograms.
export const WORLD = 4096;            // side of the detailed height map
export const FAR = 32768;             // side of the distant relief map
export const MID = 64;                // tile size of the small-crater map
export const BASE = { x: 0, z: 1150 };
export const RARE = { x: 180, z: -1330, r: 310 };
export const MOON_G = 1.62;
export const SUN = { az: 110, el: 15 };      // degrees, azimuth clockwise from north (-Z)
export const EARTH = { az: 4, el: 17 };

// x, z, radius, depth/radius, kind (0 bowl, 1 flat floor with central peak, 2 rare crater)
export const CRATERS = [
  [-900, -200, 330, .22, 1], [-1250, -1100, 300, .25, 1], [950, -700, 290, .24, 1], [640, 150, 260, .25, 0], [-1150, 900, 260, .20, 1],
  [1150, 900, 240, .22, 0], [-620, 500, 230, .24, 0], [-420, -640, 210, .28, 0], [420, -420, 190, .28, 0], [310, 690, 165, .22, 0],
  [-250, -60, 150, .27, 0], [-270, 800, 118, .20, 0], [60, 320, 92, .26, 0], [180, -1330, 310, .28, 2], [-760, -440, 125, .30, 0],
  [770, 340, 112, .27, 0], [-470, 380, 88, .26, 0], [560, -560, 84, .30, 0], [-130, -1010, 105, .26, 0], [1450, 60, 210, .26, 0],
  [-1500, 260, 220, .24, 0], [170, 470, 48, .28, 0], [-60, 610, 40, .24, 0], [840, -1450, 230, .26, 0],
];

export const MINERALS = {
  anorthosite: { name: 'Anorthosite', color: 0xdfe3e6, value: 60, prop: 'dep_nodule' },
  ilmenite: { name: 'Ilmenite basalt', color: 0x59606e, value: 90, prop: 'dep_blade' },
  olivine: { name: 'Olivine', color: 0x8fae4a, value: 130, prop: 'dep_hex' },
  orange: { name: 'Orange volcanic glass', color: 0xe08a3a, value: 180, prop: 'dep_nodule' },
  kreep: { name: 'KREEP norite', color: 0xb58d82, value: 240, prop: 'dep_blade' },
  rare: { name: 'Tranquillityite', color: 0x9b3a2a, value: 1500, prop: 'dep_rare' },
};

export const EXPEDITIONS = [
  { name: 'First light', brief: 'Two survey sites north of the outpost. Learn how the rover slides and brakes in low gravity.', sites: [[-95, 900, 'anorthosite'], [150, 860, 'anorthosite']] },
  { name: 'The double rim', brief: 'Basalt lies between two old craters. Go around the rims, or straight through if you trust your brakes.', sites: [[-330, 610, 'ilmenite'], [120, 560, 'ilmenite'], [430, 480, 'anorthosite']] },
  { name: 'Green glass ridge', brief: 'Olivine near the central ridge. The slopes pass 20 degrees, so look for a gentler line.', sites: [[-90, 150, 'olivine'], [300, 60, 'olivine'], [-480, 170, 'ilmenite']] },
  { name: 'Orange soil', brief: 'Volcanic glass was seen from orbit past the ridge. Scan often and salvage any wreck you find.', sites: [[90, -330, 'orange'], [-560, -330, 'orange'], [690, -230, 'olivine']] },
  { name: 'The far rim', brief: 'KREEP rock on the edge of Erebus crater. Pack oxygen: the drive home is 2 km.', sites: [[-190, -830, 'kreep'], [360, -790, 'kreep'], [-20, -640, 'orange']] },
];

export const UPGRADES = {
  battery: { name: 'Battery', unit: 'capacity', costs: [200, 420, 800], text: ['1.0 kWh pack', '1.4 kWh pack', '1.9 kWh pack', '2.6 kWh pack'], v: [1, 1.4, 1.9, 2.6] },
  suspension: { name: 'Suspension', costs: [160, 340, 640], text: ['Stock travel', 'Long-travel arms', 'Active dampers', 'Expedition set'], v: [0, 1, 2, 3] },
  tires: { name: 'Tires', costs: [160, 340, 640], text: ['Wire mesh', 'Titanium cleats', 'Deep cleats', 'Spring-alloy lugs'], v: [1.08, 1.20, 1.33, 1.48] },
  scanner: { name: 'Scanner', costs: [140, 320, 600], text: ['260 m range', '450 m range', '750 m range', '1,200 m range'], v: [260, 450, 750, 1200] },
  storage: { name: 'Sample rack', costs: [120, 260, 480], text: ['4 tubes', '7 tubes', '10 tubes', '14 tubes'], v: [4, 7, 10, 14] },
  oxygen: { name: 'Oxygen', costs: [180, 380, 720], text: ['14 min supply', '20 min supply', '26 min supply', '33 min supply'], v: [840, 1200, 1560, 1980] },
};

export const DEFAULTS = {
  quality: 'auto', scale: 1, exposure: 1, bloom: 1, grain: 1, blur: 1, vignette: 1, fov: 58, shake: 1,
  sunEl: SUN.el, sunAz: SUN.az, earthScale: 'cinematic', gravity: MOON_G, dust: 1, grip: 1, drain: 1, damage: 1, tc: true, volume: .7, invert: false, shadows: true,
};
export const QUALITY = {
  low: { grid: 96, near: 2048, mid: 1024, far: 1024, msaa: 0, rocks: .45, puffs: 900, grains: 5000, volume: 12, ao: 6, reflect: 0, track: 2048, pr: .8 },
  medium: { grid: 128, near: 3072, mid: 2048, far: 1024, msaa: 2, rocks: .7, puffs: 1400, grains: 10000, volume: 18, ao: 8, reflect: .4, track: 2048, pr: 1 },
  high: { grid: 192, near: 4096, mid: 3072, far: 2048, msaa: 4, rocks: 1, puffs: 2200, grains: 18000, volume: 28, ao: 12, reflect: .6, track: 4096, pr: 1.25 },
  ultra: { grid: 256, near: 4096, mid: 4096, far: 2048, msaa: 4, rocks: 1.3, puffs: 2600, grains: 24000, volume: 40, ao: 16, reflect: .8, track: 4096, pr: 2 },
};
