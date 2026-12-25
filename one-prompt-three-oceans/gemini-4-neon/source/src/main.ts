import { OceanApp, CameraMode } from './OceanApp';
import { WeatherPresetKey } from './sim/OceanParams';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing DOM element #${id}`);
  return el as T;
}

const canvas = byId<HTMLCanvasElement>('ocean-canvas');

// Telemetry DOM nodes
const telSpeed = byId<HTMLSpanElement>('tel-speed');
const telHeading = byId<HTMLSpanElement>('tel-heading');
const telDepth = byId<HTMLSpanElement>('tel-depth');
const telWave = byId<HTMLSpanElement>('tel-wave');
const telAttitude = byId<HTMLSpanElement>('tel-attitude');
const telFps = byId<HTMLSpanElement>('tel-fps');
const zoneIndicator = byId<HTMLDivElement>('zone-indicator');

let lastHudUpdate = 0;

const app = new OceanApp(canvas, (telemetry, fps, isUnderwater) => {
  const now = performance.now();
  if (now - lastHudUpdate < 90) return;
  lastHudUpdate = now;

  telSpeed.textContent = `${telemetry.speedKnots.toFixed(1)} kn`;
  telHeading.textContent = `${Math.round(telemetry.headingDeg).toString().padStart(3, '0')}°`;
  telDepth.textContent = `${telemetry.waterDepth.toFixed(1)} m`;
  telWave.textContent = `${telemetry.waveHeight >= 0 ? '+' : ''}${telemetry.waveHeight.toFixed(2)} m`;
  telAttitude.textContent = `${Math.round(telemetry.pitchDeg)}° / ${Math.round(telemetry.rollDeg)}°`;
  telFps.textContent = `${Math.round(fps)}`;

  zoneIndicator.classList.remove('underwater', 'shallow');
  if (isUnderwater) {
    zoneIndicator.textContent = 'SUBMERGED · SNELL WINDOW & CAUSTICS';
    zoneIndicator.classList.add('underwater');
  } else if (telemetry.isGrounded || telemetry.waterDepth < 2.4) {
    zoneIndicator.textContent = 'SHALLOW SHOAL · SHORELINE ZONE';
    zoneIndicator.classList.add('shallow');
  } else if (app.params.stormIntensity > 0.65) {
    zoneIndicator.textContent = 'SURFACE · STORM GALE WARNING';
    zoneIndicator.classList.add('shallow');
  } else {
    zoneIndicator.textContent = 'SURFACE · COASTAL BAY';
  }
});

// Sliders & Value Readouts
const sliderWind = byId<HTMLInputElement>('slider-wind');
const valWind = byId<HTMLSpanElement>('val-wind');
const sliderWindDir = byId<HTMLInputElement>('slider-wind-dir');
const valWindDir = byId<HTMLSpanElement>('val-wind-dir');
const sliderWaveHeight = byId<HTMLInputElement>('slider-wave-height');
const valWaveHeight = byId<HTMLSpanElement>('val-wave-height');
const sliderWaterDepth = byId<HTMLInputElement>('slider-water-depth');
const valWaterDepth = byId<HTMLSpanElement>('val-water-depth');
const sliderStorm = byId<HTMLInputElement>('slider-storm');
const valStorm = byId<HTMLSpanElement>('val-storm');
const sliderSun = byId<HTMLInputElement>('slider-sun');
const valSun = byId<HTMLSpanElement>('val-sun');

function syncSlidersFromParams(): void {
  const p = app.params;
  sliderWind.value = String(p.windSpeed);
  valWind.textContent = `${p.windSpeed.toFixed(1)} m/s`;

  sliderWindDir.value = String(Math.round(p.windDirectionDeg));
  valWindDir.textContent = `${Math.round(p.windDirectionDeg).toString().padStart(3, '0')}°`;

  sliderWaveHeight.value = String(p.waveHeight);
  valWaveHeight.textContent = `${p.waveHeight.toFixed(2)}×`;

  sliderWaterDepth.value = String(p.waterDepth);
  valWaterDepth.textContent = `${p.waterDepth.toFixed(1)} m`;

  sliderStorm.value = String(p.stormIntensity);
  valStorm.textContent = `${Math.round(p.stormIntensity * 100)}%`;

  sliderSun.value = String(Math.round(p.sunElevationDeg));
  valSun.textContent = `${Math.round(p.sunElevationDeg)}°`;
}

