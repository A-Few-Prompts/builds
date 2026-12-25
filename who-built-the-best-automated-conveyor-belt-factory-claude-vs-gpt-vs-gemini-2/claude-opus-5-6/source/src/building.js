// Parametric building description: members (what the user edits) -> elements + joints (what the solver sees).
// Values below are representative engineering magnitudes chosen for simulation, not design values.
export const BAY = 5, STOREY = 3.4, Y0 = 0.5, SLAB = 0.2, BEAM = 0.4, GX = 6, GZ = 4, MAXLV = 11;
export const MATS = [
  { name: 'concrete', label: 'Reinforced concrete', rho: 2400, E: 30e9, fc: 34e6, ft: 4.2e6, fb: 6.5e6, fv: 3.6e6, mu: 5, dv: 5.5, fr: 0.65 },
  { name: 'steel', label: 'Structural steel', rho: 7850, E: 200e9, fc: 300e6, ft: 330e6, fb: 330e6, fv: 190e6, mu: 26, dv: 1e9, fr: 0.45 },
  { name: 'wood', label: 'Engineered timber', rho: 520, E: 11e9, fc: 30e6, ft: 20e6, fb: 32e6, fv: 5e6, mu: 2.2, dv: 7.5, fr: 0.5 },
  { name: 'glass', label: 'Glass and aluminium', rho: 400, E: 70e9, fc: 60e6, ft: 12e6, fb: 16e6, fv: 9e6, mu: 1.5, dv: 1e9, fr: 0.35 },
  { name: 'brick', label: 'Brick masonry', rho: 1900, E: 8e9, fc: 14e6, ft: 1.4e6, fb: 2.2e6, fv: 1.3e6, mu: 1.4, dv: 4, fr: 0.7 },
];
export const PARAM = { slab: 0.8, tie: 0.06, conn: 0.08, ckb: 0.12 };
export const CONCRETE = 0, STEEL = 1, WOOD = 2, GLASS = 3, BRICK = 4;
// Render kinds
export const K = { BLOCK: 0, IBEAM: 1, HCOL: 2, TIMBER: 3, WINDOW: 4, BRICK: 5, STAIR: 6, ROOF: 7, CHUNK: 8, SPLINTER: 9, BALL: 10, CONTAINER: 11, CAR: 12, DESK: 13, WPANEL: 14, BRACE: 15, SHELF: 16, SAFE: 17 };
export const nx = i => (i - GX / 2) * BAY, nz = j => (j - GZ / 2) * BAY, ny = k => Y0 + k * STOREY;

const S = Math.SQRT1_2;
const QID = [0, 0, 0, 1], QY = [0, S, 0, S], QZ = [0, 0, S, S]; // QY: local x -> -z ; QZ: local x -> +y
export function qAxis(x, y, z, a) { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; }
export function qMul(a, b) {
  return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
}
function qRot(q, v) {
  const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
}
// quaternion taking +x to direction d, keeping local y as "up" as possible
export function qDir(d) {
  const l = Math.hypot(...d), x = d.map(v => v / l);
  let z = [-x[2], 0, x[0]]; // x cross up... z = x × (0,1,0)
  z = [x[1] * 0 - x[2] * 1, 0, x[0] * 1];
  let zl = Math.hypot(...z); if (zl < 1e-6) return QZ; z = z.map(v => v / zl);
  const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  const m = [x, y, z], t = x[0] + y[1] + z[2]; let q;
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; }
  else if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
  else if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
  else { const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; }
  return q;
}

