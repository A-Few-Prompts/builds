import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const cache = new Map(), memo = (k, f) => { let g = cache.get(k); if (!g) cache.set(k, g = f()); return g; };
const R = (n) => Math.round(n * 1e4) / 1e4;
export const G = {
  box: (w, h, d) => memo(`b${R(w)},${R(h)},${R(d)}`, () => new THREE.BoxGeometry(w, h, d)),
  rbox: (w, h, d, r = .02, s = 2) => memo(`r${R(w)},${R(h)},${R(d)},${R(r)},${s}`, () => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01))),
  cyl: (rt, rb, h, n = 20, open = false) => memo(`c${R(rt)},${R(rb)},${R(h)},${n},${open}`, () => new THREE.CylinderGeometry(rt, rb, h, n, 1, open)),
  sph: (r, n = 18) => memo(`s${R(r)},${n}`, () => new THREE.SphereGeometry(r, n, Math.ceil(n * .7))),
  cap: (r, l, n = 10) => memo(`k${R(r)},${R(l)},${n}`, () => new THREE.CapsuleGeometry(r, l, 4, n)),
  tor: (r, t, n = 28, a = 6.2832) => memo(`t${R(r)},${R(t)},${n},${R(a)}`, () => new THREE.TorusGeometry(r, t, 8, n, a)),
  plane: (w, h) => memo(`p${R(w)},${R(h)}`, () => new THREE.PlaneGeometry(w, h)),
  disc: (r, n = 28) => memo(`d${R(r)},${n}`, () => new THREE.CircleGeometry(r, n)),
  lathe: (pts, n = 24) => memo('l' + pts.join() + n, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n)),
  tube: (pts, r, n = 20, m = 8) => memo('u' + pts.join() + r, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, m)),
};
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3(), _c = new THREE.Color(), _box = new THREE.Box3();
/* Collects parts and merges them into one mesh per material. aIdx = (section-cut group, glow slot) */
export class Builder {
  constructor(mats, occ = null) { this.mats = mats; this.b = new Map(); this.m = new THREE.Matrix4(); this.st = []; this.cut = 0; this.occ = occ; this.seed = 0; }
  at(x, y, z, ry, fn, rx = 0, rz = 0) { this.st.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1))); fn(); this.m = this.st.pop(); return this; }
  add(geo, mat, x = 0, y = 0, z = 0, o = {}) {
    const md = this.mats[mat]; if (!md) throw new Error('material ' + mat);
    const ud = md.userData, m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), new THREE.Vector3(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1)); m.premultiply(this.m);
    const pa = geo.attributes.position, na = geo.attributes.normal, ua = geo.attributes.uv, ca = geo.attributes.color, n = pa.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), T = new Float32Array(n * 2), C = new Float32Array(n * 3), I = new Float32Array(n * 2);
    _nm.getNormalMatrix(m); _c.set(o.tint ?? '#ffffff'); const cut = o.cut ?? this.cut, glow = o.glow ?? 0;
    geo.boundingBox || geo.computeBoundingBox(); const bb = geo.boundingBox, ex = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z], k = 1 / ud.size, jit = (ud.world || ud.keepUV) ? 0 : (this.seed = (this.seed + .377) % 1);
    for (let i = 0; i < n; i++) {
      _v.fromBufferAttribute(pa, i); _n.fromBufferAttribute(na, i); const lx = _v.x * (o.sx ?? 1), ly = _v.y * (o.sy ?? 1), lz = _v.z * (o.sz ?? 1); const an = [Math.abs(_n.x), Math.abs(_n.y), Math.abs(_n.z)];
      _v.applyMatrix4(m); _n.applyMatrix3(_nm).normalize(); P[i * 3] = _v.x; P[i * 3 + 1] = _v.y; P[i * 3 + 2] = _v.z; N[i * 3] = _n.x; N[i * 3 + 1] = _n.y; N[i * 3 + 2] = _n.z;
      let u, v;
      if (ud.keepUV) { u = ua.getX(i); v = ua.getY(i); }
      else if (ud.world) { const ax = Math.abs(_n.x), ay = Math.abs(_n.y), az = Math.abs(_n.z); if (ay >= ax && ay >= az) { u = _v.x; v = _v.z; } else if (ax >= az) { u = _v.z; v = _v.y; } else { u = _v.x; v = _v.y; } if (o.swap) [u, v] = [v, u]; u *= k; v *= k; }
      else { let a, b, ea, eb; if (an[0] >= an[1] && an[0] >= an[2]) { a = lz; b = ly; ea = ex[2]; eb = ex[1]; } else if (an[1] >= an[2]) { a = lx; b = lz; ea = ex[0]; eb = ex[2]; } else { a = lx; b = ly; ea = ex[0]; eb = ex[1]; } if (ud.grain && eb > ea) [a, b] = [b, a]; u = a * k + jit; v = b * k + jit * 1.7; }
      T[i * 2] = u; T[i * 2 + 1] = v; C[i * 3] = _c.r * (ca ? ca.getX(i) : 1); C[i * 3 + 1] = _c.g * (ca ? ca.getY(i) : 1); C[i * 3 + 2] = _c.b * (ca ? ca.getZ(i) : 1); I[i * 2] = cut; I[i * 2 + 1] = glow;
    }
    let idx; if (geo.index) idx = geo.index.array; else { idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i; }
    const key = mat + (o.nocast ? '|n' : ''); let L = this.b.get(key); if (!L) this.b.set(key, L = []); L.push({ P, N, T, C, I, idx });
    if (this.occ && o.occ !== false && !['glass', 'leaf', 'smoke'].includes(mat)) { _box.copy(bb).applyMatrix4(m); const s = _box.getSize(_v); if (o.occ || (Math.max(s.x, s.y, s.z) > .3 && s.x * s.y * s.z > .004)) this.occ.push([_box.min.x, _box.min.y, _box.min.z, _box.max.x, _box.max.y, _box.max.z, cut]); }
    return this;
  }
  box(w, h, d, mat, x, y, z, o) { return this.add(G.box(w, h, d), mat, x, y, z, o); }
  rb(w, h, d, r, mat, x, y, z, o) { return this.add(G.rbox(w, h, d, r, o?.seg ?? 2), mat, x, y, z, o); }
  cyl(rt, rb, h, mat, x, y, z, o) { return this.add(G.cyl(rt, rb, h, o?.n ?? 20), mat, x, y, z, o); }
  /* a thin rod between two points */
  rod(a, b, r, mat, o = {}) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(); const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), 'YXZ'); A.add(B).multiplyScalar(.5); return this.add(G.cyl(r, o.r2 ?? r, l, o.n ?? 8), mat, A.x, A.y, A.z, { ...o, rx: e.x, ry: e.y, rz: e.z }); }
  build(name = '') {
    const g = new THREE.Group(); g.name = name;
    for (const [key, L] of this.b) {
      const [mat, nc] = key.split('|'); let nv = 0, ni = 0; for (const p of L) { nv += p.P.length / 3; ni += p.idx.length; }
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), T = new Float32Array(nv * 2), C = new Float32Array(nv * 3), I = new Float32Array(nv * 2), X = new Uint32Array(ni); let v = 0, i = 0;
      for (const p of L) { P.set(p.P, v * 3); N.set(p.N, v * 3); T.set(p.T, v * 2); C.set(p.C, v * 3); I.set(p.I, v * 2); for (let j = 0; j < p.idx.length; j++) X[i + j] = p.idx[j] + v; v += p.P.length / 3; i += p.idx.length; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(T, 2)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); geo.setAttribute('aIdx', new THREE.BufferAttribute(I, 2)); geo.setIndex(new THREE.BufferAttribute(X, 1));
      const me = new THREE.Mesh(geo, this.mats[mat]); me.name = key; me.castShadow = !nc && mat !== 'glass' && mat !== 'smoke'; me.receiveShadow = true; if (mat === 'glass' || mat === 'smoke') me.renderOrder = 5; g.add(me);
    }
    this.b.clear(); return g;
  }
}
