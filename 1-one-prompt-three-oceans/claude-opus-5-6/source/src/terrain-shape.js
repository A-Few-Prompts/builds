// Island and seabed shape. Pure functions, used by the mesh, the GPU map and the physics.
export const ISLAND = { x: 6, z: 178 };
export const BEACH = .085;               // beach gradient near the waterline
const TAU = Math.PI * 2;
const rad = a => 86 + 14 * Math.sin(2 * a + .6) + 9 * Math.sin(3 * a + 2.1) + 5 * Math.sin(5 * a + .4);
const drad = a => 28 * Math.cos(2 * a + .6) + 27 * Math.cos(3 * a + 2.1) + 25 * Math.cos(5 * a + .4);
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967295; };
export function vnoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
export const fbm = (x, y, o = 4) => { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= .5; } return s; };
const sstep = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** Signed distance to the shoreline: > 0 offshore, < 0 on land. */
export function shoreDist(x, z) {
  const dx = x - ISLAND.x, dz = z - ISLAND.z, r = Math.hypot(dx, dz) || 1e-6, a = Math.atan2(dz, dx), k = drad(a) / Math.max(r, 40);
  return (r - rad(a)) / Math.sqrt(1 + k * k);
}
export function shoreGrad(x, z, out = [0, 0]) {
  const e = .5, gx = shoreDist(x + e, z) - shoreDist(x - e, z), gz = shoreDist(x, z + e) - shoreDist(x, z - e), l = Math.hypot(gx, gz) || 1;
  out[0] = gx / l; out[1] = gz / l; return out;
}
export const relief = (x, z) => fbm(x * .035, z * .035, 4) - .47;
/** Ground height; `depth` is the offshore water depth. Pass cached s and relief to skip recomputing. */
export function groundFrom(s, n, depth) {
  if (s < 0) { const u = -s; return u * BEACH * Math.min(1, 1.15 - u / 200) + 13 * sstep(13, 72, u) * (.75 + 1.5 * n) + n * 1.2 * sstep(4, 16, u); }
  const d = depth * (1 - Math.exp(-BEACH * s / depth));
  return -d + n * 1.7 * Math.min(1, d / 6) * Math.min(1, s / 25);
}
export const groundHeight = (x, z, depth) => groundFrom(shoreDist(x, z), relief(x, z), depth);
export const smoothDepth = (s, depth) => s <= 0 ? 0 : depth * (1 - Math.exp(-BEACH * s / depth));
