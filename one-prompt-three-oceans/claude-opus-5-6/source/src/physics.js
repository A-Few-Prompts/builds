// Rigid bodies with buoyancy integrated over many small volume cells.
import { Vector3, Quaternion, Matrix3, Matrix4 } from 'three';
import { G, RHO } from './wavefield.js';
import { groundHeight } from './terrain-shape.js';
import { hullCells } from './hull.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const v = () => new Vector3(), T1 = v(), T2 = v(), T3 = v(), T4 = v(), T5 = v(), Q = new Quaternion();

export class Body {
  constructor({ mass, inertia, cells, probes, pos, drag, contact, radius, name }) {
    Object.assign(this, { mass, cells, probes, drag, contact, radius, name });
    this.I = new Vector3(...inertia); this.pos = new Vector3(...pos); this.quat = new Quaternion(); this.vel = v(); this.w = v();
    this.F = v(); this.T = v(); this.sub = 0; this.home = this.pos.clone(); this.prev = this.pos.clone(); this.prevQ = this.quat.clone();
    this.probeData = probes.map(p => ({ l: new Vector3(...p), wx: 0, wz: 0, o: {} }));
  }
  force(f, at) { this.F.add(f); this.T.add(T5.copy(at).sub(this.pos).cross(f)); }
  velAt(p, out) { return out.copy(p).sub(this.pos).cross(this.w).negate().add(this.vel); }
}
/** Water height under a body: sampled at a few probes per frame, extrapolated along the local slope for each cell. */
function water(b, x, z, out) {
  let W = 0; out.h = out.sx = out.sz = out.vx = out.vy = out.vz = 0;
  for (const p of b.probeData) {
    const dx = x - p.wx, dz = z - p.wz, w = 1 / (.04 + (dx * dx + dz * dz)) ** 1.5, o = p.o; W += w;
    out.h += w * (o.h + clamp(o.sx, -.7, .7) * dx + clamp(o.sz, -.7, .7) * dz + o.vy * b.lead); out.sx += w * o.sx; out.sz += w * o.sz; out.vx += w * o.vx; out.vy += w * o.vy; out.vz += w * o.vz;
  }
  for (const k in out) out[k] /= W; return out;
}
const O = { h: 0, sx: 0, sz: 0, vx: 0, vy: 0, vz: 0 };

