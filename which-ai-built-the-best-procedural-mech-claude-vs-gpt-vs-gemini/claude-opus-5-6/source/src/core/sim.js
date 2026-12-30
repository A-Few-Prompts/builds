// Fixed-step world: owns the physics model, sensing, live rebuilds with state transfer, disturbances and measurements.
import { buildGraph, mjcf, ramArm } from './compile.js';
import { Terrain } from './terrain.js';
import { Controller, USER_DEFAULTS } from './controller.js';
import { add, sub, mul, cross, qrot, qirot, qmul, dot, len, clamp, yawOf, qyaw, R2D, qconj } from './math.js';

export const DT = 0.002, CTRL = 2;
export const ENV_DEFAULTS = { gravity: 9.81, friction: 0.9 };

export class Sim {
  constructor(mj) { this.mj = mj; this.env = { ...ENV_DEFAULTS }; this.user = { ...USER_DEFAULTS }; this.goal = { vx: 0, vy: 0, wz: 0 }; this.events = []; this.onEvent = null; }
  load(doc, course, start = {}) {
    this.doc = doc; this.terrain = new Terrain(course); this.start = { x: 0, y: 0, yaw: 0, ...start }; this.step0 = 0; this.n = 0; this.time = 0; this.ctl = new Controller(); this.ctl.user = this.user; this.ctl.vPlan = Math.max(0.3, Math.abs(this.goal.vx) || 1); this.pushes = []; this.resetMetrics(); this.model0(null); return this;
  }
  resetMetrics() { this.lastC = null; this.fvS = 0; this.fvel = 0; this.trunkHit = 0; this.met = { slip: 0, slipT: 0, work: 0, dist: 0, falls: 0, minMargin: 1e9, marginSum: 0, marginN: 0, tiltMax: 0, down: false, downT: 0, upT: 0, stableT: 0, pend: [], rec: [], path: 0, latMax: 0, resMax: 0, clicks: 0, contacts: [] }; this.x0 = null; this.log = []; }
  emit(type, data = {}) { const e = { t: +this.time.toFixed(3), type, ...data }; this.log.push(e); if (this.onEvent) this.onEvent(e); }
  view(o, k) { const c = this.vc; let v = c.get(k); if (!v || v.length === 0) { v = o[k]; c.set(k, v); } return v; }
  D(k) { return this.view(this.d, k); }

