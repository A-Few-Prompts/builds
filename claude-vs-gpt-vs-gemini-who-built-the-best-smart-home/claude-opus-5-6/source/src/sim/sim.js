import { ROOMS, ROOM, FIXTURES, DEVICES, WINDOWS, LOCKS, CAMS } from '../world/plan.js';
import { clamp, lerp, smooth, rng, fmtTime } from '../util.js';
export const INDOOR = ROOMS.filter(r => !r.out).map(r => r.id);
export const DEV = Object.fromEntries(DEVICES.map(d => [d.id, d])), FIX = Object.fromEntries(FIXTURES.map(f => [f.id, f]));
export const PEOPLE = [{ id: 'mara', name: 'Mara' }, { id: 'theo', name: 'Theo' }, { id: 'iris', name: 'Iris' }];
export const TARIFF = { buy: .28, sell: .11 }; /* simulated prices, per kWh */
export const CATS = [['climate', 'Heating and cooling'], ['lighting', 'Lighting'], ['appliance', 'Appliances'], ['media', 'Media and office'], ['vehicle', 'Car charging'], ['base', 'Always on']];
export const MODES = {
  home: { name: 'Home', hint: 'Comfortable defaults for the time of day' }, away: { name: 'Away', hint: 'Lights off, everything locked, 17° setback' }, sleep: { name: 'Sleep', hint: 'Blinds down, doors locked, bedrooms cooler' },
  entertain: { name: 'Entertain', hint: 'Media room and living room set for the evening' }, eco: { name: 'Save energy', hint: 'Dimmer lights, gentler climate, idle devices off' },
};
export const WEATHER_BASE = 14.2;
/* ---- sun ---- */
const LAT = 41 * Math.PI / 180, DEC = -.5 * Math.PI / 180, NOON = 12.85 * 60;
export function sun(min) { const h = (min - NOON) / 1440 * Math.PI * 2, s = Math.sin(LAT) * Math.sin(DEC) + Math.cos(LAT) * Math.cos(DEC) * Math.cos(h), alt = Math.asin(s); const E = -Math.cos(DEC) * Math.sin(h), So = Math.sin(LAT) * Math.cos(DEC) * Math.cos(h) - Math.cos(LAT) * Math.sin(DEC); return { alt: alt * 57.2958, dir: [E, s, So] }; }
export const SUNRISE = (() => { for (let m = 300; m < 600; m++) if (sun(m).alt > -.8) return m; })(), SUNSET = (() => { for (let m = 1300; m > 900; m--) if (sun(m).alt > -.8) return m; })();
const cloud = (m) => .86 + .14 * Math.sin(m * .021 + 1) * Math.sin(m * .053) - .22 * smooth(.6, 1, Math.sin(m * .013 + 2.2));
export const solarAt = (m) => { const a = sun(m).alt; return a <= 0 ? 0 : 6200 * Math.pow(Math.sin(a / 57.2958), 1.12) * 1.12 * cloud(m); };
export const outdoorAt = (m) => WEATHER_BASE + 5.2 * Math.sin((m - 560) / 1440 * Math.PI * 2);

