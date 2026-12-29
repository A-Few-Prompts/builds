import * as THREE from 'three';

export type SurfaceType =
  | 'outpost_pad'
  | 'regolith'
  | 'crater_dust'
  | 'rock_ridge'
  | 'crater_floor';

export type CameraMode = 'chase' | 'cockpit' | 'orbit' | 'wheel' | 'tactical';

export type UpgradeKey = 'battery' | 'suspension' | 'tires' | 'scanner' | 'storage';

export interface UpgradeLevels {
  battery: number;     // 1..4
  suspension: number;  // 1..4
  tires: number;       // 1..4
  scanner: number;     // 1..4
  storage: number;     // 1..4
}

export interface SurfaceInfo {
  height: number;
  normal: THREE.Vector3;
  slope: number;         // radians
  traction: number;      // 0..1.2
  dustiness: number;     // 0..1.5
  surfaceType: SurfaceType;
  craterDepth: number;   // 0..1
  ao: number;            // 0.35..1.0
}

export interface SimSettings {
  gravity: number;           // default 1.62 m/s^2
  sunElevationDeg: number;   // default 19 deg (dramatic lunar relief)
  sunAzimuthDeg: number;     // default 42 deg
  dustDensity: number;       // 0..1.5, default 1.0
  motionBlur: number;        // 0..1, default 0.65
  bloomStrength: number;     // 0..1, default 0.36
  filmGrain: number;         // 0..1, default 0.25
  exposure: number;          // 0.6..1.8, default 1.08
  volumetricGlow: number;    // 0..1.5, default 1.0
  cameraMode: CameraMode;
  freeExploreMode: boolean;  // disables oxygen/battery failure for free roaming
  audioVolume: number;       // 0..1
  muted: boolean;
}

export interface MineralSite {
  id: string;
  name: string;
  mineralType: string;
  expeditionIndex: number; // 1..5
  isRare: boolean;
  position: THREE.Vector3;
  creditValue: number;
  collected: boolean;
  discovered: boolean;
  extractProgress: number; // 0..1
}

export interface AbandonedSite {
  id: string;
  name: string;
  kind: 'lander' | 'rover' | 'pod' | 'relay' | 'drill' | 'mule';
  description: string;
  position: THREE.Vector3;
  rotationY: number;
  radius: number;
  salvaged: boolean;
  discovered: boolean;
  rewardCredits: number;
  rewardBattery: number;    // percentage 0..100
  rewardOxygen: number;     // percentage 0..100
  rewardIntegrity: number;  // percentage 0..100
  bonusNote: string;
}

export interface ExpeditionDef {
  index: number;
  code: string;
  title: string;
  region: string;
  briefing: string;
  requiredSamples: number;
  requiresRare: boolean;
  completionBonus: number;
  targetCenter: THREE.Vector2;
}

export interface MissionToast {
  id: number;
  title: string;
  detail: string;
  tone: 'info' | 'success' | 'warn' | 'danger';
  expiresAt: number;
}

export type GameStatus = 'briefing' | 'playing' | 'won' | 'lost';

export interface RoverControls {
  throttle: number;  // -1..1
  steer: number;     // -1..1
  brake: boolean;
  boost: boolean;
  interact: boolean;
}

export interface GameTelemetry {
  status: GameStatus;
  failReason: string;
  speedMs: number;
  speedKmh: number;
  pitchDeg: number;
  rollDeg: number;
  headingDeg: number;
  slipRatio: number;
  groundedWheels: number;
  isOverturned: boolean;
  surfaceType: SurfaceType;
  inOutpostZone: boolean;
  inSunlight: boolean;
  headlightsOn: boolean;
  batteryPct: number;
  batteryKwh: number;
  batteryMaxKwh: number;
  batteryNetRate: number;   // kWh/s (+ charging, - draining)
  oxygenPct: number;
  oxygenSecRemaining: number;
  integrityPct: number;
  credits: number;
  cargoCount: number;
  cargoCapacity: number;
  carryingRare: boolean;
  rareBanked: boolean;
  currentExpedition: number; // 1..5
  expeditionsCompleted: number; // 0..5
  expeditionSamplesBanked: number;
  expeditionSamplesRequired: number;
  distanceDrivenM: number;
  totalSamplesBanked: number;
  salvageCount: number;
  totalSalvageSites: number;
  elapsedSec: number;
  nearestObjectiveDist: number;
  nearestObjectiveName: string;
  baseDistanceM: number;
  activePrompt: string | null;
  extractingProgress: number; // 0..1
  extractingName: string;
  radarPulseAge: number;      // seconds since last scan pulse
  scannerRangeM: number;
  roverPos: THREE.Vector3;
}
