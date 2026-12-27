import * as THREE from 'three';
import {
  createBeachTerrainGeometry,
  getTerrainHeight,
  getShorelineZ,
} from './terrain.js';
import { COMMON_GLSL } from './shaders/common.js';

// Interactive Sand Field bounds covering the playable beach & swash zone
export const SAND_FIELD_MIN_X = -82;
export const SAND_FIELD_MAX_X = 82;
export const SAND_FIELD_MIN_Z = -48;
export const SAND_FIELD_MAX_Z = 34;
const SAND_RES = 256; // 256x256 (~0.64m x 0.32m per texel, crisp & ultra-fast 60 FPS CPU update!)

/**
 * Computes instantaneous wave swash water level at world X for wave-sand interaction
 * (synchronized with the ocean breaking surf cycle).
 */
export function getSwashEdgeHeight(x, time, env) {
  const freq = env.waveFrequency;
  const amp = env.waveHeight;
  // Multi-phase surf beat so swash surges up the beach in natural irregular sets
  const phase1 = time * (0.72 * freq) + Math.sin(x * 0.055) * 1.8 + x * 0.018;
  const phase2 = time * (0.43 * freq) - Math.cos(x * 0.032) * 2.2 - x * 0.011;
  const surge =
    Math.pow(0.5 + 0.5 * Math.sin(phase1), 1.65) * 0.68 +
    Math.pow(0.5 + 0.5 * Math.sin(phase2), 1.9) * 0.38;
  // Swash run-up vertical elevation above tideLevel
  return env.tideLevel + (0.14 + surge * (0.34 + amp * 0.42));
}

export class InteractiveSandSystem {
  constructor(sharedUniforms) {
    this.res = SAND_RES;
    this.size = SAND_RES * SAND_RES;

    // Float state arrays:
    // deform: -1.0 (deep pressed print) .. +1.0 (raised displaced sand rim)
    // wet: 0.0 (dry golden sand) .. 1.0 (saturated glassy wet sand)
    // foam: 0.0 .. 1.0 (receding swash bubble film)
    this.deform = new Float32Array(this.size);
    this.wet = new Float32Array(this.size);
    this.foam = new Float32Array(this.size);
    this.terrainH = new Float32Array(this.size);

    // Precompute exact terrain height per texel for fast per-frame wave-wash simulation
    for (let iy = 0; iy < SAND_RES; iy++) {
      const z = SAND_FIELD_MIN_Z + (iy / (SAND_RES - 1)) * (SAND_FIELD_MAX_Z - SAND_FIELD_MIN_Z);
      for (let ix = 0; ix < SAND_RES; ix++) {
        const x = SAND_FIELD_MIN_X + (ix / (SAND_RES - 1)) * (SAND_FIELD_MAX_X - SAND_FIELD_MIN_X);
        const h = getTerrainHeight(x, z);
        const idx = iy * SAND_RES + ix;
        this.terrainH[idx] = h;
        // Initialize wet shoreline band cleanly on load
        this.wet[idx] = h < 0.42 ? Math.min(1.0, Math.max(0.0, (0.48 - h) / 0.38)) : 0.0;
      }
    }

    // RGBA8 DataTexture: R = deform (128 = 0), G = wetness, B = swash foam residue, A = 255
    this.texData = new Uint8Array(this.size * 4);
    this.sandTexture = new THREE.DataTexture(
      this.texData,
      SAND_RES,
      SAND_RES,
      THREE.RGBAFormat
    );
    this.sandTexture.minFilter = THREE.LinearFilter;
    this.sandTexture.magFilter = THREE.LinearFilter;
    this.sandTexture.wrapS = THREE.ClampToEdgeWrapping;
    this.sandTexture.wrapT = THREE.ClampToEdgeWrapping;
    this._syncTexture();

    this.sharedUniforms = sharedUniforms;
    this.geometry = createBeachTerrainGeometry(240, 220);
    this.material = this._createSandMaterial();
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = false;
    this.mesh.name = 'BeachTerrain';

    // Keep track of subtle pre-existing natural tide ripples or gentle footprints?
    // Start pristine and let player footsteps, mouse drags, and waves sculpt it organically!
    this._updateCursor = 0;
  }

