/* The house, in metres. x = east, z = south (toward the garden), y = up. */
export const H0 = 0, C0 = 2.9, H1 = 3.2, C1 = 6.1;
export const ROOMS = [
  { id: 'living', n: 1, name: 'Living room', floor: 0, b: [-9, -3, -.5, 4.5], zone: 'open', paint: '#e9e4da', cap: 5 },
  { id: 'dining', n: 2, name: 'Dining', floor: 0, b: [-3, 2, -.5, 4.5], zone: 'open', paint: '#e9e4da', cap: 8 },
  { id: 'kitchen', n: 3, name: 'Kitchen', floor: 0, b: [-3, 2, -4.5, -.5], zone: 'open', paint: '#e6e2d8', cap: 4 },
  { id: 'study', n: 4, name: 'Study', floor: 0, b: [-9, -3, -4.5, -.5], zone: 'study', paint: '#5d6f68', cap: 2 },
  { id: 'hall', n: 5, name: 'Entrance hall', floor: 0, b: [2, 5, -4.5, 4.5], zone: 'hall', paint: '#e8e3d9', cap: 4 },
  { id: 'garage', n: 6, name: 'Garage', floor: 0, b: [5, 11, -1.5, 4.5], zone: 'garage', paint: '#d5d6d2', cap: 2 },
  { id: 'utility', n: 7, name: 'Utility room', floor: 0, b: [5, 11, -4.5, -1.5], zone: 'utility', paint: '#d9dfd8', cap: 2 },
  { id: 'bedroom', n: 8, name: 'Main bedroom', floor: 1, b: [-4, 2, -.8, 5.5], zone: 'bedroom', paint: '#d9cfc0', cap: 2 },
  { id: 'bath', n: 9, name: 'Bathroom', floor: 1, b: [-4, 2, -4.5, -.8], zone: 'bath', paint: '#e4e4dd', cap: 2 },
  { id: 'landing', n: 10, name: 'Landing', floor: 1, b: [2, 5, -4.5, .5], zone: 'landing', paint: '#e8e3d9', cap: 2 },
  { id: 'iris', n: 11, name: "Iris's room", floor: 1, b: [5, 9, -4.5, .5], zone: 'iris', paint: '#b9c8c4', cap: 2 },
  { id: 'media', n: 12, name: 'Media room', floor: 1, b: [2, 9, .5, 5.5], zone: 'media', paint: '#536770', cap: 6 },
  { id: 'terrace', n: 0, name: 'Roof terrace', floor: 1, b: [-9, -4, -4.5, 4.5], out: true, cap: 8 },
  { id: 'garden', n: 0, name: 'Garden and pool', floor: 0, b: [-10, 2, 4.6, 14], out: true, cap: 12 },
];
export const ROOM = Object.fromEntries(ROOMS.map(r => [r.id, r]));
export const area = (r) => (r.b[1] - r.b[0]) * (r.b[3] - r.b[2]);
/* Walls: axis 'x' runs along x at z=pos; 'z' runs along z at x=pos. out: +1/-1 exterior normal along the other axis, 0 interior.
   openings: k kind, c centre, w width, y sill, h height */
