import * as THREE from 'three';
import {
  SNOW_DOMAIN,
  TerrainSystem,
} from '../world/Terrain';
import {
  SnowStamp,
  STAMP_MODE_DIG,
  STAMP_MODE_FOOTPRINT,
  STAMP_MODE_GUST_SCOUR,
  STAMP_MODE_PILE,
  STAMP_MODE_SMOOTH,
} from '../types';
import { clamp, fbm2D, smoothstep } from '../utils/noise';

const SIM_RES = 2048;
const CPU_RES = 256;
const MAX_STAMPS_PER_PASS = 24;

export class SnowSimulation {
  public readonly resolution = SIM_RES;
  private rtA: THREE.WebGLRenderTarget;
  private rtB: THREE.WebGLRenderTarget;
  private readTarget: THREE.WebGLRenderTarget;
  private writeTarget: THREE.WebGLRenderTarget;

  private readonly simScene = new THREE.Scene();
  private readonly simCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quadGeo = new THREE.PlaneGeometry(2, 2);
  private readonly initMat: THREE.ShaderMaterial;
  private readonly updateMat: THREE.ShaderMaterial;
  private readonly quadMesh: THREE.Mesh;

  private readonly terrain: TerrainSystem;
  private readonly pendingStamps: SnowStamp[] = [];

  // Synchronized CPU height/compaction cache (256x256) for accurate character sinking, IK & telemetry
  private readonly cpuDepth = new Float32Array(CPU_RES * CPU_RES);
  private readonly cpuCompaction = new Float32Array(CPU_RES * CPU_RES);
  private readonly cpuBaseSlope = new Float32Array(CPU_RES * CPU_RES);
  private readonly cpuPathFactor = new Float32Array(CPU_RES * CPU_RES);
  private readonly cpuLakeMask = new Uint8Array(CPU_RES * CPU_RES);

  // Uniform stamp arrays
  private readonly stampPosYawArr: THREE.Vector4[] = [];
  private readonly stampSizeModeArr: THREE.Vector4[] = [];
  private readonly stampExtraArr: THREE.Vector4[] = [];

  public averageCanopySnow = 0.72;
  public averageRoofSnow = 0.75;
  private currentBaseDepth = 0.56;

  constructor(renderer: THREE.WebGLRenderer, terrain: TerrainSystem, initialBaseDepth = 0.56) {
    this.terrain = terrain;
    this.currentBaseDepth = initialBaseDepth;

    const supportsHalfFloat =
      renderer.capabilities.isWebGL2 &&
      (renderer.extensions.has('EXT_color_buffer_float') ||
        renderer.extensions.has('EXT_color_buffer_half_float'));

    const rtOpts: THREE.RenderTargetOptions = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      format: THREE.RGBAFormat,
      type: supportsHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
    };

    this.rtA = new THREE.WebGLRenderTarget(SIM_RES, SIM_RES, rtOpts);
    this.rtB = new THREE.WebGLRenderTarget(SIM_RES, SIM_RES, rtOpts);
    this.readTarget = this.rtA;
    this.writeTarget = this.rtB;

    for (let i = 0; i < MAX_STAMPS_PER_PASS; i++) {
      this.stampPosYawArr.push(new THREE.Vector4());
      this.stampSizeModeArr.push(new THREE.Vector4());
      this.stampExtraArr.push(new THREE.Vector4());
    }

