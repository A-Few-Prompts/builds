import { Vector3 as V3, Quaternion, Matrix4 } from 'three';
// Six-degree-of-freedom rover: four independent raycast suspensions, Janosi-Hanamoto soil shear for grip,
// slip sinkage, driven wheel inertia and contact points for roll-overs. Runs at a fixed 240 Hz.
export const R = .42, COM = .48, DT = 1 / 240;
const WX = .98, WZ = 1.15;
export const WHEELS = [{ x: -WX, z: -WZ, f: 1 }, { x: WX, z: -WZ, f: 1 }, { x: -WX, z: WZ, f: 0 }, { x: WX, z: WZ, f: 0 }];      // FL FR RL RR, -Z is forward
const HULL = [[-.5, .12, -1.72, 1], [.5, .12, -1.72, 1], [0, .15, -1.95, 1], [-.5, .12, 1.72, 1], [.5, .12, 1.72, 1], [0, .06, 0, 1], [-.45, .08, -.6, 1], [.45, .08, .6, 1], [-.82, 1.5, -.76, 0], [.82, 1.5, -.76, 0], [-.82, 1.5, .76, 0], [.82, 1.5, .76, 0], [-1.12, .30, -1.2, 0], [1.12, .30, -1.2, 0], [-1.12, .30, 1.2, 0], [1.12, .30, 1.2, 0], [-.74, 1.75, -1.22, 0]].map(a => ({ p: new V3(a[0], a[1] - COM + .42, a[2]), low: a[3], in: false }));
const THETA = [-1.0, -.62, -.3, 0, .3, .62, 1.0], ST = THETA.map(Math.sin), CT = THETA.map(Math.cos);

