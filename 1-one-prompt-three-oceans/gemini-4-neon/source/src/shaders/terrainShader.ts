import * as THREE from 'three';
import { TERRAIN_HEIGHT_GLSL } from '../sim/TerrainField';

export const TERRAIN_VERTEX_SHADER = /* glsl */ `
uniform float uWaterDepth;
uniform vec4 uClipPlane;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vElevation;

${TERRAIN_HEIGHT_GLSL}

void main() {
  vec4 baseWorld = modelMatrix * vec4(position, 1.0);
  vec2 xz = baseWorld.xz;

  float h = sampleTerrainHeight(xz, uWaterDepth);
  float eps = 0.55;
  float hL = sampleTerrainHeight(xz - vec2(eps, 0.0), uWaterDepth);
  float hR = sampleTerrainHeight(xz + vec2(eps, 0.0), uWaterDepth);
  float hD = sampleTerrainHeight(xz - vec2(0.0, eps), uWaterDepth);
  float hU = sampleTerrainHeight(xz + vec2(0.0, eps), uWaterDepth);

  vec3 worldPos = vec3(xz.x, h, xz.y);
  vec3 worldNormal = normalize(vec3(hL - hR, 2.0 * eps, hD - hU));

  vWorldPos = worldPos;
  vWorldNormal = worldNormal;
  vElevation = h;

  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`;

export const TERRAIN_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
uniform float uStormIntensity;
uniform float uWaveHeight;
uniform float uCameraUnderwater;
uniform vec4 uClipPlane;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vElevation;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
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
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * valueNoise(p);
    p = p * 2.07 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v;
}

// Sharp animated dual-layer underwater caustic network
float causticLayer(vec2 uv, float t) {
  vec2 p = uv * 0.42;
  float c1 = sin(p.x * 3.1 + t * 1.35 + sin(p.y * 2.7 - t * 1.1));
  float c2 = cos(p.y * 3.4 - t * 1.2 + cos(p.x * 2.9 + t * 0.95));
  float c3 = sin((p.x + p.y) * 2.4 + t * 1.65);
  float pattern = abs(c1 + c2 + c3 * 0.55) * 0.42;
  return pow(clamp(1.0 - pattern, 0.0, 1.0), 4.5);
}

vec3 computeCaustics(vec2 xz, float depth, float t) {
  vec2 refractedXZ = xz + uSunDir.xz * (depth * 0.32);
  float r = causticLayer(refractedXZ + vec2(0.08, 0.03), t);
  float g = causticLayer(refractedXZ, t * 1.02 + 0.4);
  float b = causticLayer(refractedXZ - vec2(0.08, 0.04), t * 0.98 + 0.8);
  float depthFade = exp(-depth * 0.085) * smoothstep(0.0, 0.45, depth);
  float sunFactor = max(uSunDir.y, 0.08) * (1.0 - uStormIntensity * 0.72);
  return vec3(r, g, b) * depthFade * sunFactor * (0.85 + 0.35 * uWaveHeight);
}

