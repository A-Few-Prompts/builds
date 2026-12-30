// Part library. Every part declares dimensions, mass, mounting frames (sockets) and a mechanical function.
// Frames: chassis/bodies are x-forward, y-left, z-up. Limb parts extend along local +Z, with +X as the forward reference.
import { qeulerDeg, qcols, qrot, D2R, add } from './math.js';

const box = (h, pos, mass, quat) => ({ t: 'box', size: h, pos, quat: quat || [1, 0, 0, 0], mass });
const cap = (r, a, b, mass) => ({ t: 'cap', r, a, b, mass, pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] });
const sph = (r, pos, mass, nc) => ({ t: 'sph', r, pos, mass, nc });
const S = (name, pos, quat, accept, side = 1, link = 0, up = 'z') => ({ name, pos, quat, accept, side, link, up });
const ID = [1, 0, 0, 0];
const sideFrame = (s) => qcols([1, 0, 0], [0, 0, -s], [0, s, 0]);
const downFrame = qcols([1, 0, 0], [0, -1, 0], [0, 0, -1]);
const LIMB = ['limb', 'foot', 'tool', 'load'], TOP = ['load', 'head', 'limb', 'tail'], ENDX = ['body', 'head', 'tail', 'load'];
const mv = (v, m) => [v[0], v[1] * m, v[2]];
// mirrored hinge axis (a reflection maps a rotation axis to its negated mirror image)
const AX = { X: (m) => [m, 0, 0], Y: () => [0, 1, 0], Z: (m) => [0, 0, m] };
const joints = (p, m) => (p.axes || []).map((a, i) => ({
  axis: AX[a](m), name: a, lo: (p.lim?.[i]?.[0] ?? -60) * D2R, hi: (p.lim?.[i]?.[1] ?? 60) * D2R,
  tau: p.torque, spd: p.speed, stiff: p.stiff ?? 1, dis: !!p.off?.[i], lock: !!p.lock?.[i],
}));

// serial chain of p.count links that each extend `L/count` along direction d
function chain(p, m, mk, d = [0, 0, 1]) {
  const n = Math.max(1, p.count | 0), l = p.L / n, links = [];
  for (let i = 0; i < n; i++) links.push({
    parent: i - 1, pos: i ? d.map((x) => x * l) : [0, 0, 0], quat: i ? qeulerDeg((p.bend || [0, 0, 0]).map((x) => x), m) : ID,
    joints: joints(p, m), geoms: mk(i, l, n), len: l,
  });
  return { links, tip: d.map((x) => x * l), last: n - 1 };
}
const bodyGen = (side, w, h) => (p, m, c) => {
  const d = c.dir, n = Math.max(1, p.count | 0);
  const r = chain(p, m, (i, l) => [box([l * 0.44, p.W / 2, p.H / 2], [d * l * 0.52, 0, 0], p.mass / n)], [d, 0, 0]);
  r.links.forEach((k) => (k.body = true));
  const s = [S(d < 0 ? 'Rear' : 'Front', r.tip, ID, ENDX, 1, r.last)];
  r.links.forEach((k, i) => {
    const t = n > 1 ? ' ' + (i + 1) : '';
    s.push(S('Top' + t, [d * k.len * 0.52, 0, p.H / 2], ID, TOP, 1, i));
    if (side) for (const q of [1, -1]) s.push(S((q > 0 ? 'Left' : 'Right') + t, [d * k.len * 0.52, q * p.W / 2, 0], sideFrame(q), LIMB, q, i, 'y'));
  });
  return { links: r.links, sockets: s };
};
const limbGen = (kind) => (p, m) => {
  const n = Math.max(1, p.count | 0), R = p.R;
  const r = chain(p, m, (i, l) => [cap(R, [0, 0, Math.min(R, l * 0.3)], [0, 0, Math.max(l - R * 0.6, l * 0.5)], p.mass / n)]);
  const s = [S('End', r.tip, ID, ['limb', 'foot', 'tool', 'load', 'head'], m, r.last)];
  if (kind === 'leg') { s.push(S('Ram', [0, 0, 0], ID, ['ram'], m, 0)); r.links[r.last].bareTip = { r: R, z: r.tip[2] - R * 0.6 }; }
  return { links: r.links, sockets: s };
};
const footLink = (p, m, geoms, tip) => ({ links: [{ parent: -1, pos: [0, 0, 0], quat: ID, joints: joints(p, m), geoms, tip, len: p.drop || 0.05 }], sockets: [] });

