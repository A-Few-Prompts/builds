// Test range: heightfield terrain plus solid obstacles. No DOM or WebGL in here, so the
// locomotion tests run in Node against exactly the triangles that are drawn on screen.
import * as THREE from 'three';
import { mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const SURF = { soil: 0, concrete: 1, timber: 2, rock: 3, steel: 4 };
export const WATER_Y = -0.2;
export const POND = { x: -14, z: 22, a: 5.4, b: 3.6 };

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const P = new Uint8Array(512); { const r = rng(41), p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
const GX = [], GZ = []; for (let i = 0; i < 16; i++) { GX.push(Math.cos(i / 16 * 6.28318)); GZ.push(Math.sin(i / 16 * 6.28318)); }
export function noise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, X = xi & 255, Z = zi & 255;
  const g = (a, b, dx, dz) => { const h = P[P[a & 255] + (b & 255)] & 15; return GX[h] * dx + GZ[h] * dz; };
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
  const a = g(X, Z, fx, fz), b = g(X + 1, Z, fx - 1, fz), c = g(X, Z + 1, fx, fz - 1), d = g(X + 1, Z + 1, fx - 1, fz - 1);
  return (a + (b - a) * u + (c + (d - c) * u - a - (b - a) * u) * v) * 1.5;
}
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Course route. Each leg of the tour deliberately crosses one test station.
export const TOUR = [
  [0, 6.5], [0, 12], [0, 26.5], [-7, 25.5], [-8, 22], [-20.3, 22], [-22, 17], [-22, 12], [-22, -1], [-20, -7], [-14, -15], [-8, -21.5],
  [-3, -22], [5, -20], [12.5, -17], [18, -14.5], [19, -11], [19, 0.5], [18.5, 5], [18.5, 15.5], [13, 17.5], [8, 12], [5, 4], [0, 0],
];
// Rectangles where the natural terrain is levelled for a structure: cx, cz, half-x, half-z
const PADS = [[0, 0, 4.6, 4.6], [0, 16.5, 3.4, 9.6], [-22, 5.5, 3, 7], [19, -5.5, 3, 5.6], [18.5, 10.2, 2.8, 5], [POND.x, POND.z, 6.4, 4.4]];
function padMask(x, z) {
  let m = 1;
  for (const p of PADS) { const d = Math.hypot(Math.max(0, Math.abs(x - p[0]) - p[2]), Math.max(0, Math.abs(z - p[1]) - p[3])); m = Math.min(m, sstep(0, 3.5, d)); }
  return m;
}
export function routeDistance(x, z) {
  let b = 1e9;
  for (let i = 0; i < TOUR.length; i++) {
    const p = TOUR[i], q = TOUR[(i + 1) % TOUR.length], dx = q[0] - p[0], dz = q[1] - p[1];
    const t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz), 0, 1);
    b = Math.min(b, Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t));
  }
  return b;
}

const CELL = 0.3, HALF = 42, NU = Math.round(HALF * 2 / CELL), NG = 38, GROW = 1.125;
export const N = NU + 1 + NG * 2;
const axis = new Float32Array(N);
for (let i = 0; i <= NU; i++) axis[NG + i] = -HALF + i * CELL;
for (let i = 1, s = CELL; i <= NG; i++) { s *= GROW; axis[NG + NU + i] = axis[NG + NU + i - 1] + s; axis[NG - i] = -axis[NG + NU + i]; }
export { axis, HALF };

// triangle hash for solid obstacles
const HC = 0.4, HN = Math.ceil(HALF * 2 / HC);

