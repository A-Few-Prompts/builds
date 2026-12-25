// The creature itself: lofted shell plates over a machined chassis, sleeve muscles and pistons.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { DIM } from './sim.js';

const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q = THREE.Quaternion, PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
//            colour          metal rough coat glow
const MAT = {
  shell: [[0.70, 0.62, 0.48], 0, 0.42, 0.75, 0], shellDark: [[0.052, 0.058, 0.062], 0, 0.42, 0.6, 0], accent: [[0.46, 0.105, 0.03], 0, 0.42, 0.7, 0],
  steel: [[0.46, 0.45, 0.43], 1, 0.34, 0, 0], gun: [[0.115, 0.118, 0.125], 0.9, 0.46, 0, 0], brass: [[0.62, 0.38, 0.16], 1, 0.34, 0, 0], chrome: [[0.78, 0.77, 0.75], 1, 0.13, 0, 0],
  rubber: [[0.022, 0.022, 0.024], 0, 0.74, 0, 0], flesh: [[0.20, 0.028, 0.020], 0, 0.5, 0.35, 0], lens: [[0.95, 0.34, 0.04], 0, 0.1, 1, 1.5], glow: [[1.0, 0.45, 0.10], 0, 0.3, 0, 3.4],
};
function finish(g, mat, dirt = 0, shade = null) {
  g = g.index ? g : mergeVertices(g); if (g.attributes.uv) g.deleteAttribute('uv'); const n = g.attributes.position.count, [c, m, r, k, e] = MAT[mat], col = new Float32Array(n * 3), pbr = new Float32Array(n * 4), d = new Float32Array(n), s = shade || g.userData.shade;
  for (let i = 0; i < n; i++) { const f = s ? s[i] : 1; col[i * 3] = c[0] * f; col[i * 3 + 1] = c[1] * f; col[i * 3 + 2] = c[2] * f; pbr.set([m, f < 0.7 ? lerp(0.85, r, f) : r, k * f, e], i * 4); d[i] = typeof dirt === 'function' ? dirt(g.attributes.position.getZ(i), g.attributes.position.getY(i)) : dirt; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aPBR', new THREE.BufferAttribute(pbr, 4)); g.setAttribute('aDirt', new THREE.BufferAttribute(d, 1)); g.userData = {}; return g;
}
const merge = a => mergeGeometries(a.map(g => { g.morphAttributes = {}; return g; }));
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.applyMatrix4(new M4().compose(new V3(x, y, z), new Q().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(1, 1, 1))); return g; };
const cyl = (r0, r1, h, n = 24) => new THREE.CylinderGeometry(r0, r1, h, n);
const rbox = (w, h, d, r = 0.008) => new RoundedBoxGeometry(w, h, d, 3, r);
const lathe = (p, n = 28) => new THREE.LatheGeometry(p.map(a => new THREE.Vector2(a[0], a[1])), n);
const barrel = (r, w, ax = 'x') => { const g = lathe([[0, -w / 2], [r * 0.72, -w / 2], [r * 0.78, -w / 2 + 0.006], [r * 0.8, -w / 2 + 0.014], [r * 0.95, -w / 2 + 0.016], [r, -w / 2 + 0.022], [r, w / 2 - 0.022], [r * 0.95, w / 2 - 0.016], [r * 0.8, w / 2 - 0.014], [r * 0.78, w / 2 - 0.006], [r * 0.72, w / 2], [0, w / 2]], 32); return ax === 'x' ? g.rotateZ(PI / 2) : ax === 'z' ? g.rotateX(PI / 2) : g; };
const tube = (pts, r, n = 24, k = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), n, r, k);

