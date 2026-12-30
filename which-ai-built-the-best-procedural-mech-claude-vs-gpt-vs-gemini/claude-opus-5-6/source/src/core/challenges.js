// Twelve repeatable trials. Each one starts a machine, sets a path and issues ordinary editor operations at set times.
import { preset, randomMech } from './presets.js';
import { defaultCourse } from './terrain.js';
import { rng } from './math.js';
import { PART } from './parts.js';
import { subtree, part } from './edit.js';

const line = (d = 10) => [[0, 0], [d, 0]];
const arc = (a, r, ang, b) => { const p = [[0, 0], [a, 0]], n = 14; for (let i = 1; i <= n; i++) { const t = (ang * i) / n; p.push([a + r * Math.sin(t), r * (1 - Math.cos(t))]); } const e = p[p.length - 1]; if (b > 0) p.push([e[0] + b * Math.cos(ang), e[1] + b * Math.sin(ang)]); return p; };
const course = (...obs) => ({ ...defaultCourse(), obstacles: obs.map((o, i) => ({ id: 'o' + (i + 1), y: 0, yaw: 0, p: {}, ...o })) });
// live selections made from sensed state, the way a person would pick "the leg that is carrying load now"
const loadedLeg = (sim) => { let b = null; sim.ctl.legs.forEach((g, i) => { if (g.state === 1 && (!b || g.fz > b.fz)) b = { fz: g.fz, pid: sim.tipKeys[i].split(':')[0] }; }); return b && limbRoot(sim.doc, b.pid); };
export const limbRoot = (doc, id) => { let p = part(doc, id); while (p && p.parent && !['root', 'body'].includes(PART[part(doc, p.parent).type].plug)) p = part(doc, p.parent); return p && p.id; };
const legMotors = (sim) => { const out = []; sim.ctl.legs.forEach((g) => g.dofs.forEach((d) => { const [i, k] = sim.jl[d], l = sim.graph.links[i]; if (!l.joints[k].dis && !out.some((o) => o.id === l.pid && o.k === k)) out.push({ id: l.pid, k }); })); return out; };