export const PART = {
  chassis: {
    label: 'Heavy chassis', cat: 'Chassis', plug: 'root', fn: 'Root body. Carries limbs, power and payload.',
    p: { L: 1.05, W: 0.5, H: 0.26, mass: 58, hard: 2, inset: 0.12 },
    gen: (p) => {
      const s = [S('Front', [p.L / 2, 0, 0], ID, ENDX), S('Rear', [-p.L / 2, 0, 0], ID, ENDX)], n = Math.max(1, p.hard | 0);
      for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : p.L / 2 - p.inset - i * (p.L - 2 * p.inset) / (n - 1); for (const q of [1, -1]) s.push(S(`${q > 0 ? 'Left' : 'Right'} ${i + 1}`, [x, q * p.W / 2, -p.H * 0.12], sideFrame(q), LIMB, q, 0, 'y')); }
      for (const q of [1, -1]) s.push(S(q > 0 ? 'Belly L' : 'Belly R', [0, q * p.W * 0.3, -p.H / 2], downFrame, LIMB, q, 0));
      s.push(S('Top 1', [p.L * 0.22, 0, p.H / 2], ID, TOP), S('Top 2', [-p.L * 0.22, 0, p.H / 2], ID, TOP));
      return { links: [{ parent: -1, pos: [0, 0, 0], quat: ID, joints: [], body: true, geoms: [box([p.L / 2, p.W / 2, p.H / 2], [0, 0, 0], p.mass)], len: p.L }], sockets: s };
    },
  },
  scout: { label: 'Scout chassis', cat: 'Chassis', plug: 'root', fn: 'Light root body for small walkers.', p: { L: 0.8, W: 0.36, H: 0.2, mass: 30, hard: 2, inset: 0.1 } },
  torso: {
    label: 'Upright torso', cat: 'Chassis', plug: 'root', fn: 'Tall root body with hip and shoulder mounts for bipeds.',
    p: { L: 0.26, W: 0.4, H: 0.5, mass: 34 },
    gen: (p) => {
      const s = [S('Front', [p.L / 2, 0, 0], ID, ENDX), S('Rear', [-p.L / 2, 0, -p.H * 0.3], ID, ENDX), S('Neck', [0, 0, p.H / 2], ID, TOP)];
      for (const q of [1, -1]) s.push(S(q > 0 ? 'Hip L' : 'Hip R', [0, q * p.W * 0.28, -p.H / 2], downFrame, LIMB, q), S(q > 0 ? 'Shoulder L' : 'Shoulder R', [0, q * p.W / 2, p.H * 0.36], sideFrame(q), LIMB, q, 0, 'y'));
      return { links: [{ parent: -1, pos: [0, 0, 0], quat: ID, joints: [], body: true, geoms: [box([p.L / 2, p.W / 2, p.H / 2], [0, 0, 0], p.mass)], len: p.H }], sockets: s };
    },
  },
  disc: {
    label: 'Radial chassis', cat: 'Chassis', plug: 'root', fn: 'Round root body with evenly spaced rim sockets.',
    p: { D: 0.7, H: 0.22, mass: 46, hard: 8 },
    gen: (p) => {
      const n = Math.max(2, p.hard | 0), s = [], r = p.D / 2;
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * 2 * Math.PI / n, c = Math.cos(a), q = Math.sin(a), sg = q >= -1e-9 ? 1 : -1;
        s.push(S(`Rim ${i + 1}`, [r * c, r * q, 0], qcols([q * sg, -c * sg, 0], [0, 0, -sg], [c, q, 0]), LIMB, sg, 0, 'y'));
      }
      s.push(S('Front', [r, 0, 0], ID, ENDX), S('Rear', [-r, 0, 0], ID, ENDX), S('Top 1', [0, 0, p.H / 2], ID, TOP));
      const hw = r * 0.78;
      return { links: [{ parent: -1, pos: [0, 0, 0], quat: ID, joints: [], body: true, geoms: [box([hw, hw, p.H / 2], [0, 0, 0], p.mass)], len: p.D }], sockets: s };
    },
  },
  segment: {
    label: 'Body segment', cat: 'Body', plug: 'body', fn: 'Articulated trunk link with yaw and pitch and one limb socket per side.',
    p: { L: 0.34, W: 0.32, H: 0.2, mass: 13, count: 1, axes: ['Z', 'Y'], lim: [[-32, 32], [-25, 25]], torque: 420, speed: 5, stiff: 1 }, gen: bodyGen(true),
  },
  spine: {
    label: 'Flex spine', cat: 'Body', plug: 'body', fn: 'Slim multi-link spine between body sections.',
    p: { L: 0.36, W: 0.16, H: 0.14, mass: 9, count: 2, axes: ['Z', 'Y'], lim: [[-20, 20], [-15, 15]], torque: 420, speed: 5, stiff: 1.2 }, gen: bodyGen(false),
  },
  sensorHead: {
    label: 'Sensor head', cat: 'Heads', plug: 'head', fn: 'Stereo optics on a yaw and pitch neck.',
    p: { L: 0.3, W: 0.24, H: 0.18, mass: 6, axes: ['Z', 'Y'], lim: [[-60, 60], [-35, 35]], torque: 40, speed: 8, stiff: 1 },
    gen: (p, m, c) => {
      const o = c.out === 'z' ? [0.04, 0, p.H * 0.75] : [c.dir * p.L * 0.62, 0, p.H * 0.3];
      return { links: [{ parent: -1, pos: [0, 0, 0], quat: ID, joints: joints(p, m), geoms: [box([p.L * 0.4, p.W / 2, p.H / 2], o, p.mass)], len: p.L, face: o }], sockets: [] };
    },
  },
  dome: {
    label: 'Lidar dome', cat: 'Heads', plug: 'head', fn: 'Fixed scanning dome. No moving mount.', p: { L: 0.2, W: 0.2, H: 0.16, mass: 3.5 },
    gen: (p, m, c) => { const o = c.out === 'z' ? [0, 0, p.H * 0.5] : [c.dir * p.L * 0.4, 0, p.H * 0.3]; return { links: [{ parent: -1, pos: [0, 0, 0], quat: ID, joints: [], geoms: [sph(p.W * 0.5, o, p.mass)], len: p.L, face: o }], sockets: [] }; },
  },
  rotary: {
    label: 'Rotary joint', cat: 'Joints', plug: 'limb', fn: 'Powered hinge module. One hinge per listed axis.',
    p: { L: 0.11, R: 0.065, mass: 3.5, count: 1, axes: ['X'], lim: [[-40, 40]], torque: 260, speed: 9, stiff: 1 }, gen: limbGen('rot'),
  },
  rotary2: { label: 'Dual rotary joint', cat: 'Joints', plug: 'limb', fn: 'Two crossed powered hinges in one housing.', p: { L: 0.12, R: 0.07, mass: 5, count: 1, axes: ['Z', 'X'], lim: [[-30, 30], [-30, 30]], torque: 280, speed: 9, stiff: 1 }, base: 'rotary' },
  piston: {
    label: 'Hydraulic piston', cat: 'Joints', plug: 'ram', fn: 'Linear actuator across a joint. Adds force times moment arm to its torque.',
    p: { F: 3600, A: 0.13, B: 0.16, gap: 0.075, R: 0.022, mass: 1.6 }, gen: () => ({ links: [], sockets: [] }),
  },
  legUpper: {
    label: 'Upper leg', cat: 'Legs', plug: 'limb', fn: 'Load-bearing thigh link with a powered hinge at its mount.',
    p: { L: 0.42, R: 0.055, mass: 5, count: 1, axes: ['Y'], lim: [[-70, 70]], torque: 340, speed: 9, stiff: 1 }, gen: limbGen('leg'),
  },
  legLower: { label: 'Lower leg', cat: 'Legs', plug: 'limb', fn: 'Shank link. A bare end can stand but grips poorly.', p: { L: 0.42, R: 0.04, mass: 2.6, count: 1, axes: ['Y'], lim: [[-70, 62]], torque: 340, speed: 10, stiff: 1 }, base: 'legUpper' },
  legLong: { label: 'Stilt leg', cat: 'Legs', plug: 'limb', fn: 'Long thin link for wide or tall stances.', p: { L: 0.66, R: 0.036, mass: 3.4, count: 1, axes: ['X'], lim: [[-70, 70]], torque: 340, speed: 9, stiff: 1 }, base: 'legUpper' },
  arm: { label: 'Arm segment', cat: 'Arms', plug: 'limb', fn: 'Light manipulator link. Not used for support.', p: { L: 0.32, R: 0.045, mass: 2.4, count: 1, axes: ['Y'], lim: [[-90, 90]], torque: 120, speed: 8, stiff: 1 }, gen: limbGen('arm') },
  claw: {
    label: 'Claw', cat: 'Arms', plug: 'tool', fn: 'Wrist with two opposed powered fingers.',
    p: { L: 0.2, R: 0.03, mass: 2.4, axes: ['Z'], lim: [[-90, 90]], torque: 45, speed: 8, stiff: 1, grip: 20 },
    gen: (p, m) => {
      const w = 0.05, links = [{ parent: -1, pos: [0, 0, 0], quat: ID, joints: joints(p, m), geoms: [box([0.045, 0.06, 0.04], [0, 0, 0.05], p.mass * 0.6)], len: 0.09 }];
      for (const q of [1, -1]) links.push({ parent: 0, pos: [0, q * w, 0.08], quat: qeulerDeg([-q * p.grip, 0, 0]), finger: q, joints: [{ axis: [q, 0, 0], name: 'X', lo: -25 * D2R, hi: 30 * D2R, tau: p.torque * 0.6, spd: 8, stiff: 1 }], geoms: [cap(p.R * 0.7, [0, 0, 0.02], [0, 0, p.L], p.mass * 0.2)], len: p.L });
      return { links, sockets: [] };
    },
  },
  footBall: {
    label: 'Ball foot', cat: 'Feet', plug: 'foot', fn: 'Rubber point contact. Needs no ankle.', p: { R: 0.05, mass: 0.9, mu: 1 },
    gen: (p, m) => footLink(p, m, [sph(p.R, [0, 0, p.R * 0.4], p.mass)], { kind: 0, r: p.R, pts: [[0, 0, p.R * 0.4]], mu: p.mu }),
  },
  footPad: {
    label: 'Flat pad foot', cat: 'Feet', plug: 'foot', fn: 'Sole with a powered pitch and roll ankle. Can hold a balance torque.',
    p: { L: 0.25, W: 0.13, R: 0.022, drop: 0.075, mass: 1.8, axes: ['Y', 'X'], lim: [[-50, 50], [-28, 28]], torque: 200, speed: 9, stiff: 1, mu: 1, rest: [0, 0, 0] },
    gen: (p, m) => {
      const x0 = -p.L * 0.38, x1 = p.L * 0.62, y = p.W / 2 - p.R, z = p.drop - p.R, pts = [];
      for (const q of [1, -1]) pts.push([x0, q * y, z], [x1, q * y, z]);
      return footLink(p, m, [cap(p.R, pts[0], pts[1], p.mass / 2), cap(p.R, pts[2], pts[3], p.mass / 2)], { kind: 0, r: p.R, pts, flat: true, mu: p.mu });
    },
  },
  footTalon: {
    label: 'Three-toe foot', cat: 'Feet', plug: 'foot', fn: 'Splayed toes on a powered ankle. Wide support for its weight.',
    p: { L: 0.3, W: 0.24, R: 0.026, drop: 0.07, mass: 2.2, axes: ['Y', 'X'], lim: [[-55, 55], [-28, 28]], torque: 220, speed: 9, stiff: 1, mu: 1, rest: [0, 0, 0] },
    gen: (p, m) => {
      const z = p.drop - p.R, pts = [[p.L * 0.64, 0, z], [p.L * 0.42, p.W / 2, z], [p.L * 0.42, -p.W / 2, z], [-p.L * 0.36, 0, z]], h = [0, 0, z * 0.7];
      return footLink(p, m, pts.map((q) => cap(p.R, h, q, p.mass / 4)), { kind: 0, r: p.R, pts, flat: true, mu: p.mu });
    },
  },
  wheel: {
    label: 'Powered wheel', cat: 'Feet', plug: 'foot', fn: 'Driven rolling contact. Holds position with motor torque.',
    p: { R: 0.13, W: 0.08, drop: 0.05, mass: 4.5, torque: 90, speed: 30, mu: 1 },
    gen: (p, m) => ({ links: [{ parent: -1, pos: [0, 0, p.drop], quat: ID, joints: [{ axis: [0, 1, 0], name: 'Y', spin: true, lo: 0, hi: 0, tau: p.torque, spd: p.speed, stiff: 1, dis: !!p.off?.[0], lock: !!p.lock?.[0] }], geoms: [sph(p.R, [0, 0, 0], p.mass)], tip: { kind: 1, r: p.R, pts: [[0, 0, 0]], mu: p.mu }, len: p.R }], sockets: [] }),
  },
  outrigger: {
    label: 'Stabilizer skid', cat: 'Feet', plug: 'foot', fn: 'Fixed strut with a low-friction skid. Adds support, never steps.',
    p: { L: 0.5, R: 0.03, mass: 3, mu: 0.12, rest: [-60, 0, 0] },
    gen: (p, m) => ({ links: [{ parent: -1, pos: [0, 0, 0], quat: ID, joints: [], geoms: [cap(p.R, [0, 0, 0.03], [0, 0, p.L - 0.05], p.mass * 0.7), sph(p.R * 1.5, [0, 0, p.L], p.mass * 0.3)], tip: { kind: 2, r: p.R * 1.5, pts: [[0, 0, p.L]], mu: p.mu }, len: p.L }], sockets: [] }),
  },
  tail: {
    label: 'Counterbalance tail', cat: 'Tails', plug: 'tail', fn: 'Multi-link tail that swings mass against body motion.',
    p: { L: 0.9, R: 0.05, mass: 9, count: 3, axes: ['Z', 'Y'], lim: [[-35, 35], [-30, 30]], torque: 160, speed: 7, stiff: 1, bend: [0, 0, 0] },
    gen: (p, m, c) => {
      const n = Math.max(1, p.count | 0), d = c.out === 'z' ? [0, 0, 1] : [c.dir, 0, 0], wsum = (n * (n + 1)) / 2;
      const r = chain(p, 1, (i, l) => [cap(p.R * (1 - 0.6 * i / n), d.map((x) => x * 0.04), d.map((x) => x * l * 0.92), p.mass * (n - i) / wsum)], d);
      return { links: r.links, sockets: [S(c.out === 'z' ? 'End' : c.dir < 0 ? 'Rear end' : 'Front end', r.tip, ID, ['load', 'tail'], 1, r.last)] };
    },
  },
  crate: {
    label: 'Cargo crate', cat: 'Payloads', plug: 'load', fn: 'Dense payload. Shifts the center of mass.', p: { L: 0.36, W: 0.26, H: 0.24, mass: 25 },
    gen: (p, m, c) => {
      const h = c.up === 'y' ? [p.L / 2, p.H / 2, p.W / 2] : [p.L / 2, p.W / 2, p.H / 2];
      const o = c.out === 'z' ? [0, 0, h[2] + 0.01] : [c.dir * (h[0] + 0.01), 0, 0];
      return { links: [{ parent: -1, pos: [0, 0, 0], quat: ID, joints: [], geoms: [box(h, o, p.mass)], len: p.L, crate: { h, o } }], sockets: [] };
    },
  },
  tank: { label: 'Fuel tank', cat: 'Payloads', plug: 'load', fn: 'Long light payload.', p: { L: 0.5, W: 0.2, H: 0.2, mass: 14 }, base: 'crate' },
};
PART.scout.gen = PART.chassis.gen;
for (const k in PART) { const d = PART[k]; d.type = k; if (d.base) d.gen = PART[d.base].gen; d.p = { rest: [0, 0, 0], offset: [0, 0, 0], scale: 1, ...d.p }; }

