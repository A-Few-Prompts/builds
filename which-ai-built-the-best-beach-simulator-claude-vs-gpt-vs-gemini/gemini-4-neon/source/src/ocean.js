import * as THREE from 'three';
import {
  HEIGHTMAP_MIN_X,
  HEIGHTMAP_MAX_X,
  HEIGHTMAP_MIN_Z,
  HEIGHTMAP_MAX_Z,
  getShorelineZ,
} from './terrain.js';
import { COMMON_GLSL } from './shaders/common.js';

const MAX_RIPPLES = 28;

/**
 * Physically-inspired Tropical Ocean System:
 * - Adaptive high-resolution near-shore mesh extending smoothly to 1450m horizon
 * - 6-component directional Gerstner waves + depth-based shoaling & breaking surf curl
 * - Real-time offscreen refraction render target (distorted submerged sand, rocks & caustics)
 * - Beer-Lambert spectral depth absorption (crystal clear -> turquoise -> deep cerulean)
 * - Wave-crest subsurface scattering (emerald backlit translucency)
 * - Schlick Fresnel reflections of atmospheric sky, volumetric clouds & GGX sun glitter path
 * - Multi-layered rolling sea foam (breaking whitecaps, turbulent surf bore, lacy swash bubbles)
 * - Up to 28 simultaneous interactive dispersive mouse/footstep water ripples + rain ripples
 */
export class OceanSystem {
  constructor(scene, renderer, sharedUniforms, heightmapTexture) {
    this.scene = scene;
    this.renderer = renderer;
    this.sharedUniforms = sharedUniforms;

    // Offscreen refraction FBO (0.65x screen resolution for silky 60 FPS)
    const size = new THREE.Vector2();
    renderer.getSize(size);
    this.refractionRT = new THREE.WebGLRenderTarget(
      Math.max(256, Math.floor(size.x * 0.65)),
      Math.max(256, Math.floor(size.y * 0.65)),
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.HalfFloatType,
        depthBuffer: true,
      }
    );

