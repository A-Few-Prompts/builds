import * as THREE from 'three';
import { OceanParams } from './OceanParams';
import { sampleTerrainHeight } from './TerrainField';

export const WAVE_COUNT = 8;
const GRAVITY = 9.81;

export interface GerstnerWaveComponent {
  dirX: number;
  dirZ: number;
  amplitude: number;
  steepness: number; // Q in [0, 1)
  wavenumber: number; // k = 2*pi / lambda
  omega: number; // angular frequency rad/s
  phaseOffset: number;
}

export interface WaveSurfaceSample {
  /** Displaced surface elevation Y (meters) */
  height: number;
  /** Surface unit normal */
  normal: THREE.Vector3;
  /** Horizontal & vertical orbital fluid velocity (m/s) */
  velocity: THREE.Vector3;
  /** Crest folding / whitecap factor (0..1+) */
  crestFoam: number;
  /** Local water depth relative to mean sea level */
  waterDepth: number;
}

interface BaseWaveSpec {
  wavelength: number;
  baseAmp: number;
  angleOffsetDeg: number;
  baseSteepness: number;
  stormBoost: number;
  phase: number;
}

/**
 * 8-octave directional Gerstner wave spectrum spanning long swells to steep wind chop.
 */
const BASE_SPECTRUM: readonly BaseWaveSpec[] = [
  { wavelength: 66.0, baseAmp: 0.46, angleOffsetDeg: -10, baseSteepness: 0.28, stormBoost: 0.85, phase: 0.3 },
  { wavelength: 43.0, baseAmp: 0.34, angleOffsetDeg: 14, baseSteepness: 0.30, stormBoost: 0.90, phase: 1.7 },
  { wavelength: 28.5, baseAmp: 0.24, angleOffsetDeg: -24, baseSteepness: 0.32, stormBoost: 1.05, phase: 2.9 },
  { wavelength: 19.2, baseAmp: 0.16, angleOffsetDeg: 31, baseSteepness: 0.34, stormBoost: 1.15, phase: 4.1 },
  { wavelength: 13.4, baseAmp: 0.11, angleOffsetDeg: -42, baseSteepness: 0.36, stormBoost: 1.30, phase: 0.9 },
  { wavelength: 8.9, baseAmp: 0.072, angleOffsetDeg: 54, baseSteepness: 0.35, stormBoost: 1.45, phase: 5.2 },
  { wavelength: 5.8, baseAmp: 0.044, angleOffsetDeg: -68, baseSteepness: 0.32, stormBoost: 1.55, phase: 2.1 },
  { wavelength: 3.7, baseAmp: 0.026, angleOffsetDeg: 78, baseSteepness: 0.28, stormBoost: 1.65, phase: 3.6 },
];

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Builds the active Gerstner wave components from user ocean parameters.
 * Uses the finite-depth gravity wave dispersion relation: omega = sqrt(g * k * tanh(k * h)).
 */
export function computeWaveComponents(params: OceanParams): GerstnerWaveComponent[] {
  const windNorm = THREE.MathUtils.clamp(params.windSpeed / 12.0, 0.12, 2.6);
  const windFactor = 0.38 + 0.62 * Math.pow(windNorm, 0.78);
  const storm = THREE.MathUtils.clamp(params.stormIntensity, 0, 1);
  const ampScale = Math.max(0.05, params.waveHeight) * windFactor;
  const effDepth = Math.max(1.2, params.waterDepth);
  const spreadScale = 0.75 + 0.55 * storm;

  const waves: GerstnerWaveComponent[] = [];
  let sumKA = 0;

  for (let i = 0; i < WAVE_COUNT; i++) {
    const spec = BASE_SPECTRUM[i];
    const k = (2.0 * Math.PI) / spec.wavelength;
    const omega = Math.sqrt(GRAVITY * k * Math.tanh(k * effDepth));
    const angleDeg = params.windDirectionDeg + spec.angleOffsetDeg * spreadScale;
    const rad = THREE.MathUtils.degToRad(angleDeg);

    const stormAmpMul = 1.0 + storm * spec.stormBoost * 0.55;
    const amplitude = spec.baseAmp * ampScale * stormAmpMul;

    // Limit steepness Q so waves stay sharp & realistic without self-intersecting loops
    const rawSteep = spec.baseSteepness * (0.72 + 0.58 * storm);
    const maxSafeQ = amplitude > 1e-4 ? 0.82 / (k * amplitude * WAVE_COUNT * 0.55) : 0;
    const steepness = Math.min(rawSteep, maxSafeQ, 0.72);

    sumKA += k * amplitude * steepness;
    waves.push({
      dirX: Math.cos(rad),
      dirZ: Math.sin(rad),
      amplitude,
      steepness,
      wavenumber: k,
      omega,
      phaseOffset: spec.phase,
    });
  }

  // Global anti-loop guard if waveHeight + storm are maxed out simultaneously
  if (sumKA > 0.88) {
    const scale = 0.88 / sumKA;
    for (const w of waves) {
      w.steepness *= scale;
    }
  }

  return waves;
}

/**
 * Shoreline shoaling and shallow-water wave damping factor.
 * Matches GPU vertex shader exactly.
 */
export function computeShorelineAttenuation(terrainHeight: number): number {
  const localDepth = Math.max(0, -terrainHeight);
  // Slight shoaling rise in 2m..7m depth, smooth attenuation to 0 at dry shore
  const damping = smoothstep(0.0, 4.8, localDepth);
  const shoalBoost = 1.0 + 0.16 * smoothstep(0.8, 3.5, localDepth) * (1.0 - smoothstep(4.5, 11.0, localDepth));
  return damping * shoalBoost;
}