export const TYPES = {
  footing: { label: 'Foundation', mats: [CONCRETE], slot: 'node', ground: true },
  column: { label: 'Column', mats: [CONCRETE, STEEL, WOOD], slot: 'node' },
  beam: { label: 'Beam', mats: [STEEL, CONCRETE, WOOD], slot: 'edge' },
  slab: { label: 'Floor slab', mats: [CONCRETE, WOOD], slot: 'bay' },
  wall: { label: 'Load-bearing wall', mats: [CONCRETE, BRICK, WOOD], slot: 'edge' },
  window: { label: 'Window facade', mats: [BRICK, CONCRETE, WOOD], slot: 'edge' },
  shop: { label: 'Full-height glazing', mats: [GLASS], slot: 'edge' },
  stairs: { label: 'Stair flight', mats: [CONCRETE, STEEL], slot: 'bay' },
  roof: { label: 'Pitched roof', mats: [WOOD], slot: 'bay' },
  brace: { label: 'Diagonal brace', mats: [STEEL], slot: 'edge' },
  parapet: { label: 'Parapet', mats: [BRICK, CONCRETE], slot: 'edge' },
  grade: { label: 'Ground slab', mats: [CONCRETE], slot: 'bay', ground: true },
  desk: { label: 'Desk', mats: [WOOD], slot: 'bay' },
};
export const keyOf = m => [m.t, m.i, m.j, m.k, m.a || 0, m.v || 0].join('_');