  // Build the physics model. `keep` carries pose, velocity and controller memory across live edits.
  model0(keep) {
    const g = (this.graph = buildGraph(this.doc)), mj = this.mj, main = g.links.filter((l) => l.root === 0), nm = main.length; this.nm = nm;
    g.pose = g.roots.map((ri) => { const l = g.links[ri], k = keep?.pose.get(l.key); return k ? { pos: k.pos, quat: k.quat } : { pos: [0, 0, 1], quat: [1, 0, 0, 0] }; });
    g.lockq = keep?.lockq || {}; const xml = mjcf(g, this.terrain, { g: this.env.gravity, mu: this.env.friction, dt: DT });
    const oldM = this.m, oldD = this.d; let m; try { m = mj.MjModel.from_xml_string(xml); } catch (e) { throw new Error('Physics build failed: ' + (e.message || e)); } if (!m) throw new Error('Physics build failed');
    this.m = m; this.d = new mj.MjData(m); if (oldD) oldD.delete(); if (oldM) oldM.delete(); this.vc = new Map(); this.vm = new Map();
    const id = (t, n) => mj.mj_name2id(m, t, n), OB = mj.mjtObj.mjOBJ_BODY.value, OJ = mj.mjtObj.mjOBJ_JOINT.value, qa = m.jnt_qposadr, da = m.jnt_dofadr;
    this.bid = g.links.map((l, i) => id(OB, 'b' + i)); this.jq = []; this.jd = []; this.jl = []; g.links.forEach((l, i) => l.joints.forEach((j, k) => { const z = id(OJ, `j${i}_${k}`); this.jq.push(qa[z]); this.jd.push(da[z]); this.jl.push([i, k]); l.jid ??= []; l.jid.push(z); }));
    this.jids = this.jl.map(([i, k]) => g.links[i].jid[k]); this.nj = main.reduce((s, l) => s + l.joints.length, 0); this.rootQ = g.roots.map((r, i) => { const z = id(OJ, 'r' + i); return [qa[z], da[z]]; }); this.movQ = this.terrain.movers.map((_, i) => { const z = id(OJ, 'mj' + i); return [qa[z], da[z]]; });
    const mr = m.M_rowadr, mn = m.M_rownnz; this.mdi = this.jd.map((d) => mr[d] + mn[d] - 1);
    // rotational gyration estimate per link, used only for the controller's inertia model
    const bi = m.body_inertia, bm = m.body_mass; g.links.forEach((l, i) => { const b = this.bid[i]; l.rg2 = (bi[b * 3] + bi[b * 3 + 1] + bi[b * 3 + 2]) / 3 / Math.max(1e-6, bm[b]); });
    this.pushSoil(true);
    // state
    const q = this.D('qpos'), v = this.D('qvel'), joff = []; { let c = 0; g.links.forEach((l) => { joff.push(c); c += l.joints.length; }); } this.joff = joff;
    const q0 = new Float64Array(this.jq.length); if (keep) g.links.forEach((l, i) => { const o = keep.joints.get(l.key); if (o) l.joints.forEach((j, k) => { const oj = o[k + (l.parent < 0 && l.root ? 99 : 0)]; if (oj) { q0[joff[i] + k] = j.spin ? oj.q : clamp(oj.q, j.lo, j.hi); v[this.jd[joff[i] + k]] = j.lock ? 0 : oj.v; } }); });
    const view = main.map((l) => ({ parent: l.parent, pos: l.pos, quat: l.quat, joints: l.joints.map((j) => ({ axis: j.axis, lo: j.lo, hi: j.hi, tau: j.tau, spd: j.spd, stiff: j.stiff, arm: j.spin ? 0.02 : 0.012 + j.tau * 0.00045, spin: !!j.spin, dis: j.dis, lock: j.lock })), mass: l.mass, com: l.com, body: l.body, len: l.len, rg2: l.rg2, tip: l.tip && { kind: l.tip.kind, r: l.tip.r, pts: l.tip.pts, mu: l.tip.mu, flat: !!l.tip.flat } }));
    const tipKeys = main.map((l, i) => (l.tip ? l.key : null)).filter(Boolean), oldKeys = this.tipKeys || []; this.ctl.g = this.env.gravity; this.ctl.setModel(view, keep ? tipKeys.map((k) => oldKeys.indexOf(k)) : null, q0); this.tipKeys = tipKeys; this.view0 = view;
    const c = this.ctl; let P0, Q0, V0 = [0, 0, 0], W0 = [0, 0, 0];
    if (keep) {
      const k = keep.pose.get(g.links[0].key); P0 = k.pos; Q0 = k.quat; const M1 = c.mass, f = keep.mass && M1 > keep.mass ? keep.mass / M1 : 1; V0 = mul(k.v, f); W0 = k.w; // bolted-on mass starts at rest: linear momentum is conserved
      const qv = q0.slice(0, this.nj), K = c.fk(qv, P0, Q0);
      c.legs.forEach((leg, i) => { const o = keep.tips.get(tipKeys[i]); if (!o || !leg.dofs.length) return; const now = add(K.P[leg.tip], qrot(K.Q[leg.tip], leg.cen)); if (len(sub(now, o.pos)) < 0.003) return; const iq = qconj(K.Q[leg.trunk]), qi = leg.dofs.map((d) => q0[d]); c.ik(leg, qrot(iq, sub(o.pos, K.P[leg.trunk])), qrot(iq, [0, 0, 1]), qrot(iq, qrot(qyaw(yawOf(Q0)), [1, 0, 0])), qi, 40); leg.dofs.forEach((d, n) => { q0[d] = qi[n]; v[this.jd[d]] *= 0.3; }); leg.qik = qi.slice(); });
      // parts added during a run: legs unfold from their mounts instead of spawning inside the floor
      c.legs.forEach((leg, i) => { if (keep.tips.has(tipKeys[i]) || !leg.dofs.length) return; const iq = qconj(K.Q[leg.trunk]), hipW = add(K.P[leg.trunk], qrot(K.Q[leg.trunk], leg.hipL)), hm = add(K.P[leg.trunk], qrot(K.Q[leg.trunk], leg.homeL)), gz = this.terrain.probe(hm[0], hm[1]).z, t = [hm[0], hm[1], Math.min(hipW[2] - 0.1, gz + leg.r + 0.12)]; const qi = leg.dofs.map((d) => q0[d]); c.ik(leg, qrot(iq, sub(t, K.P[leg.trunk])), qrot(iq, [0, 0, 1]), qrot(iq, qrot(qyaw(yawOf(Q0)), [1, 0, 0])), qi, 40); leg.dofs.forEach((d, n) => (q0[d] = qi[n])); leg.qik = qi.slice(); leg.state = leg.canStep ? 0 : 1; leg.theta = c.gait.duty + (1 - c.gait.duty) * 0.5; leg.p0 = t.slice(); leg.late = 0; leg.ts = 0; });
    } else {
      const S = this.start, z = Math.max(0, this.terrain.probe(S.x, S.y).z); P0 = [S.x, S.y, z + c.H0 - 0.0005]; Q0 = qyaw(S.yaw);
      for (const leg of c.legs) if (leg.canStep) { const qi = leg.dofs.map(() => 0), T0 = c.rest; c.ik(leg, qirot(T0.Q[leg.trunk], sub([leg.home[0] + leg.off[0], leg.home[1] + leg.off[1], -c.H0 + leg.r], T0.P[leg.trunk])), qirot(T0.Q[leg.trunk], [0, 0, 1]), qirot(T0.Q[leg.trunk], [1, 0, 0]), qi, 60); leg.dofs.forEach((d, n) => (q0[d] = qi[n])); leg.qik = qi.slice(); }
    }
    for (let i = 0; i < q0.length; i++) q[this.jq[i]] = q0[i];
    g.roots.forEach((r, i) => { const [a, b] = this.rootQ[i], k = i ? keep?.pose.get(g.links[r].key) : { pos: P0, quat: Q0, v: V0, w: W0 }; if (!k) return; for (let n = 0; n < 3; n++) { q[a + n] = k.pos[n]; v[b + n] = k.v[n]; } for (let n = 0; n < 4; n++) q[a + 3 + n] = k.quat[n]; const wl = qirot(k.quat, k.w); for (let n = 0; n < 3; n++) v[b + 3 + n] = wl[n]; });
    this.pushMovers(); mj.mj_forward(m, this.d); this.sense(); if (this.x0 === null) this.x0 = this.S.com.slice(); this.tau = new Float64Array(this.nj); this.rev = (this.rev || 0) + 1;
  }
  capture() { // everything needed to continue the motion after an edit
    const K = { pose: new Map(), joints: new Map(), tips: new Map(), lockq: {}, mass: this.ctl.mass }, q = this.D('qpos'), v = this.D('qvel'), S = this.senseAll();
    this.graph.links.forEach((l, i) => { K.pose.set(l.key, { pos: S.P[i], quat: S.Q[i], v: S.V[i], w: S.W[i] }); K.joints.set(l.key, l.joints.map((j, k) => ({ q: q[this.jq[this.joff[i] + k]], v: v[this.jd[this.joff[i] + k]] }))); l.joints.forEach((j, k) => (K.lockq[l.key + '/' + k] = q[this.jq[this.joff[i] + k]])); });
    this.ctl.legs.forEach((g, i) => K.tips.set(this.tipKeys[i], { pos: add(S.P[g.tip], qrot(S.Q[g.tip], g.cen)), state: g.state })); return K;
  }
  edit(doc, course) { this.lastC = null; const k = this.capture(); if (course) this.terrain.set(course, true); this.doc = doc; this.model0(k); }
  pushSoil(all) { this.terrain.soils.forEach((s, i) => { if (!all && s.sent === s.rev) return; const hd = this.m.hfield_data, a = this.m.hfield_adr[i], k = 1 / s.max; for (let n = 0; n < s.h.length; n++) hd[a + n] = s.h[n] * k; s.sent = s.rev; }); }
  pushMovers() { const q = this.D('qpos'), v = this.D('qvel'); this.terrain.movers.forEach((m, i) => { const [a, b] = this.movQ[i]; q[a] = m.q; v[b] = m.qd; }); }
  kin(n) { // link poses and velocities from the physics state
    const xp = this.D('xpos'), xq = this.D('xquat'), an = this.D('xanchor'), ax = this.D('xaxis'), qv = this.D('qvel'), q = this.D('qpos'), P = [], Q = [], V = [], W = [], L = this.graph.links, A = [], X = []; let d = 0;
    for (let i = 0; i < n; i++) { const b = this.bid[i], l = L[i]; P.push([xp[b * 3], xp[b * 3 + 1], xp[b * 3 + 2]]); Q.push([xq[b * 4], xq[b * 4 + 1], xq[b * 4 + 2], xq[b * 4 + 3]]);
      if (l.parent < 0) { const [, da] = this.rootQ[l.root]; V.push([qv[da], qv[da + 1], qv[da + 2]]); W.push(qrot(Q[i], [qv[da + 3], qv[da + 4], qv[da + 5]])); } else { V.push(add(V[l.parent], cross(W[l.parent], sub(P[i], P[l.parent])))); W.push(W[l.parent].slice()); }
      for (let k = 0; k < l.joints.length; k++, d++) { const j = this.jids[d], w = qv[this.jd[d]], a = [ax[j * 3], ax[j * 3 + 1], ax[j * 3 + 2]]; A.push([an[j * 3], an[j * 3 + 1], an[j * 3 + 2]]); X.push(a); W[i][0] += a[0] * w; W[i][1] += a[1] * w; W[i][2] += a[2] * w; } }
    return { P, Q, V, W, A, X, q };
  }
  senseAll() { return this.kin(this.graph.links.length); }
  sense() {
    const K = this.kin(this.nm), nj = this.nj, qv = this.D('qvel'), M = this.D('M'), bf = this.D('qfrc_bias'), sd = this.D('sensordata'), S = (this.S = { ...K, g: this.env.gravity, mu: this.env.friction, q: new Float64Array(nj), qd: new Float64Array(nj), M: new Float64Array(nj), bias: new Float64Array(nj), tauMax: new Float64Array(nj), F: [], found: [] });
    for (let i = 0; i < nj; i++) { S.q[i] = K.q[this.jq[i]]; S.qd[i] = qv[this.jd[i]]; S.M[i] = M[this.mdi[i]]; S.bias[i] = bf[this.jd[i]]; }
    for (let i = 0; i < this.nm; i++) { S.found.push(sd[i * 4]); S.F.push([-sd[i * 4 + 1], -sd[i * 4 + 2], -sd[i * 4 + 3]]); const l = this.graph.links[i], a = this.joff[i]; for (let k = 0; k < l.joints.length; k++) S.tauMax[a + k] = l.joints[k].tau; for (const r of l.rams) { const R = ramArm(r, l, S.q.subarray(a, a + l.joints.length)); r.arm = R.arm; r.len = R.L; S.tauMax[a + r.j] += r.F * R.arm; } }
    let c = [0, 0, 0]; for (let i = 0; i < this.nm; i++) { const l = this.graph.links[i], p = add(K.P[i], qrot(K.Q[i], l.com)); c = [c[0] + p[0] * l.mass, c[1] + p[1] * l.mass, c[2] + p[2] * l.mass]; } S.com = mul(c, 1 / this.ctl.mass); return S;
  }
  push(J, dur = 0.1, link = 0, at = null, tag = 'impulse') { this.pushes.push({ F: mul(J, 1 / dur), until: this.time + dur, link, at, dur }); this.emit(tag, { impulse: J.map((x) => +x.toFixed(2)) }); this.disturb(tag); }
  disturb(tag) { this.met.pend.push({ tag, t0: this.time }); this.met.stableT = 0; }
  step() {
    const mj = this.mj, m = this.m, ter = this.terrain; ter.step(DT); this.pushMovers(); if (ter.soils.length) this.pushSoil(false); mj.mj_step1(m, this.d);
    if (this.n % CTRL === 0) { const S = this.sense(); const t = this.ctl.tick(S, ter, this.goal, this.user, DT * CTRL); this.tau.set(t); this.measure(S, DT * CTRL); const fa = this.D('qfrc_applied'); for (let i = 0; i < this.nj; i++) fa[this.jd[i]] = t[i]; }
    if (this.pushes.length || this.pushed) { const xf = this.D('xfrc_applied'), S = this.S; xf.fill(0); this.pushed = this.pushes.length > 0; for (const p of this.pushes) { const b = this.bid[Math.min(p.link, this.nm - 1)], xi = this.D('xipos'), c = p.at ? add(S.P[p.link], qrot(S.Q[p.link], p.at)) : S.com, r = [c[0] - xi[b * 3], c[1] - xi[b * 3 + 1], c[2] - xi[b * 3 + 2]], T = cross(r, p.F); for (let k = 0; k < 3; k++) { xf[b * 6 + k] += p.F[k]; xf[b * 6 + 3 + k] += T[k]; } } this.pushes = this.pushes.filter((p) => p.until > this.time + 1e-9); }
    mj.mj_step2(m, this.d); this.n++; this.time = this.n * DT;
    if (!Number.isFinite(this.D('qpos')[0])) { this.broken = true; }
  }
  measure(S, dt) {
    const M = this.met, c = this.ctl, W = c.mass * S.g; M.t = (M.t || 0) + dt; let on = 0;
    for (const g of c.legs) { const v = add(S.V[g.tip], cross(S.W[g.tip], sub([g.pos[0], g.pos[1], g.pos[2] - g.r], S.P[g.tip]))); if (g.touch) { if (this.terrain.soils.length && g.fz > 20) this.terrain.press(g.pos[0], g.pos[1], g.flat ? 0.09 : g.r * 1.2, g.fz, dt); if (!g.wasT) { this.emitContact(g, S.V[g.tip]); } on++; } g.wasT = g.touch;
      if (g.touch && g.state === 1 && g.fz > 0.04 * W && g.ts > 0.04) { const s = (g.slipV = Math.hypot(v[0] - g.vsurf[0], v[1] - g.vsurf[1])) * dt; g.slip = (g.slip || 0) + s; M.slip += s; M.slipT += dt; } g.res && (M.resMax = Math.max(M.resMax, g.res)); }
    for (let i = 0; i < this.nj; i++) M.work += Math.abs(this.tau[i] * S.qd[i]) * dt;
    const com = S.com, v = c.vcom || [0, 0, 0], up = qrot(S.Q[0], [0, 0, 1]), tilt = Math.acos(clamp(up[2], -1, 1)) * R2D; M.tilt = tilt; M.tiltMax = Math.max(M.tiltMax, tilt); M.speed = Math.hypot(v[0], v[1]); if (this.lastC) M.path += Math.hypot(com[0] - this.lastC[0], com[1] - this.lastC[1]); this.lastC = com; M.dist = com[0] - this.x0[0]; M.lat = com[1] - this.x0[1]; M.latMax = Math.max(M.latMax, Math.abs(M.lat)); if (Number.isFinite(c.margin) && c.margin > -5) { M.margin = c.margin; M.minMargin = Math.min(M.minMargin, c.margin); M.marginSum += c.margin; M.marginN++; }
    let hit = 0; for (let i = 0; i < this.nm; i++) if (S.found[i] > 0 && c.trunk[i] && !this.graph.links[i].tip) hit += len(S.F[i]); this.trunkHit = hit;
    const low = c.planeEst ? com[2] - c.planeEst.z < 0.42 * c.Hc : false, bad = hit > 0.3 * W || tilt > 55 || low; if (bad) { M.downT += dt; M.upT = 0; } else { M.upT += dt; if (M.upT > 0.4) M.downT = 0; }
    if (!M.down && M.downT > 0.12) { M.down = true; M.falls++; this.emit('fall', { tilt: +tilt.toFixed(1) }); M.pend.push({ tag: 'fall', t0: this.time }); } if (M.down && M.upT > 0.5) { M.down = false; this.emit('stood up'); }
    const gx = Math.hypot(this.goal.vx || 0, this.goal.vy || 0), y = yawOf(S.Q[0]), fv = v[0] * Math.cos(y) + v[1] * Math.sin(y); this.fvel = fv; this.fvS = (this.fvS || 0) + (fv - (this.fvS || 0)) * Math.min(1, dt * 3); const good = !M.down && tilt < 28 && gx > 0.05 && this.fvS * Math.sign(this.goal.vx || 1) > 0.3 * gx; M.stableT = good ? M.stableT + dt : 0;
    if (M.pend.length && M.stableT >= 2) { for (const p of M.pend) { const r = { tag: p.tag, t0: +p.t0.toFixed(2), time: +Math.max(0, this.time - 2 - p.t0).toFixed(2) }; M.rec.push(r); this.emit('recovered', r); } M.pend = []; }
  }
  emitContact(g, v) { const vz = Math.abs(v[2]); if (this.onContact) this.onContact(g, vz, g.fz); }
  hash() { let h = 0; const q = this.D('qpos'); for (let i = 0; i < q.length; i++) h = (Math.imul(h, 31) + Math.round(q[i] * 1e6)) | 0; return h; }
}
