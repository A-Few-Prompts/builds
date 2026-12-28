import { SimulationParams, WeatherPresetConfig, WeatherPresetId, WindGustEvent } from '../types';
import { clamp, lerp } from '../utils/noise';

export const WEATHER_PRESETS: Record<WeatherPresetId, WeatherPresetConfig> = {
  clear: {
    id: 'clear',
    label: 'Clear Winter Sunshine',
    shortDesc: 'Crisp blue alpine sky, sparkling ice crystals, gentle breeze',
    timeOfDay: 11.2,
    temperature: -4.5,
    snowfallIntensity: 0.0,
    accumulationRate: 0.8,
    windSpeed: 3.2,
    gustIntensity: 0.12,
    cloudCoverage: 0.14,
    volumetricFog: 0.14,
    meltingRate: 0.9,
  },
  overcast: {
    id: 'overcast',
    label: 'Overcast Chill',
    shortDesc: 'Dense winter stratus deck, muted light, cold stillness',
    timeOfDay: 14.0,
    temperature: -5.5,
    snowfallIntensity: 0.08,
    accumulationRate: 0.85,
    windSpeed: 5.5,
    gustIntensity: 0.22,
    cloudCoverage: 0.82,
    volumetricFog: 0.36,
    meltingRate: 0.8,
  },
  gentle: {
    id: 'gentle',
    label: 'Gentle Snowfall',
    shortDesc: 'Peaceful drifting flakes, steady accumulation, soft mist',
    timeOfDay: 10.2,
    temperature: -6.0,
    snowfallIntensity: 0.38,
    accumulationRate: 1.0,
    windSpeed: 6.2,
    gustIntensity: 0.28,
    cloudCoverage: 0.56,
    volumetricFog: 0.32,
    meltingRate: 1.0,
  },
  storm: {
    id: 'storm',
    label: 'Heavy Snowstorm',
    shortDesc: 'Dense driving snow, brisk gusts, growing drifts & swaying pines',
    timeOfDay: 15.6,
    temperature: -11.5,
    snowfallIntensity: 0.76,
    accumulationRate: 1.45,
    windSpeed: 16.5,
    gustIntensity: 0.64,
    cloudCoverage: 0.92,
    volumetricFog: 0.62,
    meltingRate: 1.0,
  },
  blizzard: {
    id: 'blizzard',
    label: 'Extreme Blizzard',
    shortDesc: 'Near-whiteout howling gale, fierce gusts, blinding ground spindrift',
    timeOfDay: 16.4,
    temperature: -22.0,
    snowfallIntensity: 1.0,
    accumulationRate: 2.0,
    windSpeed: 28.5,
    gustIntensity: 0.96,
    cloudCoverage: 1.0,
    volumetricFog: 0.92,
    meltingRate: 1.0,
  },
  night: {
    id: 'night',
    label: 'Freezing Starlit Night',
    shortDesc: 'Clear arctic midnight, silver moonlight, aurora & glowing cabins',
    timeOfDay: 22.8,
    temperature: -18.5,
    snowfallIntensity: 0.05,
    accumulationRate: 0.9,
    windSpeed: 4.0,
    gustIntensity: 0.18,
    cloudCoverage: 0.12,
    volumetricFog: 0.22,
    meltingRate: 1.0,
  },
};

export class WeatherSystem {
  private targetPreset: WeatherPresetConfig | null = null;
  private transitionProgress = 1;
  private naturalGustTimer = 3.5;

  public readonly activeGusts: WindGustEvent[] = [];
  public windDirX = 0.85;
  public windDirZ = 0.52;
  public effectiveWindSpeed = 6.2;
  public gustSurge = 0; // 0..1 global rhythmic storm gust surge

  public applyPreset(presetId: WeatherPresetId, params: SimulationParams, immediate = false): void {
    const cfg = WEATHER_PRESETS[presetId];
    params.activePreset = presetId;
    if (immediate) {
      if (cfg.timeOfDay !== undefined) params.timeOfDay = cfg.timeOfDay;
      params.temperature = cfg.temperature;
      params.snowfallIntensity = cfg.snowfallIntensity;
      params.accumulationRate = cfg.accumulationRate;
      params.windSpeed = cfg.windSpeed;
      params.gustIntensity = cfg.gustIntensity;
      params.cloudCoverage = cfg.cloudCoverage;
      params.volumetricFog = cfg.volumetricFog;
      params.meltingRate = cfg.meltingRate;
      this.targetPreset = null;
      this.transitionProgress = 1;
    } else {
      this.targetPreset = cfg;
      this.transitionProgress = 0;
    }
  }

  public cancelTransition(params: SimulationParams): void {
    this.targetPreset = null;
    this.transitionProgress = 1;
    params.activePreset = 'custom';
  }