// Elements for one member. e = {x:[..], q:[..], h:[..], mat, kind, fixed, af, sf, ns, load, ends}
export function memberElements(m, has = () => false) {
  const out = [], X = nx(m.i), Z = nz(m.j), Y = ny(m.k), mat = m.m, a = m.a || 0;
  const add = (x, h, o = {}) => { out.push({ x, h, q: QID, mat, kind: K.BLOCK, af: 1, sf: 1, ns: 0, load: 0, ...o }); };
  // point along the edge direction (a=0 -> x, a=1 -> z)
  const P = (s, y, off = 0) => a ? [X + off, y, Z + s] : [X + s, y, Z + off];
  const q = a ? QY : QID;
  switch (m.t) {
    case 'footing': add([X, 0.24, Z], [0.8, 0.26, 0.8], { fixed: 1 }); break;
    case 'grade': add([X + 2.5, 0.38, Z + 2.5], [2.5, 0.12, 2.5], { fixed: 1 }); break;
    case 'column': {
      const st = mat === STEEL, w = st ? 0.17 : mat === WOOD ? 0.16 : 0.2;
      const o = { q: QZ, kind: st ? K.HCOL : mat === WOOD ? K.TIMBER : K.BLOCK, af: st ? 0.26 : 1, sf: st ? 0.4 : 1 };
      for (let s = 0; s < 2; s++) add([X, Y + STOREY * (0.25 + s * 0.5), Z], [STOREY / 4, w, w], o); break;
    }
    case 'beam': { // supports the floor at level k+1
      const st = mat === STEEL, y = Y + STOREY - SLAB - BEAM / 2, L = 4.62;
      const o = { q, kind: st ? K.IBEAM : mat === WOOD ? K.TIMBER : K.BLOCK, af: st ? 0.12 : 1, sf: st ? 0.26 : 1 };
      for (let s = 0; s < 2; s++) add(P(0.19 + L * (0.25 + s * 0.5), y), [L / 4, BEAM / 2, st ? 0.1 : 0.12], o); break;
    }
    case 'slab': { // floor at level k (top at Y)
      const wood = mat === WOOD, t = SLAB / 2;
      for (let u = 0; u < 2; u++) for (let w = 0; w < 2; w++) {
        if (m.v === 1 && w === 1) continue; // stair opening
        add([X + 1.25 + u * 2.5, Y - t, Z + 1.25 + w * 2.5], [1.25, t, 1.25], { load: m.roof ? 90 : 320, kind: wood ? K.WPANEL : K.BLOCK });
      } break;
    }
    case 'wall': {
      const H = STOREY - SLAB - BEAM, L = 4.62, th = mat === CONCRETE ? 0.12 : mat === BRICK ? 0.13 : 0.08;
      for (let s = 0; s < 2; s++) for (let r = 0; r < 2; r++)
        add(P(0.19 + L * (0.25 + s * 0.5), Y + H * (0.25 + r * 0.5)), [L / 4, H / 4, th], { q, kind: mat === BRICK ? K.BRICK : mat === WOOD ? K.WPANEL : K.BLOCK }); break;
    }
    case 'window': {
      const H = STOREY - SLAB - BEAM, L = 4.62, b = 0.9;
      for (let s = 0; s < 2; s++) {
        add(P(0.19 + L * (0.25 + s * 0.5), Y + b / 2), [L / 4, b / 2, 0.11], { q, ns: 1, kind: mat === BRICK ? K.BRICK : mat === WOOD ? K.WPANEL : K.BLOCK });
        add(P(0.19 + L * (0.25 + s * 0.5), Y + (b + H) / 2), [L / 4, (H - b) / 2, 0.05], { q, ns: 1, mat: GLASS, kind: K.WINDOW });
      } break;
    }
    case 'shop': {
      const H = STOREY - SLAB - BEAM, L = 4.62;
      for (let s = 0; s < 2; s++) add(P(0.19 + L * (0.25 + s * 0.5), Y + H / 2), [L / 4, H / 2, 0.05], { q, ns: 1, mat: GLASS, kind: K.WINDOW }); break;
    }
    case 'parapet':
      for (let s = 0; s < 2; s++) add(P(1.25 + s * 2.5, Y + 0.45), [1.25, 0.45, 0.1], { q, ns: 1, kind: mat === BRICK ? K.BRICK : K.BLOCK }); break;
    case 'stairs': { // rises along +x through the open half of the bay
      const z = Z + 3.6, p0 = [X + 0.3, Y - 0.05, z], p1 = [X + 4.7, Y + STOREY - 0.15, z];
      const d = [p1[0] - p0[0], p1[1] - p0[1], 0], len = Math.hypot(...d), qd = qDir(d), st = mat === STEEL;
      for (let s = 0; s < 2; s++) {
        const c = 0.25 + s * 0.5;
        add([p0[0] + d[0] * c, p0[1] + d[1] * c, z], [len / 4, 0.15, 0.65], { q: qd, kind: K.STAIR, af: st ? 0.12 : 0.6, sf: st ? 0.3 : 0.6, tilt: 1,
          ends: [s === 0 ? { p: p0, r: 0.75 } : null, s === 1 ? { p: p1, r: 0.75 } : null], chain: s });
      } break;
    }
    case 'brace': {
      const p0 = P(0.2, Y + 0.12), p1 = P(4.8, Y + STOREY - SLAB - BEAM - 0.05), f = m.v ? 1 : 0;
      const A = f ? P(4.8, Y + 0.12) : p0, B = f ? P(0.2, Y + STOREY - SLAB - BEAM - 0.05) : p1;
      const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], len = Math.hypot(...d), qd = qDir(d);
      for (let s = 0; s < 2; s++) {
        const c = 0.25 + s * 0.5;
        add([A[0] + d[0] * c, A[1] + d[1] * c, A[2] + d[2] * c], [len / 4, 0.08, 0.08], { q: qd, kind: K.BRACE, af: 0.35, sf: 0.5, tilt: 1,
          ends: [s === 0 ? { p: A, r: 0.4 } : null, s === 1 ? { p: B, r: 0.4 } : null], chain: s });
      } break;
    }
    case 'roof': { // pitch: v=0 rises toward +z, v=1 rises toward -z
      const rise = 2.3, z0 = m.v ? Z + 5 : Z, dz = m.v ? -5 : 5, over = 0.12;
      const sl = Math.hypot(5, rise), d = [0, rise, dz], qd = qDir(d);
      const up = qRot(qd, [0, 1, 0]);
      for (const sx of [0.12, 2.5, 4.88]) for (let s = 0; s < 2; s++) {
        const c = 0.25 + s * 0.5, b = [X + sx, Y + 0.12, z0];
        add([b[0], b[1] + rise * c, b[2] + dz * c], [sl / 4, 0.12, 0.06], { q: qd, mat: WOOD, kind: K.TIMBER, tilt: 1, grp: 'r' + sx,
          ends: [s === 0 ? { p: b, r: 0.6 } : null, s === 1 ? { p: [b[0], b[1] + rise, b[2] + dz], r: 0.35, ridge: 1 } : null], chain: s });
      }
      for (let u = 0; u < 2; u++) for (let s = 0; s < 2; s++) {
        const c = 0.25 + s * 0.5 - (s ? 0 : over / 4), off = 0.12 + 0.06;
        add([X + 1.25 + u * 2.5, Y + 0.12 + rise * c + up[1] * off, z0 + dz * c + up[2] * off], [sl / 4 + (s ? 0 : over), 0.06, 1.25],
          { q: qd, mat: WOOD, kind: K.ROOF, tilt: 1, panel: 1, load: 25 });
      } break;
    }
    case 'desk': {
      const v = m.v || 0, px = X + 1.2 + (v % 2) * 2.4, pz = Z + 1.3 + ((v >> 1) % 2) * 2.3;
      if (v >= 4) add([X + 0.55 + (v - 4) * 1.9, Y + 0.9, Z + 0.42], [0.55, 0.9, 0.2], { kind: K.SHELF, ns: 2 });
      else add([px, Y + 0.38, pz], [0.75, 0.38, 0.4], { kind: K.DESK, ns: 2 });
      break;
    }
  }
  return out;
}

