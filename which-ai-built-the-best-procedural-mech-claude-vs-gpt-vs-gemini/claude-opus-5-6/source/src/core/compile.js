// Turns a mech document (parts + connections) into a mechanical graph of links, joints, colliders and tips.
// Siblings are visited in geometric order, so part names and definition order never influence the result.
import { PART, expand, effective } from './parts.js';
import { qmul, qrot, qirot, add, sub, mul, dot, cross, norm, len, qconj, qnorm, clamp } from './math.js';

export const kids = (doc, id) => doc.parts.filter((p) => p.parent === id);
export const byId = (doc, id) => doc.parts.find((p) => p.id === id);
const geomMassPos = (g) => g.pos;
const sockIsLive = (part) => part.parent != null; // a detached part keeps no hinge at its broken mount

export function buildGraph(doc) {
  const links = [], socks = new Map(), warn = [], roots = [];
  const child = new Map(); for (const p of doc.parts) { if (!child.has(p.parent ?? null)) child.set(p.parent ?? null, []); child.get(p.parent ?? null).push(p); }
  const place = (part, sock, parentLink, world, rootIx) => {
    const e = expand(part, sock), base = links.length;
    if (!e.links.length) { // piston: attaches to a joint of the parent part
      const l = links[parentLink]; if (!l.joints.length) return; const jx = l.joints.findIndex((j) => j.name !== 'Z'); if (jx < 0) { warn.push('Piston has no bending joint to drive'); return; }
      const j = l.joints[jx], pz = links[l.parent] ? qirot(l.quat, [0, 0, 1]) : [0, 0, 1], ax = j.axis;
      let a = mul(pz, -1); a = sub(a, mul(ax, dot(a, ax)));
      if (len(a) < 0.5) { const c = Math.cos(2.1), s = Math.sin(2.1), z = [0, 0, 1], n = cross(ax, z); a = add(mul(z, c), mul(n, s)); }
      a = norm(a); let perp = norm(cross(ax, [0, 0, 1])); if (dot(perp, a) < 0) perp = mul(perp, -1);
      const B = add(mul([0, 0, 1], e.p.B), mul(perp, e.p.gap * 0.6)), A = add(mul(a, e.p.A), mul(perp, e.p.gap * 0.3));
      l.rams.push({ pid: part.id, j: jx, A: add(qrot(l.quat, A), l.pos), B, F: e.p.F, r: e.p.R }); // A in parent-link frame, B in this link
      l.geoms.push({ t: 'sph', r: 0.02, pos: mul(B, 0.8), mass: e.p.mass, nc: true }); return;
    }
    const mine = [];
    e.links.forEach((k, i) => {
      const top = k.parent < 0, pl = top ? parentLink : mine[k.parent];
      let pos = k.pos, quat = k.quat;
      if (top && sock && part.parent != null) { pos = add(sock.pos, qrot(sock.quat, k.pos)); quat = qmul(sock.quat, k.quat); }
      const w = pl >= 0 ? links[pl].rest : { pos: [0, 0, 0], quat: [1, 0, 0, 0] };
      const lk = { pid: part.id, k: i, key: part.id + ':' + i, type: part.type, parent: pl, pos, quat: qnorm(quat), joints: k.joints.slice(), geoms: k.geoms.slice(), rams: [], body: !!k.body, tip: k.tip || null, bare: k.bareTip || null, len: k.len, root: rootIx, finger: k.finger, m: e.m, p: e.p };
      lk.rest = { pos: add(w.pos, qrot(w.quat, pos)), quat: qnorm(qmul(w.quat, quat)) };
      if (top && !sockIsLive(part, sock)) { lk.joints = []; } 
      mine.push(links.length); links.push(lk);
    });
    const ss = e.sockets.map((s) => ({ ...s, pid: part.id, link: mine[s.link], ls: s.link })); socks.set(part.id, ss);
    const ch = (child.get(part.id) || []).map((c) => {
      const s = ss.find((x) => x.name === c.socket); if (!s) { warn.push(`${PART[c.type].label}: socket "${c.socket}" missing`); return null; }
      const L = links[s.link].rest, wp = add(L.pos, qrot(L.quat, s.pos)); return { c, s, wp, r: PART[c.type].plug === 'ram' ? 0 : 1 };
    }).filter(Boolean);
    ch.sort((a, b) => a.r - b.r || (Math.abs(b.wp[0] - a.wp[0]) > 1e-6 ? b.wp[0] - a.wp[0] : 0) || (Math.abs(b.wp[1] - a.wp[1]) > 1e-6 ? b.wp[1] - a.wp[1] : 0) || a.wp[2] - b.wp[2] || (a.c.type < b.c.type ? -1 : a.c.type > b.c.type ? 1 : 0));
    for (const { c, s } of ch) place(c, s, s.link, null, rootIx);
  };
  const rs = (child.get(null) || []).slice().sort((a, b) => (b.id === doc.root) - (a.id === doc.root));
  rs.forEach((r, i) => { roots.push(links.length); place(r, r.orphan || null, -1, null, i); });
  // bare leg ends become (poor) support tips
  const hasKid = new Set(links.map((l) => l.parent));
  links.forEach((l, i) => { if (l.bare && !hasKid.has(i)) l.tip = { kind: 0, r: l.bare.r, pts: [[0, 0, l.bare.z]], mu: 0.7, bare: true }; });
  for (const l of links) {
    l.mass = l.geoms.reduce((s, g) => s + g.mass, 0);
    l.com = mul(l.geoms.reduce((s, g) => add(s, mul(geomMassPos(g), g.mass)), [0, 0, 0]), 1 / (l.mass || 1));
  }
  return { links, roots, socks, warn };
}

