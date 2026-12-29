/**
 * Deterministic seeded PRNG and multi-octave procedural noise utilities
 * used consistently across lunar terrain, craters, boulders, and PBR textures.
 */

export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

// Fast deterministic integer hash -> [-1, 1]
function hash2(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  h = (h ^ (h >>> 13)) | 0;
  h = Math.imul(h, 1274126177);
  h = h ^ (h >>> 16);
  return ((h & 0x7fffffff) / 0x3fffffff) - 1.0;
}

function hash2Unsigned(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  h = (h ^ (h >>> 13)) | 0;
  h = Math.imul(h, 1274126177);
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967295;
}

export function valueNoise2D(x: number, y: number, seed = 1337): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);

  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

/**
 * Tileable 2D value noise with exact integer period for seamless PBR maps.
 */
export function tileableNoise2D(
  x: number,
  y: number,
  periodX: number,
  periodY: number,
  seed = 42
): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const x0 = ((ix % periodX) + periodX) % periodX;
  const x1 = (x0 + 1) % periodX;
  const y0 = ((iy % periodY) + periodY) % periodY;
  const y1 = (y0 + 1) % periodY;

  const a = hash2(x0, y0, seed);
  const b = hash2(x1, y0, seed);
  const c = hash2(x0, y1, seed);
  const d = hash2(x1, y1, seed);

  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

export function tileableFbm2D(
  u: number,
  v: number,
  basePeriod: number,
  octaves: number,
  seed = 42,
  gain = 0.5
): number {
  let value = 0;
  let amp = 0.5;
  let norm = 0;
  let period = basePeriod;
  for (let i = 0; i < octaves; i++) {
    value += amp * tileableNoise2D(u * period, v * period, period, period, seed + i * 97);
    norm += amp;
    amp *= gain;
    period *= 2;
  }
  return value / norm;
}

export function fbm2D(
  x: number,
  y: number,
  octaves = 5,
  seed = 1337,
  lacunarity = 2.02,
  gain = 0.5
): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise2D(x * freq, y * freq, seed + i * 131);
    norm += amp;
    amp *= gain;
    freq *= lacunarity;
  }
  return sum / norm;
}

export function ridgedFbm2D(
  x: number,
  y: number,
  octaves = 4,
  seed = 9001,
  lacunarity = 2.1,
  gain = 0.52
): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let weight = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    let n = 1.0 - Math.abs(valueNoise2D(x * freq, y * freq, seed + i * 211));
    n = n * n * weight;
    weight = clamp(n * 1.8, 0.25, 1.0);
    sum += n * amp;
    norm += amp;
    amp *= gain;
    freq *= lacunarity;
  }
  return sum / norm;
}

/**
 * Tileable Voronoi cellular distance for fractured lunar rock facets and foil crinkles.
 * Returns { f1, f2, edge } where edge = f2 - f1 is crisp near cell fractures.
 */
export function tileableVoronoi2D(
  u: number,
  v: number,
  cells: number,
  seed = 555
): { f1: number; f2: number; edge: number; cellId: number } {
  const gx = u * cells;
  const gy = v * cells;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);

  let f1 = 10;
  let f2 = 10;
  let cellId = 0;

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = (((ix + dx) % cells) + cells) % cells;
      const cy = (((iy + dy) % cells) + cells) % cells;
      const rx = hash2Unsigned(cx, cy, seed);
      const ry = hash2Unsigned(cx, cy, seed + 7919);
      const px = ix + dx + rx;
      const py = iy + dy + ry;
      const dist = Math.hypot(px - gx, py - gy);
      if (dist < f1) {
        f2 = f1;
        f1 = dist;
        cellId = hash2Unsigned(cx, cy, seed + 3571);
      } else if (dist < f2) {
        f2 = dist;
      }
    }
  }

  return { f1, f2, edge: f2 - f1, cellId };
}