export function buildModel(members) {
  const els = [], joints = [], ignore = new Set(), mem = [];
  members.forEach((m, mi) => {
    const base = els.length, list = memberElements(m); mem.push({ first: base, n: list.length });
    for (const e of list) { e.member = mi; e.role = m.t; els.push(e); }
    list.forEach((e, i) => { if (e.chain === 1) { e.prev = base + i - 1; } });
  });
  // axis-aligned half extents in build frame
  for (const e of els) {
    const R = [qRot(e.q, [1, 0, 0]), qRot(e.q, [0, 1, 0]), qRot(e.q, [0, 0, 1])];
    e.R = R; e.b = [0, 1, 2].map(c => Math.abs(R[0][c]) * e.h[0] + Math.abs(R[1][c]) * e.h[1] + Math.abs(R[2][c]) * e.h[2]);
  }
  const n = els.length, order = els.map((_, i) => i).sort((p, q2) => (els[p].x[0] - els[p].b[0]) - (els[q2].x[0] - els[q2].b[0]));
  const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let s = 0; s < n; s++) {
    const a = order[s], A = els[a], amax = A.x[0] + A.b[0];
    for (let r = s + 1; r < n; r++) {
      const b = order[r], B = els[b]; if (B.x[0] - B.b[0] > amax + 0.05) break;
      if (A.fixed && B.fixed) continue;
      const o = [0, 0, 0]; let ok = true;
      for (let c = 0; c < 3; c++) { o[c] = Math.min(A.x[c] + A.b[c], B.x[c] + B.b[c]) - Math.max(A.x[c] - A.b[c], B.x[c] - B.b[c]); if (o[c] < -0.045) { ok = false; break; } }
      if (!ok) continue;
      if (A.tilt || B.tilt) { if (Math.min(...o) > 0.03) ignore.add(Math.min(a, b) * 8192 + Math.max(a, b)); continue; }
      let ax = o[0] < o[1] ? (o[0] < o[2] ? 0 : 2) : (o[1] < o[2] ? 1 : 2), deep = false;
      if (o[ax] > 0.055) { deep = true; ignore.add(Math.min(a, b) * 8192 + Math.max(a, b)); if (A.x[1] !== B.x[1]) ax = 1; }
      const t1 = (ax + 1) % 3, t2 = (ax + 2) % 3;
      if (o[t1] < 0.055 || o[t2] < 0.055) continue;
      if ((A.ns === 2 || B.ns === 2) && ax !== 1) continue;
      // cladding has a deflection gap at its head: it never props the structure above
      if (ax === 1) { const lo = A.x[1] < B.x[1] ? A : B, up = lo === A ? B : A; if (lo.ns && !up.ns) continue; }
      const p = [0, 1, 2].map(c => (Math.min(A.x[c] + A.b[c], B.x[c] + B.b[c]) + Math.max(A.x[c] - A.b[c], B.x[c] - B.b[c])) / 2);
      joints.push(mkJoint(els, a, b, p, AX[ax], AX[t1], AX[t2], o[t1], o[t2], deep ? 1.6 : 1));
    }
  }
  // chained and tied (inclined) members
  for (let i = 0; i < n; i++) {
    const e = els[i]; if (!e.tilt) continue;
    if (e.prev !== undefined) { const f = els[e.prev], p = [0, 1, 2].map(c => (e.x[c] + f.x[c]) / 2); joints.push(mkJoint(els, e.prev, i, p, e.R[0], e.R[1], e.R[2], e.h[1] * 2, e.h[2] * 2, 1)); }
    for (const end of e.ends || []) {
      if (!end) continue; const c = [];
      for (let j = 0; j < n; j++) {
        if (j === i || els[j].member === e.member && !els[j].grp || els[j].panel || els[j].ns) continue; const g = els[j];
        const d = Math.hypot(...[0, 1, 2].map(k => Math.max(0, Math.abs(end.p[k] - g.x[k]) - g.b[k])));
        if (d < end.r && !(g.tilt && !end.ridge)) c.push([d + (g.ns ? 0.3 : 0), j]);
      }
      c.sort((p, q2) => p[0] - q2[0]);
      for (const [, j] of c.slice(0, end.ridge ? 2 : 3)) { joints.push(mkJoint(els, i, j, end.p, e.R[0], e.R[1], e.R[2], Math.max(0.2, e.h[1] * 2), Math.max(0.12, Math.min(0.5, e.h[2] * 2)), 1)); ignore.add(Math.min(i, j) * 8192 + Math.max(i, j)); }
    }
    if (e.panel) for (let j = 0; j < n; j++) { // roof decking on rafters and adjoining deck panels
      const g = els[j]; if (j === i || !g.tilt || g.kind === K.STAIR || g.kind === K.BRACE) continue; if (g.panel && j < i) continue;
      const dl = [0, 1, 2].map(k => (g.x[0] - e.x[0]) * e.R[k][0] + (g.x[1] - e.x[1]) * e.R[k][1] + (g.x[2] - e.x[2]) * e.R[k][2]);
      if (Math.abs(g.R[0][1] - e.R[0][1]) > 0.01 || Math.abs(g.R[0][2] - e.R[0][2]) > 0.01) continue;
      if (!g.panel) { if (Math.abs(dl[1]) < 0.25 && Math.abs(dl[0]) < 0.3 && Math.abs(dl[2]) < 1.3) { const p = [0, 1, 2].map(k => (e.x[k] + dl[2] * e.R[2][k] - e.h[1] * e.R[1][k])); joints.push(mkJoint(els, i, j, p, e.R[1], e.R[2], e.R[0], 0.12, e.h[0] * 2, 1)); } }
      else if (Math.abs(dl[1]) < 0.05) {
        if (Math.abs(dl[2]) < 0.1 && Math.abs(dl[0]) < e.h[0] + g.h[0] + 0.1) joints.push(mkJoint(els, i, j, [0, 1, 2].map(k => (e.x[k] + g.x[k]) / 2), e.R[0], e.R[1], e.R[2], 0.1, 2.4, 0.5));
        else if (Math.abs(dl[0]) < 0.1 && Math.abs(dl[2]) < 2.6) joints.push(mkJoint(els, i, j, [0, 1, 2].map(k => (e.x[k] + g.x[k]) / 2), e.R[2], e.R[0], e.R[1], e.h[0] * 2, 0.1, 0.5));
      }
    }
  }
  return { els, joints, ignore, mem };
}