  worldToGrid(x, z) {
    const u = (x - SAND_FIELD_MIN_X) / (SAND_FIELD_MAX_X - SAND_FIELD_MIN_X);
    const v = (z - SAND_FIELD_MIN_Z) / (SAND_FIELD_MAX_Z - SAND_FIELD_MIN_Z);
    return { u, v, gx: u * (SAND_RES - 1), gy: v * (SAND_RES - 1) };
  }

  /**
   * Stamp a circular or oval sand impression (footstep or mouse brush) with displaced raised rim!
   */
  stampImpression(x, z, radius = 0.55, depth = 0.85, angle = 0, aspect = 1.0) {
    const { u, v, gx, gy } = this.worldToGrid(x, z);
    if (u < 0.01 || u > 0.99 || v < 0.01 || v > 0.99) return false;

    const cellX = (SAND_FIELD_MAX_X - SAND_FIELD_MIN_X) / (SAND_RES - 1);
    const cellZ = (SAND_FIELD_MAX_Z - SAND_FIELD_MIN_Z) / (SAND_RES - 1);
    const outerR = radius * 1.75;
    const radX = Math.ceil((outerR * Math.max(1, aspect)) / cellX) + 1;
    const radY = Math.ceil((outerR * Math.max(1, aspect)) / cellZ) + 1;

    const cx = Math.round(gx);
    const cy = Math.round(gy);
    const cosA = Math.cos(-angle);
    const sinA = Math.sin(-angle);

    let modified = false;
    for (let dy = -radY; dy <= radY; dy++) {
      const iy = cy + dy;
      if (iy < 1 || iy >= SAND_RES - 1) continue;
      const wz = SAND_FIELD_MIN_Z + (iy / (SAND_RES - 1)) * (SAND_FIELD_MAX_Z - SAND_FIELD_MIN_Z);
      for (let dx = -radX; dx <= radX; dx++) {
        const ix = cx + dx;
        if (ix < 1 || ix >= SAND_RES - 1) continue;
        const wx = SAND_FIELD_MIN_X + (ix / (SAND_RES - 1)) * (SAND_FIELD_MAX_X - SAND_FIELD_MIN_X);

        const rx = wx - x;
        const rz = wz - z;
        const lx = (rx * cosA - rz * sinA) / aspect;
        const lz = rx * sinA + rz * cosA;
        const d = Math.sqrt(lx * lx + lz * lz) / radius;
        if (d > 1.75) continue;

        const idx = iy * SAND_RES + ix;
        // Wet sand holds crisp deep prints; dry sand makes wider softer rims
        const wetness = this.wet[idx];
        const rimGain = 0.34 * (1.0 - wetness * 0.35);

        let delta = 0;
        if (d < 1.0) {
          // Smooth parabolic depression inside print
          const t = 1.0 - d * d;
          delta = -depth * t * t;
        } else {
          // Raised displaced sand berm around perimeter
          const rt = (d - 1.0) / 0.75;
          const rim = Math.sin(rt * Math.PI);
          delta = depth * rimGain * rim * rim;
        }

        // Accumulate smoothly with clamping so dragging creates clean troughs, not spikes
        const cur = this.deform[idx];
        if (delta < 0) {
          this.deform[idx] = Math.max(-1.0, Math.min(cur, cur * 0.45 + delta));
        } else {
          this.deform[idx] = Math.min(0.85, cur + delta * 0.55);
        }
        modified = true;
      }
    }
    return modified;
  }

