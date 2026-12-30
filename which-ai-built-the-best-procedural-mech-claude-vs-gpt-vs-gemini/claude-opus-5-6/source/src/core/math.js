// Small vector / quaternion helpers. Vectors are [x,y,z]; quaternions [w,x,y,z]; world is z-up.
export const D2R = Math.PI / 180, R2D = 180 / Math.PI;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * t * (t * (6 * t - 15) + 10); };
export const dsmooth = (t) => (t <= 0 || t >= 1 ? 0 : 30 * t * t * (t - 1) * (t - 1));
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const mad = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const qmul = (a, b) => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
  a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
  a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
export const qconj = (q) => [q[0], -q[1], -q[2], -q[3]];
export const qnorm = (q) => { const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
export const qrot = (q, v) => {
  const w = q[0], x = q[1], y = q[2], z = q[3];
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
};
export const qirot = (q, v) => qrot(qconj(q), v);
export const qaxis = (a, ang) => { const s = Math.sin(ang / 2); return [Math.cos(ang / 2), a[0] * s, a[1] * s, a[2] * s]; };
// intrinsic X then Y then Z, degrees; m = mirror sign (reflection through the local XZ plane)
export const qeulerDeg = (r, m = 1) => qmul(qmul(qaxis([1, 0, 0], r[0] * D2R * m), qaxis([0, 1, 0], r[1] * D2R)), qaxis([0, 0, 1], r[2] * D2R * m));
export const yawOf = (q) => Math.atan2(2 * (q[0] * q[3] + q[1] * q[2]), 1 - 2 * (q[2] * q[2] + q[3] * q[3]));
export const qyaw = (a) => [Math.cos(a / 2), 0, 0, Math.sin(a / 2)];
export const wrap = (a) => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
export const frac = (x) => x - Math.floor(x);
// quaternion from orthonormal column axes
export const qcols = (X, Y, Z) => {
  const m00 = X[0], m10 = X[1], m20 = X[2], m01 = Y[0], m11 = Y[1], m21 = Y[2], m02 = Z[0], m12 = Z[1], m22 = Z[2];
  const t = m00 + m11 + m22; let q;
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [s / 4, (m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s]; }
  else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; q = [(m21 - m12) / s, s / 4, (m01 + m10) / s, (m02 + m20) / s]; }
  else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; q = [(m02 - m20) / s, (m01 + m10) / s, s / 4, (m12 + m21) / s]; }
  else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; q = [(m10 - m01) / s, (m02 + m20) / s, (m12 + m21) / s, s / 4]; }
  return qnorm(q);
};
// rotation vector taking q to target (world frame)
export const qerr = (qt, q) => {
  let e = qmul(qt, qconj(q)); if (e[0] < 0) e = e.map((x) => -x);
  const s = Math.hypot(e[1], e[2], e[3]); if (s < 1e-9) return [0, 0, 0];
  const a = 2 * Math.atan2(s, e[0]) / s; return [e[1] * a, e[2] * a, e[3] * a];
};
export function rng(seed) { let a = (seed >>> 0) || 1; const f = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.range = (l, h) => l + (h - l) * f(); f.int = (l, h) => Math.floor(l + (h - l + 1) * f()); f.pick = (arr) => arr[Math.floor(f() * arr.length)]; return f; }
// convex hull of 2D points (flat array of [x,y]); returns CCW list
export function hull2(pts) {
  if (pts.length < 3) return pts.slice();
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const h = []; for (const q of p) { while (h.length >= 2 && c(h[h.length - 2], h[h.length - 1], q) <= 1e-9) h.pop(); h.push(q); }
  const l = h.length + 1; for (let i = p.length - 2; i >= 0; i--) { const q = p[i]; while (h.length >= l && c(h[h.length - 2], h[h.length - 1], q) <= 1e-9) h.pop(); h.push(q); }
  h.pop(); return h;
}
// nearest point of hull to q, and signed margin (+ inside)
export function hullNear(h, x, y) {
  const n = h.length; if (!n) return { m: -9, x, y };
  if (n === 1) return { m: -Math.hypot(h[0][0] - x, h[0][1] - y), x: h[0][0], y: h[0][1] };
  let inside = n > 2, best = 1e9, bx = 0, by = 0;
  for (let i = 0; i < n; i++) {
    const a = h[i], b = h[(i + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1], l2 = ex * ex + ey * ey || 1e-12;
    if (n > 2 && ex * (y - a[1]) - ey * (x - a[0]) < 0) inside = false;
    const t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / l2, 0, 1), px = a[0] + ex * t, py = a[1] + ey * t, d = Math.hypot(px - x, py - y);
    if (d < best) { best = d; bx = px; by = py; }
  }
  return inside ? { m: best, x, y } : { m: -best, x: bx, y: by };
}
export const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