/* ---- state ---- */
export const S = { time: 18 * 60 + 34, day: 0, speed: 20, paused: false, mode: 'home', modeAt: 0, theme: 'auto', rooms: {}, fix: {}, dev: {}, locks: {}, windows: {}, cams: {}, people: [], armed: false, log: [], outdoor: 16, sun: null, power: { use: 0, solar: 0, grid: 0, batt: 0, cats: {} }, soc: 71, today: { use: new Float32Array(288), solar: new Float32Array(288), grid: new Float32Array(288), cats: CATS.map(() => new Float32Array(288)) }, week: [], routines: [], overlay: 'none' };
for (const r of ROOMS) S.rooms[r.id] = { level: .8, cct: 2900, blinds: 0, temp: 21, target: 21, hvac: 'idle', occ: 0, seen: 999, motion: 0 };
for (const f of FIXTURES) S.fix[f.id] = { on: false };
for (const d of DEVICES) S.dev[d.id] = { on: !!d.def, since: 0 };
for (const w of WINDOWS) S.windows[w.id] = { open: false };
for (const l of LOCKS) S.locks[l.id] = { locked: true, open: false };
for (const c of CAMS) S.cams[c.id] = { on: true };
S.dev.oven.temp = 190; S.dev.charger.limit = 80; S.car = { soc: 58, home: true };
S.people = PEOPLE.map(p => ({ ...p, spot: 'home', away: false, room: null }));
const subs = new Set(); export const onChange = (f) => (subs.add(f), () => subs.delete(f)); export const emit = (w = 'state', d) => { for (const f of subs) f(w, d); };
export function log(text, kind = 'info') { S.log.unshift({ t: S.time, day: S.day, text, kind }); if (S.log.length > 60) S.log.pop(); emit('log', { text, kind }); }

