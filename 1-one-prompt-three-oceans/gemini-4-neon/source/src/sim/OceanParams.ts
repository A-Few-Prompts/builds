import * as THREE from 'three';

export interface OceanParams {
  windSpeed: number;        // m/s (0..30)
  windDirectionDeg: number; // degrees (0..360)
  waveHeight: number;       // amplitude multiplier (0.1..2.8)
  waterDepth: number;       // base open-ocean depth in meters (4..40)
  stormIntensity: number;   // 0..1
  sunElevationDeg: number;  // degrees (4..78)
  sunAzimuthDeg: number;    // degrees (0..360)
}

export type WeatherPresetKey = 'calm' | 'trades' | 'gale' | 'storm';

export const WEATHER_PRESETS: Record<WeatherPresetKey, OceanParams> = {
  calm: {
    windSpeed: 5.5,
    windDirectionDeg: 38,
    waveHeight: 0.65,
    waterDepth: 18,
    stormIntensity: 0.05,
    sunElevationDeg: 40,
    sunAzimuthDeg: 215,
  },
  trades: {
    windSpeed: 10.5,
    windDirectionDeg: 52,
    waveHeight: 1.05,
    waterDepth: 18,
    stormIntensity: 0.2,
    sunElevationDeg: 32,
    sunAzimuthDeg: 222,
  },
  gale: {
    windSpeed: 19.0,
    windDirectionDeg: 70,
    waveHeight: 1.65,
    waterDepth: 20,
    stormIntensity: 0.62,
    sunElevationDeg: 20,
    sunAzimuthDeg: 230,
  },
  storm: {
    windSpeed: 27.5,
    windDirectionDeg: 85,
    waveHeight: 2.35,
    waterDepth: 24,
    stormIntensity: 0.96,
    sunElevationDeg: 13,
    sunAzimuthDeg: 238,
  },
};

export function createDefaultOceanParams(): OceanParams {
  return { ...WEATHER_PRESETS.trades };
}

export function getSunDirection(params: OceanParams, out = new THREE.Vector3()): THREE.Vector3 {
  const elev = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(params.sunElevationDeg, 2, 88));
  const azim = THREE.MathUtils.degToRad(params.sunAzimuthDeg);
  const cosElev = Math.cos(elev);
  out.set(
    Math.sin(azim) * cosElev,
    Math.sin(elev),
    Math.cos(azim) * cosElev,
  );
  return out.normalize();
}

export function getWindVectorXZ(params: OceanParams, out = new THREE.Vector2()): THREE.Vector2 {
  const rad = THREE.MathUtils.degToRad(params.windDirectionDeg);
  out.set(Math.cos(rad), Math.sin(rad));
  return out;
}
