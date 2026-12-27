// Shared GLSL functions for synchronized linear-HDR sky, volumetric cloud shadows,
// atmospheric aerial perspective haze, and ocean/swash interaction.

export const COMMON_GLSL = /* glsl */`
float b_hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 b_hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float b_vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = b_hash12(i);
  float b = b_hash12(i + vec2(1.0, 0.0));
  float c = b_hash12(i + vec2(0.0, 1.0));
  float d = b_hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

const mat2 B_ROT2 = mat2(0.80, -0.60, 0.60, 0.80);

float b_fbm4(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * b_vnoise(p);
    p = B_ROT2 * p * 2.03 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

float b_fbm3(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * b_vnoise(p);
    p = B_ROT2 * p * 2.04 + vec2(11.3, 27.9);
    a *= 0.5;
  }
  return v;
}

// Synchronized 2D cloud field: crisp distinct cumulus puffs at low coverage, heavy overcast deck at high coverage
float b_cloudField(vec2 xz, vec2 cloudOffset, float coverage) {
  vec2 uv = xz * 0.0022 + cloudOffset;
  float base = b_fbm4(uv);
  float detail = b_vnoise(uv * 3.4 - cloudOffset * 0.55) * 0.22;
  float c = base * 0.84 + detail;
  float thresh = mix(0.84, 0.28, clamp(coverage, 0.0, 1.0));
  return smoothstep(thresh - 0.11, thresh + 0.19, c);
}

// Returns direct sunlight multiplier [0.32 .. 1.0] for synchronized moving cloud shadows
float b_cloudShadowFactor(vec3 worldPos, vec3 sunDir, vec2 cloudOffset, float coverage) {
  float sunY = max(sunDir.y, 0.18);
  vec2 projected = worldPos.xz + (sunDir.xz / sunY) * 380.0;
  float density = b_cloudField(projected, cloudOffset, coverage);
  float shadowDepth = mix(0.38, 0.68, clamp(coverage, 0.0, 1.0));
  return 1.0 - density * shadowDepth;
}

// Linear-HDR Rayleigh + Mie tropical sky radiance (calibrated for ACES Filmic + sRGB)
vec3 b_evalSkyRadiance(
  vec3 dir,
  vec3 sunDir,
  float cloudCoverage,
  float stormIntensity,
  float lightningFlash
) {
  vec3 rd = normalize(vec3(dir.x, max(dir.y, -0.02), dir.z));
  float up = clamp(rd.y, 0.0, 1.0);
  float sunElev = sunDir.y;

  float dayFactor = smoothstep(-0.08, 0.22, sunElev);
  float golden = smoothstep(0.36, 0.04, max(sunElev, 0.0)) * smoothstep(-0.10, 0.02, sunElev);
  float nightFactor = 1.0 - smoothstep(-0.12, 0.05, sunElev);

  // Rich linear Caribbean blue zenith -> bright aqua-cerulean tropical horizon
  vec3 zenithDay = vec3(0.020, 0.135, 0.56);
  vec3 horizonDay = vec3(0.26, 0.58, 0.86);

  // Dramatic Golden Hour amber-coral horizon -> deep twilight indigo zenith
  vec3 zenithGolden = vec3(0.045, 0.075, 0.25);
  vec3 horizonGolden = vec3(1.18, 0.34, 0.07);

  vec3 zenithNight = vec3(0.004, 0.009, 0.028);
  vec3 horizonNight = vec3(0.014, 0.026, 0.055);

  vec3 zenith = mix(zenithNight, mix(zenithDay, zenithGolden, golden), dayFactor);
  vec3 horizon = mix(horizonNight, mix(horizonDay, horizonGolden, golden), dayFactor);

  // Overcast & dark brooding tropical thunderstorm sky palette
  float gloom = clamp(max(0.0, cloudCoverage - 0.35) * 0.65 + stormIntensity * 0.72, 0.0, 0.96);
  vec3 stormZenith = vec3(0.032, 0.044, 0.068) * mix(1.0, 0.22, nightFactor);
  vec3 stormHorizon = vec3(0.11, 0.14, 0.18) * mix(1.0, 0.22, nightFactor);
  zenith = mix(zenith, stormZenith, gloom * 0.90);
  horizon = mix(horizon, stormHorizon, gloom * 0.88);

  // Rayleigh sky dome gradient
  vec3 col = mix(horizon, zenith, pow(up, 0.48));

  // Subtle luminous atmospheric horizon glow
  float horizonBand = pow(1.0 - up, 6.0);
  vec3 bandTint = mix(vec3(0.42, 0.74, 0.94), vec3(1.45, 0.50, 0.14), golden);
  bandTint = mix(bandTint, stormHorizon * 1.12, gloom * 0.85);
  col = mix(col, bandTint, horizonBand * 0.45 * (1.0 - nightFactor * 0.75));

  // Mie forward scattering solar aureole + blazing sun disc
  float sunCos = max(dot(rd, normalize(sunDir)), 0.0);
  float clearMask = (1.0 - stormIntensity * 0.88) * (1.0 - max(0.0, cloudCoverage - 0.3) * 0.65) * dayFactor;
  vec3 sunColor = mix(vec3(1.25, 1.12, 0.92), vec3(1.85, 0.58, 0.14), golden);

  float mieWide = pow(sunCos, 5.0) * (0.22 + golden * 0.52);
  float mieTight = pow(sunCos, 48.0) * (0.65 + golden * 0.95);
  float sunDisc = smoothstep(0.9992, 0.99968, sunCos) * 9.5;
  col += sunColor * (mieWide + mieTight) * clearMask;
  col += sunColor * sunDisc * clearMask * (1.0 - cloudCoverage * 0.62);

  // Moonlight glow at night
  vec3 moonDir = normalize(vec3(-sunDir.x, max(-sunDir.y, 0.25), -sunDir.z));
  float moonCos = max(dot(rd, moonDir), 0.0);
  col += vec3(0.32, 0.46, 0.78) * pow(moonCos, 36.0) * 0.32 * nightFactor * (1.0 - gloom * 0.75);

  // Thunderstorm sheet lightning sky illumination
  col += vec3(0.55, 0.72, 1.05) * lightningFlash * (0.48 + 0.52 * (1.0 - up));

  return col;
}

// Fast reflection-friendly sky + cloud evaluation for water & wet-sand reflections
vec3 b_evalSkyWithClouds(
  vec3 dir,
  vec3 sunDir,
  vec2 cloudOffset,
  float cloudCoverage,
  float stormIntensity,
  float lightningFlash
) {
  vec3 rd = normalize(vec3(dir.x, max(dir.y, 0.015), dir.z));
  vec3 sky = b_evalSkyRadiance(rd, sunDir, cloudCoverage, stormIntensity, lightningFlash);

  if (cloudCoverage > 0.02 && rd.y > 0.015) {
    float t = 380.0 / max(rd.y, 0.045);
    vec2 cloudXZ = rd.xz * min(t, 4500.0);
    float c = b_cloudField(cloudXZ, cloudOffset, cloudCoverage);
    float fadeHorizon = smoothstep(0.015, 0.16, rd.y);
    c *= fadeHorizon;

    float dayFactor = smoothstep(-0.08, 0.22, sunDir.y);
    float golden = smoothstep(0.36, 0.04, max(sunDir.y, 0.0)) * dayFactor;
    float sunCos = max(dot(rd, normalize(sunDir)), 0.0);

    vec3 cloudBright = mix(vec3(1.12, 1.10, 1.06), vec3(1.35, 0.58, 0.24), golden) * mix(0.04, 1.0, dayFactor);
    vec3 cloudDark = mix(vec3(0.24, 0.32, 0.44), vec3(0.22, 0.13, 0.20), golden) * mix(0.03, 0.9, dayFactor);
    cloudBright = mix(cloudBright, vec3(0.16, 0.19, 0.24) * mix(0.1, 1.0, dayFactor), stormIntensity * 0.85);
    cloudDark = mix(cloudDark, vec3(0.045, 0.055, 0.085) * mix(0.1, 1.0, dayFactor), stormIntensity * 0.92);

    float shade = smoothstep(0.0, 0.82, c);
    vec3 cloudCol = mix(cloudBright, cloudDark, shade * (0.42 + stormIntensity * 0.45));
    cloudCol += mix(vec3(1.1, 0.98, 0.82), vec3(1.6, 0.55, 0.16), golden) * pow(sunCos, 8.0) * (1.0 - shade * 0.65) * 0.65 * dayFactor * (1.0 - stormIntensity * 0.78);
    cloudCol += vec3(0.65, 0.80, 1.1) * lightningFlash * (0.65 + 0.65 * c);

    sky = mix(sky, cloudCol, clamp(c * 0.90, 0.0, 0.94));
  }
  return sky;
}

// Unified atmospheric aerial perspective haze
vec3 b_applyAerialHaze(
  vec3 color,
  vec3 worldPos,
  vec3 camPos,
  vec3 sunDir,
  float fogDensity,
  float cloudCoverage,
  float stormIntensity,
  float lightningFlash
) {
  vec3 toFrag = worldPos - camPos;
  float dist = length(toFrag);
  vec3 viewDir = toFrag / max(dist, 0.0001);

  float heightFalloff = exp(-max(worldPos.y, 0.0) * 0.028);
  float fogAmt = 1.0 - exp(-dist * fogDensity * (0.70 + 0.45 * heightFalloff));
  fogAmt = clamp(fogAmt, 0.0, 0.92);

  vec3 hazeDir = normalize(vec3(viewDir.x, max(viewDir.y, 0.03), viewDir.z));
  vec3 hazeCol = b_evalSkyRadiance(hazeDir, sunDir, cloudCoverage, stormIntensity, lightningFlash);

  return mix(color, hazeCol, fogAmt);
}

// Animated dual-layer refracted underwater caustics pattern
float b_causticsPattern(vec2 p, float t) {
  vec2 uv1 = p * 0.68 + vec2(t * 0.14, -t * 0.11);
  vec2 uv2 = p * 0.84 - vec2(t * 0.11, t * 0.16);

  float n1 = b_vnoise(uv1 + vec2(b_vnoise(uv1 * 1.4 + t * 0.2), b_vnoise(uv1 * 1.4 - t * 0.15)));
  float n2 = b_vnoise(uv2 + vec2(b_vnoise(uv2 * 1.3 - t * 0.18), b_vnoise(uv2 * 1.5 + t * 0.12)));

  float ridge1 = 1.0 - abs(n1 * 2.0 - 1.0);
  float ridge2 = 1.0 - abs(n2 * 2.0 - 1.0);
  float c = pow(ridge1 * ridge2, 2.3) * 4.2;
  return clamp(c, 0.0, 2.5);
}
`;