/* ---- commands: each one changes state, the 3D house follows ---- */
export const fixturesOf = (r) => FIXTURES.filter(f => f.room === r), devicesOf = (r) => DEVICES.filter(d => d.room === r), windowsOf = (r) => WINDOWS.filter(w => w.r === r);
export const roomLit = (r) => fixturesOf(r).some(f => S.fix[f.id].on) && S.rooms[r].level > .005;
export const cmd = {
  fixture(id, on) { S.fix[id].on = on ?? !S.fix[id].on; if (S.fix[id].on && S.rooms[FIX[id].room].level < .02) S.rooms[FIX[id].room].level = .5; emit(); },
  roomLight(r, on) { const L = fixturesOf(r); on ??= !roomLit(r); L.forEach(f => S.fix[f.id].on = on); if (on && S.rooms[r].level < .05) S.rooms[r].level = .7; emit(); },
  level(r, v) { S.rooms[r].level = clamp(v); if (v > .005 && !fixturesOf(r).some(f => S.fix[f.id].on)) fixturesOf(r).forEach(f => S.fix[f.id].on = true); emit(); },
  cct(r, k) { S.rooms[r].cct = clamp(k, 2200, 6500); emit(); },
  target(r, t) { S.rooms[r].passive = false; S.rooms[r].target = clamp(Math.round(t * 2) / 2, 14, 28); emit(); },
  blinds(r, v) { S.rooms[r].blinds = clamp(v); emit(); },
  window(id, open) { S.windows[id].open = open ?? !S.windows[id].open; const l = LOCKS.find(l => l.win === id); if (l) { S.locks[l.id].open = S.windows[id].open; if (S.windows[id].open) S.locks[l.id].locked = false; } emit(); },
  device(id, on) { const d = S.dev[id]; if (DEV[id].always) return; on ??= !d.on; if (d.on !== on) { d.on = on; d.since = S.time; } emit(); },
  lock(id, locked) { const L = S.locks[id], def = LOCKS.find(l => l.id === id); locked ??= !L.locked; L.locked = locked; if (locked && L.open) { L.open = false; if (def.win) S.windows[def.win].open = false; } emit(); },
  door(id, open) { const L = S.locks[id], def = LOCKS.find(l => l.id === id); open ??= !L.open; if (open) L.locked = false; L.open = open; if (def.win) S.windows[def.win].open = open; emit(); },
  cam(id, on) { S.cams[id].on = on ?? !S.cams[id].on; emit(); },
  mode(id, by) { applyMode(id, by); },
};
export const LIVE = ['home', 'eco', 'entertain'];
function lightsBy(fn) { for (const f of FIXTURES) S.fix[f.id].on = !!fn(f.id, f); }
const evening = () => S.sun.alt < 3 || S.time < SUNRISE;
export function applyMode(id, by = 'you', quiet = false) {
  const lit0 = FIXTURES.filter(f => S.fix[f.id].on).length; S.mode = id; S.modeAt = S.time; S.sun ||= sun(S.time); const R = S.rooms, dark = evening(), lockAll = () => LOCKS.forEach(l => cmd.lock(l.id, true));
  const off = (...ids) => ids.forEach(d => { S.dev[d].on = false; }), on = (...ids) => ids.forEach(d => { S.dev[d].on = true; });
  if (id === 'home') {
    const day = !dark; lightsBy((k) => dark ? !['living-ceiling', 'garage-tubes', 'utility-ceiling', 'bath-ceiling', 'media-cove', 'iris-string', 'bedroom-cove', 'study-ceiling'].includes(k) : ['kitchen-under'].includes(k));
    for (const r of INDOOR) { R[r].level = dark ? .78 : .7; R[r].cct = dark ? 2800 : 4000; R[r].target = ({ bedroom: 19.5, garage: 15, utility: 18, bath: 22.5, media: 20 })[r] ?? 21; R[r].blinds = 0; } R.terrace.level = .8; R.garden.level = .8; on('tv', 'pc'); if (!dark) off('tv'); off('projector', 'fire', 'heater', 'speaker', 'stars'); S.armed = false;
  } else if (id === 'away') {
    lightsBy((k) => dark && ['garden-porch', 'garden-path'].includes(k)); R.garden.level = .6; for (const r of INDOOR) { R[r].target = r === 'garage' ? 14 : 17; R[r].blinds = .85; } R.living.blinds = .7; DEVICES.forEach(d => { if (!d.always && !['charger', 'wine'].includes(d.id)) S.dev[d.id].on = false; }); on('vacuum'); WINDOWS.forEach(w => S.windows[w.id].open = false); lockAll(); S.armed = true;
  } else if (id === 'sleep') {
    lightsBy((k) => ['iris-string', 'garden-path', 'hall-stair', 'bedroom-l'].includes(k)); R.iris.level = .25; R.hall.level = .18; R.garden.level = .35; R.bedroom.level = .22; for (const r of INDOOR) { R[r].cct = 2300; R[r].target = ({ bedroom: 18, iris: 18.5, garage: 14 })[r] ?? 18; R[r].blinds = 1; } DEVICES.forEach(d => { if (!d.always && !['charger', 'wine'].includes(d.id)) S.dev[d.id].on = false; }); on('stars', 'dishwasher'); WINDOWS.forEach(w => S.windows[w.id].open = false); lockAll(); S.armed = true;
  } else if (id === 'entertain') {
    lightsBy((k) => ['living-lamp', 'living-shelf', 'kitchen-under', 'kitchen-pendants', 'dining-pendant', 'media-cove', 'media-sconce', 'hall-pendant', 'hall-stair', 'landing-wall', 'terrace-festoon', 'garden-pool', 'garden-trees', 'garden-path', 'garden-porch'].includes(k)); for (const r of ['living', 'dining', 'kitchen']) { R[r].level = .5; R[r].cct = 2500; R[r].target = 21.5; } R.media.level = .3; R.media.cct = 2300; R.media.blinds = 1; R.media.target = 21; R.living.blinds = 0; R.terrace.level = 1; R.garden.level = 1; on('fire', 'speaker', 'projector', 'heater', 'poolpump'); off('tv', 'vacuum'); S.armed = false;
  } else if (id === 'eco') {
    lightsBy((k) => dark && ['living-lamp', 'kitchen-pendants', 'dining-pendant', 'hall-stair', 'iris-cloud', 'study-desk', 'garden-porch'].includes(k)); for (const r of INDOOR) { R[r].level = .45; R[r].cct = 2700; R[r].target = r === 'garage' ? 14 : 19; R[r].blinds = dark ? .8 : 0; } R.garden.level = .4; off('fire', 'tv', 'projector', 'poolpump', 'towel', 'heater', 'charger', 'dryer', 'wine', 'purifier', 'speaker'); WINDOWS.forEach(w => S.windows[w.id].open = false); S.armed = false;
  }
  for (const r of INDOOR) R[r].passive = true; setSpots(); if (!quiet) { const lit = FIXTURES.filter(f => S.fix[f.id].on).length; const text = { home: 'Home mode on. Comfort settings restored.', away: `Away mode on. ${lit0} lights off, 4 doors locked, heating set back to 17°.`, sleep: 'Sleep mode on. Blinds down, doors locked, bedrooms easing to 18°.', entertain: 'Entertain mode on. Media room dimmed, fire and terrace lights lit.', eco: `Save energy mode on. ${lit} lights at 45%, heating at 19°, idle devices off.` }[id]; log(text, 'mode'); } emit('mode', id);
}