function clearPresetActive(): void {
  document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
}

sliderWind.addEventListener('input', () => {
  app.params.windSpeed = parseFloat(sliderWind.value);
  app.refreshWaveSpectrum();
  clearPresetActive();
  syncSlidersFromParams();
});

sliderWindDir.addEventListener('input', () => {
  app.params.windDirectionDeg = parseFloat(sliderWindDir.value);
  app.refreshWaveSpectrum();
  clearPresetActive();
  syncSlidersFromParams();
});

sliderWaveHeight.addEventListener('input', () => {
  app.params.waveHeight = parseFloat(sliderWaveHeight.value);
  app.refreshWaveSpectrum();
  clearPresetActive();
  syncSlidersFromParams();
});

sliderWaterDepth.addEventListener('input', () => {
  app.params.waterDepth = parseFloat(sliderWaterDepth.value);
  app.refreshWaveSpectrum();
  clearPresetActive();
  syncSlidersFromParams();
});

sliderStorm.addEventListener('input', () => {
  app.params.stormIntensity = parseFloat(sliderStorm.value);
  app.refreshWaveSpectrum();
  clearPresetActive();
  syncSlidersFromParams();
});

sliderSun.addEventListener('input', () => {
  app.params.sunElevationDeg = parseFloat(sliderSun.value);
  clearPresetActive();
  syncSlidersFromParams();
});

// Preset buttons
const presetButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.preset-btn'));
function selectPreset(key: WeatherPresetKey): void {
  app.applyPreset(key);
  presetButtons.forEach((b) => b.classList.toggle('active', b.dataset.preset === key));
  syncSlidersFromParams();
}

presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.preset as WeatherPresetKey | undefined;
    if (key) selectPreset(key);
  });
});

// Camera mode buttons
const camButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.cam-btn'));
function selectCameraMode(mode: CameraMode): void {
  app.setCameraMode(mode);
  camButtons.forEach((b) => b.classList.toggle('active', b.dataset.cam === mode));
}

camButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.cam as CameraMode | undefined;
    if (mode) selectCameraMode(mode);
  });
});

// Action buttons
byId<HTMLButtonElement>('btn-drop-crate').addEventListener('click', () => app.dropObject('crate'));
byId<HTMLButtonElement>('btn-drop-barrel').addEventListener('click', () => app.dropObject('barrel'));

const btnDebug = byId<HTMLButtonElement>('btn-debug-buoyancy');
btnDebug.addEventListener('click', () => {
  const on = app.toggleDebugBuoyancy();
  btnDebug.classList.toggle('active', on);
});

byId<HTMLButtonElement>('btn-reset').addEventListener('click', () => app.resetScene());

// Collapse panel toggle
const controlPanel = byId<HTMLElement>('control-panel');
byId<HTMLButtonElement>('btn-collapse').addEventListener('click', () => {
  controlPanel.classList.toggle('collapsed');
});

// Keyboard shortcuts for camera cycle (C) & underwater dive (U)
const CAMERA_CYCLE: CameraMode[] = ['follow', 'orbit', 'helm', 'underwater'];
window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
  if (e.code === 'KeyU') {
    const next = app.toggleUnderwater();
    camButtons.forEach((b) => b.classList.toggle('active', b.dataset.cam === next));
  } else if (e.code === 'KeyC') {
    const idx = (CAMERA_CYCLE.indexOf(app.cameraMode) + 1) % CAMERA_CYCLE.length;
    selectCameraMode(CAMERA_CYCLE[idx]);
  }
});

// Initialize default UI state & start simulation
selectPreset('trades');
app.start();

// Expose clean diagnostic handle on window for testing & inspection
(window as unknown as Record<string, unknown>).__pelagos = {
  app,
  selectPreset,
  selectCameraMode,
  getState: () => app.getStateSnapshot(),
};