  public spawnLocalizedGust(
    x: number,
    y: number,
    z: number,
    dirX: number,
    dirZ: number,
    strength = 1.4,
    radius = 15.0
  ): WindGustEvent {
    const len = Math.hypot(dirX, dirZ) || 1;
    const ev: WindGustEvent = {
      x,
      y,
      z,
      dirX: dirX / len,
      dirZ: dirZ / len,
      strength: clamp(strength, 0.4, 2.2),
      radius: clamp(radius, 6, 26),
      age: 0,
      maxAge: 2.6 + Math.min(1.4, strength * 0.6),
    };
    this.activeGusts.push(ev);
    if (this.activeGusts.length > 6) this.activeGusts.shift();
    return ev;
  }

  public update(dt: number, time: number, params: SimulationParams, playerPos: { x: number; y: number; z: number }): void {
    // Smooth continuous weather transition when switching presets
    if (this.targetPreset && this.transitionProgress < 1) {
      const rate = 1.0 - Math.exp(-dt * 1.45);
      const t = this.targetPreset;

      params.temperature = lerp(params.temperature, t.temperature, rate);
      params.snowfallIntensity = lerp(params.snowfallIntensity, t.snowfallIntensity, rate);
      params.accumulationRate = lerp(params.accumulationRate, t.accumulationRate, rate);
      params.windSpeed = lerp(params.windSpeed, t.windSpeed, rate);
      params.gustIntensity = lerp(params.gustIntensity, t.gustIntensity, rate);
      params.cloudCoverage = lerp(params.cloudCoverage, t.cloudCoverage, rate);
      params.volumetricFog = lerp(params.volumetricFog, t.volumetricFog, rate);
      params.meltingRate = lerp(params.meltingRate, t.meltingRate, rate);

      if (t.timeOfDay !== undefined) {
        // Shortest circular path around the 24h clock
        let diff = t.timeOfDay - params.timeOfDay;
        if (diff > 12) diff -= 24;
        if (diff < -12) diff += 24;
        params.timeOfDay = (params.timeOfDay + diff * rate + 24) % 24;
      }

      this.transitionProgress = Math.min(1, this.transitionProgress + dt * 0.25);
      if (this.transitionProgress >= 0.999) {
        this.targetPreset = null;
      }
    }

    // Continuous day/night cycle advance
    if (params.autoCycle && params.cycleSpeed > 0) {
      // At cycleSpeed = 1.0, full 24h cycle takes ~10 minutes (0.04 hr/s), crisp & visibly alive
      params.timeOfDay = (params.timeOfDay + dt * 0.065 * params.cycleSpeed * params.simulationSpeed) % 24;
    }

    // Wind vector with subtle realistic direction meander
    const dirRad = (params.windDirection * Math.PI) / 180 + Math.sin(time * 0.17) * 0.08 * (0.3 + params.gustIntensity);
    this.windDirX = Math.cos(dirRad);
    this.windDirZ = Math.sin(dirRad);

    // Multi-frequency atmospheric gust surge
    const waveA = Math.max(0, Math.sin(time * 0.43) * Math.sin(time * 0.19 + 1.1));
    const waveB = Math.max(0, Math.sin(time * 1.13 + 2.4));
    this.gustSurge = clamp((waveA * 0.65 + waveB * 0.35) * params.gustIntensity, 0, 1.2);
    this.effectiveWindSpeed = params.windSpeed * (1.0 + this.gustSurge * 0.58);

    // Occasional natural localized storm gusts sweeping across the valley
    this.naturalGustTimer -= dt * (0.4 + params.gustIntensity * 1.6);
    if (this.naturalGustTimer <= 0 && params.gustIntensity > 0.32 && params.windSpeed > 8.0) {
      this.naturalGustTimer = 4.5 + Math.random() * 5.0;
      const offsetX = (Math.random() - 0.5) * 44;
      const offsetZ = (Math.random() - 0.5) * 44;
      this.spawnLocalizedGust(
        playerPos.x + offsetX,
        playerPos.y,
        playerPos.z + offsetZ,
        this.windDirX,
        this.windDirZ,
        0.75 + params.gustIntensity * 0.95,
        16 + params.gustIntensity * 8
      );
    }

    // Advance & retire localized gusts (gust center drifts downwind!)
    for (let i = this.activeGusts.length - 1; i >= 0; i--) {
      const g = this.activeGusts[i];
      g.age += dt;
      g.x += g.dirX * dt * (8.5 + g.strength * 5.5);
      g.z += g.dirZ * dt * (8.5 + g.strength * 5.5);
      if (g.age >= g.maxAge) {
        this.activeGusts.splice(i, 1);
      }
    }
  }

  public getDominantGust(): WindGustEvent | null {
    if (this.activeGusts.length === 0) return null;
    return this.activeGusts[this.activeGusts.length - 1];
  }
}