function mkJoint(els, a, b, p, n, t1, t2, w, h, f) {
  const A = els[a], B = els[b], dot = (u, v) => Math.abs(u[0] * v[0] + u[1] * v[1] + u[2] * v[2]);
  const side = E => { // material and section contribution of one side
    const M = MATS[E.mat], along = dot(E.R[0], n) > 0.9, L = Math.max(0.05, dot(E.R[0], n) * E.h[0] + dot(E.R[1], n) * E.h[1] + dot(E.R[2], n) * E.h[2]);
    const af = E.af < 1 ? (along ? E.af : 0.5 * E.af + 0.03) : 1, sf = E.sf < 1 ? (along ? E.sf : 0.6 * E.sf) : 1;
    return { M, L, af, sf };
  };
  const s1 = side(A), s2 = side(B);
  const ns = Math.max(A.ns, B.ns); let kf = ns === 2 ? 0.01 : A.kind === K.WINDOW || B.kind === K.WINDOW ? 0.0015 : ns ? 0.008 : 1; const cf = f * (A.member === B.member ? 1 : ns === 2 ? 0.05 : A.kind === K.WINDOW || B.kind === K.WINDOW ? 0.06 : ns ? 0.2 : 0.85);
  // beam ends are shear connections: full shear, flexible and weak in bending
  const pin = A.member !== B.member && (A.role === 'beam' || B.role === 'beam') && Math.abs(n[1]) < 0.5, mf = pin ? PARAM.conn : 1;
  // decks sit on beams without composite action, so the shear interface is flexible
  const deck = Math.abs(n[1]) > 0.9 && (A.load > 0) !== (B.load > 0) && (A.kind === K.IBEAM || B.kind === K.IBEAM || A.kind === K.TIMBER || B.kind === K.TIMBER || A.kind === K.BLOCK && B.kind === K.BLOCK && f === 1) ? 0.04 : 1;
  // precast deck units: good continuity inside a bay, only light ties between bays
  const tie = A.load > 0 && B.load > 0 && A.member !== B.member, ss = A.load > 0 && B.load > 0 ? (tie ? PARAM.tie : PARAM.slab) : 1; if (tie) kf *= 0.25;
  const Ar = w * h, I1 = w * h * h * h / 12, I2 = h * w * w * w / 12; // I1: bending about t1 (depth h along t2); I2: about t2
  const ser = (v1, v2) => 1 / (1 / v1 + 1 / v2);
  const E1 = s1.M.E / s1.L, E2 = s2.M.E / s2.L;
  if (f > 1) kf *= 0.06; // slab corner notched around a column: soft punching connection, beams carry most of the load
  const kn = ser(E1 * s1.af, E2 * s2.af) * Ar * kf, kt = kn * 0.36 * deck, kb = ser(E1 * s1.sf, E2 * s2.sf) * kf * (pin ? PARAM.ckb : 1);
  const cap = (k, sec) => Math.min(s1.M[k] * (sec ? s1.sf : s1.af), s2.M[k] * (sec ? s2.sf : s2.af)) * cf;
  const S1 = w * h * h / 6, S2 = h * w * w / 6;
  return { a, b, p, n, t1, t2, k: [kn, kt, kt, kb * 0.4 * (I1 + I2), kb * I1, kb * I2],
    c: [cap('fc') * Ar, cap('ft') * Ar, cap('fv') * Ar / 1.5, cap('fv', 1) * (S1 + S2) * 0.9, cap('fb', 1) * S1 * mf * ss, cap('fb', 1) * S2 * mf * ss],
    mu: pin ? Math.min(6, s1.M.mu * 1.2, s2.M.mu * 1.2) : Math.min(s1.M.mu, s2.M.mu), area: Ar, mat: s1.M.mu < s2.M.mu ? A.mat : B.mat };
}