export const CHALLENGES = [
  { id: '01', name: 'Biped', diff: 'Medium', doc: () => preset('biped'), note: 'Alternating contacts, weight transfer, distance and stance slip.' },
  { id: '02', name: 'Convert to quadruped', diff: 'Medium', doc: () => preset('biped'), note: 'A rear body section and two legs are bolted on at 5 s.', at: [[5, () => [{ op: 'add', type: 'segment', parent: 'p1', socket: 'Rear', p: { L: 0.46, W: 0.3, H: 0.2, mass: 12, lim: [[-14, 14], [-14, 14]], torque: 700 }, tag: 'seg' }, { op: 'assembly', name: 'dogLeg', parent: '$seg', socket: 'Left', opts: { a: 0.45, c: 0.47, bend: 34 }, tag: 'legL' }, { op: 'assembly', name: 'dogLeg', parent: '$seg', socket: 'Right', opts: { a: 0.45, c: 0.47, bend: 34 }, tag: 'legR' }]]] },
  { id: '03', name: 'Eight-legged spider', diff: 'High', doc: () => { const d = preset('spider'), drop = new Set(); for (const s of ['Rim 1', 'Rim 8', 'Rim 4', 'Rim 5']) { const r = d.parts.find((p) => p.socket === s); for (const id of subtree(d, r.id)) drop.add(id); } d.parts = d.parts.filter((p) => !drop.has(p.id)); d.name = 'Splayed quadruped'; return d; }, path: () => arc(5, 3, Math.PI / 2, 0.29), note: 'Four more splayed legs are added at 5 s, then a 90 degree turn.', at: [[5, () => ['Rim 1', 'Rim 8', 'Rim 4', 'Rim 5'].map((s) => ({ op: 'assembly', name: 'spiderLeg', parent: 'p1', socket: s }))]] },
  { id: '04', name: 'Asymmetric tripod', diff: 'High', doc: () => preset('tripod'), note: 'Three legs of unequal length at unequal offsets.' },
  { id: '05', name: 'Double one leg length', diff: 'High', doc: () => preset('quadruped'), note: 'A loaded leg extends to twice its length over one second.', at: [[5, (s) => { const r = loadedLeg(s); return subtree(s.doc, r).map((id) => part(s.doc, id)).filter((p) => /^leg/.test(p.type)).map((p) => ({ op: 'morph', id: p.id, p: { L: 2 * (p.p.L ?? PART[p.type].p.L) }, dur: 1 })); }]] },
  { id: '06', name: 'Remove a leg mid-stride', diff: 'Extreme', doc: () => preset('quadruped'), note: 'The most loaded leg is detached at 5 s.', at: [[5, (s) => [{ op: 'detach', id: loadedLeg(s) }]]] },
  { id: '07', name: 'Off-center payload', diff: 'High', doc: () => preset('quadruped'), note: '30% of the starting mass is bolted to the outer right socket at 5 s.', at: [[5, (s) => [{ op: 'add', type: 'crate', parent: 'p1', socket: 'Right 2', p: { mass: +(0.3 * s.ctl.mass).toFixed(2), L: 0.34, W: 0.22, H: 0.24 } }]]] },
  { id: '08', name: 'Changing terrain', diff: 'Extreme', doc: () => preset('quadruped'), course: () => course({ type: 'tiles', x: 3.4, p: { len: 2.4, width: 3, nx: 4, ny: 5, amp: 0.06, period: 5 } }, { type: 'platform', x: 7.2, p: { len: 1.8, width: 3, height: 0.07, travel: 0.35, period: 7, axis: 90 } }), note: 'Lift tiles, then a platform moving sideways.' },
  { id: '09', name: 'Sideways push', diff: 'Extreme', doc: () => preset('quadruped'), note: 'Impulse at the center of mass for a 1 m/s lateral velocity change at 5 s.', at: [[5, (s) => [{ op: 'push', J: [0, +(s.ctl.mass * 1).toFixed(3), 0], dur: 0.1 }]]] },
  { id: '10', name: '32-legged centipede', diff: 'Extreme', doc: () => preset('centipede'), path: () => arc(3, 3.4, Math.PI / 2, 1.66), note: 'Sixteen articulated segments round a 90 degree bend.' },
  { id: '11', name: 'Random joint failure', diff: 'Extreme', doc: () => preset('hexapod'), note: 'One seeded leg motor fails at 5 s and another at 10 s.', at: [[5, (s, r) => [{ op: 'motor', ...r.pick(legMotors(s)), on: false }]], [10, (s, r) => [{ op: 'motor', ...r.pick(legMotors(s)), on: false }]]] },
  { id: '12', name: 'Random obstacle run', diff: 'Extreme', doc: (seed) => randomMech(seed), course: (seed) => { const r = rng(seed + 77); return course({ type: 'ramp', x: 2.6, p: { len: 2.6, width: 3, height: +r.range(0.12, 0.26).toFixed(3) } }, { type: 'stairs', x: 5.2, p: { len: 2, width: 3, steps: 2, rise: +r.range(0.05, 0.09).toFixed(3) } }, { type: 'rocks', x: 7.3, p: { len: 1.4, width: 3, count: 20, size: +r.range(0.05, 0.08).toFixed(3), seed: r.int(1, 900) } }, { type: 'gap', x: 8.9, p: { len: +r.range(0.16, 0.28).toFixed(3), width: 5 } }); }, note: 'Seeded machine over a ramp, stairs, rocks and a gap. The first result is kept.' },
];
export const challenge = (id) => CHALLENGES.find((c) => c.id === id);
export const pathOf = (c, dist) => (c.path ? c.path(dist) : line(dist));