  /**
   * Stamp an anatomical left/right footstep (heel + ball of foot oval pair)
   */
  stampFootstep(x, z, headingRad, isRightFoot) {
    const sideOffset = isRightFoot ? 0.16 : -0.16;
    const fx = x + Math.cos(headingRad) * sideOffset;
    const fz = z - Math.sin(headingRad) * sideOffset;
    const fwdX = Math.sin(headingRad);
    const fwdZ = Math.cos(headingRad);

    // Ball of foot + heel impressions (crisp anatomical shoe/barefoot proportions)
    this.stampImpression(fx + fwdX * 0.12, fz + fwdZ * 0.12, 0.19, 0.86, headingRad, 1.32);
    this.stampImpression(fx - fwdX * 0.12, fz - fwdZ * 0.12, 0.15, 0.76, headingRad, 1.15);
  }

  /**
   * Sample local wetness [0..1] at world position (used by footstep audio!)
   */
  getWetnessAt(x, z) {
    const { u, v } = this.worldToGrid(x, z);
    if (u < 0 || u > 1 || v < 0 || v > 1) return 0;
    const ix = Math.max(0, Math.min(SAND_RES - 1, Math.round(u * (SAND_RES - 1))));
    const iy = Math.max(0, Math.min(SAND_RES - 1, Math.round(v * (SAND_RES - 1))));
    return this.wet[iy * SAND_RES + ix];
  }

  /**
   * Clear all footprints/impressions smoothly
   */
  resetSand() {
    this.deform.fill(0);
    this._syncTexture();
  }

  /**
   * Per-frame wave swash wetting, footprint erosion by washing waves,
   * rain wetting, and sunlight evaporation.
   */
  update(dt, time, env, sunDaylight) {
    const stepDt = Math.min(dt, 0.05);
    const evapRate = (0.042 + sunDaylight * 0.045) * (1.0 - env.rainIntensity * 0.92);
    const rainWetRate = env.rainIntensity * 0.34;
    const washErosionRate = 1.65 + env.waveHeight * 1.15;
    const windDryDrift = 0.0025 * Math.max(0, env.windSpeed - 5.0);

    // Precompute swash reach per column X
    const swashHByCol = new Float32Array(SAND_RES);
    for (let ix = 0; ix < SAND_RES; ix++) {
      const wx = SAND_FIELD_MIN_X + (ix / (SAND_RES - 1)) * (SAND_FIELD_MAX_X - SAND_FIELD_MIN_X);
      swashHByCol[ix] = getSwashEdgeHeight(wx, time, env);
    }

    const deform = this.deform;
    const wet = this.wet;
    const foam = this.foam;
    const terrainH = this.terrainH;
    const texData = this.texData;

    for (let iy = 0; iy < SAND_RES; iy++) {
      const rowOff = iy * SAND_RES;
      for (let ix = 0; ix < SAND_RES; ix++) {
        const idx = rowOff + ix;
        const h = terrainH[idx];
        const swashH = swashHByCol[ix];

        let w = wet[idx];
        let d = deform[idx];
        let f = foam[idx];

        const submergence = swashH - h;
        if (submergence > 0.0) {
          // Incoming wave washes over this sand texel!
          const intensity = Math.min(1.0, submergence * 2.8);
          w = Math.min(1.0, w + (2.6 + intensity * 3.0) * stepDt);

          // Wave wash smoothly erodes footprints & impressions back to flat wet sand
          if (Math.abs(d) > 0.002) {
            d *= Math.exp(-washErosionRate * (0.45 + intensity) * stepDt);
          }

          // Trailing foamy swash edge right where submergence is thin (0.0..0.28m)
          if (submergence < 0.28) {
            const edgeBand = 1.0 - Math.abs(submergence - 0.09) / 0.19;
            f = Math.max(f, Math.max(0, edgeBand) * (0.68 + env.waveHeight * 0.22));
          } else {
            f = Math.max(0, f - 0.6 * stepDt);
          }
        } else {
          // Exposed above current wave edge: rain wets, sun dries, wind subtly softens dry prints
          if (rainWetRate > 0.001) {
            w = Math.min(0.88, w + rainWetRate * stepDt);
          } else {
            // Capillary moisture holds longer right near waterline
            const dampKeep = h < env.tideLevel + 0.15 ? 0.85 : 0.0;
            w = Math.max(dampKeep, w - evapRate * stepDt);
          }
          f = Math.max(0.0, f - 0.42 * stepDt);

          if (windDryDrift > 0.0 && w < 0.2 && Math.abs(d) > 0.002) {
            d *= Math.exp(-windDryDrift * stepDt);
          }
        }

        wet[idx] = w;
        deform[idx] = d;
        foam[idx] = f;

        const p = idx * 4;
        texData[p + 0] = Math.max(0, Math.min(255, Math.round((d * 0.5 + 0.5) * 255)));
        texData[p + 1] = Math.max(0, Math.min(255, Math.round(w * 255)));
        texData[p + 2] = Math.max(0, Math.min(255, Math.round(f * 255)));
        texData[p + 3] = 255;
      }
    }

    this.sandTexture.needsUpdate = true;
  }

