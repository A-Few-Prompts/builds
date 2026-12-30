// Course terrain: floor slabs with cut-outs, static convex obstacles, kinematic movers and a deformable soil bed.
// probe(x,y) is the controller's terrain sensor: top height, normal, surface id and surface velocity.
import { clamp, qmul, qrot, qirot, qaxis, qyaw, D2R, rng } from './math.js';

export const OBST = {
  stairs: { label: 'Stairs', p: { len: 2.4, width: 3, steps: 4, rise: 0.1 }, u: { len: 'm', width: 'm', steps: '', rise: 'm' }, lim: { len: [0.8, 6], width: [0.6, 8], steps: [1, 10], rise: [0.03, 0.3] } },
  ramp: { label: 'Ramp', p: { len: 3.4, width: 3, height: 0.35 }, lim: { len: [1, 8], width: [0.6, 8], height: [0.05, 1.2] } },
  rocks: { label: 'Rock field', p: { len: 2, width: 3, count: 26, size: 0.09, seed: 7 }, lim: { len: [0.5, 8], width: [0.5, 8], count: [1, 60], size: [0.03, 0.3], seed: [1, 999] } },
  soil: { label: 'Soft soil', p: { len: 2.4, width: 3, soft: 0.05, bumps: 0.04, seed: 3 }, lim: { len: [1, 8], width: [1, 8], soft: [0, 0.12], bumps: [0, 0.15], seed: [1, 999] } },
  platform: { label: 'Moving platform', p: { len: 1.6, width: 2.4, height: 0.08, travel: 0.4, period: 6, axis: 90 }, lim: { len: [0.5, 5], width: [0.5, 5], height: [0.03, 0.5], travel: [0, 2], period: [2, 20], axis: [0, 90] } },
  beam: { label: 'Narrow beam', p: { len: 2.2, width: 0.9, pit: 4 }, lim: { len: [0.6, 6], width: [0.15, 2], pit: [1, 8] } },
  rotor: { label: 'Rotating bar', p: { len: 2.4, height: 0.1, thick: 0.05, rpm: 4 }, lim: { len: [0.6, 5], height: [0.05, 1], thick: [0.02, 0.2], rpm: [-20, 20] } },
  gap: { label: 'Gap', p: { len: 0.3, width: 6 }, lim: { len: [0.05, 2], width: [0.5, 12] } },
  tiles: { label: 'Lift tiles', p: { len: 2.4, width: 2.4, nx: 4, ny: 4, amp: 0.07, period: 5, seed: 5 }, lim: { len: [0.8, 6], width: [0.8, 6], nx: [1, 6], ny: [1, 6], amp: [0, 0.3], period: [2, 20], seed: [1, 999] } },
  block: { label: 'Block', p: { len: 0.8, width: 0.8, height: 0.12 }, lim: { len: [0.1, 6], width: [0.1, 6], height: [0.02, 1.5] } },
};
export const defaultCourse = () => ({ obstacles: [], arena: { x0: -12, x1: 40, y0: -14, y1: 14 } });
const PIT = 1.4;
const f = (x) => +x.toFixed(5), v = (a) => a.map(f).join(' ');

