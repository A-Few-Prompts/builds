// Session layer: applies edits to a running simulation, records them by step number, runs trials and replays them.
import { Sim, DT, ENV_DEFAULTS } from './sim.js';
import { USER_DEFAULTS } from './controller.js';
import { Nav } from './nav.js';
import { applyDoc, DOC_OPS, clone, part, subtree } from './edit.js';
import { defaultCourse } from './terrain.js';
import { challenge, pathOf } from './challenges.js';
import { PART } from './parts.js';
import { rng, len, add, sub, mul, qirot, cross, clamp, R2D } from './math.js';

const VIEW_KEYS = new Set(['parent', 'pos', 'quat', 'joints', 'mass', 'com', 'body', 'len', 'rg2', 'tip', 'axis', 'lo', 'hi', 'tau', 'spd', 'stiff', 'arm', 'spin', 'dis', 'lock', 'kind', 'r', 'pts', 'mu', 'flat']);
export class World {
  constructor(mj) { this.sim = new Sim(mj); this.nav = new Nav(); this.morphs = []; this.trial = null; this.results = []; this.hooks = {}; }
  reset(o = {}) {
    this.doc = clone(o.doc || this.doc); this.course = clone(o.course || this.course || defaultCourse()); this.seed = o.seed ?? this.seed ?? 42; this.morphs = []; this.prev = o.prevDoc || null;
    this.sim.user = { ...USER_DEFAULTS, ...(o.user || this.sim.user) }; this.sim.env = { ...ENV_DEFAULTS, ...(o.env || this.sim.env) }; this.nav.speed = this.sim.user.speed; this.nav.done = false; this.nav.s = 0; this.sim.goal = { vx: this.sim.user.speed, vy: 0, wz: 0 };
    this.start = o.start || { x: 0, y: 0, yaw: 0 }; this.sim.load(this.doc, this.course, this.start); this.sim.goal = { vx: 0, vy: 0, wz: 0 };
    this.rec = { v: 1, seed: this.seed, doc: clone(this.doc), course: clone(this.course), user: { ...this.sim.user }, env: { ...this.sim.env }, start: this.start, nav: { mode: this.nav.mode, path: this.nav.path, loop: !!this.nav.loop, target: this.nav.target }, trial: null, events: [] };
    this.devMax = 0; this.series = []; this.play = null; this.trial = null; this.audit = { imp: 0, grav: 0, vz0: this.pz(), tauMax: 0, jump: 0, vmax: 0, keys: this.checkView(), pushN: 0 }; this.obs = this.course.obstacles.map(() => false); this.marks = []; this.hooks.rebuilt?.(true); return this;
  }
  pz() { return (this.sim.ctl.vcom?.[2] || 0) * this.sim.ctl.mass; }
  checkView() { const bad = new Set(), walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') for (const k in o) { if (!VIEW_KEYS.has(k)) bad.add(k); walk(o[k]); } else if (typeof o === 'string') bad.add('text:' + o); }; walk(this.sim.view0); return [...bad]; }
  // ------------------------------------------------ edits
  apply(op, fromReplay) {
    if (this.play && !fromReplay) this.play = null; // touching anything during a replay takes over control
    const sim = this.sim, live = sim.n > 0; let err = null, o = clone(op);
    if (DOC_OPS.has(o.op)) { const d = clone(this.doc), before = this.audit && this.pz(); err = applyDoc(d, o); if (err) return { err }; try { this.doc = d; sim.edit(d); } catch (e) { this.doc = sim.doc; return { err: e.message }; } this.afterEdit(before); if (live && ['detach', 'add', 'assembly', 'remove'].includes(o.op)) sim.disturb(o.op); }
    else if (o.op === 'loadDoc') { const before = this.pz(); try { const d = clone(o.doc); sim.edit(d); this.doc = d; } catch (e) { return { err: e.message }; } this.afterEdit(before); }
    else if (o.op === 'morph') { const p = part(this.doc, o.id); if (!p) return { err: 'Part not found.' }; const from = {}; for (const k in o.p) from[k] = p.p[k] ?? PART[p.type].p[k]; this.morphs = this.morphs.filter((m) => m.id !== o.id); this.morphs.push({ id: o.id, from, to: o.p, t0: sim.time, dur: o.dur || 0.6, k: 0 }); if (live && !this.morphs.some((m) => m.marked)) { sim.disturb('resize'); this.morphs[0].marked = true; } }
    else if (o.op === 'motor' || o.op === 'lock') { const p = part(this.doc, o.id); if (!p) return { err: 'Part not found.' }; const key = o.op === 'motor' ? 'off' : 'lock', n = (p.p.axes || PART[p.type].p.axes || [0]).length, a = p.p[key] ? p.p[key].slice() : Array(n).fill(false); a[o.k] = o.op === 'motor' ? !o.on : !!o.on; p.p[key] = a; const b = this.pz(); sim.edit(this.doc); this.afterEdit(b); if (live && a[o.k]) sim.disturb(o.op === 'motor' ? 'motor off' : 'joint lock'); }
    else if (o.op === 'push') { let link = 0, at = null; if (o.id) { link = sim.graph.links.findIndex((l) => l.key === o.id && l.root === 0); at = o.at; if (link < 0) { link = 0; at = null; } } sim.push(o.J, o.dur || 0.1, link, at, 'push'); this.audit.pushN += o.J[2]; }
    else if (o.op === 'course') { const b = this.pz(); this.course = clone(o.course); sim.edit(this.doc, this.course); this.obs = this.course.obstacles.map((q, i) => this.obs[i] || false); this.afterEdit(b, true); }
    else if (o.op === 'sculpt') sim.terrain.sculpt(o.x, o.y, o.r, o.amt);
    else if (o.op === 'tile') { const m = sim.terrain.movers[o.i]; if (m) m.hold = o.z; }
    else if (o.op === 'user') { Object.assign(sim.user, o.v); this.nav.speed = sim.user.speed; sim.ctl.dirty = true; }
    else if (o.op === 'env') { Object.assign(sim.env, o.v); const b = this.pz(); sim.edit(this.doc); this.afterEdit(b); }
    else if (o.op === 'keys') this.nav.keys = { ...o.v };
    else if (o.op === 'nav') { this.nav.mode = o.mode; if (o.path) this.nav.setPath(o.path, o.loop); if (o.target !== undefined) this.nav.target = o.target; }
    else if (o.op === 'tip') { const was = sim.ctl.manual; sim.ctl.manual = o.i === null ? null : { i: o.i, p: o.p, link: o.link }; if ((was?.i ?? -1) !== (o.i ?? -1)) sim.ctl.dirty = true; }
    else return { err: 'Unknown operation' };
    this.rec.events.push({ n: sim.n, op: clone(op) }); if (!['keys', 'user', 'tip', 'nav', 'sculpt', 'course', 'env'].includes(o.op) && live) this.marks.push({ t: sim.time, op: o.op, x: sim.S.com[0], y: sim.S.com[1] }); return { id: o.newId };
  }
  afterEdit(pz0, quiet) { this.sim.ctl.manual = null; this.audit.keys = this.checkView(); this.audit.skip = true; this.hooks.rebuilt?.(false, quiet); void pz0; }
  // ------------------------------------------------ stepping
  tick() {
    const sim = this.sim;
    if (this.play) { const E = this.play.events; while (this.play.i < E.length && E[this.play.i].n <= sim.n) this.apply(E[this.play.i++].op, true); }
    else if (this.trial) this.trialEvents();
    if (this.morphs.length && sim.n % 25 === 0) { const d = clone(this.doc); let any = false; for (const m of this.morphs) { const u = clamp((sim.time - m.t0) / m.dur, 0, 1), p = part(d, m.id); if (!p) { m.done = true; continue; } const e = u * u * (3 - 2 * u); for (const k in m.to) p.p[k] = typeof m.to[k] === 'number' ? m.from[k] + (m.to[k] - m.from[k]) * e : m.to[k]; any = true; m.done = u >= 1; } this.morphs = this.morphs.filter((m) => !m.done); if (any) { this.doc = d; sim.edit(d); this.afterEdit(0, true); } }
    if (sim.n % 5 === 0) this.nav.goal(sim.S, sim.goal);
    if (this.nav.path && this.nav.mode === 'path' && !this.nav.done) this.devMax = Math.max(this.devMax || 0, Math.abs(this.nav.off || 0)); const p0 = sim.S.P[0]; sim.step(); this.auditStep(p0); if (sim.n % 25 === 0) this.sample(); if (this.trial && !this.play) this.trialEnd(); else if (this.play && this.play.end !== undefined && sim.n >= this.play.end) this.finishReplay();
  }
  auditStep(p0) { // integrity evidence: vertical impulse balance, motor limits, no position jumps
    const s = this.sim, A = this.audit, S = s.S; if (s.n % 2) return; const v = Math.hypot(...S.V[0]); A.vmax = Math.max(A.vmax, v); const j = len(sub(S.P[0], p0)); if (!A.skip) A.jump = Math.max(A.jump, j - v * 0.0085); A.skip = false;
    let fz = 0; for (const f of S.F) fz += f[2]; A.imp += fz * 2 * DT; A.grav += s.ctl.mass * S.g * 2 * DT; for (let i = 0; i < s.nj; i++) { const m = S.tauMax[i] * s.user.strength; if (m > 0) A.tauMax = Math.max(A.tauMax, Math.abs(s.tau[i]) / m); }
    this.course.obstacles.forEach((o, i) => { if (this.obs[i] || s.met.down) return; const L = o.p?.len ?? 1, c = S.com; if (c[0] > o.x + L / 2 + 0.25 && Math.abs(c[1] - o.y) < (o.p?.width ?? 3) / 2 + 0.4 && (this.nav.path ? this.nav.path[0][0] : 0) < o.x) this.obs[i] = true; });
  }
  sample() { const s = this.sim, c = s.ctl, S = s.S; const off = qirot(S.Q[0], sub(S.com, S.P[0])); this.series.push({ t: +s.time.toFixed(2), x: +S.com[0].toFixed(3), y: +S.com[1].toFixed(3), z: +S.com[2].toFixed(3), v: +(s.fvel || 0).toFixed(3), m: +(c.margin ?? 0).toFixed(3), tilt: +(s.met.tilt || 0).toFixed(1), c: c.legs.map((g) => (g.touch ? (g.state ? 2 : 1) : 0)).join(''), f: c.legs.map((g) => Math.round(g.fz)), k: s.tipKeys.join(','), o: off.map((x) => +x.toFixed(4)), r: +Math.max(0, ...c.legs.map((g) => g.res || 0)).toFixed(3), ms: +(this.msStep || 0).toFixed(3) }); if (this.series.length > 4000) this.series.shift(); }
  // ------------------------------------------------ trials
  startTrial(id, o = {}) {
    const c = challenge(id), seed = o.seed ?? 42, dist = o.dist ?? 10, T = o.time ?? 30, v = o.speed ?? 1, path = pathOf(c, dist), doc = o.doc ? o.doc : c.doc(seed);
    this.nav.setPath(path); this.reset({ doc, course: c.course ? c.course(seed) : defaultCourse(), seed, user: { ...USER_DEFAULTS, speed: v }, env: { ...ENV_DEFAULTS }, start: { x: 0, y: 0, yaw: 0 } }); this.nav.setPath(path); this.rec.nav = { mode: 'path', path };
    const at = (c.at || []).map(([t, fn]) => ({ t: t === 5 && o.changeAt ? o.changeAt : t, fn, done: false })); this.trial = { id, c, seed, dist: this.nav.total, T, v, at, r: rng(seed * 131 + 7), minT: Math.max(0, ...at.map((a) => a.t + 6)), log: [] }; this.rec.trial = { id, seed, dist, time: T, speed: v }; return this;
  }
  trialEvents() { const t = this.trial, s = this.sim; for (const a of t.at) if (!a.done && s.time >= a.t - 1e-9) { a.done = true; const tags = {}; for (const op of a.fn(s, t.r)) { for (const k in op) if (typeof op[k] === 'string' && op[k][0] === '$') op[k] = tags[op[k].slice(1)]; const tag = op.tag; delete op.tag; const r = this.apply(op, true); if (tag) tags[tag] = r.id; t.log.push({ t: +s.time.toFixed(2), op: op.op, target: op.id || op.socket || null, ...(op.k !== undefined ? { axis: op.k } : {}), ...(op.p?.mass ? { mass: op.p.mass } : {}), ...(op.J ? { impulse: op.J } : {}), ...(r.err ? { error: r.err } : {}) }); } } }
  trialEnd() { const t = this.trial, s = this.sim; if (this.nav.done && t.reach === undefined) t.reach = s.time; if (s.broken || s.time >= t.T || (this.nav.done && s.time >= t.minT && (!s.met.pend.length || s.time >= Math.max(t.reach, t.minT) + 6))) { const r = this.result(); this.trial = null; this.hooks.trialDone?.(r, this.rec); this.last = r; } }
  result() {
    const t = this.trial, s = this.sim, M = s.met, A = this.audit, prog = clamp(this.nav.done ? 1 : this.nav.s / this.nav.total, 0, 1), end = this.rec.end = s.n; this.rec.hash = s.hash(); this.rec.wall = undefined;
    const impErr = Math.abs(A.imp - A.grav - (this.pz() - A.vz0) + A.pushN) / (A.grav || 1), ck = { 'No names or trial ids in controller input': !A.keys.length, 'Motor torque inside limits': A.tauMax <= 1.0001, 'Ground impulse balances weight': impErr < 0.06, 'No position jumps': A.jump < 0.012, 'Simulation stayed finite': !s.broken && A.vmax < 14 }, integ = Object.values(ck).filter(Boolean).length / 5;
    const S = this.series, w = (a, b) => S.filter((q) => q.t >= a && q.t < b), mean = (l, f) => (l.length ? l.reduce((n, q) => n + f(q), 0) / l.length : null), te = t.at[0]?.t, ev = {};
    if (te) { const a = w(te - 2.5, te), b = w(te + 2, te + 6), after = S.filter((q) => q.t >= te); if (a.length && b.length) { const ld = (l) => { const ks = l[l.length - 1].k.split(','), q = l.filter((x) => x.k === l[l.length - 1].k); return Object.fromEntries(ks.map((k, i) => [k.split(':')[0], Math.round(mean(q, (x) => x.f[i]))])); }; ev.loadBeforeN = ld(a); ev.loadAfterN = ld(b); ev.comShiftM = [0, 1, 2].map((k) => +(mean(b, (q) => q.o[k]) - mean(a, (q) => q.o[k])).toFixed(3)); } ev.maxTiltAfterDeg = Math.max(...after.map((q) => q.tilt)); ev.maxReachErrorM = Math.max(...after.map((q) => q.r)); const y0 = mean(w(te - 0.2, te + 0.05), (q) => q.y); if (y0 !== null) ev.lateralDisplacementM = +Math.max(...after.map((q) => Math.abs(q.y - y0))).toFixed(3); const nk = b[0]?.k.split(','), ok = a[0]?.k.split(','); if (nk && ok && nk.length > ok.length) { ev.newLegLoadAt = {}; nk.forEach((k) => { if (ok.includes(k)) return; const h = after.find((q) => { const i = q.k.split(',').indexOf(k); return i >= 0 && q.f[i] > 40; }); ev.newLegLoadAt[k.split(':')[0]] = h ? h.t : null; }); } }
    const alt = []; for (const q of S) { const c = q.c.replace(/1/g, '0'); if (alt[alt.length - 1] !== c) alt.push(c); } ev.contactChanges = alt.length; if (t.log.length) ev.actions = t.log;
    const pend = M.pend.map((p) => p.tag), rec = M.rec.map((r) => r), trav = Math.round(100 * (0.7 * prog + 0.15 * (this.nav.done ? 1 : 0) + 0.15 * Math.max(0, 1 - M.falls / 2)));
    return { id: t.id, name: t.c.name, difficulty: t.c.diff, seed: t.seed, reached: this.nav.done, simTime: +s.time.toFixed(2), goalTime: t.reach ? +t.reach.toFixed(2) : null, progress: +prog.toFixed(3), distance: +(this.nav.s).toFixed(2), meanSpeed: +(this.nav.s / (t.reach || s.time)).toFixed(3), slipPerM: +(M.slip / Math.max(0.2, M.path)).toFixed(4), slipM: +M.slip.toFixed(3), minMargin: M.marginN ? +M.minMargin.toFixed(3) : null, meanMargin: M.marginN ? +(M.marginSum / M.marginN).toFixed(3) : null, falls: M.falls, down: M.down, recovery: rec, unrecovered: pend, obstacles: this.course.obstacles.length ? `${this.obs.filter(Boolean).length}/${this.obs.length}` : null, workPerM: +(M.work / Math.max(0.2, M.path)).toFixed(0), maxTilt: +M.tiltMax.toFixed(1), pathDeviation: +(this.devMax || 0).toFixed(2), integrity: Math.round(integ * 100), checks: ck, impulseError: +impErr.toFixed(4), traversal: trav, legs: s.ctl.legs.length, mass: +s.ctl.mass.toFixed(1), physicsMs: +(mean(S, (q) => q.ms) || 0).toFixed(3), evidence: ev, hash: this.rec.hash, endStep: end };
  }
  // ------------------------------------------------ replay
  replay(rec) { const r = clone(rec); if (r.nav.path) this.nav.setPath(r.nav.path, r.nav.loop); this.nav.mode = r.nav.mode; this.nav.target = r.nav.target; this.nav.keys = { f: 0, s: 0, t: 0 }; this.reset({ doc: r.doc, course: r.course, seed: r.seed, user: r.user, env: r.env, start: r.start }); this.rec = { ...clone(r), events: [] }; this.play = { events: r.events, i: 0, end: r.end, hash: r.hash }; return this; }
  finishReplay() { const ok = this.play.hash === undefined ? null : this.sim.hash() === this.play.hash; this.play = null; this.hooks.replayDone?.(ok); this.replayOk = ok; }
}
