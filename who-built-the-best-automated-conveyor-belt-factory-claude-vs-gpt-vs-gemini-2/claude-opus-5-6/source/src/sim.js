// Coupled structural + rigid body simulation core. No rendering code; runs in a worker or in Node.
//  * Structure: rigid elements joined by 6-DOF section springs (rigid-body-spring / applied-element style).
//    Implicit dynamics (M/h² + C/h + K)Δ = r is solved with block-Jacobi preconditioned conjugate gradients.
//    Joint forces are checked against section capacity; overload flows plastically and accumulates damage until rupture.
//  * Anything with no load path to a fixed foundation becomes a free compound rigid body. Contact impulses are fed
//    back into the same structural solve, so falling pieces break where their own joints are overloaded.
import { MATS, K, STEEL, GLASS, CONCRETE, BRICK, WOOD } from './building.js';
export const H = 1 / 60, SUB = 3, MAXE = 5200, MAXJ = 16000, GID = 2 * MAXE, STRIDE = 14;
const SOFT = 0.1;          // uniform stiffness scale: leaves force distribution unchanged, keeps the implicit solve well conditioned
const ALPHA = 0.35, BETA = 0.006, DUCT = 4, RESERVE = 0.8, SLOP = 0.012, MARGIN = 0.03;
const F64 = Float64Array, I32 = Int32Array, U8 = Uint8Array;

export class Sim {
  constructor() {
    this.g = 9.81; this.strength = 1; this.maxDebris = 1000;
    const E = MAXE, J = MAXJ;
    this.ex = new F64(3 * E); this.eq = new F64(4 * E); this.eh = new F64(3 * E); this.em = new F64(E); this.eI = new F64(3 * E);
    this.emat = new U8(E); this.ekind = new U8(E); this.emem = new I32(E); this.ebody = new I32(E); this.alive = new U8(E); this.fixed = new U8(E);
    this.edmg = new F64(E); this.eutil = new F64(E); this.ebend = new F64(E); this.egrad = new F64(3 * E); this.eflag = new U8(E); this.esmooth = new F64(E);
    this.eload = new F64(E); this.egen = new U8(E);
    this.u = new F64(6 * E); this.v = new F64(6 * E); this.ur = new F64(6 * E); this.fp = new F64(6 * E); this.fc = new F64(6 * E); this.fsleep = new F64(3 * E);
    this.r = new F64(6 * E); this.z = new F64(6 * E); this.pp = new F64(6 * E); this.Ap = new F64(6 * E); this.dx = new F64(6 * E); this.pre = new F64(36 * E); this.dirty = new U8(E);
    // joints
    this.ja = new I32(J); this.jb = new I32(J); this.jalive = new U8(J); this.jp = new F64(3 * J); this.jf = new F64(9 * J); this.jk = new F64(6 * J); this.jc = new F64(6 * J);
    this.jpl = new F64(6 * J); this.jd = new F64(J); this.jmu = new F64(J); this.jar = new F64(J); this.jmat = new U8(J); this.jutil = new F64(J); this.jforce = new F64(6 * J);
    this.jra = new F64(3 * J); this.jrb = new F64(3 * J); this.jD = new F64(12 * J);
    // bodies
    this.bx = new F64(3 * E); this.bq = new F64(4 * E); this.bc = new F64(3 * E); this.bm = new F64(E); this.bI = new F64(9 * E); this.balive = new U8(E); this.bsleep = new U8(E); this.btimer = new F64(E); this.banc = new F64(3 * E);
    this.bR = new F64(9 * E); this.bstress = new U8(E);
    // solver velocity slots: [0,MAXE) bodies, [MAXE,2MAXE) grounded elements, last = world
    const Sv = 2 * E + 1; this.sv = new F64(6 * Sv); this.sm = new F64(Sv); this.sI = new F64(9 * Sv);
    // shapes
    this.sc = new F64(3 * E); this.sr = new F64(9 * E); this.sb = new F64(3 * E);
    const C = 60000; this.C = C; this.cA = new I32(C); this.cB = new I32(C); this.ceA = new I32(C); this.ceB = new I32(C);
    this.cn = new F64(9 * C); this.cra = new F64(3 * C); this.crb = new F64(3 * C); this.cs = new F64(C); this.cm = new F64(3 * C); this.cj = new F64(3 * C); this.cT = new F64(C); this.cmu = new F64(C); this.cp = new F64(3 * C); this.cv0 = new F64(C);
    this.oj = new F64(3 * C); this.op = new F64(3 * C); this.pairs = new Map(); this.oldPairs = new Map();
    this.HS = 16384; this.head = new I32(this.HS); this.next = new I32(200000); this.item = new I32(200000); this.stamp = new I32(E);
    this.free = []; this.listeners = [];
    this.reset({ els: [], joints: [], ignore: new Set(), mem: [] });
  }

  reset(model) {
    for (const k in this) if (ArrayBuffer.isView(this[k])) this[k].fill(0); // nothing from the previous run may survive
    for (const k of ['crush', 'brel', 'splitB', 'toBreak', 'bnc', 'stampS', 'bforce', 'bload', 'bheld']) delete this[k];
    this.ne = 0; this.nj = 0; this.nb = 0; this.ej = []; this.belems = []; this.free = []; this.events = []; this.newEls = [];
    this.time = 0; this.steps = 0; this.nc = 0; this.pairs.clear(); this.oldPairs.clear(); this.ignore = new Set(model.ignore);
    this.balive.fill(0); this.bsleep.fill(0); this.jalive.fill(0); this.alive.fill(0); this.stamp.fill(-1); this.fsleep.fill(0); this.fp.fill(0); this.fc.fill(0);
    this.sv.fill(0); this.sm.fill(0); this.u.fill(0); this.v.fill(0); this.ur.fill(0); this.jpl.fill(0); this.jd.fill(0); this.edmg.fill(0); this.eutil.fill(0); this.esmooth.fill(0); this.ebend.fill(0); this.egrad.fill(0); this.eflag.fill(0); this.egen.fill(0);
    this.sleepInfo = new Map(); this.forces = []; this.quake = null; this.blasts = [];
    this.stats = { bodies: 0, awake: 0, contacts: 0, joints: 0, broken: 0, iters: 0, structMs: 0, contactMs: 0, maxUtil: 0, energy: 0, debris: 0 };
    this.structAwake = true; this.quiet = 0; this.topo = true; this.poseDirty = true;
    for (const e of model.els) this.addElement(e);
    for (const j of model.joints) this.addJoint(j);
    this.mem = model.mem;
    for (let e = 0; e < this.ne; e++) this.ebody[e] = -1;
    this.settle();
  }

  addElement(e) {
    const i = this.ne++, M = MATS[e.mat]; this.alive[i] = 1; this.dirty[i] = 1;
    for (let c = 0; c < 3; c++) { this.ex[3 * i + c] = e.x[c]; this.eh[3 * i + c] = e.h[c]; }
    for (let c = 0; c < 4; c++) this.eq[4 * i + c] = e.q[c];
    this.emat[i] = e.mat; this.ekind[i] = e.kind; this.emem[i] = e.member === undefined ? -1 : e.member; this.fixed[i] = e.fixed ? 1 : 0; this.ebody[i] = -1;
    const vol = 8 * e.h[0] * e.h[1] * e.h[2] * (e.kind === K.BALL ? 0.5236 : 1);
    let m = e.mass || Math.max(1.5, vol * M.rho * (e.af < 1 ? e.af : 1)); if (e.kind === K.DESK || e.kind === K.SHELF) m = 45;
    this.eload[i] = e.mass ? 0 : (e.load || 0) * 4 * e.h[0] * e.h[2]; m += this.eload[i]; this.em[i] = m; this.inertia(i); this.ej[i] = []; this.eflag[i] = 0;
    this.newEls.push(i); return i;
  }
  inertia(i) { // diagonal inertia in the build frame
    const m = this.em[i], h = this.eh, q = this.eq, a = 3 * i, R = qmat(q, 4 * i, _R1);
    const l = this.ekind[i] === K.BALL ? [0.4 * m * h[a] * h[a], 0.4 * m * h[a] * h[a], 0.4 * m * h[a] * h[a]] : [m / 3 * (h[a + 1] ** 2 + h[a + 2] ** 2), m / 3 * (h[a] ** 2 + h[a + 2] ** 2), m / 3 * (h[a] ** 2 + h[a + 1] ** 2)];
    for (let c = 0; c < 3; c++) this.eI[a + c] = Math.max(1e-3, R[c] ** 2 * l[0] + R[3 + c] ** 2 * l[1] + R[6 + c] ** 2 * l[2]);
  }
  addJoint(d) {
    if (this.nj >= MAXJ) return; const j = this.nj++;
    this.ja[j] = d.a; this.jb[j] = d.b; this.jalive[j] = 1; this.jmu[j] = d.mu; this.jar[j] = d.area; this.jmat[j] = d.mat; this.jutil[j] = 0; this.jd[j] = 0;
    for (let c = 0; c < 3; c++) { this.jp[3 * j + c] = d.p[c]; this.jf[9 * j + c] = d.n[c]; this.jf[9 * j + 3 + c] = d.t1[c]; this.jf[9 * j + 6 + c] = d.t2[c]; this.jra[3 * j + c] = d.p[c] - this.ex[3 * d.a + c]; this.jrb[3 * j + c] = d.p[c] - this.ex[3 * d.b + c]; }
    for (let c = 0; c < 6; c++) { this.jk[6 * j + c] = d.k[c] * SOFT; this.jc[6 * j + c] = d.c[c]; }
    const D = this.jD, f = this.jf, k = this.jk; let o = 12 * j;
    for (let s = 0; s < 2; s++) { const q = 6 * j + 3 * s; let w = o + 6 * s;
      for (let r = 0; r < 3; r++) for (let c = r; c < 3; c++) D[w++] = k[q] * f[9 * j + r] * f[9 * j + c] + k[q + 1] * f[9 * j + 3 + r] * f[9 * j + 3 + c] + k[q + 2] * f[9 * j + 6 + r] * f[9 * j + 6 + c]; }
    this.ej[d.a].push(j); this.ej[d.b].push(j);
  }

