// Universal locomotion controller.
// Inputs: an unnamed mechanical graph (numbers only), sensed joint/link state, sensed tip forces, a terrain probe and a
// movement goal. It never receives part names, preset names, challenge ids or expected outcomes.
//   1 analyse()  splits the graph into trunk, legs, wheels/skids and appendages; measures reach and home footholds
//   2 planGait() searches leg phase offsets and foothold shifts that keep the center of mass over real support
//   3 tick()     schedules steps, plans footholds, distributes contact forces, and maps them to bounded motor torques
import { clamp, lerp, smooth, dot, cross, len, norm, sub, add, mul, mad, qmul, qrot, qirot, qconj, qaxis, qyaw, yawOf, qerr, wrap, frac, hull2, hullNear } from './math.js';

const TAU = Math.PI * 2;
export const USER_DEFAULTS = { speed: 1, strideLen: 0, stepHeight: 0, gaitFreq: 0, stiffness: 1, strength: 1, ride: 1 };

export class Controller {
  constructor() { this.legs = []; this.links = []; this.dof = []; this.clock = 0; this.kHist = []; this.dist = 0; this.dbg = {}; this.crouch = 0; }

  // -------------------------------------------------------------- 1. anatomy
  setModel(links, keep, q) {
    const old = this.legs, L = (this.links = links), n = L.length; this.dof = []; this.linkDof = [];
    for (let i = 0; i < n; i++) { this.linkDof.push(this.dof.length); L[i].joints.forEach((j) => this.dof.push({ link: i, ...j })); }
    const nd = this.dof.length; this.tau = new Float64Array(nd); this.q0 = new Float64Array(nd);
    const tips = new Int32Array(n), kid = L.map(() => []); for (let i = n - 1; i >= 0; i--) { if (L[i].tip) tips[i]++; if (L[i].parent >= 0) { tips[L[i].parent] += tips[i]; kid[L[i].parent].push(i); } }
    this.trunk = L.map((l, i) => i === 0 || l.body || tips[i] > 1); for (let i = 1; i < n; i++) if (this.trunk[i]) for (let p = L[i].parent; p > 0; p = L[p].parent) this.trunk[p] = true;
    this.mass = L.reduce((s, l) => s + l.mass, 0); this.kid = kid;
    this.rest = this.fk(new Float64Array(nd), [0, 0, 0], [1, 0, 0, 0]);
    this.com0 = this.comOf(this.rest);
    this.spine = []; this.append = []; this.legs = [];
    for (let i = 1; i < n; i++) { const a = this.linkDof[i]; if (this.trunk[i]) L[i].joints.forEach((j, k) => this.spine.push(a + k)); else if (!tips[i] && !this.hasTipAbove(i)) L[i].joints.forEach((j, k) => this.append.push(a + k)); }
    this.role = new Int8Array(nd); this.spine.forEach((d) => (this.role[d] = 1)); this.append.forEach((d) => (this.role[d] = 2));
    for (let i = 0; i < n; i++) if (L[i].tip) this.legs.push(this.makeLeg(i));
    // working height: where most legs agree the ground is in the rest pose
    const dep = this.legs.map((g) => -(g.rest[2] - g.r)).sort((a, b) => a - b); this.H0 = dep.length ? dep[Math.floor((dep.length - 1) / 2)] : 0.3;
    // crouch far enough that every stepping leg keeps useful horizontal reach
    for (const g of this.legs) if (g.kind === 0 && g.dofs.length > 1) { const zm = Math.sqrt((0.965 * g.Lmax) ** 2 - (0.44 * g.Lmax) ** 2) - g.hip[2] + g.r; if (g.Lmax > 0.6 * (this.H0 + g.hip[2]) && zm > 0.7 * this.H0) this.H0 = Math.min(this.H0, zm); }
    this.Hc = Math.max(0.12, this.com0[2] + this.H0);
    for (const g of this.legs) this.measureReach(g);
    // physically continuing legs keep their phase, contact state and swing plan
    this.legs.forEach((g, i) => { const o = keep && keep[i] >= 0 ? old[keep[i]] : null; if (o) for (const k of ['state', 'theta', 'p0', 'tgt', 'tgtN', 'gp', 'tContact', 'air', 'lastF', 'phi', 'vsurf', 'surf', 'born', 'trust', 'plan', 'ts', 'late', 'lift', 'stub', 'hold', 'tv', 'want', 'slip', 'wasT', 'ac', 'am', 'hasLoad', 'td']) if (o[k] !== undefined) g[k] = o[k]; });
    this.legs.forEach((g) => { if (!g.qik || g.qik.length !== g.dofs.length) g.qik = g.dofs.map((d) => (q ? q[d] : 0)); g.qikd = g.dofs.map(() => 0); g.qikdd = g.dofs.map(() => 0); });
    this.size = Math.max(0.2, ...this.legs.map((g) => Math.hypot(g.home[0] - this.com0[0], g.home[1] - this.com0[1])));
    this.lastV = null; this.fprev = null; this.replanAt = 0; this.planGait(this.vPlan ?? 1, true);
  }
  hasTipAbove(i) { for (let p = i; p >= 0; p = this.links[p].parent) if (this.links[p].tip) return true; return false; }
  fk(q, pos, quat) {
    const P = [], Q = []; this.links.forEach((l, i) => {
      if (l.parent < 0) { P.push(pos); Q.push(quat); } else { P.push(add(P[l.parent], qrot(Q[l.parent], l.pos))); Q.push(qmul(Q[l.parent], l.quat)); }
      const a = this.linkDof[i]; for (let k = 0; k < l.joints.length; k++) if (q[a + k]) Q[i] = qmul(Q[i], qaxis(l.joints[k].axis, q[a + k]));
    }); return { P, Q };
  }
  comOf(K) { let c = [0, 0, 0]; this.links.forEach((l, i) => { c = mad(c, add(K.P[i], qrot(K.Q[i], l.com)), l.mass); }); return mul(c, 1 / this.mass); }
  makeLeg(tip) {
    const L = this.links, chain = []; let p = tip; while (p > 0 && !this.trunk[p]) { chain.unshift(p); p = L[p].parent; }
    const trunk = p, dofs = [], T = L[tip].tip; let spin = -1;
    for (const c of chain) L[c].joints.forEach((j, k) => { const d = this.linkDof[c] + k; if (j.spin) spin = d; else dofs.push(d); });
    const cen = mul(T.pts.reduce((a, b) => add(a, b), [0, 0, 0]), 1 / T.pts.length), R = this.rest, rest = add(R.P[tip], qrot(R.Q[tip], cen)), hip = chain.length ? R.P[chain[0]] : R.P[trunk];
    let Lmax = 0; const ref = dofs.length ? R.P[this.dof[dofs[0]].link] : hip; { let a = ref; for (const c of chain) { if (c < (dofs.length ? this.dof[dofs[0]].link : 0)) continue; Lmax += len(sub(R.P[c], a)); a = R.P[c]; } Lmax += len(sub(rest, a)); }
    const qt = R.Q[trunk];
    return { tip, trunk, chain, dofs, spin, kind: T.kind, flat: !!T.flat && dofs.length >= 5, r: T.r, mu: T.mu, pts: T.pts, cen, rest, hip: ref, hipL: qirot(qt, sub(ref, R.P[trunk])), homeL: qirot(qt, sub(rest, R.P[trunk])), upL: qirot(R.Q[tip], [0, 0, 1]), fwdL: qirot(R.Q[tip], [1, 0, 0]), Lmax: Math.max(0.05, Lmax),
      off: [0, 0], state: 1, theta: 0, phi: 0, p0: null, tgt: null, tgtN: [0, 0, 1], gp: null, tContact: 0, air: 0, lastF: 0, res: 0, trust: 1, fz: 0, fcmd: [0, 0, 0], plan: null, vsurf: [0, 0, 0], surf: -1, qik: null, ts: 0, born: 1, cap: 1, late: 0, lift: 0, stub: 0, hold: 0 };
  }
  makeArm(tip) { const L = this.links, chain = []; let p = tip; while (p > 0 && !this.trunk[p]) { chain.unshift(p); p = L[p].parent; } const dofs = chain.flatMap((c) => L[c].joints.map((j, k) => this.linkDof[c] + k)), R = this.rest, cen = mul(L[tip].com, 1.8); let Lmax = len(cen); for (let i = 1; i < chain.length; i++) Lmax += len(sub(R.P[chain[i]], R.P[chain[i - 1]])); return { tip, trunk: p, chain, dofs, flat: false, cen, Lmax: Math.max(0.05, Lmax), res: 0 }; }
  measureReach(g) {
    const live = g.dofs.filter((d) => !this.dof[d].dis && !this.dof[d].lock).length, zh = this.H0 + g.hip[2] - g.r, dx = g.rest[0] - g.hip[0], dy = g.rest[1] - g.hip[1], R = Math.sqrt(Math.max(0, (0.965 * g.Lmax) ** 2 - zh * zh));
    g.home = [g.rest[0], g.rest[1]]; const hd = Math.hypot(dx, dy); if (hd > R * 0.8 && hd > 1e-3) { const k = (R * 0.8) / hd; g.home = [g.hip[0] + dx * k, g.hip[1] + dy * k]; } // stretched rest pose: pull home inside reach
    const hx = g.home[0] - g.hip[0], hy = g.home[1] - g.hip[1], span = Math.sqrt(Math.max(0, R * R - hy * hy));
    g.span = clamp(Math.min(span - hx, span + hx), 0.03, 0.42 * g.Lmax); g.R = R;
    g.canStep = g.kind === 0 && live >= 2 && g.span > 0.04; if (g.kind !== 0) g.theta = 0;
  }

