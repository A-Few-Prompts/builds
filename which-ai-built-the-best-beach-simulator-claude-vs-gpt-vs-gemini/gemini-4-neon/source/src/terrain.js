import * as THREE from 'three';

// Playable beach cove bounds & seabed heightmap parameters
export const TERRAIN_SIZE_X = 280;
export const TERRAIN_SIZE_Z = 260;
export const TERRAIN_CENTER_Z = 18; // Covers Z from -112 (backshore jungle) to +148 (open sea)

export const HEIGHTMAP_MIN_X = -140;
export const HEIGHTMAP_MAX_X = 140;
export const HEIGHTMAP_MIN_Z = -112;
export const HEIGHTMAP_MAX_Z = 148;

// Fast deterministic 2D hash & smooth value noise
function hash2(ix, iz) {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function noise2D(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uz = fz * fz * (3.0 - 2.0 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm2D(x, z, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    val += amp * (noise2D(x * freq, z * freq) * 2.0 - 1.0);
    freq *= 2.04;
    amp *= 0.5;
  }
  return val;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Crescent tropical bay shoreline curve Z(x).
 * Positive Z is towards the ocean; negative Z is inland.
 * Cove bows gently inward in the center and curves seaward at the rocky headlands.
 */
export function getShorelineZ(x) {
  const normX = x / 95.0;
  const bayCurve = 12.0 * (normX * normX) - 2.0; // Headlands jut out ~+10m..+20m seaward
  const organicWiggle =
    Math.sin(x * 0.045 + 0.5) * 3.2 +
    Math.sin(x * 0.11 - 0.9) * 1.35 +
    Math.cos(x * 0.022) * 2.0;
  return bayCurve + organicWiggle;
}

/**
 * Analytical coastal beach + dune + headland + seabed heightfield.
 * y = 0 is mean sea level (tideLevel = 0).
 */
export function getTerrainHeight(x, z) {
  const shoreZ = getShorelineZ(x);
  // Signed distance from shoreline: >0 inland (beach/dunes), <0 seaward (ocean/seabed)
  const inland = shoreZ - z;

  let h = 0;

  if (inland >= 0) {
    // Gentle foreshore beach face (0 to 14m inland -> rises softly to ~1.45m)
    const foreshore = Math.min(inland, 16) * 0.092;
    // Berm crest & gently rolling warm sand dunes behind the foreshore
    const berm = smoothstep(8, 22, inland) * 0.72;
    const duneSlope = Math.max(0, inland - 16) * 0.075;
    const duneUndulation =
      smoothstep(10, 26, inland) *
      (fbm2D(x * 0.024 + 3.1, z * 0.028 - 1.7, 4) * 2.35 +
        Math.sin(x * 0.065 + z * 0.04) * 0.45);
    // Higher vegetated tropical ridge further inland framing the horizon
    const backRidge = smoothstep(42, 95, inland) * (6.8 + fbm2D(x * 0.018, z * 0.02, 3) * 4.2);

    h = foreshore + berm + duneSlope + duneUndulation + backRidge;
  } else {
    // Seaward seabed profile:
    // Shallow crystal turquoise shelf (0..18m offshore -> gently slopes to -1.6m)
    // Subtle submerged sandbar around 22-36m offshore for natural wave shoaling & turquoise glow!
    const distSea = -inland;
    const shallowSlope = -distSea * 0.088;
    const deepDrop = -smoothstep(24, 105, distSea) * 11.5;
    const sandbar = Math.exp(-Math.pow((distSea - 24) / 11.0, 2.0)) * 0.58;
    const seabedRipples = fbm2D(x * 0.045, z * 0.045, 3) * 0.35 * smoothstep(2, 18, distSea);
    h = shallowSlope + deepDrop + sandbar + seabedRipples;
  }

  // Framing rocky headlands on left (x < -58) and right (x > 56) ends of the crescent cove
  const leftHeadland =
    smoothstep(-52, -108, x) *
    smoothstep(-65, 22, inland + 30) *
    (7.8 + fbm2D(x * 0.055 + 7.2, z * 0.055 - 2.3, 4) * 3.8);
  const rightHeadland =
    smoothstep(50, 106, x) *
    smoothstep(-65, 22, inland + 30) *
    (8.6 + fbm2D(x * 0.052 - 4.1, z * 0.058 + 5.1, 4) * 4.1);

  h += leftHeadland + rightHeadland;

  // Fine natural beach micro-undulation
  h += fbm2D(x * 0.14, z * 0.14, 2) * 0.06 * smoothstep(-4, 8, inland);

  return h;
}

/**
 * Compute terrain surface normal via central finite differences
 */
export function getTerrainNormal(x, z, target = new THREE.Vector3()) {
  const eps = 0.35;
  const hL = getTerrainHeight(x - eps, z);
  const hR = getTerrainHeight(x + eps, z);
  const hD = getTerrainHeight(x, z - eps);
  const hU = getTerrainHeight(x, z + eps);
  return target.set(hL - hR, 2.0 * eps, hD - hU).normalize();
}

/**
 * Generates a Float/RGBA DataTexture encoding:
 *   R = normalized terrain height mapped from [-16m, +20m] -> [0, 1]
 *   G = normalized signed distance to shoreline [-120m, +120m] -> [0, 1]
 *   B = rockiness / headland mask [0, 1]
 *   A = vegetation zone mask [0, 1]
 */
export function createHeightmapDataTexture(resolution = 256) {
  const data = new Uint8Array(resolution * resolution * 4);
  for (let iy = 0; iy < resolution; iy++) {
    const v = iy / (resolution - 1);
    const z = HEIGHTMAP_MIN_Z + v * (HEIGHTMAP_MAX_Z - HEIGHTMAP_MIN_Z);
    for (let ix = 0; ix < resolution; ix++) {
      const u = ix / (resolution - 1);
      const x = HEIGHTMAP_MIN_X + u * (HEIGHTMAP_MAX_X - HEIGHTMAP_MIN_X);
      const h = getTerrainHeight(x, z);
      const shoreZ = getShorelineZ(x);
      const inland = shoreZ - z;

      const hNorm = Math.max(0, Math.min(1, (h + 16.0) / 36.0));
      const inlandNorm = Math.max(0, Math.min(1, (inland + 120.0) / 240.0));
      const rockMask = Math.max(
        smoothstep(54, 84, Math.abs(x)) * smoothstep(-24, 16, inland),
        smoothstep(6.2, 11.5, h) * 0.45
      );
      const vegMask =
        smoothstep(14, 28, inland) *
        (1.0 - smoothstep(66, 94, Math.abs(x)) * 0.7);

      const idx = (iy * resolution + ix) * 4;
      data[idx + 0] = Math.round(hNorm * 255);
      data[idx + 1] = Math.round(inlandNorm * 255);
      data[idx + 2] = Math.round(Math.max(0, Math.min(1, rockMask)) * 255);
      data[idx + 3] = Math.round(Math.max(0, Math.min(1, vegMask)) * 255);
    }
  }

  const tex = new THREE.DataTexture(data, resolution, resolution, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a high-resolution beach & seabed geometry with extra vertex concentration
 * along the playable beach & surf zone for razor-sharp sand footprints and coastal contours.
 */
export function createBeachTerrainGeometry(segX = 240, segZ = 220) {
  const geo = new THREE.PlaneGeometry(TERRAIN_SIZE_X, TERRAIN_SIZE_Z, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const rockAttr = new Float32Array(pos.count);

  for (let i = 0; i < pos.count; i++) {
    // Non-linear X and Z distribution: concentrate detail in the central playable beach cove
    const rawX = pos.getX(i) / (TERRAIN_SIZE_X * 0.5); // -1..1
    const rawZ = pos.getZ(i) / (TERRAIN_SIZE_Z * 0.5); // -1..1

    const warpedX = Math.sign(rawX) * (0.62 * Math.abs(rawX) + 0.38 * Math.pow(Math.abs(rawX), 1.65));
    const x = warpedX * (TERRAIN_SIZE_X * 0.5);

    // Concentrate Z vertices around Z = -25..+25 (beach & surf zone)
    const warpedZ = Math.sign(rawZ) * (0.68 * Math.abs(rawZ) + 0.32 * Math.pow(Math.abs(rawZ), 1.55));
    const z = warpedZ * (TERRAIN_SIZE_Z * 0.5) + TERRAIN_CENTER_Z;

    const y = getTerrainHeight(x, z);
    pos.setXYZ(i, x, y, z);

    const shoreZ = getShorelineZ(x);
    const inland = shoreZ - z;
    const headland = smoothstep(55, 86, Math.abs(x)) * smoothstep(-28, 12, inland);
    const slopeMask = smoothstep(5.5, 11.5, y) * 0.35;
    rockAttr[i] = Math.max(0, Math.min(1, headland + slopeMask));
  }

  geo.setAttribute('aRockMask', new THREE.BufferAttribute(rockAttr, 1));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}