export const ramArm = (R, l, q) => { // moment arm (m) and length of a piston about its hinge, from the current joint angles
  let Q = l.quat; for (let i = 0; i < l.joints.length; i++) { const a = l.joints[i].axis, s = Math.sin(q[i] / 2); Q = qmul(Q, [Math.cos(q[i] / 2), a[0] * s, a[1] * s, a[2] * s]); }
  const B = qrot(Q, R.B), A = sub(R.A, l.pos), ax = qrot(Q, l.joints[R.j].axis), d = sub(A, B), L = len(d);
  return { arm: Math.abs(dot(cross(B, d), ax)) / (L || 1), L };
};

const f = (x) => +x.toFixed(6), v = (a) => a.map(f).join(' ');
export function mjcf(g, terrain, o = {}) {
  const x = [], ch = g.links.map(() => []); g.links.forEach((l, i) => { if (l.parent >= 0) ch[l.parent].push(i); });
  const out = (i) => {
    const l = g.links[i], top = l.parent < 0, main = l.root === 0, ct = main ? 'contype="1" conaffinity="6"' : 'contype="4" conaffinity="7"';
    const P = top ? (g.pose?.[l.root]?.pos || [0, 0, 1]) : l.pos, Q = top ? (g.pose?.[l.root]?.quat || [1, 0, 0, 0]) : l.quat;
    x.push(`<body name="b${i}" pos="${v(P)}" quat="${v(Q)}">`); if (top) x.push(`<freejoint name="r${l.root}"/>`);
    l.joints.forEach((j, k) => {
      const arm = j.spin ? 0.02 : 0.012 + j.tau * 0.00045;
      if (j.spin) x.push(`<joint name="j${i}_${k}" axis="${v(j.axis)}" armature="${f(arm)}" damping="${main ? 0.05 : 0.3}"/>`);
      else { let lo = j.lo, hi = j.hi; if (j.lock) { const q = g.lockq?.[l.key + '/' + k] ?? 0; lo = q - 0.002; hi = q + 0.002; } x.push(`<joint name="j${i}_${k}" axis="${v(j.axis)}" range="${f(lo)} ${f(hi)}" limited="true" armature="${f(arm)}" damping="${main ? 0.6 : 3}" solreflimit="0.012 1"/>`); }
    });
    l.geoms.forEach((q) => {
      const fr = l.tip ? `friction="${f(l.tip.mu * (o.mu ?? 0.9))} 0.005 0.0001"` : `friction="${f(0.5 * (o.mu ?? 0.9))} 0.005 0.0001"`, c = q.nc ? 'contype="0" conaffinity="0"' : ct, m = `mass="${f(Math.max(q.mass, 1e-3))}"`;
      if (q.t === 'box') x.push(`<geom type="box" size="${v(q.size)}" pos="${v(q.pos)}" quat="${v(q.quat)}" ${m} ${c} ${fr}/>`);
      else if (q.t === 'cap') x.push(`<geom type="capsule" fromto="${v(q.a)} ${v(q.b)}" size="${f(q.r)}" ${m} ${c} ${fr}/>`);
      else x.push(`<geom type="sphere" size="${f(q.r)}" pos="${v(q.pos)}" ${m} ${c} ${fr}/>`);
    });
    for (const c of ch[i]) out(c); x.push('</body>');
  };
  g.roots.forEach(out);
  const t = terrain.mjcf(o), sens = g.links.map((l, i) => (l.root === 0 ? `<contact name="c${i}" body1="b${i}" reduce="netforce" data="found force" num="1"/>` : '')).join('');
  return `<mujoco><compiler angle="radian" balanceinertia="true" boundmass="0.001" boundinertia="0.0001"/><option timestep="${o.dt || 0.002}" gravity="0 0 ${-(o.g ?? 9.81)}" cone="elliptic" impratio="4" integrator="implicitfast" solver="Newton" iterations="12" ls_iterations="12" tolerance="1e-7"/><size memory="24M"/><default><geom solref="0.01 1" solimp="0.92 0.98 0.002" condim="3"/></default><asset>${t.asset}</asset><worldbody>${t.world}${x.join('')}${t.bodies}</worldbody><sensor>${sens}</sensor></mujoco>`;
}