    // Interactive ripple ring buffer: vec4(worldX, worldZ, startTime, strength)
    this.rippleData = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -999, 0));
    this.rippleCursor = 0;

    this.geometry = this._createAdaptiveOceanGeometry(230, 200);
    this.material = this._createOceanMaterial(heightmapTexture);
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.mesh.name = 'TropicalOcean';
    scene.add(this.mesh);
  }

  /**
   * Spawn an interactive expanding circular ripple on the water surface
   */
  addRipple(x, z, time, strength = 1.0) {
    this.rippleData[this.rippleCursor].set(x, z, time, Math.min(1.6, strength));
    this.rippleCursor = (this.rippleCursor + 1) % MAX_RIPPLES;
  }

  onResize(width, height) {
    const rw = Math.max(256, Math.floor(width * 0.65));
    const rh = Math.max(256, Math.floor(height * 0.65));
    this.refractionRT.setSize(rw, rh);
    this.material.uniforms.uResolution.value.set(width, height);
  }

  /**
   * Render underwater/scene pass into refractionRT with ocean mesh hidden.
   */
  renderRefraction(camera) {
    this.mesh.visible = false;
    const prevTarget = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(this.refractionRT);
    this.renderer.clear();
    this.renderer.render(this.scene, camera);
    this.renderer.setRenderTarget(prevTarget);
    this.mesh.visible = true;
  }

  /**
   * Builds a shore-focused ocean mesh: ultra-dense vertices across the playable surf zone
   * (-140..140 in X, -28..140 in Z) smoothly stretching to +/-1450m open ocean horizon!
   */
  _createAdaptiveOceanGeometry(segX, segZ) {
    const geo = new THREE.PlaneGeometry(2, 2, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      // u in [-1, 1], v in [-1, 1] where v=-1 is inland behind shore, v=+1 is far horizon
      const u = pos.getX(i);
      const v = pos.getZ(i);

      // Non-linear X: dense inside [-130, 130], stretching smoothly out to [-1450, 1450]
      const absU = Math.abs(u);
      const wx = Math.sign(u) * (135.0 * absU + 1315.0 * Math.pow(absU, 4.0));

      // Non-linear Z: map v in [-1, 1] -> t in [0, 1]
      // Dense swash & surf zone from Z=-24 up to Z=+110, then stretching to Z=+1450!
      const t = (v + 1.0) * 0.5;
      const wz = -24.0 + 135.0 * t + 1340.0 * Math.pow(t, 4.2);

      pos.setXYZ(i, wx, 0, wz);
    }

    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  }

  _createOceanMaterial(heightmapTexture) {
    const u = this.sharedUniforms;
    const size = new THREE.Vector2();
    this.renderer.getSize(size);

    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      side: THREE.FrontSide,
      uniforms: {
        uTime: u.uTime,
        uSunDir: u.uSunDir,
        uSunColor: u.uSunColor,
        uCloudOffset: u.uCloudOffset,
        uCloudCoverage: u.uCloudCoverage,
        uStormIntensity: u.uStormIntensity,
        uLightningFlash: u.uLightningFlash,
        uFogDensity: u.uFogDensity,
        uTideLevel: u.uTideLevel,
        uWaveHeight: u.uWaveHeight,
        uWaveFreq: u.uWaveFreq,
        uWaterClarity: u.uWaterClarity,
        uWindSpeed: u.uWindSpeed,
        uWindDir: u.uWindDir,
        uRainIntensity: u.uRainIntensity,
        uHeightmap: { value: heightmapTexture },
        uHeightmapBounds: {
          value: new THREE.Vector4(
            HEIGHTMAP_MIN_X,
            HEIGHTMAP_MIN_Z,
            1.0 / (HEIGHTMAP_MAX_X - HEIGHTMAP_MIN_X),
            1.0 / (HEIGHTMAP_MAX_Z - HEIGHTMAP_MIN_Z)
          ),
        },
        uRefractionMap: { value: this.refractionRT.texture },
        uResolution: { value: new THREE.Vector2(size.x, size.y) },
        uRipples: { value: this.rippleData },
      },
      vertexShader: /* glsl */`
        uniform float uTime;
        uniform float uTideLevel;
        uniform float uWaveHeight;
        uniform float uWaveFreq;
        uniform float uWindSpeed;
        uniform vec2 uWindDir;
        uniform sampler2D uHeightmap;
        uniform vec4 uHeightmapBounds;
        uniform vec4 uRipples[${MAX_RIPPLES}];

        varying vec3 vWorldPos;
        varying vec3 vWaveNormal;
        varying float vDepth;
        varying float vFoamCrest;
        varying float vBreakerMask;
        varying float vSwashMask;
        varying vec4 vClipPos;

        // Sample exact seabed elevation from precomputed heightmap texture
        float sampleSeabed(vec2 xz) {
          vec2 uv = (xz - uHeightmapBounds.xy) * uHeightmapBounds.zw;
          float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
          float raw = texture2D(uHeightmap, clamp(uv, 0.002, 0.998)).r;
          float h = raw * 36.0 - 16.0;
          // Beyond mapped cove bounds, assume deep tropical sea (-14m)
          float edgeFade = smoothstep(0.0, 0.06, uv.x) * smoothstep(1.0, 0.94, uv.x)
                         * smoothstep(0.0, 0.06, uv.y) * smoothstep(1.0, 0.94, uv.y);
          return mix(-14.0, h, inside * edgeFade);
        }

        // Single directional Gerstner wave component returning xyz displacement + tangent/binormal accumulators
        void addGerstner(
          vec2 pos,
          vec2 dir,
          float steepness,
          float wavelength,
          float speedScale,
          inout vec3 disp,
          inout vec3 tangent,
          inout vec3 binormal,
          inout float crestAccum
        ) {
          vec2 d = normalize(dir);
          float k = 6.2831853 / wavelength;
          float c = sqrt(9.81 / k) * speedScale;
          float f = k * (dot(d, pos) - c * uTime);
          float a = steepness / k;

          float cosF = cos(f);
          float sinF = sin(f);

          disp.x += d.x * (a * cosF);
          disp.y += a * sinF;
          disp.z += d.y * (a * cosF);

          float wa = k * a;
          tangent += vec3(
            -d.x * d.x * (wa * sinF),
            d.x * (wa * cosF),
            -d.x * d.y * (wa * sinF)
          );
          binormal += vec3(
            -d.x * d.y * (wa * sinF),
            d.y * (wa * cosF),
            -d.y * d.y * (wa * sinF)
          );
          crestAccum += max(0.0, sinF) * steepness;
        }

        void main() {
          vec3 basePos = (modelMatrix * vec4(position, 1.0)).xyz;
          float seabedY = sampleSeabed(basePos.xz);
          float stillDepth = uTideLevel - seabedY;

          // Distance attenuation so distant horizon waves stay clean without aliasing
          float camDist = length(basePos.xz - cameraPosition.xz);
          float farFade = 1.0 - smoothstep(260.0, 1200.0, camDist);

          // Depth shoaling factor: physically bounded wave steepness (never spikes or self-intersects even in thunderstorms!)
          float shallowDamp = smoothstep(-0.20, 2.2, stillDepth);
          float shoalPeak = exp(-pow((stillDepth - 1.75) / 1.45, 2.0));
          // Soft-compress wave height for realistic storm swells without Gerstner loop artifacts
          float effWaveH = 0.22 + 0.92 * tanh(uWaveHeight * 0.58);
          float ampScale = effWaveH * (0.48 + 0.52 * farFade) * (0.18 + 0.82 * shallowDamp) * (1.0 + shoalPeak * 0.32);

          vec2 onshore = normalize(vec2(0.06, -1.0));
          vec2 wDir = normalize(mix(onshore, -uWindDir, 0.26));
          float freq = max(0.50, uWaveFreq);

          vec3 disp = vec3(0.0);
          vec3 tangent = vec3(1.0, 0.0, 0.0);
          vec3 binormal = vec3(0.0, 0.0, 1.0);
          float crestAccum = 0.0;

          // 6 physically bounded directional Gerstner swells (sum steepness <= 0.54 at max storm!)
          addGerstner(basePos.xz, mix(onshore, vec2(0.18, -0.98), 0.5),  0.14 * ampScale, 26.0 / freq, 0.92, disp, tangent, binormal, crestAccum);
          addGerstner(basePos.xz, mix(onshore, vec2(-0.24, -0.97), 0.5), 0.11 * ampScale, 16.5 / freq, 1.00, disp, tangent, binormal, crestAccum);
          addGerstner(basePos.xz, wDir + vec2(0.35, -0.25),              0.085 * ampScale, 10.6 / freq, 1.08, disp, tangent, binormal, crestAccum);
          addGerstner(basePos.xz, wDir + vec2(-0.42, -0.18),             0.065 * ampScale,  6.8 / freq, 1.15, disp, tangent, binormal, crestAccum);
          addGerstner(basePos.xz, vec2(0.55, -0.83),                     0.048 * ampScale,  4.4 / freq, 1.22, disp, tangent, binormal, crestAccum);
          addGerstner(basePos.xz, vec2(-0.62, -0.78),                    0.040 * ampScale,  3.0 / freq, 1.30, disp, tangent, binormal, crestAccum);

          // Shore-breaking rolling surf wave train (plunging/spilling crests in shallow water 0.25..3.2m)
          float breakPhase1 = basePos.z * (0.36 * freq) + uTime * (1.85 * freq) + sin(basePos.x * 0.055) * 2.1;
          float breakPhase2 = basePos.z * (0.25 * freq) + uTime * (1.28 * freq) - cos(basePos.x * 0.036) * 2.4;
          float bWave1 = pow(0.5 + 0.5 * sin(breakPhase1), 3.4);
          float bWave2 = pow(0.5 + 0.5 * sin(breakPhase2), 3.6);
          float breakZone = smoothstep(4.2, 1.3, stillDepth) * smoothstep(-0.25, 0.35, stillDepth);
          float breakerH = (bWave1 * 0.62 + bWave2 * 0.42) * breakZone * (0.18 + effWaveH * 0.38);
          disp.y += breakerH;
          disp.z -= breakerH * 0.62;
          vBreakerMask = clamp((bWave1 * 0.85 + bWave2 * 0.60) * breakZone * (0.55 + effWaveH * 0.45), 0.0, 1.0);

          // Synchronized swash run-up sheet climbing gently up the beach face!
          float swashP1 = uTime * (0.72 * freq) + sin(basePos.x * 0.055) * 1.8 + basePos.x * 0.018;
          float swashP2 = uTime * (0.43 * freq) - cos(basePos.x * 0.032) * 2.2 - basePos.x * 0.011;
          float surge = pow(0.5 + 0.5 * sin(swashP1), 1.65) * 0.68 + pow(0.5 + 0.5 * sin(swashP2), 1.9) * 0.38;
          float swashTargetY = uTideLevel + 0.12 + surge * (0.32 + uWaveHeight * 0.40);
          float swashBlend = smoothstep(1.2, -0.15, stillDepth);
          float swashLift = max(0.0, swashTargetY - uTideLevel) * swashBlend;
          disp.y += swashLift;
          vSwashMask = clamp(swashBlend * smoothstep(-0.12, 0.25, swashTargetY - seabedY), 0.0, 1.0);

          // Interactive circular water ripples (mouse click/drag & wading footsteps!)
          float rippleH = 0.0;
          vec2 rippleGrad = vec2(0.0);
          for (int i = 0; i < ${MAX_RIPPLES}; i++) {
            vec4 rip = uRipples[i];
            float age = uTime - rip.z;
            if (age > 0.0 && age < 6.5 && rip.w > 0.001) {
              vec2 dVec = basePos.xz - rip.xy;
              float dist = length(dVec);
              float front = age * 3.8;
              float ringEnv = exp(-pow((dist - front) * 0.72, 2.0)) * exp(-age * 0.55) * rip.w;
              float wave = sin((dist - front) * 5.2);
              float waveCos = cos((dist - front) * 5.2);
              rippleH += wave * ringEnv * 0.14;
              rippleGrad += (dVec / max(dist, 0.01)) * waveCos * ringEnv * 0.55;
            }
          }
          disp.y += rippleH;

          vec3 finalPos = basePos + disp;
          finalPos.y += uTideLevel;

          // Keep water mesh hugging slightly above seabed in thin swash tongue so no z-fighting
          float localSeabed = sampleSeabed(finalPos.xz);
          vDepth = finalPos.y - localSeabed;

          vec3 n = normalize(cross(binormal, tangent));
          n = normalize(n - vec3(rippleGrad.x, 0.0, rippleGrad.y));
          // Slight onshore tilt on breaking wave fronts
          n = normalize(n + vec3(0.0, 0.0, -vBreakerMask * 0.32));

          vWorldPos = finalPos;
          vWaveNormal = n;
          vFoamCrest = clamp(crestAccum * (0.65 + uWindSpeed * 0.035), 0.0, 1.4);

          vec4 clip = projectionMatrix * viewMatrix * vec4(finalPos, 1.0);
          vClipPos = clip;
          gl_Position = clip;
        }
      `,
      fragmentShader: /* glsl */`
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec2 uCloudOffset;
        uniform float uCloudCoverage;
        uniform float uStormIntensity;
        uniform float uLightningFlash;
        uniform float uFogDensity;
        uniform float uTideLevel;
        uniform float uWaveHeight;
        uniform float uWaterClarity;
        uniform float uWindSpeed;
        uniform vec2 uWindDir;
        uniform float uRainIntensity;
        uniform sampler2D uHeightmap;
        uniform vec4 uHeightmapBounds;
        uniform sampler2D uRefractionMap;
        uniform vec2 uResolution;
        uniform vec4 uRipples[${MAX_RIPPLES}];

        varying vec3 vWorldPos;
        varying vec3 vWaveNormal;
        varying float vDepth;
        varying float vFoamCrest;
        varying float vBreakerMask;
        varying float vSwashMask;
        varying vec4 vClipPos;

        ${COMMON_GLSL}

        // Per-pixel exact seabed elevation lookup (eliminates triangle-grid shoreline stairstepping!)
        float sampleSeabedFrag(vec2 xz) {
          vec2 uv = (xz - uHeightmapBounds.xy) * uHeightmapBounds.zw;
          float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
          float raw = texture2D(uHeightmap, clamp(uv, 0.002, 0.998)).r;
          float h = raw * 36.0 - 16.0;
          float edgeFade = smoothstep(0.0, 0.06, uv.x) * smoothstep(1.0, 0.94, uv.x)
                         * smoothstep(0.0, 0.06, uv.y) * smoothstep(1.0, 0.94, uv.y);
          return mix(-14.0, h, inside * edgeFade);
        }

        // High-frequency animated multi-octave micro-capillary wave normal perturbation
        vec3 computeMicroNormal(vec2 p, float t, vec2 windDir, float windSpd, float dist) {
          float detailFade = 1.0 - smoothstep(40.0, 420.0, dist);
          vec2 wd = normalize(windDir + vec2(0.0001));
          vec2 wdPerp = vec2(-wd.y, wd.x);

          float spd = 0.45 + windSpd * 0.055;
          vec2 uv1 = p * 0.42 + wd * t * spd * 0.72;
          vec2 uv2 = p * 1.18 - wd * t * spd * 0.58 + wdPerp * t * 0.24;
          vec2 uv3 = p * 3.10 + wd * t * spd * 0.95 - wdPerp * t * 0.42;

          float eps = 0.06;
          float h1 = b_vnoise(uv1) * 0.55 + b_vnoise(uv2) * 0.30 + b_vnoise(uv3) * 0.15 * detailFade;
          float hx = b_vnoise(uv1 + vec2(eps, 0.0)) * 0.55 + b_vnoise(uv2 + vec2(eps * 2.2, 0.0)) * 0.30 + b_vnoise(uv3 + vec2(eps * 4.5, 0.0)) * 0.15 * detailFade;
          float hz = b_vnoise(uv1 + vec2(0.0, eps)) * 0.55 + b_vnoise(uv2 + vec2(0.0, eps * 2.2)) * 0.30 + b_vnoise(uv3 + vec2(0.0, eps * 4.5)) * 0.15 * detailFade;

          float strength = (0.58 + windSpd * 0.032) * (0.45 + 0.55 * detailFade);
          vec2 g = vec2(h1 - hx, h1 - hz) * strength * 4.2;

          // Raindrop concentric impact rings on ocean surface during rain/thunderstorm
          if (uRainIntensity > 0.04 && dist < 70.0) {
            vec2 rp = p * 2.3;
            vec2 cell = floor(rp);
            vec2 loc = fract(rp) - 0.5;
            float rnd = b_hash12(cell);
            float phase = fract(t * 2.1 + rnd * 10.0);
            float rd = length(loc);
            float ring = cos((rd - phase * 0.46) * 38.0) * exp(-rd * 8.5) * (1.0 - phase);
            float rainFade = 1.0 - smoothstep(18.0, 70.0, dist);
            g += normalize(loc + vec2(0.0001)) * ring * 0.38 * uRainIntensity * rainFade;
          }

          // Interactive sharp fragment-level normal boost for mouse ripples
          for (int i = 0; i < 12; i++) {
            vec4 rip = uRipples[i];
            float age = t - rip.z;
            if (age > 0.0 && age < 6.0 && rip.w > 0.001) {
              vec2 dv = p - rip.xy;
              float d = length(dv);
              float front = age * 3.8;
              if (abs(d - front) < 4.5) {
                float env = exp(-pow((d - front) * 0.78, 2.0)) * exp(-age * 0.52) * rip.w;
                float slope = cos((d - front) * 7.5) * env * 0.65;
                g += (dv / max(d, 0.01)) * slope;
              }
            }
          }

          return normalize(vec3(g.x, 1.0, g.y));
        }

        // GGX Microfacet specular highlight for crisp solar glitter path on ocean waves
        float ggxSpecular(vec3 N, vec3 V, vec3 L, float rough) {
          vec3 H = normalize(V + L);
          float NdotH = max(dot(N, H), 0.0);
          float NdotV = max(dot(N, V), 0.001);
          float NdotL = max(dot(N, L), 0.0);
          float a = rough * rough;
          float a2 = a * a;
          float d = (NdotH * NdotH) * (a2 - 1.0) + 1.0;
          float D = a2 / (3.14159265 * d * d + 0.0001);
          float k = (rough + 1.0);
          k = (k * k) / 8.0;
          float G = (NdotV / (NdotV * (1.0 - k) + k)) * (NdotL / (NdotL * (1.0 - k) + k));
          return (D * G) / (4.0 * NdotV * NdotL + 0.001) * NdotL;
        }

        void main() {
          // Per-pixel exact depth relative to seabed (silky-smooth shoreline curve with zero mesh-grid jag!)
          float fragBedY = sampleSeabedFrag(vWorldPos.xz);
          float fragDepth = vWorldPos.y - fragBedY;
          if (fragDepth < -0.02) discard;
          float waterDepth = max(0.0, fragDepth);

          vec3 toCam = cameraPosition - vWorldPos;
          float camDist = length(toCam);
          vec3 V = toCam / max(camDist, 0.0001);
          vec3 L = normalize(uSunDir);
          float dayFactor = smoothstep(-0.08, 0.24, L.y);

          // Combine macro Gerstner wave normal + multi-scale wind capillary detail normal
          vec3 microN = computeMicroNormal(vWorldPos.xz, uTime, uWindDir, uWindSpeed, camDist);
          vec3 N = normalize(vec3(
            vWaveNormal.x + microN.x * 0.72,
            vWaveNormal.y,
            vWaveNormal.z + microN.z * 0.72
          ));

          // Synchronized moving volumetric cloud shadow across the sea
          float cloudShad = b_cloudShadowFactor(vWorldPos, L, uCloudOffset, uCloudCoverage);

          // 1. TRUE SCREEN-SPACE UNDERWATER REFRACTION (distorted by wave normal & depth)
          vec2 screenUV = (vClipPos.xy / vClipPos.w) * 0.5 + 0.5;
          float refractAmt = 0.028 * clamp(waterDepth / 1.8, 0.06, 1.0) / (1.0 + camDist * 0.015);
          vec2 distortedUV = clamp(screenUV + N.xz * refractAmt, vec2(0.003), vec2(0.997));
          vec3 refractedBed = texture2D(uRefractionMap, distortedUV).rgb;

          // Subtle extra underwater caustics shimmer visible right through clear shallow water
          float caust = b_causticsPattern(vWorldPos.xz + N.xz * 0.65, uTime * 1.15);
          float caustVis = smoothstep(0.02, 0.32, waterDepth) * exp(-waterDepth * 0.65) * uWaterClarity * dayFactor * (1.0 - uStormIntensity * 0.85);
          refractedBed += vec3(0.45, 0.92, 0.98) * uSunColor * caust * caustVis * cloudShad * 0.26;

          // 2. BEER-LAMBERT SPECTRAL DEPTH ABSORPTION & TROPICAL VOLUME SCATTERING
          float clarity = clamp(uWaterClarity, 0.18, 1.0);
          // Red absorbs quickly, green moderately, blue penetrates deepest -> vibrant tropical turquoise shallows!
          vec3 absorbCoeff = vec3(0.46, 0.125, 0.072) / (0.35 + clarity * 0.85);
          vec3 transmittance = exp(-waterDepth * absorbCoeff);

          // Tropical shallow turquoise vs deep sapphire ocean water scatter palette (rich linear HDR!)
          float sunLum = mix(0.05, 1.05, dayFactor) * (1.0 - uStormIntensity * 0.55) * (0.58 + 0.42 * cloudShad);
          vec3 shallowTurquoise = mix(vec3(0.015, 0.46, 0.48), vec3(0.035, 0.32, 0.30), 1.0 - clarity) * sunLum;
          vec3 deepOceanBlue    = mix(vec3(0.004, 0.055, 0.19), vec3(0.012, 0.042, 0.068), uStormIntensity) * sunLum;
          vec3 turbidTint = vec3(0.055, 0.14, 0.15) * sunLum;
          shallowTurquoise = mix(shallowTurquoise, turbidTint, uStormIntensity * 0.52);

          float depthMix = 1.0 - exp(-waterDepth * 0.28);
          vec3 waterVolume = mix(shallowTurquoise, deepOceanBlue, depthMix);

          // Combine refracted seabed through Beer-Lambert transmittance with water body scattering
          vec3 underwaterCol = refractedBed * transmittance + waterVolume * (1.0 - transmittance);

          // 3. SUBSURFACE SCATTERING (SSS) — sunlit jade/emerald glow through thin backlit wave crests!
          vec3 backLightDir = normalize(L + N * 0.42);
          float sssView = pow(clamp(dot(V, -backLightDir), 0.0, 1.0), 3.6);
          float crestThickness = clamp((vWorldPos.y - uTideLevel) * 0.85 + vBreakerMask * 0.9 + vFoamCrest * 0.4, 0.0, 1.4);
          vec3 sssCol = vec3(0.04, 0.72, 0.62) * uSunColor * (0.28 + 0.95 * sssView) * crestThickness * dayFactor * cloudShad * (1.0 - uStormIntensity * 0.72);
          underwaterCol += sssCol * 0.62;

          // 4. PHYSICALLY ACCURATE SCHLICK FRESNEL + SKY/CLOUD/SUN REFLECTION
          float NdotV = max(dot(N, V), 0.001);
          float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);
          // Slightly lift minimum reflection at grazing angles for crisp horizon sheen
          fresnel = clamp(fresnel * 1.05, 0.02, 0.96);

          vec3 R = reflect(-V, N);
          R.y = max(R.y, 0.012);
          vec3 skyRefl = b_evalSkyWithClouds(R, L, uCloudOffset, uCloudCoverage, uStormIntensity, uLightningFlash);

          // Dual-lobe GGX sun glitter path across wave facets (sharp sun sparkle + broader sheen)
          float clearSun = (1.0 - uStormIntensity * 0.85) * (1.0 - uCloudCoverage * 0.45) * dayFactor * cloudShad;
          float specTight = ggxSpecular(N, V, L, 0.045) * 2.8;
          float specBroad = ggxSpecular(N, V, L, 0.18) * 0.32;
          vec3 sunGlitter = uSunColor * (specTight + specBroad) * clearSun;

          // Moonlight shimmer at night
          float nightFactor = 1.0 - smoothstep(-0.12, 0.05, L.y);
          if (nightFactor > 0.02) {
            vec3 moonL = normalize(vec3(-L.x, max(-L.y, 0.28), -L.z));
            sunGlitter += vec3(0.45, 0.62, 0.95) * ggxSpecular(N, V, moonL, 0.07) * 1.2 * nightFactor * (1.0 - uStormIntensity * 0.7);
          }

          vec3 waterCol = mix(underwaterCol, skyRefl, fresnel) + sunGlitter;

          // 5. MULTI-LAYERED LACY SEA FOAM (crisp high-contrast breaking rollers, shoreline foam web, selective whitecaps)
          vec2 foamUV1 = vWorldPos.xz * 0.52 + vec2(uTime * 0.12, uTime * 0.30);
          vec2 foamUV2 = vWorldPos.xz * 1.95 - vec2(uTime * 0.20, -uTime * 0.42);
          float fNoise1 = b_fbm3(foamUV1);
          float fNoise2 = b_vnoise(foamUV2);
          float foamCells = clamp(fNoise1 * 0.68 + fNoise2 * 0.46, 0.0, 1.0);
          float laceWeb = smoothstep(0.46, 0.80, (1.0 - abs(fNoise1 * 2.0 - 1.0)) * 0.68 + fNoise2 * 0.42);

          // A) Shoreline swash lacy foam edge (0.0..0.48m depth)
          float shoreEdge = 1.0 - smoothstep(0.02, 0.42 + min(uWaveHeight, 1.6) * 0.18, waterDepth);
          float shoreFoam = smoothstep(0.32, 0.74, foamCells * (shoreEdge * 1.40 + vSwashMask * 0.45)) * shoreEdge;
          shoreFoam = max(shoreFoam, laceWeb * smoothstep(0.48, 0.03, waterDepth) * 0.88);

          // B) Breaking wave roller turbulent whitewater (tight around actual breaking crests!)
          float breakFoam = smoothstep(0.38, 0.78, vBreakerMask * (0.55 + foamCells * 0.85));

          // C) Open-ocean wind-driven wave crest whitecaps (selective streaks on steep crests only!)
          float crestDrive = vFoamCrest * (0.82 + uStormIntensity * 0.42) * pow(foamCells, 1.55);
          float crestFoam = smoothstep(0.34, 0.66, crestDrive) * smoothstep(0.4, 2.2, waterDepth);

          float totalFoam = clamp(max(max(shoreFoam, breakFoam), crestFoam), 0.0, 1.0);
          if (totalFoam > 0.01) {
            float NdotL = max(dot(N, L), 0.0);
            vec3 foamAmbient = mix(vec3(0.30, 0.44, 0.58), vec3(0.11, 0.14, 0.18), uStormIntensity) * mix(0.06, 0.72, dayFactor);
            vec3 foamDirect = uSunColor * (0.35 + 0.65 * NdotL) * cloudShad * mix(0.05, 1.05, dayFactor) * (1.0 - uStormIntensity * 0.65);
            vec3 foamLit = vec3(0.92, 0.96, 1.0) * (foamAmbient + foamDirect) + vec3(0.55, 0.72, 1.0) * uLightningFlash * 0.75;
            waterCol = mix(waterCol, foamLit, totalFoam * 0.90);
          }

          // 6. UNIFIED ATMOSPHERIC AERIAL PERSPECTIVE HAZE (seamless blend into horizon sky!)
          waterCol = b_applyAerialHaze(
            waterCol,
            vWorldPos,
            cameraPosition,
            L,
            uFogDensity,
            uCloudCoverage,
            uStormIntensity,
            uLightningFlash
          );

          // Ultra-smooth per-pixel shoreline alpha feathering into glossy wet sand
          float edgeAlpha = smoothstep(0.0, 0.18, waterDepth);
          edgeAlpha = max(edgeAlpha, totalFoam * smoothstep(0.0, 0.08, waterDepth) * 0.90);

          gl_FragColor = vec4(waterCol, clamp(edgeAlpha, 0.0, 1.0));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
  }
}