  // ---------- structural solver ----------
  gather(all) {
    const L = this.actE || (this.actE = new I32(MAXE)), JL = this.actJ || (this.actJ = new I32(MAXJ)); let n = 0, m = 0;
    const act = this.act || (this.act = new U8(MAXE));
    for (let e = 0; e < this.ne; e++) {
      act[e] = 0; if (!this.alive[e] || this.fixed[e]) continue; const b = this.ebody[e];
      if (b < 0 ? (all || this.structAwake) : this.bstress[b]) { act[e] = 1; L[n++] = e; }
    }
    for (let j = 0; j < this.nj; j++) if (this.jalive[j] && (act[this.ja[j]] || act[this.jb[j]])) JL[m++] = j;
    this.nAct = n; this.mAct = m;
  }
  precond(mh, kf) {
    const P = this.pre, D = this.jD, A = _A66;
    for (let i = 0; i < this.nAct; i++) {
      const e = this.actE[i]; if (!this.dirty[e]) continue; this.dirty[e] = 0; A.fill(0);
      const m = this.em[e] * mh; A[0] = A[7] = A[14] = m; A[21] = this.eI[3 * e] * mh; A[28] = this.eI[3 * e + 1] * mh; A[35] = this.eI[3 * e + 2] * mh;
      const js = this.ej[e];
      for (let q = 0; q < js.length; q++) {
        const j = js[q]; if (!this.jalive[j]) continue; const r = this.ja[j] === e ? this.jra : this.jrb, x = r[3 * j], y = r[3 * j + 1], z = r[3 * j + 2], o = 12 * j;
        const T = [D[o], D[o + 1], D[o + 2], D[o + 1], D[o + 3], D[o + 4], D[o + 2], D[o + 4], D[o + 5]], Q = [D[o + 6], D[o + 7], D[o + 8], D[o + 7], D[o + 9], D[o + 10], D[o + 8], D[o + 10], D[o + 11]];
        // displacement at p = u + θ×r = [I, X] with X = -[r]x
        const X = [0, z, -y, -z, 0, x, y, -x, 0];
        for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
          A[6 * a + b] += kf * T[3 * a + b]; let tx = 0, xt = 0;
          for (let c = 0; c < 3; c++) tx += T[3 * a + c] * X[3 * c + b];
          A[6 * a + 3 + b] += kf * tx; A[6 * (3 + b) + a] += kf * tx;
          for (let c = 0; c < 3; c++) for (let d = 0; d < 3; d++) xt += X[3 * c + a] * T[3 * c + d] * X[3 * d + b];
          A[6 * (3 + a) + 3 + b] += kf * (Q[3 * a + b] + xt);
        }
      }
      inv6(A, P, 36 * e);
    }
  }
  apply(x, y, mh, kf) { // y = (M mh + K kf) x
    const L = this.actE, n = this.nAct, em = this.em, eI = this.eI;
    for (let i = 0; i < n; i++) { const e = L[i], o = 6 * e, m = em[e] * mh; y[o] = m * x[o]; y[o + 1] = m * x[o + 1]; y[o + 2] = m * x[o + 2]; y[o + 3] = eI[3 * e] * mh * x[o + 3]; y[o + 4] = eI[3 * e + 1] * mh * x[o + 4]; y[o + 5] = eI[3 * e + 2] * mh * x[o + 5]; }
    const JL = this.actJ, D = this.jD, ja = this.ja, jb = this.jb, ra = this.jra, rb = this.jrb;
    for (let i = 0, m = this.mAct; i < m; i++) {
      const j = JL[i], a = 6 * ja[j], b = 6 * jb[j], q = 3 * j, o = 12 * j;
      const ax = ra[q], ay = ra[q + 1], az = ra[q + 2], bx = rb[q], by = rb[q + 1], bz = rb[q + 2];
      const a3 = x[a + 3], a4 = x[a + 4], a5 = x[a + 5], b3 = x[b + 3], b4 = x[b + 4], b5 = x[b + 5];
      const dx = x[b] + b4 * bz - b5 * by - x[a] - a4 * az + a5 * ay, dy = x[b + 1] + b5 * bx - b3 * bz - x[a + 1] - a5 * ax + a3 * az, dz = x[b + 2] + b3 * by - b4 * bx - x[a + 2] - a3 * ay + a4 * ax;
      const px = b3 - a3, py = b4 - a4, pz = b5 - a5;
      const fx = kf * (D[o] * dx + D[o + 1] * dy + D[o + 2] * dz), fy = kf * (D[o + 1] * dx + D[o + 3] * dy + D[o + 4] * dz), fz = kf * (D[o + 2] * dx + D[o + 4] * dy + D[o + 5] * dz);
      const mx = kf * (D[o + 6] * px + D[o + 7] * py + D[o + 8] * pz), my = kf * (D[o + 7] * px + D[o + 9] * py + D[o + 10] * pz), mz = kf * (D[o + 8] * px + D[o + 10] * py + D[o + 11] * pz);
      y[b] += fx; y[b + 1] += fy; y[b + 2] += fz; y[b + 3] += mx + by * fz - bz * fy; y[b + 4] += my + bz * fx - bx * fz; y[b + 5] += mz + bx * fy - by * fx;
      y[a] -= fx; y[a + 1] -= fy; y[a + 2] -= fz; y[a + 3] -= mx + ay * fz - az * fy; y[a + 4] -= my + az * fx - ax * fz; y[a + 5] -= mz + ax * fy - ay * fx;
    }
  }
  pcg(mh, kf, maxIt, tol) { // solves for this.dx (initial guess given), rhs in this.r
    const { r, z, pp, Ap, dx, pre, actE: L } = this, n = this.nAct; if (!n) return 0;
    // fixed neighbours never move: their entries stay zero
    let bn = 0; for (let i = 0; i < n; i++) { const w = this.em[L[i]] * Math.max(2, this.g); bn += w * w; }
    this.apply(dx, Ap, mh, kf);
    // Scale the inertial guess by exact line search. The quadratic energy then starts <= 0 and CG only lowers it,
    // so stopping early can never add energy to the structure.
    let gr = 0, gg = 0; for (let i = 0; i < n; i++) { const o = 6 * L[i]; for (let c = 0; c < 6; c++) { gr += dx[o + c] * r[o + c]; gg += dx[o + c] * Ap[o + c]; } }
    const sc = gg > 0 ? gr / gg : 0; for (let i = 0; i < n; i++) { const o = 6 * L[i]; for (let c = 0; c < 6; c++) { dx[o + c] *= sc; Ap[o + c] *= sc; } }
    let rz = 0;
    const prec = () => { let s = 0; for (let i = 0; i < n; i++) { const e = L[i], o = 6 * e, q = 36 * e; const a = r[o], b = r[o + 1], c = r[o + 2], d = r[o + 3], f = r[o + 4], g = r[o + 5];
      for (let k = 0; k < 6; k++) { const w = q + 6 * k, val = pre[w] * a + pre[w + 1] * b + pre[w + 2] * c + pre[w + 3] * d + pre[w + 4] * f + pre[w + 5] * g; z[o + k] = val; s += val * r[o + k]; } } return s; };
    for (let i = 0; i < n; i++) { const o = 6 * L[i]; for (let c = 0; c < 6; c++) r[o + c] -= Ap[o + c]; }
    rz = prec(); for (let i = 0; i < n; i++) { const o = 6 * L[i]; for (let c = 0; c < 6; c++) pp[o + c] = z[o + c]; }
    const stop = tol * tol * (bn + 1); let it = 0;
    for (; it < maxIt; it++) {
      let rr = 0; for (let i = 0; i < n; i++) { const o = 6 * L[i]; rr += r[o] * r[o] + r[o + 1] * r[o + 1] + r[o + 2] * r[o + 2] + r[o + 3] * r[o + 3] + r[o + 4] * r[o + 4] + r[o + 5] * r[o + 5]; }
      if (rr <= stop || !(rz > 0)) break;
      this.apply(pp, Ap, mh, kf); let pAp = 0; for (let i = 0; i < n; i++) { const o = 6 * L[i]; pAp += pp[o] * Ap[o] + pp[o + 1] * Ap[o + 1] + pp[o + 2] * Ap[o + 2] + pp[o + 3] * Ap[o + 3] + pp[o + 4] * Ap[o + 4] + pp[o + 5] * Ap[o + 5]; }
      if (!(pAp > 0)) break; const al = rz / pAp;
      for (let i = 0; i < n; i++) { const o = 6 * L[i]; for (let c = 0; c < 6; c++) { dx[o + c] += al * pp[o + c]; r[o + c] -= al * Ap[o + c]; } }
      const nz = prec(), be = nz / rz; rz = nz; for (let i = 0; i < n; i++) { const o = 6 * L[i]; for (let c = 0; c < 6; c++) pp[o + c] = z[o + c] + be * pp[o + c]; }
    }
    return it;
  }
  settle() { // static equilibrium under self weight
    this.splitGround(true);
    this.dirty.fill(1); this.gather(true); const mh = 1e-3, L = this.actE; this.precond(mh, 1); this.dx.fill(0);
    for (let i = 0; i < this.nAct; i++) { const e = L[i], o = 6 * e; for (let c = 0; c < 6; c++) this.r[o + c] = 0; this.r[o + 1] = -this.em[e] * this.g; }
    this.stats.iters = this.pcg(mh, 1, 4000, 2e-5);
    for (let i = 0; i < 6 * this.ne; i++) { this.u[i] = this.dx[i]; this.ur[i] = this.dx[i]; this.v[i] = 0; }
    this.dirty.fill(1); this.toBreak = []; this.structAwake = true; this.bstress.fill(0); this.crush = new Map();
    for (let k = 0; k < 90; k++) { this.jointForces(true); if (!this.moved) break; this.structStep(); this.jd.fill(0); this.toBreak = []; } // let hot spots yield and redistribute before time starts
    this.moved = false; this.jd.fill(0); this.ebend.fill(0); this.v.fill(0); for (let i = 0; i < 6 * this.ne; i++) this.ur[i] = this.u[i];
    this.gather(true); this.jointForces(false); this.elementStress(); this.poseDirty = true;
  }

  // joint forces from current displacement; optionally evolve plasticity/damage
  jointForces(evolve) {
    const { actJ: JL, u, jp, jf, jk, jc, jpl, jforce, jutil, jra: ra, jrb: rb } = this; let mx = 0; const st = 1 / Math.max(0.02, this.strength * RESERVE);
    for (let i = 0; i < this.mAct; i++) {
      const j = JL[i], a = 6 * this.ja[j], b = 6 * this.jb[j], q = 3 * j, s = 6 * j, f = 9 * j;
      const ax = ra[q], ay = ra[q + 1], az = ra[q + 2], bx = rb[q], by = rb[q + 1], bz = rb[q + 2];
      const a3 = u[a + 3], a4 = u[a + 4], a5 = u[a + 5], b3 = u[b + 3], b4 = u[b + 4], b5 = u[b + 5];
      const dx = u[b] + b4 * bz - b5 * by - u[a] - a4 * az + a5 * ay, dy = u[b + 1] + b5 * bx - b3 * bz - u[a + 1] - a5 * ax + a3 * az, dz = u[b + 2] + b3 * by - b4 * bx - u[a + 2] - a3 * ay + a4 * ax;
      const px = b3 - a3, py = b4 - a4, pz = b5 - a5;
      for (let c = 0; c < 3; c++) {
        const nX = jf[f + 3 * c], nY = jf[f + 3 * c + 1], nZ = jf[f + 3 * c + 2];
        jforce[s + c] = jk[s + c] * (nX * dx + nY * dy + nZ * dz - jpl[s + c]); jforce[s + 3 + c] = jk[s + 3 + c] * (nX * px + nY * py + nZ * pz - jpl[s + 3 + c]);
      }
      const w = st / (1 - 0.45 * this.jd[j]);
      const N = jforce[s], ten = N > 0 ? N / jc[s + 1] : -N / jc[s];
      const V = Math.hypot(jforce[s + 1], jforce[s + 2]) / jc[s + 2] + Math.abs(jforce[s + 3]) / jc[s + 3];
      const M = Math.abs(jforce[s + 4]) / jc[s + 4] + Math.abs(jforce[s + 5]) / jc[s + 5];
      const ut = Math.max(ten + M, V) * w; jutil[j] = ut; if (ut > mx) mx = ut;
      if (evolve && ut > 1) {
        // return to the yield surface; overshoot (in yield-displacement units) consumes ductility
        const ex = ut - 1, back = 1 - 1 / ut; if (this.settling) this.moved = true; for (let c = 0; c < 6; c++) jpl[s + c] += back * jforce[s + c] / jk[s + c];
        const hinge = Math.min(0.5, back * (Math.abs(jforce[s + 4] / jk[s + 4]) + Math.abs(jforce[s + 5] / jk[s + 5])));
        if (this.jmat[j] === STEEL) { this.ebend[this.ja[j]] = Math.min(1, this.ebend[this.ja[j]] + hinge * 3); this.ebend[this.jb[j]] = Math.min(1, this.ebend[this.jb[j]] + hinge * 3); }
        this.jd[j] += ex / this.jmu[j] * DUCT; this.moved = true;
        if (this.jd[j] >= 1 || ut > 6 + 2 * this.jmu[j]) this.toBreak.push(j);
      }
    }
    this.stats.maxUtil = mx;
  }
  elementStress() {
    const { eutil, egrad, jutil } = this;
    for (let i = 0; i < this.nAct; i++) {
      const e = this.actE[i], js = this.ej[e]; let m = 0, s = 0, n = 0; for (const j of js) if (this.jalive[j]) { const u = jutil[j]; if (u > m) m = u; s += u; n++; }
      eutil[e] = m; const g = 3 * e; egrad[g] = egrad[g + 1] = egrad[g + 2] = 0; if (!n) continue; const mean = s / n; this.esmooth[e] = mean;
      const R = qmat(this.eq, 4 * e, _R1); let w0 = 0.05, w1 = 0.05, w2 = 0.05, g0 = 0, g1 = 0, g2 = 0;
      for (const j of js) if (this.jalive[j]) {
        const r = this.ja[j] === e ? this.jra : this.jrb, q = 3 * j, d = jutil[j] - mean;
        const a = (r[q] * R[0] + r[q + 1] * R[1] + r[q + 2] * R[2]) / this.eh[g], b = (r[q] * R[3] + r[q + 1] * R[4] + r[q + 2] * R[5]) / this.eh[g + 1], c = (r[q] * R[6] + r[q + 1] * R[7] + r[q + 2] * R[8]) / this.eh[g + 2];
        g0 += d * a; g1 += d * b; g2 += d * c; w0 += a * a; w1 += b * b; w2 += c * c;
      }
      egrad[g] = g0 / w0; egrad[g + 1] = g1 / w1; egrad[g + 2] = g2 / w2;
    }
  }

  structStep() {
    const t0 = now(); this.gather(false); this.toBreak = []; this.moved = false;
    if (!this.nAct) { this.stats.structMs *= 0.9; this.stats.iters = 0; return; }
    const { actE: L, u, v, r, fc, fp, em, eI, dx } = this, mh = 1 / (H * H) + ALPHA / H, kf = 1 + BETA / H, g = this.g;
    if (this.preMh !== mh) { this.preMh = mh; this.dirty.fill(1); }
    this.precond(mh, kf);
    let qx = 0, qz = 0; if (this.quake) { const t = this.quake.t, A = this.quake.a * Math.min(1, t * 1.5) * Math.min(1, Math.max(0, (this.quake.d - t))); qx = A * (Math.sin(t * 7.1) + 0.6 * Math.sin(t * 12.7 + 1) + 0.35 * Math.sin(t * 23.9)); qz = A * 0.75 * (Math.sin(t * 6.3 + 2) + 0.6 * Math.sin(t * 14.1) + 0.3 * Math.sin(t * 21)); }
    // elastic force of current state -> r = -K(u-pl)
    this.apply(u, r, 0, 1);
    for (let i = 0; i < this.nAct; i++) { const o = 6 * L[i]; for (let c = 0; c < 6; c++) r[o + c] = -r[o + c]; }
    const { actJ: JL, jpl, jk, jf, jra, jrb } = this;
    for (let i = 0; i < this.mAct; i++) { // plastic offsets act as initial strain
      const j = JL[i], s = 6 * j, f = 9 * j; if (jpl[s] === 0 && jpl[s + 1] === 0 && jpl[s + 2] === 0 && jpl[s + 4] === 0 && jpl[s + 5] === 0 && jpl[s + 3] === 0) continue;
      let fx = 0, fy = 0, fz = 0, mx = 0, my = 0, mz = 0;
      for (let c = 0; c < 3; c++) { const a = jk[s + c] * jpl[s + c], b = jk[s + 3 + c] * jpl[s + 3 + c]; fx += a * jf[f + 3 * c]; fy += a * jf[f + 3 * c + 1]; fz += a * jf[f + 3 * c + 2]; mx += b * jf[f + 3 * c]; my += b * jf[f + 3 * c + 1]; mz += b * jf[f + 3 * c + 2]; }
      const a = 6 * this.ja[j], b = 6 * this.jb[j], q = 3 * j, ax = jra[q], ay = jra[q + 1], az = jra[q + 2], bx = jrb[q], by = jrb[q + 1], bz = jrb[q + 2];
      r[b] += fx; r[b + 1] += fy; r[b + 2] += fz; r[b + 3] += mx + by * fz - bz * fy; r[b + 4] += my + bz * fx - bx * fz; r[b + 5] += mz + bx * fy - by * fx;
      r[a] -= fx; r[a + 1] -= fy; r[a + 2] -= fz; r[a + 3] -= mx + ay * fz - az * fy; r[a + 4] -= my + az * fx - ax * fz; r[a + 5] -= mz + ax * fy - ay * fx;
    }
    for (let i = 0; i < this.nAct; i++) {
      const e = L[i], o = 6 * e, m = em[e], b = this.ebody[e];
      if (b < 0) {
        r[o] += fp[o] + this.fsleep[3 * e] + m * (v[o] / H - qx); r[o + 1] += fp[o + 1] + this.fsleep[3 * e + 1] + m * (v[o + 1] / H - g); r[o + 2] += fp[o + 2] + this.fsleep[3 * e + 2] + m * (v[o + 2] / H - qz);
        for (let c = 3; c < 6; c++) r[o + c] += eI[3 * e + c - 3] * v[o + c] / H;
      } else { // free body: contact loads with inertia relief, in the body's own frame
        const B = this.brel[b], X = this.ex[3 * e] - this.bc[3 * b], Y = this.ex[3 * e + 1] - this.bc[3 * b + 1], Z = this.ex[3 * e + 2] - this.bc[3 * b + 2];
        const [ax, ay, az, lx, ly, lz] = B;
        r[o] += fc[o] - m * (ax + ly * Z - lz * Y) + m * v[o] / H; r[o + 1] += fc[o + 1] - m * (ay + lz * X - lx * Z) + m * v[o + 1] / H; r[o + 2] += fc[o + 2] - m * (az + lx * Y - ly * X) + m * v[o + 2] / H;
        r[o + 3] += fc[o + 3] - eI[3 * e] * lx + eI[3 * e] * v[o + 3] / H; r[o + 4] += fc[o + 4] - eI[3 * e + 1] * ly + eI[3 * e + 1] * v[o + 4] / H; r[o + 5] += fc[o + 5] - eI[3 * e + 2] * lz + eI[3 * e + 2] * v[o + 5] / H;
      }
      for (let c = 0; c < 6; c++) dx[o + c] = v[o + c] * H;
    }
    const it = this.pcg(mh, kf, 40, 6e-3); this.stats.iters = it;
    let vm = 0; const tear = [];
    for (let i = 0; i < this.nAct; i++) {
      const e = L[i], o = 6 * e; // Elastic recoil is overstated by the softened stiffness, so bound how much speed the springs may add per step.
      const free = this.ebody[e] >= 0, v0 = Math.hypot(v[o], v[o + 1], v[o + 2]), v1 = Math.hypot(dx[o], dx[o + 1], dx[o + 2]) / H, w0 = Math.hypot(v[o + 3], v[o + 4], v[o + 5]), w1 = Math.hypot(dx[o + 3], dx[o + 4], dx[o + 5]) / H;
      const lv = free ? 0.6 : v0 + 2, lw = free ? 0.8 : Math.min(6, w0 + 3), kv = v1 > lv ? lv / v1 : 1, kw = w1 > lw ? lw / w1 : 1;
      for (let c = 0; c < 6; c++) { dx[o + c] *= c < 3 ? kv : kw; u[o + c] += dx[o + c]; v[o + c] = dx[o + c] / H; }
      if (this.ebody[e] < 0) { const s = Math.abs(v[o]) + Math.abs(v[o + 1]) + Math.abs(v[o + 2]); if (s > vm) vm = s;
        if (Math.hypot(u[o] - this.ur[o], u[o + 1] - this.ur[o + 1], u[o + 2] - this.ur[o + 2]) > 0.55 || Math.abs(u[o + 3]) + Math.abs(u[o + 4]) + Math.abs(u[o + 5]) > 0.5) tear.push(e); }
    }
    this.jointForces(true); this.elementStress();
    for (const e of tear) for (const j of this.ej[e]) if (this.jalive[j] && this.jutil[j] > 0.25) this.toBreak.push(j);
    this.poseDirty = true;
    if (vm < 0.006 && !this.toBreak.length && !this.moved && !this.quake && !this.touched && !this.forces.length) { if (++this.quiet > 40) this.structAwake = false; } else this.quiet = 0;
    // glazing shatters from racking of its frame
    for (let i = 0; i < this.nAct; i++) { const e = L[i]; if (this.ekind[e] === K.WINDOW && !(this.eflag[e] & 1) && this.eutil[e] > 0.62) this.shatter(e); }
    this.stats.structMs = this.stats.structMs * 0.9 + 0.1 * (now() - t0);
  }

  // ---------- topology ----------
  breakJoint(j, quietly) {
    if (!this.jalive[j]) return; this.jalive[j] = 0; this.stats.broken++; const a = this.ja[j], b = this.jb[j]; this.dirty[a] = this.dirty[b] = 1; this.eflag[a] |= 2; this.eflag[b] |= 2;
    this.edmg[a] = Math.min(1, this.edmg[a] + 0.18); this.edmg[b] = Math.min(1, this.edmg[b] + 0.18);
    const ba = this.ebody[a]; if (ba < 0) { this.splitG = true; this.structAwake = true; this.quiet = 0; } else this.splitB.add(ba);
    if (!quietly) { this.wpoint(a, this.jp[3 * j], this.jp[3 * j + 1], this.jp[3 * j + 2], _p); this.event(0, _p, this.jar[j], this.jmat[j], a); }
  }
  wpoint(e, x, y, z, o) { const b = this.ebody[e]; if (b < 0) { o[0] = x; o[1] = y; o[2] = z; return; } const R = this.bR, r = 9 * b; x -= this.bc[3 * b]; y -= this.bc[3 * b + 1]; z -= this.bc[3 * b + 2]; for (let c = 0; c < 3; c++) o[c] = this.bx[3 * b + c] + R[r + c] * x + R[r + 3 + c] * y + R[r + 6 + c] * z; }
  event(type, p, mag, mat, e) { // 0 rupture, 1 impact, 2 glass, 3 crumble, 4 blast
    if (this.events.length < 10 * 220 || type === 4) { let vx = 0, vy = 0, vz = 0; if (e >= 0) { const s = 6 * (this.ebody[e] < 0 ? MAXE + e : this.ebody[e]), V = this.ebody[e] < 0 ? this.v : this.sv, o = this.ebody[e] < 0 ? 6 * e : s; vx = V[o]; vy = V[o + 1]; vz = V[o + 2]; } this.events.push(type, p[0], p[1], p[2], mag, mat, vx, vy, vz, e); }
  }
  shatter(e) { if (this.eflag[e] & 1) return; this.eflag[e] |= 1; this.poseDirty = true; const p = this.center(e); this.event(2, p, this.eh[3 * e] * this.eh[3 * e + 1] * 4, GLASS, e); }
  center(e) { const o = [0, 0, 0]; const b = this.ebody[e]; if (b < 0) { for (let c = 0; c < 3; c++) o[c] = this.ex[3 * e + c] + this.u[6 * e + c] - this.ur[6 * e + c]; } else this.wpoint(e, this.ex[3 * e], this.ex[3 * e + 1], this.ex[3 * e + 2], o); return o; }

  splitGround(initial) { // flood from foundations; whatever is unreachable loses its load path
    this.splitG = false; const mark = this.mark || (this.mark = new U8(MAXE)); mark.fill(0); const st = [];
    for (let e = 0; e < this.ne; e++) if (this.alive[e] && this.fixed[e]) { mark[e] = 1; st.push(e); }
    this.flood(st, mark, null);
    for (let e = 0; e < this.ne; e++) if (this.alive[e] && this.ebody[e] < 0 && !mark[e]) { mark[e] = 1; const comp = [e]; this.flood([e], mark, comp); this.release(comp, -1, initial); }
  }
  flood(st, mark, out) { while (st.length) { const e = st.pop(), js = this.ej[e]; for (let q = 0; q < js.length; q++) { const j = js[q]; if (!this.jalive[j]) continue; const o = this.ja[j] === e ? this.jb[j] : this.ja[j]; if (!mark[o] && this.alive[o]) { mark[o] = 1; st.push(o); if (out) out.push(o); } } } }
  splitBody(b) {
    if (!this.balive[b]) return; const L = this.belems[b], mark = this.mark || (this.mark = new U8(MAXE)); for (const e of L) mark[e] = 0; const comps = [];
    for (const e of L) if (this.alive[e] && !mark[e]) { mark[e] = 1; const c = [e]; this.flood([e], mark, c); comps.push(c); }
    if (comps.length === 1 && comps[0].length === L.length) return; this.wake(b);
    const old = { x: this.bx.slice(3 * b, 3 * b + 3), q: this.bq.slice(4 * b, 4 * b + 4), c: this.bc.slice(3 * b, 3 * b + 3), v: this.sv.slice(6 * b, 6 * b + 6), R: this.bR.slice(9 * b, 9 * b + 9) };
    this.freeBody(b); for (const c of comps) this.release(c, old);
  }
  freeBody(b) { this.balive[b] = 0; this.sm[b] = 0; this.belems[b] = null; this.unsleepLoads(b); this.free.push(b); }
  release(comp, parent, initial) {
    const { em, ex, u, v, ur, eI } = this; const b = this.free.length ? this.free.pop() : this.nb++;
    let M = 0; const c = [0, 0, 0]; for (const e of comp) { M += em[e]; for (let k = 0; k < 3; k++) c[k] += em[e] * ex[3 * e + k]; } for (let k = 0; k < 3; k++) c[k] /= M;
    let Ixx = 0, Iyy = 0, Izz = 0, Ixy = 0, Ixz = 0, Iyz = 0; const p = [0, 0, 0], L = [0, 0, 0], d = [0, 0, 0], A = [0, 0, 0];
    for (const e of comp) {
      const m = em[e], x = ex[3 * e] - c[0], y = ex[3 * e + 1] - c[1], z = ex[3 * e + 2] - c[2], o = 6 * e;
      Ixx += eI[3 * e] + m * (y * y + z * z); Iyy += eI[3 * e + 1] + m * (x * x + z * z); Izz += eI[3 * e + 2] + m * (x * x + y * y); Ixy -= m * x * y; Ixz -= m * x * z; Iyz -= m * y * z;
      for (let k = 0; k < 3; k++) { p[k] += m * v[o + k]; d[k] += m * (u[o + k] - ur[o + k]); }
      L[0] += m * (y * v[o + 2] - z * v[o + 1]) + eI[3 * e] * v[o + 3]; L[1] += m * (z * v[o] - x * v[o + 2]) + eI[3 * e + 1] * v[o + 4]; L[2] += m * (x * v[o + 1] - y * v[o]) + eI[3 * e + 2] * v[o + 5];
      const U = u[o] - ur[o], V = u[o + 1] - ur[o + 1], W = u[o + 2] - ur[o + 2]; A[0] += m * (y * W - z * V); A[1] += m * (z * U - x * W); A[2] += m * (x * V - y * U);
    }
    const I = [Ixx, Ixy, Ixz, Ixy, Iyy, Iyz, Ixz, Iyz, Izz], Ii = inv3(I); this.bm[b] = M; this.sm[b] = 1 / M; for (let k = 0; k < 9; k++) this.bI[9 * b + k] = Ii[k]; for (let k = 0; k < 3; k++) this.bc[3 * b + k] = c[k];
    const w = mul3(Ii, L), sv = this.sv, s = 6 * b;
    if (parent === -1) {
      const th = mul3(Ii, A); for (let k = 0; k < 3; k++) this.bx[3 * b + k] = c[k] + d[k] / M; const q = this.bq; q[4 * b] = th[0] / 2; q[4 * b + 1] = th[1] / 2; q[4 * b + 2] = th[2] / 2; q[4 * b + 3] = 1; normq(q, 4 * b);
      for (let k = 0; k < 3; k++) { sv[s + k] = p[k] / M; sv[s + 3 + k] = w[k]; }
    } else {
      const R = parent.R, r = [c[0] - parent.c[0], c[1] - parent.c[1], c[2] - parent.c[2]], W = [0, 0, 0]; for (let k = 0; k < 3; k++) W[k] = R[k] * r[0] + R[3 + k] * r[1] + R[6 + k] * r[2];
      for (let k = 0; k < 3; k++) this.bx[3 * b + k] = parent.x[k] + W[k]; for (let k = 0; k < 4; k++) this.bq[4 * b + k] = parent.q[k];
      const V = parent.v, iv = [p[0] / M, p[1] / M, p[2] / M].map(q => Math.max(-1, Math.min(1, q))); const cr = [V[4] * W[2] - V[5] * W[1], V[5] * W[0] - V[3] * W[2], V[3] * W[1] - V[4] * W[0]];
      for (let k = 0; k < 3; k++) { sv[s + k] = V[k] + cr[k] + R[k] * iv[0] + R[3 + k] * iv[1] + R[6 + k] * iv[2]; sv[s + 3 + k] = V[3 + k] + R[k] * w[0] + R[3 + k] * w[1] + R[6 + k] * w[2]; }
    }
    for (let k = 0; k < 6; k++) { const lim = k < 3 ? 60 : 14; if (!(Math.abs(sv[s + k]) < lim)) sv[s + k] = sv[s + k] > 0 ? lim : -lim || 0; }
    for (const e of comp) {
      const o = 6 * e; for (let k = 0; k < 6; k++) { u[o + k] = 0; v[o + k] = 0; ur[o + k] = 0; } this.ebody[e] = b; this.wakeOn(e); this.fsleep[3 * e] = this.fsleep[3 * e + 1] = this.fsleep[3 * e + 2] = 0; this.eutil[e] = 0; this.esmooth[e] = 0; this.egrad[3 * e] = this.egrad[3 * e + 1] = this.egrad[3 * e + 2] = 0; this.eflag[e] |= 4;
      for (const j of this.ej[e]) if (this.jalive[j]) for (let k = 0; k < 6; k++) this.jpl[6 * j + k] = 0;
    }
    this.balive[b] = 1; this.bsleep[b] = 0; this.btimer[b] = 0; this.bstress[b] = 0; this.belems[b] = comp; this.bodyR(b); this.poseDirty = true; return b;
  }
  bodyR(b) { const R = qmat(this.bq, 4 * b, _R1), o = 9 * b, I = this.bI, S = this.sI; for (let k = 0; k < 9; k++) this.bR[o + k] = R[k];
    // I^-1 world = R I^-1 R^T, R stored column-major
    for (let r = 0; r < 3; r++) for (let c = r; c < 3; c++) { let s = 0; for (let a = 0; a < 3; a++) for (let d = 0; d < 3; d++) s += R[3 * a + r] * I[o + 3 * a + d] * R[3 * d + c]; S[o + 3 * r + c] = s; S[o + 3 * c + r] = s; } }
  killElement(e) { if (!this.alive[e]) return; for (const j of this.ej[e]) this.breakJoint(j, true); this.alive[e] = 0; this.wakeOn(e); this.poseDirty = true; const b = this.ebody[e]; if (b >= 0) { if (this.belems[b].length === 1) { this.wake(b); this.freeBody(b); } else this.splitB.add(b); } }

  // ---------- sleeping ----------
  wake(b) { if (!this.bsleep[b]) { this.btimer[b] = 0; return; } const st = [b]; while (st.length) { const c = st.pop(); if (!this.balive[c] || !this.bsleep[c]) continue; this.bsleep[c] = 0; this.btimer[c] = 0; const inf = this.sleepInfo.get(c); this.unsleepLoads(c); } }
  watch() { // a resting piece stays asleep only while everything it rests on stays put
    const ph = this.steps % 6, lost = []; for (const [b, inf] of this.sleepInfo) { if (b % 6 !== ph) continue; for (const [e, x, y, z] of inf.at) { const t = 3 * e; if (!this.alive[e] || Math.abs(this.sc[t] - x) + Math.abs(this.sc[t + 1] - y) + Math.abs(this.sc[t + 2] - z) > 0.07) { lost.push(b); break; } } } for (const b of lost) this.wake(b);
  }
  wakeOn(e) { for (const [b, inf] of this.sleepInfo) if (inf.on.has(e)) this.wake(b); }
  unsleepLoads(b) { const inf = this.sleepInfo.get(b); if (!inf) return; this.sleepInfo.delete(b); for (const l of inf.loads) { if (this.ebody[l[0]] >= 0 || !this.alive[l[0]]) continue; for (let c = 0; c < 3; c++) this.fsleep[3 * l[0] + c] -= l[1 + c]; } if (inf.loads.length) { this.structAwake = true; this.quiet = 0; } }
  sleepPass() {
    let cand = null; const sv = this.sv;
    for (let b = 0; b < this.nb; b++) { if (!this.balive[b] || this.bsleep[b]) continue; const s = 6 * b, m = sv[s] ** 2 + sv[s + 1] ** 2 + sv[s + 2] ** 2 + 0.15 * (sv[s + 3] ** 2 + sv[s + 4] ** 2 + sv[s + 5] ** 2);
      const t = 3 * b; if (this.btimer[b] === 0) for (let k = 0; k < 3; k++) this.banc[t + k] = this.bx[t + k]; const far = Math.abs(this.bx[t] - this.banc[t]) + Math.abs(this.bx[t + 1] - this.banc[t + 1]) + Math.abs(this.bx[t + 2] - this.banc[t + 2]); if (m < 4 && this.bnc[b] && far < 0.06) this.btimer[b] += m < 0.05 ? H : H * 0.7; else this.btimer[b] = 0; if (this.bx[3 * b + 1] < -30) { for (const e of this.belems[b].slice()) this.alive[e] = 0; this.freeBody(b); continue; }
      if (this.btimer[b] > 0.45 && !this.bheld.has(b)) (cand || (cand = new Map())).set(b, { loads: [], nb: new Set(), on: new Set() }); }
    if (!cand) return;
    for (let i = 0; i < this.nc; i++) { const A = this.cA[i], B = this.cB[i]; this.sleepC(cand.get(A), i, B, this.ceB[i], 1); this.sleepC(cand.get(B), i, A, this.ceA[i], -1); }
    for (const [b, inf] of cand) { this.bsleep[b] = 1; inf.at = [...inf.on].map(e => [e, this.sc[3 * e], this.sc[3 * e + 1], this.sc[3 * e + 2]]); this.sleepInfo.set(b, inf); for (let k = 0; k < 6; k++) sv[6 * b + k] = 0; for (const l of inf.loads) for (let c = 0; c < 3; c++) this.fsleep[3 * l[0] + c] += l[1 + c]; }
  }
  sleepC(inf, i, other, e, sg) { if (!inf || e < 0) return; if (other < MAXE) inf.nb.add(other); inf.on.add(e); if (other >= MAXE && other < GID) { const n = 9 * i, f = sg * this.cT[i] / H; const ty = f * this.cn[n + 1]; inf.loads.push([e, 0, Math.min(0, ty), 0]); } }

  // ---------- rigid bodies ----------
  shapes() {
    const { sc, sr, sb, eh, eq, ex, bR, bx, bc } = this;
    for (let e = 0; e < this.ne; e++) {
      if (!this.alive[e]) continue; const b = this.ebody[e]; if (b >= 0 && this.bsleep[b] && this.stampS[e]) continue; if (b < 0 && this.stampS[e] && !this.structAwake) continue; this.stampS[e] = 1;
      const R = qmat(eq, 4 * e, _R1), o = 9 * e, t = 3 * e;
      if (b < 0) { for (let k = 0; k < 9; k++) sr[o + k] = R[k]; for (let c = 0; c < 3; c++) sc[t + c] = ex[t + c] + this.u[6 * e + c] - this.ur[6 * e + c]; }
      else { const w = 9 * b, X = ex[t] - bc[3 * b], Y = ex[t + 1] - bc[3 * b + 1], Z = ex[t + 2] - bc[3 * b + 2];
        for (let c = 0; c < 3; c++) { sc[t + c] = bx[3 * b + c] + bR[w + c] * X + bR[w + 3 + c] * Y + bR[w + 6 + c] * Z; for (let k = 0; k < 3; k++) sr[o + 3 * k + c] = bR[w + c] * R[3 * k] + bR[w + 3 + c] * R[3 * k + 1] + bR[w + 6 + c] * R[3 * k + 2]; } }
      for (let c = 0; c < 3; c++) sb[t + c] = this.ekind[e] === K.BALL ? eh[t] : Math.abs(sr[o + c]) * eh[t] + Math.abs(sr[o + 3 + c]) * eh[t + 1] + Math.abs(sr[o + 6 + c]) * eh[t + 2];
    }
  }
  sid(e) { const b = this.ebody[e]; return b < 0 ? (this.fixed[e] ? GID : MAXE + e) : b; }
  collide() {
    const t0 = now(), { sc, sb, head, next, item, stamp, HS, ne } = this; this.nc = 0; const tmp = this.oldPairs; this.oldPairs = this.pairs; this.pairs = tmp; tmp.clear(); let x = this.oj; this.oj = this.cj; this.cj = x; x = this.op; this.op = this.cp; this.cp = x;
    let any = false; for (let b = 0; b < this.nb; b++) if (this.balive[b] && !this.bsleep[b]) { any = true; break; } if (!any) return;
    head.fill(-1); let ni = 0; const CS = 2.6;
    const awake = this.aw || (this.aw = new U8(MAXE)), list = []; let lx = 1e9, ly = 1e9, lz = 1e9, hx = -1e9, hy = -1e9, hz = -1e9;
    for (let e = 0; e < ne; e++) { if (!this.alive[e]) continue; const b = this.ebody[e]; awake[e] = b >= 0 && !this.bsleep[b] ? 1 : 0; if (awake[e]) { list.push(e); const t = 3 * e; lx = Math.min(lx, sc[t] - sb[t]); hx = Math.max(hx, sc[t] + sb[t]); ly = Math.min(ly, sc[t + 1] - sb[t + 1]); hy = Math.max(hy, sc[t + 1] + sb[t + 1]); lz = Math.min(lz, sc[t + 2] - sb[t + 2]); hz = Math.max(hz, sc[t + 2] + sb[t + 2]); } }
    lx -= 1; ly -= 1; lz -= 1; hx += 1; hy += 1; hz += 1;
    for (let e = 0; e < ne; e++) {
      if (!this.alive[e]) continue; const t = 3 * e; if (sc[t] + sb[t] < lx || sc[t] - sb[t] > hx || sc[t + 1] + sb[t + 1] < ly || sc[t + 1] - sb[t + 1] > hy || sc[t + 2] + sb[t + 2] < lz || sc[t + 2] - sb[t + 2] > hz) continue;
      const x0 = Math.floor((sc[t] - sb[t]) / CS), x1 = Math.floor((sc[t] + sb[t]) / CS), y0 = Math.floor((sc[t + 1] - sb[t + 1]) / CS), y1 = Math.floor((sc[t + 1] + sb[t + 1]) / CS), z0 = Math.floor((sc[t + 2] - sb[t + 2]) / CS), z1 = Math.floor((sc[t + 2] + sb[t + 2]) / CS);
      for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) for (let k = z0; k <= z1; k++) { if (ni >= 199999) break; const c = ((i * 73856093) ^ (j * 19349663) ^ (k * 83492791)) & (HS - 1); item[ni] = e; next[ni] = head[c]; head[c] = ni++; }
    }
    for (const a of list) {
      const t = 3 * a, ba = this.ebody[a], s = 6 * ba, sp = Math.hypot(this.sv[s], this.sv[s + 1], this.sv[s + 2]), mg = MARGIN + Math.min(0.9, sp * H * 1.1);
      if (sc[t + 1] - sb[t + 1] < mg) this.ground(a, mg);
      const x0 = Math.floor((sc[t] - sb[t] - mg) / CS), x1 = Math.floor((sc[t] + sb[t] + mg) / CS), y0 = Math.floor((sc[t + 1] - sb[t + 1] - mg) / CS), y1 = Math.floor((sc[t + 1] + sb[t + 1] + mg) / CS), z0 = Math.floor((sc[t + 2] - sb[t + 2] - mg) / CS), z1 = Math.floor((sc[t + 2] + sb[t + 2] + mg) / CS);
      this.tick = (this.tick || 0) + 1; const tk = this.tick; stamp[a] = tk;
      for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) for (let k = z0; k <= z1; k++) for (let q = head[((i * 73856093) ^ (j * 19349663) ^ (k * 83492791)) & (HS - 1)]; q >= 0; q = next[q]) {
        const b = item[q]; if (stamp[b] === tk) continue; stamp[b] = tk; if (this.ebody[b] === ba || (awake[b] && b < a)) continue; const w = 3 * b;
        let m2 = mg; if (awake[b]) { const sb2 = 6 * this.ebody[b]; m2 = MARGIN + Math.min(0.9, 1.1 * H * Math.hypot(this.sv[s] - this.sv[sb2], this.sv[s + 1] - this.sv[sb2 + 1], this.sv[s + 2] - this.sv[sb2 + 2])); }
        if (Math.abs(sc[t] - sc[w]) > sb[t] + sb[w] + m2 || Math.abs(sc[t + 1] - sc[w + 1]) > sb[t + 1] + sb[w + 1] + m2 || Math.abs(sc[t + 2] - sc[w + 2]) > sb[t + 2] + sb[w + 2] + m2) continue;
        const lo = a < b ? a : b, hi = a < b ? b : a; if (this.ignore.size && this.ignore.has(lo * 8192 + hi)) continue;
        this.pair(lo, hi, m2);
      }
    }
    this.stats.contacts = this.nc; this.stats.contactMs = this.stats.contactMs * 0.9 + 0.1 * (now() - t0);
  }
  addContact(a, b, nx, ny, nz, px, py, pz, sep, pk) {
    const i = this.nc; if (i >= this.C - 1) return; this.nc++;
    const A = this.sid(a), B = b < 0 ? GID : this.sid(b); this.cA[i] = A; this.cB[i] = B; this.ceA[i] = a; this.ceB[i] = b;
    const t = 9 * i, q = 3 * i, n = this.cn; n[t] = nx; n[t + 1] = ny; n[t + 2] = nz; let ux, uy, uz; if (Math.abs(nx) < 0.6) { ux = 0; uy = nz; uz = -ny; } else { ux = -nz; uy = 0; uz = nx; } const l = 1 / Math.hypot(ux, uy, uz); ux *= l; uy *= l; uz *= l;
    n[t + 3] = ux; n[t + 4] = uy; n[t + 5] = uz; n[t + 6] = ny * uz - nz * uy; n[t + 7] = nz * ux - nx * uz; n[t + 8] = nx * uy - ny * ux;
    this.arm(this.cra, q, A, a, px, py, pz); if (b < 0) { this.crb[q] = this.crb[q + 1] = this.crb[q + 2] = 0; } else this.arm(this.crb, q, B, b, px, py, pz);
    this.cs[i] = sep; this.cT[i] = 0; this.cp[q] = px; this.cp[q + 1] = py; this.cp[q + 2] = pz;
    const fa = MATS[this.emat[a]].fr, fb = b < 0 ? 0.75 : MATS[this.emat[b]].fr; this.cmu[i] = Math.sqrt(fa * fb);
    let j0 = 0, j1 = 0, j2 = 0; if (pk >= 0) { const s = pk % 8, st = (pk - s) / 8; let best = 0.09; for (let c = st; c < st + s; c++) { const w = 3 * c, d = (this.op[w] - px) ** 2 + (this.op[w + 1] - py) ** 2 + (this.op[w + 2] - pz) ** 2; if (d < best) { best = d; j0 = this.oj[w]; j1 = this.oj[w + 1]; j2 = this.oj[w + 2]; } } }
    this.cj[q] = j0; this.cj[q + 1] = j1; this.cj[q + 2] = j2;
  }
  arm(o, q, S, e, px, py, pz) { if (S < MAXE) { o[q] = px - this.bx[3 * S]; o[q + 1] = py - this.bx[3 * S + 1]; o[q + 2] = pz - this.bx[3 * S + 2]; } else { o[q] = px - this.sc[3 * e]; o[q + 1] = py - this.sc[3 * e + 1]; o[q + 2] = pz - this.sc[3 * e + 2]; } }
  ground(a, mg) {
    const { sc, sr, eh } = this, t = 3 * a, o = 9 * a, key = a * 8192 + 8191, old = this.oldPairs.get(key), pk = old === undefined ? -1 : old, st = this.nc;
    if (this.ekind[a] === K.BALL) { const s = sc[t + 1] - eh[t]; if (s < mg) this.addContact(a, -1, 0, -1, 0, sc[t], sc[t + 1] - eh[t], sc[t + 2], s, pk); }
    else { let n = 0; for (let k = 0; k < 8; k++) { const x = k & 1 ? eh[t] : -eh[t], y = k & 2 ? eh[t + 1] : -eh[t + 1], z = k & 4 ? eh[t + 2] : -eh[t + 2], py = sc[t + 1] + sr[o + 1] * x + sr[o + 4] * y + sr[o + 7] * z; if (py < mg) { _pts[4 * n] = sc[t] + sr[o] * x + sr[o + 3] * y + sr[o + 6] * z; _pts[4 * n + 1] = py; _pts[4 * n + 2] = sc[t + 2] + sr[o + 2] * x + sr[o + 5] * y + sr[o + 8] * z; _pts[4 * n + 3] = py; n++; } }
      n = reduce(_pts, n); for (let k = 0; k < n; k++) this.addContact(a, -1, 0, -1, 0, _pts[4 * k], _pts[4 * k + 1], _pts[4 * k + 2], _pts[4 * k + 3], pk); }
    if (this.nc > st) this.pairs.set(key, st * 8 + this.nc - st);
  }
  pair(a, b, mg) {
    const key = a * 8192 + b, old = this.oldPairs.get(key), pk = old === undefined ? -1 : old, st = this.nc, ka = this.ekind[a] === K.BALL, kb = this.ekind[b] === K.BALL;
    let n = 0; const { sc, sr, eh } = this;
    if (ka && kb) { const x = sc[3 * b] - sc[3 * a], y = sc[3 * b + 1] - sc[3 * a + 1], z = sc[3 * b + 2] - sc[3 * a + 2], d = Math.hypot(x, y, z) || 1, s = d - eh[3 * a] - eh[3 * b]; if (s < mg) { _n[0] = x / d; _n[1] = y / d; _n[2] = z / d; n = 1; for (let c = 0; c < 3; c++) _pts[c] = sc[3 * a + c] + _n[c] * eh[3 * a]; _pts[3] = s; } }
    else if (ka || kb) { const s = ka ? a : b, o = ka ? b : a, t = 3 * s, w = 3 * o, r = 9 * o; const dx = sc[t] - sc[w], dy = sc[t + 1] - sc[w + 1], dz = sc[t + 2] - sc[w + 2]; const l = [0, 0, 0], q = [0, 0, 0]; let ins = true;
      for (let c = 0; c < 3; c++) { l[c] = dx * sr[r + 3 * c] + dy * sr[r + 3 * c + 1] + dz * sr[r + 3 * c + 2]; q[c] = Math.max(-eh[w + c], Math.min(eh[w + c], l[c])); if (q[c] !== l[c]) ins = false; }
      let nl = [l[0] - q[0], l[1] - q[1], l[2] - q[2]], d = Math.hypot(...nl); if (ins) { let m = 1e9, k = 0; for (let c = 0; c < 3; c++) { const g = eh[w + c] - Math.abs(l[c]); if (g < m) { m = g; k = c; } } nl = [0, 0, 0]; nl[k] = Math.sign(l[k]) || 1; d = -m; } else nl = nl.map(v => v / d);
      const sep = d - eh[t]; if (sep < mg) { n = 1; const sg = ka ? -1 : 1; for (let c = 0; c < 3; c++) { const N = nl[0] * sr[r + c] + nl[1] * sr[r + 3 + c] + nl[2] * sr[r + 6 + c]; _n[c] = sg * N; _pts[c] = sc[t + c] - N * (eh[t] + sep / 2); } _pts[3] = sep; } }
    else n = boxbox(sc, sr, eh, a, b, mg);
    if (!n) return; for (let k = 0; k < n; k++) this.addContact(a, b, _n[0], _n[1], _n[2], _pts[4 * k], _pts[4 * k + 1], _pts[4 * k + 2], _pts[4 * k + 3], pk);
    if (this.nc > st) this.pairs.set(key, st * 8 + this.nc - st);
  }

  solveContacts() {
    const t0 = now(), { sv, sm, sI, cA, cB, cn, cra, crb, cs, cm, cj, cT, cmu, cv0 } = this, nc = this.nc, h = H / SUB, grav = this.g;
    // which grounded elements participate
    const tg = this.tg || (this.tg = []); tg.length = 0; const mk = this.mk || (this.mk = new U8(MAXE)); this.touched = false; const bnc = this.bnc; bnc.fill(0, 0, this.nb);
    for (let i = 0; i < nc; i++) for (let s = 0; s < 2; s++) { const S = s ? cB[i] : cA[i]; if (S < MAXE) { bnc[S]++; continue; } if (S === GID) continue; const e = S - MAXE; if (!mk[e]) { mk[e] = 1; tg.push(e); sm[S] = 1 / this.em[e]; for (let c = 0; c < 6; c++) sv[6 * S + c] = this.v[6 * e + c]; for (let c = 0; c < 9; c++) sI[9 * S + c] = 0; for (let c = 0; c < 3; c++) sI[9 * S + 4 * c] = 1 / this.eI[3 * e + c]; } }
    // fastest speed present in each body's contact neighbourhood: contacts may transfer speed, never create it
    const vm = this.vm || (this.vm = new F64(2 * MAXE + 1)), sp = S => Math.hypot(sv[6 * S], sv[6 * S + 1], sv[6 * S + 2]) + 0.5 * Math.min(3, Math.hypot(sv[6 * S + 3], sv[6 * S + 4], sv[6 * S + 5]));
    for (let i = 0; i < nc; i++) { vm[cA[i]] = 0; vm[cB[i]] = 0; } for (let i = 0; i < nc; i++) { const A = cA[i], B = cB[i], v = Math.max(sp(A), sp(B)); if (v > vm[A]) vm[A] = v; if (v > vm[B]) vm[B] = v; }
    const im = S => S < MAXE ? (this.bsleep[S] ? 0 : sm[S]) : sm[S];
    const IA = this.cIA || (this.cIA = new F64(18 * this.C)), mA = this.cmA || (this.cmA = new F64(2 * this.C));
    for (let i = 0; i < nc; i++) {
      const A = cA[i], B = cB[i], ma = im(A), mb = im(B); mA[2 * i] = ma; mA[2 * i + 1] = mb;
      for (let k = 0; k < 3; k++) {
        const nX = cn[9 * i + 3 * k], nY = cn[9 * i + 3 * k + 1], nZ = cn[9 * i + 3 * k + 2]; let K2 = ma + mb;
        for (let s = 0; s < 2; s++) { const r = s ? crb : cra, S = s ? B : A, q = 3 * i, w = 18 * i + 9 * s + 3 * k; if (!(s ? mb : ma)) { IA[w] = IA[w + 1] = IA[w + 2] = 0; continue; }
          const x = r[q + 1] * nZ - r[q + 2] * nY, y = r[q + 2] * nX - r[q] * nZ, z = r[q] * nY - r[q + 1] * nX, o = 9 * S;
          const X = sI[o] * x + sI[o + 1] * y + sI[o + 2] * z, Y = sI[o + 3] * x + sI[o + 4] * y + sI[o + 5] * z, Z = sI[o + 6] * x + sI[o + 7] * y + sI[o + 8] * z; IA[w] = X; IA[w + 1] = Y; IA[w + 2] = Z; K2 += X * x + Y * y + Z * z; }
        cm[3 * i + k] = K2 > 0 ? 1 / K2 : 0;
      }
      cv0[i] = this.relN(i);
    }
    const imp = (i, k, j) => { const A = 6 * cA[i], B = 6 * cB[i], n = 9 * i + 3 * k, w = 18 * i + 3 * k, ma = mA[2 * i], mb = mA[2 * i + 1];
      if (ma) { const p = j * ma; sv[A] -= p * cn[n]; sv[A + 1] -= p * cn[n + 1]; sv[A + 2] -= p * cn[n + 2]; sv[A + 3] -= j * IA[w]; sv[A + 4] -= j * IA[w + 1]; sv[A + 5] -= j * IA[w + 2]; }
      if (mb) { const p = j * mb; sv[B] += p * cn[n]; sv[B + 1] += p * cn[n + 1]; sv[B + 2] += p * cn[n + 2]; sv[B + 3] += j * IA[w + 9]; sv[B + 4] += j * IA[w + 10]; sv[B + 5] += j * IA[w + 11]; } };
    const hz = 45, om = 2 * Math.PI * hz, a1 = 2 * 6 + h * om, a2 = h * om * a1, a3 = 1 / (1 + a2), bias = om / a1, mscale = a2 * a3, iscale = a3;
    const pass = (soft) => {
      for (let i = 0; i < nc; i++) {
        const q = 3 * i, A = 6 * cA[i], B = 6 * cB[i], n = 9 * i, ax = cra[q], ay = cra[q + 1], az = cra[q + 2], bx = crb[q], by = crb[q + 1], bz = crb[q + 2];
        let dx = sv[B] + sv[B + 4] * bz - sv[B + 5] * by - sv[A] - sv[A + 4] * az + sv[A + 5] * ay, dy = sv[B + 1] + sv[B + 5] * bx - sv[B + 3] * bz - sv[A + 1] - sv[A + 5] * ax + sv[A + 3] * az, dz = sv[B + 2] + sv[B + 3] * by - sv[B + 4] * bx - sv[A + 2] - sv[A + 3] * ay + sv[A + 4] * ax;
        const mx = cmu[i] * cj[q];
        for (let k = 1; k < 3; k++) { const m = n + 3 * k, vt = dx * cn[m] + dy * cn[m + 1] + dz * cn[m + 2], o = cj[q + k]; let t = o - vt * cm[q + k]; if (t > mx) t = mx; else if (t < -mx) t = -mx; const d = t - o; if (d !== 0) { cj[q + k] = t; imp(i, k, d); } }
        dx = sv[B] + sv[B + 4] * bz - sv[B + 5] * by - sv[A] - sv[A + 4] * az + sv[A + 5] * ay; dy = sv[B + 1] + sv[B + 5] * bx - sv[B + 3] * bz - sv[A + 1] - sv[A + 5] * ax + sv[A + 3] * az; dz = sv[B + 2] + sv[B + 3] * by - sv[B + 4] * bx - sv[A + 2] - sv[A + 3] * ay + sv[A + 4] * ax;
        const vn = dx * cn[n] + dy * cn[n + 1] + dz * cn[n + 2], s = cs[i]; let bi = 0, ms = 1, is = 0;
        if (s > 0) bi = s / h; else if (soft) { bi = Math.max(bias * Math.min(0, s + SLOP), -1.8); ms = mscale; is = iscale; }
        const o = cj[q]; let j = o - cm[q] * ms * (vn + bi) - is * o; if (j < 0) j = 0; cj[q] = j; if (j !== o) imp(i, 0, j - o);
      }
    };
    for (let s = 0; s < SUB; s++) {
      for (let b = 0; b < this.nb; b++) if (this.balive[b] && !this.bsleep[b]) { const o = 6 * b; sv[o + 1] -= grav * h; }
      for (let i = 0; i < nc; i++) { const q = 3 * i; if (cj[q]) imp(i, 0, cj[q]); if (cj[q + 1]) imp(i, 1, cj[q + 1]); if (cj[q + 2]) imp(i, 2, cj[q + 2]); }
      pass(true);
      for (let i = 0; i < nc; i++) cs[i] += h * this.relN(i);
      this.integrate(h); pass(false); for (let i = 0; i < nc; i++) cT[i] += cj[3 * i];
    }
    for (let b = 0; b < this.nb; b++) if (bnc[b] && this.balive[b] && !this.bsleep[b]) { const o = 6 * b, v = Math.hypot(sv[o], sv[o + 1], sv[o + 2]), l = vm[b] + 0.3, w = Math.hypot(sv[o + 3], sv[o + 4], sv[o + 5]), lw = 4 + 8 / (1 + this.bm[b] / 120) + 0.4 * vm[b], ln = lw / (1 + 0.35 * (this.belems[b].length - 1)); if (v > l) { const k = l / v; sv[o] *= k; sv[o + 1] *= k; sv[o + 2] *= k; } if (w > ln) { const k = ln / w; sv[o + 3] *= k; sv[o + 4] *= k; sv[o + 5] *= k; } }
    for (const e of tg) { mk[e] = 0; const S = 6 * (MAXE + e); let d = 0; { const v = Math.hypot(sv[S], sv[S + 1], sv[S + 2]), l = vm[MAXE + e] + 0.2, w = Math.hypot(sv[S + 3], sv[S + 4], sv[S + 5]); if (v > l) for (let c = 0; c < 3; c++) sv[S + c] *= l / v; if (w > 5) for (let c = 3; c < 6; c++) sv[S + c] *= 5 / w; } for (let c = 0; c < 6; c++) { d += Math.abs(sv[S + c] - this.v[6 * e + c]); this.v[6 * e + c] = sv[S + c]; } if (d > 1e-4) { this.touched = true; if (d > 0.01 && !this.structAwake) { this.structAwake = true; this.quiet = 0; } } }
    this.stats.contactMs += 0.1 * (now() - t0);
  }
  relN(i) { const sv = this.sv, q = 3 * i, A = 6 * this.cA[i], B = 6 * this.cB[i], n = 9 * i, a = this.cra, b = this.crb, c = this.cn;
    return (sv[B] + sv[B + 4] * b[q + 2] - sv[B + 5] * b[q + 1] - sv[A] - sv[A + 4] * a[q + 2] + sv[A + 5] * a[q + 1]) * c[n] + (sv[B + 1] + sv[B + 5] * b[q] - sv[B + 3] * b[q + 2] - sv[A + 1] - sv[A + 5] * a[q] + sv[A + 3] * a[q + 2]) * c[n + 1] + (sv[B + 2] + sv[B + 3] * b[q + 1] - sv[B + 4] * b[q] - sv[A + 2] - sv[A + 3] * a[q + 1] + sv[A + 4] * a[q]) * c[n + 2]; }
  integrate(h) {
    const { sv, bx, bq } = this, ld = 1 - 0.02 * h, ad0 = 1 - 0.25 * h, ad1 = 1 - 1.6 * h;
    for (let b = 0; b < this.nb; b++) { if (!this.balive[b] || this.bsleep[b]) continue; const o = 6 * b, q = 4 * b, ad = this.bnc[b] ? ad1 : ad0; for (let c = 0; c < 3; c++) { sv[o + c] *= ld; sv[o + 3 + c] *= ad; }
      const w2 = Math.hypot(sv[o + 3], sv[o + 4], sv[o + 5]); if (w2 > 18) for (let c = 3; c < 6; c++) sv[o + c] *= 18 / w2; const v2 = Math.hypot(sv[o], sv[o + 1], sv[o + 2]); if (v2 > 55) for (let c = 0; c < 3; c++) sv[o + c] *= 55 / v2;
      bx[3 * b] += sv[o] * h; bx[3 * b + 1] += sv[o + 1] * h; bx[3 * b + 2] += sv[o + 2] * h; const x = sv[o + 3] * h / 2, y = sv[o + 4] * h / 2, z = sv[o + 5] * h / 2, X = bq[q], Y = bq[q + 1], Z = bq[q + 2], W = bq[q + 3];
      bq[q] += x * W + y * Z - z * Y; bq[q + 1] += y * W + z * X - x * Z; bq[q + 2] += z * W + x * Y - y * X; bq[q + 3] -= x * X + y * Y + z * Z; normq(bq, q); }
  }

  impacts() { // route contact impulses into structural loads, fracture and effects
    const { cA, cB, ceA, ceB, cT, cn, fc } = this; this.crush = this.crush || new Map(); this.crush.clear(); this.brel = this.brel || []; const act = [];
    for (let b = 0; b < this.nb; b++) { this.bstress[b] = 0; if (this.balive[b] && !this.bsleep[b] && this.belems[b].length > 1 && (this.bnc[b] || this.bforce.has(b))) { this.bstress[b] = 1; act.push(b); for (const e of this.belems[b]) for (let c = 0; c < 6; c++) fc[6 * e + c] = 0; } }
    for (const [e, F, T] of this.bload) { const b = this.ebody[e]; if (b >= 0 && this.bstress[b]) for (let c = 0; c < 3; c++) { fc[6 * e + c] += F[0] * this.bR[9 * b + 3 * c] + F[1] * this.bR[9 * b + 3 * c + 1] + F[2] * this.bR[9 * b + 3 * c + 2]; } }
    const hits = new Map();
    for (let i = 0; i < this.nc; i++) {
      const J = cT[i]; if (J <= 0) continue; const n = 9 * i, q = 3 * i;
      const fx = J * cn[n] + (this.cj[q + 1] * cn[n + 3] + this.cj[q + 2] * cn[n + 6]) * SUB, fy = J * cn[n + 1] + (this.cj[q + 1] * cn[n + 4] + this.cj[q + 2] * cn[n + 7]) * SUB, fz = J * cn[n + 2] + (this.cj[q + 1] * cn[n + 5] + this.cj[q + 2] * cn[n + 8]) * SUB;
      for (let s = 0; s < 2; s++) {
        const S = s ? cB[i] : cA[i], e = s ? ceB[i] : ceA[i], sg = (s ? 1 : -1) / H; if (e < 0) continue;
        if (S < MAXE) {
          if (this.bsleep[S]) { if ((J > this.bm[S] * 0.35 && -this.cv0[i] > 0.7) || (J > 25 && -this.cv0[i] > 1.2 && this.bm[S] < 40 * J)) this.wake(S); continue; }
          if (this.bstress[S]) { const w = 9 * S, R = this.bR, F = [0, 0, 0], r = [this.cp[q] - this.sc[3 * e], this.cp[q + 1] - this.sc[3 * e + 1], this.cp[q + 2] - this.sc[3 * e + 2]], T = [r[1] * fz - r[2] * fy, r[2] * fx - r[0] * fz, r[0] * fy - r[1] * fx]; const o = 6 * e;
            for (let c = 0; c < 3; c++) { fc[o + c] += sg * (fx * R[w + 3 * c] + fy * R[w + 3 * c + 1] + fz * R[w + 3 * c + 2]); fc[o + 3 + c] += sg * (T[0] * R[w + 3 * c] + T[1] * R[w + 3 * c + 1] + T[2] * R[w + 3 * c + 2]); } }
        }
        const dv = -this.cv0[i]; if (dv > 0.8) { const h = hits.get(e); if (!h) hits.set(e, [J, dv, i]); else { h[0] += J; if (dv > h[1]) h[1] = dv; } }
      }
    }
    let evs = 0;
    for (const [e, [J, dv, i]] of hits) {
      const spec = J / this.em[e]; if (this.ekind[e] === K.WINDOW && (spec > 0.8 || dv > 2)) this.shatter(e);
      if (J * dv > 900 && dv > 1.6 && evs < 40) { evs++; this.event(1, [this.cp[3 * i], this.cp[3 * i + 1], this.cp[3 * i + 2]], J * dv, this.emat[e], e); }
      const M = MATS[this.emat[e]], big = Math.max(this.eh[3 * e], this.eh[3 * e + 1], this.eh[3 * e + 2]);
      const lim = M.dv * Math.sqrt(1.1 / Math.max(0.2, big)) * Math.sqrt(this.strength) * (1 - 0.4 * this.edmg[e]);
      if (spec > 0.7) this.edmg[e] = Math.min(1, this.edmg[e] + Math.min(0.5, spec / lim * 0.25));
      if (spec > lim && dv > lim * 0.6 && !this.fixed[e]) this.crush.set(e, spec / lim);
      if (this.emat[e] === STEEL && spec > 4) this.ebend[e] = Math.min(1, this.ebend[e] + spec * 0.02);
    }
    for (const b of act) { // rigid acceleration of each loaded free body in its own frame
      const F = [0, 0, 0], T = [0, 0, 0]; for (const e of this.belems[b]) { const o = 6 * e, X = this.ex[3 * e] - this.bc[3 * b], Y = this.ex[3 * e + 1] - this.bc[3 * b + 1], Z = this.ex[3 * e + 2] - this.bc[3 * b + 2]; for (let c = 0; c < 3; c++) F[c] += fc[o + c]; T[0] += fc[o + 3] + Y * fc[o + 2] - Z * fc[o + 1]; T[1] += fc[o + 4] + Z * fc[o] - X * fc[o + 2]; T[2] += fc[o + 5] + X * fc[o + 1] - Y * fc[o]; }
      const m = this.bm[b], I = this.bI, k = 9 * b; this.brel[b] = [F[0] / m, F[1] / m, F[2] / m, I[k] * T[0] + I[k + 1] * T[1] + I[k + 2] * T[2], I[k + 3] * T[0] + I[k + 4] * T[1] + I[k + 5] * T[2], I[k + 6] * T[0] + I[k + 7] * T[1] + I[k + 8] * T[2]];
      if (Math.hypot(F[0], F[1], F[2]) / m < 4) this.bstress[b] = 0;
    }
  }
  fracture(e, sev) { // split one brittle element into independent fragments
    if (!this.alive[e] || this.fixed[e]) return; const mat = this.emat[e], kind = this.ekind[e]; if (mat === STEEL || mat === GLASS || kind === K.BALL || kind === K.CAR || kind === K.CONTAINER || kind === K.SAFE) return;
    const h = [this.eh[3 * e], this.eh[3 * e + 1], this.eh[3 * e + 2]], p = this.center(e); this.event(3, p, h[0] * h[1] * h[2] * 8, mat, e);
    if (Math.max(...h) < 0.3 || this.egen[e] >= 3 || this.live() > (this.egen[e] ? this.maxDebris * 0.6 : this.maxDebris)) { if (this.egen[e] >= 2 && Math.max(...h) < 0.22 && this.ne > MAXE * 0.6) this.killElement(e); return; }
    for (const j of this.ej[e]) this.breakJoint(j, true); const bb = this.ebody[e]; this.flush(); const b = this.ebody[e]; if (b < 0 || this.belems[b].length !== 1) return;
    const V = this.sv.slice(6 * b, 6 * b + 6), x = this.bx.slice(3 * b, 3 * b + 3), R = _R2; for (let k = 0; k < 9; k++) R[k] = this.sr[9 * e + k]; const q0 = mulq(this.bq, 4 * b, this.eq, 4 * e);
    const ord = [0, 1, 2].sort((a, c) => h[c] - h[a]), cut = [[[-1, 1]], [[-1, 1]], [[-1, 1]]].map(() => [[-1, 1]]);
    const cuts = (ax, n) => { const s = []; let l = -1; for (let k = 1; k <= n; k++) { const r = k === n ? 1 : -1 + 2 * (k + (rnd() - 0.5) * 0.55) / n; s.push([l, r]); l = r; } cut[ax] = s; };
    if (mat === WOOD) { cuts(ord[0], 2); if (h[ord[1]] > 0.3) cuts(ord[1], 2 + (rnd() * 2 | 0)); } else { cuts(ord[0], sev > 1.8 && h[ord[0]] > 0.7 ? 3 : 2); if (h[ord[1]] > 0.32) cuts(ord[1], h[ord[1]] > 0.8 && sev > 1.5 ? 3 : 2); }
    const gen = this.egen[e] + 1, mass = this.em[e], mem = this.emem[e]; this.killElement(e);
    const wood = mat === WOOD;
    for (const a of cut[0]) for (const c of cut[1]) for (const d of cut[2]) {
      if (this.ne >= MAXE - 1) return; const f = [(a[1] - a[0]) / 2, (c[1] - c[0]) / 2, (d[1] - d[0]) / 2], nh = [h[0] * f[0], h[1] * f[1], h[2] * f[2]], l = [h[0] * (a[0] + a[1]) / 2, h[1] * (c[0] + c[1]) / 2, h[2] * (d[0] + d[1]) / 2];
      const w = [0, 1, 2].map(k => R[k] * l[0] + R[3 + k] * l[1] + R[6 + k] * l[2]); const s = 0.965;
      let q = q0, hh = nh.map(v => v * s); if (wood && hh[1] > hh[0] && hh[1] >= hh[2]) { q = mulq(q0, 0, [0, 0, Math.SQRT1_2, Math.SQRT1_2], 0); hh = [hh[1], hh[0], hh[2]]; } else if (wood && hh[2] > hh[0]) { q = mulq(q0, 0, [0, Math.SQRT1_2, 0, Math.SQRT1_2], 0); hh = [hh[2], hh[1], hh[0]]; }
      const i = this.addElement({ x: [x[0] + w[0], x[1] + w[1], x[2] + w[2]], q, h: hh, mat, kind: wood ? K.SPLINTER : K.CHUNK, member: mem, mass: Math.max(2, mass * f[0] * f[1] * f[2] * 0.93), af: 1 });
      this.egen[i] = gen; this.stampS[i] = 0; this.eflag[i] = 6; this.edmg[i] = 0.5; const nb = this.release([i], -1);
      const o = 6 * nb; for (let k = 0; k < 3; k++) { this.sv[o + 3 + k] = V[3 + k] + (rnd() - 0.5) * 2; } this.sv[o] = V[0] + V[4] * w[2] - V[5] * w[1] + (rnd() - 0.5) * 0.9; this.sv[o + 1] = V[1] + V[5] * w[0] - V[3] * w[2] + (rnd() - 0.5) * 0.7; this.sv[o + 2] = V[2] + V[3] * w[1] - V[4] * w[0] + (rnd() - 0.5) * 0.9;
    }
  }
  live() { return this.nb - this.free.length; }
  flush() { if (this.splitG) this.splitGround(); while (this.splitB.size) { const s = [...this.splitB]; this.splitB.clear(); for (const b of s) this.splitBody(b); } }

  step() {
    const t0 = now(); this.splitB = this.splitB || new Set(); this.bnc = this.bnc || new I32(MAXE); this.stampS = this.stampS || new U8(MAXE); this.bforce = new Set(); this.bload = []; this.bheld = new Set();
    this.time += H; this.steps++;
    this.fp.fill(0, 0, 6 * this.ne); if (this.quake) { this.quake.t += H; this.structAwake = true; this.quiet = 0; if (this.quake.t > this.quake.d) this.quake = null; }
    for (const f of this.forces) { f.t -= H; if (!this.alive[f.e]) { f.t = -1; continue; } const b = this.ebody[f.e]; if (b < 0) { for (let c = 0; c < 3; c++) this.fp[6 * f.e + c] += f.F[c]; this.structAwake = true; this.quiet = 0; } else { this.wake(b); this.push(b, f.e, f.F, H); this.bforce.add(b); this.bload.push([f.e, f.F]); this.bheld.add(b); } }
    this.forces = this.forces.filter(f => f.t > 0);
    this.shapes(); this.watch(); this.collide(); this.solveContacts(); this.impacts(); this.structStep();
    if (this.toBreak) for (const j of this.toBreak) this.breakJoint(j);
    if (this.crush.size) { let n = 0; for (const [e, s] of this.crush) { if (n++ > 24) break; this.fracture(e, s); } }
    this.flush(); this.sleepPass();
    for (let b = 0; b < this.nb; b++) if (this.balive[b] && !this.bsleep[b]) { this.bodyR(b); this.poseDirty = true; const L = this.belems[b]; for (const e of L) if (this.ekind[e] === K.WINDOW && !(this.eflag[e] & 1) && L.length < 4) this.shatter(e); }
    this.stats.stepMs = (this.stats.stepMs || 0) * 0.9 + 0.1 * (now() - t0);
  }
  push(b, e, F, dt) { const s = 6 * b, m = this.sm[b], c = this.center(e), r = [c[0] - this.bx[3 * b], c[1] - this.bx[3 * b + 1], c[2] - this.bx[3 * b + 2]], T = [r[1] * F[2] - r[2] * F[1], r[2] * F[0] - r[0] * F[2], r[0] * F[1] - r[1] * F[0]], I = this.sI, o = 9 * b; for (let k = 0; k < 3; k++) { this.sv[s + k] += F[k] * m * dt; this.sv[s + 3 + k] += dt * (I[o + 3 * k] * T[0] + I[o + 3 * k + 1] * T[1] + I[o + 3 * k + 2] * T[2]); } }

  // ---------- user actions ----------
  prep() { this.splitB = this.splitB || new Set(); this.stampS = this.stampS || new U8(MAXE); }
  memberEls(e) { const m = this.emem[e]; if (m < 0) return [e]; const o = []; for (let i = 0; i < this.ne; i++) if (this.alive[i] && this.emem[i] === m && this.ebody[i] === this.ebody[e]) o.push(i); return o; }
  remove(e, whole = true) { this.prep(); if (!this.alive[e]) return; const L = whole ? this.memberEls(e) : [e]; for (const i of L) { this.event(3, this.center(i), 0.25, this.emat[i], -1); this.killElement(i); } this.flush(); this.structAwake = true; this.quiet = 0; }
  damage(e, amt = 0.4) { this.prep(); if (!this.alive[e]) return; for (const i of this.memberEls(e)) { this.edmg[i] = Math.min(1, this.edmg[i] + amt); if (this.ekind[i] === K.WINDOW) this.shatter(i); for (const j of this.ej[i]) if (this.jalive[j]) { this.jd[j] += amt; if (this.jd[j] >= 1) this.breakJoint(j); } this.event(3, this.center(i), 0.12, this.emat[i], -1); } this.flush(); this.structAwake = true; this.quiet = 0; this.poseDirty = true; }
  force(e, F, t = 0.3) { if (this.alive[e] && !this.fixed[e]) this.forces.push({ e, F, t }); }
  spawn(o) { // heavy object
    this.prep(); if (this.ne >= MAXE - 1) return -1; const i = this.addElement({ x: o.x, q: o.q || [0, 0, 0, 1], h: o.h, mat: o.mat ?? STEEL, kind: o.kind, mass: o.mass, af: 1 }); this.stampS[i] = 0; this.emem[i] = -1; const b = this.release([i], -1); this.eflag[i] = 0; for (let c = 0; c < 3; c++) this.sv[6 * b + c] = (o.v || [0, 0, 0])[c]; if (o.w) for (let c = 0; c < 3; c++) this.sv[6 * b + 3 + c] = o.w[c]; return i;
  }
  blast(p, kg) { // simplified radial impulse; decays with distance, scales with exposed area
    this.prep(); const W = Math.cbrt(kg), Rm = 4.6 * W; this.event(4, p, kg, 0, -1); const hit = [];
    for (let e = 0; e < this.ne; e++) {
      if (!this.alive[e] || this.fixed[e]) continue; const c = this.center(e), d = [c[0] - p[0], c[1] - p[1], c[2] - p[2]]; const t = 3 * e; let r = Math.hypot(...d); const ext = Math.min(1.2, Math.max(this.eh[t], this.eh[t + 1], this.eh[t + 2])); r = Math.max(0.5, r - ext * 0.6); if (r > Rm) continue;
      const l = Math.hypot(...d) || 1, ar = Math.min(6, 4 * Math.max(this.eh[t] * this.eh[t + 1], this.eh[t] * this.eh[t + 2], this.eh[t + 1] * this.eh[t + 2])), z = r / W;
      const I = 420 * W * ar / (0.35 + z * z) * (1 - r / Rm); let dv = Math.min(38, I / this.em[e]); const F = d.map(x => x / l * dv); F[1] += dv * 0.18;
      const b = this.ebody[e]; if (b < 0) { for (let k = 0; k < 3; k++) this.v[6 * e + k] += F[k]; } else { this.wake(b); this.push(b, e, F.map(x => x * this.em[e]), 1); }
      if (this.ekind[e] === K.WINDOW) this.shatter(e); if (z < 1.6) hit.push([e, z]); this.edmg[e] = Math.min(1, this.edmg[e] + 0.6 * (1 - r / Rm));
    }
    for (const [e, z] of hit) { for (const j of this.ej[e]) if (this.jalive[j]) { this.jd[j] += (1.6 - z) * 0.8 / Math.max(1, Math.sqrt(this.jmu[j] / 5)) / Math.max(0.3, this.strength); if (this.jd[j] >= 1) this.breakJoint(j); } } this.flush();
    for (const [e, z] of hit) if (z < 0.85 && this.alive[e] && this.ebody[e] >= 0) this.fracture(e, 2); this.flush(); this.structAwake = true; this.quiet = 0;
  }
  setGravity(g) { this.g = g; this.wakeAll(); } setStrength(s) { this.strength = s; this.structAwake = true; this.quiet = 0; }
  wakeAll() { for (let b = 0; b < this.nb; b++) if (this.balive[b]) this.wake(b); this.structAwake = true; this.quiet = 0; }
  busy() { if (this.structAwake || this.forces.length || this.quake) return true; for (let b = 0; b < this.nb; b++) if (this.balive[b] && !this.bsleep[b]) return true; return false; }

  inspect(e) {
    if (e < 0 || e >= this.ne || !this.alive[e]) return null; const L = this.memberEls(e), m = { e, member: this.emem[e], mat: this.emat[e], kind: this.ekind[e], mass: 0, util: 0, dmg: 0, N: 0, V: 0, M: 0, joints: 0, lost: 0, links: [], grounded: this.ebody[e] < 0, size: [0, 1, 2].map(c => this.eh[3 * e + c] * 2), n: L.length, els: L };
    const link = new Map(); const own = new Set(L);
    for (const i of L) { m.mass += this.em[i]; m.dmg = Math.max(m.dmg, this.edmg[i]); const R = qmat(this.eq, 4 * i, _R1);
      for (const j of this.ej[i]) { if (!this.jalive[j]) { m.lost++; continue; } m.joints++; const s = 6 * j, f = this.jforce; if (m.grounded && this.jutil[j] > m.util) m.util = this.jutil[j]; const N = f[s], ax = Math.abs(this.jf[9 * j + 1]);
        if (m.grounded) { if (Math.abs(N) > Math.abs(m.N)) m.N = N; m.V = Math.max(m.V, Math.hypot(f[s + 1], f[s + 2])); m.M = Math.max(m.M, Math.hypot(f[s + 4], f[s + 5])); }
        const o = this.ja[j] === i ? this.jb[j] : this.ja[j]; if (own.has(o)) continue; const k = this.emem[o]; const sg = this.ja[j] === i ? 1 : -1; let fy = 0; for (let c = 0; c < 3; c++) fy += f[s + c] * this.jf[9 * j + 3 * c + 1]; const r = link.get(k) || { member: k, e: o, fy: 0, util: 0 }; r.fy += sg * fy; r.util = Math.max(r.util, this.jutil[j]); link.set(k, r); } }
    m.links = [...link.values()].sort((a, b) => Math.abs(b.fy) - Math.abs(a.fy)).slice(0, 6); return m;
  }
  loadPaths() { // segment list for the load path overlay: lower end, upper end, force, utilisation
    const o = []; for (let j = 0; j < this.nj; j++) { if (!this.jalive[j]) continue; const a = this.ja[j], b = this.jb[j]; if (this.ebody[a] >= 0) continue; const f = this.jforce, s = 6 * j, F = Math.hypot(f[s], f[s + 1], f[s + 2]); if (F < 4000) continue; const p = 3 * a, q = 3 * b, up = this.ex[p + 1] > this.ex[q + 1], h = up ? p : q, l = up ? q : p;
      o.push(this.ex[h], this.ex[h + 1], this.ex[h + 2], this.ex[l], this.ex[l + 1], this.ex[l + 2], this.jp[3 * j], this.jp[3 * j + 1], this.jp[3 * j + 2], F, this.jutil[j]); } return new Float32Array(o);
  }
  reactions() { let s = 0; for (let j = 0; j < this.nj; j++) if (this.jalive[j]) { const fa = this.fixed[this.ja[j]], fb = this.fixed[this.jb[j]]; if (fa !== fb) { let fy = 0; for (let c = 0; c < 3; c++) fy += this.jforce[6 * j + c] * this.jf[9 * j + 3 * c + 1]; s += fa ? -fy : fy; } } return s; }

  snapshot() {
    const n = this.ne, o = new Float32Array(n * STRIDE), { u, ur, ex, eq, bx, bc, bR, bq } = this;
    for (let e = 0; e < n; e++) {
      const s = e * STRIDE; if (!this.alive[e]) { o[s + 13] = -1; continue; } const b = this.ebody[e], t = 3 * e;
      if (b < 0) { const w = 6 * e; for (let c = 0; c < 3; c++) o[s + c] = ex[t + c] + u[w + c] - ur[w + c]; _q[0] = (u[w + 3] - ur[w + 3]) / 2; _q[1] = (u[w + 4] - ur[w + 4]) / 2; _q[2] = (u[w + 5] - ur[w + 5]) / 2; _q[3] = 1; const q = mulq(_q, 0, eq, 4 * e); const l = 1 / Math.hypot(q[0], q[1], q[2], q[3]); for (let c = 0; c < 4; c++) o[s + 3 + c] = q[c] * l; }
      else { const w = 9 * b, X = ex[t] - bc[3 * b], Y = ex[t + 1] - bc[3 * b + 1], Z = ex[t + 2] - bc[3 * b + 2]; for (let c = 0; c < 3; c++) o[s + c] = bx[3 * b + c] + bR[w + c] * X + bR[w + 3 + c] * Y + bR[w + 6 + c] * Z; const q = mulq(bq, 4 * b, eq, 4 * e); for (let c = 0; c < 4; c++) o[s + 3 + c] = q[c]; }
      o[s + 7] = b < 0 ? this.esmooth[e] : 0; o[s + 8] = this.egrad[t]; o[s + 9] = this.egrad[t + 1]; o[s + 10] = this.egrad[t + 2]; o[s + 11] = this.edmg[e]; o[s + 12] = this.ebend[e]; o[s + 13] = this.eflag[e] | (b >= 0 && this.bsleep[b] ? 8 : 0);
    }
    this.poseDirty = false; return o;
  }
  takeNew() { const a = this.newEls; this.newEls = []; const o = new Float32Array(a.length * 7); a.forEach((e, i) => { o[7 * i] = e; for (let c = 0; c < 3; c++) o[7 * i + 1 + c] = this.eh[3 * e + c]; o[7 * i + 4] = this.emat[e]; o[7 * i + 5] = this.ekind[e]; o[7 * i + 6] = this.emem[e]; }); return o; }
  takeEvents() { const e = this.events; this.events = []; return new Float32Array(e); }
  counts() { let bodies = 0, awake = 0, deb = 0, jn = 0, gr = 0; for (let b = 0; b < this.nb; b++) if (this.balive[b]) { bodies++; if (!this.bsleep[b]) awake++; } for (let e = 0; e < this.ne; e++) if (this.alive[e]) { if (this.ebody[e] >= 0) deb++; else gr++; } for (let j = 0; j < this.nj; j++) jn += this.jalive[j]; const s = this.stats; s.bodies = bodies; s.awake = awake; s.debris = deb; s.standing = gr; s.joints = jn; return s; }
}