export class Terrain {
  constructor(course) { this.set(course || defaultCourse()); }
  set(course, keep) {
    this.course = course; const boxes = [], cuts = [], movers = [], hulls = []; this.soils = []; this.time = keep ? this.time : 0;
    const A = course.arena || defaultCourse().arena; this.arena = A;
    course.obstacles.forEach((o, oi) => {
      const p = { ...OBST[o.type].p, ...o.p }, yaw = (o.yaw || 0) * D2R, c = Math.cos(yaw), s = Math.sin(yaw), Q = qyaw(yaw);
      const W = (x, y, z) => [o.x + c * x - s * y, o.y + s * x + c * y, z];
      const bx = (x, y, z, hx, hy, hz, tilt = 0, tag) => boxes.push({ pos: W(x, y, z), quat: tilt ? qmul(Q, qaxis([0, 1, 0], tilt)) : Q, h: [hx, hy, hz], o: oi, tag });
      const q90 = Math.abs(Math.sin(yaw)) > 0.7, rect = (l, w) => (q90 ? { x0: o.x - w / 2, x1: o.x + w / 2, y0: o.y - l / 2, y1: o.y + l / 2 } : { x0: o.x - l / 2, x1: o.x + l / 2, y0: o.y - w / 2, y1: o.y + w / 2 });
      if (o.type === 'stairs') {
        const n = Math.max(1, Math.round(p.steps)), tr = p.len / (2 * n); // up then down; top step is a double tread
        for (let i = 0; i < n; i++) { const hl = p.len / 2 - i * tr; bx(0, 0, p.rise * (i + 0.5), hl, p.width / 2, p.rise / 2, 0, 'step'); }
      } else if (o.type === 'ramp') {
        const top = p.len * 0.24, run = (p.len - top) / 2, a = Math.atan2(p.height, run), sl = Math.hypot(run, p.height), th = 0.06;
        for (const q of [-1, 1]) { const cx = q * (top / 2 + run / 2), nx = q * Math.sin(a), nz = Math.cos(a); bx(cx - nx * th, 0, p.height / 2 - nz * th, sl / 2 + 0.01, p.width / 2, th, q * a, 'ramp'); }
        bx(0, 0, p.height / 2, top / 2 + 0.01, p.width / 2, p.height / 2, 0, 'ramp');
      } else if (o.type === 'block') bx(0, 0, p.height / 2, p.len / 2, p.width / 2, p.height / 2, 0, 'block');
      else if (o.type === 'rocks') {
        const r = rng(p.seed * 7919 + 13);
        for (let i = 0; i < p.count; i++) {
          const sz = p.size * r.range(0.6, 1.15), pos = W(r.range(-0.5, 0.5) * p.len, r.range(-0.5, 0.5) * p.width, -sz * 0.25), q = qmul(qyaw(r() * 6.28), qmul(qaxis([1, 0, 0], r.range(-0.3, 0.3)), qaxis([0, 1, 0], r.range(-0.3, 0.3))));
          boxes.push({ pos, quat: q, h: [sz * r.range(1, 1.9), sz * r.range(1, 1.6), sz], o: oi, tag: 'rock' });
        }
      } else if (o.type === 'gap') cuts.push(rect(p.len, p.width));
      else if (o.type === 'beam') { cuts.push(rect(p.len, p.pit)); bx(0, 0, -0.1, p.len / 2 + 0.02, p.width / 2, 0.1, 0, 'beam'); }
      else if (o.type === 'soil') {
        const R = rect(p.len, p.width); cuts.push(R); const cell = 0.08, nx = clamp(Math.round((R.x1 - R.x0) / cell) + 1, 6, 110), ny = clamp(Math.round((R.y1 - R.y0) / cell) + 1, 6, 110);
        const h = new Float32Array(nx * ny), r = rng(p.seed * 31 + 5), w = [...Array(7)].map(() => [r.range(1, 5), r.range(1, 5), r() * 6.28, r.range(0.4, 1)]);
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const u = i / (nx - 1), t = j / (ny - 1), e = clamp(Math.min(u, 1 - u, t, 1 - t) * 7, 0, 1); let z = 0; for (const k of w) z += k[3] * Math.sin(k[0] * u * 6.28 + k[1] * t * 6.28 + k[2]); h[j * nx + i] = 0.35 + e * p.bumps * z * 0.35; }
        const old = keep && this._soilOld?.get(o.id); if (old && old.h.length === h.length && old.key === JSON.stringify(p)) h.set(old.h);
        this.soils.push({ o: oi, id: o.id, R, nx, ny, h, soft: p.soft, key: JSON.stringify(p), base: 0.35, max: 0.7, rev: 0 });
      } else if (o.type === 'platform') { const ax = p.axis * D2R + yaw; movers.push({ o: oi, kind: 'slide', axis: [Math.cos(ax), Math.sin(ax), 0], pos: W(0, 0, p.height / 2 + 0.004), quat: Q, h: [p.len / 2, p.width / 2, p.height / 2], fn: (t) => { const w = 6.283185 / p.period; return [p.travel * Math.sin(w * t), p.travel * w * Math.cos(w * t)]; }, tag: 'platform' }); }
      else if (o.type === 'rotor') movers.push({ o: oi, kind: 'hinge', axis: [0, 0, 1], pos: W(0, 0, p.height), quat: Q, h: [p.len / 2, p.thick / 2, p.thick / 2], fn: (t) => { const w = p.rpm * 0.10472; return [w * t, w]; }, tag: 'rotor' });
      else if (o.type === 'tiles') {
        const r = rng(p.seed * 101 + 3), nx = Math.round(p.nx), ny = Math.round(p.ny), a = p.len / nx, b = p.width / ny; cuts.push(rect(p.len, p.width));
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const ph = r() * 6.28, am = p.amp * r.range(0.5, 1), w = 6.283185 / p.period; movers.push({ o: oi, kind: 'slide', axis: [0, 0, 1], pos: W(-p.len / 2 + (i + 0.5) * a, -p.width / 2 + (j + 0.5) * b, -0.2), quat: Q, h: [a / 2 - 0.004, b / 2 - 0.004, 0.2], fn: (t) => { const e = Math.min(1, t / 2); return [e * am * Math.sin(w * t + ph), e * am * w * Math.cos(w * t + ph)]; }, tag: 'tile' }); }
      }
    });
    // floor = arena minus rectangular cut-outs
    let slabs = [{ ...A }];
    for (const c of cuts) { const n = []; for (const s of slabs) { const x0 = Math.max(s.x0, c.x0), x1 = Math.min(s.x1, c.x1), y0 = Math.max(s.y0, c.y0), y1 = Math.min(s.y1, c.y1); if (x0 >= x1 - 1e-6 || y0 >= y1 - 1e-6) { n.push(s); continue; }
      if (s.x0 < x0) n.push({ x0: s.x0, x1: x0, y0: s.y0, y1: s.y1 }); if (x1 < s.x1) n.push({ x0: x1, x1: s.x1, y0: s.y0, y1: s.y1 }); if (s.y0 < y0) n.push({ x0, x1, y0: s.y0, y1: y0 }); if (y1 < s.y1) n.push({ x0, x1, y0: y1, y1: s.y1 }); } slabs = n; }
    this.slabs = slabs; this.boxes = boxes; this.cuts = cuts;
    if (keep && this.movers) for (const m of movers) { const old = this.movers.find((k) => k.o === m.o && k.tag === m.tag && Math.abs(k.pos[0] - m.pos[0]) + Math.abs(k.pos[1] - m.pos[1]) < 1e-6); if (old) { m.q = old.q; m.qd = old.qd; } }
    this.movers = movers; for (const m of movers) if (m.q === undefined) { [m.q, m.qd] = m.fn(this.time); }
    for (const b of [...boxes, ...movers]) { b.r = Math.hypot(...b.h) + (b.kind === 'slide' ? 2.2 : 0); }
    this._soilOld = new Map(this.soils.map((s) => [s.id, s]));
  }
  mjcf(o = {}) {
    const fr = `friction="${f(o.mu ?? 0.9)} 0.005 0.0001"`, C = 'contype="2" conaffinity="5"', w = []; let asset = '';
    for (const s of this.slabs) w.push(`<geom type="box" size="${v([(s.x1 - s.x0) / 2, (s.y1 - s.y0) / 2, PIT / 2])}" pos="${v([(s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, -PIT / 2])}" ${C} ${fr}/>`);
    const A = this.arena; w.push(`<geom type="box" size="${v([(A.x1 - A.x0) / 2 + 20, (A.y1 - A.y0) / 2 + 20, 0.5])}" pos="${v([(A.x0 + A.x1) / 2, (A.y0 + A.y1) / 2, -PIT - 0.5])}" ${C} ${fr}/>`);
    for (const b of this.boxes) w.push(`<geom type="box" size="${v(b.h)}" pos="${v(b.pos)}" quat="${v(b.quat)}" ${C} ${fr}/>`);
    this.soils.forEach((s, i) => { asset += `<hfield name="s${i}" nrow="${s.ny}" ncol="${s.nx}" size="${v([(s.R.x1 - s.R.x0) / 2, (s.R.y1 - s.R.y0) / 2, s.max, 0.3])}"/>`; w.push(`<geom name="soil${i}" type="hfield" hfield="s${i}" pos="${v([(s.R.x0 + s.R.x1) / 2, (s.R.y0 + s.R.y1) / 2, -s.base])}" ${C} ${fr}/>`); });
    const b = this.movers.map((m, i) => `<body name="m${i}" pos="${v(m.pos)}" quat="${v(m.quat)}"><joint name="mj${i}" type="${m.kind}" axis="${v(qirot(m.quat, m.axis))}"/><geom type="box" size="${v(m.h)}" mass="200000" ${C} ${fr}/></body>`).join('');
    return { asset, world: w.join(''), bodies: b };
  }
  step(dt) { this.time += dt; for (const m of this.movers) { if (m.hold !== undefined) { const r = clamp((m.hold - m.q) / dt, -0.4, 0.4); m.qd = r; m.q += r * dt; } else { const [q, qd] = m.fn(this.time); m.q = q; m.qd = qd; } } }
  poseOf(m) { if (m.kind === 'slide') return { pos: [m.pos[0] + m.axis[0] * m.q, m.pos[1] + m.axis[1] * m.q, m.pos[2] + m.axis[2] * m.q], quat: m.quat }; return { pos: m.pos, quat: qmul(qyaw(m.q), m.quat) }; }
  // top surface under (x,y), ignoring anything above zmax
  probe(x, y, zmax = 1e9) {
    let z = -PIT, n = [0, 0, 1], id = -1, vel = [0, 0, 0]; const R = { };
    for (const s of this.slabs) if (x >= s.x0 && x <= s.x1 && y >= s.y0 && y <= s.y1) { z = 0; id = 0; break; }
    for (let i = 0; i < this.soils.length; i++) { const s = this.soils[i]; if (x > s.R.x0 && x < s.R.x1 && y > s.R.y0 && y < s.R.y1) { const u = (x - s.R.x0) / (s.R.x1 - s.R.x0) * (s.nx - 1), w = (y - s.R.y0) / (s.R.y1 - s.R.y0) * (s.ny - 1), a = Math.min(u | 0, s.nx - 2), b = Math.min(w | 0, s.ny - 2), fu = u - a, fw = w - b, k = b * s.nx + a, h = (s.h[k] * (1 - fu) + s.h[k + 1] * fu) * (1 - fw) + (s.h[k + s.nx] * (1 - fu) + s.h[k + s.nx + 1] * fu) * fw - s.base; z = h; id = 1000 + i; const sx = (s.R.x1 - s.R.x0) / (s.nx - 1); const g0 = (s.h[k + 1] - s.h[k]) / sx, g1 = (s.h[k + s.nx] - s.h[k]) / sx, l = Math.hypot(g0, g1, 1); n = [-g0 / l, -g1 / l, 1 / l]; } }
    const test = (b, pos, quat, ident, mv) => {
      const dx = x - pos[0], dy = y - pos[1]; if (dx * dx + dy * dy > b.r * b.r) return;
      const o = qirot(quat, [dx, dy, 50 - pos[2]]), d = qirot(quat, [0, 0, -1]); let t0 = -1e9, t1 = 1e9, ax = -1, sg = 1;
      for (let k = 0; k < 3; k++) { if (Math.abs(d[k]) < 1e-9) { if (Math.abs(o[k]) > b.h[k]) return; continue; } let a = (-b.h[k] - o[k]) / d[k], c = (b.h[k] - o[k]) / d[k], s = -1; if (a > c) { const t = a; a = c; c = t; s = 1; } if (a > t0) { t0 = a; ax = k; sg = s; } if (c < t1) t1 = c; }
      if (t0 > t1 || ax < 0) return; const top = 50 - t0; if (top > zmax || top <= z) return;
      z = top; const nn = [0, 0, 0]; nn[ax] = sg; n = qrot(quat, nn); id = ident; vel = mv ? (b.kind === 'slide' ? [b.axis[0] * b.qd, b.axis[1] * b.qd, b.axis[2] * b.qd] : [-b.qd * dy, b.qd * dx, 0]) : [0, 0, 0];
    };
    for (let i = 0; i < this.boxes.length; i++) test(this.boxes[i], this.boxes[i].pos, this.boxes[i].quat, 10 + i, false);
    for (let i = 0; i < this.movers.length; i++) { const m = this.movers[i], P = this.poseOf(m); test(m, P.pos, P.quat, 2000 + i, true); }
    R.z = z; R.n = n; R.id = id; R.v = vel; return R;
  }
  // press soil under a loaded foot; displaced soil forms a small berm
  press(x, y, r, load, dt) {
    for (const s of this.soils) {
      if (x < s.R.x0 || x > s.R.x1 || y < s.R.y0 || y > s.R.y1 || s.soft <= 0) continue;
      const dx = (s.R.x1 - s.R.x0) / (s.nx - 1), dy = (s.R.y1 - s.R.y0) / (s.ny - 1), cu = (x - s.R.x0) / dx, cw = (y - s.R.y0) / dy, k = Math.ceil((r * 2.2) / dx), sink = s.soft * clamp(load / 600, 0, 1.5);
      for (let j = Math.max(1, Math.round(cw) - k); j <= Math.min(s.ny - 2, Math.round(cw) + k); j++) for (let i = Math.max(1, Math.round(cu) - k); i <= Math.min(s.nx - 2, Math.round(cu) + k); i++) {
        const d = Math.hypot((i - cu) * dx, (j - cw) * dy) / r, q = j * s.nx + i; s.h0 ??= s.h.slice();
        if (d < 1.25) { const tgt = s.h0[q] - sink; if (s.h[q] > tgt) s.h[q] = Math.max(tgt, s.h[q] - 0.35 * dt * (load / 500)); } else if (d < 2) { const tgt = s.h0[q] + sink * 0.25; if (s.h[q] < tgt && s.h[q] >= s.h0[q] - 1e-4) s.h[q] = Math.min(tgt, s.h[q] + 0.05 * dt); }
      } s.rev++;
    }
  }
  sculpt(x, y, r, amt) { for (const s of this.soils) { const dx = (s.R.x1 - s.R.x0) / (s.nx - 1), dy = (s.R.y1 - s.R.y0) / (s.ny - 1); let hit = false; for (let j = 1; j < s.ny - 1; j++) for (let i = 1; i < s.nx - 1; i++) { const d = Math.hypot(s.R.x0 + i * dx - x, s.R.y0 + j * dy - y) / r; if (d < 1) { const q = j * s.nx + i; s.h[q] = clamp(s.h[q] + amt * (1 - d * d), 0.12, 0.65); if (s.h0) s.h0[q] = s.h[q]; hit = true; } } if (hit) s.rev++; } }
}