export class Rover {
  constructor(ground) {
    this.g = ground; this.pos = new V3(); this.q = new Quaternion(); this.v = new V3(); this.w = new V3();
    this.m = 720; this.I = new V3(690, 860, 330); this.gravity = 1.62; this.tire = .8; this.grip = 1; this.susp = 0; this.tc = true;
    this.input = { throttle: 0, steer: 0, brake: 0, boost: 0 }; this.steer = 0; this.acc = 0; this.events = []; this.power = 0; this.air = 0;
    this.wheels = WHEELS.map(w => ({ ...w, s: 0, vs: 0, w: 0, rot: 0, N: 0, slip: 0, side: 0, on: false, sink: 0, soft: .4, c: new V3(), n: new V3(0, 1, 0), steer: 0, v: 0, rock: 0 }));
    this.rocksNear = () => []; this.solids = []; this.prev = { p: new V3(), q: new Quaternion() }; this.rp = new V3(); this.rq = new Quaternion(); this.t = 0;
    this.f = new V3(); this.tq = new V3(); this.setSuspension(0);
  }
  setSuspension(l) { this.susp = l; const f = [.98, .90, .84, .78][l], z = [.30, .38, .48, .58][l], mc = this.m / 4; this.k = (6.283 * f) ** 2 * mc; this.cd = 2 * z * Math.sqrt(this.k * mc); this.up = [.15, .18, .21, .24][l]; this.dn = [.13, .15, .17, .19][l]; this.hard = [2.5, 3.0, 3.6, 4.3][l]; }
  place(x, z, yaw = 0, lift = .02) {
    this.q.setFromAxisAngle(new V3(0, 1, 0), yaw); const n = this.g.normal(x, z, 1.2); this.q.premultiply(new Quaternion().setFromUnitVectors(new V3(0, 1, 0), n));
    let y = -1e9; for (const w of this.wheels) { const p = new V3(w.x, 0, w.z).applyQuaternion(this.q); y = Math.max(y, this.g.height(x + p.x, z + p.z) - p.y); }
    this.pos.set(x, y + lift, z).addScaledVector(n, COM); this.v.set(0, 0, 0); this.w.set(0, 0, 0); this.steer = 0;
    for (const w of this.wheels) Object.assign(w, { s: 0, vs: 0, w: 0, slip: 0, N: 0, sink: 0 });
    for (const h of HULL) h.in = false; this.prev.p.copy(this.pos); this.prev.q.copy(this.q); this.rp.copy(this.pos); this.rq.copy(this.q); this.acc = 0; this.events.length = 0;
  }
  get upY() { return 1 - 2 * (this.q.x * this.q.x + this.q.z * this.q.z); }
  get speed() { return this.v.length(); }
  step(dt) {
    this.acc = Math.min(this.acc + dt, .1); let n = 0; const e0 = this.power; this.power = 0;
    while (this.acc >= DT) { this.prev.p.copy(this.pos); this.prev.q.copy(this.q); this.sub(); this.acc -= DT; n++; }
    if (n) this.power /= n; else this.power = e0;
    const a = this.acc / DT; this.rp.lerpVectors(this.prev.p, this.pos, a); this.rq.slerpQuaternions(this.prev.q, this.q, a);
  }
  force(F, r) { this.f.add(F); this.tq.x += r.y * F.z - r.z * F.y; this.tq.y += r.z * F.x - r.x * F.z; this.tq.z += r.x * F.y - r.y * F.x; }
  velAt(r, o) { const w = this.w, v = this.v; return o.set(v.x + w.y * r.z - w.z * r.y, v.y + w.z * r.x - w.x * r.z, v.z + w.x * r.y - w.y * r.x); }
  bump(x, z, list) { let h = 0; for (const k of list) { const dx = x - k.x, dz = z - k.z, d2 = dx * dx + dz * dz, rr = k.rh * k.rh; if (d2 < rr) h = Math.max(h, k.top * Math.sqrt(1 - d2 / rr)); } return h; }
  sub() {
    const { q, pos, v, w, m } = this, I = this.input, g = this.g; this.t += DT;
    const up = a.set(0, 1, 0).applyQuaternion(q), fw = b.set(0, 0, -1).applyQuaternion(q), rt = c.set(1, 0, 0).applyQuaternion(q);
    this.f.set(0, -m * this.gravity, 0); this.tq.set(0, 0, 0);
    const spd = v.dot(fw), lim = .54 / (1 + Math.max(0, Math.abs(spd) - 3) * .085); this.steer += (I.steer * lim - this.steer) * (1 - Math.exp(-DT * 6.5));
    const rocks = this.rocksNear(pos.x, pos.z), sag = m * this.gravity / 4 / this.k; let on = 0;
    const vmax = I.boost ? 19 : 14, tmax = 150 * (I.boost ? 1.25 : 1) * Math.sqrt(m / 720);
    for (const k of this.wheels) {
      const st = this.steer * (k.f ? 1 : -.45); k.steer = st; const cs = Math.cos(st), sn = Math.sin(st);
      const dir = d.copy(fw).multiplyScalar(cs).addScaledVector(rt, sn);
      const hub = e.set(k.x, R - COM, k.z).applyQuaternion(q);                            // hub at rest, relative to the centre of mass
      const hx = pos.x + hub.x, hy = pos.y + hub.y, hz = pos.z + hub.z, soft = g.soil(hx, hz, 1); k.soft = soft;
      const sinkT = (.004 + .030 * soft) * (.5 + Math.min(1.6, k.N / 290) * .5) + .035 * Math.min(1, Math.abs(k.slip)) * soft; k.sink += (sinkT - k.sink) * .05;
      let best = -1e9, bi = 3; const hs = tmp; const uy = Math.max(.3, up.y);
      for (let i = 0; i < 7; i++) { const x = hx + dir.x * ST[i] * R, z = hz + dir.z * ST[i] * R; const need = (g.height(x, z) + (rocks.length ? this.bump(x, z, rocks) : 0) - k.sink + R * CT[i] - (hy + dir.y * ST[i] * R * 0)) / uy; hs[i] = need; if (need > best) { best = need; bi = i; } }
      let th = THETA[bi]; if (bi > 0 && bi < 6) { const l = hs[bi - 1], r0 = hs[bi + 1], den = l - 2 * best + r0; if (den < -1e-6) { const o = Math.max(-.5, Math.min(.5, .5 * (l - r0) / den)); th += o * .31; best -= .25 * (l - r0) * o; } }
      const old = k.s, s = Math.max(-this.dn, Math.min(this.up, up.y > .05 ? best : -this.dn)); k.on = up.y > .05 && best > -this.dn; k.vs = (s - old) / DT; k.s = k.on ? s : old + (-this.dn - old) * .03;
      const comp = k.s + sag; if (!k.on || comp < 0) { k.N *= .8; k.slip *= .98; k.on = false; k.fly = (k.fly || 0) + DT; k.w += (I.throttle * vmax / R - k.w) * .004 - k.w * (I.brake ? .05 : .0006); k.rot += k.w * DT; continue; }
      on++;
      // contact normal: wheel angle gives the lengthwise tilt, neighbouring heights give the sideways tilt
      const side = f.copy(rt).multiplyScalar(cs).addScaledVector(fw, -sn); const cx = hx + dir.x * Math.sin(th) * R, cz = hz + dir.z * Math.sin(th) * R;
      const lat = (g.height(cx + side.x * .16, cz + side.z * .16) - g.height(cx - side.x * .16, cz - side.z * .16)) / .32;
      const nn = k.n.set(0, Math.cos(th), 0).addScaledVector(dir, -Math.sin(th)).addScaledVector(side, -lat); nn.y = Math.max(.2, nn.y); nn.normalize();
      const r = k.c.copy(hub).addScaledVector(up, k.s).addScaledVector(nn, -R); const vc = this.velAt(r, h);
      const vn = -vc.dot(nn); let N = this.k * comp + this.cd * (vn > 0 ? 1 : 1.25) * Math.max(-1.5, Math.min(6, vn));
      if (k.fly > .12 && vn > this.hard) this.events.push({ t: 'bottom', v: vn, x: cx, z: cz }); if (k.fly > .12 && vn > .5) this.events.push({ t: 'land', v: vn, x: cx, z: cz }); k.fly = 0;
      if (best > this.up - .03) { const over = best - this.up + .03; N += this.k * 9 * over + 5200 * Math.max(0, vn); if (over > .035 && vn > this.hard && !k.hit) { k.hit = 1; this.events.push({ t: 'bottom', v: vn, x: cx, z: cz }); } } else k.hit = 0;
      N = Math.max(0, Math.min(N, 26000)); k.N = N; if (!N) continue;
      // tangent axes
      const lx = d2.copy(dir).addScaledVector(nn, -dir.dot(nn)).normalize(), ly = e2.crossVectors(lx, nn);
      const vl = vc.dot(lx), vs = vc.dot(ly); k.v = vl; k.side = vs;
      // drive and brake torque
      const want = I.throttle; let T = 0; const wv = k.w * R; let brake = I.brake * 150;
      if (want && Math.sign(want) !== Math.sign(spd) && Math.abs(spd) > 1.2) brake = 110;
      else if (want) { const cap = want < 0 ? 5 : vmax; T = want * tmax * Math.max(0, Math.min(1, (cap - Math.abs(wv)) / (cap * .16))); if (this.tc) { const ex = (wv - vl) * Math.sign(want) - (.55 + .12 * Math.abs(vl)); if (ex > 0) T *= Math.max(.12, 1 - ex * 1.6); } }
      const idle = !want && !I.brake; if (idle) brake = Math.abs(spd) < .5 ? 90 : 5;
      this.power += Math.abs(T * k.w);
      // soil: weaker and draggier when loose, firmer on rock
      const rockN = g.soil(cx, cz, 3), mu = this.tire * this.grip * (1.05 - .38 * soft + .10 * rockN); const ds = wv - vl, slow = idle ? .22 : .9, den = Math.max(slow, Math.abs(vl), Math.abs(wv));
      const kx = ds / den, ky = -vs / Math.max(idle ? .22 : 1.1, Math.abs(vl)); const j = Math.hypot(kx, ky * .85); const grip = mu * N * (1 - Math.exp(-j / (.13 + .10 * soft)));
      let Fx = j > 1e-5 ? grip * kx / j : 0, Fy = j > 1e-5 ? grip * ky * .85 / j : 0; const me = m / 4;
      Fy = Math.sign(Fy) * Math.min(Math.abs(Fy), Math.abs(vs) * me / DT * .30); const mw = 3.2 / (R * R), mr = me * mw / (me + mw); Fx = Math.sign(Fx) * Math.min(Math.abs(Fx), Math.abs(ds) * mr / DT * .8);
      k.w += (T - Fx * R) / 3.2 * DT; const bw = brake / 3.2 * DT; k.w = Math.abs(k.w) <= bw ? 0 : k.w - Math.sign(k.w) * bw; k.rot += k.w * DT;
      k.slip += (Math.min(1.5, j) * Math.min(1, Math.hypot(ds, vs) / .8) * Math.sign(kx || 1) - k.slip) * .08;
      const rr = (.035 + .11 * soft + k.sink * 1.2) * N; const Fr = -Math.sign(vl) * Math.min(rr, Math.abs(vl) * me / DT * .15);
      this.force(F.copy(nn).multiplyScalar(N).addScaledVector(lx, Fx + Fr).addScaledVector(ly, Fy), r);
    }
    this.air = on ? 0 : this.air + DT; this.on = on;
    // hull against the ground
    for (const o of HULL) {
      const r = e.copy(o.p).applyQuaternion(q), y = g.height(pos.x + r.x, pos.z + r.z), pen = y - (pos.y + r.y); if (pen <= 0) { o.in = false; continue; }
      const n = g.normal(pos.x + r.x, pos.z + r.z, .3, d), vc = this.velAt(r, h), vn = -vc.dot(n);
      if (!o.in) { o.in = true; if (vn > 1.3) this.events.push({ t: o.low ? 'scrape' : 'roll', v: vn, x: pos.x + r.x, z: pos.z + r.z }); }
      const N = Math.max(0, Math.min(30000, 26000 * pen + 3000 * vn)); const vt = f.copy(vc).addScaledVector(n, vn), l = vt.length(); F.copy(n).multiplyScalar(N); if (l > 1e-4) F.addScaledVector(vt, -Math.min(.55 * N, l * 160 / DT * .2) / l); this.force(F, r);
    }
    w.addScaledVector(a, -w.dot(a) * (1 - Math.exp(-DT * .35)));                       // gyro bleed in yaw
    v.addScaledVector(this.f, DT / m);
    const iq = Q.copy(q).conjugate(), tl = e.copy(this.tq).applyQuaternion(iq), wl = f.copy(w).applyQuaternion(iq), J = this.I;
    wl.x += (tl.x - (J.z - J.y) * wl.y * wl.z) / J.x * DT; wl.y += (tl.y - (J.x - J.z) * wl.z * wl.x) / J.y * DT; wl.z += (tl.z - (J.y - J.x) * wl.x * wl.y) / J.z * DT;
    wl.multiplyScalar(Math.exp(-DT * (on ? .9 : .12))); const wm = wl.length(); if (wm > 7) wl.multiplyScalar(7 / wm); w.copy(wl).applyQuaternion(q);
    pos.addScaledVector(v, DT); const wq = Q.set(w.x * DT / 2, w.y * DT / 2, w.z * DT / 2, 0).multiply(q); q.set(q.x + wq.x, q.y + wq.y, q.z + wq.z, q.w + wq.w).normalize();
    // boulders and structures: sphere or cylinder against the body box
    for (const k of rocks) if (k.r > .42) this.solid(k.x, k.cy, k.z, k.r * .92, false);
    for (const k of this.solids) { const dx = k[0] - pos.x, dz = k[1] - pos.z, l = k[2] + 3; if (dx * dx + dz * dz < l * l) this.solid(k[0], pos.y, k[1], k[2], true); }
  }
  solid(x, y, z, rad, cyl) {
    const iq = Q.copy(this.q).conjugate(), l = e.set(x - this.pos.x, y - this.pos.y, z - this.pos.z).applyQuaternion(iq);
    const p = f.set(Math.max(-1.10, Math.min(1.10, l.x)), cyl ? l.y : Math.max(-.32, Math.min(1.4, l.y)), Math.max(-1.70, Math.min(1.78, l.z))); const n = d.subVectors(p, l), dist = n.length(); if (dist >= rad) return;
    if (dist < 1e-4) n.set(0, 1, 0); else n.multiplyScalar(1 / dist); n.applyQuaternion(this.q); if (cyl) { n.y = 0; n.normalize(); }
    const r = p.applyQuaternion(this.q), vc = this.velAt(r, h), vn = vc.dot(n); const pen = rad - dist; this.pos.addScaledVector(n, Math.min(pen, .02) * .5);
    if (vn < 0) { const rxn = g2.crossVectors(r, n), L = rxn.applyQuaternion(iq), im = 1 / this.m + L.x * L.x / this.I.x + L.y * L.y / this.I.y + L.z * L.z / this.I.z; const J = -(1 + (vn < -1 ? .18 : 0)) * vn / im;
      this.v.addScaledVector(n, J / this.m); const dl = L.set(L.x * J / this.I.x, L.y * J / this.I.y, L.z * J / this.I.z).applyQuaternion(this.q); this.w.add(dl);
      const vt = vc.addScaledVector(n, -vn), tl = vt.length(); if (tl > .05) this.v.addScaledVector(vt, -Math.min(.35 * J / this.m, tl * .4) / tl);
      if (vn < -1.1) this.events.push({ t: 'hit', v: -vn, x: this.pos.x + r.x, z: this.pos.z + r.z }); }
  }
  matrix(out = new Matrix4()) { return out.compose(M1.copy(this.rp).addScaledVector(M2.set(0, 1, 0).applyQuaternion(this.rq), -COM), this.rq, M3); }
}
const [a, b, c, d, e, f, h, d2, e2, F, g2, M1, M2] = Array.from({ length: 13 }, () => new V3()), M3 = new V3(1, 1, 1), Q = new Quaternion(), tmp = new Float64Array(7);