// ---------- math ----------
const now = () => performance.now(), _R1 = new F64(9), _R2 = new F64(9), _A66 = new F64(36), _p = [0, 0, 0], _q = [0, 0, 0, 1], _pts = new F64(256), _n = [0, 0, 0], _p1 = new F64(96), _p2 = new F64(96);
let seed = 1234567; export function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
function qmat(q, o, R) { const x = q[o], y = q[o + 1], z = q[o + 2], w = q[o + 3]; R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y + z * w); R[2] = 2 * (x * z - y * w); R[3] = 2 * (x * y - z * w); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z + x * w); R[6] = 2 * (x * z + y * w); R[7] = 2 * (y * z - x * w); R[8] = 1 - 2 * (x * x + y * y); return R; }
function mulq(a, i, b, j) { const ax = a[i], ay = a[i + 1], az = a[i + 2], aw = a[i + 3], bx = b[j], by = b[j + 1], bz = b[j + 2], bw = b[j + 3]; return [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz]; }
function normq(q, o) { const l = 1 / Math.hypot(q[o], q[o + 1], q[o + 2], q[o + 3]); q[o] *= l; q[o + 1] *= l; q[o + 2] *= l; q[o + 3] *= l; }
function inv3(m) { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = 1 / (a * A + b * B + c * C); return [A * D, (c * h - b * i) * D, (b * f - c * e) * D, B * D, (a * i - c * g) * D, (c * d - a * f) * D, C * D, (b * g - a * h) * D, (a * e - b * d) * D]; }
function mul3(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
function inv6(A, P, o) { // SPD inverse via Cholesky
  const L = _L; L.fill(0); for (let i = 0; i < 6; i++) for (let j = 0; j <= i; j++) { let s = A[6 * i + j]; for (let k = 0; k < j; k++) s -= L[6 * i + k] * L[6 * j + k]; if (i === j) L[7 * i] = Math.sqrt(Math.max(s, 1e-9)); else L[6 * i + j] = s / L[7 * j]; }
  const y = _y; for (let c = 0; c < 6; c++) { for (let i = 0; i < 6; i++) { let s = i === c ? 1 : 0; for (let k = 0; k < i; k++) s -= L[6 * i + k] * y[k]; y[i] = s / L[7 * i]; } for (let i = 5; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < 6; k++) s -= L[6 * k + i] * y[k]; y[i] = s / L[7 * i]; } for (let i = 0; i < 6; i++) P[o + 6 * i + c] = y[i]; }
}
const _L = new F64(36), _y = new F64(6);
function reduce(p, n) { // keep up to 4 well spread points
  if (n <= 4) return n; let a = 0; for (let i = 1; i < n; i++) if (p[4 * i + 3] < p[4 * a + 3]) a = i; const d2 = (i, j) => (p[4 * i] - p[4 * j]) ** 2 + (p[4 * i + 1] - p[4 * j + 1]) ** 2 + (p[4 * i + 2] - p[4 * j + 2]) ** 2;
  let b = -1, m = -1; for (let i = 0; i < n; i++) { const d = d2(i, a); if (i !== a && d > m) { m = d; b = i; } } let c = -1; m = -1; for (let i = 0; i < n; i++) { if (i === a || i === b) continue; const d = Math.min(d2(i, a), d2(i, b)); if (d > m) { m = d; c = i; } } let e = -1; m = -1; for (let i = 0; i < n; i++) { if (i === a || i === b || i === c) continue; const d = Math.min(d2(i, a), d2(i, b), d2(i, c)); if (d > m) { m = d; e = i; } }
  const o = []; for (const i of [a, b, c, e]) if (i >= 0) o.push(p[4 * i], p[4 * i + 1], p[4 * i + 2], p[4 * i + 3]); for (let i = 0; i < o.length; i++) p[i] = o[i]; return o.length / 4;
}
const _C = new F64(9), _AC = new F64(9), _ta = [0, 0, 0], _tb = [0, 0, 0];
function boxbox(c, R, H3, a, b, mg) { // SAT with speculative margin; fills _n (a->b) and _pts [x,y,z,sep]
  const A = 9 * a, B = 9 * b, ha = 3 * a, hb = 3 * b, dx = c[hb] - c[ha], dy = c[hb + 1] - c[ha + 1], dz = c[hb + 2] - c[ha + 2];
  for (let i = 0; i < 3; i++) { _ta[i] = dx * R[A + 3 * i] + dy * R[A + 3 * i + 1] + dz * R[A + 3 * i + 2]; _tb[i] = dx * R[B + 3 * i] + dy * R[B + 3 * i + 1] + dz * R[B + 3 * i + 2]; for (let j = 0; j < 3; j++) { const v = R[A + 3 * i] * R[B + 3 * j] + R[A + 3 * i + 1] * R[B + 3 * j + 1] + R[A + 3 * i + 2] * R[B + 3 * j + 2]; _C[3 * i + j] = v; _AC[3 * i + j] = Math.abs(v) + 1e-9; } }
  let best = -1e9, code = -1;
  for (let i = 0; i < 3; i++) { const s = Math.abs(_ta[i]) - H3[ha + i] - H3[hb] * _AC[3 * i] - H3[hb + 1] * _AC[3 * i + 1] - H3[hb + 2] * _AC[3 * i + 2]; if (s > mg) return 0; if (s > best) { best = s; code = i; } }
  for (let j = 0; j < 3; j++) { const s = Math.abs(_tb[j]) - H3[hb + j] - H3[ha] * _AC[j] - H3[ha + 1] * _AC[3 + j] - H3[ha + 2] * _AC[6 + j]; if (s > mg) return 0; if (s > best + 0.002) { best = s; code = 3 + j; } }
  let eb = -1e9, ec = -1, ex = 0, ey = 0, ez = 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const l2 = 1 - _C[3 * i + j] ** 2; if (l2 < 1e-3) continue; const l = 1 / Math.sqrt(l2), i1 = (i + 1) % 3, i2 = (i + 2) % 3, j1 = (j + 1) % 3, j2 = (j + 2) % 3;
    const d = _ta[i2] * _C[3 * i1 + j] - _ta[i1] * _C[3 * i2 + j], ra = H3[ha + i1] * _AC[3 * i2 + j] + H3[ha + i2] * _AC[3 * i1 + j], rb = H3[hb + j1] * _AC[3 * i + j2] + H3[hb + j2] * _AC[3 * i + j1], s = (Math.abs(d) - ra - rb) * l;
    if (s > mg) return 0; if (s > eb) { eb = s; ec = 3 * i + j; const sg = d < 0 ? -l : l, p = A + 3 * i, q = B + 3 * j; ex = (R[p + 1] * R[q + 2] - R[p + 2] * R[q + 1]) * sg; ey = (R[p + 2] * R[q] - R[p] * R[q + 2]) * sg; ez = (R[p] * R[q + 1] - R[p + 1] * R[q]) * sg; }
  }
  if (ec >= 0 && eb > best + 0.006 && eb * 0.96 > best) { // edge-edge
    const i = ec / 3 | 0, j = ec % 3; _n[0] = ex; _n[1] = ey; _n[2] = ez; if (ex * dx + ey * dy + ez * dz < 0) { _n[0] = -ex; _n[1] = -ey; _n[2] = -ez; }
    const pa = [c[ha], c[ha + 1], c[ha + 2]], pb = [c[hb], c[hb + 1], c[hb + 2]];
    for (let k = 0; k < 3; k++) { if (k !== i) { const o = A + 3 * k, s = (R[o] * _n[0] + R[o + 1] * _n[1] + R[o + 2] * _n[2]) > 0 ? H3[ha + k] : -H3[ha + k]; for (let q = 0; q < 3; q++) pa[q] += R[o + q] * s; } if (k !== j) { const o = B + 3 * k, s = (R[o] * _n[0] + R[o + 1] * _n[1] + R[o + 2] * _n[2]) > 0 ? -H3[hb + k] : H3[hb + k]; for (let q = 0; q < 3; q++) pb[q] += R[o + q] * s; } }
    const ua = A + 3 * i, ub = B + 3 * j, w0 = pa[0] - pb[0], w1 = pa[1] - pb[1], w2 = pa[2] - pb[2], bb = _C[3 * i + j], d1 = R[ua] * w0 + R[ua + 1] * w1 + R[ua + 2] * w2, e1 = R[ub] * w0 + R[ub + 1] * w1 + R[ub + 2] * w2, den = 1 - bb * bb;
    let s = (bb * e1 - d1) / den, t = (e1 - bb * d1) / den; s = Math.max(-H3[ha + i], Math.min(H3[ha + i], s)); t = Math.max(-H3[hb + j], Math.min(H3[hb + j], t));
    for (let q = 0; q < 3; q++) _pts[q] = (pa[q] + R[ua + q] * s + pb[q] + R[ub + q] * t) / 2; _pts[3] = eb; return 1;
  }
  const fa = code < 3, k = code % 3, r = fa ? A : B, o = fa ? B : A, hr = fa ? ha : hb, ho = fa ? hb : ha, sg = (fa ? _ta[k] : -_tb[k]) < 0 ? -1 : 1;
  const nX = R[r + 3 * k] * sg, nY = R[r + 3 * k + 1] * sg, nZ = R[r + 3 * k + 2] * sg; if (fa) { _n[0] = nX; _n[1] = nY; _n[2] = nZ; } else { _n[0] = -nX; _n[1] = -nY; _n[2] = -nZ; }
  let f = 0, m = 0; for (let i = 0; i < 3; i++) { const v = nX * R[o + 3 * i] + nY * R[o + 3 * i + 1] + nZ * R[o + 3 * i + 2]; if (Math.abs(v) > Math.abs(m)) { m = v; f = i; } }
  const s = m > 0 ? -1 : 1, f1 = (f + 1) % 3, f2 = (f + 2) % 3; let P = _p1, Q = _p2, n = 4;
  for (let v = 0; v < 4; v++) { const s1 = v === 0 || v === 3 ? -1 : 1, s2 = v < 2 ? -1 : 1; for (let q = 0; q < 3; q++) P[3 * v + q] = c[ho + q] + s * H3[ho + f] * R[o + 3 * f + q] + s1 * H3[ho + f1] * R[o + 3 * f1 + q] + s2 * H3[ho + f2] * R[o + 3 * f2 + q]; }
  for (let e = 1; e < 3; e++) { const ax = (k + e) % 3, x = R[r + 3 * ax], y = R[r + 3 * ax + 1], z = R[r + 3 * ax + 2], cc = x * c[hr] + y * c[hr + 1] + z * c[hr + 2];
    for (let w = -1; w < 2; w += 2) { const lim = H3[hr + ax]; let cnt = 0; for (let v = 0; v < n; v++) { const u = (v + 1) % n, d0 = w * (P[3 * v] * x + P[3 * v + 1] * y + P[3 * v + 2] * z - cc) - lim, d1 = w * (P[3 * u] * x + P[3 * u + 1] * y + P[3 * u + 2] * z - cc) - lim; if (d0 <= 0) { Q[3 * cnt] = P[3 * v]; Q[3 * cnt + 1] = P[3 * v + 1]; Q[3 * cnt + 2] = P[3 * v + 2]; cnt++; } if (d0 * d1 < 0) { const t = d0 / (d0 - d1); for (let q = 0; q < 3; q++) Q[3 * cnt + q] = P[3 * v + q] + t * (P[3 * u + q] - P[3 * v + q]); cnt++; } } const T = P; P = Q; Q = T; n = cnt; if (!n) return 0; } }
  let cnt = 0; const pl = nX * c[hr] + nY * c[hr + 1] + nZ * c[hr + 2] + H3[hr + k];
  for (let v = 0; v < n; v++) { const d = P[3 * v] * nX + P[3 * v + 1] * nY + P[3 * v + 2] * nZ - pl; if (d <= mg) { _pts[4 * cnt] = P[3 * v] - nX * d / 2; _pts[4 * cnt + 1] = P[3 * v + 1] - nY * d / 2; _pts[4 * cnt + 2] = P[3 * v + 2] - nZ * d / 2; _pts[4 * cnt + 3] = d; cnt++; } }
  return reduce(_pts, cnt);
}