/* ---- people: a simple daily timetable, overridden by house modes ---- */
const PLAN = {
  mara: [[0, 'bedL'], [405, 'shower'], [430, 'vanity'], [445, 'cook'], [485, 'dine1'], [505, 'desk'], [735, 'cook'], [765, 'dine1'], [790, 'desk'], [1050, 'cook'], [1115, 'dine1'], [1160, 'sofa1'], [1335, 'vanity'], [1360, 'bedL']],
  theo: [[0, 'bedR'], [425, 'vanity'], [455, 'dine2'], [488, 'away'], [1045, 'laundry'], [1070, 'sofa2'], [1115, 'dine2'], [1160, 'media1'], [1260, 'terrace'], [1350, 'bedR']],
  iris: [[0, 'bedI'], [438, 'dine3'], [486, 'away'], [930, 'deskI'], [1005, 'playI'], [1060, 'counter'], [1115, 'dine3'], [1160, 'media2'], [1200, 'playI'], [1230, 'bedI']],
};
export function setSpots() { for (const p of S.people) { let s = 'bedL'; for (const [t, k] of PLAN[p.id]) if (S.time >= t) s = k; if (S.mode === 'away') s = 'away'; else if (S.mode === 'sleep') s = { mara: 'bedL', theo: 'bedR', iris: 'bedI' }[p.id]; else if (S.mode === 'entertain') s = { mara: 'media1', theo: 'media3', iris: 'media2' }[p.id]; p.spot = s; } }