export class World {
  constructor(sea) { this.sea = sea; this.bodies = []; this.colliders = []; this.acc = 0; this.h = 1 / 120; }
  add(b) { this.bodies.push(b); return b; }
  step(dt) {
    for (const b of this.bodies) { b.lead = 0; for (const p of b.probeData) { T1.copy(p.l).applyQuaternion(b.quat).add(b.pos); p.wx = T1.x; p.wz = T1.z; this.sea.sample(T1.x, T1.z, p.o, 3); } }
    this.acc = Math.min(this.acc + dt, .1);
    while (this.acc >= this.h) { for (const b of this.bodies) this.sub(b, this.h); this.collide(); this.acc -= this.h; }
  }
  sub(b, h) {
    b.prev.copy(b.pos); b.prevQ.copy(b.quat);
    b.F.set(0, -b.mass * G, 0); b.T.set(0, 0, 0); b.lead += h;
    Q.copy(b.quat).conjugate(); let vol = 0, sub = 0, wu = 0, wv = 0, ww = 0;
    for (const c of b.cells) {
      T1.set(c.x, c.y, c.z).applyQuaternion(b.quat).add(b.pos); water(b, T1.x, T1.z, O);
      const f = clamp((O.h - T1.y) / c.h + .5, 0, 1); c.f = f; vol += c.vol; if (f <= 0) { c.N = 0; continue; }
      const V = c.vol * f, B = RHO * G * V; sub += V; c.N = B;
      // Archimedes along the surface normal: the slope terms are what make things slide down wave faces.
      T2.set(-clamp(O.sx, -.6, .6) * B, B, -clamp(O.sz, -.6, .6) * B);
      // Drag relative to the moving water, in the body's own axes (a hull slips forward, not sideways).
      b.velAt(T1, T3); T3.x = O.vx - T3.x; T3.y = O.vy - T3.y; T3.z = O.vz - T3.z; T3.applyQuaternion(Q);
      const D = b.drag, m = RHO * V;
      T3.set(T3.x * (D.l[0] + D.q[0] * Math.abs(T3.x)), T3.y * (D.l[1] + D.q[1] * Math.abs(T3.y)), T3.z * (D.l[2] + D.q[2] * Math.abs(T3.z))).multiplyScalar(m).applyQuaternion(b.quat);
      b.force(T2.add(T3), T1); wu += O.vx * V; wv += O.vy * V; ww += O.vz * V;
    }
    b.sub = sub / vol; b.disp = sub;
    if (b.extra) b.extra(b, h);
    // Seabed and beach contact.
    for (const c of b.contact) {
      T1.set(c[0], c[1], c[2]).applyQuaternion(b.quat).add(b.pos); const g = groundHeight(T1.x, T1.z, this.sea.depth), pen = g + c[3] - T1.y;
      if (pen > 0) {
        b.velAt(T1, T2); const n = b.mass * (60 * Math.min(pen, .5) - 7 * Math.min(T2.y, 0)) / b.contact.length * 2.2, vt = Math.hypot(T2.x, T2.z) + 1e-4, fr = Math.min(.55 * n, vt * b.mass * 20 / b.contact.length);
        b.force(T3.set(-T2.x / vt * fr, n, -T2.z / vt * fr), T1); b.aground = .3;
      }
    }
    b.aground = Math.max(0, (b.aground || 0) - h);
    b.vel.addScaledVector(b.F, h / b.mass);
    T1.copy(b.T).applyQuaternion(Q); T2.copy(b.w).applyQuaternion(Q);                       // Euler's equations in body axes
    T3.set(T2.x * b.I.x, T2.y * b.I.y, T2.z * b.I.z); T1.sub(T4.copy(T2).cross(T3));
    T2.set(T2.x + T1.x / b.I.x * h, T2.y + T1.y / b.I.y * h, T2.z + T1.z / b.I.z * h);
    const damp = Math.exp(-h * (.05 + b.drag.w * Math.min(1, b.sub * 2.5))); T2.multiplyScalar(damp).clampLength(0, 9); b.w.copy(T2).applyQuaternion(b.quat);
    b.vel.clampLength(0, 30); b.pos.addScaledVector(b.vel, h);
    const w = b.w, q = b.quat; Q.set(w.x * h / 2, w.y * h / 2, w.z * h / 2, 0).multiply(q); q.set(q.x + Q.x, q.y + Q.y, q.z + Q.z, q.w + Q.w).normalize();
  }
  spheres(b) { b.sp ||= b.spheres || [[0, 0, 0, b.radius]]; return b.sp; }
  collide() {
    const B = this.bodies;
    for (let i = 0; i < B.length; i++) {
      const a = B[i];
      for (let j = i + 1; j < B.length; j++) {
        const c = B[j], R = a.radius + c.radius; if (a.pos.distanceToSquared(c.pos) > (R + 1) ** 2) continue;
        for (const s of this.spheres(a)) for (const t of this.spheres(c)) {
          T1.set(s[0], s[1], s[2]).applyQuaternion(a.quat).add(a.pos); T2.set(t[0], t[1], t[2]).applyQuaternion(c.quat).add(c.pos);
          T3.copy(T2).sub(T1); const d = T3.length(), pen = s[3] + t[3] - d; if (pen <= 0 || d < 1e-5) continue; T3.multiplyScalar(1 / d);
          const p = T1.addScaledVector(T3, s[3]), im = 1 / a.mass + 1 / c.mass; a.velAt(p, T2); const rv = T2.dot(T3) - c.velAt(p, T4).dot(T3);
          a.pos.addScaledVector(T3, -pen * .4 / a.mass / im); c.pos.addScaledVector(T3, pen * .4 / c.mass / im);
          if (rv > 0) { const J = 1.25 * rv / im; this.impulse(a, T2.copy(T3).multiplyScalar(-J), p); this.impulse(c, T2.copy(T3).multiplyScalar(J), p); this.onHit?.(a, c, rv, p); }
        }
      }
      for (const s of this.spheres(a)) for (const k of this.colliders) {                      // rocks (spheres) and jetty (capsule)
        T1.set(s[0], s[1], s[2]).applyQuaternion(a.quat).add(a.pos); let cx = k.x, cz = k.z, cy = k.y;
        if (k.x2 !== undefined) { const ux = k.x2 - k.x, uz = k.z2 - k.z, t = clamp(((T1.x - k.x) * ux + (T1.z - k.z) * uz) / (ux * ux + uz * uz), 0, 1); cx += ux * t; cz += uz * t; cy = T1.y; }
        T3.set(T1.x - cx, T1.y - cy, T1.z - cz); const d = T3.length(), pen = k.r + s[3] - d; if (pen <= 0 || d < 1e-5) continue; T3.multiplyScalar(1 / d);
        const p = T1.addScaledVector(T3, -s[3]); a.pos.addScaledVector(T3, pen * .5); const rv = a.velAt(p, T2).dot(T3); if (rv < 0) { this.impulse(a, T2.copy(T3).multiplyScalar(-1.2 * rv * a.mass * .6), p); this.onHit?.(a, null, -rv, p); }
      }
    }
  }
  impulse(b, J, p) {
    b.vel.addScaledVector(J, 1 / b.mass); T5.copy(p).sub(b.pos).cross(J).applyQuaternion(Q.copy(b.quat).conjugate());
    T5.set(T5.x / b.I.x, T5.y / b.I.y, T5.z / b.I.z).multiplyScalar(.5).applyQuaternion(b.quat); b.w.add(T5);
  }
}