    this.initMat = new THREE.ShaderMaterial({
      uniforms: {
        uTerrainData: { value: terrain.terrainDataTexture },
        uShelterMap: { value: terrain.shelterTexture },
        uBaseDepth: { value: initialBaseDepth },
        uWindDir: { value: new THREE.Vector2(0.85, 0.52) },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uTerrainData;
        uniform sampler2D uShelterMap;
        uniform float uBaseDepth;
        uniform vec2 uWindDir;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        float fbm(vec2 p) {
          float s = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            s += a * noise(p);
            p *= 2.04;
            a *= 0.5;
          }
          return s;
        }

        void main() {
          vec4 td = texture2D(uTerrainData, vUv);
          vec4 sh = texture2D(uShelterMap, vUv);
          float slope = td.g;
          float path = td.b;
          float lake = td.a;
          float shelter = sh.r;

          // Natural wind-sculpted alpine snowdrifts
          float driftA = fbm(vUv * 12.0 + vec2(2.3, 5.1));
          float driftB = fbm(vUv * 28.0 - vec2(4.1, 1.7));
          float driftMod = 0.72 + driftA * 0.62 + driftB * 0.24;

          // Leeward drift build-up behind cabins and boulders
          float upwindObstacle = texture2D(uShelterMap, clamp(vUv - uWindDir * 0.014, 0.0, 1.0)).g;
          float leeDrift = upwindObstacle * (1.0 - shelter) * 0.42;

          // Slope shedding, canopy shelter shadow, packed path, and wind-scoured frozen lake
          float slopeKeep = 1.0 - smoothstep(0.28, 0.78, slope);
          float shelterKeep = 1.0 - shelter * 0.68;
          float pathKeep = mix(1.0, 0.44, path);
          float lakeKeep = mix(1.0, 0.12 + driftA * 0.26, smoothstep(0.45, 0.9, lake));

          float depth = clamp((uBaseDepth * driftMod + leeDrift) * slopeKeep * shelterKeep * pathKeep * lakeKeep, 0.0, 1.75);
          // R: depth (m), G: compaction (0..1), B: displaced rim (0..0.65), A: wetness (0..1)
          gl_FragColor = vec4(depth, 0.0, 0.0, 0.05);
        }
      `,
    });

    this.updateMat = new THREE.ShaderMaterial({
      uniforms: {
        uPrevSnow: { value: this.readTarget.texture },
        uTerrainData: { value: terrain.terrainDataTexture },
        uShelterMap: { value: terrain.shelterTexture },
        uTexelSize: { value: new THREE.Vector2(1 / SIM_RES, 1 / SIM_RES) },
        uSnowDomain: { value: SNOW_DOMAIN },
        uDt: { value: 0.016 },
        uTime: { value: 0 },
        uSnowfall: { value: 0.35 },
        uAccumRate: { value: 1.0 },
        uTemperature: { value: -6.0 },
        uMeltingRate: { value: 1.0 },
        uWindDir: { value: new THREE.Vector2(0.85, 0.52) },
        uWindSpeed: { value: 6.0 },
        uSunExposure: { value: 0.6 },
        uStampCount: { value: 0 },
        uStampPosYaw: { value: this.stampPosYawArr },
        uStampSizeMode: { value: this.stampSizeModeArr },
        uStampExtra: { value: this.stampExtraArr },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uPrevSnow;
        uniform sampler2D uTerrainData;
        uniform sampler2D uShelterMap;
        uniform vec2 uTexelSize;
        uniform float uSnowDomain;
        uniform float uDt;
        uniform float uTime;
        uniform float uSnowfall;
        uniform float uAccumRate;
        uniform float uTemperature;
        uniform float uMeltingRate;
        uniform vec2 uWindDir;
        uniform float uWindSpeed;
        uniform float uSunExposure;
        uniform int uStampCount;
        uniform vec4 uStampPosYaw[${MAX_STAMPS_PER_PASS}];
        uniform vec4 uStampSizeMode[${MAX_STAMPS_PER_PASS}];
        uniform vec4 uStampExtra[${MAX_STAMPS_PER_PASS}];

        varying vec2 vUv;

        // Anatomical winter boot sole SDF in normalized local coords (x: width [-1..1], z: length [-1..1])
        float bootSoleField(vec2 p, float mirror) {
          // Slight natural left/right medial arch curve
          p.x -= mirror * 0.09 * smoothstep(-0.2, 0.8, p.y);
          // Taper slightly at arch waist and heel, broader rounded toe box
          float widthMod = 1.0;
          if (p.y < -0.15) {
            widthMod = mix(0.82, 0.92, smoothstep(-1.0, -0.15, p.y)); // heel
          } else if (p.y < 0.25) {
            widthMod = 0.78; // arch waist
          } else {
            widthMod = mix(1.06, 0.72, smoothstep(0.35, 1.0, p.y)); // forefoot -> toe
          }
          vec2 q = vec2(p.x / max(0.25, widthMod), p.y);
          // Capsule / super-ellipse boot silhouette
          float d = length(vec2(q.x, max(0.0, abs(q.y) - 0.42) * 1.65));
          return d;
        }

        void main() {
          vec4 state = texture2D(uPrevSnow, vUv);
          vec4 td = texture2D(uTerrainData, vUv);
          vec4 sh = texture2D(uShelterMap, vUv);

          float depth = state.r;
          float comp = state.g;
          float rim = state.b;
          float wet = state.a;

          float hCenter = td.r;
          float slope = td.g;
          float lake = td.a;
          float shelter = sh.r;

          // --- 1. Directional Wind-Driven Snowdrift & Surface Orientation ---
          vec2 upwindUv = clamp(vUv - uWindDir * uTexelSize * 8.0, 0.001, 0.999);
          vec2 downwindUv = clamp(vUv + uWindDir * uTexelSize * 8.0, 0.001, 0.999);
          float hUp = texture2D(uTerrainData, upwindUv).r;
          float hDown = texture2D(uTerrainData, downwindUv).r;
          float leeSlope = clamp((hUp - hDown) * 28.0, -1.0, 1.0); // > 0 on leeward sheltered side of ridges
          float upwindBlock = texture2D(uShelterMap, clamp(vUv - uWindDir * uTexelSize * 18.0, 0.001, 0.999)).g;

          float slopeKeep = 1.0 - smoothstep(0.30, 0.80, slope);
          float shelterKeep = 1.0 - shelter * 0.78;
          float lakePenalty = mix(1.0, 0.48, smoothstep(0.55, 0.95, lake));

          // --- 2. Dynamic Snow Accumulation ---
          float freezeFactor = smoothstep(1.8, -0.8, uTemperature);
          float windFactor = clamp(uWindSpeed / 24.0, 0.0, 1.4);
          float driftMultiplier = clamp(1.0 + leeSlope * 0.45 * windFactor + upwindBlock * (1.0 - shelter) * 0.85 * windFactor, 0.35, 2.2);

          if (uSnowfall > 0.005 && freezeFactor > 0.01) {
            float addSnow = uSnowfall * uAccumRate * freezeFactor * uDt * 0.024 * slopeKeep * shelterKeep * lakePenalty * driftMultiplier;
            depth = min(1.75, depth + addSnow);
          }

          // --- 3. Wind Erosion / Drifting Transport ---
          if (uWindSpeed > 7.5 && wet < 0.45) {
            float transport = (uWindSpeed - 7.5) / 24.0 * uDt * 0.014 * (1.0 - wet * 0.8);
            // Advect subtle snow downwind and pile into leeward eddies
            vec4 upwindSnow = texture2D(uPrevSnow, clamp(vUv - uWindDir * uTexelSize * 2.2, 0.001, 0.999));
            float looseFlux = max(0.0, upwindSnow.r - depth) * transport * 2.6;
            float leeCatch = (max(0.0, leeSlope) * 0.45 + upwindBlock * (1.0 - shelter) * 0.8) * transport * 0.65;
            float windScour = max(0.0, -leeSlope) * transport * 0.55 * (1.0 - shelter);
            depth = clamp(depth + looseFlux + leeCatch - windScour, 0.0, 1.75);
          }

          // --- 4. Gradual Refilling of Footprints & Disturbed Surfaces ---
          float refillDrive = (uSnowfall * uAccumRate * freezeFactor * 0.065) + max(0.0, uWindSpeed - 9.0) * 0.0028 * (1.0 - wet);
          if (refillDrive > 0.0001) {
            float refillStep = refillDrive * uDt * shelterKeep;
            comp = max(0.0, comp - refillStep);
            rim = max(0.0, rim - refillStep * 1.15);
          }

          // --- 5. Temperature-Driven Melting, Slush Wetness & Refreezing ---
          if (uTemperature > 0.0) {
            float heat = (uTemperature / 10.0) * uMeltingRate * uDt * 0.055;
            float meltFactor = heat * (0.72 + uSunExposure * 0.45) * (1.0 - shelter * 0.32);
            depth = max(0.0, depth - meltFactor);
            rim = max(0.0, rim - meltFactor * 1.8);
            comp = max(0.0, comp - meltFactor * 0.75);
            wet = min(1.0, wet + heat * 1.6);
          } else {
            // Dry cold air freezes slush and restores crystalline powder over time
            float dryRate = clamp((-uTemperature) / 14.0, 0.05, 1.2) * uDt * 0.06;
            wet = max(0.0, wet - dryRate * (1.0 + uSnowfall * 2.5));
          }

          // --- 6. Real-Time Stamps: Individual Footprints, Mouse Sculpting, Digging, Smooth & Localized Gusts ---
          vec2 worldXZ = (vUv - 0.5) * uSnowDomain;
          for (int i = 0; i < ${MAX_STAMPS_PER_PASS}; i++) {
            if (i >= uStampCount) break;
            vec4 posYaw = uStampPosYaw[i];
            vec4 sizeMode = uStampSizeMode[i];
            vec4 extra = uStampExtra[i];

            vec2 dWorld = worldXZ - posYaw.xy;
            float maxR = max(sizeMode.x, sizeMode.y) * 2.2;
            if (abs(dWorld.x) > maxR || abs(dWorld.y) > maxR) continue;

            float mode = sizeMode.w;
            float strength = sizeMode.z;

            if (mode < 0.5) {
              // MODE 0: Individually oriented anatomical boot footprint with raised displaced powder rim!
              float c = cos(-posYaw.z);
              float s = sin(-posYaw.z);
              vec2 local = vec2(dWorld.x * c - dWorld.y * s, dWorld.x * s + dWorld.y * c);
              vec2 normP = vec2(local.x / max(0.05, sizeMode.x), local.y / max(0.05, sizeMode.y));
              float soleD = bootSoleField(normP, extra.x);

              if (soleD < 1.55 && depth > 0.025) {
                float inside = 1.0 - smoothstep(0.55, 0.98, soleD);
                // Heel & forefoot press slightly deeper for authentic gait impression
                float heelFore = 0.82 + 0.18 * smoothstep(0.15, 0.72, abs(normP.y));
                float press = inside * strength * heelFore * smoothstep(0.02, 0.14, depth);
                comp = max(comp, clamp(press, 0.0, 0.96));
                // Displaced powder pushed outward into crisp collar rim around the boot print
                float collar = smoothstep(0.76, 1.04, soleD) * (1.0 - smoothstep(1.04, 1.56, soleD));
                rim = min(0.62, max(rim, collar * strength * 0.52 * smoothstep(0.04, 0.32, depth)));
              }
            } else if (mode < 1.5) {
              // MODE 1: Mouse Pile / Sculpt Snow Mound
              float rNorm = length(dWorld) / max(0.2, sizeMode.x);
              if (rNorm < 1.0) {
                float falloff = pow(1.0 - rNorm * rNorm, 1.6);
                depth = min(1.75, depth + falloff * strength);
                comp = max(0.0, comp - falloff * 0.45);
                rim = min(0.62, rim + falloff * strength * 0.18);
              }
            } else if (mode < 2.5) {
              // MODE 2: Mouse Dig / Carve Snow Trench + Displaced Berm
              float rNorm = length(dWorld) / max(0.2, sizeMode.x);
              if (rNorm < 1.45) {
                float carve = pow(clamp(1.0 - rNorm, 0.0, 1.0), 1.4);
                depth = max(0.0, depth - carve * strength);
                comp = min(0.95, comp + carve * 0.35);
                // Push snow outward into a soft rim berm around the carved trench
                float berm = smoothstep(0.72, 1.05, rNorm) * (1.0 - smoothstep(1.05, 1.42, rNorm));
                depth = min(1.75, depth + berm * strength * 0.32);
                rim = min(0.62, rim + berm * strength * 0.25);
              }
            } else if (mode < 3.5) {
              // MODE 3: Mouse Smooth Snow Surface
              float rNorm = length(dWorld) / max(0.2, sizeMode.x);
              if (rNorm < 1.0) {
                float w = (1.0 - rNorm) * clamp(strength, 0.0, 0.65);
                vec4 n1 = texture2D(uPrevSnow, vUv + vec2(uTexelSize.x * 2.0, 0.0));
                vec4 n2 = texture2D(uPrevSnow, vUv - vec2(uTexelSize.x * 2.0, 0.0));
                vec4 n3 = texture2D(uPrevSnow, vUv + vec2(0.0, uTexelSize.y * 2.0));
                vec4 n4 = texture2D(uPrevSnow, vUv - vec2(0.0, uTexelSize.y * 2.0));
                vec4 avg = (n1 + n2 + n3 + n4 + state) * 0.2;
                depth = mix(depth, avg.r, w);
                comp = mix(comp, avg.g * 0.65, w);
                rim = mix(rim, avg.b * 0.55, w);
              }
            } else {
              // MODE 4: Localized Wind Gust — scours snow on upwind half & deposits winddrift downwind!
              float c = cos(-posYaw.z);
              float s = sin(-posYaw.z);
              vec2 local = vec2(dWorld.x * c - dWorld.y * s, dWorld.x * s + dWorld.y * c);
              vec2 normP = vec2(local.x / max(0.5, sizeMode.x), local.y / max(0.5, sizeMode.y));
              float rNorm = length(normP);
              if (rNorm < 1.0) {
                float env = (1.0 - rNorm * rNorm);
                // normP.y > 0 is downwind deposit, normP.y < 0 is upwind scour
                float shift = normP.y * env * strength;
                depth = clamp(depth + shift, 0.0, 1.75);
                comp = max(0.0, comp - env * 0.12);
                rim = clamp(rim + max(0.0, shift) * 0.5, 0.0, 0.62);
              }
            }
          }

          gl_FragColor = vec4(depth, clamp(comp, 0.0, 1.0), clamp(rim, 0.0, 0.65), clamp(wet, 0.0, 1.0));
        }
      `,
    });

