import { UPGRADES, EXPEDITIONS, MINERALS, BASE, RARE } from './config.js';
// Rules only: resources, cargo, missions, upgrades, winning and losing. Nothing here knows about rendering.
const KEY = 'regolith-save-1';
export const WRECKS = [
  { x: -165, z: 690, prop: 'wreck_descent', name: 'Descent stage', gift: 'oxygen' }, { x: 505, z: 300, prop: 'wreck_probe', name: 'Crashed orbiter', gift: 'credits' }, { x: -390, z: -230, prop: 'wreck_rover', name: 'Derelict rover', gift: 'suspension' },
  { x: 250, z: -170, prop: 'wreck_drill', name: 'Drill rig', gift: 'tires' }, { x: 760, z: -30, prop: 'wreck_cargo', name: 'Supply pod', gift: 'battery' }, { x: -830, z: 300, prop: 'wreck_station', name: 'Seismic station', gift: 'scanner' },
  { x: 40, z: -760, prop: 'wreck_cargo', name: 'Supply pod', gift: 'oxygen' }, { x: 640, z: -930, prop: 'wreck_descent', name: 'Descent stage', gift: 'battery' }, { x: -960, z: -640, prop: 'wreck_probe', name: 'Crashed orbiter', gift: 'credits' }, { x: 240, z: 930, prop: 'wreck_station', name: 'Survey station', gift: 'credits' },
];
export class Game {
  constructor(ground, on) { this.g = ground; this.on = on; this.mode = 'title'; this.set = { drain: 1, damage: 1 }; this.fresh(); this.saved = this.peek(); }
  fresh() { this.credits = 0; this.lv = { battery: 0, suspension: 0, tires: 0, scanner: 0, storage: 0, oxygen: 0 }; this.exp = 0; this.sitesDone = [[], [], [], [], []]; this.taken = {}; this.looted = {}; this.known = {}; this.rare = false; this.won = false; this.stats = { km: 0, samples: 0, time: 0, earned: 0 }; this.log = []; this.build(); this.refill(); this.cargo = []; }
  peek() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
  save() { const { credits, lv, exp, sitesDone, taken, looted, known, rare, won, stats } = this; try { localStorage.setItem(KEY, JSON.stringify({ credits, lv, exp, sitesDone, taken, looted, known, rare, won, stats })); } catch { /* private mode */ } }
  resume() { const s = this.peek(); if (!s) return false; Object.assign(this, s); this.build(); this.refill(); this.cargo = []; return true; }
  // deposits: mission sites, the rare crater floor and scattered finds, each nudged to gentle ground
  build() {
    let s = 41; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const flat = (x, z, rad = 26) => { let b = [x, z], bs = 9; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = rad * Math.sqrt(i / 40), X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, q = this.g.slope(X, Z, 2.5) + r * .002; if (q < bs) { bs = q; b = [X, Z]; } } return [...b, bs]; };
    const D = this.dep = []; EXPEDITIONS.forEach((e, i) => e.sites.forEach(([x, z, m], j) => { const [X, Z] = flat(x, z); D.push({ id: `e${i}s${j}`, x: X, z: Z, m, n: 2, exp: i, site: j }); })); { const [X, Z] = flat(RARE.x + 25, RARE.z - 15, 40); D.push({ id: 'rare', x: X, z: Z, m: 'rare', n: 1 }); }
    for (let i = 0, k = 0; i < 900 && k < 38; i++) { const x = (R() - .5) * 3000, z = 1250 - R() * 2850; const d = Math.hypot(x - BASE.x, z - BASE.z); if (d < 190 || D.some(q => (q.x - x) ** 2 + (q.z - z) ** 2 < 170 ** 2)) continue; const [X, Z, q] = flat(x, z); if (q > .30) continue; const t = d / 2400 + (R() - .5) * .25; D.push({ id: 'd' + k++, x: X, z: Z, m: t < .28 ? 'anorthosite' : t < .48 ? 'ilmenite' : t < .66 ? 'olivine' : t < .82 ? 'orange' : 'kreep', n: 1 + (R() > .5) }); }
    D.forEach(d => { d.y = this.g.height(d.x, d.z); d.left = d.n - (this.taken[d.id] ?? 0); }); this.wr = WRECKS.map((w, i) => { const [x, z] = flat(w.x, w.z, 22); return { ...w, x, z, id: 'w' + i, y: this.g.height(x, z), done: !!this.looted['w' + i] }; });
  }
  get cap() { return { battery: 1000 * UPGRADES.battery.v[this.lv.battery], oxygen: UPGRADES.oxygen.v[this.lv.oxygen], rack: UPGRADES.storage.v[this.lv.storage], scan: UPGRADES.scanner.v[this.lv.scanner] }; }
  refill() { const c = this.cap; this.battery = c.battery; this.oxygen = c.oxygen; this.hull = 100; this.warned = {}; this.useB = 1.5; this.trip = 0; }
  get expedition() { return EXPEDITIONS[this.exp]; }
  targets() { if (this.exp >= 5) return this.rare || this.cargo.some(c => c.m === 'rare') ? [] : this.dep.filter(d => d.id === 'rare'); const done = this.sitesDone[this.exp]; return this.dep.filter(d => d.exp === this.exp && !done.includes(d.site) && !this.cargo.some(c => c.exp === this.exp && c.site === d.site)); }
  next(p) { let b = null, bd = 1e9; for (const t of this.targets()) { const d = Math.hypot(t.x - p.x, t.z - p.z); if (d < bd) { bd = d; b = t; } } return b; }
  depart() { this.mode = 'drive'; this.refill(); this.cargo = []; this.lost = null; this.work = null; }
  // --- per frame while driving
  tick(dt, r, env) {
    if (this.mode !== 'drive') return; const K = 1.3, home = Math.hypot(r.pos.x - BASE.x, r.pos.z - BASE.z), sp = r.speed; this.stats.time += dt; this.stats.km += sp * dt / 1000; this.trip += sp * dt; this.home = home;
    const load = r.power * 1.12 + 130 + (env.lights ? 190 : 0) + (env.lit ? 0 : 90) + (this.work ? 420 : 0), sun = env.lit ? 210 * env.solar : 0; this.load = load; this.sun = sun; const net = (load - sun) * K / 3600 * this.set.drain; this.battery = Math.min(this.cap.battery, this.battery - net * dt); this.oxygen -= dt * this.set.drain;
    if (sp > 2) this.useB += (Math.min(.6, net / sp) - this.useB) * dt * .03; else this.useB = Math.min(this.useB, .4);
    // what the trip home will take, with a margin for detours
    this.needB = Math.max(0, home - 10) * 1.3 * Math.max(.13, this.useB); this.needO = Math.max(0, home - 10) * 1.3 / 6 * this.set.drain; const c = this.cap, W = this.warned;
    const w = (k, on, m) => { if (on && !W[k]) { W[k] = 1; this.on('warn', m); } else if (!on) W[k] = 0; }; w('b', this.battery < this.needB && home > 60, 'Battery just covers the drive home. Turn back now.'); w('o', this.oxygen < this.needO && home > 60, 'Oxygen just covers the drive home. Turn back now.'); w('b2', this.battery < c.battery * .1, 'Battery below 10%.'); w('o2', this.oxygen < 90 * this.set.drain, '90 seconds of oxygen left.'); w('h', this.hull < 30, 'Frame damage is severe. Slow down.'); w('e', Math.max(Math.abs(r.pos.x), Math.abs(r.pos.z)) > 1850, 'Radio link fading. The survey area ends here.');
    for (const e of r.events.splice(0)) this.impact(e); if (this.hull <= 0) this.lose('hull'); else if (this.oxygen <= 0) this.lose('oxygen'); else if (this.battery <= 0) this.lose('battery');
  }
  impact(e) { const v = e.v; let d = 0; if (e.t === 'hit') d = Math.max(0, v - 1.9) ** 1.55 * 1.7; else if (e.t === 'roll') d = Math.max(0, v - 1.0) ** 1.5 * 3.4; else if (e.t === 'scrape') d = Math.max(0, v - 1.8) ** 1.5 * 2.0; else if (e.t === 'bottom') d = Math.max(0, v - 2.5) ** 1.5 * 1.7; d *= this.set.damage; if (d > .4) { this.hull = Math.max(0, this.hull - d); this.on('damage', { d, v, t: e.t }); } else if (e.t !== 'land' || v > 1) this.on('thud', { v, t: e.t }); }
  lose(why) { this.mode = 'over'; this.lost = why; this.work = null; this.on('over', why); }
  near(p) { let b = null, bd = 6.2; for (const d of this.dep) if (d.left > 0) { const q = Math.hypot(d.x - p.x, d.z - p.z) - (d.m === 'rare' ? 1.6 : 0); if (q < bd) { bd = q; b = { k: 'dep', o: d }; } } for (const w of this.wr) if (!w.done) { const q = Math.hypot(w.x - p.x, w.z - p.z) - 1.6; if (q < bd) { bd = q; b = { k: 'wreck', o: w }; } } if (Math.hypot(p.x - BASE.x, p.z - BASE.z) < 7) b = { k: 'dock' }; return b; }
  // hold to work; returns progress 0..1
  act(dt, held, near, sp) {
    if (!near) { this.work = null; return 0; } if (near.k === 'dock') { this.work = null; if (held && sp < 1.2) this.dock(); return 0; } const full = near.k === 'dep' && this.cargo.length >= this.cap.rack; if (!held || sp > .5 || full) { this.work = null; return 0; }
    if (!this.work || this.work.o !== near.o) this.work = { o: near.o, k: near.k, t: 0, T: near.k === 'dep' ? near.o.m === 'rare' ? 6 : 3.6 : 3 }; this.work.t += dt; const f = this.work.t / this.work.T; if (f >= 1) { const w = this.work; this.work = null; w.k === 'dep' ? this.collect(w.o) : this.loot(w.o); return 0; } return f;
  }
  collect(d) { d.left--; const m = MINERALS[d.m]; this.cargo.push({ m: d.m, id: d.id, exp: d.exp, site: d.site, value: Math.round(m.value * (1 + Math.min(.6, Math.hypot(d.x - BASE.x, d.z - BASE.z) / 4000))), color: m.color }); this.known[d.id] = 1; this.stats.samples++; this.on('sample', { d, m }); if (this.targets().length === 0 && (d.exp === this.exp || d.id === 'rare')) this.on('say', 'All samples aboard. Bring them home.'); }
  loot(w) { w.done = true; this.looted[w.id] = 1; const c = this.cap; let t; if (w.gift === 'oxygen') { this.oxygen = Math.min(c.oxygen, this.oxygen + c.oxygen * .45); t = 'Oxygen canister: +45% supply'; } else if (w.gift === 'battery') { this.battery = Math.min(c.battery, this.battery + c.battery * .45); this.hull = Math.min(100, this.hull + 20); t = 'Charged cells and spares: +45% battery, +20 frame'; } else if (w.gift === 'credits') { this.credits += 180; t = 'Data core recovered: +180 credits'; } else { const k = w.gift; if (this.lv[k] < 3) { this.lv[k]++; t = `${UPGRADES[k].name} upgraded: ${UPGRADES[k].text[this.lv[k]].toLowerCase()}`; this.on('levels'); } else { this.credits += 260; t = 'Spare parts sold: +260 credits'; } } this.on('loot', { w, t }); }
  dock() {
    const rep = { items: this.cargo, sum: this.cargo.reduce((s, c) => s + c.value, 0), bonus: 0, repair: 0, done: null }; for (const c of this.cargo) { this.taken[c.id] = (this.taken[c.id] ?? 0) + 1; if (c.exp !== undefined && !this.sitesDone[c.exp].includes(c.site)) this.sitesDone[c.exp].push(c.site); if (c.m === 'rare') { this.rare = true; rep.rare = true; } }
    rep.repair = Math.min(Math.round((100 - this.hull) * 1.2), Math.floor((rep.sum + this.credits) * .4)); while (this.exp < 5 && this.sitesDone[this.exp].length >= EXPEDITIONS[this.exp].sites.length) { rep.done = this.exp; rep.bonus += 150 + this.exp * 70; this.exp++; } const gain = rep.sum + rep.bonus - rep.repair; this.credits = Math.max(0, this.credits + gain); this.stats.earned += Math.max(0, gain); rep.trip = this.trip; this.cargo = []; this.refill(); this.report = rep; this.mode = 'dock'; const win = this.exp >= 5 && this.rare && !this.won; if (win) this.won = true; this.save(); this.on('dock', rep); if (win) { this.mode = 'won'; this.on('won'); }
  }
  buy(k) { const u = UPGRADES[k], l = this.lv[k]; if (l >= 3 || this.credits < u.costs[l]) return false; this.credits -= u.costs[l]; this.lv[k]++; this.refill(); this.save(); this.on('levels'); return true; }
}