/** Closed superellipse skin through a list of cross-sections {z, y, w, h, b, e}: b is the lower half height. */
function section(S, t) { const n = S.length - 1, f = clamp(t, 0, 1) * n, i = Math.min(n - 1, f | 0), u = f - i, o = {}; for (const k of ['z', 'y', 'w', 'h', 'b', 'e']) { const g = j => { const s = S[clamp(j, 0, n)]; return k === 'b' ? (s.b ?? s.h) : k === 'e' ? (s.e ?? 2) : (s[k] ?? 0); }, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); o[k] = 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); } return o; }
const sp = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), 2 / e);
function hull(S, nz = 24, na = 32) {
  const pos = [], idx = []; for (let i = 0; i <= nz; i++) { const s = section(S, i / nz); for (let a = 0; a < na; a++) { const t = a / na * 2 * PI, c = Math.cos(t), q = Math.sin(t); pos.push(Math.max(0.0005, s.w) * sp(c, s.e), s.y + (q > 0 ? s.h : s.b) * sp(q, s.e), s.z); } }
  for (let i = 0; i < nz; i++) for (let a = 0; a < na; a++) { const b = (a + 1) % na, p = i * na + a, q = i * na + b; idx.push(p, q, p + na, q, q + na, p + na); }
  for (const e of [0, nz]) { const s = section(S, e / nz), c = pos.length / 3; pos.push(0, s.y, s.z); for (let a = 0; a < na; a++) { const p = e * na + a, q = e * na + (a + 1) % na; e ? idx.push(p, q, c) : idx.push(q, p, c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (S[S.length - 1].z < S[0].z) idx.reverse(); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Open curved plate with real thickness, rounded rims, engraved grooves and an optional dorsal keel. */
function plate(S, { a0 = -8, a1 = 188, t = 0.018, nz = 34, na = 64, grooves = [], rings = [], keel = 0, notch = 0 } = {}) {
  nz = Math.max(4, Math.round(nz * 0.68)); na = Math.round(na * 0.375) * 2; const R = 3, prof = []; for (let i = 0; i <= na; i++) prof.push([i / na, 1]); for (let i = 1; i < R; i++) prof.push([1, 1 - i / R, 1]); for (let i = na; i >= 0; i -= 2) prof.push([i / na, 0]); for (let i = 1; i < R; i++) prof.push([0, i / R, -1]);
  const m = prof.length, pos = [], idx = [], shade = [], stations = []; for (let i = 0; i <= nz; i++) stations.push(i / nz); const L = Math.abs(S[S.length - 1].z - S[0].z), et = t * 0.5 / L, zs = [0, et * 0.35, et, ...stations.slice(1, -1), 1 - et, 1 - et * 0.35, 1];
  for (const u of zs) {
    const s = section(S, u), endD = Math.min(u, 1 - u) * L, er = Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, endD / (t * 0.5))) ** 2));
    for (const [v, side, rim] of prof) {
      let A = lerp(a0, a1, v); if (notch) { const k = notch * Math.pow(Math.abs(Math.sin(u * PI)), 1.5); A = lerp(a0 + k, a1 - k, v); } const T = A * PI / 180, c = Math.cos(T), q = Math.sin(T); let g = 0, sh = 1;
      for (const gr of grooves) { const d = Math.exp(-(((A - gr) / 1.7) ** 2)); g += d * t * 0.42; sh = Math.min(sh, 1 - d * 0.72); } for (const r of rings) { const d = Math.exp(-(((u - r) * L / 0.0045) ** 2)); g += d * t * 0.42; sh = Math.min(sh, 1 - d * 0.72); }
      const e = side === 1 ? 1 : side, off = t * ((e - 0.5) * (0.25 + 0.75 * er)) - (e > 0.5 ? g : 0) + (keel ? keel * Math.exp(-(((A - 90) / 5.5) ** 2)) * Math.sin(PI * clamp(u, 0.02, 0.98)) ** 0.6 : 0); let bulge = 0; if (rim) bulge = rim * Math.sin(side * PI) * t * 0.35;
      const w = s.w + off, h = (q > 0 ? s.h : s.b) + off, tx = -Math.sin(T) * bulge, ty = Math.cos(T) * bulge; pos.push(w * sp(c, s.e) + tx, s.y + h * sp(q, s.e) + ty, s.z); shade.push(side < 0.5 ? 0.35 : sh);
    }
  }
  const flip = S[S.length - 1].z < S[0].z; for (let i = 0; i < zs.length - 1; i++) for (let a = 0; a < m; a++) { const b = (a + 1) % m, p = i * m + a, q = i * m + b; flip ? idx.push(p, p + m, q, q, p + m, q + m) : idx.push(p, q, p + m, q, q + m, p + m); }
  for (const e of [0, zs.length - 1]) for (let a = 0; a < na; a += 2) { const o = e * m, inn = k => o + na + R + (na - k) / 2, p = o + a, p1 = o + a + 1, p2 = o + a + 2, r = inn(a), r2 = inn(a + 2), f = (e === 0) !== flip; f ? idx.push(p, r, p1, p1, r, r2, p1, r2, p2) : idx.push(p, p1, r, p1, r2, r, p1, p2, r2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.userData.shade = shade; return g;
}
const bolts = (list, r = 0.008, h = 0.008) => list.map(([x, y, z, nx = 0, ny = 1, nz = 0]) => { const g = new THREE.CylinderGeometry(r, r * 1.12, h, 6); g.applyQuaternion(new Q().setFromUnitVectors(new V3(0, 1, 0), new V3(nx, ny, nz).normalize())); return finish(at(g, x, y, z), 'steel'); });

// ---- leg segments: +Z along the bone, +Y on the outside of the bend ----
const dl = (a, b) => (z => clamp((z - a) / (b - a), 0, 1));
function coxaGeo() {
  const L = DIM.coxa; return merge([
    finish(barrel(0.088, 0.17, 'y'), 'gun'), finish(at(lathe([[0.06, -0.03], [0.097, -0.03], [0.1, -0.022], [0.1, 0.022], [0.097, 0.03], [0.06, 0.03]], 36), 0, 0.035, 0), 'brass'), finish(at(cyl(0.05, 0.062, 0.03), 0, 0.095, 0), 'steel'), finish(at(cyl(0.05, 0.05, 0.03), 0, -0.095, 0), 'steel'),
    ...[-1, 1].flatMap(s => [finish(at(rbox(0.022, 0.105, L + 0.05, 0.01), s * 0.062, 0, L * 0.6), 'shellDark'), finish(at(cyl(0.05, 0.05, 0.02, 28).rotateZ(PI / 2), s * 0.078, 0, L), 'steel'), finish(at(cyl(0.024, 0.024, 0.03, 6).rotateZ(PI / 2), s * 0.083, 0, L), 'brass')]),
    finish(plate([{ z: 0.03, y: 0.03, w: 0.085, h: 0.075, e: 2.4 }, { z: 0.1, y: 0.04, w: 0.082, h: 0.066, e: 2.4 }, { z: 0.165, y: 0.045, w: 0.074, h: 0.045, e: 2.4 }], { a0: 12, a1: 168, t: 0.012, nz: 10, na: 32 }), 'shell'),
    finish(tube([[0.05, 0.07, -0.03], [0.075, 0.09, 0.06], [0.05, 0.075, 0.16]], 0.009), 'rubber'), finish(tube([[-0.05, 0.07, -0.03], [-0.075, 0.09, 0.06], [-0.05, 0.075, 0.16]], 0.009), 'rubber'),
  ]);
}
function femurGeo() {
  const L = DIM.femur; return merge([
    finish(barrel(0.05, 0.11), 'gun'), finish(hull([{ z: 0, y: 0, w: 0.032, h: 0.045, e: 3 }, { z: 0.14, y: 0.004, w: 0.036, h: 0.052, e: 3 }, { z: 0.36, y: 0.004, w: 0.03, h: 0.042, e: 3 }, { z: L, y: 0, w: 0.026, h: 0.036, e: 3 }]), 'gun'),
    finish(plate([{ z: 0.075, y: 0.012, w: 0.062, h: 0.062, e: 2.3 }, { z: 0.16, y: 0.02, w: 0.088, h: 0.088, e: 2.25 }, { z: 0.3, y: 0.018, w: 0.08, h: 0.08, e: 2.25 }, { z: 0.44, y: 0.012, w: 0.063, h: 0.064, e: 2.25 }, { z: 0.555, y: 0.012, w: 0.056, h: 0.058, e: 2.3 }], { a0: -22, a1: 202, t: 0.011, grooves: [58, 122], rings: [0.2, 0.8], keel: 0.008, notch: 16, nz: 40 }), 'shell'),
    finish(plate([{ z: 0.47, y: 0.012, w: 0.066, h: 0.068, e: 2.3 }, { z: 0.505, y: 0.012, w: 0.064, h: 0.066, e: 2.3 }], { a0: 0, a1: 180, t: 0.008, nz: 4, na: 32 }), 'accent'),
    ...[-1, 1].flatMap(s => [finish(at(rbox(0.014, 0.062, 0.13, 0.007), s * 0.05, 0, L - 0.04), 'shellDark'), finish(at(cyl(0.041, 0.041, 0.014, 28).rotateZ(PI / 2), s * 0.06, 0, L), 'steel'), finish(at(cyl(0.02, 0.02, 0.026, 6).rotateZ(PI / 2), s * 0.063, 0, L), 'brass')]),
    ...bolts([[0.052, 0.088, 0.13, 0.55, 0.8], [-0.052, 0.088, 0.13, -0.55, 0.8], [0.042, 0.062, 0.52, 0.6, 0.8], [-0.042, 0.062, 0.52, -0.6, 0.8]], 0.007),
    finish(tube([[0.035, -0.02, 0.04], [0.055, -0.045, 0.2], [0.05, -0.04, 0.42], [0.035, -0.01, L - 0.02]], 0.007, 30), 'rubber'),
  ]);
}
function tibiaGeo() {
  const L = DIM.tibia, d = z => 0.05 + 0.55 * dl(0.25, 0.74)(z); return merge([
    finish(barrel(0.046, 0.088), 'gun'), finish(hull([{ z: -0.02, y: 0, w: 0.026, h: 0.04, e: 3 }, { z: 0.16, y: 0, w: 0.028, h: 0.04, e: 2.6 }, { z: 0.5, y: 0, w: 0.02, h: 0.027, e: 2.4 }, { z: L - 0.02, y: 0, w: 0.019, h: 0.022, e: 2.4 }], 30, 24), 'gun', d),
    finish(plate([{ z: 0.055, y: 0.0, w: 0.05, h: 0.056, e: 2.2 }, { z: 0.15, y: 0.006, w: 0.063, h: 0.074, e: 2.15 }, { z: 0.34, y: 0.004, w: 0.05, h: 0.057, e: 2.15 }, { z: 0.54, y: 0.002, w: 0.036, h: 0.04, e: 2.1 }, { z: 0.66, y: 0.002, w: 0.032, h: 0.034, e: 2.1 }], { a0: -35, a1: 215, t: 0.009, grooves: [62, 118], rings: [0.16, 0.7], keel: 0.01, notch: 24, nz: 44 }), 'shell', z => 0.6 * dl(0.36, 0.68)(z)),
    ...[0.24, 0.33, 0.42, 0.51].flatMap((z, i) => [-1, 1].map(s => finish(at(new THREE.ConeGeometry(0.0085, 0.062 - i * 0.008, 10), s * 0.024, -0.042 + i * 0.004, z, PI - 0.9, 0, s * 0.35), 'shellDark', 0.2))),
    finish(barrel(0.034, 0.066), 'steel').translate(0, 0, L), ...[-1, 1].map(s => finish(at(cyl(0.014, 0.014, 0.02, 6).rotateZ(PI / 2), s * 0.036, 0, L), 'brass', 0.2)), finish(at(rbox(0.03, 0.03, 0.04), 0, -0.036, 0.42), 'steel', 0.2),
    finish(tube([[-0.02, 0.0, 0.02], [-0.045, -0.03, 0.12], [-0.032, -0.03, 0.4], [-0.022, 0, L - 0.03]], 0.006, 30), 'rubber', 0.2),
  ]);
}
function tarsusGeo() {
  const L = DIM.tarsus, bel = []; for (let i = 0; i <= 28; i++) bel.push([0.026 + 0.007 * Math.cos(i * PI / 2), i / 28 * 0.1]); const helix = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * 2 * PI * 6.5; helix.push([Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0.175 + i / 90 * 0.1]); }
  return merge([finish(hull([{ z: -0.01, y: 0, w: 0.02, h: 0.03, e: 3 }, { z: 0.06, y: 0, w: 0.026, h: 0.032, e: 2.6 }, { z: 0.075, y: 0, w: 0.026, h: 0.028, e: 2 }], 10, 24), 'shellDark', 0.45), finish(lathe(bel, 24).rotateX(PI / 2).translate(0, 0, 0.07), 'rubber', 0.5), finish(at(cyl(0.017, 0.015, L - 0.06, 20).rotateX(PI / 2), 0, 0, 0.06 + (L - 0.06) / 2), 'chrome', 0.15),
    finish(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix.map(p => new V3(...p))), 180, 0.0045, 6), 'steel', 0.4), finish(at(cyl(0.032, 0.032, 0.012, 24).rotateX(PI / 2), 0, 0, 0.172), 'steel', 0.4), finish(at(cyl(0.034, 0.026, 0.022, 24).rotateX(PI / 2), 0, 0, 0.288), 'steel', 0.5), finish(new THREE.SphereGeometry(0.029, 24, 16).translate(0, 0, L), 'steel', 0.4)]);
}
const footGeo = () => merge([finish(lathe([[0, -0.045], [0.046, -0.045], [0.056, -0.04], [0.058, -0.03], [0.05, -0.016], [0.036, -0.004], [0.034, 0.006], [0.0, 0.006]].map(p => p), 30), 'rubber', 0.75), finish(lathe([[0.031, -0.006], [0.043, -0.012], [0.045, -0.004], [0.036, 0.01], [0.031, 0.01]], 30), 'steel', 0.45)]);
const toeGeo = () => merge([finish(at(cyl(0.013, 0.013, 0.034, 16).rotateZ(PI / 2), 0, 0, 0), 'steel', 0.5), finish(hull([{ z: -0.004, y: 0, w: 0.012, h: 0.012, e: 2.4 }, { z: 0.035, y: 0.012, w: 0.014, h: 0.013, e: 2.4 }, { z: 0.075, y: 0.004, w: 0.012, h: 0.011, e: 2.3 }, { z: 0.115, y: -0.016, w: 0.0035, h: 0.004, e: 2 }], 16, 16), 'shell', 0.62)]);