// ---------------------------------------------------------------- boat
export const PROP = [0, -.52, -3.55], KNOT = 1.94384;
export function makeBoat(sea, pos = [0, .1, 0]) {
  const raw = hullCells(); let m = 0, cz = 0;                       // loaded so that it floats on its painted waterline
  for (const c of raw) { const V = c.vol * clamp((0 - c.y) / c.h + .5, 0, 1); m += V; cz += V * c.z; } cz /= m;
  const cg = { y: -.02, z: cz }, cells = raw.map(c => ({ ...c, y: c.y - cg.y, z: c.z - cg.z })), mass = m * RHO;
  const b = new Body({
    name: 'boat', mass, inertia: [mass * 1.9 ** 2, mass * 2 ** 2, mass * 1.02 ** 2], cells, pos, radius: 3.9,
    probes: [-3.3, -1.1, 1.1, 3.1].flatMap(z => (z > 3 ? [0] : [-1.1, 0, 1.1]).map(x => [x, 0, z - cz])),
    drag: { l: [1.5, 2.6, .05], q: [.75, .5, .028], w: 1.3 },
    contact: [[0, -.67 - cg.y, 1 - cz, 0], [0, -.67 - cg.y, -3 - cz, 0], [.9, -.3 - cg.y, 0, 0], [-.9, -.3 - cg.y, 0, 0], [0, .2, 3.6 - cz, 0], [0, 1.9, .7 - cz, 0], [1.3, .5, -3.4 - cz, 0], [-1.3, .5, -3.4 - cz, 0]],
  });
  b.cg = cg; b.spheres = [[0, 0, -2.6 - cz, 1.15], [0, 0, -.6 - cz, 1.3], [0, 0, 1.4 - cz, 1.1], [0, .15, 2.9 - cz, .6]];
  Object.assign(b, { throttle: 0, rudder: 0, input: { throttle: 0, steer: 0 }, thrust: 0, wind: v(), fwd: v(), speed: 0, propWet: 1 });
  const P = v(), D = v(), S = v(), Fv = v();
  b.extra = (b, h) => {
    b.throttle += clamp(b.input.throttle - b.throttle, -h * .9, h * .9); b.rudder += clamp(b.input.steer - b.rudder, -h * 2.2, h * 2.2);
    D.set(0, 0, 1).applyQuaternion(b.quat); S.set(1, 0, 0).applyQuaternion(b.quat); b.fwd.copy(D); b.speed = b.vel.dot(D);
    P.set(PROP[0], PROP[1] - cg.y, PROP[2] - cg.z).applyQuaternion(b.quat).add(b.pos); water(b, P.x, P.z, O);
    const wet = b.propWet = clamp((O.h - P.y) / .35, 0, 1);         // the screw races when a crest lifts it clear
    const t = b.throttle; b.thrust = (t >= 0 ? 14800 * t : 3000 * t) * wet * (1 - clamp(b.speed / 17, 0, .7) * (t > 0));
    b.force(Fv.copy(D).multiplyScalar(b.thrust), P);
    const flow = b.speed * Math.abs(b.speed) + 7 * Math.max(0, t) - 1.5 * Math.max(0, -t), side = 150 * b.rudder * flow * wet;
    b.force(Fv.copy(S).multiplyScalar(-side), P);                    // rudder pushes the stern opposite to the turn
    const lean = clamp(b.speed / 9, 0, 1); b.T.addScaledVector(D, -b.rudder * lean * mass * .9);   // V-hull banks into the turn
    const lift = clamp(b.sub * 3, 0, 1) * 95 * b.speed * Math.abs(b.speed) * (b.speed > 0);         // planing lift
    P.set(0, -.3, .35).applyQuaternion(b.quat).add(b.pos); b.force(Fv.set(0, lift, 0), P);
    const ax = b.wind.x - b.vel.x, az = b.wind.z - b.vel.z, a = Math.hypot(ax, az), A = .5 * 1.225 * 7 * a; // windage on 7 m2
    P.set(0, .7, .1).applyQuaternion(b.quat).add(b.pos); b.force(Fv.set(ax * A, 0, az * A), P);
  };
  return b;
}