const LEN = ['L', 'W', 'H', 'R', 'D', 'A', 'B', 'drop', 'inset'];
export function effective(type, p) { // apply uniform scale: lengths s, mass s^3, torque and force s^2
  const q = { ...PART[type].p, ...p }, s = q.scale || 1; if (s === 1) return q;
  for (const k of LEN) if (q[k] !== undefined) q[k] *= s;
  if (q.gap) q.gap *= s;
  q.mass *= s ** 3; if (q.torque) q.torque *= s * s; if (q.F) q.F *= s * s; return q;
}
// expand one instance: links and sockets in the part's own mount frame
export function expand(part, sock) {
  const d = PART[part.type], p = effective(part.type, part.p), m = sock?.side ?? 1, nm = sock?.name || '';
  const ctx = { dir: /^Rear/.test(nm) ? -1 : 1, out: /^(Front|Rear)/.test(nm) && sock.up === 'z' ? 'x' : 'z', up: sock?.up || 'z' };
  const g = d.gen(p, m, ctx), q = qeulerDeg(p.rest, m);
  if (g.links[0]) { g.links[0].quat = q; g.links[0].pos = add(g.links[0].pos[2] ? qrot(q, g.links[0].pos) : [0, 0, 0], mv(p.offset, m)); }
  return { p, m, ...g };
}