  // -------------------------------------------------------------- 2. gait search
  usable() { return this.legs.filter((g, i) => g.canStep && g.trust > 0.35 && this.manual?.i !== i); }
  planGait(v, fresh) {
    const A = this.usable(), U = this.user || USER_DEFAULTS, g0 = this.g || 9.81; this.vPlan = v; this.w0 = Math.sqrt(g0 / this.Hc); this.A = A; this.fixed = this.legs.filter((g) => !g.canStep && (g.kind !== 0 || g.trust > 0.35));
    const N = A.length; if (!N) { this.gait = { T: 1, duty: 1, Tsw: 0.3, Tst: 0.7, miss: 0, ref: null, n: 0 }; return; }
    const Lm = A.map((g) => g.Lmax).sort((a, b) => a - b)[N >> 1], span = A.map((g) => g.span).sort((a, b) => a - b)[Math.floor((N - 1) * 0.25)];
    let Tsw = clamp(1.02 * Math.sqrt(Lm / g0), 0.17, 0.6); const S = U.strideLen > 0 ? Math.min(U.strideLen, 2 * span) : 1.12 * span, v0 = Math.max(Math.abs(v), 0.12); let va = v0;
    let Tst = clamp(S / va, Tsw * (N > 2 ? 1.02 : 1.2), N > 2 ? 1.0 : 1.35 * Tsw);
    if (U.gaitFreq > 0) { const T = 1 / U.gaitFreq; Tsw = clamp(Tsw, 0.12, T * 0.46); Tst = T - Tsw; }
    const c0 = this.com0, nT = N > 12 ? 16 : 24; const foot = (g) => { const R = this.rest, o = qrot(R.Q[g.tip], g.cen); return g.flat ? g.pts.map((p) => { const q = sub(qrot(R.Q[g.tip], p), o); return [q[0] * 0.75, q[1] * 0.75]; }) : [[0, 0]]; };
    const F = A.map(foot), B = this.fixed.flatMap((g) => foot(g).map((o) => [g.home[0] - c0[0] + o[0], g.home[1] - c0[1] + o[1]]));
    const fw = Math.sign(v) || 1; let off = A.map((g) => [...g.off]);
    const m0 = this.size * 0.3, sc = Math.min(this.size, 0.7 * this.Hc);
    const evalG = (phi, duty, off, rec) => {
      let cost = 0, worst = 0; for (let k = 0; k < nT; k++) {
        const t = k / nT, pts = B.slice(); let cnt = 0;
        for (let i = 0; i < N; i++) { const th = frac(t + phi[i]); if (th >= duty) continue; cnt++; const s = fw * va * Tst * (0.5 - th / duty), hx = A[i].home[0] - c0[0] + off[i][0] + s, hy = A[i].home[1] - c0[1] + off[i][1]; for (const o of F[i]) pts.push([hx + o[0], hy + o[1]]); }
        if (!pts.length) { cost += 60; worst = 9; if (rec) rec.push({ m: -1, x: 0, y: 0 }); continue; }
        const h = hull2(pts), r = hullNear(h, 0, 0); cost += (cnt + this.fixed.length < 2 && N > 2 ? 2 : 0) + (r.m < 0 ? (r.m / sc) ** 2 * 30 + 0.25 : 0.25 * Math.max(0, 1 - r.m / m0)); cost += 0.35 * Math.max(0, (N + this.fixed.length) * 0.5 - cnt - this.fixed.length) / N;
        if (-r.m > worst) worst = -r.m; if (rec) { let x = r.x, y = r.y; if (r.m < 0.0) { let cx = 0, cy = 0; for (const p of pts) { cx += p[0]; cy += p[1]; } cx /= pts.length; cy /= pts.length; const dx = cx - x, dy = cy - y, d = Math.hypot(dx, dy) || 1, st = Math.min(d, 0.035); x += dx / d * st; y += dy / d * st; } rec.push({ m: r.m, x, y }); }
      } return { cost: cost / nT, worst };
    };
    // seeds: metachronal waves along the body with the two sides in antiphase, plus the running solution
    const xs = A.map((g) => g.home[0]), x0 = Math.max(...xs), x1 = Math.min(...xs), sides = A.map((g) => (g.home[1] >= 0 ? 0 : 1)), rows = [0, 0].map((_, s) => A.map((g, i) => i).filter((i) => sides[i] === s).sort((a, b) => xs[b] - xs[a])), rank = []; rows.forEach((r) => r.forEach((i, k) => (rank[i] = k)));
    const seeds = []; for (const w of [0.5, 1 / 3, 0.25, 0.2, 0.4, 0.125, 0.75, 2 / 3]) for (const sd of [0.5, 0.25, 0]) seeds.push(A.map((g, i) => frac(rank[i] * w + sides[i] * sd)));
    for (const sh of [1, 2]) seeds.push(A.map((g, i) => frac((i * sh) / N)));
    if (!fresh || this.gait) { const s = A.map((g) => g.phi); if (new Set(s.map((x) => x.toFixed(3))).size > 1) seeds.unshift(s); }
    const duties = [Tst / (Tst + Tsw)]; let best = null; if (!(U.gaitFreq > 0) && N > 2) for (const d of [1 / N < 0.34 ? 0.67 : 0.6, 0.75, 1 - 0.8 / N]) { const ts = (Tsw * d) / (1 - d); if (d > duties[0] + 0.02) duties.push(d); }
    const stp = (d) => { Tst = (Tsw * d) / (1 - d); va = Math.min(v0, ((N > 2 ? 1.7 : 2) * span) / Tst); return 2.2 * (1 - va / v0) + 0.5 * ((va * Tst) / (2 * span)) ** 2 + 0.1 * Math.max(0, Tst - 0.6); };
    const solve = (duty) => {
      let b = null; for (const s of seeds) { const c = evalG(s, duty, off).cost; if (!b || c < b.c - 1e-4) b = { phi: s.slice(), c }; }
      if (N <= 10) { let step = 1 / 12; for (let it = 0; it < 3; it++) { let ch = false; for (let i = 1; i < N; i++) { const base = b.phi[i]; for (let k = 1; k < 12; k++) { b.phi[i] = frac(base + k * step); const c = evalG(b.phi, duty, off).cost; if (c < b.c - 0.06) { b.c = c; ch = true; break; } b.phi[i] = base; } } if (!ch) break; } }
      return b;
    };
    if (N === 3) { for (let i = 0; i < 3; i++) { const g = A[i], q = [c0[0] + (g.home[0] - c0[0]) * 0.72 - g.home[0], c0[1] + (g.home[1] - c0[1]) * 0.72 - g.home[1]]; if (!off[i][0] && !off[i][1]) off[i] = q; } }
    for (const d of duties) { const e = stp(d), b = solve(d); if (!best || b.c + e < best.c) best = { ...b, c: b.c + e, duty: d }; } stp(best.duty);
    // shift footholds under the center of mass (all together, then individually), limited by reach
    const lim = (i, o) => { const g = A[i], hx = g.home[0] + o[0] - g.hip[0], hy = g.home[1] + o[1] - g.hip[1]; return Math.hypot(hx, hy) < g.R * 0.86 && Math.hypot(o[0], o[1]) < 0.4 * g.Lmax; };
    const sep = (o) => { for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const dx = A[i].home[0] - A[j].home[0], dy = A[i].home[1] - A[j].home[1], d0 = Math.hypot(dx, dy), d = Math.hypot(dx + o[i][0] - o[j][0], dy + o[i][1] - o[j][1]); if (d < Math.min(d0, Math.max(0.5 * d0, (A[i].flat ? 0.2 : 0.1) + A[i].r + A[j].r))) return false; } return true; };
    const pen = (o) => o.reduce((s, q) => s + q[0] * q[0] + q[1] * q[1], 0) / N / (this.size * this.size) * 0.9;
    if (N <= 10) {
      let c = evalG(best.phi, best.duty, off).cost + pen(off); const z = off.map(() => [0, 0]), cz = evalG(best.phi, best.duty, z).cost; if (cz <= c + 0.004) { off = z; c = cz; }
      for (let it = 0, h = this.size * 0.16; it < 14 && h > 0.008; it++) { let ch = false;
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const o = off.map((q, i) => { const w = [q[0] + d[0] * h, q[1] + d[1] * h]; return lim(i, w) ? w : q; }), k = evalG(best.phi, best.duty, o).cost + pen(o); if (k < c - 0.004) { c = k; off = o; ch = true; } }
        if (N < 6) for (let i = 0; i < N; i++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const w = [off[i][0] + d[0] * h, off[i][1] + d[1] * h]; if (!lim(i, w)) continue; const o = off.slice(); o[i] = w; if (!sep(o)) continue; const k = evalG(best.phi, best.duty, o).cost + pen(o); if (k < c - 0.012) { c = k; off = o; ch = true; } }
        if (!ch) h *= 0.5; }
      const b2 = solve(best.duty); if (b2.c < evalG(best.phi, best.duty, off).cost - 0.01) best = { ...b2, duty: best.duty };
    }
    // Too few legs to stay over their own support polygon: search for a dynamically balanced gait instead
    if (N > 2 && N <= 5 && !this.fixed.length && (N === 3 || evalG(best.phi, best.duty, off, (this._r = [])).cost > 4)) {
      const nD = 24, a0 = Math.exp, Hc = this.Hc, vv = Math.min(v0, 1.4), live = !fresh && this.dynPhi && this.dynPhi.length === N;
      const D = (q) => { // sway of an inverted pendulum over the planned support, reach, stance time and motor load
        const ts = q.Tsw * q.duty / (1 - q.duty), Tq = ts + q.Tsw, vq = Math.min(vv, 2 * span / ts), px = [], py = []; let fl = 0, single = 0, under = 0, reach = 0;
        for (let i = 0; i < N; i++) { const g = A[i]; reach = Math.max(reach, (Math.hypot(g.home[0] + q.off[i][0] - g.hip[0], g.home[1] + q.off[i][1] - g.hip[1]) + 0.5 * vq * ts) / g.Lmax); for (let j = 0; j < i; j++) { const k = A[j], dx = g.home[0] - k.home[0], dy = g.home[1] - k.home[1]; if (Math.hypot(dx + q.off[i][0] - q.off[j][0], dy + q.off[i][1] - q.off[j][1]) < Math.min(0.55 * Math.hypot(dx, dy), 0.2)) return 99; } }
        for (let k = 0; k < nD; k++) { const pts = []; let c = 0; for (let i = 0; i < N; i++) { const th = frac(k / nD + q.phi[i]); if (th >= q.duty) continue; c++; pts.push([A[i].home[0] - c0[0] + q.off[i][0] + fw * vq * ts * (0.5 - th / q.duty), A[i].home[1] - c0[1] + q.off[i][1]]); } if (!c) { fl++; px.push(0); py.push(0); continue; } if (c < 2) single++; const h = hullNear(hull2(pts), 0, 0); if (h.m < 0.015) under++; px.push(h.x); py.push(h.y); }
        const d = a0(-this.w0 * Tq / nD), w = (1 - d) / (1 + d), run = (p) => { const o = new Float64Array(nD); let f = 0, b = 0; for (let k = 0; k < 3 * nD; k++) { f = f * d + p[k % nD]; if (k >= 2 * nD) o[k - 2 * nD] += f; b = b * d + p[(3 * nD - 1 - k) % nD]; if (k >= 2 * nD) o[(3 * nD - 1 - k)] += b - p[3 * nD - 1 - k]; } return o.map((x) => x * w); }, X = run(px), Y = run(py); let v2 = 0, sw = 0, mx = 0, my = 0; for (let k = 0; k < nD; k++) { const j = (k + 1) % nD; v2 += (X[j] - X[k]) ** 2 + (Y[j] - Y[k]) ** 2; sw += (X[k] - px[k]) ** 2 + (Y[k] - py[k]) ** 2; mx += X[k]; my += Y[k]; }
        return 0.26 * under / nD + 0.8 * v2 * nD / (Tq * Tq) + 0.08 * sw / nD / Hc / Hc + 0.97 * ts + 1.7 * Math.max(0, reach - 0.4) + 2.27 * (mx * mx + my * my) / nD / nD / Hc / Hc + 6 * fl / nD + 1.2 * single / nD + 0.35 * (1 - vq / vv) + 0.25 * q.off.reduce((s, o) => s + o[0] * o[0] + o[1] * o[1], 0); };
      const zero = A.map(() => [0, 0]), pool = [], add0 = (q) => pool.push([D(q), q]);
      if (live) add0({ phi: this.dynPhi, duty: this.dyn.duty, Tsw: this.dyn.Tsw, off: this.dyn.off.map((o) => [...o]) }); else for (const o of [zero, off]) for (const du of [0.52, 0.6]) { if (N === 3) for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) add0({ phi: [0, i / 12, j / 12], duty: du, Tsw: Tsw, off: o }); else for (const s of seeds) add0({ phi: s, duty: du, Tsw, off: o }); }
      pool.sort((a, b) => a[0] - b[0]); let bq = null; const cp = (q) => ({ ...q, phi: q.phi.slice(), off: q.off.map((o) => [...o]) });
      for (const [c1, q1] of pool.slice(0, live ? 1 : 5)) { let c = c1, q = cp(q1); for (let it = 0, h = 0.08; it < 12 && h > 0.015; it++) { let ch = false; const tryQ = (f) => { const n = cp(q); f(n); const k = D(n); if (k < c - 1e-4) { c = k; q = n; ch = true; } };
          for (const e of [0.03, -0.03]) { tryQ((n) => { n.duty = clamp(n.duty + e, 0.45, 0.72); }); tryQ((n) => { n.Tsw = clamp(n.Tsw + e * 0.6, 0.8 * Tsw, 1.08 * Tsw); }); } for (let i = 0; i < N; i++) { for (const e of [[h, 0], [-h, 0], [0, h], [0, -h]]) tryQ((n) => { const o = [n.off[i][0] + e[0], n.off[i][1] + e[1]]; if (lim(i, o)) n.off[i] = o; }); if (i && !live) for (const e of [1 / 24, 23 / 24]) tryQ((n) => { n.phi[i] = frac(n.phi[i] + e); }); } if (!ch) h *= 0.5; } if (!bq || c < bq[0]) bq = [c, q]; }
      const q = bq[1]; this.dyn = q; this.dynPhi = q.phi.slice(); Tsw = q.Tsw; Tst = Tsw * q.duty / (1 - q.duty); va = Math.min(v0, 2 * span / Tst); off = q.off; best = { ...best, phi: q.phi, duty: q.duty };
    } else this.dynPhi = null;
    A.forEach((g, i) => { g.phi = best.phi[i]; g.off = off[i]; });
    const rec = [], fin = evalG(best.phi, best.duty, off, rec);
    // dynamic support: shorten the cycle when the plan leaves the center of mass unsupported
    let T = Tst + Tsw, under = rec.filter((r) => r.m < 0.015).length / nT;
    // reference sway: periodic linear-inverted-pendulum response to the planned support centers
    const M = nT, cx = [], cy = [], w = this.w0; for (let k = 0; k < M; k++) { let sx = 0, sy = 0, sw = 0; for (let j = -3 * M; j < 3 * M; j++) { const e = Math.exp((-w * Math.abs(j) * T) / M), r = rec[(((k + j) % M) + M) % M]; sx += e * r.x; sy += e * r.y; sw += e; } cx.push(sx / sw); cy.push(sy / sw); }
    this.vMax = va < v0 - 1e-6 ? va : 1e9; this.gait = { T, duty: best.duty, Tsw, Tst, miss: fin.worst, cost: fin.cost, under, ref: { M, cx, cy, px: rec.map((r) => r.x), py: rec.map((r) => r.y) }, n: N, S };
    if (!this.started) { A.forEach((g) => { g.theta = g.phi; g.state = 1; }); }
  }
  refAt(ph) { const R = this.gait.ref; if (!R) return { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0 }; const u = frac(ph) * R.M, i = Math.floor(u) % R.M, j = (i + 1) % R.M, f = u - Math.floor(u), k = R.M / this.gait.T; return { x: lerp(R.cx[i], R.cx[j], f), y: lerp(R.cy[i], R.cy[j], f), vx: (R.cx[j] - R.cx[i]) * k, vy: (R.cy[j] - R.cy[i]) * k, px: lerp(R.px[i], R.px[j], f), py: lerp(R.py[i], R.py[j], f) }; }

  // -------------------------------------------------------------- inverse kinematics (joint-limited damped least squares with CCD fallback)
  chainFK(g, q) {
    const L = this.links; let p = [0, 0, 0], r = [1, 0, 0, 0], n = 0; const ax = [], an = [];
    for (const c of g.chain) { const l = L[c]; p = add(p, qrot(r, l.pos)); r = qmul(r, l.quat); for (let k = 0; k < l.joints.length; k++) { const j = l.joints[k]; if (j.spin) continue; ax.push(qrot(r, j.axis)); an.push(p); r = qmul(r, qaxis(j.axis, q[n++])); } }
    return { p: add(p, qrot(r, g.cen)), r, ax, an };
  }
  ik(g, tgt, upT, fwT, q, iters) { // everything in the trunk-link frame
    const n = g.dofs.length; if (!n) { g.res = 0; return q; } const D = g.dofs.map((d) => this.dof[d]); let K = this.chainFK(g, q), e = sub(tgt, K.p), res = len(e);
    const rows = g.flat ? 6 : 3, wo = 0.12;
    for (let it = 0; it < iters; it++) {
      const E = [e[0], e[1], e[2]]; if (g.flat) { const u = qrot(K.r, g.upL), f = qrot(K.r, g.fwdL), a = cross(u, upT), b = dot(cross(f, fwT), upT); E.push((a[0] + upT[0] * b * 0.6) * wo, (a[1] + upT[1] * b * 0.6) * wo, (a[2] + upT[2] * b * 0.6) * wo); }
      const el = Math.hypot(...E); if (el < 5e-4) break; const cl = Math.min(1, 0.25 / (el || 1)); for (let i = 0; i < rows; i++) E[i] *= cl;
      const J = []; for (let j = 0; j < n; j++) { if (D[j].dis || D[j].lock) { J.push(null); continue; } const c = cross(K.ax[j], sub(K.p, K.an[j])); J.push(g.flat ? [c[0], c[1], c[2], K.ax[j][0] * wo, K.ax[j][1] * wo, K.ax[j][2] * wo] : c); }
      const A = []; for (let a = 0; a < rows; a++) { A.push(new Float64Array(rows + 1)); for (let b = 0; b < rows; b++) { let s = a === b ? 2e-4 * g.Lmax * g.Lmax + 1e-6 : 0; for (let j = 0; j < n; j++) if (J[j]) s += J[j][a] * J[j][b]; A[a][b] = s; } A[a][rows] = E[a]; }
      for (let a = 0; a < rows; a++) { const pv = A[a][a]; for (let b = a + 1; b < rows; b++) { const m = A[b][a] / pv; if (m) for (let c = a; c <= rows; c++) A[b][c] -= m * A[a][c]; } } const y = new Float64Array(rows); for (let a = rows - 1; a >= 0; a--) { let s = A[a][rows]; for (let b = a + 1; b < rows; b++) s -= A[a][b] * y[b]; y[a] = s / A[a][a]; }
      for (let j = 0; j < n; j++) if (J[j]) { let s = 0; for (let a = 0; a < rows; a++) s += J[j][a] * y[a]; q[j] = clamp(q[j] + clamp(s, -0.5, 0.5), D[j].lo, D[j].hi); }
      K = this.chainFK(g, q); e = sub(tgt, K.p); res = len(e);
    }
    if (res > 0.06) for (let it = 0; it < 2; it++) { for (let j = n - 1; j >= 0; j--) { if (D[j].dis || D[j].lock) continue; const a = K.ax[j], u = sub(K.p, K.an[j]), t = sub(tgt, K.an[j]), pu = mad(u, a, -dot(u, a)), pt = mad(t, a, -dot(t, a)), an = Math.atan2(dot(a, cross(pu, pt)), dot(pu, pt)); if (len(pu) < 1e-4 || len(pt) < 1e-4) continue; q[j] = clamp(q[j] + clamp(an, -0.35, 0.35), D[j].lo, D[j].hi); K = this.chainFK(g, q); } res = len(sub(tgt, K.p)); }
    g.res = res; return q;
  }

  // -------------------------------------------------------------- 3. control tick
  tick(S, terrain, goal, user, dt) {
    this.user = user; this.g = S.g; const L = this.links, nd = this.dof.length, tau = this.tau, legs = this.legs, gt = this.gait; this.clock += dt; const T = this.clock; tau.fill(0);
    const P = S.P, Q = S.Q, V = S.V, W = S.W, up = qrot(Q[0], [0, 0, 1]);
    // center of mass, momentum and rotational inertia from sensed link motion
    let com = [0, 0, 0], vc = [0, 0, 0]; const cs = []; for (let i = 0; i < L.length; i++) { const r = qrot(Q[i], L[i].com), c = add(P[i], r); cs.push(c); com = mad(com, c, L[i].mass); vc = mad(vc, add(V[i], cross(W[i], r)), L[i].mass); } com = mul(com, 1 / this.mass); vc = mul(vc, 1 / this.mass);
    const I = [0, 0, 0, 0, 0, 0]; const If = [0, 0, 0, 0, 0, 0], swl = new Uint8Array(L.length); for (const g of legs) if (g.state === 0) for (const c of g.chain) swl[c] = 1;
    for (let i = 0; i < L.length; i++) { const r = sub(cs[i], com), m = L[i].mass, k = m * L[i].rg2; for (const J of swl[i] ? [If] : [I, If]) {  J[0] += m * (r[1] * r[1] + r[2] * r[2]) + k; J[1] += m * (r[0] * r[0] + r[2] * r[2]) + k; J[2] += m * (r[0] * r[0] + r[1] * r[1]) + k; J[3] -= m * r[0] * r[1]; J[4] -= m * r[0] * r[2]; J[5] -= m * r[1] * r[2]; } }
    if (this.spine.length) { // trunk joints use gravity load only: velocity-product terms referred to one end of a long chain are not physical feedback
      const n = L.length, sm = new Float64Array(n), sx = new Float64Array(n), sy = new Float64Array(n); for (let i = n - 1; i >= 0; i--) { sm[i] += L[i].mass; sx[i] += L[i].mass * cs[i][0]; sy[i] += L[i].mass * cs[i][1]; const p = L[i].parent; if (p >= 0) { sm[p] += sm[i]; sx[p] += sx[i]; sy[p] += sy[i]; } }
      for (const d of this.spine) { const i = this.dof[d].link, a = S.X[d], o = S.A[d]; S.bias[d] = S.g * (a[0] * (sy[i] - sm[i] * o[1]) - a[1] * (sx[i] - sm[i] * o[0])); } }
    this.com = com; this.vcom = vc; const psi = yawOf(Q[0]); if (this.psiD === undefined) this.psiD = psi;
    this.limp = up[2] < (this.limp ? 0.75 : 0.42);
    // smoothed goal
    this.care ??= 1; if ((this.ck = (this.ck || 0) + 1) % 12 === 1) { // look ahead: ease off before uneven ground and while balance error is large
      const gx = Math.hypot(goal.vx || 0, goal.vy || 0); let rough = 0; if (gx > 0.05 && this.planeEst) { const h = psi + Math.atan2(goal.vy || 0, goal.vx || 0), z = (d, l) => terrain.probe(com[0] + d * Math.cos(h) - l * Math.sin(h), com[1] + d * Math.sin(h) + l * Math.cos(h), com[2] + 0.3).z; const hw = Math.min(0.3, this.size * 0.5); let a = z(0, 0); for (let d = 0.15; d < 1; d += 0.15) for (const l of [hw, -hw]) { const b = z(d, l); if (b < a - 0.4 * this.Hc) continue; rough = Math.max(rough, Math.min(0.2, Math.abs(b - a))); a = b; } }
      const few = clamp((5 - (this.A?.length ?? 4)) / 3, 0, 1), k = 1 - few * 0.4 * clamp(rough / (0.14 * this.Hc), 0, 1) - few * 0.5 * clamp((Math.hypot(...(this.xi || [0, 0])) / this.Hc - 0.12) / 0.2, 0, 1); this.care += clamp(k - this.care, -0.2, 0.04); }
    const vl = this.care * Math.min(1, (this.vMax || 1e9) / Math.max(0.01, Math.hypot(goal.vx || 0, goal.vy || 0))), vg = [(goal.vx || 0) * vl, (goal.vy || 0) * vl]; this.vf ??= [0, 0]; const am = 1.3 * dt; for (let k = 0; k < 2; k++) this.vf[k] += clamp(vg[k] - this.vf[k], -am, am); this.wf = (this.wf || 0) + clamp((goal.wz || 0) - (this.wf || 0), -2 * dt, 2 * dt);
    const sp = Math.hypot(this.vf[0], this.vf[1]), cy = Math.cos(psi), sy = Math.sin(psi), vw = [cy * this.vf[0] - sy * this.vf[1], sy * this.vf[0] + cy * this.vf[1]];
    this.psiD += this.wf * dt; this.psiD = psi + clamp(wrap(this.psiD - psi), -0.35, 0.35);
    const vp = Math.max(0.3, Math.min(sp / Math.max(vl / this.care, 0.05), Math.hypot(goal.vx || 0, goal.vy || 0) || 0.3)) * (this.vf[0] < -0.05 ? -1 : 1); if (Math.abs(vp - this.vPlan) > 0.16 * Math.abs(this.vPlan) + 0.03 && T > this.replanAt || this.dirty) { this.replanAt = T + 0.4; this.dirty = false; this.planGait(vp); return this.tick(S, terrain, goal, user, 1e-6); }
    // spine targets: sections behind the front follow the path already travelled; pitch follows sensed footholds
    this.dist += Math.hypot(vc[0], vc[1]) * dt; const kap = clamp(this.wf / Math.max(0.25, sp), -1.2, 1.2); if (this.spine.length) { const h = this.kHist; if (!h.length || this.dist - h[h.length - 1][0] > 0.02) { h.push([this.dist, kap]); if (h.length > 900) h.shift(); } }
    const tw = L.map(() => null); tw[0] = { v: vw, w: this.wf, p: P[0] }; const spT = new Float64Array(nd);
    const slope = this.trunkSlopes();
    for (let i = 1; i < L.length; i++) if (this.trunk[i]) { const l = L[i], a = this.linkDof[i], back = Math.max(0, this.rest.P[0][0] - this.rest.P[i][0]); let wz = tw[l.parent].w;
      l.joints.forEach((j, k) => { const ax = qrot(this.rest.Q[i], j.axis), d = a + k; const seg = Math.max(0.05, l.len); if (Math.abs(ax[2]) > 0.7) { const kk = this.kAt(back), dir = this.rest.P[i][0] <= this.rest.P[0][0] ? -1 : 1; spT[d] = clamp(dir * kk * seg * Math.sign(ax[2]), j.lo * 0.9, j.hi * 0.9); } else if (Math.abs(ax[1]) > 0.7 && slope[i] !== undefined && slope[l.parent] !== undefined) spT[d] = clamp(-(slope[i] - slope[l.parent]) * Math.sign(ax[1]) * 0.9, j.lo * 0.9, j.hi * 0.9); });
      const y = yawOf(Q[i]), sgn = this.vf[0] < 0 ? -1 : 1; tw[i] = this.spine.length && sp > 0.02 ? { v: [Math.cos(y) * this.vf[0] - Math.sin(y) * this.vf[1], Math.sin(y) * this.vf[0] + Math.cos(y) * this.vf[1]], w: this.wf, p: P[i] } : { v: vw, w: wz, p: P[i] }; }
    // sensed feet
    const Mg = this.mass * S.g, thr = Math.max(6, 0.015 * Mg / Math.max(1, legs.length) * 2);
    for (let i = 0; i < legs.length; i++) { const g = legs[i]; g.pos = add(P[g.tip], qrot(Q[g.tip], g.cen)); g.fs = S.F[g.tip]; g.fz = g.fs[2]; g.touch = Math.hypot(g.fs[0], g.fs[1], g.fs[2]) > thr; g.air = g.touch ? 0 : g.air + dt; g.tContact = g.touch ? g.tContact + dt : 0;
      const yT = yawOf(Q[g.trunk]), hl = g.homeL, c = Math.cos(yT), s = Math.sin(yT), h0 = [hl[0] + g.off[0], hl[1] + g.off[1] + 0]; const sh = [g.home[0] - g.rest[0], g.home[1] - g.rest[1]]; h0[0] += sh[0]; h0[1] += sh[1]; const tp = P[g.trunk]; g.hw = [tp[0] + c * h0[0] - s * h0[1], tp[1] + s * h0[0] + c * h0[1]];
      const t = tw[g.trunk], rx = g.hw[0] - t.p[0], ry = g.hw[1] - t.p[1]; g.vl = [t.v[0] - t.w * ry, t.v[1] + t.w * rx];
      if (g.touch) { const pr = terrain.probe(g.pos[0], g.pos[1], g.pos[2] + 0.02); g.vsurf = pr.v; g.surf = pr.id; g.gp = [g.pos[0], g.pos[1], g.pos[2] - g.r]; } else if (g.state === 1 && g.surf >= 0) { g.vsurf = [0, 0, 0]; } }
    const A = this.A || [], N = A.length, duty = gt.duty;
    // global phase estimate
    let sx = 0, sy2 = 0; for (const g of A) { const a = TAU * (g.theta - g.phi); sx += Math.cos(a); sy2 += Math.sin(a); } const TH = N ? frac(Math.atan2(sy2, sx) / TAU) : 0; this.TH = TH;
    // body reference recovered from where the feet actually are
    let ex = 0, ey = 0, wsum = 0, svx = 0, svy = 0; const stand = legs.filter((g) => g.state === 1 && (g.touch || g.air < 0.05) && (g.canStep ? g.trust > 0.35 : true));
    for (const g of stand) { const s = g.canStep && this.moving ? clamp(g.theta / duty, 0, 1) : 0.5, k = gt.Tst * (0.5 - s), w = g.kind === 0 ? 1 : 0.4; ex += w * (g.pos[0] - g.hw[0] - g.vl[0] * k); ey += w * (g.pos[1] - g.hw[1] - g.vl[1] * k); svx += w * g.vsurf[0]; svy += w * g.vsurf[1]; wsum += w; }
    if (wsum) { ex /= wsum; ey /= wsum; svx /= wsum; svy /= wsum; } const rf0 = this.moving ? this.refAt(TH) : { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0 }, w0 = this.w0; const rot = (x, y) => [cy * x - sy * y, sy * x + cy * y];
    const rP = rot(rf0.x, rf0.y), rV = rot(rf0.vx, rf0.vy), rC = rot(rf0.px, rf0.py), ed = [ex + rP[0], ey + rP[1]], vd = [vw[0] + rV[0] + svx, vw[1] + rV[1] + svy], ev = [vd[0] - vc[0], vd[1] - vc[1]], xi = [-ed[0] - ev[0] / w0, -ed[1] - ev[1] / w0]; this.xi = xi;
    // walk or stand
    const hullPts = stand.flatMap((g) => (g.flat ? g.pts.map((p) => { const w = add(P[g.tip], qrot(Q[g.tip], p)); return [w[0], w[1]]; }) : [[g.pos[0], g.pos[1]]])); this.hull = hull2(hullPts); const cap = hullNear(this.hull, com[0] + (vc[0] - svx) / w0, com[1] + (vc[1] - svy) / w0), sm = hullNear(this.hull, com[0], com[1]); this.margin = sm.m; this.capMargin = cap.m;
    const want = sp > 0.03 || Math.abs(this.wf) > 0.05, away = A.some((g) => g.state === 0 || Math.hypot(g.pos[0] - g.hw[0], g.pos[1] - g.hw[1]) > 0.3 * g.span + 0.02 || (g.air > 0.15)), unstable = cap.m < 0.12 * Math.min(0.15, this.size * 0.2);
    if (want) { this.moving = true; this.idle = 0; } else if (this.moving) { this.idle = away || unstable ? 0 : (this.idle || 0) + dt; if (this.idle > 0.5 * gt.T) this.moving = false; } else if (unstable || A.some((g) => Math.hypot(g.pos[0] - g.hw[0], g.pos[1] - g.hw[1]) > 0.75 * g.span + 0.03 || g.air > 0.25)) this.moving = true;
    const hurry = 1 + clamp((Math.hypot(xi[0], xi[1]) - 0.1 * this.Hc) / (0.35 * this.Hc), 0, 0.45);
    // step scheduling
    for (const g of A) {
      const er = wrap((TH + g.phi - g.theta) * TAU) / TAU; let rate = (this.moving ? 1 : 0) * hurry * (1 + clamp(2.2 * er, -0.45, 0.8)) / gt.T; if (g.state === 0) rate = Math.max(rate, 0.85 / gt.T);
      g.theta += rate * dt;
      if (g.state === 1) {
        const lost = !g.touch && g.air > 0.1 && g.ts > 0.12; g.ts += dt;
        if (this.moving && (g.theta >= duty || lost)) {
          const rest = stand.filter((k) => k !== g), planned = gt.miss; let ok = rest.length > 0 && !(rest.length < 2 && N > 2 && gt.duty > 0.5);
          if (ok && N > 2) { const h = hull2(rest.map((k) => [k.pos[0], k.pos[1]])), m = hullNear(h, com[0] + (vc[0] - svx) / w0 * 0.35, com[1] + (vc[1] - svy) / w0 * 0.35).m; ok = -m < planned + 0.05 * this.size + 0.03; }
          if (!ok && rest.length) { g.hold = (g.hold || 0) + dt; const reach = Math.hypot(g.pos[0] - g.hw[0], g.pos[1] - g.hw[1]); if (g.hold > 0.3 * gt.T || reach > 1.25 * g.span) ok = true; }
          if (ok || lost) { g.state = 0; g.hold = 0; g.theta = Math.max(duty, Math.min(g.theta, duty + 0.02)); g.p0 = g.pos.slice(); g.tgt = null; g.lift = 0; g.stub = 0; g.late = 0; g.ts = 0; this.steps = (this.steps || 0) + 1; } else g.theta = duty;
        } else if (g.theta >= duty) g.theta = this.moving ? duty : g.phi % duty;
      } else {
        const s = (g.theta - duty) / (1 - duty); if (g.touch && s < 0.5 && s > 0.12) g.stub = Math.min(1, (g.stub || 0) + dt * 12);
        if (g.touch && s > 0.55) { g.state = 1; g.ts = 0; g.theta = 0; g.late = 0; g.td = T; } else if (g.theta >= 1) { g.theta = 0.9999; g.late += dt; if (g.late > 0.4) { g.theta = duty + 0.15 * (1 - duty); g.p0 = g.pos.slice(); g.tgt = null; g.late = 0; g.stub = 0.3; } }
      }
    }
    if (!this.started && A.length) this.started = true;
    // swing: foothold choice, trajectory and IK
    const auth = 1 * lerp(0.55, 1, clamp(gt.under * 2.2, 0, 1));
    for (const g of A) {
      if (g.state !== 0) continue; const s = clamp((g.theta - duty) / (1 - duty), 0, 1), trem = (1 - s) * gt.Tsw / hurry;
      if (!g.tgt || (s < 0.8 && (this.tk = (this.tk || 0) + 1) % 4 === 0)) {
        const r1 = this.refAt(TH + trem / gt.T), rr = rot(r1.x, r1.y), da = this.wf * trem, ox = g.hw[0] - com[0], oy = g.hw[1] - com[1], G = clamp(Math.exp(w0 * trem), 1, 2.1) * auth;
        let dx = ex + rr[0] + vw[0] * 0 + g.vl[0] * trem + svx * trem + (Math.cos(da) - 1) * ox - Math.sin(da) * oy + g.vl[0] * gt.Tst * 0.5 + xi[0] * G, dy = ey + rr[1] + g.vl[1] * trem + svy * trem + Math.sin(da) * ox + (Math.cos(da) - 1) * oy + g.vl[1] * gt.Tst * 0.5 + xi[1] * G;
        const mv = [vc[0] * trem, vc[1] * trem], lim = Math.max(1.25 * g.span, 0.08); let qx = dx - mv[0], qy = dy - mv[1]; const ql = Math.hypot(qx, qy); if (ql > lim) { qx *= lim / ql; qy *= lim / ql; } let tx = g.hw[0] + mv[0] + qx, ty = g.hw[1] + mv[1] + qy;
        for (const k of legs) if (k !== g && k.state === 1) { const ddx = tx - k.pos[0], ddy = ty - k.pos[1], dd = Math.hypot(ddx, ddy), mn = (g.flat ? 0.17 : 0.03) + g.r + k.r; if (dd < mn) { const hx = g.hw[0] - k.hw[0], hy = g.hw[1] - k.hw[1], hl = Math.hypot(hx, hy) || 1; tx += (hx / hl) * (mn - dd); ty += (hy / hl) * (mn - dd); } }
        if (N === 2 && this.legs.length === 2) { const k = A[0] === g ? A[1] : A[0], l = [-sy, cy], hw = (g.hw[0] - k.hw[0]) * l[0] + (g.hw[1] - k.hw[1]) * l[1], cur = (tx - k.pos[0]) * l[0] + (ty - k.pos[1]) * l[1], mn = 0.62 * Math.abs(hw); if (cur * Math.sign(hw) < mn) { const a = mn * Math.sign(hw) - cur; tx += l[0] * a; ty += l[1] * a; } }
        const f = this.foothold(terrain, tx, ty, g, com); { const n = [f.x, f.y, f.z + g.r], k = g.tgt && Math.hypot(n[0] - g.tgt[0], n[1] - g.tgt[1]) < 0.08 ? 0.3 : 1; g.tgt = g.tgt ? [lerp(g.tgt[0], n[0], k), lerp(g.tgt[1], n[1], k), n[2]] : n; } g.tgtN = f.n; g.tv = f.v; g.want = [tx, ty];
        if (!g.lift || s < 0.3) { let mx = Math.max(g.p0[2] - g.r, f.z); for (let k = 1; k < 5; k++) { const u = k / 5, z = terrain.probe(lerp(g.p0[0], f.x, u), lerp(g.p0[1], f.y, u), com[2]).z; if (z > mx) mx = z; } g.lift = mx + g.r; }
      } else if (g.tv) { g.tgt[0] += g.tv[0] * dt; g.tgt[1] += g.tv[1] * dt; g.tgt[2] += g.tv[2] * dt; }
      const hs = (user.stepHeight > 0 ? user.stepHeight : clamp(0.115 * g.Lmax, 0.03, 0.2)) * (1 + 0.8 * (g.stub || 0)), S1 = smooth((s - 0.06) / 0.8), bz = lerp(g.p0[2], g.tgt[2], S1), B = smooth(s / 0.36) * (1 - smooth((s - 0.55) / 0.45)), wz = bz + (g.lift + hs - bz) * B - g.late * 0.9 - 0.012 * smooth((s - 0.8) / 0.2);
      this.trackTip(g, [lerp(g.p0[0], g.tgt[0], S1), lerp(g.p0[1], g.tgt[1], S1), wz], g.tgtN, P, Q, psi, dt, 3);
    }
    for (const g of legs) if (g.state === 1 || !g.canStep) { g.dofs.forEach((d, k) => { g.qik[k] = S.q[d]; g.qikd[k] = 0; g.qikdd[k] = 0; }); if (g.state === 1) { g.res *= 0.9; if (g.touch) g.tgt = null; } }
    // legs out of service are folded clear of the ground
    for (const g of legs) if (g.canStep && !A.includes(g)) { g.state = 0; const mt = this.manual && legs[this.manual.i] === g; this.trackTip(g, mt ? this.manual.p : [g.hw[0], g.hw[1], P[g.trunk][2] - this.H0 + 0.3 * g.Lmax], [0, 0, 1], P, Q, psi, dt, mt ? 6 : 3); }

    // ground plane from recent footholds
    const pl = this.plane(com, psi); this.planeEst = pl; let need = 0; for (const g of legs) if (g.canStep && (g.state === 1 ? g.touch : g.tgt)) { const h = add(P[g.trunk], qrot(Q[g.trunk], g.hipL)), t = g.state === 1 ? g.pos : g.tgt, hd = Math.hypot(h[0] - t[0], h[1] - t[1]), dz = h[2] - t[2], mxz = Math.sqrt(Math.max(0, (0.955 * g.Lmax) ** 2 - hd * hd)); need = Math.max(need, dz - mxz); }
    this.crouch = clamp(this.crouch + (need > 0 ? clamp(need * 6, 0, 0.6) : -0.05) * dt, 0, 0.35 * this.Hc);
    const zT = pl.z + this.Hc * clamp(user.ride || 1, 0.6, 1.12) - this.crouch; this.zErr = zT - com[2];
    // desired whole-body wrench about the center of mass
    const kx = 1.6 * w0 * w0, kv = 2.4 * w0, aMax = 0.65 * S.mu * S.g; let ax = kx * ed[0] + kv * ev[0] + w0 * w0 * (rP[0] - rC[0]), ay = kx * ed[1] + kv * ev[1] + w0 * w0 * (rP[1] - rC[1]); const al = Math.hypot(ax, ay); if (al > aMax) { ax *= aMax / al; ay *= aMax / al; }
    const az = clamp(110 * this.zErr - 17 * (vc[2] - this.surfVz(stand)), -0.6 * S.g, 1.1 * S.g);
    let eR = [0, 0, 0], wA = [0, 0, 0], tm = 0; const Qd = qmul(qyaw(this.psiD), qmul(qaxis([0, 1, 0], clamp(-pl.sx * 0.9, -0.5, 0.5)), qaxis([1, 0, 0], clamp(pl.sy * 0.75, -0.4, 0.4)))); const Td = { 0: Qd };
    for (let i = 0; i < L.length; i++) if (this.trunk[i]) { if (i) { let q = qmul(Td[L[i].parent], L[i].quat); L[i].joints.forEach((j, k) => { q = qmul(q, qaxis(j.axis, spT[this.linkDof[i] + k])); }); Td[i] = q; } const e = qerr(Td[i], Q[i]), m = L[i].mass; eR = mad(eR, e, m); wA = mad(wA, W[i], m); tm += m; } eR = mul(eR, 1 / tm); wA = mul(wA, 1 / tm); eR = eR.map((x) => clamp(x, -0.5, 0.5));
    const kr = 90, kw = 16, aa = [kr * eR[0] - kw * wA[0], kr * eR[1] - kw * wA[1], 0.7 * kr * eR[2] - kw * 1 * (wA[2] - this.wf)], Iv = [I[0] * aa[0] + I[3] * aa[1] + I[4] * aa[2], I[3] * aa[0] + I[1] * aa[1] + I[5] * aa[2], I[4] * aa[0] + I[5] * aa[1] + I[2] * aa[2]];
    // angular momentum the swinging legs are about to absorb must come from the ground, not from the trunk
    const acc = this.acc = new Float64Array(nd), tsw = this.tsw = new Float64Array(nd), kS = user.stiffness; let Ld = [0, 0, 0]; const la = {}, laa = {};
    if (!this.limp) for (const g of legs) if (g.state === 0) { g.dofs.forEach((d, k) => { const j = this.dof[d], w = 40 * Math.sqrt(kS * j.stiff); acc[d] = j.dis || j.lock ? 0 : clamp(w * w * (g.qik[k] - S.q[d]) + 1.8 * w * (g.qikd[k] - S.qd[d]) + 0.8 * g.qikdd[k], -4000, 4000); tsw[d] = j.arm * acc[d]; if (S.M[d] > 0) acc[d] = clamp(acc[d], -S.tauMax[d] / S.M[d], S.tauMax[d] / S.M[d]); });
      for (const c of g.chain) { let al = [0, 0, 0], a = [0, 0, 0]; for (const d of g.dofs) if (this.dof[d].link <= c && acc[d]) { al = mad(al, S.X[d], acc[d]); a = mad(a, cross(S.X[d], sub(cs[c], S.A[d])), acc[d]); } la[c] = a; laa[c] = al; const fa = mul(a, L[c].mass), ta = mul(al, L[c].mass * L[c].rg2); Ld = add(Ld, add(ta, cross(sub(cs[c], com), fa)));
        for (const d of g.dofs) if (this.dof[d].link <= c) tsw[d] += dot(S.X[d], add(ta, cross(sub(cs[c], S.A[d]), fa))); } }
    this.Ld = this.Ld ? this.Ld.map((x, k) => x + 0.5 * (Ld[k] - x)) : Ld; { const cl = Mg * Math.max(this.size, 0.3 * this.Hc) * 0.9; for (let k = 0; k < 3; k++) Iv[k] = clamp(Iv[k], -cl, cl) + clamp(this.Ld[k] * (k === 2 ? 0.8 : 0.8), -0.4 * cl, 0.4 * cl); }
    const Fw = [this.mass * ax, this.mass * ay, this.mass * (S.g + az)];
    this.wrench = { F: Fw, M: Iv, eR, wA };
    // contact force distribution
    const C = []; if (!this.limp) for (const g of legs) {
      if (g.state !== 1 || !g.touch || (g.canStep && g.trust <= 0.35)) { g.fcmd = [0, 0, 0]; continue; }
      const s = g.canStep && this.moving ? g.theta / duty : 0.5, ramp = g.canStep && this.moving && N > 1 ? clamp(0.25 + g.ts / 0.05, 0, 1) * clamp((1 - s) / 0.1 + 0.12, 0, 1) : 1; g.fcmd = [0, 0, 0]; const pr = g.touch ? terrain.probe(g.pos[0], g.pos[1], g.pos[2] + 0.02).n : [0, 0, 1], nn = pr[2] > 0.5 ? pr : [0, 0, 1];
      const mu = Math.min(0.85 * S.mu * g.mu, 1.2), pts = g.pts.length > 1 ? g.pts : [g.cen]; pts.forEach((p, k) => { const w = add(P[g.tip], qrot(Q[g.tip], p)); if (pts.length > 1 && w[2] - g.r > g.pos[2] - g.r + 0.03) return; C.push({ g, k, p: mad(w, nn, -g.r), n: nn, mu, cap: ramp * 2.2 * Mg / pts.length, f: g.fw && g.fw[k] ? g.fw[k] : [0, 0, Mg / legs.length / pts.length] }); });
    }
    this.spPD = new Float64Array(nd); for (const d of this.spine) { const j = this.dof[d], l = L[j.link], me = l.mass * (0.3 * l.len) ** 2 * 4 + 0.012 + j.tau * 0.00045, kp = Math.min(S.M[d] * 225, S.tauMax[d] / 0.12) * kS * j.stiff, kd = Math.min(S.M[d] * 27, 0.16 * me / dt, 2 * Math.sqrt(kp * me)); this.spPD[d] = clamp(kp * (spT[d] - S.q[d]) - kd * S.qd[d], -S.tauMax[d], S.tauMax[d]); }
    const nst = Math.max(1, new Set(C.map((c) => c.g)).size); this.wl = 2e-3; for (const c of C) c.f0 = [0, 0, 0];
    // Long articulated trunks with ample support: every stance leg acts as a local suspension strut (height, slope and speed of its own hip).
    // Rigid or dynamically balanced machines: one whole-body force distribution.
    const local = this.spine.length > 0 && gt.under < 0.1 && new Set(A.map((g) => g.trunk)).size > 4; this.local = local;
    if (local && !this.limp) { const gz = new Map(); for (const g of legs) if (g.gp) { const a = gz.get(g.trunk) || [0, 0]; a[0] += g.gp[2]; a[1]++; gz.set(g.trunk, a); }
      const ms = this.mass / nst; for (const c of C) { const g = c.g, t = tw[g.trunk], h = qrot(Q[g.trunk], g.hipL), vh = add(V[g.trunk], cross(W[g.trunk], h)), a = gz.get(g.trunk), zd = a[0] / a[1] + g.hip[2] + this.H0 - this.crouch, dz = clamp(zd - P[g.trunk][2] - h[2], -0.08, 0.08), rx = P[g.trunk][0] + h[0] - t.p[0], ry = P[g.trunk][1] + h[1] - t.p[1], vx = t.v[0] - t.w * ry + svx, vy = t.v[1] + t.w * rx + svy, ex1 = g.pos[0] - g.hw[0] - g.vl[0] * gt.Tst * (this.moving ? 0.5 - clamp(g.theta / duty, 0, 1) : 0), ey1 = g.pos[1] - g.hw[1] - g.vl[1] * gt.Tst * (this.moving ? 0.5 - clamp(g.theta / duty, 0, 1) : 0);
        const f = [ms * (11 * (vx - vh[0]) + 25 * ex1), ms * (11 * (vy - vh[1]) + 25 * ey1), Math.max(0, ms * (S.g + 340 * dz - 26 * vh[2]))], tl = Math.hypot(f[0], f[1]), mx = c.mu * Math.min(f[2], c.cap); if (f[2] > c.cap) f[2] = c.cap; if (tl > mx) { f[0] *= mx / (tl || 1); f[1] *= mx / (tl || 1); } c.f = mul(f, 1 / g.pts.length); } this.wres = 0; }
    if (!local) this.solveForces(C, Fw, Iv, com, S); if (!this.limp) for (const g of legs) if (g.state === 1 && !g.touch && g.kind === 0) C.push({ g, k: 9, p: [g.pos[0], g.pos[1], g.pos[2] - g.r], f: [0, 0, (0.35 * Mg) / Math.max(4, legs.length)], ghost: true }); for (const g of legs) g.fw = null; for (const c of C) { if (c.ghost) continue; (c.g.fw ??= [])[c.k] = c.f; c.g.fcmd = add(c.g.fcmd, c.f); } this.contacts = C;
    let fz = 0; for (const c of C) fz += c.f[2]; this.sup = clamp(fz / Mg, 0, 1);
    // joint torques: dynamics bias + mapped contact forces + inertia-scaled tracking
    for (let d = 0; d < nd; d++) { if (!this.limp) tau[d] = this.role[d] === 1 ? 0 : S.bias[d]; }
    for (const c of C) for (let l = c.g.tip; l > 0; l = L[l].parent) { if (this.trunk[l]) break; const a = this.linkDof[l]; for (let k = L[l].joints.length - 1; k >= 0; k--) { const d = a + k, r = sub(c.p, S.A[d]); tau[d] -= dot(cross(S.X[d], r), c.f); } }
    if (this.spine.length && !this.limp) { // trunk joints: free-body balance of everything beyond the joint under the commanded contact forces
      let F = [0, 0, 0], M = [0, 0, 0]; for (const c of C) { F = add(F, c.f); M = add(M, cross(sub(c.p, com), c.f)); } for (const c in la) { const fa = mul(la[c], L[c].mass); F = sub(F, fa); M = sub(M, add(cross(sub(cs[c], com), fa), mul(laa[c], L[c].mass * L[c].rg2))); } const ae = mul(F, 1 / this.mass), al = solve3(If, M), n = L.length, sf = [], sm = [];
      for (let i = 0; i < n; i++) { const rr = sub(cs[i], com), A = mul(add(add(ae, cross(al, rr)), la[i] || [0, 0, 0]), L[i].mass), k = L[i].mass * L[i].rg2; sf.push(A); sm.push(add(cross(cs[i], A), mul(laa[i] ? add(al, laa[i]) : al, k))); } for (const c of C) { sf[c.g.tip] = sub(sf[c.g.tip], c.f); sm[c.g.tip] = sub(sm[c.g.tip], cross(c.p, c.f)); }
      for (let i = n - 1; i > 0; i--) { if (this.trunk[i]) for (let k = 0; k < L[i].joints.length; k++) { const d = this.linkDof[i] + k; tau[d] = dot(S.X[d], sub(sm[i], cross(S.A[d], sf[i]))); } const p = L[i].parent; sf[p] = add(sf[p], sf[i]); sm[p] = add(sm[p], sm[i]); } }
    if (this.limp) { for (let d = 0; d < nd; d++) tau[d] = -S.M[d] * 6 * S.qd[d]; }
    else {
      for (const g of legs) { const sw = g.state === 0; g.dofs.forEach((d, k) => { if (sw) tau[d] += tsw[d]; else tau[d] += -S.M[d] * 3.5 * S.qd[d]; });
        if (sw && g.spin >= 0) tau[g.spin] -= S.M[g.spin] * 5 * S.qd[g.spin]; }
      for (const d of this.spine) tau[d] += this.spPD[d];
      for (const g of legs) if (!g.canStep) g.dofs.forEach((d, k) => { const w = 16 * Math.sqrt(kS * this.dof[d].stiff); g.qh ??= g.dofs.map((d) => S.q[d]); tau[d] += S.M[d] * clamp(w * w * (g.qh[k] - S.q[d]) - 1.8 * w * S.qd[d], -600, 600); });
      this.appendTargets(S, com, xi, psi, eR);
      for (const d of this.append) { const w = 11 * Math.sqrt(kS * this.dof[d].stiff); tau[d] += S.M[d] * clamp(w * w * (this.q0[d] - S.q[d]) - 1.7 * w * S.qd[d], -600, 600); }
    }
    let sat = 0; for (let d = 0; d < nd; d++) { const j = this.dof[d]; if (j.dis || j.lock) { tau[d] = 0; continue; } let m = S.tauMax[d] * user.strength; const over = Math.abs(S.qd[d]) / j.spd; if (tau[d] * S.qd[d] > 0 && over > 0.8) m *= clamp((1.35 - over) / 0.55, 0, 1); if (Math.abs(tau[d]) > m) { sat++; tau[d] = Math.sign(tau[d]) * m; } } this.sat = sat;
    this.updateTrust(dt); return tau;
  }
  surfVz(st) { if (!st.length) return 0; let s = 0; for (const g of st) s += g.vsurf[2]; return s / st.length; }
  kAt(back) { const h = this.kHist, t = this.dist - back; if (!h.length) return 0; let i = h.length - 1; while (i > 0 && h[i][0] > t) i--; return h[i][1]; }
  trunkSlopes() { const o = {}; if (!this.spine.length) return o; const z = new Map(); for (const g of this.legs) if (g.gp) { const a = z.get(g.trunk) || [0, 0]; a[0] += g.gp[2]; a[1]++; z.set(g.trunk, a); } const ks = [...z.keys()].sort((a, b) => this.rest.P[b][0] - this.rest.P[a][0]); this.slp ??= {}; ks.forEach((k, i) => { const a = ks[Math.max(0, i - 1)], b = ks[Math.min(ks.length - 1, i + 1)], dx = this.rest.P[a][0] - this.rest.P[b][0]; const s = Math.abs(dx) > 0.05 ? clamp((z.get(a)[0] / z.get(a)[1] - z.get(b)[0] / z.get(b)[1]) / dx, -0.6, 0.6) : 0; this.slp[k] = (this.slp[k] || 0) * 0.97 + s * 0.03; o[k] = this.slp[k]; }); return o; }
  trackTip(g, tw, n, P, Q, psi, dt, it) { const iq = qconj(Q[g.trunk]), t = qrot(iq, sub(tw, P[g.trunk])), yT = this.vf && Math.hypot(...this.vf) > 0 ? this.psiD : psi, prev = g.qik.slice(); let f = null, u = null; if (g.flat) { u = qrot(iq, n); const fw = [Math.cos(yT), Math.sin(yT), 0], a = mad(fw, n, -dot(fw, n)); f = qrot(iq, norm(a)); }
    this.ik(g, t, u, f, g.qik, it); g.swingT = tw; for (let k = 0; k < g.qik.length; k++) { const v = dt > 1e-5 ? clamp((g.qik[k] - prev[k]) / dt, -14, 14) : 0; const o = g.qikd[k]; g.qikd[k] = o * 0.4 + v * 0.6; g.qikdd[k] = dt > 1e-5 ? g.qikdd[k] * 0.7 + 0.3 * clamp((g.qikd[k] - o) / dt, -900, 900) : 0; } }
  foothold(ter, x, y, g, com) {
    const at = (x, y) => { const c = ter.probe(x, y, com[2] - 0.05), e = Math.max(g.r, g.flat ? 0.1 : 0.04); let d = 0; for (const o of [[e, 0], [-e, 0], [0, e], [0, -e]]) { const z = ter.probe(x + o[0], y + o[1], com[2] - 0.05).z; d = Math.max(d, Math.abs(z - c.z)); } return { x, y, z: c.z, n: c.n, v: c.v, rough: d, id: c.id }; };
    const z0 = this.planeEst ? this.planeEst.at(x, y) : 0, c0 = at(x, y); if (c0.rough < 0.02 && Math.abs(c0.z - z0) < 0.3 * g.Lmax) return c0;
    const cost = (c, d) => d * d * 14 + Math.min(c.rough, 0.3) * 3.2 + (c.z < z0 - 0.45 * g.Lmax ? 6 : 0) + Math.max(0, Math.abs(c.z - z0) - 0.25 * g.Lmax) * 4 + (1 - c.n[2]) * 0.8; let b = c0, bc = cost(c0, 0);
    for (const r of [0.05, 0.1, 0.16, 0.24]) for (let k = 0; k < 8; k++) { const a = (k * TAU) / 8, dx = r * Math.cos(a), dy = r * Math.sin(a); if (r * r * 14 >= bc) continue; const c = at(x + dx, y + dy), q = cost(c, r); if (q < bc) { bc = q; b = c; } } return b;
  }
  plane(com, psi) { // regularised least squares z = z0 + sx*x' + sy*y' in the heading frame
    const c = Math.cos(psi), s = Math.sin(psi); let n = 0, X = 0, Y = 0, Z = 0; const p = []; for (const g of this.legs) if (g.gp) { const dx = g.gp[0] - com[0], dy = g.gp[1] - com[1]; if (Math.hypot(dx, dy) > 3 * this.size + 1) continue; p.push([c * dx + s * dy, -s * dx + c * dy, g.gp[2]]); }
    this.pf ??= { z: null, sx: 0, sy: 0 }; if (p.length) { for (const q of p) { X += q[0]; Y += q[1]; Z += q[2]; n++; } X /= n; Y /= n; Z /= n; let xx = 0.02 * n * this.size, yy = 0.02 * n * this.size, xy = 0, xz = 0, yz = 0; for (const q of p) { const a = q[0] - X, b = q[1] - Y, d = q[2] - Z; xx += a * a; yy += b * b; xy += a * b; xz += a * d; yz += b * d; } const D = xx * yy - xy * xy || 1e-9, sx = clamp((xz * yy - yz * xy) / D, -0.7, 0.7), sy = clamp((yz * xx - xz * xy) / D, -0.7, 0.7), z = Z - sx * X - sy * Y; const k = 0.04; if (this.pf.z === null) this.pf.z = z; this.pf.z += k * (z - this.pf.z); this.pf.sx += k * (sx - this.pf.sx); this.pf.sy += k * (sy - this.pf.sy); } if (this.pf.z === null) this.pf.z = com[2] - this.Hc;
    const f = this.pf; return { z: f.z, sx: f.sx, sy: f.sy, at: (x, y) => { const dx = x - com[0], dy = y - com[1]; return f.z + f.sx * (c * dx + s * dy) + f.sy * (-s * dx + c * dy); } }; }
  solveForces(C, F, M, com, S) { // friction-cone projected block coordinate descent on wrench error + normalised motor effort
    const n = C.length; if (!n) return; const wt = 1 / (0.24 * 0.24), wy = wt * 0.15, wx = [1, 1, 1.6], eps = ((0.2 * this.mass * S.g) / Math.max(3, new Set(C.map((c) => c.g)).size)) ** 2; const r = [-F[0], -F[1], -F[2], -M[0], -M[1], -M[2]], sp = this.spine, ns = sp.length, rs = new Float64Array(ns), si = {}; sp.forEach((d, i) => { si[d] = i; rs[i] = -(S.bias[d] * 1 + this.spPD[d]) / Math.max(5, S.tauMax[d]); });
    for (const c of C) { c.r = sub(c.p, com); const J = [], sj = (c.sj = []); for (let l = c.g.tip; l > 0; l = this.links[l].parent) { const a = this.linkDof[l]; for (let k = 0; k < this.links[l].joints.length; k++) { const d = a + k, j = this.dof[d], v = cross(S.X[d], sub(c.p, S.A[d])), tm = j.lock ? 1e9 : j.dis ? 4 : Math.max(5, S.tauMax[d]); const e = [v[0] / tm, v[1] / tm, v[2] / tm]; if (si[d] !== undefined) sj.push(si[d], e[0], e[1], e[2]); else J.push(e); } }
      const H = new Float64Array(9), R = c.r; const G = [[0, R[2], -R[1]], [-R[2], 0, R[0]], [R[1], -R[0], 0]]; // columns: moment of unit forces
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { let s = a === b ? wx[a] + this.wl : 0; s += wt * (G[a][0] * G[b][0] + G[a][1] * G[b][1]) + wy * G[a][2] * G[b][2]; let q = 0; for (const j of J) q += j[a] * j[b]; let qs = 0; for (let i = 0; i < sj.length; i += 4) qs += sj[i + 1 + a] * sj[i + 1 + b]; H[a * 3 + b] = s + eps * (q + qs); c.K ??= new Float64Array(9); c.K[a * 3 + b] = eps * q + (a === b ? this.wl : 0); }
      c.G = G; const [a, b, cc, d, e, f, g, h, i] = H, A = e * i - f * h, B = -(d * i - f * g), D = d * h - e * g, det = a * A + b * B + cc * D; c.Hi = [A / det, -(b * i - cc * h) / det, (b * f - cc * e) / det, B / det, (a * i - cc * g) / det, -(a * f - cc * d) / det, D / det, -(a * h - b * g) / det, (a * e - b * d) / det];
      const f0 = c.f; for (let k = 0; k < 3; k++) r[k] += f0[k]; for (let i = 0; i < sj.length; i += 4) rs[sj[i]] += sj[i + 1] * f0[0] + sj[i + 2] * f0[1] + sj[i + 3] * f0[2]; for (let k = 0; k < 3; k++) for (let m = 0; m < 3; m++) r[3 + m] += G[k][m] * f0[k]; }
    const sweeps = n > 16 ? 16 : 30; for (let it = 0; it < sweeps; it++) for (const c of C) {
      const f = c.f, G = c.G, K = c.K, g = [0, 0, 0]; for (let a = 0; a < 3; a++) g[a] = wx[a] * r[a] + wt * (G[a][0] * r[3] + G[a][1] * r[4]) + wy * G[a][2] * r[5] + K[a * 3] * f[0] + K[a * 3 + 1] * f[1] + K[a * 3 + 2] * f[2] - this.wl * c.f0[a]; const sj = c.sj; for (let i = 0; i < sj.length; i += 4) { const e = eps * rs[sj[i]]; g[0] += sj[i + 1] * e; g[1] += sj[i + 2] * e; g[2] += sj[i + 3] * e; }
      const h = c.Hi; let nf = [f[0] - (h[0] * g[0] + h[1] * g[1] + h[2] * g[2]), f[1] - (h[3] * g[0] + h[4] * g[1] + h[5] * g[2]), f[2] - (h[6] * g[0] + h[7] * g[1] + h[8] * g[2])];
      const N = c.n; let fn = dot(nf, N); if (fn <= 0) nf = [0, 0, 0]; else { let tv = mad(nf, N, -fn); fn = Math.min(fn, c.cap); const tl = len(tv), mx = c.mu * fn; if (tl > mx) tv = mul(tv, mx / tl); nf = mad(tv, N, fn); }
      const d0 = nf[0] - f[0], d1 = nf[1] - f[1], d2 = nf[2] - f[2]; r[0] += d0; r[1] += d1; r[2] += d2; for (let m = 0; m < 3; m++) r[3 + m] += G[0][m] * d0 + G[1][m] * d1 + G[2][m] * d2; for (let i = 0; i < sj.length; i += 4) rs[sj[i]] += sj[i + 1] * d0 + sj[i + 2] * d1 + sj[i + 3] * d2; c.f = nf; }
    this.wres = Math.hypot(r[0], r[1], r[2]) / (this.mass * S.g);
  }
  appendTargets(S, com, xi, psi, eR) { // tails, arms and heads: pushed against balance error, otherwise rest pose
    const c = Math.cos(psi), s = Math.sin(psi), lx = c * xi[0] + s * xi[1], ly = -s * xi[0] + c * xi[1], R = this.rest;
    for (const d of this.append) { const j = this.dof[d], a = qrot(R.Q[j.link], j.axis), arm = sub(R.P[j.link], this.com0), rear = arm[0] < 0 ? -1 : 1; let q = 0; if (Math.abs(a[2]) > 0.7) q = -rear * Math.sign(a[2]) * clamp(ly * 1.6, -0.5, 0.5) * -1; else if (Math.abs(a[1]) > 0.7) q = -Math.sign(a[1]) * rear * clamp(lx * 0.8 - eR[1] * 0.6, -0.4, 0.4); 
      if (Math.abs(a[1]) > 0.7 && this.moving && Math.abs(arm[1]) > 0.12) { let b = null; for (const g of this.legs) if (g.canStep && g.pos && Math.sign(g.home[1]) === Math.sign(arm[1]) && (!b || Math.abs(g.home[0] - arm[0]) < Math.abs(b.home[0] - arm[0]))) b = g; if (b && this.A.length <= 2) { const fx = c * (b.pos[0] - b.hw[0]) + s * (b.pos[1] - b.hw[1]); q += Math.sign(a[1]) * clamp(1.1 * fx, -0.45, 0.45); } }
      if (this.arm && this.arm.dofs.includes(d)) continue; this.q0[d] += clamp(clamp(q, j.lo * 0.8, j.hi * 0.8) - this.q0[d], -0.02, 0.02); }
    const m = this.manual; if (m && m.i < 0 && m.link > 0) { // dragged arm, head or tail tip
      if (!this.arm || this.arm.tip !== m.link) this.arm = this.makeArm(m.link); const g = this.arm, iq = qconj(S.Q[g.trunk]), qa = g.dofs.map((d) => this.q0[d]); this.ik(g, qrot(iq, sub(m.p, S.P[g.trunk])), null, null, qa, 6); g.dofs.forEach((d, k) => { this.q0[d] += clamp(qa[k] - this.q0[d], -0.03, 0.03); }); g.pos = add(S.P[g.tip], qrot(S.Q[g.tip], g.cen)); } else this.arm = null;
  }
  updateTrust(dt) { // a leg that repeatedly fails to carry its commanded load is taken out of the gait
    for (const g of this.legs) { if (!g.canStep) continue; if (g.state === 1 && g.ts > 0.06 && g.trust > 0.35 && !this.limp) { g.ac = (g.ac || 0) + Math.max(0, g.fcmd[2]) * dt; g.am = (g.am || 0) + Math.max(0, Math.min(g.fz, 3 * g.fcmd[2] + 1)) * dt; g.hasLoad = true; } else if (g.state === 0 && g.hasLoad) { const m = g.ac > 0.02 * this.mass * 9.8 * 0.1 ? clamp(g.am / g.ac, 0, 1) : 1; g.trust = clamp(g.trust * 0.6 + 0.4 * clamp((m - 0.15) / 0.4, 0, 1), 0, 1); g.ac = g.am = 0; g.hasLoad = false; if (g.trust <= 0.35) this.dirty = true; } }
  }
  telemetry() { return { gait: this.gait, phase: this.TH, legs: this.legs, margin: this.margin }; }
}

function solve3(I, b) { const [a, e, i, d, f, h] = I, x = a, y = d, z = f, A = e * i - h * h, B = z * h - y * i, C = y * h - e * z, D = x * A + y * B + z * C || 1e-9; return [(A * b[0] + B * b[1] + C * b[2]) / D, (B * b[0] + (x * i - z * z) * b[1] + (y * z - x * h) * b[2]) / D, (C * b[0] + (y * z - x * h) * b[1] + (x * e - y * y) * b[2]) / D]; }
