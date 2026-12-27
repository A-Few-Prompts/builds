import { rng, clamp, lerp, smooth } from '../mathx.js';
/* Every surface here is generated in code at start-up: no image files. */
const P = new Uint8Array(1024); { const r = rng(77); for (let i = 0; i < 512; i++) P[i] = P[i + 512] = (r() * 256) | 0; }
const V = new Float32Array(256); { const r = rng(5); for (let i = 0; i < 256; i++) V[i] = r(); }
function vn(x, y, px, py, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px, y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
  const h = (a, b) => V[P[P[(a + s * 17) & 255] + (b & 255)]];
  const a = h(x0, y0), b = h(x1, y0), c = h(x0, y1), d = h(x1, y1);
  return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy;
}
export function fbm(u, v, px, py, oct = 4, s = 0) { let a = 0, w = .5, t = 0; for (let i = 0; i < oct; i++) { a += w * vn(u * px, v * py, px, py, s + i); t += w; w *= .5; px *= 2; py *= 2; } return a / t; }

function surface(size, bump, gen) {
  const n = size * size, col = new Uint8ClampedArray(n * 4), H = new Float32Array(n), rgh = new Uint8ClampedArray(n * 4), nor = new Uint8ClampedArray(n * 4);
  const o = [0, 0, 0, 0, 0];
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) {
    gen(x / size, y / size, o); const j = i * 4;
    col[j] = o[0] * 255; col[j + 1] = o[1] * 255; col[j + 2] = o[2] * 255; col[j + 3] = 255; H[i] = o[3];
    rgh[j] = rgh[j + 2] = 0; rgh[j + 1] = o[4] * 255; rgh[j + 3] = 255;
  }
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i++) {
    const l = H[y * size + (x + size - 1) % size], r = H[y * size + (x + 1) % size], u = H[((y + size - 1) % size) * size + x], d = H[((y + 1) % size) * size + x];
    let nx = (l - r) * bump, ny = (u - d) * bump; const k = 1 / Math.hypot(nx, ny, 1); const j = i * 4;
    nor[j] = (nx * k * .5 + .5) * 255; nor[j + 1] = (ny * k * .5 + .5) * 255; nor[j + 2] = (k * .5 + .5) * 255; nor[j + 3] = 255;
  }
  return { size, col, nor, rgh };
}
const set = (o, r, g, b, h, ro) => { o[0] = r; o[1] = g; o[2] = b; o[3] = h; o[4] = ro; };
const hash = (i, s = 0) => V[P[(i * 7 + s * 31) & 255]];
/* long wood grain running along u */
function grain(u, v, seed, px = 2, py = 22) {
  const w = fbm(u, v, px, 6, 3, seed) * .12;
  const a = fbm(u, v + w, px, py, 4, seed + 3), f = fbm(u, v, px * 4, py * 8, 2, seed + 7);
  const ring = .5 + .5 * Math.sin((v * 1 + w * 1.6 + hash(seed, 3)) * 62.83);
  return clamp(a * .62 + f * .22 + ring * .16);
}
export const recipes = {
  oakFloor: [1024, 2.2, (u, v, o) => {
    const rows = 12, r = Math.floor(v * rows), fv = v * rows - r, off = hash(r, 1), uu = (u * 2 + off) % 2, k = Math.floor(uu), fu = uu - k, id = r * 3 + k;
    const g = grain((u + hash(id, 4)) % 1, (v + hash(id, 5)) % 1, 1, 3, 40), tone = .86 + hash(id, 2) * .2;
    const gap = Math.min(smooth(0, .035, Math.min(fv, 1 - fv)), smooth(0, .0032, Math.min(fu, 1 - fu)));
    const t = tone * (.8 + g * .32) * lerp(.55, 1, gap); set(o, .80 * t, .69 * t, .555 * t, gap * .5 + g * .12, .42 + g * .16);
  }],
  deck: [512, 2.4, (u, v, o) => {
    const rows = 8, r = Math.floor(v * rows), fv = v * rows - r, g = grain((u + hash(r, 4)) % 1, v, 2 + r % 3, 2, 32), tone = .85 + hash(r, 2) * .22;
    const gap = smooth(0, .06, Math.min(fv, 1 - fv)); const t = tone * (.78 + g * .34) * lerp(.22, 1, gap); set(o, .68 * t, .585 * t, .49 * t, gap * .7 + g * .16, .68 + g * .15);
  }],
  boards: [1024, 3.0, (u, v, o) => { /* vertical cladding, boards across u */
    const n = 16, r = Math.floor(u * n), fu = u * n - r, g = grain((v + hash(r, 4)) % 1, (u + hash(r, 9)) % 1, 1 + r % 4, 2, 48), tone = .8 + hash(r, 2) * .28;
    const gap = smooth(0.0, .09, Math.min(fu, 1 - fu)); const t = tone * (.74 + g * .4) * lerp(.16, 1, gap); set(o, .93 * t, .86 * t, .79 * t, gap * 1.1 + g * .12, .62 + g * .2);
  }],
  grain: [512, 1.0, (u, v, o) => { const g = grain(u, v, 4, 1, 14); const t = .7 + g * .36; set(o, t, t * .97, t * .93, g * .22, .38 + g * .2); }],
  limewash: [512, 1.6, (u, v, o) => {
    const a = fbm(u, v, 3, 3, 5, 2), b = fbm(u, v, 24, 24, 3, 6), t = .86 + (a - .5) * .16 + (b - .5) * .06; set(o, t, t * .985, t * .955, b * .4 + a * .3, .86 + b * .1);
  }],
  paint: [256, .5, (u, v, o) => { const b = fbm(u, v, 40, 40, 2, 9), a = fbm(u, v, 3, 3, 3, 4), t = .94 + (a - .5) * .035; set(o, t, t, t, b * .35, .82 + b * .1); }],
  concrete: [512, 1.6, (u, v, o) => {
    const a = fbm(u, v, 4, 4, 5, 12), b = fbm(u, v, 48, 48, 2, 3), pit = smooth(.8, .9, fbm(u, v, 36, 36, 1, 15)); const jt = Math.min(smooth(0, .006, Math.min(u, 1 - u)), smooth(0, .006, Math.min(v, 1 - v)));
    const t = (.68 + (a - .5) * .24 + (b - .5) * .07 - pit * .08) * lerp(.7, 1, jt); set(o, t, t * .99, t * .965, b * .15 - pit * .5 + jt * .5, .66 + a * .2);
  }],
  marble: [1024, .2, (u, v, o) => {
    const w = fbm(u, v, 3, 3, 5, 21), w2 = fbm(u, v, 5, 5, 4, 33); const r1 = 1 - Math.abs(2 * fbm((u + w * .28 + 1) % 1, (v + w2 * .28 + 1) % 1, 3, 3, 4, 8) - 1), r2 = 1 - Math.abs(2 * fbm((u + w2 * .3) % 1, (v + w * .3) % 1, 6, 6, 3, 18) - 1);
    const vein = Math.pow(r1, 22) * .5 + Math.pow(r2, 26) * .22, c = .91 + (w - .5) * .08; set(o, c - vein * .5, c - vein * .52, c * .985 - vein * .5, 0, .16 + vein * .15);
  }],
  tile: [512, 2.4, (u, v, o) => { /* glazed vertical tile */
    const nx = 10, ny = 4, i = Math.floor(u * nx), j = Math.floor(v * ny), fu = u * nx - i, fv = v * ny - j, id = i * 5 + j * 13;
    const g = Math.min(smooth(0, .07, Math.min(fu, 1 - fu)), smooth(0, .028, Math.min(fv, 1 - fv))), w = fbm(u, v, 12, 8, 3, 7), t = (.72 + hash(id, 3) * .3 + (w - .5) * .25);
    set(o, lerp(.78, t, g), lerp(.77, t, g), lerp(.73, t, g), g * .9 + w * .32, lerp(.8, .14, g));
  }],
  slab: [512, 1.6, (u, v, o) => { /* large stone tiles 2x2 */
    const i = Math.floor(u * 2), j = Math.floor(v * 2), fu = u * 2 - i, fv = v * 2 - j, g = Math.min(smooth(0, .008, Math.min(fu, 1 - fu)), smooth(0, .008, Math.min(fv, 1 - fv)));
    const a = fbm(u, v, 5, 5, 5, 3 + i + j * 2), b = fbm(u, v, 60, 60, 2, 5), t = (.74 + (a - .5) * .2 + (b - .5) * .08 + hash(i + j * 2, 8) * .04) * lerp(.62, 1, g); set(o, t, t * .975, t * .93, g * .6 + b * .12, .46 + a * .2);
  }],
  weave: [256, 2.0, (u, v, o) => {
    const n = 48, a = Math.sin(u * n * Math.PI * 2), b = Math.sin(v * n * Math.PI * 2), chk = (Math.floor(u * n * 2) + Math.floor(v * n * 2)) & 1, h = chk ? Math.abs(a) : Math.abs(b), s = fbm(u, v, 16, 16, 3, 2), t = .74 + h * .16 + (s - .5) * .24; set(o, t, t, t, h * .8 + s * .3, .92);
  }],
  boucle: [512, 3.6, (u, v, o) => { const a = fbm(u, v, 44, 44, 2, 2), b = fbm(u, v, 90, 90, 2, 11), c = fbm(u, v, 5, 5, 2, 9), t = .7 + a * .26 + (c - .5) * .08; set(o, t, t * .99, t * .97, a * 1.1 + b * .3, .96); }],
  rug: [512, 3.0, (u, v, o) => { const a = fbm(u, v, 80, 26, 2, 4), l = .5 + .5 * Math.sin(v * Math.PI * 2 * 40), c = fbm(u, v, 4, 4, 3, 14), t = .7 + a * .2 + l * .08 + (c - .5) * .12; set(o, t, t, t, a * .7 + l * .5, .97); }],
  gravel: [512, 4.0, (u, v, o) => { const a = fbm(u, v, 34, 34, 2, 3), b = fbm(u, v, 70, 70, 2, 13), c = fbm(u, v, 4, 4, 3, 6), t = .5 + (a - .5) * .5 + (b - .5) * .3 + (c - .5) * .12; set(o, t * 1.02, t, t * .95, a + b * .6, .95); }],
  grass: [1024, 3.0, (u, v, o) => {
    const a = fbm(u, v, 5, 5, 4, 31), b = fbm(u, v, 110, 70, 2, 13), c = fbm(u, v, 200, 120, 2, 23), t = .32 + (b - .5) * .3 + (c - .5) * .26 + (a - .5) * .14; set(o, clamp(t * .80 + a * .03), clamp(t * 1.06), clamp(t * .46), b + c * .7, .96);
  }],
  metal: [256, .3, (u, v, o) => { const a = fbm(u, v, 2, 90, 3, 3), t = .9 + (a - .5) * .1; set(o, t, t, t, a * .4, .3 + a * .22); }],
};
export function genSurface(name) { const [s, b, g] = recipes[name]; return surface(s, b, g); }