// ---------------------------------------------------------------- floating objects
const box = (m, x, y, z) => [m * (y * y + z * z) / 12, m * (x * x + z * z) / 12, m * (x * x + y * y) / 12];
const free = { l: [1.6, 2.2, 1.6], q: [.9, .9, .9], w: .7 };
export function makeFloater(type, pos, sea) {
  const B = (o) => new Body({ name: type, pos, drag: free, probes: [[0, 0, 0]], ...o });
  if (type === 'Crate') { const m = 270, cells = [], q = .225; for (const x of [-q, q]) for (const y of [-q, q]) for (const z of [-q, q]) cells.push({ x, y, z, vol: .729 / 8, h: .45 }); return B({ mass: m, inertia: box(m, .9, .9, .9), cells, radius: .55, contact: cells.map(c => [c.x * 1.9, c.y * 1.9, c.z * 1.9, 0]) }); }
  if (type === 'Barrel') { const m = 95, cells = []; for (const y of [-.34, -.11, .11, .34]) for (const [x, z] of [[.14, .14], [-.14, .14], [.14, -.14], [-.14, -.14]]) cells.push({ x, y, z, vol: .254 / 16, h: .27 }); return B({ mass: m, inertia: [m * .09, m * .045, m * .09], cells, radius: .42, contact: [[0, -.45, 0, .25], [0, .45, 0, .25]] }); }
  if (type === 'Ring') { const m = 9, cells = []; for (let i = 0; i < 8; i++) cells.push({ x: .34 * Math.cos(i * .785), y: 0, z: .34 * Math.sin(i * .785), vol: .067 / 8, h: .17 }); return B({ mass: m, inertia: [m * .07, m * .12, m * .07], cells, radius: .4, contact: cells.map(c => [c.x, 0, c.z, .1]) }); }
  if (type === 'Log') { const m = 215, cells = []; for (let i = 0; i < 7; i++) for (const x of [-.08, .08]) cells.push({ x, y: 0, z: -1.12 + i * .373, vol: .3 / 14, h: .3 }); const b = B({ mass: m, inertia: [m * .57, m * .57, m * .03], cells, radius: 1.35, probes: [[0, 0, -.9], [0, 0, .9]], contact: [[0, 0, -1.2, .18], [0, 0, 1.2, .16]] }); b.spheres = [-1, -.35, .35, 1].map(z => [0, 0, z, .22]); return b; }
  if (type === 'Ball') { const m = 1.6, cells = []; for (const [x, y, z] of [[.16, 0, 0], [-.16, 0, 0], [0, .16, 0], [0, -.16, 0], [0, 0, .16], [0, 0, -.16]]) cells.push({ x, y, z, vol: .137 / 6, h: .3 }); const b = B({ mass: m, inertia: [.07, .07, .07], cells, radius: .32, contact: [[0, 0, 0, .32]] }); b.windArea = .3; return b; }
  // Moored navigation buoy: wide float, ballast weight below, chain to the seabed.
  const cells = []; let V = 0; for (const [y, r] of [[-.55, .5], [-.3, .8], [-.05, .95], [.2, 1]]) for (let i = 0; i < 6; i++) { const vol = Math.PI * r * r * .25 / 6; V += vol; cells.push({ x: r * .66 * Math.cos(i * 1.0472), y, z: r * .66 * Math.sin(i * 1.0472), vol, h: .25 }); }
  const m = 1130, b = B({ mass: m, inertia: [m * .9, m * .5, m * .9], cells: cells.map(c => ({ ...c, y: c.y + .55 })), probes: [[0, 0, 0], [.7, 0, 0], [-.7, 0, 0], [0, 0, .7], [0, 0, -.7]], radius: 1.05, contact: [[0, -1.2, 0, 0]] });
  b.cg = { y: -.55, z: 0 }; b.spheres = [[0, .5, 0, 1.0]]; b.moor = pos.slice(); const P = v(), F = v();
  b.extra = b => { const gy = groundHeight(b.moor[0], b.moor[2], sea.depth); P.set(0, -1.1, 0).applyQuaternion(b.quat).add(b.pos); F.set(b.moor[0] - P.x, gy - P.y, b.moor[2] - P.z); const L = F.length(), rest = Math.max(1, -gy) * 1.12 + 1.2; if (L > rest) b.force(F.multiplyScalar(Math.min(2600 * (L - rest), 9000) / L), P); };
  return b;
}
export function bodyMatrix(b, m = new Matrix4()) { T1.set(0, -(b.cg?.y || 0), -(b.cg?.z || 0)).applyQuaternion(b.quat).add(b.pos); return m.compose(T1, b.quat, T2.set(1, 1, 1)); }
