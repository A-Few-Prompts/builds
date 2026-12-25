import * as THREE from 'three';

/**
 * Analytical seabed, sandy cove island, lighthouse headland, reef sandbar,
 * and sea stacks heightfield shared identically between CPU physics and GPU shaders.
 *
 * Returns elevation Y relative to Mean Sea Level (Y = 0).
 * Positive = dry land above water; Negative = submerged seafloor.
 */
export function sampleTerrainHeight(x: number, z: number, waterDepth: number): number {
  const baseDepth = Math.max(3.5, waterDepth);

  // Subtle natural ocean floor ripples & continental slope
  const floorUndulation =
    0.85 * Math.sin(x * 0.032 + z * 0.019) +
    0.55 * Math.cos(x * 0.055 - z * 0.047) +
    0.28 * Math.sin(x * 0.14 + z * 0.11);

  let h = -baseDepth + floorUndulation;

  // 1. Main crescent coastal island centered around (-48, -50) with wide sandy beach apron
  const ix = x + 48.0;
  const iz = z + 50.0;
  const dIsland2 = ix * ix + iz * iz;
  const islandMound = (baseDepth + 7.4) * Math.exp(-dIsland2 / (36.0 * 36.0));
  const beachApron = (baseDepth + 1.8) * Math.exp(-dIsland2 / (46.0 * 46.0));

  // Rocky headland for the lighthouse near (-34, -64) — clearly framed in bay view
  const hx = x + 34.0;
  const hz = z + 64.0;
  const headland = (baseDepth + 5.8) * Math.exp(-(hx * hx + hz * hz) / (21.0 * 21.0));

  // Gentle sandy cove beach facing the open bay near (-29, -34)
  const cx = x + 29.0;
  const cz = z + 34.0;
  const coveCarve = 4.6 * Math.exp(-(cx * cx + cz * cz) / (15.5 * 15.5));

  // Shallow turquoise sandbar / reef shelf extending into the lagoon near (-17, -18)
  const sx = x + 17.0;
  const sz = z + 18.0;
  const sandbar = (baseDepth - 2.4) * Math.exp(-(sx * sx + sz * sz) / (18.5 * 18.5));

  // 2. Dramatic sea stack / rocky outcrop east-northeast at (40, -34)
  const r1x = x - 40.0;
  const r1z = z + 34.0;
  const rock1 = (baseDepth + 7.2) * Math.exp(-(r1x * r1x + r1z * r1z) / (12.0 * 12.0));

  // 3. Twin reef spire south-west at (-28, 44)
  const r2x = x + 28.0;
  const r2z = z - 44.0;
  const rock2 = (baseDepth + 5.4) * Math.exp(-(r2x * r2x + r2z * r2z) / (10.5 * 10.5));

  // 4. Submerged coral mound near (24, 22) for refraction & underwater exploration
  const r3x = x - 24.0;
  const r3z = z - 22.0;
  const reefMound = (baseDepth - 2.9) * Math.exp(-(r3x * r3x + r3z * r3z) / (14.5 * 14.5));

  // Organic coastal crags & rock detail on elevated features
  const islandCombined = Math.max(islandMound + headland * 0.65 - coveCarve, beachApron);
  const reliefRaw = Math.max(islandCombined, sandbar, rock1, rock2, reefMound);
  const cragMask = Math.min(1.0, Math.max(0.0, (reliefRaw - (baseDepth - 5.0)) / 9.0));
  const crags =
    cragMask *
    (1.05 * Math.sin(x * 0.16 + z * 0.12) * Math.cos(x * 0.11 - z * 0.19) +
      0.42 * Math.sin(x * 0.37 - z * 0.31));

  h += reliefRaw + crags;
  return h;
}

/**
 * Water column depth at (x, z) relative to mean sea level (0 when dry land).
 */
export function sampleWaterDepthAt(x: number, z: number, waterDepth: number): number {
  return Math.max(0, -sampleTerrainHeight(x, z, waterDepth));
}

/**
 * Finite-difference surface normal of the seabed/island terrain.
 */
export function sampleTerrainNormal(
  x: number,
  z: number,
  waterDepth: number,
  out = new THREE.Vector3(),
): THREE.Vector3 {
  const eps = 0.5;
  const hL = sampleTerrainHeight(x - eps, z, waterDepth);
  const hR = sampleTerrainHeight(x + eps, z, waterDepth);
  const hD = sampleTerrainHeight(x, z - eps, waterDepth);
  const hU = sampleTerrainHeight(x, z + eps, waterDepth);
  out.set(hL - hR, 2.0 * eps, hD - hU).normalize();
  return out;
}

/**
 * Identical GLSL implementation of sampleTerrainHeight(vec2 xz, float waterDepth)
 * for ocean shoaling, shoreline foam, terrain shading, and underwater caustics.
 */
export const TERRAIN_HEIGHT_GLSL = /* glsl */ `
float sampleTerrainHeight(vec2 xz, float waterDepth) {
  float x = xz.x;
  float z = xz.y;
  float baseDepth = max(3.5, waterDepth);

  float floorUndulation =
    0.85 * sin(x * 0.032 + z * 0.019) +
    0.55 * cos(x * 0.055 - z * 0.047) +
    0.28 * sin(x * 0.14 + z * 0.11);

  float h = -baseDepth + floorUndulation;

  vec2 di = vec2(x + 48.0, z + 50.0);
  float dIsland2 = dot(di, di);
  float islandMound = (baseDepth + 7.4) * exp(-dIsland2 / (36.0 * 36.0));
  float beachApron = (baseDepth + 1.8) * exp(-dIsland2 / (46.0 * 46.0));

  vec2 dh = vec2(x + 34.0, z + 64.0);
  float headland = (baseDepth + 5.8) * exp(-dot(dh, dh) / (21.0 * 21.0));

  vec2 dc = vec2(x + 29.0, z + 34.0);
  float coveCarve = 4.6 * exp(-dot(dc, dc) / (15.5 * 15.5));

  vec2 ds = vec2(x + 17.0, z + 18.0);
  float sandbar = (baseDepth - 2.4) * exp(-dot(ds, ds) / (18.5 * 18.5));

  vec2 dr1 = vec2(x - 40.0, z + 34.0);
  float rock1 = (baseDepth + 7.2) * exp(-dot(dr1, dr1) / (12.0 * 12.0));

  vec2 dr2 = vec2(x + 28.0, z - 44.0);
  float rock2 = (baseDepth + 5.4) * exp(-dot(dr2, dr2) / (10.5 * 10.5));

  vec2 dr3 = vec2(x - 24.0, z - 22.0);
  float reefMound = (baseDepth - 2.9) * exp(-dot(dr3, dr3) / (14.5 * 14.5));

  float islandCombined = max(islandMound + headland * 0.65 - coveCarve, beachApron);
  float reliefRaw = max(
    max(islandCombined, sandbar),
    max(max(rock1, rock2), reefMound)
  );
  float cragMask = clamp((reliefRaw - (baseDepth - 5.0)) / 9.0, 0.0, 1.0);
  float crags = cragMask * (
    1.05 * sin(x * 0.16 + z * 0.12) * cos(x * 0.11 - z * 0.19) +
    0.42 * sin(x * 0.37 - z * 0.31)
  );

  return h + reliefRaw + crags;
}
`;
