export type WeatherPresetId =
  | 'clear'
  | 'overcast'
  | 'gentle'
  | 'storm'
  | 'blizzard'
  | 'night';

export type CameraMode =
  | 'third-person'
  | 'first-person'
  | 'cinematic-orbit'
  | 'scenic-flyover';

export type MouseTool = 'navigate' | 'pile' | 'dig' | 'smooth' | 'gust';

export type QualityLevel = 'low' | 'medium' | 'high' | 'ultra';

export interface SimulationParams {
  timeOfDay: number; // 0..24 hours
  autoCycle: boolean;
  cycleSpeed: number; // multiplier (1 = 1 game hour per 25s)
  temperature: number; // -30..+12 C
  snowfallIntensity: number; // 0..1
  accumulationRate: number; // 0..2.5
  baseSnowDepth: number; // 0..1.4 m (used for initial/reset & target baseline info)
  windSpeed: number; // 0..32 m/s
  windDirection: number; // 0..360 deg (direction wind blows TOWARDS)
  gustIntensity: number; // 0..1
  cloudCoverage: number; // 0..1
  volumetricFog: number; // 0..1
  meltingRate: number; // 0..2.5
  simulationSpeed: number; // 0..3
  quality: QualityLevel;
  activePreset: WeatherPresetId | 'custom';
  cameraMode: CameraMode;
  mouseTool: MouseTool;
  brushRadius: number; // meters
  masterVolume: number; // 0..1
  audioMuted: boolean;
}

export interface WeatherPresetConfig {
  id: WeatherPresetId;
  label: string;
  shortDesc: string;
  timeOfDay?: number;
  temperature: number;
  snowfallIntensity: number;
  accumulationRate: number;
  windSpeed: number;
  gustIntensity: number;
  cloudCoverage: number;
  volumetricFog: number;
  meltingRate: number;
}

export interface WindGustEvent {
  x: number;
  y: number;
  z: number;
  dirX: number;
  dirZ: number;
  strength: number; // 0..2
  radius: number; // meters
  age: number;
  maxAge: number;
}

export const STAMP_MODE_FOOTPRINT = 0;
export const STAMP_MODE_PILE = 1;
export const STAMP_MODE_DIG = 2;
export const STAMP_MODE_SMOOTH = 3;
export const STAMP_MODE_GUST_SCOUR = 4;

export interface SnowStamp {
  x: number;
  z: number;
  yaw: number; // radians
  radiusX: number; // width or brush radius
  radiusZ: number; // length or brush radius
  strength: number; // intensity / depth delta
  mode: number;
  mirror: number; // -1 left foot, +1 right foot
}

export interface ColliderCylinder {
  x: number;
  z: number;
  radius: number;
}

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  roofHeight: number;
}

export interface ShelterZone {
  type: 'circle' | 'rect';
  x: number;
  z: number;
  rx: number;
  rz: number;
  yaw: number;
  strength: number; // 0..1 how much snow is blocked underneath
}

export interface PerfMetrics {
  fps: number;
  frameMs: number;
  drawCalls: number;
  triangles: number;
  localSnowDepth: number;
  activeParticles: number;
  effectiveWindSpeed: number;
}

export interface QualityConfig {
  dprMax: number;
  shadowMapSize: number;
  snowParticles: number;
  blowingParticles: number;
  planarReflection: boolean;
  reflectionSize: number;
  bloomEnabled: boolean;
  cloudSteps: number;
}

export const QUALITY_CONFIGS: Record<QualityLevel, QualityConfig> = {
  low: {
    dprMax: 1.0,
    shadowMapSize: 1024,
    snowParticles: 16000,
    blowingParticles: 4500,
    planarReflection: false,
    reflectionSize: 256,
    bloomEnabled: false,
    cloudSteps: 10,
  },
  medium: {
    dprMax: 1.25,
    shadowMapSize: 2048,
    snowParticles: 32000,
    blowingParticles: 9000,
    planarReflection: true,
    reflectionSize: 384,
    bloomEnabled: true,
    cloudSteps: 16,
  },
  high: {
    dprMax: 1.6,
    shadowMapSize: 2048,
    snowParticles: 50000,
    blowingParticles: 14000,
    planarReflection: true,
    reflectionSize: 512,
    bloomEnabled: true,
    cloudSteps: 22,
  },
  ultra: {
    dprMax: 2.0,
    shadowMapSize: 4096,
    snowParticles: 65000,
    blowingParticles: 18000,
    planarReflection: true,
    reflectionSize: 768,
    bloomEnabled: true,
    cloudSteps: 28,
  },
};
