// Hexapod locomotion: gait clock, foothold search, swing planning, body dynamics and leg IK.
// Convention: +Z forward, +Y up, +X is the creature's left. Units are metres and seconds.
import * as THREE from 'three';
import { WATER_Y, TOUR } from './world.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
const quint = t => { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
const frac = x => x - Math.floor(x), DEG = Math.PI / 180;
const wrap = a => { a = (a + Math.PI) % (2 * Math.PI); return (a < 0 ? a + 2 * Math.PI : a) - Math.PI; };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export const LEG_NAMES = ['L1', 'L2', 'L3', 'R1', 'R2', 'R3'];
const NEIGHBOURS = [[1, 3], [0, 2], [1, 5], [4, 0], [3, 5], [4, 2]];
export const GAITS = {
  tripod: { duty: 0.54, off: [0, 0.5, 0, 0.5, 0, 0.5] },
  ripple: { duty: 0.68, off: [2 / 3, 1 / 3, 0, 1 / 6, 5 / 6, 1 / 2] },
  wave: { duty: 0.845, off: [2 / 6, 1 / 6, 0, 5 / 6, 4 / 6, 3 / 6] },
};
export const LIMITS = { coxa: 62 * DEG, femur: [-48 * DEG, 88 * DEG], knee: [26 * DEG, 164 * DEG], ankle: [-70 * DEG, 78 * DEG] };
export const DIM = { coxa: 0.17, femur: 0.62, tibia: 0.74, tarsus: 0.36, pad: 0.045 };

class Leg {
  constructor(i) {
    this.i = i; this.side = i < 3 ? 1 : -1; const row = i % 3;
    this.mount = V(this.side * [0.25, 0.3, 0.26][row], -0.05, [0.47, 0, -0.47][row]);
    const a = [40, 2, -40][row] * DEG; this.base = this.side > 0 ? a : Math.PI - a; // heading in the x-z plane, from +x toward +z
    this.foot = V(); this.normal = V(0, 1, 0); this.anchor = V(); this.target = V(); this.goal = V(); this.tn = V(0, 1, 0); this.from = V(); this.fromN = V(0, 1, 0);
    this.stance = true; this.use = 0; this.s = 0; this.T = 0.3; this.want = false; this.apex = 0; this.d0 = 0.06; this.d1 = 0.94; this.replan = 0; this.off = 0;
    this.contact = 1; this.load = 1 / 6; this.stretch = 0; this.err = 0; this.airtime = 0;
    this.yaw = 0; this.tilt = null; this.tiltV = 0; this.joints = [V(), V(), V(), V(), V()]; this.angles = { coxa: 0, femur: 0, knee: 0, ankle: 0 }; this.lateral = V(); this.slip = 0; this.limited = false;
    this.arc = [...Array(17)].map(() => V()); this.rays = []; this.landed = 0; this.nominal = V();
  }
}

export class Creature {
  constructor(world) {
    this.w = world; this.legs = [...Array(6)].map((_, i) => new Leg(i));
    this.params = { speed: 1.2, height: 0.68, stride: 0.85, lift: 0.17, femur: 1, tibia: 1, gait: 'auto' };
    this.pos = V(0, 0, 0); this.vel = V(); this.yaw = 0; this.yawV = 0; this.y = 0; this.yV = 0; this.pitch = 0; this.pitchV = 0; this.roll = 0; this.rollV = 0;
    this.sway = V(); this.swayV = V(); this.q = new THREE.Quaternion(); this.qi = new THREE.Quaternion(); this.body = V();
    this.phase = 0; this.duty = 0.68; this.speedCap = 9; this.freq = 0; this.gait = 'ripple'; this.moving = false; this.speed = 0; this.govern = 1; this.rough = 0;
    this.cmd = { x: 0, z: 0, run: false, turn: 0, mag: 0 }; this.path = null; this.pathI = 0; this.tour = false; this.goalDist = 0;
    this.com = V(); this.cop = V(); this.margin = 0; this.support = []; this.events = []; this.t = 0; this.acc = V();
    this.abd = [...Array(5)].map(() => ({ p: 0, y: 0, pv: 0, yv: 0 })); this.head = { y: 0, p: 0, yv: 0, pv: 0 }; this.stuck = 0; this.blockT = 0; this.worldV = world.version;
    this.reset(0, 0, 0);
  }
  get lengths() { const p = this.params; return [DIM.coxa, DIM.femur * p.femur, DIM.tibia * p.tibia, DIM.tarsus * (0.5 + 0.5 * p.tibia)]; }
  get homeR() { const [c, f, t, s] = this.lengths; return c + 0.47 * (f + t + s); }
  reset(x, z, yaw) {
    this.pos.set(x, 0, z); this.vel.set(0, 0, 0); this.yaw = yaw; this.yawV = 0; this.sway.set(0, 0, 0); this.pitch = this.roll = 0; this.path = null;
    this.y = this.w.ground(x, z) + this.params.height; this.yV = 0; this.#frame();
    for (const l of this.legs) { this.#home(l, l.nominal); this.#foothold(l, l.nominal, l.foot, l.normal); l.anchor.copy(l.foot); l.target.copy(l.foot); l.stance = true; l.tilt = null; l.contact = 1; l.want = false; }
    this.#bodyTarget(true); this.#frame(); this.#ik(1 / 60);
  }
  #frame() {
    this.body.set(this.pos.x + this.sway.x, this.y, this.pos.z + this.sway.z);
    this.q.setFromEuler(this.eul ??= new THREE.Euler(0, 0, 0, 'YXZ')); this.eul.set(this.pitch, this.yaw, this.roll, 'YXZ'); this.q.setFromEuler(this.eul); this.qi.copy(this.q).invert();
  }
  #home(l, out, x = this.pos.x, z = this.pos.z, yaw = this.yaw) {
    const R = this.homeR, bx = l.mount.x + Math.cos(l.base) * R, bz = l.mount.z + Math.sin(l.base) * R, c = Math.cos(yaw), s = Math.sin(yaw);
    return out.set(x + bx * c + bz * s, 0, z - bx * s + bz * c);
  }

  /** Score a ring of candidate footholds round the nominal point and keep the best. */
  #foothold(l, nom, out, nrm) {
    const w = this.w, plane = this.y - this.params.height, k = this.homeR / 0.98, [, L1, L2, L3] = this.lengths, farR = (L1 + L2 + L3 * 0.86) * 0.955; let best = 1e9; l.rays.length = 0; this.gx = out.x; this.gz = out.z;
    const px = this.predX ?? this.pos.x, pz = this.predZ ?? this.pos.z;
    for (let ring = 0; ring < 5; ring++) {
      const n = ring ? 5 + ring * 2 : 1, r = ring * 0.085 * k;
      if (ring === 2 && best < 0.012) break;
      for (let a = 0; a < n; a++) {
        const an = (a / n + ring * 0.13) * 6.28318, x = nom.x + Math.cos(an) * r, z = nom.z + Math.sin(an) * r, y = w.ground(x, z), nx = w.nx, ny = w.ny, nz = w.nz;
        let lo = y, hi = y, e = 0.075; // contact patch flatness, relative to the contact plane
        for (let q = 0; q < 4; q++) { const dx = q < 2 ? (q ? e : -e) : 0, dz = q < 2 ? 0 : (q > 2 ? e : -e), h = w.ground(x + dx, z + dz) + (nx * dx + nz * dz) / Math.max(0.3, ny); lo = Math.min(lo, h); hi = Math.max(hi, h); }
        const dy = y - plane;
        let c = (r * r) * 2.6 + Math.max(0, 0.93 - ny) * 1.5 + Math.max(0, 0.75 - ny) * 6 + (y - lo) * 1.9 + (hi - y) * 3.2 + dy * dy * (dy > 0 ? 0.35 : 0.8) + Math.max(0, Math.abs(dy) - 0.62) * 8 + (Math.abs(dy) > 0.95 ? 30 : 0);
        if (out === l.goal && l.s > 0) c += Math.min(0.2, Math.hypot(this.gx - x, this.gz - z)) * 0.3; // stick with the current choice
        if (w.wet(x, y, z)) c += 2 + (WATER_Y - y) * 2;
        for (const o of this.legs) if (o !== l) { const f = o.stance ? o.foot : o.target, d = Math.hypot(f.x - x, f.z - z); if (d < 0.34) c += (0.34 - d) * 5; }
        const d = Math.hypot(x - px, z - pz); if (d < 0.6) c += (0.6 - d) * 3;
        if (this.hx !== undefined) c += Math.max(0, Math.hypot(x - this.hx, z - this.hz, this.y - 0.03 - y) / farR - 0.9) * 14;
        if (ring < 3) l.rays.push([x, y, z, c]);
        if (c < best) { best = c; out.set(x, y, z); nrm.set(nx, ny, nz); }
      }
    }
    l.cost = best; return best;
  }

  #plan(l, first) {
    // Raibert-style: land where the hip will be half a stance after touchdown
    const rem = (1 - l.s) * l.T, half = this.moving ? Math.min(0.5 * this.duty / Math.max(0.35, this.freq), 0.9) : 0, t = rem + half, turn = clamp(this.yawV * t, -0.42, 0.42), yw = this.yaw + turn, ym = turn * 0.5;
    const c = Math.cos(ym), s = Math.sin(ym), vx = this.vel.x * c + this.vel.z * s, vz = -this.vel.x * s + this.vel.z * c;
    this.predX = this.pos.x + vx * rem; this.predZ = this.pos.z + vz * rem;
    const go = Math.min(1, (this.speed * rem + 0.62 * this.params.stride * this.homeR / 0.98) / Math.max(1e-6, this.speed * t)); this.#home(l, l.nominal, this.pos.x + vx * t * go, this.pos.z + vz * t * go, yw);
    { const a = this.yaw + this.yawV * rem, ca = Math.cos(a), sa = Math.sin(a), mx = l.mount.x + Math.cos(l.base) * DIM.coxa, mz = l.mount.z + Math.sin(l.base) * DIM.coxa; this.hx = this.predX + mx * ca + mz * sa; this.hz = this.predZ - mx * sa + mz * ca; }
    this.#foothold(l, l.nominal, l.goal, l.tn); this.predX = this.predZ = this.hx = undefined;
    if (first) l.target.copy(l.goal);
    this.#clearance(l, first);
  }
  #clearance(l, first) {
    // sample the ground between lift-off and touchdown, then choose an apex and delays that clear it
    const f = l.from, g = l.goal, K = 14, d = Math.hypot(g.x - f.x, g.z - f.z) || 1, ux = (g.x - f.x) / d * 0.06, uz = (g.z - f.z) / d * 0.06, H = this.prof ??= new Float32Array(K + 1); let top = Math.max(f.y, g.y);
    for (let i = 0; i <= K; i++) { const u = i / K, x = lerp(f.x, g.x, u), z = lerp(f.z, g.z, u); H[i] = Math.max(this.w.ground(x, z), i ? this.w.ground(x - ux, z - uz) : -99, i < K ? this.w.ground(x + ux, z + uz) : -99); if (i && i < K) top = Math.max(top, H[i]); }
    const lift = this.params.lift * (0.75 + 0.35 * Math.min(1, d) + 0.5 * this.rough), apex = top + Math.max(0.07, lift - 0.25 * Math.max(0, top - Math.max(f.y, g.y)));
    let bd = 0.05, bf = 0.95;
    const ok = (dl, fn, lo, hi) => { for (let i = lo; i <= hi; i++) { const s = i / 20, u = quint((s - dl) / (fn - dl)); if (u < 0.02 || u > 0.98) continue; const y = this.#swingY(f.y, g.y, apex, s), q = u * K, j = Math.min(K - 1, q | 0); if (y < Math.max(H[j], H[j + 1]) + 0.025) return false; } return true; };
    while (bd < 0.34 && !ok(bd, bf, 1, 10)) bd += 0.05; while (bf > 0.62 && !ok(bd, bf, 10, 19)) bf -= 0.05;
    if (first) { l.apex = apex; l.d0 = bd; l.d1 = bf; } l.apexT = apex; if (l.s < 0.05) l.d0 = bd; l.d1T = bf;
  }
  #swingY(y0, y1, ap, s) { const y = y0 + (ap - y0) * quint(s / 0.44); return y + (y1 - y) * quint((s - 0.42) / 0.58); }

  #steer(dt) {
    let { x, z } = this.cmd, mag = Math.min(1, Math.hypot(x, z)), run = this.cmd.run; const p = this.params; this.goalDist = 0;
    if (mag > 0.01) { this.path = null; const l = Math.hypot(x, z); x /= l; z /= l; }
    else if (this.path) {
      let g = this.path[this.pathI], d = Math.hypot(g[0] - this.pos.x, g[1] - this.pos.z); const last = this.pathI === this.path.length - 1 && !this.tour;
      if (d < (last ? 0.12 : 0.7)) { if (last) { this.path = null; mag = 0; } else { this.pathI = (this.pathI + 1) % this.path.length; g = this.path[this.pathI]; d = Math.hypot(g[0] - this.pos.x, g[1] - this.pos.z); } }
      if (this.path) {
        x = g[0] - this.pos.x; z = g[1] - this.pos.z;
        if (this.tour) { const a = this.path[(this.pathI + this.path.length - 1) % this.path.length], ex = g[0] - a[0], ez = g[1] - a[1], L = Math.hypot(ex, ez), t = clamp(((this.pos.x - a[0]) * ex + (this.pos.z - a[1]) * ez) / L + 1.3, 0, L); x = a[0] + ex / L * t - this.pos.x; z = a[1] + ez / L * t - this.pos.z; }
        const l = Math.hypot(x, z) || 1; x /= l; z /= l; mag = last ? clamp(d / 0.9, 0.12, 1) : 1; this.goalDist = d;
      }
    }
    if (mag < 0.01) mag = 0;
    let v = p.speed * (run ? 2.1 : 1) * mag; v = Math.min(v, 3.4, this.speedCap);
    // obstruction ahead: slide along it, otherwise stop
    if (mag && !this.w.blocked(this.pos.x, this.pos.z)) {
      const test = a => { const c = Math.cos(a), s = Math.sin(a), dx = x * c - z * s, dz = x * s + z * c; for (const d of [0.4, 0.75, 1.05]) if (this.w.blocked(this.pos.x + dx * d, this.pos.z + dz * d)) return null; return [dx, dz]; };
      let hit = null, k = 1; for (const a of [0, 0.35, -0.35, 0.75, -0.75, 1.15, -1.15]) { hit = test(a); if (hit) { k = Math.cos(a) * 0.4 + 0.6; break; } }
      if (hit) { [x, z] = hit; v *= k; this.blockT = 0; } else { v = 0; this.blockT += dt; }
    }
    let turn = this.cmd.turn * 1.5; const want = mag ? Math.atan2(x, z) : this.yaw, diff = wrap(want - this.yaw);
    if (mag) { turn = clamp(diff * 3, -1.55, 1.55) * (0.75 + 0.25 * Math.min(1, v / 1.2)); v *= 0.25 + 0.75 * Math.pow(Math.max(0, Math.cos(diff * 0.72)), 1.6); }
    v *= this.govern * lerp(1, 0.52, this.rough); turn *= 0.35 + 0.65 * this.govern;
    const ax = (x * v - this.vel.x), az = (z * v - this.vel.z), al = Math.hypot(ax, az), lim = (v < this.speed ? 4.5 : 2.6) * dt, k = Math.min(1 - Math.exp(-7 * dt), lim / Math.max(1e-6, al));
    this.acc.set(ax * k / dt, 0, az * k / dt); this.vel.x += ax * k; this.vel.z += az * k; if (!mag && Math.hypot(this.vel.x, this.vel.z) < 0.01) this.vel.set(0, 0, 0);
    this.yawV = damp(this.yawV, turn, 6, dt); if (Math.abs(this.yawV) < 0.002 && !turn) this.yawV = 0;
    this.#advance(dt); this.speed = Math.hypot(this.vel.x, this.vel.z);
    this.headYaw = clamp(diff, -0.8, 0.8); this.active = mag > 0 || Math.abs(this.cmd.turn) > 0.01;
  }

  /** Joint-space usage of the planted legs at a trial pose: 1 means some joint is at its limit. */
  #usage(x, z, yaw) {
    const c = Math.cos(yaw - this.yaw), s = Math.sin(yaw - this.yaw), [, lf, lt, ls] = this.lengths, far = (lf + lt + ls * 0.86) * 0.955, t = this.ut ??= V(); let u = 0;
    for (const l of this.legs) {
      if (!l.stance) continue; const dx = l.foot.x - x - this.sway.x, dz = l.foot.z - z - this.sway.z; // rotate the foot back instead of the body
      t.set(dx * c - dz * s, l.foot.y + DIM.pad - this.y, dx * s + dz * c).applyQuaternion(this.qi).sub(l.mount);
      const a = Math.abs(wrap(Math.atan2(t.z, t.x) - l.base)), r = Math.hypot(t.x, t.z) - DIM.coxa, d = Math.hypot(r, t.y);
      l.use = Math.max(a / (LIMITS.coxa * 0.97), d / far, r < 0.3 ? 1 + (0.3 - r) * 2 : 0); u = Math.max(u, l.use);
    } return u;
  }
  #advance(dt) {
    const u0 = Math.max(1, this.#usage(this.pos.x, this.pos.z, this.yaw)); let k = 1;
    for (; k > 0.1; k *= 0.6) if (this.#usage(this.pos.x + this.vel.x * dt * k, this.pos.z + this.vel.z * dt * k, this.yaw + this.yawV * dt * k) <= u0 + 1e-6) break;
    if (k <= 0.1) k = 0; this.hold = k; if (k < 1) { const f = lerp(1, k, Math.min(1, dt * 22)); this.vel.multiplyScalar(f); this.yawV *= f; }
    this.pos.x += this.vel.x * dt * k; this.pos.z += this.vel.z * dt * k; this.yaw = wrap(this.yaw + this.yawV * dt * k); this.#usage(this.pos.x, this.pos.z, this.yaw);
  }

  #gait(dt) {
    const p = this.params, scale = this.homeR / 0.98, eff = this.speed + Math.abs(this.yawV) * 1.05;
    this.moving = eff > 0.06;
    let g = p.gait; if (g === 'auto') { const slow = eff * (1 + this.rough * 0.5), was = this.gait; const lo = was === 'wave' ? 0.52 : 0.4, hi = was === 'tripod' ? 1.05 : 1.25; g = slow < lo && this.active ? 'wave' : slow < hi || (this.rough > 0.55 && eff < 1.6) ? 'ripple' : 'tripod'; if (!this.active && eff < 0.25) g = was; }
    this.gait = g; const G = GAITS[g]; let duty = G.duty; if (g === 'tripod') duty = lerp(0.6, 0.5, clamp((eff - 0.8) / 1.8, 0, 1));
    this.duty = damp(this.duty, duty, 3, dt);
    const sweep = p.stride * scale * lerp(0.62, 1.12, clamp(eff / (g === 'wave' ? 0.5 : g === 'ripple' ? 1.5 : 2.2), 0, 1)) * lerp(1, 0.75, this.rough);
    // a swing needs a minimum time, so slower gaits have a natural top speed
    const tMin = lerp(0.27, 0.19, clamp((0.845 - this.duty) / 0.3, 0, 1)), maxF = Math.min(2.6, (1 - this.duty) / tMin);
    this.speedCap = p.gait === 'auto' ? 9 : maxF * 1.12 * p.stride * scale / this.duty; this.fNeed = eff * this.duty / sweep;
    const f = clamp(this.fNeed, 0.55, maxF); this.freq = damp(this.freq, f, 6, dt);
    let settled = true; for (const l of this.legs) if (!l.stance || l.err > 0.13) settled = false;
    if (this.moving || !settled) this.phase += this.freq * (this.moving ? 1 : 1.3) * dt;
    // legs keep phase relative to one clock; offsets slide the short way round when the gait changes
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw); let worst = 0;
    for (const l of this.legs) {
      let d = frac(G.off[l.i] - l.off + 0.5) - 0.5; l.off = frac(l.off + clamp(d, -1, 1) * (1 - Math.exp(-3.2 * dt)));
      this.#home(l, this.tmp ??= V()); const ex = l.foot.x - this.tmp.x, ez = l.foot.z - this.tmp.z; l.err = Math.hypot(ex, ez); l.ph = frac(this.phase - l.off);
      const sw = 1 - this.duty;
      if (l.stance) {
        l.contact = Math.min(1, l.contact + dt / 0.09); l.landed += dt;
        const behind = this.speed > 0.05 ? -(ex * this.vel.x + ez * this.vel.z) / this.speed : l.err, use = l.err / (sweep * 0.5 + 0.12); worst = Math.max(worst, behind > 0 ? use : 0, (l.use - 0.8) * 5 + 0.8);
        if (l.ph < sw && l.landed > 0.08 && (this.moving ? l.ph < sw * 0.6 : l.err > 0.13)) l.want = true;
        l.urgent = use > 1.25 && behind > 0 || l.use > 0.9; if (l.urgent && l.landed > 0.06) l.want = true;
      }
    }
    this.govern = damp(this.govern, clamp(1.55 - worst * 0.55, 0.12, 1), worst > 1 ? 14 : 4, dt);
    const order = this.legs.filter(l => l.want && l.stance).sort((a, b) => b.use + b.err - a.use - a.err);
    for (const l of order) {
      if (NEIGHBOURS[l.i].some(n => !this.legs[n].stance)) continue;
      const rest = this.legs.filter(o => o.stance && o !== l); if (rest.length < 3) continue;
      if (!l.urgent && this.gait !== 'tripod' && this.#margin(rest) < 0.0) continue;
      const sw = 1 - this.duty, tn = sw / this.freq, left = l.ph < sw ? (sw - l.ph) / this.freq : tn;
      l.T = clamp(Math.min(tn, Math.max(left, tn * 0.75)), g === 'wave' ? 0.26 : 0.19, 0.62) * (this.moving ? 1 : 1.05); l.stance = false; l.want = false; l.s = 0; l.from.copy(l.foot); l.fromN.copy(l.normal); l.contact = 0; l.replan = 0; this.#plan(l, true);
    }
    for (const l of this.legs) if (!l.stance) {
      l.s += dt / l.T; l.airtime += dt;
      if (l.s < 0.74 && ++l.replan % 4 === 0) this.#plan(l, false);
      const k = Math.max(1 - Math.exp(-16 * dt), l.s > 0.7 ? clamp(dt / Math.max(1e-4, (0.9 - l.s) * l.T), 0, 1) : 0); if (l.s < 0.92) { l.target.lerp(l.goal, k); l.apex += (l.apexT - l.apex) * k; l.d1 += (l.d1T - l.d1) * k; if (l.s < 0.42) l.apex = Math.max(l.apex, l.foot.y); }
      else if (!l.locked) { l.locked = true; l.target.y = this.w.ground(l.target.x, l.target.z); l.tn.set(this.w.nx, this.w.ny, this.w.nz); }
      if (l.s >= 1 && (l.retry || 0) < 3) { // touchdown point must still be inside this leg's workspace
        const t = (this.ut ??= V()).set(l.target.x, l.target.y + DIM.pad, l.target.z).sub(this.body).applyQuaternion(this.qi).sub(l.mount), a = Math.abs(wrap(Math.atan2(t.z, t.x) - l.base)), h = Math.hypot(t.x, t.z) - DIM.coxa, [, A, B, C] = this.lengths;
        if (a > LIMITS.coxa * 0.96 || Math.hypot(h, t.y) > (A + B + C * 0.86) * 0.975 || h < 0.3) { l.retry = (l.retry || 0) + 1; l.s = 0; l.T = 0.2; l.locked = false; l.from.copy(l.foot); l.fromN.copy(l.normal); this.#plan(l, true); }
      }
      if (l.s >= 1) {
        l.retry = 0;
        l.foot.copy(l.target); l.foot.y = this.w.ground(l.foot.x, l.foot.z); l.normal.set(this.w.nx, this.w.ny, this.w.nz); l.anchor.copy(l.foot); l.stance = true; l.locked = false; l.landed = 0; l.contact = 0.1; l.surf = this.w.surf;
        const hit = 0.35 + this.speed * 0.4; this.yV -= 0.028 * hit; this.events.push({ x: l.foot.x, y: l.foot.y, z: l.foot.z, surf: this.w.wet(l.foot.x, l.foot.y, l.foot.z) ? 9 : this.w.surf, hit, leg: l.i, n: l.normal.clone(), yaw: Math.atan2(l.foot.x - this.pos.x, l.foot.z - this.pos.z) });
      } else {
        const u = quint((l.s - l.d0) / (l.d1 - l.d0)), x = lerp(l.from.x, l.target.x, u), z = lerp(l.from.z, l.target.z, u), g = this.w.ground(x, z), y = this.#swingY(l.from.y, l.target.y, l.apex, l.s);
        l.foot.set(x, Math.max(y, g + 0.002), z); l.normal.lerpVectors(l.fromN, l.tn, u).normalize();
      }
    }
    if (this.worldV !== this.w.version) { this.worldV = this.w.version; let rise = 0, n = 0; for (const l of this.legs) if (l.stance) { const y = this.w.ground(l.foot.x, l.foot.z); rise += y - l.foot.y; n++; } rise = n ? rise / n : 0; this.y += rise; for (const l of this.legs) if (!l.stance) { l.from.y += rise; l.apex += rise; l.apexT += rise; l.foot.y += rise; l.goal.y = this.w.ground(l.goal.x, l.goal.z); }
      for (const l of this.legs) if (l.stance) { l.foot.y = this.w.ground(l.foot.x, l.foot.z); l.anchor.copy(l.foot); l.normal.set(this.w.nx, this.w.ny, this.w.nz); } }
  }

  /** Signed distance from the ground-projected centre of mass to the edge of the support polygon. */
  #margin(set) {
    const pts = set.map(l => [l.foot.x, l.foot.z]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (pts.length < 3) { this.hull = pts; return -0.2; }
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = q => { const h = []; for (const p of q) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
    const h = this.hull = [...half(pts), ...half(pts.reverse())]; let m = 1e9;
    for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; m = Math.min(m, cr(a, b, [this.com.x, this.com.z]) / L); } return m;
  }

  /** Minimum-norm vertical load split: matches total weight and both moments, no foot may pull. */
  #loads(dt) {
    this.com.set(0, -0.02, -0.12).applyQuaternion(this.q).add(this.body); let set = this.legs.filter(l => l.stance && l.contact > 0.02); const F = new Float32Array(6);
    const zx = this.com.x - this.acc.x * this.params.height / 9.81 * 0.5, zz = this.com.z - this.acc.z * this.params.height / 9.81 * 0.5;
    for (let it = 0; it < 4 && set.length; it++) {
      let a = 1e-6, b = 0, c = 0, d = 1e-4, e = 0, f = 1e-4; for (const l of set) { const x = l.foot.x - zx, z = l.foot.z - zz, w = l.contact; a += w; b += w * x; c += w * z; d += w * x * x; e += w * x * z; f += w * z * z; }
      const A = d * f - e * e, B = c * e - b * f, C = b * e - c * d, D = a * A + b * B + c * C || 1e-9; F.fill(0); let neg = null, mn = -1e-4;
      for (const l of set) { const v = l.contact * (A + B * (l.foot.x - zx) + C * (l.foot.z - zz)) / D; F[l.i] = v; if (v < mn) { mn = v; neg = l; } }
      if (!neg) break; set = set.filter(l => l !== neg);
    }
    let sum = 0; for (const l of this.legs) { F[l.i] = Math.max(0, F[l.i]); sum += F[l.i]; } this.cop.set(0, 0, 0); let cw = 0;
    for (const l of this.legs) { const t = l.stance && sum > 0 ? F[l.i] / sum : 0; l.load = l.stance ? damp(l.load, t, 26, dt) : 0; this.cop.addScaledVector(l.foot, l.load); cw += l.load; } if (cw > 0) this.cop.multiplyScalar(1 / cw);
    this.margin = this.#margin(this.legs.filter(l => l.stance)); this.support = this.hull;
  }

  #bodyTarget(snap, dt = 0) {
    // weighted plane through the feet (or where they are about to be), in the yaw frame
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), H = Math.min(this.params.height, 0.62 * (this.lengths[1] + this.lengths[2] + this.lengths[3] * 0.4)); let n = 0, sx = 0, sz = 0, sy = 0, xx = 0.06, zz = 0.06, xz = 0, xy = 0, zy = 0;
    for (const l of this.legs) { const f = l.stance ? l.foot : l.target, dx = f.x - this.pos.x, dz = f.z - this.pos.z, X = dx * c - dz * s, Z = dx * s + dz * c, w = l.stance ? 1 : 0.3 + 0.7 * l.s; n += w; sx += w * X; sz += w * Z; sy += w * f.y; xx += w * X * X; zz += w * Z * Z; xz += w * X * Z; xy += w * X * f.y; zy += w * Z * f.y; }
    const mx = sx / n, mz = sz / n, my = sy / n; xx -= n * mx * mx; zz -= n * mz * mz; xz -= n * mx * mz; xy -= n * mx * my; zy -= n * mz * my; const D = xx * zz - xz * xz || 1, a = (xy * zz - zy * xz) / D, b = (zy * xx - xy * xz) / D;
    const plane = my - a * mx - b * mz; let P = -Math.atan(b) * 0.86, R = Math.atan(a) * 0.8, res = 0;
    for (const l of this.legs) if (l.stance) { const dx = l.foot.x - this.pos.x, dz = l.foot.z - this.pos.z; res += Math.abs(l.foot.y - plane - a * (dx * c - dz * s) - b * (dx * s + dz * c)); }
    this.rough = damp(this.rough, clamp((res / 6 - 0.02) * 6.5 + Math.max(0, Math.hypot(a, b) - 0.25) * 1.1, 0, 1), 3, dt || 1);
    P = clamp(P, -0.6, 0.6); R = clamp(R, -0.5, 0.5);
    let Y = plane + H; const tp = Math.tan(this.pitch), tr = Math.tan(this.roll), look = 0.16 * this.speed;
    for (let i = 0; i < 7; i++) for (let k = -1; k < 2; k++) { // belly clearance, with a little look-ahead
      const Z = 1.0 - i * 0.34, X = k * 0.2, wx = this.pos.x + X * c + Z * s + this.vel.x * look, wz = this.pos.z - X * s + Z * c + this.vel.z * look, under = i > 5 ? 0.24 : 0.3; Y = Math.max(Y, this.w.ground(wx, wz) + under + tp * Z - tr * X);
    }
    let far = 0; for (const l of this.legs) if (l.stance) far = Math.max(far, l.stretch); if (!snap) { this.crouch = damp(this.crouch || 0, Math.min(0.2, Math.max(0, far - 0.86) * 1.6), far > 0.9 ? 14 : 5, dt); Y -= this.crouch; } // settle before a leg runs out of length
    if (snap) { this.y = Y; this.pitch = P; this.roll = R; return; }
    const tri = clamp((0.62 - this.duty) * 9, 0, 1), run = clamp(this.speed / 2.4, 0, 1); let bob = 0; if (this.moving) bob = (0.008 + 0.026 * run * tri) * Math.sin(this.phase * 4 * Math.PI - 0.9) + 0.01 * (1 - tri) * run * Math.sin(this.phase * 12 * Math.PI);
    if (!this.moving) bob = 0.006 * Math.sin(this.t * 1.7);
    const af = this.acc.x * s + this.acc.z * c, k = this.legs.reduce((t, l) => t + (l.stance ? 1 : 0), 0);
    let cx = 0, cz = 0, cn = 0; for (const l of this.legs) { const w = l.stance ? l.contact : 0; cn += w; cx += w * l.foot.x; cz += w * l.foot.z; } cx = cn ? cx / cn - this.pos.x : 0; cz = cn ? cz / cn - this.pos.z : 0; const lx = cx * c - cz * s, lz = cx * s + cz * c;
    Y += bob - (6 - k) * 0.004; P += clamp(af * 0.028, -0.07, 0.07) - lz * 0.05; R += clamp(this.yawV * this.speed * 0.05, -0.1, 0.1) + lx * 0.07; // lean and unloaded-side sag
    const spring = (x, v, t, w, z) => { v += ((t - x) * w * w - 2 * z * w * v) * dt; return [x + v * dt, v]; }, w = 9 + this.speed * 3;
    [this.y, this.yV] = spring(this.y, this.yV, Y, w, 0.85);[this.pitch, this.pitchV] = spring(this.pitch, this.pitchV, P, 7.5 + this.speed * 2, 0.9);[this.roll, this.rollV] = spring(this.roll, this.rollV, R, 7.5 + this.speed * 2, 0.9);
    // shift weight over the supporting feet
    const m = 0.17, L = Math.hypot(cx, cz) * m, q = L > 0.075 ? 0.075 / L : 1; for (const a of ['x', 'z']) [this.sway[a], this.swayV[a]] = spring(this.sway[a], this.swayV[a], (a === 'x' ? cx : cz) * m * q, 7, 1);
  }

  /** Move the body, never the feet, when a planted leg is close to full extension. */
  #reach() {
    const [lc, lf, lt, ls] = this.lengths, max = (lf + lt + ls * 0.86) * 0.955, h = this.hipT ??= V(), d = this.hipD ??= V();
    for (let it = 0; it < 5; it++) for (const l of this.legs) {
      this.#femurJoint(l, h); d.set(l.foot.x - h.x, l.foot.y + DIM.pad - h.y, l.foot.z - h.z); const L = d.length(); l.stretch = L / (lf + lt + ls * 0.86);
      if (!l.stance) continue; const ex = L - max; if (ex > 0) { const k = ex / L * 0.55 * clamp(l.contact * l.contact + (l.stretch - 0.965) * 30, 0.03, 1); this.pos.x += d.x * k; this.pos.z += d.z * k; this.y += d.y * k; if (d.y < 0 && this.yV > 0) this.yV *= 0.6; this.#frame(); }
    }
  }
  #femurJoint(l, out) {
    const t = this.ft ??= V(), f = l.foot; t.set(f.x, f.y, f.z).addScaledVector(l.normal, DIM.pad).sub(this.body).applyQuaternion(this.qi).sub(l.mount);
    let a = wrap(Math.atan2(t.z, t.x) - l.base); l.over = Math.max(0, Math.abs(a) - LIMITS.coxa); a = clamp(a, -LIMITS.coxa, LIMITS.coxa); l.yawT = a; const h = l.base + a;
    return out.set(l.mount.x + Math.cos(h) * DIM.coxa, l.mount.y, l.mount.z + Math.sin(h) * DIM.coxa).applyQuaternion(this.q).add(this.body);
  }

  /** Analytic 4-DoF solve. Coxa yaw picks the leg plane, tarsus tilt is the redundant freedom. */
  #ik(dt) {
    const [lc, lf, lt, ls] = this.lengths, tip = this.tipV ??= V(), out = this.outV ??= V(), up = this.upV ??= V(), hip = this.hv ??= V(), w = this.w;
    for (const l of this.legs) {
      this.#femurJoint(l, hip); const h = l.base + l.yawT; out.set(Math.cos(h), 0, Math.sin(h)).applyQuaternion(this.q); up.set(0, 1, 0).applyQuaternion(this.q); l.lateral.crossVectors(up, out);
      const px = l.foot.x + l.normal.x * DIM.pad, py = l.foot.y + l.normal.y * DIM.pad, pz = l.foot.z + l.normal.z * DIM.pad; tip.set(px, py, pz).sub(hip); const r = tip.dot(out), y = tip.dot(up);
      // tilt is measured in the leg plane from body-down; the preference follows gravity and the ground normal
      const gd = Math.atan2(-out.y, up.y), nt = Math.atan2(l.normal.dot(out), l.normal.dot(up)), pref = clamp(0.62 * gd + 0.22 * nt, -0.7, 0.7) + 0.2 + (l.stance ? 0 : 0.26 * Math.sin(Math.PI * Math.min(1, l.s)));
      const eval_ = a => { // a > 0: ankle sits inboard of the foot
        const ax = r - Math.sin(a) * ls, ay = y + Math.cos(a) * ls, D = Math.hypot(ax, ay), mx = (lf + lt) * 0.996, mn = Math.sqrt(lf * lf + lt * lt - 2 * lf * lt * Math.cos(LIMITS.knee[0]));
        const cd = clamp(D, mn, mx), base = Math.atan2(ay, ax), A = Math.acos(clamp((lf * lf + cd * cd - lt * lt) / (2 * lf * cd), -1, 1)), fem = base + A, kn = Math.acos(clamp((lf * lf + lt * lt - cd * cd) / (2 * lf * lt), -1, 1)), tib = fem + kn - Math.PI, tar = a - Math.PI / 2, ank = tar - tib;
        const v = Math.max(0, fem - LIMITS.femur[1], LIMITS.femur[0] - fem) + Math.max(0, kn - LIMITS.knee[1], LIMITS.knee[0] - kn) + Math.max(0, ank - LIMITS.ankle[1], LIMITS.ankle[0] - ank); return { a, fem, kn, tib, tar, ank, miss: Math.abs(D - cd), v, cd, ax, ay };
      };
      const cost = s => {
        let c = (s.a - pref) ** 2 + s.miss * 60 + s.v * 14 + (l.tilt === null ? 0 : (s.a - l.tilt) ** 2 * 0.6), kx = lf * Math.cos(s.fem), ky = lf * Math.sin(s.fem); // keep tarsus and shin off the ground
        for (let i = 1; i < 4; i++) { let u, q; if (i < 3) { u = lerp(r, s.ax, i / 2); q = lerp(y, s.ay, i / 2); } else { u = lerp(s.ax, kx, 0.4); q = lerp(s.ay, ky, 0.4); } const g = w.ground(hip.x + out.x * u + up.x * q, hip.z + out.z * u + up.z * q) + 0.05, Y = hip.y + out.y * u + up.y * q; if (Y < g) c += Math.min(0.5, g - Y) * 16; } return c;
      };
      let best = null, bc = 1e9; for (let i = -8; i <= 8; i++) { const s = eval_(pref + i * 0.13), c = cost(s); if (c < bc) { bc = c; best = s; } }
      if (l.tilt === null) { l.tilt = best.a; l.tiltV = 0; } else { const wn = 26; l.tiltV += ((best.a - l.tilt) * wn * wn - 2 * wn * l.tiltV) * dt; l.tilt += l.tiltV * dt; }
      let s = eval_(l.tilt); if (s.miss > 1e-4 && best.miss < s.miss) { s = best; l.tilt = best.a; l.tiltV = 0; }
      l.yaw = l.yawT; l.angles.coxa = l.yaw; l.angles.femur = s.fem; l.angles.knee = s.kn; l.angles.ankle = s.ank; l.limited = s.v > 0.02 || l.over > 0.01;
      const J = l.joints; J[0].copy(l.mount).applyQuaternion(this.q).add(this.body); J[1].copy(hip); J[2].copy(hip).addScaledVector(out, lf * Math.cos(s.fem)).addScaledVector(up, lf * Math.sin(s.fem));
      J[3].copy(J[2]).addScaledVector(out, lt * Math.cos(s.tib)).addScaledVector(up, lt * Math.sin(s.tib)); J[4].copy(J[3]).addScaledVector(out, ls * Math.cos(s.tar)).addScaledVector(up, ls * Math.sin(s.tar));
      l.slip = Math.hypot(J[4].x - px, J[4].y - py, J[4].z - pz);
    }
  }

  #secondary(dt) {
    const s2 = (o, k, v, t, w, z) => { o[v] += ((t - o[k]) * w * w - 2 * z * w * o[v]) * dt; o[k] += o[v] * dt; }; const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
    s2(this.head, 'y', 'yv', (this.look?.y ?? 0) * 0.6 + (this.headYaw || 0) * 0.75, 7, 0.8); s2(this.head, 'p', 'pv', -this.pitch * 0.45 + (this.look?.p ?? 0) + 0.05 * Math.sin(this.t * 0.9), 7, 0.8);
    const back = this.w.ground(this.pos.x - s * 1.55, this.pos.z - c * 1.55), sagY = this.y + Math.tan(this.pitch) * 1.4 - 0.3 - back, up = clamp(0.1 - sagY, 0, 0.5) * 0.5;
    this.abd.forEach((a, i) => { const w = 9 - i * 0.9; s2(a, 'y', 'yv', -this.yawV * 0.075 - 0.02 * Math.sin(this.phase * 6.283 - i * 0.7) * Math.min(1, this.speed), w, 0.42); s2(a, 'p', 'pv', 0.03 + up * 0.5 - this.yV * 0.05 - this.pitchV * 0.06 + 0.012 * Math.sin(this.t * 1.7 - i * 0.6), w, 0.45); });
  }

  setPath(p) { this.path = p; this.pathI = Math.min(1, p.length - 1); this.tour = false; }
  startTour() { this.path = TOUR; let b = 1e9; TOUR.forEach((p, i) => { const q = TOUR[(i + TOUR.length - 1) % TOUR.length], L = Math.hypot(p[0] - q[0], p[1] - q[1]), t = clamp(((this.pos.x - q[0]) * (p[0] - q[0]) + (this.pos.z - q[1]) * (p[1] - q[1])) / (L * L), 0, 1), d = Math.hypot(this.pos.x - lerp(q[0], p[0], t), this.pos.z - lerp(q[1], p[1], t)); if (d < b - 0.01) { b = d; this.pathI = i; } }); this.tour = true; }

  step(dt) {
    const n = Math.max(1, Math.ceil(dt / 0.0125)); dt /= n;
    for (let i = 0; i < n; i++) { this.t += dt; this.#steer(dt); this.#gait(dt); this.#bodyTarget(false, dt); this.#frame(); this.#reach(); this.#loads(dt); this.#ik(dt); this.#secondary(dt); this.probe?.(dt); }
    for (const l of this.legs) if (!l.stance) for (let i = 0; i < 17; i++) { const s = i / 16, u = quint((s - l.d0) / (l.d1 - l.d0)); l.arc[i].set(lerp(l.from.x, l.target.x, u), this.#swingY(l.from.y, l.target.y, l.apex, s), lerp(l.from.z, l.target.z, u)); }
  }
}
