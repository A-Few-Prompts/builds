import * as THREE from 'three';

export const SKY_VERTEX_SHADER = /* glsl */ `
varying vec3 vWorldDir;

void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldDir = normalize(position);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const SKY_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uSunDir;
uniform float uTime;
uniform float uStormIntensity;
uniform float uWindSpeed;
uniform vec2 uWindDir;
uniform float uLightning;
uniform float uUnderwaterFactor;

varying vec3 vWorldDir;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbmClouds(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise2D(p);
    p = rot * p * 2.05 + vec2(11.3, 7.1);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec3 dir = normalize(vWorldDir);
  float up = clamp(dir.y, -0.25, 1.0);
  float horizonMask = pow(1.0 - max(up, 0.0), 3.6);

  float sunElev = clamp(uSunDir.y, 0.0, 1.0);
  float golden = pow(1.0 - sunElev, 2.2);

  // Clear-sky Rayleigh gradient
  vec3 clearZenith = mix(vec3(0.08, 0.30, 0.66), vec3(0.14, 0.24, 0.44), golden);
  vec3 clearHorizon = mix(vec3(0.58, 0.80, 0.94), vec3(0.95, 0.62, 0.40), golden * 0.85);

  // Overcast storm palette
  vec3 stormZenith = vec3(0.08, 0.12, 0.17);
  vec3 stormHorizon = vec3(0.24, 0.31, 0.37);

  vec3 zenithColor = mix(clearZenith, stormZenith, uStormIntensity * 0.88);
  vec3 horizonColor = mix(clearHorizon, stormHorizon, uStormIntensity * 0.85);

  vec3 skyColor = mix(zenithColor, horizonColor, horizonMask);

  // Sun disk & Mie atmospheric glow
  float sunCos = max(dot(dir, normalize(uSunDir)), 0.0);
  vec3 sunTint = mix(vec3(1.0, 0.96, 0.86), vec3(1.0, 0.58, 0.30), golden);
  float sunVisibility = 1.0 - uStormIntensity * 0.82;
  float mieGlow = pow(sunCos, 10.0) * 0.38 + pow(sunCos, 96.0) * 0.65;
  float sunDisk = smoothstep(0.9985, 0.9996, sunCos) * 2.6;
  skyColor += sunTint * (mieGlow + sunDisk) * sunVisibility;

  // Procedural scrolling cloud deck
  if (dir.y > 0.015) {
    vec2 cloudUV = dir.xz / (dir.y + 0.14) * 1.45;
    vec2 drift = uWindDir * (0.012 + uWindSpeed * 0.0022) * uTime;
    float c1 = fbmClouds(cloudUV + drift);
    float c2 = fbmClouds(cloudUV * 2.1 - drift * 0.65 + vec2(4.2, -2.7));
    float cloudDensity = c1 * 0.68 + c2 * 0.32;

    float coverage = mix(0.56, 0.24, uStormIntensity);
    float cloudMask = smoothstep(coverage, coverage + 0.28, cloudDensity);
    // Fade clouds neatly near horizon
    cloudMask *= smoothstep(0.015, 0.18, dir.y);

    // Sunlit cloud tops vs stormy dark undersides
    float lightEdge = pow(sunCos, 3.0) * 0.45 + smoothstep(0.45, 0.85, c1) * 0.35;
    vec3 brightCloud = mix(vec3(0.95, 0.97, 1.0), vec3(1.0, 0.78, 0.62), golden * 0.65);
    vec3 darkCloud = mix(vec3(0.48, 0.58, 0.68), vec3(0.12, 0.16, 0.21), uStormIntensity);
    vec3 cloudColor = mix(darkCloud, brightCloud, clamp(lightEdge * (1.0 - uStormIntensity * 0.65), 0.0, 1.0));

    // Lightning illumination inside storm clouds
    cloudColor += vec3(0.75, 0.86, 1.0) * uLightning * (0.45 + 0.55 * c2);

    skyColor = mix(skyColor, cloudColor, cloudMask * mix(0.72, 0.95, uStormIntensity));
  }

  // Subtle below-horizon water-color bounce for reflection continuity
  if (dir.y < 0.0) {
    vec3 abyss = mix(vec3(0.03, 0.14, 0.22), vec3(0.03, 0.06, 0.09), uStormIntensity);
    skyColor = mix(horizonColor, abyss, smoothstep(0.0, -0.28, dir.y));
  }

  // Deep underwater ambient dome when camera is submerged
  vec3 underwaterAbyss = mix(vec3(0.02, 0.16, 0.26), vec3(0.01, 0.07, 0.12), uStormIntensity);
  skyColor = mix(skyColor, underwaterAbyss, uUnderwaterFactor * smoothstep(0.12, -0.15, dir.y));

  gl_FragColor = vec4(skyColor, 1.0);
}
`;

export function createSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0.4, 0.6, -0.6).normalize() },
      uTime: { value: 0 },
      uStormIntensity: { value: 0.2 },
      uWindSpeed: { value: 10 },
      uWindDir: { value: new THREE.Vector2(0.7, 0.7) },
      uLightning: { value: 0 },
      uUnderwaterFactor: { value: 0 },
    },
  });
}