  _syncTexture() {
    for (let i = 0; i < this.size; i++) {
      const p = i * 4;
      this.texData[p + 0] = Math.round((this.deform[i] * 0.5 + 0.5) * 255);
      this.texData[p + 1] = Math.round(this.wet[i] * 255);
      this.texData[p + 2] = Math.round(this.foam[i] * 255);
      this.texData[p + 3] = 255;
    }
    this.sandTexture.needsUpdate = true;
  }

  _createSandMaterial() {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xffffff),
      roughness: 0.88,
      metalness: 0.0,
    });

    const u = this.sharedUniforms;
    const sandTex = this.sandTexture;

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSandData = { value: sandTex };
      shader.uniforms.uSandBounds = {
        value: new THREE.Vector4(
          SAND_FIELD_MIN_X,
          SAND_FIELD_MIN_Z,
          1.0 / (SAND_FIELD_MAX_X - SAND_FIELD_MIN_X),
          1.0 / (SAND_FIELD_MAX_Z - SAND_FIELD_MIN_Z)
        ),
      };
      shader.uniforms.uTime = u.uTime;
      shader.uniforms.uSunDir = u.uSunDir;
      shader.uniforms.uSunColor = u.uSunColor;
      shader.uniforms.uCloudOffset = u.uCloudOffset;
      shader.uniforms.uCloudCoverage = u.uCloudCoverage;
      shader.uniforms.uStormIntensity = u.uStormIntensity;
      shader.uniforms.uLightningFlash = u.uLightningFlash;
      shader.uniforms.uFogDensity = u.uFogDensity;
      shader.uniforms.uTideLevel = u.uTideLevel;
      shader.uniforms.uWaterClarity = u.uWaterClarity;
      shader.uniforms.uWindDir = u.uWindDir;
      shader.uniforms.uRainIntensity = u.uRainIntensity;

      // --- VERTEX SHADER ---
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute float aRockMask;
          uniform sampler2D uSandData;
          uniform vec4 uSandBounds;
          varying vec3 vSandWorldPos;
          varying vec3 vSandWorldNormal;
          varying float vRockMask;
          varying vec2 vSandFieldUV;
          `
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vec4 bWorldInit = modelMatrix * vec4(transformed, 1.0);
          vec2 sandUV = (bWorldInit.xz - uSandBounds.xy) * uSandBounds.zw;
          vSandFieldUV = sandUV;
          float inSandBounds = step(0.005, sandUV.x) * step(sandUV.x, 0.995) * step(0.005, sandUV.y) * step(sandUV.y, 0.995);
          if (inSandBounds > 0.5) {
            float deformH = (texture2D(uSandData, sandUV).r - 0.5) * 2.0;
            transformed.y += deformH * 0.19 * (1.0 - aRockMask);
          }
          `
        )
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
          vSandWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
          vSandWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
          vRockMask = aRockMask;
          `
        );

      // --- FRAGMENT SHADER ---
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform sampler2D uSandData;
          uniform vec4 uSandBounds;
          uniform float uTime;
          uniform vec3 uSunDir;
          uniform vec3 uSunColor;
          uniform vec2 uCloudOffset;
          uniform float uCloudCoverage;
          uniform float uStormIntensity;
          uniform float uLightningFlash;
          uniform float uFogDensity;
          uniform float uTideLevel;
          uniform float uWaterClarity;
          uniform vec2 uWindDir;
          uniform float uRainIntensity;

          varying vec3 vSandWorldPos;
          varying vec3 vSandWorldNormal;
          varying float vRockMask;
          varying vec2 vSandFieldUV;

          ${COMMON_GLSL}
          `
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          vec2 wp = vSandWorldPos.xz;
          float wy = vSandWorldPos.y;
          vec2 sUV = vSandFieldUV;
          float inBounds = smoothstep(0.0, 0.03, sUV.x) * smoothstep(1.0, 0.97, sUV.x)
                         * smoothstep(0.0, 0.03, sUV.y) * smoothstep(1.0, 0.97, sUV.y);

          vec4 sandState = mix(vec4(0.5, wy < uTideLevel + 0.45 ? 1.0 : 0.0, 0.0, 1.0), texture2D(uSandData, clamp(sUV, 0.002, 0.998)), inBounds);
          float bDeform = (sandState.r - 0.5) * 2.0;
          float bWet = clamp(sandState.g + smoothstep(uTideLevel + 0.22, uTideLevel - 0.06, wy), 0.0, 1.0);
          float bSwashFoam = sandState.b;

          // Multi-scale GOLDEN TROPICAL SAND mineral grain (calibrated in linear RGB for ACES + sRGB!)
          float macroVar = b_fbm3(wp * 0.065);
          float medGrain = b_fbm3(wp * 0.75);
          float fineGrain = b_vnoise(wp * 18.0);
          float microSpeck = b_vnoise(wp * 58.0);

          vec3 drySandWarm = vec3(0.48, 0.33, 0.16);
          vec3 drySandBright = vec3(0.62, 0.46, 0.24);
          vec3 drySandCoral = vec3(0.54, 0.37, 0.19);
          vec3 sandAlbedo = mix(drySandWarm, drySandBright, macroVar);
          sandAlbedo = mix(sandAlbedo, drySandCoral, medGrain * 0.45);
          sandAlbedo *= (0.91 + fineGrain * 0.15 + (microSpeck - 0.5) * 0.08);

          // Subtle darker mineral / shell detritus along high-tide wrack line
          float wrackBand = exp(-pow((wy - (uTideLevel + 1.05)) / 0.45, 2.0)) * b_vnoise(wp * 0.45);
          sandAlbedo = mix(sandAlbedo, vec3(0.24, 0.16, 0.085), wrackBand * 0.32);

          // Footprint depression ambient occlusion & exposed darker damp subsurface sand
          float printAO = smoothstep(0.0, -0.58, bDeform);
          sandAlbedo *= mix(1.0, 0.58, printAO * (1.0 - vRockMask));

          // Physically-based wet sand darkening (internal reflection inside water-filled pores -> rich golden-amber wet mirror!)
          vec3 wetSandColor = sandAlbedo * vec3(0.40, 0.36, 0.30);
          sandAlbedo = mix(sandAlbedo, wetSandColor, smoothstep(0.06, 0.90, bWet));

          // Coastal headland weathered volcanic basalt / limestone blend on steep/flanking cliffs
          float rockNoise = b_fbm4(wp * 0.18 + vec2(wy * 0.35, 0.0));
          float rockDetail = b_vnoise(wp * 2.4 + vec2(0.0, wy * 3.1));
          vec3 rockCol = mix(vec3(0.07, 0.068, 0.065), vec3(0.22, 0.19, 0.15), rockNoise);
          rockCol *= (0.80 + rockDetail * 0.38);

          // Lush tropical jungle hillside & verdant dune turf carpeting the inland backshore!
          float lushBlend = smoothstep(1.9, 4.4, wy) * smoothstep(0.12, 0.65, b_fbm3(wp * 0.075) + 0.18) * (1.0 - smoothstep(0.45, 0.82, vRockMask));
          vec3 jungleDeep = vec3(0.038, 0.095, 0.022);
          vec3 jungleSunlit = vec3(0.095, 0.165, 0.036);
          vec3 jungleFloor = mix(jungleDeep, jungleSunlit, b_fbm3(wp * 0.25));
          sandAlbedo = mix(sandAlbedo, jungleFloor, lushBlend * 0.88);

          // Wet rock darkening near tide line
          rockCol *= mix(1.0, 0.44, smoothstep(uTideLevel + 1.1, uTideLevel - 0.1, wy));
          float slopeRock = clamp(vRockMask + smoothstep(0.84, 0.62, vSandWorldNormal.y) * smoothstep(2.6, 5.8, wy), 0.0, 1.0);
          vec3 finalBase = mix(sandAlbedo, rockCol, slopeRock);

          // Delicate receding lacy foam bubbles on active swash line
          if (bSwashFoam > 0.02 && slopeRock < 0.7) {
            float foamTex = b_fbm3(wp * 2.8 + vec2(uTime * 0.18, -uTime * 0.24));
            float lace = smoothstep(0.36, 0.76, foamTex * bSwashFoam * 1.6);
            finalBase = mix(finalBase, vec3(0.86, 0.91, 0.95), lace * 0.74 * (1.0 - slopeRock));
          }

          diffuseColor.rgb = finalBase;
          `
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
          // Dry sand is matte (~0.88), wet thin-water-film sand becomes mirror-glossy (~0.07)!
          float bWetR = clamp(
            mix(vSandWorldPos.y < uTideLevel + 0.45 ? 1.0 : 0.0, texture2D(uSandData, clamp(vSandFieldUV, 0.002, 0.998)).g,
                smoothstep(0.0, 0.03, vSandFieldUV.x) * smoothstep(1.0, 0.97, vSandFieldUV.x) * smoothstep(0.0, 0.03, vSandFieldUV.y) * smoothstep(1.0, 0.97, vSandFieldUV.y))
            + smoothstep(uTideLevel + 0.22, uTideLevel - 0.06, vSandWorldPos.y),
            0.0, 1.0
          );
          float bSlopeR = clamp(vRockMask + smoothstep(0.84, 0.62, vSandWorldNormal.y) * smoothstep(2.2, 5.0, vSandWorldPos.y), 0.0, 1.0);
          float sandRough = mix(0.88, 0.065, smoothstep(0.18, 0.92, bWetR));
          float rockRough = mix(0.82, 0.22, smoothstep(uTideLevel + 0.9, uTideLevel - 0.1, vSandWorldPos.y));
          roughnessFactor = mix(sandRough, rockRough, bSlopeR);
          `
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          // Perturb normal with: (1) footprint deformation gradient, (2) wind-blown sand ripples, (3) fine mineral micro-bump
          vec2 bUV = vSandFieldUV;
          float bIn = smoothstep(0.0, 0.03, bUV.x) * smoothstep(1.0, 0.97, bUV.x)
                    * smoothstep(0.0, 0.03, bUV.y) * smoothstep(1.0, 0.97, bUV.y);
          float bTexStep = 1.0 / 256.0;
          vec2 deformGrad = vec2(0.0);
          float bWetN = smoothstep(uTideLevel + 0.22, uTideLevel - 0.06, vSandWorldPos.y);
          if (bIn > 0.01) {
            float hL = texture2D(uSandData, clamp(bUV - vec2(bTexStep, 0.0), 0.002, 0.998)).r;
            float hR = texture2D(uSandData, clamp(bUV + vec2(bTexStep, 0.0), 0.002, 0.998)).r;
            float hD = texture2D(uSandData, clamp(bUV - vec2(0.0, bTexStep), 0.002, 0.998)).r;
            float hU = texture2D(uSandData, clamp(bUV + vec2(0.0, bTexStep), 0.002, 0.998)).r;
            deformGrad = vec2(hL - hR, hD - hU) * 7.6 * bIn;
            bWetN = clamp(bWetN + texture2D(uSandData, clamp(bUV, 0.002, 0.998)).g * bIn, 0.0, 1.0);
          }

          // Wind-sculpted sand ripples on dry beach & dunes (smooth distance fade prevents moire!)
          float bCamD = length(cameraPosition - vSandWorldPos);
          float rippleFade = 1.0 - smoothstep(14.0, 46.0, bCamD);
          vec2 wDir = normalize(uWindDir + vec2(0.0001));
          float warp = b_fbm3(vSandWorldPos.xz * 0.22) * 2.4;
          float ripplePhase = dot(vSandWorldPos.xz, wDir) * 3.1 + warp;
          float rippleSlope = cos(ripplePhase) * 0.055 * rippleFade * (1.0 - smoothstep(0.05, 0.55, bWetN)) * (1.0 - vRockMask);

          // Fine sand grain micro-bump (distance faded so zero distant aliasing!)
          float grainFade = 1.0 - smoothstep(5.0, 22.0, bCamD);
          float gEps = 0.035;
          float gC = b_vnoise(vSandWorldPos.xz * 26.0);
          float gX = b_vnoise((vSandWorldPos.xz + vec2(gEps, 0.0)) * 26.0);
          float gZ = b_vnoise((vSandWorldPos.xz + vec2(0.0, gEps)) * 26.0);
          vec2 grainGrad = vec2(gC - gX, gC - gZ) * mix(0.15, 0.02, bWetN) * grainFade;

          // Raindrop micro-ripples on glossy wet sand during rain
          vec2 rainGrad = vec2(0.0);
          if (uRainIntensity > 0.05 && bWetN > 0.35) {
            vec2 rp = vSandWorldPos.xz * 3.8;
            float rCell = fract(sin(dot(floor(rp), vec2(127.1, 311.7))) * 43758.5453);
            float rTime = fract(uTime * 1.9 + rCell);
            vec2 rLocal = fract(rp) - 0.5;
            float rDist = length(rLocal);
            float ring = sin((rDist - rTime * 0.45) * 42.0) * exp(-rDist * 9.0) * (1.0 - rTime);
            rainGrad = normalize(rLocal + vec2(0.0001)) * ring * 0.18 * uRainIntensity * bWetN;
          }

          vec2 totalGrad = deformGrad * (1.0 - vRockMask) + wDir * rippleSlope + grainGrad + rainGrad;
          vec3 worldBumpN = normalize(vSandWorldNormal + vec3(totalGrad.x, 0.0, totalGrad.y));
          normal = normalize((viewMatrix * vec4(worldBumpN, 0.0)).xyz);
          `
        )
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
          // Synchronized moving volumetric cloud shadows across beach & rocks
          float bCloudShad = b_cloudShadowFactor(vSandWorldPos, uSunDir, uCloudOffset, uCloudCoverage);
          reflectedLight.directDiffuse *= bCloudShad;
          reflectedLight.directSpecular *= bCloudShad;

          // World-space view & reflection vectors for wet mirror reflections, sand glints & caustics
          vec3 bWorldV = normalize(cameraPosition - vSandWorldPos);
          vec3 bWorldN = normalize((inverse(viewMatrix) * vec4(normal, 0.0)).xyz);
          float bWetFinal = clamp(
            mix(vSandWorldPos.y < uTideLevel + 0.45 ? 1.0 : 0.0, texture2D(uSandData, clamp(vSandFieldUV, 0.002, 0.998)).g,
                smoothstep(0.0, 0.03, vSandFieldUV.x) * smoothstep(1.0, 0.97, vSandFieldUV.x) * smoothstep(0.0, 0.03, vSandFieldUV.y) * smoothstep(1.0, 0.97, vSandFieldUV.y))
            + smoothstep(uTideLevel + 0.22, uTideLevel - 0.06, vSandWorldPos.y),
            0.0, 1.0
          );

          // 1. Mirror-like Wet Sand Sky, Cloud & Sun Reflection (Fresnel thin water film)
          float wetFilm = smoothstep(0.25, 0.94, bWetFinal) * (1.0 - vRockMask * 0.7);
          if (wetFilm > 0.01 && vSandWorldPos.y > uTideLevel - 0.15) {
            vec3 reflDir = reflect(-bWorldV, normalize(mix(bWorldN, vec3(0.0, 1.0, 0.0), 0.35)));
            vec3 envRefl = b_evalSkyWithClouds(reflDir, uSunDir, uCloudOffset, uCloudCoverage, uStormIntensity, uLightningFlash);
            float NdotV = max(dot(bWorldN, bWorldV), 0.0);
            float fresnel = 0.03 + 0.97 * pow(1.0 - NdotV, 4.2);
            reflectedLight.indirectSpecular += envRefl * fresnel * wetFilm * 0.92;
          }

          // 2. Dry Sand Sunlit Micro-Quartz Sparkle Glints (ultra-fine subtle shimmer near specular lobe)
          float dryMask = (1.0 - smoothstep(0.05, 0.32, bWetFinal)) * (1.0 - vRockMask);
          float camDist = length(cameraPosition - vSandWorldPos);
          if (dryMask > 0.05 && camDist < 22.0 && uSunDir.y > 0.06) {
            vec2 sparkleCell = floor(vSandWorldPos.xz * 280.0);
            vec2 rnd = b_hash22(sparkleCell);
            vec3 microN = normalize(bWorldN + vec3((rnd.x - 0.5) * 0.52, 0.0, (rnd.y - 0.5) * 0.52));
            vec3 halfV = normalize(normalize(uSunDir) + bWorldV);
            float glint = pow(max(dot(microN, halfV), 0.0), 260.0);
            float distFade = 1.0 - smoothstep(4.0, 22.0, camDist);
            reflectedLight.directSpecular += uSunColor * vec3(1.0, 0.92, 0.72) * glint * dryMask * distFade * bCloudShad * 0.45 * (1.0 - uStormIntensity);
          }

          // 3. Projected Underwater Chromatic Caustics on Submerged Seabed Sand
          float subDepth = uTideLevel + 0.32 - vSandWorldPos.y;
          if (subDepth > 0.0 && uSunDir.y > 0.05) {
            float caustR = b_causticsPattern(vSandWorldPos.xz + vec2(0.03, 0.0), uTime * 1.15);
            float caustG = b_causticsPattern(vSandWorldPos.xz, uTime * 1.15);
            float caustB = b_causticsPattern(vSandWorldPos.xz - vec2(0.03, 0.02), uTime * 1.15);
            vec3 caustRGB = vec3(caustR, caustG, caustB);
            float depthAtten = smoothstep(0.0, 0.25, subDepth) * exp(-subDepth * (0.48 / max(uWaterClarity, 0.22)));
            float sunStr = smoothstep(0.05, 0.35, uSunDir.y) * (1.0 - uStormIntensity * 0.85);
            reflectedLight.directDiffuse += caustRGB * uSunColor * vec3(0.75, 0.96, 1.0) * depthAtten * sunStr * bCloudShad * 0.62;
          }
          `
        )
        .replace(
          '#include <tonemapping_fragment>',
          `outgoingLight = b_applyAerialHaze(
            outgoingLight,
            vSandWorldPos,
            cameraPosition,
            uSunDir,
            uFogDensity,
            uCloudCoverage,
            uStormIntensity,
            uLightningFlash
          );
          #include <tonemapping_fragment>
          `
        );
    };

    return mat;
  }
}
