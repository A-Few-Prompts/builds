import { describe, it, expect } from 'vitest';
import { WEATHER_PRESETS, OceanParams } from '../src/sim/OceanParams';
import {
  WAVE_COUNT,
  computeWaveComponents,
  computeShorelineAttenuation,
  sampleOceanSurface,
  packWaveUniforms,
} from '../src/sim/WaveModel';
import { sampleTerrainHeight, sampleTerrainNormal, sampleWaterDepthAt } from '../src/sim/TerrainField';
import * as THREE from 'three';

describe('WaveModel & TerrainField', () => {
  it('generates 8 finite-depth Gerstner wave components with valid dispersion', () => {
    const shallowParams: OceanParams = { ...WEATHER_PRESETS.trades, waterDepth: 4 };
    const deepParams: OceanParams = { ...WEATHER_PRESETS.trades, waterDepth: 35 };

    const shallowWaves = computeWaveComponents(shallowParams);
    const deepWaves = computeWaveComponents(deepParams);

    expect(shallowWaves).toHaveLength(WAVE_COUNT);
    expect(deepWaves).toHaveLength(WAVE_COUNT);

    // Longest swell (index 0) should propagate faster (higher omega) in deep water than in 4m shallow water
    expect(deepWaves[0].omega).toBeGreaterThan(shallowWaves[0].omega);

    for (const w of deepWaves) {
      expect(Number.isFinite(w.amplitude)).toBe(true);
      expect(Number.isFinite(w.omega)).toBe(true);
      expect(w.amplitude).toBeGreaterThan(0);
      expect(Math.hypot(w.dirX, w.dirZ)).toBeCloseTo(1, 5);
    }
  });

  it('scales wave energy with waveHeight, windSpeed, and stormIntensity while preventing loop self-intersection', () => {
    const calmWaves = computeWaveComponents(WEATHER_PRESETS.calm);
    const stormWaves = computeWaveComponents(WEATHER_PRESETS.storm);

    const calmAmpSum = calmWaves.reduce((s, w) => s + w.amplitude, 0);
    const stormAmpSum = stormWaves.reduce((s, w) => s + w.amplitude, 0);
    expect(stormAmpSum).toBeGreaterThan(calmAmpSum * 2.0);

    // Anti-loop steepness guard: sum(k * A * Q) <= 0.90 even at extreme slider maximums
    const extreme: OceanParams = {
      windSpeed: 30,
      windDirectionDeg: 180,
      waveHeight: 2.8,
      waterDepth: 40,
      stormIntensity: 1.0,
      sunElevationDeg: 10,
      sunAzimuthDeg: 200,
    };
    const extWaves = computeWaveComponents(extreme);
    const sumKAQ = extWaves.reduce((s, w) => s + w.wavenumber * w.amplitude * w.steepness, 0);
    expect(sumKAQ).toBeLessThanOrEqual(0.90);
  });

  it('attenuates waves smoothly to zero at dry shoreline and shoals in shallow water', () => {
    expect(computeShorelineAttenuation(2.0)).toBe(0);   // dry island beach
    expect(computeShorelineAttenuation(0.0)).toBe(0);   // exact waterline
    const veryShallow = computeShorelineAttenuation(-0.5);
    const midShoal = computeShorelineAttenuation(-3.5);
    const deepWater = computeShorelineAttenuation(-20.0);

    expect(veryShallow).toBeGreaterThan(0);
    expect(veryShallow).toBeLessThan(midShoal);
    expect(deepWater).toBeCloseTo(1.0, 2);
  });

  it('evaluates surface elevation, unit normal, and orbital velocity cleanly across time and space', () => {
    const params = WEATHER_PRESETS.gale;
    const waves = computeWaveComponents(params);

    let minY = Infinity;
    let maxY = -Infinity;
    for (let t = 0; t < 8; t += 0.4) {
      const sample = sampleOceanSurface(10, 14, t, waves, params.waterDepth);
      expect(Number.isFinite(sample.height)).toBe(true);
      expect(sample.normal.length()).toBeCloseTo(1, 4);
      expect(sample.normal.y).toBeGreaterThan(0.2);
      expect(Number.isFinite(sample.velocity.x)).toBe(true);
      expect(Number.isFinite(sample.velocity.y)).toBe(true);
      expect(Number.isFinite(sample.velocity.z)).toBe(true);
      minY = Math.min(minY, sample.height);
      maxY = Math.max(maxY, sample.height);
    }
    expect(maxY - minY).toBeGreaterThan(0.8);
  });

  it('packs GPU uniform arrays accurately', () => {
    const waves = computeWaveComponents(WEATHER_PRESETS.trades);
    const waveA: THREE.Vector4[] = [];
    const waveB: THREE.Vector4[] = [];
    packWaveUniforms(waves, waveA, waveB);
    expect(waveA).toHaveLength(WAVE_COUNT);
    expect(waveB).toHaveLength(WAVE_COUNT);
    expect(waveA[0].z).toBeCloseTo(waves[0].amplitude, 6);
    expect(waveB[0].y).toBeCloseTo(waves[0].omega, 6);
  });

  it('provides consistent island, cove, sea stack, and variable waterDepth terrain heights', () => {
    // Island peak & lighthouse headland are above sea level
    expect(sampleTerrainHeight(-48, -50, 18)).toBeGreaterThan(5);
    expect(sampleTerrainHeight(-34, -64, 18)).toBeGreaterThan(4);
    // Open water spawn is submerged
    expect(sampleWaterDepthAt(6, 16, 18)).toBeGreaterThan(10);
    // Changing waterDepth lowers open-ocean seafloor proportionally
    const dShallow = sampleWaterDepthAt(80, 80, 6);
    const dDeep = sampleWaterDepthAt(80, 80, 32);
    expect(dDeep - dShallow).toBeCloseTo(26, 1);

    const n = sampleTerrainNormal(-34, -68, 18);
    expect(n.length()).toBeCloseTo(1, 5);
    expect(n.y).toBeGreaterThan(0);
  });
});
