import * as THREE from 'three';
import { TERRAIN_HEIGHT_GLSL } from '../sim/TerrainField';
import { WAVE_COUNT } from '../sim/WaveModel';

export const MAX_FLOATERS_SHADER = 14;
export const MAX_WAKE_POINTS_SHADER = 24;

export const OCEAN_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uWaterDepth;
uniform vec4 uWaveA[${WAVE_COUNT}]; // dirX, dirZ, amplitude, steepness
uniform vec4 uWaveB[${WAVE_COUNT}]; // k, omega, phaseOffset, unused

varying vec3 vWorldPos;
varying vec3 vWaveNormal;
varying float vCrestFoam;
varying float vLocalDepth;
varying float vWaveElev;
varying vec4 vClipPos;

${TERRAIN_HEIGHT_GLSL}

float computeShorelineAttenuation(float terrainHeight) {
  float localDepth = max(0.0, -terrainHeight);
  float damping = smoothstep(0.0, 4.8, localDepth);
  float shoalBoost = 1.0 + 0.16 * smoothstep(0.8, 3.5, localDepth) * (1.0 - smoothstep(4.5, 11.0, localDepth));
  return damping * shoalBoost;
}

void main() {
  vec4 baseWorld = modelMatrix * vec4(position, 1.0);
  float x0 = baseWorld.x;
  float z0 = baseWorld.z;

  float terrainH = sampleTerrainHeight(vec2(x0, z0), uWaterDepth);
  float atten = computeShorelineAttenuation(terrainH);
  float localDepth = max(0.0, -terrainH);

  // Subtle distance taper far toward horizon to avoid sub-pixel aliasing
  float distFromOrigin = length(vec2(x0, z0));
  float horizonFade = 1.0 - smoothstep(190.0, 340.0, distFromOrigin);
  atten *= horizonFade;

  vec3 disp = vec3(0.0);
  vec3 T = vec3(1.0, 0.0, 0.0);
  vec3 B = vec3(0.0, 0.0, 1.0);
  float jacobianFold = 0.0;

  for (int i = 0; i < ${WAVE_COUNT}; i++) {
    vec4 wa = uWaveA[i];
    vec4 wb = uWaveB[i];
    float amp = wa.z * atten;
    if (amp < 0.00005) continue;

    float k = wb.x;
    float omega = wb.y;
    float phaseOffset = wb.z;
    float q = wa.w;

    float phase = k * (wa.x * x0 + wa.y * z0) - omega * uTime + phaseOffset;
    float c = cos(phase);
    float s = sin(phase);

    float qa = q * amp;
    disp.x -= wa.x * qa * s;
    disp.y += amp * c;
    disp.z -= wa.y * qa * s;

    float ka = k * amp;
    float qka = q * ka;

    T.x -= wa.x * wa.x * qka * c;
    T.y -= wa.x * ka * s;
    T.z -= wa.x * wa.y * qka * c;

    B.x -= wa.x * wa.y * qka * c;
    B.y -= wa.y * ka * s;
    B.z -= wa.y * wa.y * qka * c;

    jacobianFold += qka * c;
  }

  vec3 displacedWorld = vec3(x0 + disp.x, disp.y, z0 + disp.z);
  vec3 normal = normalize(cross(B, T));

  vWorldPos = displacedWorld;
  vWaveNormal = normal;
  vCrestFoam = clamp((jacobianFold - 0.22) * 1.7, 0.0, 1.5);
  vLocalDepth = localDepth;
  vWaveElev = disp.y;

  vec4 clipPos = projectionMatrix * viewMatrix * vec4(displacedWorld, 1.0);
  vClipPos = clipPos;
  gl_Position = clipPos;
}
`;

export const OCEAN_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
uniform float uWaterDepth;
uniform float uWindSpeed;
uniform vec2 uWindDir;
uniform float uStormIntensity;
uniform float uWaveHeight;
uniform vec3 uSunDir;
uniform float uLightning;
uniform float uCameraNear;
uniform float uCameraFar;
uniform sampler2D uReflectionTex;
uniform sampler2D uRefractionTex;
uniform sampler2D uRefractionDepthTex;
uniform vec4 uFloaters[${MAX_FLOATERS_SHADER}];       // x, z, radius, activity
uniform vec4 uWakePoints[${MAX_WAKE_POINTS_SHADER}];  // x, z, age01, width

varying vec3 vWorldPos;
varying vec3 vWaveNormal;
varying float vCrestFoam;
varying float vLocalDepth;
varying float vWaveElev;
varying vec4 vClipPos;

${TERRAIN_HEIGHT_GLSL}

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 19.19);
  return fract(p.x * p.y);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbmFoam(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise2D(p);
    p = rot * p * 2.18 + vec2(5.2, 1.3);
    a *= 0.5;
  }
  return v;
}

// Multi-scale capillary & wind ripple heightfield for sharp specular sparkle
float microWaveHeight(vec2 p, float t) {
  vec2 w = normalize(uWindDir + vec2(0.0001));
  vec2 wPerp = vec2(-w.y, w.x);
  float spd = 0.45 + uWindSpeed * 0.14;

  vec2 uv1 = vec2(dot(p, w), dot(p, wPerp)) * 0.42 - vec2(t * spd * 0.72, 0.0);
  vec2 uv2 = vec2(dot(p, wPerp), -dot(p, w)) * 0.88 - vec2(t * spd * 0.95, t * 0.25);
  vec2 uv3 = p * 1.85 + w * (t * spd * 1.15);

  float h = 0.0;
  h += (noise2D(uv1) - 0.5) * 0.52;
  h += (noise2D(uv2) - 0.5) * 0.30;
  h += (noise2D(uv3) - 0.5) * 0.18;
  return h;
}

vec3 computeMicroNormal(vec2 xz, float dist, float t) {
  float eps = 0.14;
  float h0 = microWaveHeight(xz, t);
  float hx = microWaveHeight(xz + vec2(eps, 0.0), t);
  float hz = microWaveHeight(xz + vec2(0.0, eps), t);

  float windRough = 0.22 + clamp(uWindSpeed / 22.0, 0.0, 1.0) * 0.35 + uStormIntensity * 0.24;
  float distAtten = 1.0 - smoothstep(45.0, 210.0, dist);
  float strength = windRough * (0.28 + 0.72 * distAtten);

  return normalize(vec3(-(hx - h0) / eps * strength, 1.0, -(hz - h0) / eps * strength));
}

float linearizeDepth(float depthSample) {
  float zNdc = depthSample * 2.0 - 1.0;
  return (2.0 * uCameraNear * uCameraFar) / (uCameraFar + uCameraNear - zNdc * (uCameraFar - uCameraNear));
}

// Analytical sky fallback for grazing reflections & underwater Snell's window
vec3 sampleSkyAnalytical(vec3 dir) {
  float up = clamp(dir.y, 0.0, 1.0);
  float golden = pow(1.0 - clamp(uSunDir.y, 0.0, 1.0), 2.2);
  vec3 clearZenith = mix(vec3(0.08, 0.30, 0.66), vec3(0.14, 0.24, 0.44), golden);
  vec3 clearHorizon = mix(vec3(0.58, 0.80, 0.94), vec3(0.95, 0.62, 0.40), golden * 0.85);
  vec3 stormZenith = vec3(0.08, 0.12, 0.17);
  vec3 stormHorizon = vec3(0.24, 0.31, 0.37);
  vec3 zenith = mix(clearZenith, stormZenith, uStormIntensity * 0.88);
  vec3 horizon = mix(clearHorizon, stormHorizon, uStormIntensity * 0.85);
  vec3 col = mix(zenith, horizon, pow(1.0 - up, 3.4));
  float sunCos = max(dot(normalize(dir), normalize(uSunDir)), 0.0);
  vec3 sunTint = mix(vec3(1.0, 0.96, 0.86), vec3(1.0, 0.58, 0.30), golden);
  float sunVis = 1.0 - uStormIntensity * 0.82;
  col += sunTint * (pow(sunCos, 16.0) * 0.42 + smoothstep(0.996, 0.9994, sunCos) * 2.2) * sunVis;
  col += vec3(0.65, 0.78, 0.95) * uLightning * 0.35;
  return col;
}

void main() {
  vec3 toCam = cameraPosition - vWorldPos;
  float dist = length(toCam);
  vec3 V = toCam / max(dist, 0.0001);
  vec3 L = normalize(uSunDir);

  // Combine Gerstner geometric normal with animated wind capillary ripples
  vec3 microN = computeMicroNormal(vWorldPos.xz, dist, uTime);
  vec3 N = normalize(vec3(
    vWaveNormal.x + microN.x * 0.55,
    vWaveNormal.y,
    vWaveNormal.z + microN.z * 0.55
  ));

  // Boat wake & floating-object contact ripples/foam
  float objectFoam = 0.0;
  vec2 ripplePerturb = vec2(0.0);
  for (int i = 0; i < ${MAX_FLOATERS_SHADER}; i++) {
    vec4 fl = uFloaters[i];
    if (fl.z <= 0.01) continue;
    vec2 d = vWorldPos.xz - fl.xy;
    float r = length(d);
    if (r < fl.z + 4.8) {
      float ringDist = r - fl.z;
      float contactBand = exp(-max(ringDist, 0.0) * 2.4) * smoothstep(-0.4, 0.2, ringDist);
      float ringWave = sin(ringDist * 4.5 - uTime * 4.2) * exp(-max(ringDist, 0.0) * 0.85);
      objectFoam += contactBand * (0.55 + 0.45 * fl.w);
      if (r > 0.05) {
        ripplePerturb += (d / r) * ringWave * 0.10 * (0.4 + 0.6 * fl.w);
      }
    }
  }

  float wakeFoam = 0.0;
  for (int i = 0; i < ${MAX_WAKE_POINTS_SHADER}; i++) {
    vec4 wp = uWakePoints[i];
    if (wp.w <= 0.01) continue;
    vec2 d = vWorldPos.xz - wp.xy;
    float r = length(d);
    float radius = wp.w;
    if (r < radius * 2.2) {
      float life = clamp(1.0 - wp.z, 0.0, 1.0);
      float core = exp(-(r * r) / (radius * radius * 0.52));
      float edgeRing = exp(-pow((r - radius * 0.88) / (radius * 0.34), 2.0));
      wakeFoam += (core * 0.72 + edgeRing * 0.48) * life * life;
      if (r > 0.05) {
        ripplePerturb += (d / r) * edgeRing * life * 0.09;
      }
    }
  }

  N = normalize(vec3(N.x + ripplePerturb.x, N.y, N.z + ripplePerturb.y));

  // NDC screen-space coordinates for reflection & refraction render targets
  vec2 ndc = (vClipPos.xy / max(vClipPos.w, 0.0001)) * 0.5 + 0.5;

  // =========================================================================
  // UNDERWATER RENDERING (Looking UP at the ocean surface from below!)
  // =========================================================================
  if (!gl_FrontFacing) {
    vec3 Ndown = -N;
    float cosThetaI = max(dot(Ndown, V), 0.0);

    // Snell's Law: water (n1=1.333) -> air (n2=1.0), critical angle ~48.6 deg (cos ~ 0.661)
    float eta = 1.3333;
    float sin2T = eta * eta * (1.0 - cosThetaI * cosThetaI);
    vec3 uwDeepColor = mix(vec3(0.015, 0.16, 0.25), vec3(0.01, 0.08, 0.13), uStormIntensity);

    vec3 color;
    if (sin2T >= 1.0) {
      // Total Internal Reflection (TIR): shimmering liquid silver-cyan mirror of the abyss
      vec3 reflDir = reflect(-V, Ndown);
      float glint = pow(max(dot(reflDir, -L), 0.0), 12.0) * 0.18;
      float causticShimmer = fbmFoam(vWorldPos.xz * 0.45 + vec2(uTime * 0.35, -uTime * 0.28));
      color = uwDeepColor * (0.82 + 0.45 * causticShimmer) + vec3(0.08, 0.34, 0.42) * glint;
    } else {
      // Inside Snell's Window: refracted bright sunlit sky & refracted sun disk!
      float cosThetaT = sqrt(max(0.0, 1.0 - sin2T));
      vec3 refractedSkyDir = normalize(eta * (-V) + (eta * cosThetaI - cosThetaT) * Ndown);
      vec3 skyThrough = sampleSkyAnalytical(vec3(refractedSkyDir.x, max(0.03, refractedSkyDir.y), refractedSkyDir.z));
      skyThrough *= vec3(0.76, 0.96, 1.0); // slight water transmission tint

      // Internal Fresnel near critical angle edge
      float r0 = 0.02;
      float fresnelInt = r0 + (1.0 - r0) * pow(1.0 - cosThetaT, 4.0);
      // Shimmering turquoise chromatic rim right at Snell's window boundary
      float rim = smoothstep(0.75, 0.99, sin2T);
      vec3 tirTint = uwDeepColor * 1.15 + vec3(0.06, 0.26, 0.34) * rim;
      color = mix(skyThrough, tirTint, clamp(fresnelInt + rim * 0.45, 0.0, 1.0));
    }

    // Distance underwater absorption fog
    float fogAmt = 1.0 - exp(-dist * mix(0.022, 0.042, uStormIntensity));
    color = mix(color, uwDeepColor, clamp(fogAmt, 0.0, 0.96));
    gl_FragColor = vec4(color, 1.0);
    return;
  }

  // =========================================================================
  // ABOVE-WATER RENDERING (Reflections, Refraction, Beer-Lambert, SSS, Foam)
  // =========================================================================

  // 1. True optical water depth from refraction depth texture
  float surfaceLinDepth = linearizeDepth(gl_FragCoord.z);
  float rawBgDepth = linearizeDepth(texture2D(uRefractionDepthTex, clamp(ndc, 0.002, 0.998)).r);
  float rawThickness = max(0.0, rawBgDepth - surfaceLinDepth);

  // Refracted UV offset scaled by wave normal and clamped cleanly near shore
  float refrStrength = 0.038 * clamp(rawThickness / 3.5, 0.12, 1.0) / (1.0 + dist * 0.015);
  vec2 refrUV = clamp(ndc + N.xz * refrStrength, 0.003, 0.997);
  float refrBgDepth = linearizeDepth(texture2D(uRefractionDepthTex, refrUV).r);

  // Prevent above-water objects (boat hull, sea stacks) from bleeding into refracted water
  if (refrBgDepth < surfaceLinDepth) {
    refrUV = clamp(ndc, 0.003, 0.997);
    refrBgDepth = rawBgDepth;
  }

  float opticalDepth = max(0.0, refrBgDepth - surfaceLinDepth);
  // Blend with analytical seabed depth at far distances where depth precision softens
  float trueTerrainH = sampleTerrainHeight(vWorldPos.xz, uWaterDepth);
  float analyticalDepth = max(0.0, vWorldPos.y - trueTerrainH);
  float effectiveDepth = mix(opticalDepth, analyticalDepth, smoothstep(55.0, 150.0, dist));

  vec3 refractedScene = texture2D(uRefractionTex, refrUV).rgb;

  // 2. Physically-inspired Beer-Lambert spectral absorption + volume water scatter
  vec3 absorptionCoeff = mix(
    vec3(0.36, 0.115, 0.062), // Clear tropical/coastal seawater
    vec3(0.48, 0.24, 0.16),   // Storm-churned sediment & lower clarity
    uStormIntensity * 0.75
  );
  vec3 transmittance = exp(-effectiveDepth * absorptionCoeff);

  vec3 shallowScatter = mix(vec3(0.04, 0.44, 0.50), vec3(0.06, 0.22, 0.26), uStormIntensity * 0.8);
  vec3 deepScatter = mix(vec3(0.01, 0.08, 0.17), vec3(0.015, 0.04, 0.07), uStormIntensity * 0.85);
  vec3 waterBody = mix(shallowScatter, deepScatter, 1.0 - exp(-effectiveDepth * 0.14));

  // Modulate water body luminance by sun elevation & storm cloud cover
  float dayLight = (0.35 + 0.65 * clamp(uSunDir.y * 1.8, 0.0, 1.0)) * (1.0 - uStormIntensity * 0.55);
  waterBody *= dayLight + 0.16;

  vec3 underwaterColor = mix(waterBody, refractedScene, transmittance);

  // 3. Subsurface Scattering (SSS) through thin sunlit wave crests
  vec3 backLightDir = normalize(L + N * 0.38);
  float forwardScatter = pow(clamp(dot(V, -backLightDir), 0.0, 1.0), 3.2);
  float crestThinness = smoothstep(-0.1, 1.45, vWaveElev) * (0.4 + 0.6 * clamp(1.0 - abs(N.y), 0.0, 1.0));
  vec3 sssColor = mix(vec3(0.03, 0.52, 0.54), vec3(0.05, 0.28, 0.30), uStormIntensity * 0.75);
  underwaterColor += sssColor * (forwardScatter * 0.75 + 0.18) * crestThinness * (1.0 - uStormIntensity * 0.65);

  // 4. Real-Time Planar Reflections (distorted by wave normal) + Sky fallback
  vec2 reflUV = vec2(ndc.x, 1.0 - ndc.y) + N.xz * (0.055 / (1.0 + dist * 0.012));
  vec2 clampedReflUV = clamp(reflUV, 0.004, 0.996);
  vec3 planarRefl = texture2D(uReflectionTex, clampedReflUV).rgb;
  vec3 reflDir = reflect(-V, N);
  vec3 skyRefl = sampleSkyAnalytical(vec3(reflDir.x, max(0.01, reflDir.y), reflDir.z));

  // Smoothly blend planar reflection into analytical sky near screen borders
  float edgeX = smoothstep(0.0, 0.05, reflUV.x) * smoothstep(1.0, 0.95, reflUV.x);
  float edgeY = smoothstep(0.0, 0.06, reflUV.y) * smoothstep(1.0, 0.94, reflUV.y);
  float planarWeight = clamp(edgeX * edgeY, 0.0, 1.0);
  vec3 reflectionColor = mix(skyRefl, planarRefl, planarWeight * 0.88);

  // 5. Schlick Fresnel (F0 = 0.02 for air-water interface)
  float cosTheta = max(dot(N, V), 0.0);
  float fresnel = 0.02 + 0.98 * pow(1.0 - cosTheta, 5.0);
  fresnel = clamp(fresnel * 0.94 + 0.02, 0.02, 0.97);

  vec3 surfaceColor = mix(underwaterColor, reflectionColor, fresnel);

  // 6. Dual-lobe crisp sun specular glitter across capillary waves
  vec3 H = normalize(L + V);
  float ndoth = max(dot(N, H), 0.0);
  float sunVis = (1.0 - uStormIntensity * 0.80) * smoothstep(0.01, 0.12, uSunDir.y);
  float golden = pow(1.0 - clamp(uSunDir.y, 0.0, 1.0), 2.0);
  vec3 sunColor = mix(vec3(1.0, 0.97, 0.90), vec3(1.0, 0.62, 0.34), golden);
  float specTight = pow(ndoth, mix(420.0, 120.0, uStormIntensity)) * 2.8;
  float specBroad = pow(ndoth, mix(48.0, 18.0, uStormIntensity)) * 0.24;
  surfaceColor += sunColor * (specTight + specBroad) * sunVis;

  // 7. Multi-source lacy procedural Foam (Shoreline surf + Wave whitecaps + Wake + Objects)
  vec2 wNorm = normalize(uWindDir + vec2(0.0001));
  vec2 wPerp = vec2(-wNorm.y, wNorm.x);
  // Wind-elongated streaks + crisp cellular lacy foam detail
  vec2 streakUV = vec2(dot(vWorldPos.xz, wNorm) * 0.22, dot(vWorldPos.xz, wPerp) * 0.72) - vec2(uTime * 0.22, 0.0);
  vec2 foamUV1 = vWorldPos.xz * 0.52 - uWindDir * (uTime * 0.24);
  vec2 foamUV2 = vWorldPos.xz * 1.65 + uWindDir * (uTime * 0.18);
  float foamLace = fbmFoam(foamUV1) * 0.46 + fbmFoam(foamUV2) * 0.36 + fbmFoam(streakUV) * 0.18;
  float foamBubbles = smoothstep(0.32, 0.76, foamLace);

  // (a) Shoreline lapping surf rings & shallow rock collar
  float shoreZone = 1.0 - smoothstep(0.05, 4.2 + uWaveHeight * 0.75, analyticalDepth);
  float surfPhase = sin(analyticalDepth * 4.2 - uTime * (2.6 + uStormIntensity * 1.4) + foamLace * 3.8);
  float surfBands = smoothstep(0.08, 0.80, surfPhase) * shoreZone;
  float shoreContact = 1.0 - smoothstep(0.0, 0.85, analyticalDepth);
  float shorelineFoam = clamp(shoreContact * 1.25 + surfBands * 0.92, 0.0, 1.0);
  shorelineFoam = smoothstep(0.24, 0.68, shorelineFoam * (0.45 + 0.88 * foamLace));

  // (b) Open-ocean wave crest whitecaps & storm windrows (crisp frothy lace, never solid plastic)
  float whitecapThreshold = mix(0.64, 0.24, uStormIntensity);
  float windBoost = clamp(uWindSpeed / 18.0, 0.0, 1.3);
  float crestStrength = smoothstep(whitecapThreshold, whitecapThreshold + 0.48, vCrestFoam * (0.75 + 0.55 * windBoost) + uStormIntensity * 0.18);
  float crestFoam = crestStrength * smoothstep(0.38, 0.78, foamLace * 0.95 + crestStrength * 0.28);

  // (c) Boat wake & floating object contact foam broken up by frothy noise
  float wakeBreakup = clamp(wakeFoam * (0.35 + 0.95 * foamLace) + objectFoam * (0.18 + 0.92 * foamBubbles), 0.0, 1.0);
  float interactiveFoam = smoothstep(0.26, 0.74, wakeBreakup);

  float totalFoam = clamp(max(max(shorelineFoam, crestFoam), interactiveFoam), 0.0, 1.0);

  // Lit foam color (warm bright white in sun, cool blue-grey in storm)
  vec3 foamLit = mix(vec3(0.95, 0.98, 1.0), vec3(0.66, 0.74, 0.81), uStormIntensity * 0.68);
  foamLit *= 0.70 + 0.30 * max(dot(vWaveNormal, L), 0.0);
  foamLit += vec3(0.35, 0.42, 0.52) * uLightning;
  surfaceColor = mix(surfaceColor, foamLit, totalFoam * 0.90);

  // 8. Atmospheric horizon fog blending seamlessly into sky dome
  vec3 fogColor = sampleSkyAnalytical(normalize(vec3(-V.x, 0.02, -V.z)));
  float fogDensity = mix(0.0020, 0.0062, uStormIntensity);
  float fogFactor = 1.0 - exp(-dist * fogDensity);
  surfaceColor = mix(surfaceColor, fogColor, clamp(fogFactor, 0.0, 0.95));

  // Smooth feathering right at dry beach edge for seamless shoreline contact
  float shoreAlpha = smoothstep(-0.08, 0.14, analyticalDepth);

  gl_FragColor = vec4(surfaceColor, shoreAlpha);
}
`;

