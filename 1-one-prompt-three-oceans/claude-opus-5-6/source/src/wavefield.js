// The sea state. One set of wave components drives BOTH the GPU surface and the CPU physics,
// so what the boat feels is what you see.
import { shoreDist, shoreGrad, smoothDepth, BEACH } from './terrain-shape.js';
export const G = 9.81, RHO = 1025, TAU = Math.PI * 2;
export const CASCADES = [
  { L: 320, n: 48, k0: TAU / 190, k1: TAU / 22, spread: .42 },
  { L: 61, n: 52, k0: TAU / 22, k1: TAU / 3.6, spread: .75 },
  { L: 11.3, n: 52, k0: TAU / 3.6, k1: TAU / .42, spread: 1.1 },
];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const omega = (k, h) => Math.sqrt(G * k * Math.tanh(k * h));       // linear dispersion, finite depth
function jonswap(w, wp, U) {                                              // JONSWAP with a wind-dependent high tail
  const s = w <= wp ? .07 : .09, r = Math.exp(-((w - wp) ** 2) / (2 * s * s * wp * wp));
  return .0081 * G * G / w ** 5 * Math.exp(-1.25 * (wp / w) ** 4) * 3.3 ** r;
}
const tma = wh => wh <= 1 ? .5 * wh * wh : wh < 2 ? 1 - .5 * (2 - wh) ** 2 : 1;   // shallow-water limit (TMA)
// Inverse normal CDF (Acklam's central/tail split, low precision is enough here).
function probit(p) { const t = Math.sqrt(-2 * Math.log(Math.min(p, 1 - p))); const z = t - (2.30753 + .27061 * t) / (1 + .99229 * t + .04481 * t * t); return p < .5 ? -z : z; }
export const whitecapFraction = U => Math.min(.35, 3.84e-6 * U ** 3.41);
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export class WaveField {
  constructor(seed = 11) {
    const R = rng(seed);
    this.time = 0; this.shorePhase = 0;
    this.c = CASCADES.map(cs => ({
      ...cs, lam: 1, rmsSlope: .1, jz: 2.5, data: new Float32Array(cs.n * 4),
      w: Array.from({ length: cs.n }, (_, i) => {
        // golden-ratio sequence keeps directions spread evenly over the wavelengths
        const u = clamp(((i + 1) * .61803398875 + R() * .06) % 1, .012, .988);
        return { k: cs.k0 * (cs.k1 / cs.k0) ** ((i + .15 + .7 * R()) / cs.n), off: probit(u), ph: R() * TAU, dir: null, kx: 0, kz: 0, km: 1, ux: 1, uz: 0, om: 1, a: 0, at: 0, fade: 1 };
      }),
    }));
    this.set({ wind: 8, windDir: 200, waveHeight: 1.1, depth: 18, storm: 0 });
    for (const c of this.c) for (const w of c.w) { this._aim(c, w); w.a = w.at; w.fade = 1; }
    this.update(0);
  }
  /** wind m/s, windDir degrees (blowing towards; 0 = +Z, 90 = +X), waveHeight = significant height in m, storm 0..1 */
  set(p) {
    this.p = { ...this.p, ...p };
    const { wind, windDir, waveHeight, depth, storm } = this.p;
    const U = this.U = wind + storm * 14;
    this.depth = depth;
    this.Hs = Math.min(waveHeight + storm * 2.6, .55 * depth);
    this.dir = windDir * Math.PI / 180; this.wx = Math.sin(this.dir); this.wz = Math.cos(this.dir);
    // Peak: fully developed sea for this wind, or longer if the requested height would be too steep.
    const wp = this.wp = clamp(Math.min(.855 * G / Math.max(U, .5), TAU / (4.1 * Math.sqrt(Math.max(this.Hs, .02)))), .6, 3.2);
    this.Tp = TAU / wp;
    const m = [0, 0, 0];
    this.c.forEach((c, ci) => { for (const w of c.w) {
      const k = w.k, h = depth, o = omega(k, h), e = k * 1e-3, dw = (omega(k + e, h) - omega(k - e, h)) / (2 * e);
      const S = jonswap(o, ci === 2 ? Math.min(wp, 2) : wp, U) * tma(o * Math.sqrt(h / G)) * dw, dk = k * Math.log(c.k1 / c.k0) / c.n;
      w.raw = Math.sqrt(2 * S * dk); m[ci] += w.raw ** 2 / 2;
    } });
    const target = this.Hs ** 2 / 16;                                      // Hs = 4 sqrt(m0)
    const f = Math.sqrt(target / (m[0] + m[1])), chop = .35 + clamp(U / 13, 0, .8), f1 = Math.min(f, chop);
    const f0 = Math.min(Math.sqrt(Math.max(0, target - f1 * f1 * m[1]) / Math.max(m[0], 1e-9)), 6);
    const fs = [f0, f1, clamp(.16 + U / 13, .16, 1.15) * (.6 + .4 * Math.min(1, this.Hs))];
    this.c.forEach((c, ci) => { for (const w of c.w) w.at = w.raw * fs[ci]; });
    this.shoreT = clamp(this.Tp * .85, 4.5, 9);
    this.Hb = Math.min(.22 + .45 * this.Hs, 2.2); this.runup = Math.min(.14 + .13 * this.Hs, .75);
  }
  _aim(c, w) {
    const a = this.dir + w.off * c.spread * (1 + .25 * this.p.storm), q = TAU / c.L;
    let nx = Math.round(Math.sin(a) * w.k / q), nz = Math.round(Math.cos(a) * w.k / q);
    if (!nx && !nz) nz = 1;
    w.kx = nx * q; w.kz = nz * q; w.km = Math.hypot(w.kx, w.kz); w.ux = w.kx / w.km; w.uz = w.kz / w.km; w.dir = this.dir;
  }
  update(dt) {
    this.time += dt; this.shorePhase = (this.shorePhase + dt / (this.shoreT)) % 1000;
    const W = whitecapFraction(this.U), z = -probit(Math.max(W, 1e-7));
    for (const c of this.c) {
      let ss = 0; const ease = 1 - Math.exp(-dt / 1.6);
      for (let i = 0; i < c.w.length; i++) {
        const w = c.w[i];
        // A component whose heading is out of date fades out, turns, and fades back in.
        const stale = Math.abs(w.dir - this.dir) > .06;
        w.fade = clamp(w.fade + (stale ? -dt : dt) / (1.2 + (i % 7) * .35), 0, 1);
        if (stale && w.fade <= 0) this._aim(c, w);
        w.a += (w.at - w.a) * ease;
        w.om = omega(w.km, this.depth); w.ph = (w.ph + w.om * dt) % TAU;
        const a = w.A = w.a * w.fade * w.fade * (3 - 2 * w.fade);
        c.data[i * 4] = w.kx; c.data[i * 4 + 1] = w.kz; c.data[i * 4 + 2] = a; c.data[i * 4 + 3] = w.ph;
        ss += a * a * w.km * w.km / 2;
      }
      c.rmsSlope = Math.sqrt(ss); c.lam = Math.min(1.05, .30 / (c.rmsSlope + 1e-6)); c.jz = z;
    }
  }
  att(i, d) { return 1 - Math.exp(-Math.max(d, 0) / (i === 0 ? .45 * this.Hs + .8 : i === 1 ? .7 : .22)); }
  /** Breakers that wrap around the island, plus the swash running up the beach. */
  shore(x, z, s, o) {
    if (s > 98) { o.sh = 0; o.su = 0; return o; }
    const g = shoreGrad(x, z, this._g || (this._g = [0, 0])), sp = Math.max(s, 0), dS = BEACH * sp;
    const off = .55 * Math.sin(x * .045 + 1.3) + .6 * Math.sin(z * .052 + x * .017);
    const ex = .45 + .55 * sstep(-.6, .7, -(g[0] * this.wx + g[1] * this.wz)), set = .78 + .22 * Math.sin(x * .031 + z * .023 + this.shorePhase * .9);
    const T = 2 / (BEACH * Math.sqrt(G)) * (Math.sqrt(dS + .3) - Math.sqrt(.3)), th = TAU * (this.shorePhase + T / this.shoreT) + off;
    const b = .8 * Math.exp(-dS / 1.6), sh = (.5 + .5 * Math.cos(th + b * (Math.cos(th) - 1))) ** (1.5 + 2.5 * Math.exp(-dS / 2));
    const A = Math.min(this.Hb * ex * set, .62 * dS) * (1 - sstep(35, 95, s));
    const sw = this.runup * ex * set * Math.exp(-sp / 9) * (.5 + .5 * Math.cos(TAU * this.shorePhase + off - .9));
    const eta = A * (sh - .3) + sw - (s < -14 ? Math.min(4, (-14 - s) * .25) : 0);
    o.sh = eta; o.su = A * (sh - .3) * Math.sqrt(G / (dS + .5)); o.gx = g[0]; o.gz = g[1]; return o;
  }
  /** Water surface at world (x, z). Cascade 2 is centimetre ripple and is left out of the physics. */
  sample(x, z, o = {}, iters = 3) {
    const s = shoreDist(x, z), d = smoothDepth(s, this.depth), a0 = this.att(0, d), a1 = this.att(1, d);
    let px = x, pz = z, dx = 0, dz = 0;
    for (let it = 0; it <= iters; it++) {
      const last = it === iters; dx = dz = 0; let h = 0, sx = 0, sz = 0, u = 0, v = 0, wz = 0;
      for (let ci = 0; ci < 2; ci++) {
        const c = this.c[ci], at = ci ? a1 : a0; if (at < .01) continue;
        for (let i = 0, W = c.w, n = W.length; i < n; i++) {
          const w = W[i], A = w.A * at; if (A < 1e-4) continue;
          const f = w.kx * px + w.kz * pz - w.ph, sn = Math.sin(f), D = -A * c.lam * sn; dx += w.ux * D; dz += w.uz * D;
          if (last) { const cs = Math.cos(f); h += A * cs; sx -= A * w.kx * sn; sz -= A * w.kz * sn; const q = A * w.om; u += w.ux * q * cs; wz += w.uz * q * cs; v += q * sn; }
        }
      }
      if (last) { o.h = h; o.sx = sx; o.sz = sz; o.vx = u; o.vz = wz; o.vy = v; } else { px = x - dx; pz = z - dz; }
    }
    o.sh = o.su = 0; this.shore(x, z, s, o);
    if (s <= 98) {
      const e = .6, t = this._t || (this._t = {}); const h0 = o.sh;
      this.shore(x + o.gx * e, z + o.gz * e, s + e, t); const ds = clamp((t.sh - h0) / e, -.8, .8);
      this.shore(x, z, s, o); o.h += h0; o.sx += ds * o.gx; o.sz += ds * o.gz; o.vx -= o.su * o.gx * .7; o.vz -= o.su * o.gz * .7;
    }
    o.s = s; return o;
  }
}