function rockGeometry(seed, detail) {
  const r = rng(seed), g = mergeVertices(new THREE.IcosahedronGeometry(1, detail).deleteAttribute('uv').deleteAttribute('normal'), 1e-4), p = g.attributes.position, v = new THREE.Vector3();
  const cuts = []; for (let i = 0; i < 9; i++) cuts.push([new THREE.Vector3(r() * 2 - 1, r() * 1.6 - 0.5, r() * 2 - 1).normalize(), 0.62 + r() * 0.25]);
  cuts.push([new THREE.Vector3(r() * 0.3 - 0.15, 1, r() * 0.3 - 0.15).normalize(), 0.6 + r() * 0.12]);
  const ox = r() * 90;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    for (const [n, d] of cuts) { const k = v.dot(n) - d; if (k > 0) v.addScaledVector(n, -k * 0.93); }
    const q = 1 + 0.09 * noise(v.x * 2.1 + ox, v.z * 2.1 + v.y * 1.7) + 0.05 * noise(v.x * 5 - ox, v.z * 5 + v.y * 4.1);
    v.multiplyScalar(q); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return toCreasedNormals(g, 0.55);
}
function stoneGeometry(seed) { // flat-topped stepping stone, unit radius, top at y = 0
  const r = rng(seed), pts = [[0, 0], [0.55, -0.004], [0.8, -0.015], [0.93, -0.05], [1, -0.13], [1.04, -0.3], [1.1, -0.95]].map(a => new THREE.Vector2(a[0], a[1]));
  const g = new THREE.LatheGeometry(pts.reverse(), 26).deleteAttribute('uv'), p = g.attributes.position, o = r() * 60;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), l = Math.hypot(x, z) || 1, k = 1 + 0.2 * noise(x / l * 1.3 + o, z / l * 1.3) + 0.06 * noise(x / l * 4 + o, z / l * 4);
    p.setX(i, x * k); p.setZ(i, z * k); p.setY(i, p.getY(i) + (l > 0.01 && p.getY(i) > -0.1 ? 0.025 * noise(x * 2 + o, z * 2) * Math.min(1, l * 3) : 0));
  }
  const m = mergeVertices(g.deleteAttribute('normal'), 1e-3); m.computeVertexNormals(); return m;
}
const box = (w, h, d, r = 0.025) => new RoundedBoxGeometry(w, h, d, 2, r).deleteAttribute('uv');