export const WALLS = [
  { id: 'gW', f: 0, ax: 'z', pos: -9, a: -4.5, b: 4.5, out: -1, o: [{ k: 'win', id: 'w-living-w', r: 'living', c: 2.3, w: 2.4, y: .45, h: 2.1, op: 1 }, { k: 'win', id: 'w-study-w', r: 'study', c: -2.5, w: 1.9, y: .85, h: 1.7, op: 1 }] },
  { id: 'gS', f: 0, ax: 'x', pos: 4.5, a: -9, b: 5, out: 1, o: [{ k: 'win', id: 'w-living-s', r: 'living', c: -6, w: 5.2, y: .02, h: 2.6, slide: 1, mull: 3 }, { k: 'win', id: 'w-dining-s', r: 'dining', c: -.5, w: 4.2, y: .02, h: 2.6, mull: 3, op: 1 }, { k: 'win', id: 'w-hall-s', r: 'hall', c: 2.62, w: .5, y: .02, h: 2.5, fix: 1, noblind: 1 }, { k: 'door', id: 'front', r: 'hall', c: 3.62, w: 1.1, y: 0, h: 2.5 }] },
  { id: 'gS2', f: 0, ax: 'x', pos: 4.5, a: 5, b: 11, out: 1, o: [{ k: 'gdoor', id: 'garagedoor', r: 'garage', c: 8, w: 4.9, y: 0, h: 2.45 }] },
  { id: 'gE', f: 0, ax: 'z', pos: 11, a: -4.5, b: 4.5, out: 1, o: [{ k: 'win', id: 'w-garage-e', r: 'garage', c: 1.5, w: 2.6, y: 1.8, h: .65, fix: 1, noblind: 1 }, { k: 'win', id: 'w-utility-e', r: 'utility', c: -3, w: 1.2, y: 1.0, h: 1.5, op: 1 }] },
  { id: 'gN', f: 0, ax: 'x', pos: -4.5, a: -9, b: 11, out: -1, o: [{ k: 'win', id: 'w-study-n', r: 'study', c: -6, w: 2.6, y: .85, h: 1.7 , op: 1 }, { k: 'win', id: 'w-kitchen-n', r: 'kitchen', c: -.6, w: 2.4, y: 1.12, h: 1.0, op: 1 }, { k: 'win', id: 'w-hall-n', r: 'hall', c: 3.1, w: 1.2, y: .7, h: 1.9, fix: 1 }, { k: 'win', id: 'w-utility-n', r: 'utility', c: 8.6, w: 1.6, y: 1.25, h: 1.0, fix: 1 }] },
  { id: 'gi1', f: 0, ax: 'x', pos: -.5, a: -8.76, b: -3, out: 0, o: [{ k: 'idoor', id: 'd-study', c: -3.65, w: .9, y: 0, h: 2.2 }] },
  { id: 'gi2', f: 0, ax: 'z', pos: -3, a: -4.26, b: -.43, out: 0, o: [] },
  { id: 'gi3', f: 0, ax: 'z', pos: 2, a: -4.26, b: 4.26, out: 0, o: [{ k: 'gap', c: 1.9, w: 2.6, y: 0, h: 2.5 }] },
  { id: 'gi4', f: 0, ax: 'z', pos: 5, a: -4.26, b: 4.26, out: 0, o: [{ k: 'idoor', id: 'd-garage', c: 2.9, w: .9, y: 0, h: 2.2 }, { k: 'idoor', id: 'd-utility', c: -3.6, w: .9, y: 0, h: 2.2 }] },
  { id: 'gi5', f: 0, ax: 'x', pos: -1.5, a: 5, b: 10.76, out: 0, o: [] },
  { id: 'uW', f: 1, ax: 'z', pos: -4, a: -4.5, b: 5.5, out: -1, o: [{ k: 'win', id: 'w-bed-w', r: 'bedroom', c: 2.4, w: 2.5, y: .02, h: 2.4, slide: 1, mull: 2 }, { k: 'win', id: 'w-bath-w', r: 'bath', c: -2.7, w: 1.4, y: 1.0, h: 1.4, op: 1 }] },
  { id: 'uS', f: 1, ax: 'x', pos: 5.5, a: -4, b: 9, out: 1, o: [{ k: 'win', id: 'w-bed-s', r: 'bedroom', c: -1, w: 4.6, y: .3, h: 2.3, mull: 3, op: 1 }, { k: 'win', id: 'w-media-s', r: 'media', c: 5.5, w: 4.6, y: .3, h: 2.3, mull: 3, op: 1 }] },
  { id: 'uE', f: 1, ax: 'z', pos: 9, a: -4.5, b: 5.5, out: 1, o: [{ k: 'win', id: 'w-iris-e', r: 'iris', c: -1.4, w: 1.9, y: .7, h: 1.7, op: 1 }] },
  { id: 'uN', f: 1, ax: 'x', pos: -4.5, a: -4, b: 9, out: -1, o: [{ k: 'win', id: 'w-bath-n', r: 'bath', c: -1.6, w: 1.8, y: 1.35, h: 1.0, fix: 1 }, { k: 'win', id: 'w-landing-n', r: 'landing', c: 3.4, w: 1.7, y: .5, h: 2.0, op: 1 }, { k: 'win', id: 'w-iris-n', r: 'iris', c: 7.3, w: 1.7, y: .7, h: 1.7, fix: 1 }] },
  { id: 'ui1', f: 1, ax: 'z', pos: 2, a: -4.26, b: 5.26, out: 0, o: [{ k: 'idoor', id: 'd-bed', c: -.15, w: .9, y: 0, h: 2.2 }, { k: 'idoor', id: 'd-bath', c: -2.3, w: .9, y: 0, h: 2.2 }] },
  { id: 'ui2', f: 1, ax: 'x', pos: -.8, a: -3.76, b: 2, out: 0, o: [{ k: 'idoor', id: 'd-ensuite', c: -3.1, w: .9, y: 0, h: 2.2 }] },
  { id: 'ui3', f: 1, ax: 'z', pos: 5, a: -4.26, b: .5, out: 0, o: [{ k: 'idoor', id: 'd-iris', c: -3.65, w: .9, y: 0, h: 2.2 }] },
  { id: 'ui4', f: 1, ax: 'x', pos: .5, a: 2, b: 8.76, out: 0, o: [{ k: 'idoor', id: 'd-media', c: 2.85, w: .9, y: 0, h: 2.2 }] },
];
export const CUT = { none: 0, f1: 1, f0: 2, slab: 3, roof: 4 }; WALLS.forEach((w, i) => { w.cut = 5 + i; });
export const WINDOWS = WALLS.flatMap(w => w.o.filter(o => o.k === 'win').map(o => ({ ...o, wall: w })));
/* Light emitters. dir: 1 = shines down, -1 = up, 0 = all round. a,b = ends of the glowing line. */
const Y0 = H0, Y1 = H1;
export const FIXTURES = [
  { id: 'living-ceiling', room: 'living', name: 'Ceiling spots', a: [-7.6, 2.8, 2], b: [-4.4, 2.8, 2], dir: 1, power: 9, w: 42 },
  { id: 'living-lamp', room: 'living', name: 'Floor lamp', a: [-8.35, 1.62, 3.75], dir: 0, power: 2.6, w: 9 },
  { id: 'living-shelf', room: 'living', name: 'Media wall strip', a: [-8.3, 2.42, -.18], b: [-4.7, 2.42, -.18], dir: .5, power: 2.4, w: 14 },
  { id: 'kitchen-pendants', room: 'kitchen', name: 'Island pendants', a: [-1.5, 1.95, -2.0], b: [.5, 1.95, -2.0], dir: .85, power: 5.4, w: 24 },
  { id: 'kitchen-under', room: 'kitchen', name: 'Worktop strip', a: [-2.7, 1.44, -4.12], b: [1.0, 1.44, -4.12], dir: .8, power: 2.2, w: 12 },
  { id: 'dining-pendant', room: 'dining', name: 'Table pendant', a: [-1.4, 1.78, 2.1], b: [.4, 1.78, 2.1], dir: .8, power: 5.6, w: 28 },
  { id: 'study-ceiling', room: 'study', name: 'Linear pendant', a: [-7.2, 2.25, -2.5], b: [-5.2, 2.25, -2.5], dir: .7, power: 5.6, w: 26 },
  { id: 'study-desk', room: 'study', name: 'Desk lamp', a: [-7.35, 1.22, -3.65], dir: .8, power: .9, w: 7 },
  { id: 'study-shelf', room: 'study', name: 'Bookshelf strip', a: [-3.45, 2.5, -3.9], b: [-3.45, 2.5, -1.5], dir: .5, power: 1.6, w: 10 },
  { id: 'hall-pendant', room: 'hall', name: 'Stairwell pendants', a: [2.9, 2.2, 1.2], b: [2.9, 2.2, -2.6], dir: .2, power: 5, w: 24 },
  { id: 'hall-stair', room: 'hall', name: 'Stair lights', a: [4.86, .5, 1.1], b: [4.86, 2.9, -2.6], dir: .4, power: 1.5, w: 10 },
  { id: 'garage-tubes', room: 'garage', name: 'Ceiling battens', a: [6.6, 2.75, 1.5], b: [9.4, 2.75, 1.5], dir: 1, power: 9, w: 48 },
  { id: 'utility-ceiling', room: 'utility', name: 'Ceiling light', a: [6.8, 2.75, -3], b: [9.2, 2.75, -3], dir: 1, power: 6, w: 22 },
  { id: 'bedroom-cove', room: 'bedroom', name: 'Ceiling spots', a: [-2.6, 6.0, 2.6], b: [.4, 6.0, 2.6], dir: 1, power: 7, w: 30 },
  { id: 'bedroom-l', room: 'bedroom', name: 'Left bedside', a: [1.62, 4.12, 1.0], dir: 0, power: 1.15, w: 6 },
  { id: 'bedroom-r', room: 'bedroom', name: 'Right bedside', a: [1.62, 4.12, 3.75], dir: 0, power: 1.15, w: 6 },
  { id: 'bedroom-head', room: 'bedroom', name: 'Headboard strip', a: [1.8, 4.42, 1.3], b: [1.8, 4.42, 3.45], dir: -.6, power: 1.1, w: 8 },
  { id: 'bath-ceiling', room: 'bath', name: 'Ceiling spots', a: [-2.8, 6.0, -2.6], b: [.6, 6.0, -2.6], dir: 1, power: 6.6, w: 30 },
  { id: 'bath-mirror', room: 'bath', name: 'Mirror light', a: [-1.35, 5.45, -1.05], b: [.55, 5.45, -1.05], dir: .1, power: 2.2, w: 14 },
  { id: 'landing-wall', room: 'landing', name: 'Wall lights', a: [2.4, 5.4, -3.9], b: [2.4, 5.4, -1.0], dir: 0, power: 3.4, w: 16 },
  { id: 'iris-cloud', room: 'iris', name: 'Paper lantern', a: [7, 5.4, -1.9], dir: 0, power: 4.2, w: 14 },
  { id: 'iris-string', room: 'iris', name: 'Fairy lights', a: [8.7, 5.5, -4.0], b: [8.7, 5.5, .2], dir: 0, power: .9, w: 5 },
  { id: 'media-cove', room: 'media', name: 'Cove strip', a: [2.4, 5.95, .75], b: [2.4, 5.95, 5.1], dir: .2, power: 2.2, w: 18 },
  { id: 'media-sconce', room: 'media', name: 'Wall lights', a: [4.4, 4.9, .72], b: [7.4, 4.9, .72], dir: 0, power: 5, w: 14 },
  { id: 'terrace-festoon', room: 'terrace', name: 'Festoon lights', a: [-8.6, 5.3, 1.4], b: [-4.4, 5.3, 1.4], dir: .3, power: 5, w: 20, out: 1, range: 11 },
  { id: 'garden-path', room: 'garden', name: 'Path lights', a: [3.6, .35, 5.4], b: [3.6, .35, 15], dir: .4, power: 1.6, w: 16, out: 1, range: 6 },
  { id: 'garden-porch', room: 'garden', name: 'Porch and driveway', a: [3.6, 2.75, 5.1], b: [8, 2.75, 5.1], dir: .8, power: 6, w: 22, out: 1, range: 12 },
  { id: 'garden-pool', room: 'garden', name: 'Pool light', a: [-8.5, -.2, 11.2], b: [-3, -.2, 11.2], dir: 0, power: 2.6, w: 35, out: 1, range: 7, cct: 9000 },
  { id: 'garden-trees', room: 'garden', name: 'Tree uplights', a: [-12.8, .1, 3], b: [-12.8, .1, 9], dir: -.8, power: 6, w: 24, out: 1, range: 9 },
];
export const ZONES = {};
FIXTURES.forEach((f, i) => { f.glow = i + 1; f.b ||= f.a; if (f.out) return; const z = ROOM[f.room].zone; (ZONES[z] ||= { rooms: ROOMS.filter(r => r.zone === z), em: [] }).em.push(f); });
/* extra emitters driven by appliances */
export const FXLIGHT = { 'fx-tv': { zone: 'open', a: [-6.9, 1.5, -.1], b: [-5.1, 1.5, -.1], dir: 0 }, 'fx-fire': { zone: 'open', a: [-7.3, .42, -.1], b: [-5.7, .42, -.1], dir: 0 }, 'fx-screen': { zone: 'media', a: [8.6, 4.6, 1.8], b: [8.6, 4.6, 4.2], dir: 0 }, 'fx-pc': { zone: 'study', a: [-6.4, 1.2, -3.8], b: [-5.6, 1.2, -3.8], dir: 0 }, 'fx-stars': { zone: 'iris', a: [6, 5.9, -2], b: [8, 5.9, -2], dir: 0 } };
for (const [id, f] of Object.entries(FXLIGHT)) { f.id = id; ZONES[f.zone].em.push(f); }
/* light escaping through glazing, lighting the garden */
export const SPILLS = [
  { room: 'living', win: 'w-living-s', a: [-8.4, 1.3, 4.75], b: [-3.6, 1.3, 4.75], k: .5 }, { room: 'dining', win: 'w-dining-s', a: [-2.5, 1.3, 4.75], b: [1.5, 1.3, 4.75], k: .5 },
  { room: 'bedroom', win: 'w-bed-s', a: [-3, 4.6, 5.75], b: [1, 4.6, 5.75], k: .35 }, { room: 'media', win: 'w-media-s', a: [3.4, 4.6, 5.75], b: [7.6, 4.6, 5.75], k: .35 },
  { room: 'bedroom', win: 'w-bed-w', a: [-4.3, 4.4, 1.3], b: [-4.3, 4.4, 3.5], k: .4 }, { room: 'garage', win: 'garagedoor', a: [6, 1.4, 4.8], b: [10, 1.4, 4.8], k: .5 }, { room: 'living', win: 'w-living-w', a: [-9.3, 1.4, 1.3], b: [-9.3, 1.4, 3.3], k: .35 },
  { room: 'study', win: 'w-study-n', a: [-7, 1.6, -4.8], b: [-5, 1.6, -4.8], k: .35 }, { room: 'hall', win: 'w-hall-s', a: [2.6, 1.4, 4.8], b: [2.6, 1.8, 4.8], k: .3 },
];
/* Appliances: idle and active draw in watts, pin = where the 3D marker sits */
export const DEVICES = [
  { id: 'tv', room: 'living', name: 'Television', type: 'tv', cat: 'media', on: 140, idle: 1, pin: [-6, 1.75, -.2], def: true },
  { id: 'fire', room: 'living', name: 'Electric fireplace', type: 'fire', cat: 'climate', on: 900, idle: 1, pin: [-6.5, .5, -.1], def: false },
  { id: 'speaker', room: 'living', name: 'Sound system', type: 'speaker', cat: 'media', on: 45, idle: 3, pin: [-8.4, 1.15, .1], def: false },
  { id: 'vacuum', room: 'living', name: 'Robot vacuum', type: 'vacuum', cat: 'appliance', on: 38, idle: 3, pin: [-3.5, .2, .1], def: false },
  { id: 'fridge', room: 'kitchen', name: 'Fridge freezer', type: 'fridge', cat: 'appliance', on: 62, idle: 0, pin: [1.6, 1.6, -3.7], def: true, always: true },
  { id: 'oven', room: 'kitchen', name: 'Oven', type: 'oven', cat: 'appliance', on: 2100, idle: 1, pin: [1.5, 1.35, -2.0], def: false },
  { id: 'hob', room: 'kitchen', name: 'Induction hob', type: 'hob', cat: 'appliance', on: 1600, idle: 0, pin: [-.6, 1.05, -2.0], def: false },
  { id: 'dishwasher', room: 'kitchen', name: 'Dishwasher', type: 'dishwasher', cat: 'appliance', on: 1150, idle: 1, pin: [-1.7, .55, -3.85], def: false },
  { id: 'coffee', room: 'kitchen', name: 'Coffee machine', type: 'coffee', cat: 'appliance', on: 1300, idle: 2, pin: [.75, 1.2, -4.1], def: false },
  { id: 'wine', room: 'dining', name: 'Wine cabinet', type: 'wine', cat: 'appliance', on: 70, idle: 0, pin: [1.6, 1.1, 3.9], def: true },
  { id: 'pc', room: 'study', name: 'Workstation', type: 'pc', cat: 'media', on: 210, idle: 4, pin: [-6, 1.35, -3.8], def: true },
  { id: 'purifier', room: 'study', name: 'Air purifier', type: 'fan', cat: 'climate', on: 32, idle: 1, pin: [-8.4, .6, -1.1], def: false },
  { id: 'charger', room: 'garage', name: 'Car charger', type: 'charger', cat: 'vehicle', on: 7200, idle: 4, pin: [10.6, 1.35, -.6], def: false },
  { id: 'washer', room: 'utility', name: 'Washing machine', type: 'washer', cat: 'appliance', on: 780, idle: 1, pin: [6.35, .6, -3.8], def: false },
  { id: 'dryer', room: 'utility', name: 'Heat-pump dryer', type: 'dryer', cat: 'appliance', on: 620, idle: 1, pin: [7.05, .6, -3.8], def: false },
  { id: 'bedfan', room: 'bedroom', name: 'Ceiling fan', type: 'fan', cat: 'climate', on: 28, idle: 0, pin: [-1.1, 5.75, 2.4], def: false },
  { id: 'towel', room: 'bath', name: 'Towel warmer', type: 'heat', cat: 'climate', on: 260, idle: 0, pin: [1.75, 4.6, -3.7], def: false },
  { id: 'shower', room: 'bath', name: 'Rain shower', type: 'shower', cat: 'appliance', on: 90, idle: 0, pin: [-3.3, 5.3, -3.9], def: false },
  { id: 'stars', room: 'iris', name: 'Star projector', type: 'stars', cat: 'media', on: 8, idle: 0, pin: [8.55, 4.2, -.1], def: false },
  { id: 'projector', room: 'media', name: 'Projector', type: 'projector', cat: 'media', on: 320, idle: 1, pin: [3.4, 5.75, 3], def: false },
  { id: 'heater', room: 'terrace', name: 'Fire bowl', type: 'fire', cat: 'climate', on: 60, idle: 0, pin: [-6.6, 3.9, 1.6], def: false },
  { id: 'poolpump', room: 'garden', name: 'Pool heat pump', type: 'pool', cat: 'climate', on: 1450, idle: 5, pin: [-5.7, .1, 11.2], def: false },
  { id: 'sprinkler', room: 'garden', name: 'Garden irrigation', type: 'sprinkler', cat: 'appliance', on: 40, idle: 1, pin: [-12, .3, 13], def: false },
];
export const LOCKS = [
  { id: 'front', name: 'Front door', room: 'hall', pin: [3.62, 1.2, 4.6] }, { id: 'terrace', name: 'Terrace doors', room: 'living', win: 'w-living-s', pin: [-4.2, 1.1, 4.6] },
  { id: 'balcony', name: 'Roof terrace door', room: 'bedroom', win: 'w-bed-w', pin: [-4.1, 4.3, 1.6] }, { id: 'garage', name: 'Garage door', room: 'garage', pin: [8, 1.3, 4.6] },
];
export const CAMS = [
  { id: 'drive', name: 'Driveway', pos: [11.4, 2.95, 5.0], look: [7.6, .2, 13], fov: 62 }, { id: 'porch', name: 'Front door', pos: [2.15, 2.85, 5.35], look: [4.3, .5, 8.6], fov: 74 },
  { id: 'pool', name: 'Pool', pos: [-9.2, 3.0, 4.8], look: [-4.6, -.3, 11.6], fov: 66 }, { id: 'inside', name: 'Living room', pos: [-3.15, 2.7, 4.2], look: [-7.2, .6, 1], fov: 74 },
  { id: 'hallcam', name: 'Entrance hall', pos: [2.25, 2.72, -4.1], look: [3.7, .7, 2.6], fov: 72 }, { id: 'roof', name: 'Roof terrace', pos: [-4.25, 5.85, 4.9], look: [-7, 3.4, .4], fov: 68 },
];
