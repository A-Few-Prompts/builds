// Environment state, weather presets, and smooth transition engine

export const WEATHER_PRESETS = {
  clear: {
    label: 'Clear Sun',
    timeOfDay: 10.8,
    sunAzimuth: 52, // Sun shimmering across the turquoise ocean cove & casting palm shadows diagonally onto golden sand!
    cloudCoverage: 0.30,
    windSpeed: 4.8,
    windDirection: 35,
    waveHeight: 0.72,
    waveFrequency: 1.0,
    tideLevel: 0.0,
    waterClarity: 0.90,
    rainIntensity: 0.0,
    stormIntensity: 0.0,
    fogDensity: 0.00095,
  },
  golden: {
    label: 'Golden Hour',
    timeOfDay: 18.02, // Low golden sunset ~6-8° over the ocean horizon!
    sunAzimuth: 28,
    cloudCoverage: 0.38,
    windSpeed: 3.4,
    windDirection: 22,
    waveHeight: 0.56,
    waveFrequency: 0.92,
    tideLevel: 0.16,
    waterClarity: 0.86,
    rainIntensity: 0.0,
    stormIntensity: 0.0,
    fogDensity: 0.00145,
  },
  overcast: {
    label: 'Overcast',
    timeOfDay: 13.0,
    sunAzimuth: 40,
    cloudCoverage: 0.76,
    windSpeed: 8.8,
    windDirection: 52,
    waveHeight: 1.08,
    waveFrequency: 1.12,
    tideLevel: 0.24,
    waterClarity: 0.68,
    rainIntensity: 0.0,
    stormIntensity: 0.12,
    fogDensity: 0.0022,
  },
  rain: {
    label: 'Tropical Rain',
    timeOfDay: 14.2,
    sunAzimuth: 35,
    cloudCoverage: 0.88,
    windSpeed: 13.5,
    windDirection: 68,
    waveHeight: 1.48,
    waveFrequency: 1.24,
    tideLevel: 0.36,
    waterClarity: 0.48,
    rainIntensity: 0.82,
    stormIntensity: 0.42,
    fogDensity: 0.0036,
  },
  thunderstorm: {
    label: 'Thunderstorm',
    timeOfDay: 15.6,
    sunAzimuth: 22,
    cloudCoverage: 0.96,
    windSpeed: 21.0,
    windDirection: 78,
    waveHeight: 2.15,
    waveFrequency: 1.38,
    tideLevel: 0.52,
    waterClarity: 0.30,
    rainIntensity: 1.0,
    stormIntensity: 1.0,
    fogDensity: 0.0048,
  },
};

const INTERPOLATED_KEYS = [
  'timeOfDay',
  'sunAzimuth',
  'cloudCoverage',
  'windSpeed',
  'windDirection',
  'waveHeight',
  'waveFrequency',
  'tideLevel',
  'waterClarity',
  'rainIntensity',
  'stormIntensity',
  'fogDensity',
];

export function createEnvState() {
  const initial = {
    preset: 'clear',
    ...WEATHER_PRESETS.clear,
    vegetationDensity: 0.88,
    cameraMode: 'fps',
    interactionMode: 'interact',
    autoOrbit: false,
    audioEnabled: true,
    audioVolume: 0.72,
    lightningFlash: 0.0,
  };

  const target = { ...initial };

  return {
    current: initial,
    target,
    transitionSpeed: 1.4,

    applyPreset(name) {
      const p = WEATHER_PRESETS[name];
      if (!p) return;
      this.current.preset = name;
      this.target.preset = name;
      for (const key of INTERPOLATED_KEYS) {
        this.target[key] = p[key];
      }
    },

    setParam(key, value) {
      this.target[key] = value;
      if (
        key === 'vegetationDensity' ||
        key === 'audioVolume' ||
        key === 'cameraMode' ||
        key === 'autoOrbit' ||
        key === 'audioEnabled' ||
        key === 'timeOfDay' ||
        key === 'sunAzimuth'
      ) {
        this.current[key] = value;
      }
    },

    update(dt) {
      const alpha = 1.0 - Math.exp(-this.transitionSpeed * Math.min(dt, 0.1));
      for (const key of INTERPOLATED_KEYS) {
        if (key === 'windDirection' || key === 'sunAzimuth') {
          let diff = ((this.target[key] - this.current[key] + 540) % 360) - 180;
          this.current[key] = (this.current[key] + diff * alpha + 360) % 360;
        } else {
          this.current[key] += (this.target[key] - this.current[key]) * alpha;
        }
      }
    },
  };
}

/**
 * Compute sun direction vector, elevation, and color factors from timeOfDay (0..24) and sunAzimuth (deg)
 */
export function computeSunState(timeOfDay, sunAzimuthDeg) {
  const dayAngle = ((timeOfDay - 6.0) / 12.5) * Math.PI;
  const maxElev = 60 * (Math.PI / 180);
  const elevation = Math.sin(dayAngle) * maxElev;

  const azRad = (sunAzimuthDeg * Math.PI) / 180;
  const cosE = Math.cos(elevation);
  const sx = Math.sin(azRad) * cosE;
  const sy = Math.sin(elevation);
  const sz = Math.cos(azRad) * cosE;

  const daylight = Math.max(0, Math.min(1, (sy + 0.08) / 0.34));
  const goldenFactor = Math.max(0, Math.min(1, 1.0 - Math.abs(sy - 0.10) / 0.24)) * daylight;

  return {
    x: sx,
    y: sy,
    z: sz,
    elevation,
    daylight,
    goldenFactor,
  };
}