/**
 * Packs the 8 wave components into GPU uniform arrays (vec4 uWaveA[8], vec4 uWaveB[8]).
 * uWaveA[i] = (dirX, dirZ, amplitude, steepness)
 * uWaveB[i] = (wavenumber, omega, phaseOffset, 0)
 */
export function packWaveUniforms(
  waves: readonly GerstnerWaveComponent[],
  waveA: THREE.Vector4[],
  waveB: THREE.Vector4[],
): void {
  for (let i = 0; i < WAVE_COUNT; i++) {
    const w = waves[i];
    if (!waveA[i]) waveA[i] = new THREE.Vector4();
    if (!waveB[i]) waveB[i] = new THREE.Vector4();
    waveA[i].set(w.dirX, w.dirZ, w.amplitude, w.steepness);
    waveB[i].set(w.wavenumber, w.omega, w.phaseOffset, 0);
  }
}

/**
 * Evaluates raw Gerstner displacement at undisplaced grid coordinate (x0, z0).
 */
export function evaluateGerstnerAtUndisplaced(
  x0: number,
  z0: number,
  time: number,
  waves: readonly GerstnerWaveComponent[],
  waterDepth: number,
): {
  dx: number;
  dy: number;
  dz: number;
  normal: THREE.Vector3;
  velocity: THREE.Vector3;
  crestFoam: number;
  localWaterDepth: number;
} {
  const terrainH = sampleTerrainHeight(x0, z0, waterDepth);
  const atten = computeShorelineAttenuation(terrainH);

  let dx = 0;
  let dy = 0;
  let dz = 0;

  let vx = 0;
  let vy = 0;
  let vz = 0;

  // Tangent / Bitangent partials for analytical surface normal
  let tx = 1;
  let ty = 0;
  let tz = 0;

  let bx = 0;
  let by = 0;
  let bz = 1;

  let jacobianFold = 0;

  for (let i = 0; i < waves.length; i++) {
    const w = waves[i];
    const amp = w.amplitude * atten;
    if (amp < 1e-5) continue;

    const k = w.wavenumber;
    const phase = k * (w.dirX * x0 + w.dirZ * z0) - w.omega * time + w.phaseOffset;
    const c = Math.cos(phase);
    const s = Math.sin(phase);

    const qa = w.steepness * amp;
    dx -= w.dirX * qa * s;
    dy += amp * c;
    dz -= w.dirZ * qa * s;

    // Orbital fluid velocity dP/dt
    const wa = w.omega * amp;
    vx += w.dirX * w.steepness * wa * c;
    vy += wa * s;
    vz += w.dirZ * w.steepness * wa * c;

    const ka = k * amp;
    const qka = w.steepness * ka;

    tx -= w.dirX * w.dirX * qka * c;
    ty -= w.dirX * ka * s;
    tz -= w.dirX * w.dirZ * qka * c;

    bx -= w.dirX * w.dirZ * qka * c;
    by -= w.dirZ * ka * s;
    bz -= w.dirZ * w.dirZ * qka * c;

    // Positive at sharp wave crests where Jacobian contracts
    jacobianFold += qka * c;
  }

  // Normal = normalize(cross(B, T)) so Y points upward
  const nx = by * tz - bz * ty;
  const ny = bz * tx - bx * tz;
  const nz = bx * ty - by * tx;
  const normal = new THREE.Vector3(nx, ny, nz);
  if (normal.lengthSq() > 1e-8) {
    normal.normalize();
  } else {
    normal.set(0, 1, 0);
  }

  const crestFoam = THREE.MathUtils.clamp((jacobianFold - 0.24) * 1.65, 0, 1.5);

  return {
    dx,
    dy,
    dz,
    normal,
    velocity: new THREE.Vector3(vx, vy, vz),
    crestFoam,
    localWaterDepth: Math.max(0, -terrainH),
  };
}

/**
 * Samples the displaced ocean surface at an exact world-space horizontal position (worldX, worldZ).
 * Uses 2-iteration fixed-point inversion to solve x0 + dx(x0, z0) = worldX accurately,
 * ensuring floating objects align tightly with GPU Gerstner wave crests and troughs.
 */
export function sampleOceanSurface(
  worldX: number,
  worldZ: number,
  time: number,
  waves: readonly GerstnerWaveComponent[],
  waterDepth: number,
  out?: WaveSurfaceSample,
): WaveSurfaceSample {
  let x0 = worldX;
  let z0 = worldZ;

  // 2 fixed-point iterations converge within < 2cm even on steep storm swells
  for (let iter = 0; iter < 2; iter++) {
    const evalStep = evaluateGerstnerAtUndisplaced(x0, z0, time, waves, waterDepth);
    x0 = worldX - evalStep.dx;
    z0 = worldZ - evalStep.dz;
  }

  const finalEval = evaluateGerstnerAtUndisplaced(x0, z0, time, waves, waterDepth);

  if (out) {
    out.height = finalEval.dy;
    out.normal.copy(finalEval.normal);
    out.velocity.copy(finalEval.velocity);
    out.crestFoam = finalEval.crestFoam;
    out.waterDepth = finalEval.localWaterDepth;
    return out;
  }

  return {
    height: finalEval.dy,
    normal: finalEval.normal,
    velocity: finalEval.velocity,
    crestFoam: finalEval.crestFoam,
    waterDepth: finalEval.localWaterDepth,
  };
}