export function createOceanMaterial(): THREE.ShaderMaterial {
  const waveA: THREE.Vector4[] = [];
  const waveB: THREE.Vector4[] = [];
  for (let i = 0; i < WAVE_COUNT; i++) {
    waveA.push(new THREE.Vector4(1, 0, 0.1, 0.2));
    waveB.push(new THREE.Vector4(0.2, 1.0, 0, 0));
  }

  const floaters: THREE.Vector4[] = [];
  for (let i = 0; i < MAX_FLOATERS_SHADER; i++) {
    floaters.push(new THREE.Vector4(0, 0, 0, 0));
  }

  const wakePoints: THREE.Vector4[] = [];
  for (let i = 0; i < MAX_WAKE_POINTS_SHADER; i++) {
    wakePoints.push(new THREE.Vector4(0, 0, 1, 0));
  }

  return new THREE.ShaderMaterial({
    vertexShader: OCEAN_VERTEX_SHADER,
    fragmentShader: OCEAN_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uWaterDepth: { value: 18 },
      uWindSpeed: { value: 10 },
      uWindDir: { value: new THREE.Vector2(0.7, 0.7) },
      uStormIntensity: { value: 0.2 },
      uWaveHeight: { value: 1.0 },
      uSunDir: { value: new THREE.Vector3(0.4, 0.6, -0.6).normalize() },
      uLightning: { value: 0 },
      uCameraNear: { value: 0.25 },
      uCameraFar: { value: 900 },
      uReflectionTex: { value: null },
      uRefractionTex: { value: null },
      uRefractionDepthTex: { value: null },
      uWaveA: { value: waveA },
      uWaveB: { value: waveB },
      uFloaters: { value: floaters },
      uWakePoints: { value: wakePoints },
    },
  });
}