// ---- body ----
const TH = { front: [{ z: 0.3, y: 0.0, w: 0.285, h: 0.2, e: 2.2 }, { z: 0.42, y: 0.0, w: 0.292, h: 0.205, e: 2.2 }, { z: 0.6, y: -0.01, w: 0.24, h: 0.175, e: 2.2 }, { z: 0.74, y: -0.025, w: 0.175, h: 0.14, e: 2.2 }],
  mid: [{ z: -0.18, y: 0.0, w: 0.305, h: 0.225, e: 2.2 }, { z: -0.04, y: 0.0, w: 0.31, h: 0.228, e: 2.2 }, { z: 0.16, y: 0, w: 0.285, h: 0.205, e: 2.2 }, { z: 0.35, y: -0.005, w: 0.255, h: 0.176, e: 2.2 }],
  rear: [{ z: -0.7, y: 0.0, w: 0.235, h: 0.18, e: 2.15 }, { z: -0.54, y: 0.0, w: 0.28, h: 0.212, e: 2.2 }, { z: -0.32, y: 0, w: 0.285, h: 0.21, e: 2.2 }, { z: -0.12, y: -0.005, w: 0.265, h: 0.186, e: 2.2 }] };
function thoraxGeo(mounts) {
  const a = [finish(hull([{ z: -0.66, y: -0.05, w: 0.11, h: 0.1, b: 0.07, e: 2.6 }, { z: -0.5, y: -0.05, w: 0.19, h: 0.16, b: 0.12, e: 2.8 }, { z: 0, y: -0.05, w: 0.215, h: 0.17, b: 0.145, e: 2.8 }, { z: 0.5, y: -0.05, w: 0.18, h: 0.15, b: 0.12, e: 2.8 }, { z: 0.7, y: -0.05, w: 0.1, h: 0.1, b: 0.07, e: 2.6 }], 36, 40), 'gun', z => 0.12)];
  const o = { grooves: [48, 132, 70, 110], keel: 0.02, t: 0.02, na: 96 };
  a.push(finish(plate(TH.front, { ...o, a0: -4, a1: 184, rings: [0.2] }), 'shell'), finish(plate(TH.mid, { ...o, a0: 2, a1: 178, rings: [0.22] }), 'shell'), finish(plate(TH.rear, { ...o, a0: 0, a1: 180, rings: [0.2, 0.75] }), 'shell'));
  a.push(finish(plate([{ z: 0.325, y: 0, w: 0.299, h: 0.214, e: 2.2 }, { z: 0.36, y: 0, w: 0.301, h: 0.216, e: 2.2 }], { a0: 20, a1: 160, t: 0.008, nz: 4 }), 'accent'));
  for (const m of mounts) { const s = Math.sign(m.x); a.push(finish(at(lathe([[0.06, -0.1], [0.108, -0.1], [0.114, -0.092], [0.114, -0.062], [0.104, -0.055], [0.1, -0.055]], 36), m.x, m.y, m.z), 'shellDark', 0.12), finish(at(lathe([[0.1, 0.066], [0.112, 0.068], [0.116, 0.078], [0.11, 0.092], [0.06, 0.096]], 36), m.x, m.y, m.z), 'steel'), finish(at(rbox(0.16, 0.03, 0.15, 0.012), m.x - s * 0.08, m.y - 0.08, m.z), 'gun', 0.12), finish(at(rbox(0.16, 0.03, 0.13, 0.012), m.x - s * 0.08, m.y + 0.085, m.z), 'gun')); for (let i = 0; i < 8; i++) { const t = i / 8 * 2 * PI; a.push(...bolts([[m.x + Math.cos(t) * 0.095, m.y + 0.093, m.z + Math.sin(t) * 0.095]], 0.007)); } }
  for (const s of [-1, 1]) {
    for (const [z0, z1] of [[0.38, 0.1], [-0.1, -0.38]]) { for (let k = 0; k < 3; k++) a.push(finish(tube([[s * 0.2, -0.02 - k * 0.032, z0], [s * (0.245 + 0.012 * (k === 1)), -0.01 - k * 0.036, (z0 + z1) / 2], [s * 0.2, -0.02 - k * 0.032, z1]], 0.017, 20, 10), 'flesh')); a.push(finish(at(rbox(0.012, 0.09, 0.02), s * 0.24, -0.045, (z0 + z1) / 2), 'steel')); }
    a.push(finish(tube([[s * 0.12, 0.1, 0.62], [s * 0.16, 0.06, 0.7], [s * 0.1, 0.02, 0.8]], 0.011), 'rubber'), finish(tube([[s * 0.08, -0.02, 0.62], [s * 0.13, -0.05, 0.72], [s * 0.07, -0.05, 0.82]], 0.013), 'flesh'));
    for (let i = 0; i < 3; i++) a.push(finish(at(new THREE.CapsuleGeometry(0.0085, 0.028, 4, 10), s * (0.301 - i * 0.004), 0.078, -0.11 - i * 0.05 - 0.02, 0, 0, s * 0.35 + 0), 'glow'));
    a.push(...bolts([[s * 0.262, 0.105, 0.5, s, 0.6], [s * 0.291, 0.112, 0.2, s, 0.6], [s * 0.283, 0.115, -0.45, s, 0.6], [s * 0.281, 0.112, -0.24, s, 0.6]], 0.01, 0.01));
  }
  for (let i = 0; i < 5; i++) a.push(finish(at(rbox(0.2, 0.012, 0.03, 0.005), 0, -0.198 + Math.abs(i - 2) * 0.004, (i - 2) * 0.13), 'steel', 0.25)); a.push(finish(at(cyl(0.05, 0.06, 0.03, 28), 0, -0.2, 0.0), 'brass', 0.2));
  return merge(a);
}
function headGeo() { // origin at the neck pivot
  const a = [finish(lathe([...Array(25)].map((_, i) => [0.085 - 0.01 * Math.cos(i * PI / 2) - i * 0.0009, i / 24 * 0.12]), 28).rotateX(PI / 2).translate(0, 0, -0.05), 'rubber'),
    finish(hull([{ z: 0.03, y: -0.02, w: 0.09, h: 0.07, b: 0.06, e: 2.6 }, { z: 0.12, y: -0.03, w: 0.13, h: 0.085, b: 0.07, e: 2.6 }, { z: 0.25, y: -0.045, w: 0.1, h: 0.06, b: 0.055, e: 2.6 }, { z: 0.33, y: -0.055, w: 0.05, h: 0.035, b: 0.035, e: 2.4 }], 20, 32), 'gun'),
    finish(plate([{ z: 0.02, y: -0.01, w: 0.125, h: 0.105, e: 2.2 }, { z: 0.11, y: -0.015, w: 0.158, h: 0.12, e: 2.2 }, { z: 0.22, y: -0.03, w: 0.128, h: 0.1, e: 2.2 }, { z: 0.345, y: -0.055, w: 0.06, h: 0.055, e: 2.1 }], { a0: 22, a1: 158, t: 0.014, grooves: [66, 114], rings: [0.3], keel: 0.014, na: 64 }), 'shell'),
    finish(plate([{ z: 0.3, y: -0.05, w: 0.082, h: 0.07, e: 2.2 }, { z: 0.35, y: -0.055, w: 0.062, h: 0.056, e: 2.1 }], { a0: 30, a1: 150, t: 0.006, nz: 4, na: 32 }), 'accent')];
  for (const s of [-1, 1]) {
    const e = new THREE.SphereGeometry(0.052, 36, 24).scale(0.72, 0.95, 1.25); a.push(finish(at(e, s * 0.116, -0.004, 0.185, 0.1, s * -0.3, s * 0.2), 'lens')); a.push(finish(at(new THREE.TorusGeometry(0.056, 0.009, 12, 40).scale(1.25, 0.98, 1).rotateY(PI / 2), s * 0.122, -0.003, 0.186, 0.1, s * -0.3, s * 0.2), 'shellDark'));
    for (let i = 0; i < 2; i++) a.push(finish(new THREE.SphereGeometry(0.013 - i * 0.003, 16, 12).translate(s * (0.03 + i * 0.026), 0.032 - i * 0.004, 0.318 - i * 0.016), 'lens'));
    a.push(finish(at(cyl(0.017, 0.022, 0.04, 16), s * 0.072, 0.06, 0.25, 0.9, 0, -s * 0.3), 'brass')); for (let k = 0; k < 2; k++) a.push(finish(tube([[s * 0.04, -0.09, 0.05 + k * 0.02], [s * 0.095, -0.1, 0.14], [s * 0.06, -0.085, 0.26 - k * 0.03]], 0.011), 'flesh'));
  } return merge(a);
}
const mandibleGeo = () => { const c = new THREE.CatmullRomCurve3([[0, 0, 0], [0.045, -0.006, 0.055], [0.052, -0.012, 0.115], [0.012, -0.018, 0.17]].map(p => new V3(...p))), g = new THREE.TubeGeometry(c, 26, 1, 14), p = g.attributes.position, q = new V3(); for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 15) / 26, o = c.getPointAt(k); q.fromBufferAttribute(p, i).sub(o).multiplyScalar(lerp(0.02, 0.0025, Math.pow(k, 1.3))); q.y *= 1.35; p.setXYZ(i, o.x + q.x, o.y + q.y, o.z + q.z); } g.computeVertexNormals(); return merge([finish(g, 'shellDark'), finish(barrel(0.02, 0.05, 'y'), 'steel'), ...[0.35, 0.5, 0.64].map(k => { const o = c.getPointAt(k); return finish(at(new THREE.ConeGeometry(0.006, 0.022, 8), o.x - 0.016, o.y, o.z, 0, 0, PI / 2), 'shellDark'); })]); };
const AB = [[0.225, 0.18, 0.17], [0.27, 0.215, 0.2], [0.272, 0.21, 0.2], [0.22, 0.17, 0.18], [0.145, 0.115, 0.2]];
function abdomenGeo(i) { // origin at the front hinge, runs toward -Z
  const [w, h, L] = AB[i], n = AB[i + 1] || [0.05, 0.045]; const a = [finish(hull([{ z: 0.05, y: -0.01, w: w * 0.62, h: h * 0.62, b: h * 0.5, e: 2.2 }, { z: -L * 0.5, y: -0.01, w: w * 0.84, h: h * 0.86, b: h * 0.68, e: 2.2 }, { z: -L - 0.02, y: -0.01, w: n[0] * 0.7, h: n[1] * 0.7, b: n[1] * 0.55, e: 2.2 }], 14, 32), i % 2 ? 'rubber' : 'rubber'),
    finish(plate([{ z: 0.035, y: 0, w: w * 0.92, h: h * 0.9, e: 2.15 }, { z: -L * 0.45, y: 0, w, h, e: 2.15 }, { z: -L - 0.03, y: 0, w: (i < 4 ? w * 1.0 : 0.075), h: (i < 4 ? h * 1.0 : 0.07), e: 2.15 }], { a0: i < 4 ? 2 : -20, a1: i < 4 ? 178 : 200, t: 0.017, grooves: [48, 132, 70, 110], rings: [0.8], keel: 0.017, nz: 20, na: 80 }), 'shell'),
    finish(plate([{ z: 0.01, y: -0.012, w: w * 0.88, h: h * 0.7, e: 2.3 }, { z: -L * 0.86, y: -0.012, w: w * 0.88, h: h * 0.7, e: 2.3 }], { a0: 205, a1: 335, t: 0.012, nz: 10, na: 40 }), 'shellDark', 0.15)];
  for (const s of [-1, 1]) { a.push(finish(at(new THREE.CapsuleGeometry(0.0075, 0.03, 4, 10).rotateX(PI / 2), s * w * 0.985, -h * 0.1, -L * 0.45), i % 2 ? 'glow' : 'brass')); a.push(finish(tube([[s * w * 0.7, -h * 0.28, 0.05], [s * w * 0.9, -h * 0.3, -L * 0.4], [s * n[0] * 0.72, -h * 0.25, -L - 0.02]], 0.014, 14), 'flesh')); }
  if (i === 4) a.push(finish(lathe([[0, -0.09], [0.012, -0.088], [0.022, -0.06], [0.032, -0.02], [0.05, 0], [0.05, 0.02], [0, 0.02]], 24).rotateX(PI / 2).translate(0, 0, -L - 0.04), 'brass'), finish(new THREE.SphereGeometry(0.011, 14, 10).translate(0, 0, -L - 0.128), 'glow')); return merge(a);
}
const pistonBody = () => merge([finish(lathe([[0, 0], [0.012, 0], [0.019, 0.012], [0.019, 0.9], [0.015, 0.93], [0.0, 0.93]].map(([r, z]) => [r, z]), 20).rotateX(PI / 2), 'gun', 0.12), finish(at(cyl(0.021, 0.021, 0.06, 20).rotateX(PI / 2), 0, 0, 0.9), 'brass')]);
const muscleGeo = () => { const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40; p.push([0.35 + 0.65 * Math.pow(Math.sin(PI * clamp(t, 0.0, 1)), 0.8), t]); } return finish(lathe(p, 22).rotateX(PI / 2), 'flesh'); };