/* ---- routines ---- */
export const TRIGGERS = { time: 'At a time', sunset: 'At sunset', sunrise: 'At sunrise', leave: 'When everyone leaves', arrive: 'When someone comes home', empty: 'When a room is empty for 10 minutes', hot: 'When it is warmer than 24° in a room', dark: 'When solar output drops below 200 W' };
let rid = 1; const mkR = (name, on, trigger, actions) => ({ id: 'r' + rid++, name, on, trigger, actions, last: null });
export const defaultRoutines = () => [
  mkR('Good morning', true, { type: 'time', at: 400 }, [{ type: 'mode', v: 'home' }, { type: 'blinds', room: 'all', v: 0 }, { type: 'climate', room: 'bath', v: 23 }, { type: 'device', id: 'coffee', v: true }, { type: 'device', id: 'towel', v: true }]),
  mkR('Sunset lights', true, { type: 'sunset' }, [{ type: 'light', room: 'garden', v: .8 }, { type: 'light', room: 'terrace', v: .8 }, { type: 'light', room: 'hall', v: .7 }]),
  mkR('Bedtime for Iris', true, { type: 'time', at: 1225 }, [{ type: 'blinds', room: 'iris', v: 1 }, { type: 'light', room: 'iris', v: .2 }, { type: 'device', id: 'stars', v: true }]),
  mkR('House asleep', true, { type: 'time', at: 1380 }, [{ type: 'mode', v: 'sleep' }]),
  mkR('Last one out', true, { type: 'leave' }, [{ type: 'mode', v: 'away' }]),
  mkR('Study lights off when empty', false, { type: 'empty', room: 'study' }, [{ type: 'light', room: 'study', v: 0 }]),
  mkR('Charge the car overnight', true, { type: 'time', at: 60 }, [{ type: 'device', id: 'charger', v: true }]),
];
export function actionText(a) { const rn = (r) => r === 'all' ? 'every room' : ROOM[r].name.toLowerCase().replace("iris's", "Iris's"); switch (a.type) { case 'mode': return `Switch to ${MODES[a.v].name} mode`; case 'light': return a.v > 0 ? `Lights in ${rn(a.room)} at ${Math.round(a.v * 100)}%` : `Lights off in ${rn(a.room)}`; case 'blinds': return `${a.v > .5 ? 'Lower' : 'Raise'} blinds in ${rn(a.room)}`; case 'climate': return `Set ${rn(a.room)} to ${a.v}°`; case 'lock': return a.v ? 'Lock every door' : 'Unlock the front door'; case 'device': return `Turn ${a.v ? 'on' : 'off'} ${DEV[a.id].name.toLowerCase()}`; } }
export function triggerText(t) { switch (t.type) { case 'time': return `Every day at ${fmtTime(t.at)}`; case 'sunset': return `At sunset, ${fmtTime(SUNSET)}`; case 'sunrise': return `At sunrise, ${fmtTime(SUNRISE)}`; case 'leave': return 'When everyone leaves'; case 'arrive': return 'When someone comes home'; case 'empty': return `When ${ROOM[t.room].name.toLowerCase()} is empty for 10 min`; case 'hot': return `When ${ROOM[t.room].name.toLowerCase()} is above 24°`; case 'dark': return 'When solar drops below 200 W'; } }
export function runRoutine(r, why = 'ran') { const rooms = (x) => x === 'all' ? INDOOR : [x]; for (const a of r.actions) { if (a.type === 'mode') applyMode(a.v, r.name, true); if (a.type === 'light') rooms(a.room).forEach(q => { S.rooms[q].level = a.v || S.rooms[q].level; fixturesOf(q).forEach(f => S.fix[f.id].on = a.v > 0); }); if (a.type === 'blinds') rooms(a.room).forEach(q => S.rooms[q].blinds = a.v); if (a.type === 'climate') rooms(a.room).forEach(q => { S.rooms[q].target = a.v; S.rooms[q].passive = false; }); if (a.type === 'lock') a.v ? LOCKS.forEach(l => cmd.lock(l.id, true)) : cmd.lock('front', false); if (a.type === 'device') cmd.device(a.id, a.v); } r.last = S.time; log(`${r.name} ${why}. ${actionText(r.actions[0])}${r.actions.length > 1 ? ` and ${r.actions.length - 1} more` : ''}.`, 'routine'); emit('routine', r); }
const KEY = 'lintel-routines-v1'; export function saveRoutines() { try { localStorage.setItem(KEY, JSON.stringify(S.routines.map(({ last, ...r }) => r))); } catch { } }
export function loadRoutines() { try { const j = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(j) && j.every(r => r.name && r.trigger && Array.isArray(r.actions) && r.actions.length)) { S.routines = j.map(r => ({ ...r, id: 'r' + rid++, last: null })); return; } } catch { } S.routines = defaultRoutines(); }
export function addRoutine(r) { S.routines.push({ ...r, id: 'r' + rid++, last: null }); saveRoutines(); emit('routine'); }
let wasHome = true; const hotSent = {};
function checkRoutines(t0, t1) { const hit = (m) => m > t0 && m <= t1; const home = S.people.some(p => !p.away); for (const r of S.routines) { if (!r.on) continue; const t = r.trigger; let go = false; if (t.type === 'time') go = hit(t.at); if (t.type === 'sunset') go = hit(SUNSET); if (t.type === 'sunrise') go = hit(SUNRISE); if (t.type === 'leave') go = wasHome && !home && S.mode !== 'away'; if (t.type === 'arrive') go = !wasHome && home; if (t.type === 'empty') { const q = S.rooms[t.room]; if (q.occ) r.arm = true; go = r.arm && !q.occ && q.seen > 10; if (go) r.arm = false; } if (t.type === 'hot') { const h = S.rooms[t.room].temp > 24; go = h && !hotSent[r.id]; hotSent[r.id] = h; } if (t.type === 'dark') go = solarAt(t0) >= 200 && solarAt(t1) < 200; if (go) runRoutine(r); } wasHome = home; }

