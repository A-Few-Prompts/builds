// Diagnostic overlays, drawn as one batch of screen-width lines plus a few instanced markers.
import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

const MAX = 5200, C = { target: [1, 0.36, 0.02], chain: [0.85, 0.83, 0.76], ray: [0.02, 0.28, 0.9], bad: [0.9, 0.03, 0.01], arc: [0.05, 0.75, 0.1], trail: [0.95, 0.62, 0.06], com: [0.95, 0.01, 0.16], hull: [0.02, 0.62, 0.6] };
export class DebugView {
  constructor(scene, sim) {
    this.s = sim; this.on = { targets: false, chains: false, rays: false, paths: false, com: false }; const g = this.g = new LineSegmentsGeometry(); g.setPositions(new Float32Array(MAX * 6)); g.setColors(new Float32Array(MAX * 6)); this.P = g.attributes.instanceStart.data; this.K = g.attributes.instanceColorStart.data; this.P.setUsage(THREE.DynamicDrawUsage);
    this.mat = new LineMaterial({ vertexColors: true, linewidth: 2.2, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, fog: false }); this.o = new LineSegments2(g, this.mat); this.o.frustumCulled = false; this.o.renderOrder = 20; scene.add(this.o);
    this.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ depthTest: false, transparent: true, fog: false }), 40); this.dots.frustumCulled = false; this.dots.renderOrder = 21; scene.add(this.dots); this.trail = sim.legs.map(() => []); this.m = new THREE.Matrix4(); this.c = new THREE.Color(); this.dots.setColorAt(0, this.c); this.route = null;
  }
  line(a, b, c) { this.seg(a.x, a.y, a.z, b.x, b.y, b.z, c); }
  seg(ax, ay, az, bx, by, bz, c, d = c) { if (this.n >= MAX) return; const i = this.n++ * 6; const p = this.P.array, k = this.K.array; p[i] = ax; p[i + 1] = ay; p[i + 2] = az; p[i + 3] = bx; p[i + 4] = by; p[i + 5] = bz; k[i] = c[0]; k[i + 1] = c[1]; k[i + 2] = c[2]; k[i + 3] = d[0]; k[i + 4] = d[1]; k[i + 5] = d[2]; }
  dot(p, r, c) { if (this.dn >= 40) return; this.m.makeScale(r, r, r).setPosition(p.x, p.y, p.z); this.dots.setMatrixAt(this.dn, this.m); this.dots.setColorAt(this.dn++, this.c.setRGB(...c)); }
  ring(p, r, c, n = 20) { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; this.seg(p.x + Math.cos(a) * r, p.y + 0.012, p.z + Math.sin(a) * r, p.x + Math.cos(b) * r, p.y + 0.012, p.z + Math.sin(b) * r, c); } }
  update() {
    const s = this.s, O = this.on; this.n = 0; this.dn = 0;
    s.legs.forEach((l, i) => { const T = this.trail[i], f = l.foot, q = T[T.length - 1]; if (!q || (q[0] - f.x) ** 2 + (q[1] - f.y) ** 2 + (q[2] - f.z) ** 2 > 0.0016) { T.push([f.x, f.y, f.z]); if (T.length > 90) T.shift(); } });
    if (this.route) { const R = this.route, W = s.w; for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i], n = Math.min(120, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.22)); for (let k = 0; k < n; k += 2) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n, u = a[0] + (b[0] - a[0]) * (k + 1) / n, v = a[1] + (b[1] - a[1]) * (k + 1) / n; this.seg(x, W.ground(x, z) + 0.04, z, u, W.ground(u, v) + 0.04, v, C.trail); } } const e = R[R.length - 1], y = W.ground(e[0], e[1]) + 0.03; for (const r of [0.14, 0.3]) this.ring({ x: e[0], y, z: e[1] }, r, C.trail, 28); }
    for (const l of s.legs) {
      const J = l.joints;
      if (O.chains) { for (let k = 0; k < 4; k++) this.line(J[k], J[k + 1], l.limited ? C.bad : C.chain); for (let k = 0; k < 5; k++) this.dot(J[k], k === 4 ? 0.02 : 0.026, l.limited ? C.bad : k === 4 ? C.target : C.chain); }
      if (O.targets) { const p = l.stance ? l.foot : l.target, c = l.stance ? C.target : C.arc, r = 0.11; this.ring(p, l.stance ? 0.06 + 0.32 * l.load : 0.1, c); this.seg(p.x - r, p.y + 0.012, p.z, p.x + r, p.y + 0.012, p.z, c); this.seg(p.x, p.y + 0.012, p.z - r, p.x, p.y + 0.012, p.z + r, c); if (l.stance) this.seg(p.x, p.y, p.z, p.x + l.normal.x * l.load * 1.5, p.y + l.normal.y * l.load * 1.5, p.z + l.normal.z * l.load * 1.5, c); }
      if (O.rays) { for (const [x, y, z, c] of l.rays) { const k = Math.min(1, c / 0.5), col = [C.ray[0] + (C.bad[0] - C.ray[0]) * k, C.ray[1] + (C.bad[1] - C.ray[1]) * k, C.ray[2] + (C.bad[2] - C.ray[2]) * k]; this.seg(x, y + 0.42, z, x, y, z, [col[0] * 0.3, col[1] * 0.3, col[2] * 0.3], col); this.seg(x - 0.018, y + 0.01, z, x + 0.018, y + 0.01, z, col); } }
      if (O.paths) { const T = this.trail[l.i]; for (let i = 1; i < T.length; i++) { const k = i / T.length; this.seg(...T[i - 1], ...T[i], [C.trail[0] * k, C.trail[1] * k, C.trail[2] * k]); } if (!l.stance) for (let i = 1; i < 17; i++) this.line(l.arc[i - 1], l.arc[i], C.arc); }
    }
    if (O.com) { const h = s.support, g = s.w.ground(s.com.x, s.com.z), ys = p => s.w.ground(p[0], p[1]) + 0.03, ok = s.margin > 0 ? C.hull : C.bad; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; this.seg(a[0], ys(a), a[1], b[0], ys(b), b[1], ok); } this.dot(s.com, 0.045, C.com); this.seg(s.com.x, s.com.y, s.com.z, s.com.x, g, s.com.z, C.com); this.ring({ x: s.com.x, y: g + 0.02, z: s.com.z }, 0.09, C.com); this.ring({ x: s.cop.x, y: s.w.ground(s.cop.x, s.cop.z) + 0.02, z: s.cop.z }, 0.05, C.target); }
    this.g.instanceCount = this.n; this.o.visible = this.n > 0; this.P.needsUpdate = this.K.needsUpdate = true; this.dots.count = this.dn; this.dots.visible = this.dn > 0; this.dots.instanceMatrix.needsUpdate = true; if (this.dots.instanceColor) this.dots.instanceColor.needsUpdate = true;
  }
}
