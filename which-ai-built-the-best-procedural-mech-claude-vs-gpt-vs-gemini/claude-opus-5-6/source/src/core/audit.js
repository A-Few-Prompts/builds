// Self-checks that anyone can rerun: blindness to names/order, collapse without supports, and an unfamiliar hand-made build.
import { Sim } from './sim.js';
import { Builder, preset } from './presets.js';
import { defaultCourse } from './terrain.js';
import { clone, subtree } from './edit.js';
import { rng } from './math.js';

export function scramble(doc, seed = 9) { // same machine, new part names, shuffled definition order
  const r = rng(seed), map = {}, d = clone(doc); d.parts.forEach((p, i) => (map[p.id] = 'zz' + r.int(1e5, 9e5) + '_' + i)); d.parts.forEach((p) => { p.id = map[p.id]; p.parent = p.parent && map[p.parent]; }); d.root = map[d.root]; d.name = 'Renamed ' + seed;
  for (let i = d.parts.length - 1; i > 0; i--) { const j = r.int(0, i); [d.parts[i], d.parts[j]] = [d.parts[j], d.parts[i]]; } return d;
}
export function oddBuild() { // not in the preset list: a bent five-legged machine with mismatched limbs, one wheel and an offset load
  const b = new Builder('Unfamiliar build');
  const r = b.add('chassis', null, null, { hard: 3, L: 0.86, W: 0.4, H: 0.2, mass: 34 }); const leg = (s, a, l, yaw) => { const h = b.add('rotary', r, s, { axes: ['Y'], lim: [[-50, 50]], rest: [0, yaw, 0], torque: 240 }), u = b.add('legUpper', h, 'End', { L: a, axes: ['X'], rest: [22, 0, 0], lim: [[-75, 50]], torque: 300 }), k = b.add('legLower', u, 'End', { L: l, axes: ['X'], rest: [-96, 0, 0], lim: [[-45, 70]], torque: 300 }); b.add('footBall', k, 'End', {}); };
  leg('Left 1', 0.32, 0.55, 20); leg('Right 1', 0.26, 0.5, 8); leg('Left 3', 0.3, 0.52, -24); leg('Right 3', 0.36, 0.6, -10); leg('Right 2', 0.28, 0.51, 0); b.add('crate', r, 'Top 1', { mass: 9 }); b.add('arm', r, 'Left 2', { rest: [30, 0, 0] }); return b.doc;
}
const walk = function* (mj, doc, T, v = 1) { const s = new Sim(mj); s.goal = { vx: v, vy: 0, wz: 0 }; s.load(clone(doc), defaultCourse()); while (s.time < T) { for (let i = 0; i < 25; i++) s.step(); yield s; } return s; };
const free = (s) => { s.d.delete(); s.m.delete(); };
export function* auditRun(mj) { // generator so the interface stays responsive; yields progress, returns findings
  const out = [];
  for (const id of ['quadruped', 'asymmetric', 'biped']) { const a = preset(id), H = []; for (const d of [a, scramble(a, 3), scramble(a, 8)]) { const it = walk(mj, d, 4); let r; while (!(r = it.next()).done) yield id; H.push([r.value.hash(), r.value.met.dist]); free(r.value); } out.push({ name: `Renamed and reordered parts: ${id}`, pass: H.every((h) => h[0] === H[0][0]), detail: `Final poses after 4 s: ${H.map((h) => (h[0] >>> 0).toString(16)).join(', ')} (${H[0][1].toFixed(2)} m)` }); }
  { const d = oddBuild(), it = walk(mj, d, 6); let r; while (!(r = it.next()).done) yield 'odd'; const s = r.value; out.push({ name: 'Unfamiliar build walks', pass: s.met.dist > 3 && !s.met.falls, detail: `${s.met.dist.toFixed(2)} m in 6 s, ${s.met.falls} falls, max tilt ${s.met.tiltMax.toFixed(0)} deg` });
    const z0 = s.S.com[2], n = clone(d); for (const p of d.parts.filter((p) => p.parent === d.root && /^rotary/.test(p.type))) { const k = new Set(subtree(n, p.id)); n.parts = n.parts.filter((q) => !k.has(q.id)); } s.edit(n); for (let i = 0; i < 40; i++) { for (let k = 0; k < 25; k++) s.step(); yield 'collapse'; } const z1 = s.S.com[2]; out.push({ name: 'All supports removed: it collapses', pass: z1 < 0.5 * z0 && s.trunkHit > 0.5 * s.ctl.mass * 9.81, detail: `Center of mass fell from ${z0.toFixed(2)} m to ${z1.toFixed(2)} m; chassis carries ${s.trunkHit.toFixed(0)} N of ${(s.ctl.mass * 9.81).toFixed(0)} N` }); free(s); }
  { const it = walk(mj, preset('quadruped'), 2); let r; while (!(r = it.next()).done) yield 'limp'; const s = r.value, z0 = s.S.com[2]; s.user = { ...s.user, strength: 0 }; for (let i = 0; i < 60; i++) { for (let k = 0; k < 25; k++) s.step(); yield 'limp'; } out.push({ name: 'Zero motor strength: it collapses', pass: s.S.com[2] < 0.55 * z0, detail: `Center of mass ${z0.toFixed(2)} m to ${s.S.com[2].toFixed(2)} m` }); free(s); }
  return out;
}