export class CreatureModel {
  constructor(sim, material, muscleMat, scene) {
    this.sim = sim; this.group = new THREE.Group(); scene.add(this.group); const mk = (g, m = material) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o; }, inst = (g, n, m = material) => { const o = new THREE.InstancedMesh(g, m, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.group.add(o); return o; };
    this.thorax = mk(thoraxGeo(sim.legs.map(l => l.mount))); this.group.add(this.thorax); this.head = mk(headGeo()); this.head.position.set(0, -0.01, 0.76); this.thorax.add(this.head);
    this.mand = [1, -1].map(s => { const m = mk(mandibleGeo()); m.position.set(s * 0.035, -0.075, 0.3); m.scale.x = s; this.head.add(m); return m; }); this.mand[1].geometry = this.mand[1].geometry.clone(); this.mand[1].geometry.scale(-1, 1, 1); { const ix = this.mand[1].geometry.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } } this.mand[1].scale.x = 1;
    this.abd = []; let parent = this.thorax, z = -0.64; AB.forEach((d, i) => { const m = mk(abdomenGeo(i)); m.position.set(0, i ? 0 : 0.0, z); parent.add(m); parent = m; z = -d[2]; this.abd.push(m); });
    this.seg = [coxaGeo(), femurGeo(), tibiaGeo(), tarsusGeo()].map(g => { g.userData.base = g.attributes.position.array.slice(); return inst(g, 6); }); this.foot = inst(footGeo(), 6); this.toe = inst(toeGeo(), 18);
    this.pb = inst(pistonBody(), 12); this.pr = inst(finish(cyl(0.0095, 0.0095, 1, 16).rotateX(PI / 2).translate(0, 0, 0.5), 'chrome'), 12); this.mus = inst(muscleGeo(), 12, muscleMat); this.ant = inst(finish(cyl(0.6, 1, 1, 10).rotateX(PI / 2).translate(0, 0, 0.5), 'shellDark'), 24); this.antJ = [0, 1].map(() => ({ a: 0, b: 0, va: 0, vb: 0 }));
    this.m = new M4(); this.x = new V3(); this.yv = new V3(); this.zv = new V3(); this.toeP = new Float32Array(18); this.setProportions();
  }
  /** Lengthen limbs by stretching only the middle of each segment, so joints keep their shape. */
  setProportions() { const L = this.sim.lengths, B = [DIM.coxa, DIM.femur, DIM.tibia, DIM.tarsus], cap = [0, 0.12, 0.13, 0.13]; this.seg.forEach((s, k) => { if (!k) return; const p = s.geometry.attributes.position, b = s.geometry.userData.base, d = L[k] - B[k], a = cap[k], e = B[k] - (k === 3 ? 0.04 : cap[k]); for (let i = 0; i < p.count; i++) { const z = b[i * 3 + 2]; p.array[i * 3 + 2] = z + d * clamp((z - a) / (e - a), 0, 1); } p.needsUpdate = true; }); }
  basis(o, x, y, z, m = this.m) { return m.makeBasis(x, y, z).setPosition(o); }
  link(mesh, i, a, b, up, sx = 1, sz = null) { const z = this.zv.subVectors(b, a), L = z.length(); z.multiplyScalar(1 / L); const x = this.x.crossVectors(up, z).normalize(), y = this.yv.crossVectors(z, x); this.m.makeBasis(x.clone().multiplyScalar(sx), y.clone().multiplyScalar(sx), z.clone().multiplyScalar(sz ?? L)).setPosition(a); mesh.setMatrixAt(i, this.m); return L; }
  update(dt, t) {
    const s = this.sim, T = this.thorax; T.position.copy(s.body); T.quaternion.copy(s.q); this.head.rotation.set(s.head.p, s.head.y, 0, 'YXZ'); s.abd.forEach((a, i) => this.abd[i].rotation.set(a.p + (i === 0 ? -0.09 : 0.055), a.y, 0, 'YXZ'));
    const mo = 0.1 + 0.07 * Math.sin(t * 1.3) + 0.1 * Math.max(0, Math.sin(t * 0.37)) * Math.sin(t * 9); this.mand[0].rotation.y = -mo; this.mand[1].rotation.y = mo;
    const P = [new V3(), new V3(), new V3(), new V3()], d = new V3(), up = new V3(), F = this.frames ??= [...Array(6)].map(() => [0, 1, 2, 3].map(() => new M4())), Ls = s.lengths; const loc = (f, x, y, z, o) => o.set(x, y, z).applyMatrix4(f);
    s.legs.forEach((l, i) => {
      const J = l.joints; for (let k = 0; k < 4; k++) { d.subVectors(J[k + 1], J[k]).normalize(); up.crossVectors(d, l.lateral).normalize(); this.basis(J[k], l.lateral, up, d, F[i][k]); this.seg[k].setMatrixAt(i, F[i][k]); }
      const f = F[i]; loc(f[0], 0, -0.075, 0.02, P[0]); loc(f[1], 0, -0.055, 0.25, P[1]); this.piston(i * 2, P[0], P[1], l.lateral); loc(f[2], 0, -0.045, Ls[2] - 0.32, P[0]); loc(f[3], 0, -0.034, 0.06, P[1]); this.piston(i * 2 + 1, P[0], P[1], l.lateral, 0.72);
      for (const q of [0, 1]) { const o = q ? 0.021 : -0.021; loc(f[1], o, -0.042, 0.1, P[0]); loc(f[2], o * 0.8, -0.04, 0.14, P[1]); const L = P[0].distanceTo(P[1]), r = 0.0235 * Math.sqrt(0.5 * (0.5 + 0.5 * s.params.femur) / Math.max(0.2, L)) * (1 + 0.35 * l.load * 3 * 0.4); this.link(this.mus, i * 2 + q, P[0], P[1], l.lateral, r); }
      // foot pad follows the ground normal, toes conform one by one
      const n = l.normal, h = d.set(J[4].x - J[1].x, 0, J[4].z - J[1].z).normalize(), x = this.x.crossVectors(n, h).normalize().clone(), zf = new V3().crossVectors(x, n), lift = l.stance ? 0 : Math.sin(PI * Math.min(1, l.s)); this.basis(J[4], x, n, zf); if (lift) { this.m2 ??= new M4(); this.m.multiply(this.m2.makeRotationX(0.45 * lift)); } this.foot.setMatrixAt(i, this.m); const FM = (this.fm ??= new M4()).copy(this.m);
      for (let k = 0; k < 3; k++) { const a = [0, 1.95, -1.95][k], q = i * 3 + k; let want = 0.5; if (l.stance || l.s > 0.9) { P[2].set(Math.sin(a) * 0.155, 0, Math.cos(a) * 0.155).applyMatrix4(FM); const g = s.w.ground(P[2].x, P[2].z), dy = (P[2].y - g) * n.y; want = clamp(Math.atan2(dy - 0.03, 0.115) + 0.0, -0.75, 0.85); } this.toeP[q] += (want - this.toeP[q]) * (1 - Math.exp(-24 * dt)); this.m2 ??= new M4(); const m = this.m.copy(FM).multiply(this.m2.makeRotationY(a)).multiply(this.m2.makeTranslation(0, -0.017, 0.045)).multiply(this.m2.makeRotationX(this.toeP[q])); this.toe.setMatrixAt(q, m); }
    });
    // antennae: two damped joints whipping a tapered chain
    for (let k = 0; k < 2; k++) { const sd = k ? -1 : 1, A = this.antJ[k], ta = 0.12 * Math.sin(t * 1.9 + k * 2) + 0.05 * Math.sin(t * 7.3 + k) - s.yawV * 0.12, tb = 0.1 * Math.sin(t * 1.3 + k) - s.yV * 0.25 - s.pitchV * 0.1; A.va += ((ta - A.a) * 90 - 7 * A.va) * dt; A.vb += ((tb - A.b) * 90 - 7 * A.vb) * dt; A.a += A.va * dt; A.b += A.vb * dt; this.head.updateWorldMatrix(true, false); const p = P[0].set(sd * 0.08, 0.075, 0.265), q = P[1]; let yaw = sd * 0.42 + A.a, pit = 0.95 + A.b; const w0 = P[2], w1 = P[3];
      for (let i = 0; i < 12; i++) { const L = 0.052; q.set(p.x + Math.sin(yaw) * Math.cos(pit) * L, p.y + Math.sin(pit) * L, p.z + Math.cos(yaw) * Math.cos(pit) * L); w0.copy(p).applyMatrix4(this.head.matrixWorld); w1.copy(q).applyMatrix4(this.head.matrixWorld); this.link(this.ant, k * 12 + i, w0, w1, up.set(0.1, 1, 0.2), lerp(0.0085, 0.0028, i / 11)); p.copy(q); pit -= 0.115 - A.b * 0.08; yaw += sd * 0.02 + A.a * 0.1; } }
    for (const o of [...this.seg, this.foot, this.toe, this.pb, this.pr, this.mus, this.ant]) o.instanceMatrix.needsUpdate = true;
  }
  piston(i, a, b, lat, k = 1) { const L = a.distanceTo(b), body = Math.min(L * 0.62, 0.17 * k + 0.02); this.link(this.pb, i, a, b, lat, k, body); this.link(this.pr, i, a, b, lat, k); }
}