void main() {
  // Optional oblique planar clipping for reflection render pass
  if (dot(vec4(vWorldPos, 1.0), uClipPlane) < 0.0) {
    discard;
  }

  vec3 N = normalize(vWorldNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(cameraPosition - vWorldPos);

  float micro = fbm(vWorldPos.xz * 0.45);
  float detail = fbm(vWorldPos.xz * 2.2);
  float slope = 1.0 - clamp(N.y, 0.0, 1.0);

  // Subtle sand ripples on seabed & beach
  float ripples = sin(vWorldPos.x * 2.4 + vWorldPos.z * 1.6 + micro * 3.0) * 0.04;
  vec3 sandDry = mix(vec3(0.83, 0.74, 0.56), vec3(0.72, 0.62, 0.45), detail);
  vec3 sandDeep = mix(vec3(0.28, 0.33, 0.32), vec3(0.18, 0.24, 0.25), micro);
  vec3 rockColor = mix(vec3(0.24, 0.25, 0.27), vec3(0.40, 0.38, 0.36), micro * 0.7 + detail * 0.3);
  vec3 grassColor = mix(vec3(0.17, 0.38, 0.16), vec3(0.30, 0.46, 0.19), micro);

  // Biome blend by elevation & slope — warm sunlit beach apron, emerald hillside, volcanic cliff faces
  vec3 albedo = mix(sandDeep, sandDry, smoothstep(-10.0, -0.4, vElevation));
  float grassMask = smoothstep(1.3, 3.0, vElevation) * smoothstep(0.42, 0.14, slope);
  albedo = mix(albedo, grassColor, grassMask);

  float rockMask = smoothstep(0.28, 0.54, slope) + smoothstep(6.2, 10.5, vElevation) * 0.45;
  albedo = mix(albedo, rockColor, clamp(rockMask, 0.0, 1.0));

  // Wet shoreline sand zone darkened by lapping waves
  float wetBandTop = 0.65 + uWaveHeight * 0.55 + uStormIntensity * 0.45;
  float wetness = 1.0 - smoothstep(-0.3, wetBandTop, vElevation);
  albedo *= mix(1.0, 0.56, wetness * smoothstep(-2.5, -0.1, vElevation));

  // Perturb normal slightly for tactile grain
  vec3 perturbedN = normalize(N + vec3((detail - 0.5) * 0.12 + ripples, 0.0, (micro - 0.5) * 0.12));

  float ndotl = max(dot(perturbedN, L), 0.0);
  vec3 sunLight = mix(vec3(1.0, 0.94, 0.84), vec3(0.45, 0.52, 0.60), uStormIntensity * 0.8);
  vec3 hemiSky = mix(vec3(0.42, 0.64, 0.86), vec3(0.18, 0.23, 0.29), uStormIntensity * 0.85);
  vec3 hemiGround = vec3(0.16, 0.18, 0.16);
  vec3 ambient = mix(hemiGround, hemiSky, perturbedN.y * 0.5 + 0.5) * 0.52;

  vec3 color = albedo * (ambient + sunLight * ndotl * (1.0 - uStormIntensity * 0.55));

  // Specular glint on wet shoreline sand
  if (wetness > 0.05 && vElevation > -0.4) {
    vec3 H = normalize(L + V);
    float wetSpec = pow(max(dot(perturbedN, H), 0.0), 48.0) * 0.42 * wetness * (1.0 - uStormIntensity * 0.7);
    color += sunLight * wetSpec;
  }

  // Underwater caustics & color extinction on submerged seabed
  if (vElevation < 0.4) {
    float subDepth = max(0.0, -vElevation);
    vec3 caustics = computeCaustics(vWorldPos.xz, subDepth, uTime);
    color += albedo * caustics * 1.45;

    // Gentle spectral absorption on deep seabed
    vec3 absorb = exp(-subDepth * vec3(0.07, 0.025, 0.015));
    color *= mix(vec3(1.0), absorb, smoothstep(0.0, 1.5, subDepth));
  }

  float dist = length(cameraPosition - vWorldPos);
  if (uCameraUnderwater > 0.5) {
    // Rich underwater blue-teal visibility fog
    vec3 uwFog = mix(vec3(0.02, 0.20, 0.30), vec3(0.015, 0.09, 0.14), uStormIntensity);
    float fogAmt = 1.0 - exp(-dist * mix(0.026, 0.044, uStormIntensity));
    color = mix(color, uwFog, clamp(fogAmt, 0.0, 0.96));
  } else {
    // Above-water coastal atmospheric perspective
    vec3 airFog = mix(vec3(0.58, 0.78, 0.92), vec3(0.24, 0.31, 0.37), uStormIntensity * 0.85);
    float fogAmt = 1.0 - exp(-dist * mix(0.0020, 0.0062, uStormIntensity));
    color = mix(color, airFog, clamp(fogAmt, 0.0, 0.92));
  }

  gl_FragColor = vec4(color, 1.0);
}
`;

export function createTerrainMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: TERRAIN_VERTEX_SHADER,
    fragmentShader: TERRAIN_FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uWaterDepth: { value: 18 },
      uSunDir: { value: new THREE.Vector3(0.4, 0.6, -0.6).normalize() },
      uStormIntensity: { value: 0.2 },
      uWaveHeight: { value: 1.0 },
      uCameraUnderwater: { value: 0 },
      uClipPlane: { value: new THREE.Vector4(0, 1, 0, 1000) },
    },
  });
}