    this.quadMesh = new THREE.Mesh(this.quadGeo, this.initMat);
    this.simScene.add(this.quadMesh);

    this.bakeCpuStaticFields();
    this.reset(renderer, initialBaseDepth);
  }

  public get snowTexture(): THREE.Texture {
    return this.readTarget.texture;
  }

  private bakeCpuStaticFields(): void {
    const half = SNOW_DOMAIN * 0.5;
    for (let iz = 0; iz < CPU_RES; iz++) {
      const z = -half + (iz / (CPU_RES - 1)) * SNOW_DOMAIN;
      for (let ix = 0; ix < CPU_RES; ix++) {
        const x = -half + (ix / (CPU_RES - 1)) * SNOW_DOMAIN;
        const idx = iz * CPU_RES + ix;
        const s = this.terrain.sample(x, z);
        this.cpuBaseSlope[idx] = clamp(s.slope * 2.2, 0, 1);
        this.cpuPathFactor[idx] = s.pathFactor;
        this.cpuLakeMask[idx] = s.isLake ? 1 : 0;
      }
    }
  }

  public reset(renderer: THREE.WebGLRenderer, baseDepth: number, windDirX = 0.85, windDirZ = 0.52): void {
    this.currentBaseDepth = baseDepth;
    this.initMat.uniforms.uBaseDepth.value = baseDepth;
    this.initMat.uniforms.uWindDir.value.set(windDirX, windDirZ);

    this.quadMesh.material = this.initMat;
    const prevTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(this.rtA);
    renderer.render(this.simScene, this.simCamera);
    renderer.setRenderTarget(this.rtB);
    renderer.render(this.simScene, this.simCamera);
    renderer.setRenderTarget(prevTarget);
    this.readTarget = this.rtA;
    this.writeTarget = this.rtB;
    this.pendingStamps.length = 0;

    // Mirror initial snow depths in CPU buffer
    const half = SNOW_DOMAIN * 0.5;
    for (let iz = 0; iz < CPU_RES; iz++) {
      const v = iz / (CPU_RES - 1);
      const z = -half + v * SNOW_DOMAIN;
      for (let ix = 0; ix < CPU_RES; ix++) {
        const u = ix / (CPU_RES - 1);
        const x = -half + u * SNOW_DOMAIN;
        const idx = iz * CPU_RES + ix;
        const driftA = 0.5 + 0.5 * fbm2D(u * 12.0 + 2.3, v * 12.0 + 5.1, 3);
        const driftMod = 0.72 + driftA * 0.72;
        const slopeKeep = 1.0 - smoothstep(0.28, 0.78, this.cpuBaseSlope[idx]);
        const shelter = this.terrain.sampleShelterCPU(x, z);
        const shelterKeep = 1.0 - shelter * 0.68;
        const pathKeep = 1.0 - this.cpuPathFactor[idx] * 0.56;
        const lakeKeep = this.cpuLakeMask[idx] ? 0.14 + driftA * 0.24 : 1.0;
        this.cpuDepth[idx] = clamp(baseDepth * driftMod * slopeKeep * shelterKeep * pathKeep * lakeKeep, 0, 1.75);
        this.cpuCompaction[idx] = 0;
      }
    }

    this.averageCanopySnow = clamp(baseDepth * 1.15, 0, 1);
    this.averageRoofSnow = clamp(baseDepth * 1.25, 0, 1.4);
  }

  public queueStamp(stamp: SnowStamp): void {
    if (this.pendingStamps.length < MAX_STAMPS_PER_PASS * 2) {
      this.pendingStamps.push(stamp);
    }
    this.applyStampCPU(stamp);
  }

  private applyStampCPU(st: SnowStamp): void {
    const half = SNOW_DOMAIN * 0.5;
    const maxR = Math.max(st.radiusX, st.radiusZ) * 1.4;
    const minIx = clamp(Math.floor(((st.x - maxR + half) / SNOW_DOMAIN) * (CPU_RES - 1)), 0, CPU_RES - 1);
    const maxIx = clamp(Math.ceil(((st.x + maxR + half) / SNOW_DOMAIN) * (CPU_RES - 1)), 0, CPU_RES - 1);
    const minIz = clamp(Math.floor(((st.z - maxR + half) / SNOW_DOMAIN) * (CPU_RES - 1)), 0, CPU_RES - 1);
    const maxIz = clamp(Math.ceil(((st.z + maxR + half) / SNOW_DOMAIN) * (CPU_RES - 1)), 0, CPU_RES - 1);

    for (let iz = minIz; iz <= maxIz; iz++) {
      const wz = -half + (iz / (CPU_RES - 1)) * SNOW_DOMAIN;
      for (let ix = minIx; ix <= maxIx; ix++) {
        const wx = -half + (ix / (CPU_RES - 1)) * SNOW_DOMAIN;
        const r = Math.hypot(wx - st.x, wz - st.z) / Math.max(0.2, Math.max(st.radiusX, st.radiusZ));
        if (r >= 1.1) continue;
        const idx = iz * CPU_RES + ix;
        const f = clamp(1.0 - r, 0, 1);

        if (st.mode === STAMP_MODE_FOOTPRINT) {
          this.cpuCompaction[idx] = Math.max(this.cpuCompaction[idx], clamp(f * st.strength, 0, 0.95));
        } else if (st.mode === STAMP_MODE_PILE) {
          this.cpuDepth[idx] = clamp(this.cpuDepth[idx] + f * f * st.strength, 0, 1.75);
          this.cpuCompaction[idx] = Math.max(0, this.cpuCompaction[idx] - f * 0.4);
        } else if (st.mode === STAMP_MODE_DIG) {
          this.cpuDepth[idx] = Math.max(0, this.cpuDepth[idx] - f * st.strength);
          this.cpuCompaction[idx] = Math.min(0.95, this.cpuCompaction[idx] + f * 0.3);
        } else if (st.mode === STAMP_MODE_SMOOTH) {
          this.cpuCompaction[idx] *= 1.0 - f * 0.4;
        } else if (st.mode === STAMP_MODE_GUST_SCOUR) {
          this.cpuDepth[idx] = clamp(this.cpuDepth[idx] - f * st.strength * 0.2, 0, 1.75);
        }
      }
    }
  }

  public step(
    renderer: THREE.WebGLRenderer,
    dt: number,
    time: number,
    snowfall: number,
    accumRate: number,
    temperature: number,
    meltingRate: number,
    windDirX: number,
    windDirZ: number,
    windSpeed: number,
    sunExposure: number
  ): void {
    const count = Math.min(this.pendingStamps.length, MAX_STAMPS_PER_PASS);
    for (let i = 0; i < count; i++) {
      const s = this.pendingStamps.shift()!;
      this.stampPosYawArr[i].set(s.x, s.z, s.yaw, 0);
      this.stampSizeModeArr[i].set(s.radiusX, s.radiusZ, s.strength, s.mode);
      this.stampExtraArr[i].set(s.mirror, 0, 0, 0);
    }

    const u = this.updateMat.uniforms;
    u.uPrevSnow.value = this.readTarget.texture;
    u.uDt.value = dt;
    u.uTime.value = time;
    u.uSnowfall.value = snowfall;
    u.uAccumRate.value = accumRate;
    u.uTemperature.value = temperature;
    u.uMeltingRate.value = meltingRate;
    u.uWindDir.value.set(windDirX, windDirZ);
    u.uWindSpeed.value = windSpeed;
    u.uSunExposure.value = sunExposure;
    u.uStampCount.value = count;

    this.quadMesh.material = this.updateMat;
    const prevTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(this.writeTarget);
    renderer.render(this.simScene, this.simCamera);
    renderer.setRenderTarget(prevTarget);

    // Ping-pong swap
    const tmp = this.readTarget;
    this.readTarget = this.writeTarget;
    this.writeTarget = tmp;

    // Lightweight synchronized CPU weather step (strided row update for zero GC & <0.05ms cost!)
    this.updateCpuWeatherStride(dt, snowfall, accumRate, temperature, meltingRate, windSpeed, sunExposure);

    // Update rooftop & evergreen canopy dynamic snow load
    const freeze = smoothstep(1.8, -0.8, temperature);
    const windShake = Math.max(0, windSpeed - 15) * 0.008;
    const addCanopy = snowfall * accumRate * freeze * dt * 0.038;
    const meltCanopy = temperature > 0 ? (temperature / 10) * meltingRate * dt * 0.065 : 0;
    this.averageCanopySnow = clamp(this.averageCanopySnow + addCanopy - meltCanopy - windShake * dt, 0.02, 1.15);
    this.averageRoofSnow = clamp(this.averageRoofSnow + addCanopy * 1.15 - meltCanopy * 1.1, 0.0, 1.65);
  }

  private cpuStrideCursor = 0;

  private updateCpuWeatherStride(
    dt: number,
    snowfall: number,
    accumRate: number,
    temperature: number,
    meltingRate: number,
    windSpeed: number,
    sunExposure: number
  ): void {
    // Update 16 rows per frame (full 256 grid cycles every 16 frames, multiplied by 16 for exact rate)
    const rowsPerFrame = 16;
    const effDt = dt * (CPU_RES / rowsPerFrame);
    const freeze = smoothstep(1.8, -0.8, temperature);
    const addBase = snowfall * accumRate * freeze * effDt * 0.024;
    const meltBase = temperature > 0 ? (temperature / 10) * meltingRate * effDt * 0.055 * (0.72 + sunExposure * 0.45) : 0;
    const refillBase = (snowfall * accumRate * freeze * 0.065 + Math.max(0, windSpeed - 9) * 0.0028) * effDt;

    for (let r = 0; r < rowsPerFrame; r++) {
      const iz = (this.cpuStrideCursor + r) % CPU_RES;
      const rowOff = iz * CPU_RES;
      for (let ix = 0; ix < CPU_RES; ix++) {
        const idx = rowOff + ix;
        const slopeKeep = 1.0 - smoothstep(0.3, 0.8, this.cpuBaseSlope[idx]);
        const lakePenalty = this.cpuLakeMask[idx] ? 0.48 : 1.0;
        let d = this.cpuDepth[idx];
        d = clamp(d + addBase * slopeKeep * lakePenalty - meltBase, 0, 1.75);
        this.cpuDepth[idx] = d;
        if (refillBase > 0) {
          this.cpuCompaction[idx] = Math.max(0, this.cpuCompaction[idx] - refillBase);
        }
      }
    }
    this.cpuStrideCursor = (this.cpuStrideCursor + rowsPerFrame) % CPU_RES;
  }

  public getSnowAtCPU(x: number, z: number): { depth: number; compaction: number; effectiveDepth: number } {
    const half = SNOW_DOMAIN * 0.5;
    const u = clamp((x + half) / SNOW_DOMAIN, 0, 1) * (CPU_RES - 1);
    const v = clamp((z + half) / SNOW_DOMAIN, 0, 1) * (CPU_RES - 1);
    const ix0 = Math.floor(u);
    const iz0 = Math.floor(v);
    const ix1 = Math.min(CPU_RES - 1, ix0 + 1);
    const iz1 = Math.min(CPU_RES - 1, iz0 + 1);
    const fx = u - ix0;
    const fz = v - iz0;

    const i00 = iz0 * CPU_RES + ix0;
    const i10 = iz0 * CPU_RES + ix1;
    const i01 = iz1 * CPU_RES + ix0;
    const i11 = iz1 * CPU_RES + ix1;

    const d0 = this.cpuDepth[i00] * (1 - fx) + this.cpuDepth[i10] * fx;
    const d1 = this.cpuDepth[i01] * (1 - fx) + this.cpuDepth[i11] * fx;
    const depth = d0 * (1 - fz) + d1 * fz;

    const c0 = this.cpuCompaction[i00] * (1 - fx) + this.cpuCompaction[i10] * fx;
    const c1 = this.cpuCompaction[i01] * (1 - fx) + this.cpuCompaction[i11] * fx;
    const compaction = c0 * (1 - fz) + c1 * fz;

    const effectiveDepth = Math.max(0, depth * (1.0 - compaction * 0.55));
    return { depth, compaction, effectiveDepth };
  }

  public getBaseDepth(): number {
    return this.currentBaseDepth;
  }

  public dispose(): void {
    this.rtA.dispose();
    this.rtB.dispose();
    this.quadGeo.dispose();
    this.initMat.dispose();
    this.updateMat.dispose();
  }
}
