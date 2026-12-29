import * as T from 'three';
import { mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lit } from './lighting.js';
// Deterministic boulder field. Collision and rendering read the same cells.
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const LV = [{ cell: 32, r0: .55, r1: 4.6, p: 3.6, n: 2.0, R: 1150, move: 45 }, { cell: 8, r0: .13, r1: .42, p: 2.6, n: 2.3, R: 120, move: 9 }, { cell: 4, r0: .025, r1: .13, p: 2.2, n: 13, R: 30, move: 3 }];
const SHAPES = 5, LODS = [6, 3, 1];
function shape(seed) {
  const R = rnd(seed * 977 + 5), planes = Array.from({ length: 12 }, () => { const v = new T.Vector3(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).normalize(); return [v, .52 + R() * .34]; }), ph = [R() * 9, R() * 9, R() * 9];
  const ns = v => (Math.sin(v.x * 3.1 + ph[0]) * Math.sin(v.y * 3.7 + ph[1]) * Math.sin(v.z * 3.3 + ph[2]) + .5 * Math.sin(v.x * 7.3 + ph[1]) * Math.sin(v.y * 6.1 + ph[2] + v.z * 5)) * .11;
  return LODS.map(d => { const g = new T.IcosahedronGeometry(1, d), p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); v.multiplyScalar(1 + ns(v)); for (const [n, k] of planes) { const e = v.dot(n) - k; if (e > 0) v.addScaledVector(n, -e * .94); } p.setXYZ(i, v.x, v.y, v.z); } g.deleteAttribute('uv'); g.deleteAttribute('normal'); return toCreasedNormals(mergeVertices(g, 1e-4), .62); });
}
export class Rocks {
  constructor(scene, shared, tex, ground, density) {
    this.LV = LV; this.g = ground; this.den = density; this.cells = LV.map(() => new Map()); this.keep = []; this.at = LV.map(() => new T.Vector3(1e9, 0, 0));
    this.mat = lit(new T.MeshStandardMaterial({ color: 0x6a6660, roughness: .96, metalness: 0 }), shared, { triplanar: 1, extra: { tRock: { value: tex.rock }, tRockR: { value: tex.rockR }, tReg: { value: tex.regolith } } });
    const geos = Array.from({ length: SHAPES }, (_, i) => shape(i + 1)); this.sets = LV.map((L, li) => geos.map(lods => lods.map((g, d) => { const cap = [[60, 260, 2600], [90, 420, 1500], [0, 260, 1500]][li][d]; if (!cap) return null; const m = new T.InstancedMesh(g, this.mat, cap); m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); if (li < 2) m.layers.enable(1); else if (d < 2) m.layers.enable(1); scene.add(m); return m; })));
    this.dyn = new T.InstancedMesh(geos[1][1], this.mat, 90); this.dyn.frustumCulled = false; this.dyn.layers.enable(1); this.dyn.count = 90; scene.add(this.dyn); this.body = Array.from({ length: 90 }, () => ({ on: false, r: 0, p: new T.Vector3(), v: new T.Vector3(), q: new T.Quaternion(), w: new T.Vector3() })); this.di = 0; const z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < 90; i++) this.dyn.setMatrixAt(i, z); this.near = [];
  }
  clear(x, z) { if (Math.hypot(x, z - 1130) < 96) return true; if (Math.abs(x) < 7 && z < 1130 && z > 1000) return true; for (const k of this.keep) if ((x - k[0]) ** 2 + (z - k[1]) ** 2 < k[2] * k[2]) return true; return false; }
  cell(l, i, j) {
    const key = i * 100003 + j, m = this.cells[l]; let c = m.get(key); if (c) return c; const L = LV[l], R = rnd((i * 73856093) ^ (j * 19349663) ^ (l * 83492791)); c = []; const cx = (i + .5) * L.cell, cz = (j + .5) * L.cell;
    if (Math.max(Math.abs(cx), Math.abs(cz)) < 2030) {
      const rk = this.g.soil(cx, cz, 3), sf = this.g.soil(cx, cz, 1); const cl = Math.max(0, Math.sin(cx * .013 + Math.sin(cz * .017) * 2) * Math.sin(cz * .011 + 1.7)); let n = L.n * this.den * (.25 + rk * 2.6 + cl * cl * 2.2 + (1 - sf) * .5) * (l === 2 ? .7 : .62); n = Math.floor(n + R());
      for (let k = 0; k < n; k++) { const x = (i + R()) * L.cell, z = (j + R()) * L.cell, r = L.r0 + (L.r1 - L.r0) * Math.pow(R(), L.p * 1.9), a = R(), b = R(), s = R(); if (this.clear(x, z)) continue; const sy = .62 + .3 * a, y = this.g.height(x, z) - r * .22; c.push({ x, z, y, r, sy, sx: .85 + .3 * b, a: a * 6.28, b, s: s * SHAPES | 0, rh: r * .92, top: r * (sy * .86 - .22), cy: y + r * .1, l }); }
    }
    m.set(key, c); return c;
  }
  query(x, z) {   // rocks that matter to wheels and body
    if (Math.abs(x - this.qx) < .8 && Math.abs(z - this.qz) < .8) return this.near; this.qx = x; this.qz = z; const o = this.near = [];
    for (const [l, rad] of [[0, 8], [1, 3.4]]) { const C = LV[l].cell; for (let i = Math.floor((x - rad) / C); i <= Math.floor((x + rad) / C); i++) for (let j = Math.floor((z - rad) / C); j <= Math.floor((z + rad) / C); j++) for (const k of this.cell(l, i, j)) if (!k.gone && (k.x - x) ** 2 + (k.z - z) ** 2 < (rad + k.r) ** 2) o.push(k); } return o;
  }
  fill(l, e) {
    const L = LV[l], C = L.cell, sets = this.sets[l], n = sets.map(a => a.map(() => 0)), M = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), eu = new T.Euler();
    const R = L.R, i0 = Math.floor((e.x - R) / C), i1 = Math.floor((e.x + R) / C), j0 = Math.floor((e.z - R) / C), j1 = Math.floor((e.z + R) / C);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const dx = (i + .5) * C - e.x, dz = (j + .5) * C - e.z; if (dx * dx + dz * dz > R * R) continue; for (const k of this.cell(l, i, j)) { if (k.gone) continue; const d = Math.hypot(k.x - e.x, k.z - e.z) / k.r; let lod = d < 14 ? 0 : d < 70 ? 1 : 2; while (lod < 3 && (!sets[k.s][lod] || n[k.s][lod] >= sets[k.s][lod].instanceMatrix.count)) lod++; if (lod > 2) continue; if (l === 0 && d > 620) continue;
      const im = sets[k.s][lod], ix = n[k.s][lod]++; q.setFromEuler(eu.set((k.b - .5) * .5, k.a, (k.sx - 1) * .8)); M.compose(p.set(k.x, k.y, k.z), q, s.set(k.r * k.sx, k.r * k.sy, k.r)); im.setMatrixAt(ix, M); k.im = im; k.ix = ix; } }
    sets.forEach((a, i) => a.forEach((m, d) => { if (m) { m.count = n[i][d]; m.instanceMatrix.needsUpdate = true; } }));
  }
  update(e, focus) { LV.forEach((L, l) => { const c = l ? focus : e; if (this.at[l].distanceTo(c) > L.move) { this.at[l].copy(c); this.fill(l, c); } }); }
  clearAt(x, z, r) { this.qx = 1e9; for (const k of this.query(x, z)) if (Math.hypot(k.x - x, k.z - z) < r + k.r) k.gone = true; this.qx = 1e9; this.at.forEach(a => a.set(1e9, 0, 0)); }
  kick(k, v) { k.gone = true; if (k.im) { k.im.setMatrixAt(k.ix, Z0); k.im.instanceMatrix.needsUpdate = true; } this.throw(k.x, k.y + k.r * .6, k.z, k.r, v); this.qx = 1e9; }
  throw(x, y, z, r, v) { const b = this.body[this.di = (this.di + 1) % 90]; b.on = true; b.r = r; b.p.set(x, y, z); b.v.copy(v); b.w.set((Math.random() - .5) * 9, (Math.random() - .5) * 9, (Math.random() - .5) * 9); b.t = 0; }
  // wheels scatter loose stones
  touch(wx, wz, vx, vz, spin) {
    const sp = Math.hypot(vx, vz); if (sp < .8) return 0; let hit = 0; for (const l of [2, 1]) { const C = LV[l].cell, c = this.cell(l, Math.floor(wx / C), Math.floor(wz / C)); for (const k of c) { if (k.gone || k.r > .2 || k.r < .035) continue; const dx = k.x - wx, dz = k.z - wz; if (dx * dx + dz * dz < (.17 + k.r) ** 2) { const a = Math.random() - .5, f = .35 + Math.random() * .5; this.kick(k, new T.Vector3(vx * f - vz * a * .7 - vx / sp * spin * .6, .5 + sp * .16 * (.5 + Math.random()), vz * f + vx * a * .7 - vz / sp * spin * .6)); hit = Math.max(hit, k.r); } } } return hit;
  }
  sim(dt, g) {
    let up = false; const M = new T.Matrix4(), s = new T.Vector3(), dq = new T.Quaternion(); this.body.forEach((b, i) => { if (!b.on) return; up = true; b.v.y -= g * dt; b.p.addScaledVector(b.v, dt); const w = b.w; dq.set(w.x * dt / 2, w.y * dt / 2, w.z * dt / 2, 1).normalize(); b.q.premultiply(dq); const h = this.g.height(b.p.x, b.p.z) + b.r * .45; if (b.p.y < h) { const n = this.g.normal(b.p.x, b.p.z, .2, N0); b.p.y = h; const vn = b.v.dot(n); if (vn < 0) { b.v.addScaledVector(n, -vn * 1.28); b.v.multiplyScalar(.72); b.w.multiplyScalar(.6); } if (b.v.lengthSq() < .02 || (b.t += dt) > 4) b.on = false; } M.compose(b.p, b.q, s.set(b.r, b.r * .8, b.r)); this.dyn.setMatrixAt(i, M); }); if (up) this.dyn.instanceMatrix.needsUpdate = true;
  }
}
const Z0 = new T.Matrix4().makeScale(0, 0, 0), N0 = new T.Vector3();
