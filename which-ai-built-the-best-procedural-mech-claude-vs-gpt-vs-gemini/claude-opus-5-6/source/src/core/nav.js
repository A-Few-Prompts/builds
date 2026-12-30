// Movement goals. The controller only ever sees the resulting forward, sideways and turn commands.
import { clamp, wrap, yawOf } from './math.js';
export class Nav {
  constructor() { this.mode = 'manual'; this.path = null; this.target = null; this.keys = { f: 0, s: 0, t: 0 }; this.speed = 1; this.done = false; }
  setPath(pts, loop = false) { this.mode = 'path'; this.loop = loop; this.path = pts; this.done = false; this.s = 0; let L = 0; this.cum = pts.map((p, i) => (i ? (L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])) : 0)); this.total = L; }
  at(s) { const P = this.path; let i = 1; while (i < P.length - 1 && this.cum[i] < s) i++; const l = this.cum[i] - this.cum[i - 1] || 1, u = (s - this.cum[i - 1]) / l; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; }
  project(x, y) { const P = this.path; let best = 1e9, s = this.s || 0, off = 0; for (let i = 1; i < P.length; i++) { const l = this.cum[i] - this.cum[i - 1]; if (this.cum[i] < (this.s || 0) - 1.5 || this.cum[i - 1] > (this.s || 0) + 2) continue; const ex = (P[i][0] - P[i - 1][0]) / l, ey = (P[i][1] - P[i - 1][1]) / l, t = clamp((x - P[i - 1][0]) * ex + (y - P[i - 1][1]) * ey, 0, l), d = Math.hypot(x - P[i - 1][0] - ex * t, y - P[i - 1][1] - ey * t); if (d < best) { best = d; s = this.cum[i - 1] + t; off = ex * (y - P[i - 1][1]) - ey * (x - P[i - 1][0]); } } return { s, off }; }
  goal(S, out) {
    const p = S.P[0], yaw = yawOf(S.Q[0]), v = this.speed;
    if (this.mode === 'manual') { out.vx = this.keys.f * v; out.vy = this.keys.s * v * 0.5; out.wz = this.keys.t * 0.7; return out; }
    let tx, ty, stop = 0.35;
    if (this.mode === 'path') { const q = this.project(p[0], p[1]); this.s = Math.max(this.s, q.s); this.off = q.off; const la = clamp(1.1 + 0.5 * v, 1, 2.2); if (this.s >= this.total - 0.05) { if (this.loop) this.s = q.s = 0; else this.done = true; } if (q.s + la > this.total) { const a = this.path[this.path.length - 2], b = this.path[this.path.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = q.s + la - this.total; tx = b[0] + ((b[0] - a[0]) / l) * k; ty = b[1] + ((b[1] - a[1]) / l) * k; } else [tx, ty] = this.at(q.s + la); stop = -1; }
    else { if (!this.target) { out.vx = out.vy = out.wz = 0; return out; } [tx, ty] = this.target; }
    const dx = tx - p[0], dy = ty - p[1], d = Math.hypot(dx, dy); if (d < stop) { out.vx = out.vy = out.wz = 0; this.arrived = true; return out; } this.arrived = false;
    const e = wrap(Math.atan2(dy, dx) - yaw); out.vx = v * clamp(1.25 * Math.cos(e), 0.15, 1) * (stop > 0 ? clamp(d / 1.2, 0.35, 1) : 1); out.vy = 0; out.wz = clamp(1.3 * e, -0.7, 0.7); return out;
  }
}