// ---------- presets ----------
function frame(o) {
  const L = [], { i0, j0, nx: bx, nz: bz, lv, col, beam, slab, facade } = o;
  for (let i = 0; i <= bx; i++) for (let j = 0; j <= bz; j++) {
    L.push({ t: 'footing', i: i0 + i, j: j0 + j, k: 0, m: 0 });
    for (let k = 0; k < lv; k++) L.push({ t: 'column', i: i0 + i, j: j0 + j, k, m: col(k, i, j) });
  }
  for (let i = 0; i < bx; i++) for (let j = 0; j < bz; j++) {
    L.push({ t: 'grade', i: i0 + i, j: j0 + j, k: 0, m: 0 });
    for (let k = 1; k <= lv; k++) {
      if (k === lv && o.noTop) continue;
      const st = o.stair && o.stair[0] === i && o.stair[1] === j;
      L.push({ t: 'slab', i: i0 + i, j: j0 + j, k, m: slab(k), v: st && k < lv ? 1 : 0, roof: k === lv ? 1 : 0 });
      if (st && k <= lv - 1) L.push({ t: 'stairs', i: i0 + i, j: j0 + j, k: k - 1, m: o.stairMat || 0 });
    }
  }
  for (let k = 0; k < lv; k++) {
    for (let i = 0; i < bx; i++) for (let j = 0; j <= bz; j++) L.push({ t: 'beam', i: i0 + i, j: j0 + j, k, a: 0, m: beam(k) });
    for (let i = 0; i <= bx; i++) for (let j = 0; j < bz; j++) L.push({ t: 'beam', i: i0 + i, j: j0 + j, k, a: 1, m: beam(k) });
    for (let i = 0; i < bx; i++) for (const j of [0, bz]) facade(L, k, i0 + i, j0 + j, 0, i, j);
    for (let j = 0; j < bz; j++) for (const i of [0, bx]) facade(L, k, i0 + i, j0 + j, 1, i, j);
  }
  return L;
}
export const PRESETS = {
  midrise: {
    name: 'Civic block', note: '5 storeys. Concrete frame below, steel above, timber roof storey.',
    make() {
      const o = { i0: 1, j0: 1, nx: 4, nz: 2, lv: 5, stair: [1, 0], col: k => k < 2 ? CONCRETE : STEEL, beam: k => k === 4 ? WOOD : STEEL, slab: () => CONCRETE, noTop: true,
        facade: (L, k, i, j, a, r, s) => {
          if (k === 0 && a === 0) L.push({ t: 'shop', i, j, k, a, m: GLASS });
          else if (a === 1 && s === 0 && k < 4) L.push({ t: 'wall', i, j, k, a, m: BRICK });
          else L.push({ t: 'window', i, j, k, a, m: k === 4 ? WOOD : BRICK });
        } };
      const L = frame(o);
      for (const m of L) if (m.t === 'column' && m.k === 4) m.m = WOOD;
      for (let k = 0; k < 4; k++) { L.push({ t: 'wall', i: 2, j: 1, k, a: 1, m: CONCRETE }, { t: 'wall', i: 3, j: 1, k, a: 1, m: CONCRETE }); }
      for (let k = 1; k < 4; k++) L.push({ t: 'wall', i: 3, j: 2, k, a: 0, m: WOOD });
      for (let i = 1; i < 5; i++) L.push({ t: 'roof', i, j: 1, k: 5, m: WOOD, v: 0 }, { t: 'roof', i, j: 2, k: 5, m: WOOD, v: 1 });
      for (let k = 0; k < 5; k++) for (const [i, j, v] of [[1, 2, 0], [2, 2, 3], [3, 2, 1], [4, 1, 0], [4, 1, 3], [4, 2, 4], [1, 1, 1], [2, 2, 2]]) if ((k * 3 + i + v) % 3 !== 0) L.push({ t: 'desk', i, j, k, v, m: WOOD });
      return L;
    }
  },
  tower: {
    name: 'Steel tower', note: '9 storeys. Braced steel frame around a stair core.',
    make() {
      const L = frame({ i0: 2, j0: 1, nx: 2, nz: 2, lv: 9, stair: [0, 0], stairMat: STEEL, col: () => STEEL, beam: () => STEEL, slab: () => CONCRETE,
        facade: (L, k, i, j, a) => L.push({ t: k === 0 || a === 0 ? 'shop' : 'window', i, j, k, a, m: k === 0 || a === 0 ? GLASS : CONCRETE }) });
      for (let k = 0; k < 9; k++) { L.push({ t: 'brace', i: 3, j: 1, k, a: 1, m: STEEL, v: k % 2 }, { t: 'brace', i: 3, j: 2, k, a: 0, m: STEEL, v: k % 2 }); if (k < 3) L.push({ t: 'wall', i: 3, j: 2, k, a: 1, m: CONCRETE }); }
      for (let i = 2; i < 4; i++) L.push({ t: 'parapet', i, j: 1, k: 9, a: 0, m: CONCRETE }, { t: 'parapet', i, j: 3, k: 9, a: 0, m: CONCRETE });
      for (let j = 1; j < 3; j++) L.push({ t: 'parapet', i: 2, j, k: 9, a: 1, m: CONCRETE }, { t: 'parapet', i: 4, j, k: 9, a: 1, m: CONCRETE });
      return L;
    }
  },
  timber: {
    name: 'Timber house', note: '2 storeys. Glulam frame, panel floors and a pitched roof.',
    make() {
      const L = frame({ i0: 1, j0: 1, nx: 3, nz: 2, lv: 2, stair: [1, 0], noTop: true, col: () => WOOD, beam: () => WOOD, slab: () => WOOD,
        facade: (L, k, i, j, a, r) => L.push(k === 0 && r === 1 && a === 0 ? { t: 'shop', i, j, k, a, m: GLASS } : { t: a && k === 0 ? 'wall' : 'window', i, j, k, a, m: WOOD }) });
      for (let i = 1; i < 4; i++) L.push({ t: 'roof', i, j: 1, k: 2, m: WOOD, v: 0 }, { t: 'roof', i, j: 2, k: 2, m: WOOD, v: 1 });
      L.push({ t: 'wall', i: 2, j: 1, k: 0, a: 1, m: WOOD }, { t: 'wall', i: 3, j: 2, k: 0, a: 1, m: WOOD });
      for (const [i, j, k, v] of [[1, 1, 0, 0], [3, 1, 0, 3], [3, 2, 1, 1], [1, 2, 1, 4], [1, 2, 0, 2]]) L.push({ t: 'desk', i, j, k, v, m: WOOD });
      return L;
    }
  },
  carpark: {
    name: 'Concrete deck', note: '3 storeys. Open concrete frame with few alternate load paths.',
    make() {
      const L = frame({ i0: 0, j0: 0, nx: 6, nz: 3, lv: 3, stair: [0, 0], col: () => CONCRETE, beam: () => CONCRETE, slab: () => CONCRETE, facade: () => {} });
      for (let i = 0; i < 6; i++) L.push({ t: 'parapet', i, j: 0, k: 3, a: 0, m: CONCRETE }, { t: 'parapet', i, j: 3, k: 3, a: 0, m: CONCRETE }, { t: 'parapet', i, j: 0, k: 1, a: 0, m: CONCRETE }, { t: 'parapet', i, j: 0, k: 2, a: 0, m: CONCRETE });
      return L;
    }
  },
  empty: { name: 'Empty lot', note: 'Foundations only. Build your own.', make() { const L = []; for (let i = 1; i <= 4; i++) for (let j = 1; j <= 3; j++) { L.push({ t: 'footing', i, j, k: 0, m: 0 }); if (i < 4 && j < 3) L.push({ t: 'grade', i, j, k: 0, m: 0 }); } return L; } },
};