/* ---- energy ---- */
export function devWatts(id) { const d = DEV[id], s = S.dev[id]; if (!s.on) return d.idle; if (id === 'fridge') return 38 + 62 * (Math.sin(S.time * .11) > .1 ? 1 : 0); if (id === 'charger') return S.car.home && S.car.soc < s.limit ? d.on : d.idle; if (id === 'vacuum') return d.on; return d.on; }
export const fixWatts = (id) => S.fix[id].on ? FIX[id].w * (.06 + .94 * S.rooms[FIX[id].room].level) : 0;
export const hvacWatts = (r) => S.rooms[r].hvac === 'idle' ? 0 : ({ living: 420, dining: 260, kitchen: 260, media: 380, bedroom: 360, garage: 220 })[r] ?? 230;
export const roomWatts = (r) => fixturesOf(r).reduce((a, f) => a + fixWatts(f.id), 0) + devicesOf(r).reduce((a, d) => a + devWatts(d.id), 0) + (ROOM[r].out ? 0 : hvacWatts(r));
function power() { const c = Object.fromEntries(CATS.map(([k]) => [k, 0])); for (const f of FIXTURES) c.lighting += fixWatts(f.id); for (const d of DEVICES) c[d.cat] += devWatts(d.id); for (const r of INDOOR) c.climate += hvacWatts(r); c.base = 165; const use = Object.values(c).reduce((a, b) => a + b, 0), solar = solarAt(S.time); let net = solar - use, batt = 0; if (net > 0 && S.soc < 99.5) batt = Math.min(net, 5000); else if (net < 0 && S.soc > 12) batt = -Math.min(-net, 5000); S.power = { use, solar, batt, grid: net - batt, cats: c }; }
/* Plausible day used to pre-fill the charts, before real simulated readings replace it */
function profile(m, seed = 0) { const g = (c, w, a) => a * Math.exp(-(((m - c) / w) ** 2)); const r = Math.sin(m * .37 + seed) * .5 + Math.sin(m * .093 + seed * 2) * .5; const dark = m < SUNRISE || m > SUNSET; return { climate: 260 + g(420, 55, 900) + g(1090, 110, 650) + 90 * r, lighting: (dark && m > 390 && m < 1390 ? 260 : 0) + g(1200, 120, 90) + 14, appliance: 60 + g(455, 22, 1500) + g(765, 24, 900) + g(1085, 38, 2500) + g(600 + seed * 30, 34, 620) + 40 * r, media: 30 + (m > 505 && m < 1050 ? 200 : 0) + g(1230, 80, 330), vehicle: m > 60 && m < 60 + 110 ? 7200 : 4, base: 165 }; }
export function prefill() { for (let i = 0; i < 288; i++) { const p = profile(i * 5); let s = 0; CATS.forEach(([k], c) => { const v = Math.max(0, p[k]); S.today.cats[c][i] = v; s += v; }); S.today.use[i] = s; S.today.solar[i] = solarAt(i * 5); } const r = rng(12), N = ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed']; S.week = N.map((d, i) => ({ d, use: 21 + r() * 9 + (i === 1 || i === 2 ? 4 : 0), solar: 17 + r() * 14 })); }
export const kwh = (a, to = 288) => { let s = 0; for (let i = 0; i < to; i++) s += a[i]; return s / 12000; };

/* ---- tick ---- */
let lastSlot = -1;
export function tick(dt) {
  const mins = S.paused ? 0 : dt * S.speed / 60, t0 = S.time; let t1 = t0 + mins;
  if (mins > 0) { checkRoutines(t0, t1); if (t1 >= 1440) { S.day++; checkRoutines(-1, t1 - 1440); t1 -= 1440; const u = kwh(S.today.use), s = kwh(S.today.solar); S.week.push({ d: ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'][(S.day - 1) % 7], use: u, solar: s }); S.week.shift(); } S.time = t1; }
  S.sun = sun(S.time); S.outdoor = outdoorAt(S.time); setSpots();
  /* rooms drift toward outdoors; heating and cooling push back. A minimum rate keeps changes visible in real time. */
  const k = Math.max(mins, S.paused ? 0 : dt * .05); for (const id of INDOOR) { const r = S.rooms[id]; const openW = windowsOf(id).some(w => S.windows[w.id].open), sunny = S.sun.alt > 4 && ['living', 'dining', 'bedroom', 'media'].includes(id) ? (1 - r.blinds) * .004 : 0; const d = r.target - r.temp; if (r.hvac === 'idle') { if (d > .35) r.hvac = 'heating'; else if (d < -.7 && (!r.passive || r.temp > 25.5)) r.hvac = 'cooling'; } else if (r.hvac === 'cooling' && r.passive && r.temp < 25) r.hvac = 'idle'; if ((r.hvac === 'heating' && d <= .02) || (r.hvac === 'cooling' && d >= -.02)) r.hvac = 'idle'; if (openW && r.hvac !== 'idle' && Math.abs(d) < 3) { } r.temp += k * ((S.outdoor - r.temp) * (openW ? .014 : .0011) + sunny + (r.hvac === 'heating' ? .07 : r.hvac === 'cooling' ? -.07 : 0) + (r.occ ? .0008 : 0)); if (r.occ) r.seen = 0; else r.seen += mins; }
  power(); const p = S.power; S.soc = clamp(S.soc + p.batt * mins / 60 / 13500 * 100, 0, 100); if (S.dev.charger.on && S.car.home && S.car.soc < S.dev.charger.limit) S.car.soc = Math.min(S.dev.charger.limit, S.car.soc + 7.2 * mins / 60 / 75 * 100);
  for (const id of ['coffee', 'dishwasher', 'washer', 'dryer', 'shower', 'vacuum']) { const d = S.dev[id], len = { coffee: 6, dishwasher: 95, washer: 70, dryer: 80, shower: 14, vacuum: 50 }[id]; if (d.on) { d.run = (d.run || 0) + mins; d.left = Math.max(0, len - d.run); if (d.run >= len) { d.on = false; d.run = 0; log(`${DEV[id].name} finished.`); emit(); } } else d.run = 0; }
  const slot = Math.floor(S.time / 5); if (slot !== lastSlot && mins > 0) { const T = S.today; T.use[slot] = p.use; T.solar[slot] = p.solar; CATS.forEach(([c], i) => T.cats[i][slot] = p.cats[c]); lastSlot = slot; emit('slot'); }
}
export function setTime(m) { S.time = ((m % 1440) + 1440) % 1440; S.sun = sun(S.time); S.jump = true; lastSlot = Math.floor(S.time / 5); setSpots(); emit('time'); }
export function init() { S.sun = sun(S.time); prefill(); loadRoutines(); applyMode('home', '', true); for (const r of INDOOR) S.rooms[r].temp = S.rooms[r].target + (r === 'living' ? -.6 : r === 'media' ? .4 : (r.length % 3) * .1 - .1); S.log.push({ t: 1045, day: 0, text: 'Theo and Iris came home.', kind: 'info' }, { t: 930, day: 0, text: 'Motion on the driveway. Delivery van.', kind: 'info' }, { t: 488, day: 0, text: 'Good morning ran. Blinds raised in every room.', kind: 'routine' }); power(); }