export class World {
  constructor(complexity = 0.5) {
    this.items = []; this.version = 0; this.c = complexity; this.blockers = [];
    this.layers = this.#layers(); this.h = new Float32Array(N * N);
    this.#place(); this.rebuild(complexity);
    this.nx = 0; this.ny = 1; this.nz = 0; this.surf = 0;
  }
  #layers() {
    const big = new Float32Array(N * N), fixed = new Float32Array(N * N), path = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = axis[i], z = axis[j], k = j * N + i, m = padMask(x, z), R = Math.hypot(x, z);
      const inside = R < 60;
      let b = noise(x / 13 + 3, z / 13) * 0.85 + noise(x / 5.2, z / 5.2 + 9) * 0.3;
      if (inside) b += noise(x / 1.7 + 5, z / 1.7) * 0.085 + noise(x / 0.75, z / 0.75 + 2) * 0.028;
      b += 3.4 * Math.exp(-((x + 14) ** 2 + (z + 15) ** 2) / (2 * 4.6 ** 2)); // hill station
      big[k] = b * m;
      // quarry benches, then distant ridges
      const w = R + noise(x / 11, z / 11) * 5, t = Math.max(0, w - 33);
      let rim = 0; for (let q = 0; q < 5; q++) rim += sstep(q * 7.5, q * 7.5 + 2.6, t) * (2.2 + q * 0.7);
      rim += sstep(40, 170, R) * (24 + 34 * Math.max(0, noise(x / 74 + 8, z / 74)) + 12 * noise(x / 27, z / 27));
      rim *= 0.62 + 0.38 * sstep(-0.7, 0.8, noise(x / (R + 1) * 1.4 + 4, z / (R + 1) * 1.4 + 2.2) + 0.25 * noise(x / 20, z / 20));
      const e = Math.hypot((x - POND.x) / POND.a, (z - POND.z) / POND.b);
      fixed[k] = rim - 0.62 * (1 - sstep(0.72, 1.12, e + 0.1 * noise(x / 1.5, z / 1.5)));
      path[k] = inside ? 1 - sstep(0.7, 2.6, routeDistance(x, z) + noise(x / 1.3, z / 1.3) * 0.8) : 0;
    }
    this.path = path; return { big, fixed };
  }
  #add(proto, surf, fn, tint = 1) { this.items.push({ proto, surf, fn, tint, m: new THREE.Matrix4() }); }
  #place() {
    const M = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
    const r = rng(7), { concrete, timber, rock, steel } = SURF;
    // calibration pad, four slabs
    const slab = box(4.2, 0.5, 4.2, 0.03);
    for (const [x, z] of [[-2.12, -2.12], [2.12, -2.12], [-2.12, 2.12], [2.12, 2.12]]) this.#add(slab, concrete, () => M(x, -0.19, z), 0.94 + r() * 0.1);
    // stairs, platform, ramp
    const rise = c => lerp(0.1, 0.29, c), tread = box(5, 3, 0.56, 0.02), nose = box(5.02, 0.035, 0.07, 0.008);
    for (let i = 0; i < 7; i++) {
      const z = 8.25 + i * 0.5; this.#add(tread, concrete, c => M(0, rise(c) * (i + 1) - 1.5, z + 0.03), 0.92 + r() * 0.12);
      this.#add(nose, steel, c => M(0, rise(c) * (i + 1) - 0.012, z - 0.222));
    }
    const top = c => rise(c) * 8;
    this.#add(box(5, 3, 2.6, 0.03), concrete, c => M(0, top(c) - 1.5, 12.85), 1);
    this.#add(box(5, 3, 2.6, 0.03), concrete, c => M(0, top(c) - 1.5, 15.46), 0.95);
    this.#add(nose, steel, c => M(0, top(c) - 0.012, 11.575));
    this.#add(box(4.7, 0.3, 1, 0.02), timber, c => { const L = 7.6, a = Math.asin(Math.min(0.9, top(c) / L)), l = L * Math.cos(a); return M(0, top(c) / 2 - 0.15 * Math.cos(a), 16.74 + l / 2, 0, 1, 1, L + 0.04, a); });
    for (let i = 1; i < 11; i++) this.#add(box(4.5, 0.05, 0.07, 0.01), steel, c => { const L = 7.6, a = Math.asin(Math.min(0.9, top(c) / L)), s = i / 11 * L; return M(0, top(c) - s * Math.sin(a) + 0.018, 16.74 + s * Math.cos(a), 0, 1, 1, 1, a); });
    // stepping stones
    for (let i = 0; i < 15; i++) for (let k = -3; k <= 3; k++) {
      const x = POND.x - 5.4 + i * 0.77 + (r() - 0.5) * 0.16, z = POND.z + (k + (i % 2) * 0.5) * 0.84 + (r() - 0.5) * 0.16, s = 0.215 + r() * 0.12, y = 0.0 + r() * 0.1;
      const e = Math.hypot((x - POND.x) / POND.a, (z - POND.z) / POND.b); if (e > 1.02 || (r() < 0.22 && Math.abs(k) > 1)) continue;
      const g = this.stones ??= [1, 2, 3, 4].map(q => stoneGeometry(q * 13)); const ry = r() * 6;
      this.#add(g[(i + k + 9) & 3], rock, c => M(x, y * lerp(0.4, 1.6, c), z, ry, s, 0.75, s), 0.85 + r() * 0.3);
    }
    // logs
    const log = new THREE.CylinderGeometry(1, 0.94, 5.2, 28, 14).deleteAttribute('uv'); { const p = log.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)); if (Math.hypot(p.getX(i), p.getZ(i)) > 0.5) { const k = 1 + 0.05 * noise(Math.cos(a) * 1.5 + 5, Math.sin(a) * 1.5 + y * 0.8); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } log.computeVertexNormals(); }
    for (let i = 0; i < 9; i++) { const R = 0.17 + r() * 0.12, z = 11 - i * 1.32 + (r() - 0.5) * 0.3, ry = (r() - 0.5) * 0.24, x = -22 + (r() - 0.5) * 0.4; this.#add(log, timber, c => M(x, lerp(-R * 0.75, R * 0.72, c), z, ry, R, 1, R, 0, Math.PI / 2), 0.8 + r() * 0.35); }
    // stepfield: timber blocks at random heights
    const block = box(0.585, 1.3, 0.585, 0.012);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 16; j++) { const q = Math.pow(r(), 0.8), x = 19 + (i - 3.5) * 0.6, z = -5.4 + (j - 7.5) * 0.6, edge = j === 0 || j === 15 ? 0.45 : 1; this.#add(block, timber, c => M(x, 0.05 + q * edge * lerp(0.05, 0.62, c) - 0.65, z), 0.75 + r() * 0.45); }
    for (const s of [-1, 1]) this.#add(box(0.1, 0.4, 9.9, 0.02), steel, () => M(19 + s * 2.47, -0.06, -5.4));
    // ledges
    const led = box(4.6, 3, 2.04, 0.035), lr = c => lerp(0.14, 0.5, c);
    [1, 2, 3, 2, 1].forEach((n, i) => { this.#add(led, concrete, c => M(18.5, lr(c) * n - 1.5, 6.2 + i * 2.02), 0.9 + r() * 0.15); });
    // rocks
    const small = [...Array(5)].map((_, i) => rockGeometry(100 + i, 3)), large = [...Array(4)].map((_, i) => rockGeometry(200 + i, 6));
    const drop = (g, x, z, s, sq, sink) => { const ry = r() * 6.28, sx = s * (0.8 + r() * 0.5), sz = s * (0.8 + r() * 0.5), rx = (r() - 0.5) * 0.4; this.#add(g, rock, c => { const k = Math.max(0.02, lerp(0.3, 1.35, c)); return M(x, this.terrain(x, z) - s * sq * k * sink, z, ry, sx * k, s * sq * k, sz * k, rx); }, 0.75 + r() * 0.45); };
    for (let i = 0; i < 86; i++) { const t = r(), x = lerp(-2, 12.5, t) + (r() - 0.5) * 3, z = lerp(-22.4, -17, t) + (r() - 0.5) * 6.4, s = 0.16 + Math.pow(r(), 1.7) * 0.5; drop(small[(r() * 5) | 0], x, z, s, 0.62 + r() * 0.25, 0.28); }
    for (let i = 0, k = 0; i < 1200 && k < 95; i++) {
      const a = r() * 6.28, R = 6 + Math.sqrt(r()) * 32, x = Math.cos(a) * R, z = Math.sin(a) * R, d = routeDistance(x, z); if (padMask(x, z) < 0.6) continue;
      const s = d < 1.8 ? 0.06 + r() * 0.1 : 0.1 + Math.pow(r(), 3) * 0.85; if (d < 1.8 && r() < 0.5) continue; drop(small[(r() * 5) | 0], x, z, s, 0.6 + r() * 0.35, 0.3); k++;
    }
    for (let i = 0, k = 0; i < 900 && k < 30; i++) { const a = r() * 6.28, R = 22 + r() * 18, x = Math.cos(a) * R, z = Math.sin(a) * R; if (padMask(x, z) < 1 || routeDistance(x, z) < 4.2) continue; drop(large[(r() * 4) | 0], x, z, 0.8 + r() * 1.5, 0.7 + r() * 0.3, 0.25); k++; }
  }
  /** `live` skips the route grid, which is refreshed once a terrain change settles. */
  rebuild(c, live = false) {
    this.c = c; const amp = lerp(0.12, 1.55, c), { big, fixed } = this.layers, h = this.h;
    for (let k = 0; k < h.length; k++) h[k] = big[k] * amp + fixed[k];
    // transform obstacle triangles and bin upward-facing ones
    const T = this.tris ??= new Float64Array(11 * this.items.reduce((n, it) => n + (it.proto.index ? it.proto.index.count : it.proto.attributes.position.count) / 3, 0)), cnt = this.cnt ??= new Uint32Array(HN * HN + 1); let n = 0; cnt.fill(0);
    for (const it of this.items) {
      const m = it.m.copy(it.fn(c)).elements, L = it.proto.userData.flat ??= it.proto.index ? it.proto.toNonIndexed().attributes.position.array : it.proto.attributes.position.array;
      const a = m[0], b = m[1], d = m[2], e = m[4], f = m[5], g = m[6], p = m[8], q = m[9], s = m[10], tx = m[12], ty = m[13], tz = m[14];
      for (let i = 0; i < L.length; i += 9) {
        let x = L[i], y = L[i + 1], z = L[i + 2]; const ax = a * x + e * y + p * z + tx, ay = b * x + f * y + q * z + ty, az = d * x + g * y + s * z + tz; x = L[i + 3]; y = L[i + 4]; z = L[i + 5]; const bx = a * x + e * y + p * z + tx, by = b * x + f * y + q * z + ty, bz = d * x + g * y + s * z + tz; x = L[i + 6]; y = L[i + 7]; z = L[i + 8]; const cx = a * x + e * y + p * z + tx, cy = b * x + f * y + q * z + ty, cz = d * x + g * y + s * z + tz;
        const ux = bx - ax, uy = by - ay, uz = bz - az, wx = cx - ax, wy = cy - ay, wz = cz - az, Y = uz * wx - ux * wz; if (Y <= 0) continue; const X = uy * wz - uz * wy, Z = ux * wy - uy * wx, l = Math.sqrt(X * X + Y * Y + Z * Z); if (Y < 0.03 * l || l < 1e-9) continue;
        const o = n++ * 11; T[o] = ax; T[o + 1] = ay; T[o + 2] = az; T[o + 3] = bx; T[o + 4] = bz; T[o + 5] = cx; T[o + 6] = cz; T[o + 7] = X / l; T[o + 8] = Y / l; T[o + 9] = Z / l; T[o + 10] = it.surf;
      }
    }
    const R = this.cellR ??= new Uint8Array(T.length / 11 * 4), ci = x => { const k = ((x + HALF) / HC) | 0; return k < 0 ? 0 : k > HN - 1 ? HN - 1 : k; };
    for (let t = 0; t < n; t++) { const o = t * 11, A = T[o], B = T[o + 3], C = T[o + 5], D = T[o + 2], E = T[o + 4], G = T[o + 6], x0 = ci(A < B ? A < C ? A : C : B < C ? B : C), x1 = ci(A > B ? A > C ? A : C : B > C ? B : C), z0 = ci(D < E ? D < G ? D : G : E < G ? E : G), z1 = ci(D > E ? D > G ? D : G : E > G ? E : G); R[t * 4] = x0; R[t * 4 + 1] = x1; R[t * 4 + 2] = z0; R[t * 4 + 3] = z1; for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) cnt[z * HN + x + 1]++; }
    for (let i = 0; i < HN * HN; i++) cnt[i + 1] += cnt[i]; if (!this.list || this.list.length < cnt[HN * HN]) this.list = new Uint32Array(Math.ceil(cnt[HN * HN] * 1.3)); const list = this.list, at = (this.at ??= new Uint32Array(cnt.length)); at.set(cnt);
    for (let t = 0; t < n; t++) { const z1 = R[t * 4 + 3], x1 = R[t * 4 + 1]; for (let z = R[t * 4 + 2]; z <= z1; z++) for (let x = R[t * 4]; x <= x1; x++) list[at[z * HN + x]++] = t * 11; }
    this.cells = cnt; this.list = list; this.version++; if (!live) this.#nav();
  }
  terrain(x, z) {
    const u = clamp((x + HALF) / CELL, 0, NU - 1e-3), w = clamp((z + HALF) / CELL, 0, NU - 1e-3), i = u | 0, j = w | 0, fx = u - i, fz = w - j, k = (j + NG) * N + i + NG, h = this.h;
    const a = h[k], b = h[k + 1], c = h[k + N], d = h[k + N + 1]; let gx, gz, y; // diagonal b-c, as in the mesh
    if (fx + fz < 1) { gx = b - a; gz = c - a; y = a + gx * fx + gz * fz; } else { gx = d - c; gz = d - b; y = d - gx * (1 - fx) - gz * (1 - fz); }
    this.tgx = gx / CELL; this.tgz = gz / CELL; return y;
  }
  /** Downward ray against the drawn geometry. Returns the height; normal and surface land on this. */
  ground(x, z) {
    let y = this.terrain(x, z), s = 0, best = -1; const T = this.tris;
    if (Math.abs(x) < HALF && Math.abs(z) < HALF) {
      const k = (((z + HALF) / HC) | 0) * HN + (((x + HALF) / HC) | 0);
      for (let q = this.cells[k], e = this.cells[k + 1]; q < e; q++) {
        const o = this.list[q], ax = T[o], az = T[o + 2], bx = T[o + 3], bz = T[o + 4], cx = T[o + 5], cz = T[o + 6];
        const e0 = (bz - az) * (x - ax) - (bx - ax) * (z - az), e1 = (cz - bz) * (x - bx) - (cx - bx) * (z - bz), e2 = (az - cz) * (x - cx) - (ax - cx) * (z - cz);
        if (e0 < -1e-9 || e1 < -1e-9 || e2 < -1e-9) continue;
        const yy = T[o + 1] - (T[o + 7] * (x - ax) + T[o + 9] * (z - az)) / T[o + 8]; if (yy > y) { y = yy; best = o; }
      }
    }
    if (best >= 0) { this.nx = T[best + 7]; this.ny = T[best + 8]; this.nz = T[best + 9]; s = T[best + 10]; }
    else { const l = 1 / Math.hypot(this.tgx, 1, this.tgz); this.nx = -this.tgx * l; this.ny = l; this.nz = -this.tgz * l; }
    this.surf = s; return y;
  }
  // coarse traversability grid for steering and path finding
  #nav() {
    const n = this.navN = 200, s = this.navS = 0.4, H = this.navH ??= new Float32Array(n * n), raw = new Uint8Array(n * n), B = this.navB ??= new Uint8Array(n * n), C = this.navC ??= new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) H[j * n + i] = this.ground((i + 0.5 - n / 2) * s, (j + 0.5 - n / 2) * s);
    // closing filter: gaps narrower than a stride are stepped over, so they do not count as cliffs
    const D = new Float32Array(n * n), E = H; for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { let m = -99; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) m = Math.max(m, E[(j + q) * n + i + p]); D[j * n + i] = m; }
    const F = new Float32Array(n * n); for (let j = 2; j < n - 2; j++) for (let i = 2; i < n - 2; i++) { let m = 99; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) m = Math.min(m, D[(j + q) * n + i + p]); F[j * n + i] = m; }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i; if (i < 1 || j < 1 || i > n - 2 || j > n - 2) { raw[k] = 1; continue; }
      const d = Math.max(Math.abs(F[k + 1] - F[k]), Math.abs(F[k - 1] - F[k]), Math.abs(F[k + n] - F[k]), Math.abs(F[k - n] - F[k])); raw[k] = d > 0.6 ? 1 : 0; C[k] = d;
      const x = (i + 0.5 - n / 2) * s, z = (j + 0.5 - n / 2) * s; if (Math.hypot(x, z) > 38) raw[k] = 1;
      for (const b of this.blockers) if (Math.hypot(x - b[0], z - b[1]) < b[2]) raw[k] = 1;
    }
    B.fill(0); for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) if (raw[j * n + i]) for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) B[(j + q) * n + i + p] = 1;
  }
  wet(x, y, z) { return y < WATER_Y && Math.hypot((x - POND.x) / POND.a, (z - POND.z) / POND.b) < 1.2; }
  navIndex(x, z) { const n = this.navN; return clamp(Math.floor(z / this.navS + n / 2), 0, n - 1) * n + clamp(Math.floor(x / this.navS + n / 2), 0, n - 1); }
  blocked(x, z) { return this.navB[this.navIndex(x, z)] === 1; }
  addBlocker(x, z, r) { this.blockers.push([x, z, r]); }
  refreshNav() { this.#nav(); }

  /** A* with slope and step cost, then line-of-sight smoothing. */
  path_(sx, sz, gx, gz) {
    const n = this.navN, s = this.navS, B = this.navB, C = this.navC, H = this.navH; let start = this.navIndex(sx, sz), goal = this.navIndex(gx, gz);
    const near = k0 => { if (!B[k0]) return k0; const i0 = k0 % n, j0 = (k0 / n) | 0; let b = -1, bd = 1e9; for (let j = Math.max(0, j0 - 14); j < Math.min(n, j0 + 15); j++) for (let i = Math.max(0, i0 - 14); i < Math.min(n, i0 + 15); i++) { const d = (i - i0) ** 2 + (j - j0) ** 2; if (d < bd && !B[j * n + i]) { bd = d; b = j * n + i; } } return b; };
    const g0 = goal; start = near(start); goal = near(goal); if (start < 0 || goal < 0) return null;
    const g = new Float32Array(n * n).fill(1e9), from = new Int32Array(n * n).fill(-1), done = new Uint8Array(n * n), heap = [], gi = goal % n, gj = (goal / n) | 0;
    const push = (f, k) => { let i = heap.push([f, k]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let a = 2 * i + 1; if (a >= heap.length) break; if (a + 1 < heap.length && heap[a + 1][0] < heap[a][0]) a++; if (heap[i][0] <= heap[a][0]) break; [heap[a], heap[i]] = [heap[i], heap[a]]; i = a; } } return t[1]; };
    g[start] = 0; push(0, start);
    while (heap.length) {
      const k = pop(); if (done[k]) continue; done[k] = 1; if (k === goal) break; const i = k % n, j = (k / n) | 0;
      for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) {
        if (!p && !q) continue; const a = i + p, b = j + q; if (a < 0 || b < 0 || a >= n || b >= n) continue; const m = b * n + a; if (B[m] || done[m] || (p && q && (B[j * n + a] || B[b * n + i]))) continue;
        const wet = H[m] < WATER_Y - 0.03 ? 1.5 : 0, w = g[k] + Math.hypot(p, q) * (1 + C[m] * 5 + wet); if (w < g[m]) { g[m] = w; from[m] = k; push(w + Math.hypot(a - gi, b - gj), m); }
      }
    }
    if (from[goal] < 0 && goal !== start) return null;
    const pts = []; for (let k = goal; k >= 0; k = from[k]) pts.push([((k % n) + 0.5 - n / 2) * s, (((k / n) | 0) + 0.5 - n / 2) * s]); pts.reverse(); if (goal === g0) pts[pts.length - 1] = [gx, gz];
    const cost = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(L / 0.2)); let t = 0; for (let i = 0; i <= m; i++) { const k = this.navIndex(lerp(a[0], b[0], i / m), lerp(a[1], b[1], i / m)); if (B[k]) return 1e9; t += (1 + C[k] * 5 + (H[k] < WATER_Y - 0.03 ? 1.5 : 0)) * L / (m + 1); } return t; };
    const out = [[sx, sz]]; let i = 0;
    while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 45), acc = null; for (; j > i + 1; j--) { acc = 0; for (let k = i; k < j; k++) acc += cost(pts[k], pts[k + 1]); if (cost(pts[i], pts[j]) <= acc * 1.06) break; } out.push(pts[j]); i = j; }
    return out;
  }
}
