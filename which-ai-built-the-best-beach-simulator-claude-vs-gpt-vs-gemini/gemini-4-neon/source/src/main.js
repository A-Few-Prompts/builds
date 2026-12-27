import * as THREE from 'three';
import { createEnvState } from './config.js';
import { createHeightmapDataTexture } from './terrain.js';
import { InteractiveSandSystem } from './sand.js';
import { AtmosphericSkySystem } from './sky.js';
import { OceanSystem } from './ocean.js';
import { CoastalAssetsSystem } from './assets.js';
import { BeachGrassSystem } from './vegetation.js';
import { WeatherVFXSystem } from './weather.js';
import { SpatialBeachAudio } from './audio.js';
import { BeachControls } from './controls.js';
import { BeachUI } from './ui.js';

async function bootstrap() {
  const container = document.getElementById('app');

  // High-fidelity ACES Filmic WebGL2 renderer targeting crisp 60 FPS
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    stencil: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    56,
    window.innerWidth / window.innerHeight,
    0.15,
    2400
  );

  // Environment state & shared synchronized shader uniforms across Sky, Ocean, Sand, Assets & Grass
  const envState = createEnvState();
  const sharedUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.72, -0.52).normalize() },
    uSunColor: { value: new THREE.Color(0xfff5e4) },
    uCloudOffset: { value: new THREE.Vector2(0.12, 0.34) },
    uCloudCoverage: { value: envState.current.cloudCoverage },
    uStormIntensity: { value: envState.current.stormIntensity },
    uLightningFlash: { value: 0.0 },
    uLightningPos: { value: new THREE.Vector3(0, 220, 260) },
    uFogDensity: { value: envState.current.fogDensity },
    uTideLevel: { value: envState.current.tideLevel },
    uWaveHeight: { value: envState.current.waveHeight },
    uWaveFreq: { value: envState.current.waveFrequency },
    uWaterClarity: { value: envState.current.waterClarity },
    uWindSpeed: { value: envState.current.windSpeed },
    uWindDir: { value: new THREE.Vector2(0.57, 0.82) },
    uRainIntensity: { value: envState.current.rainIntensity },
  };

  // Core simulation subsystems
  const heightmapTex = createHeightmapDataTexture(256);
  const sky = new AtmosphericSkySystem(scene, sharedUniforms);
  const sand = new InteractiveSandSystem(sharedUniforms);
  scene.add(sand.mesh);

  const ocean = new OceanSystem(scene, renderer, sharedUniforms, heightmapTex);
  const grass = new BeachGrassSystem(scene, sharedUniforms, 3600);
  const audio = new SpatialBeachAudio();
  const weather = new WeatherVFXSystem(scene, sharedUniforms, (intensity) => {
    audio.playThunder(intensity);
  });
  const assets = new CoastalAssetsSystem(scene, sharedUniforms);
  const controls = new BeachControls(camera, renderer.domElement, envState, sand, ocean, assets, audio);
  const ui = new BeachUI(envState, controls, sand, audio);

  // Load all 10 embedded photorealistic Meshy PBR assets offline
  try {
    await assets.loadAll((frac, id) => {
      ui.setLoadProgress(frac, `Parsing Meshy PBR asset: ${id.replace(/_/g, ' ')}...`);
    });
    assets.setVegetationDensity(envState.current.vegetationDensity);
    grass.setDensity(envState.current.vegetationDensity);
    ui.setLoadProgress(1.0, 'Ready');
    ui.hideLoader();
  } catch (err) {
    console.error('Asset initialization error:', err);
    ui.setLoadProgress(1.0, `Warning: ${err.message}`);
    setTimeout(() => ui.hideLoader(), 1500);
  }

  // Responsive viewport resize
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    ocean.onResize(w, h);
  });

  // Clean public handle for automated inspection & interactive scripting
  let lastVegDensity = envState.current.vegetationDensity;
  let simTime = 0;
  let fpsAccum = 0;
  let fpsFrames = 0;
  let currentFps = 60;
  let lastNow = performance.now();
  const camFwd = new THREE.Vector3();

  window.__BEACH_SIM__ = {
    envState,
    controls,
    sand,
    ocean,
    assets,
    grass,
    sky,
    weather,
    ui,
    camera,
    scene,
    getFPS: () => currentFps,
    applyPresetInstant(name) {
      envState.applyPreset(name);
      Object.assign(envState.current, envState.target);
      ui._highlightPreset(name);
      ui.syncSlidersFromTarget();
    },
    setPanelCollapsed(collapsed) {
      ui.collapsed = collapsed;
      ui.panelEl.classList.toggle('collapsed', collapsed);
      const btn = document.getElementById('btn-collapse');
      if (btn) btn.textContent = collapsed ? '+' : '−';
    },
    stampDemoFootprints() {
      // Walk a visible trail of footsteps right in front of the default shoreline camera along the damp/dry sand!
      for (let i = 0; i < 10; i++) {
        const x = -19.2 + i * 0.85;
        const z = -7.2 + i * 0.56;
        sand.stampFootstep(x, z, 0.98, i % 2 === 0);
      }
      ocean.addRipple(-8.5, 4.2, simTime, 1.45);
      ocean.addRipple(-4.2, 6.0, simTime - 0.55, 1.35);
    },
  };

  function animate(now) {
    requestAnimationFrame(animate);

    const rawDt = (now - lastNow) * 0.001;
    lastNow = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.06);
    simTime += dt;

    // FPS counter
    fpsAccum += rawDt;
    fpsFrames++;
    if (fpsAccum >= 0.4) {
      currentFps = fpsFrames / fpsAccum;
      ui.updateFPS(currentFps);
      fpsAccum = 0;
      fpsFrames = 0;
    }

    // 1. Smoothly interpolate environment parameters & weather transitions
    envState.update(dt);
    const env = envState.current;

    // Sync live vegetation density when slider moves
    if (Math.abs(env.vegetationDensity - lastVegDensity) > 0.001) {
      lastVegDensity = env.vegetationDensity;
      assets.setVegetationDensity(env.vegetationDensity);
      grass.setDensity(env.vegetationDensity);
    }

    // 2. Update camera movement & interaction
    controls.update(dt, simTime);

    // 3. Update weather VFX (rain, spray, lightning) before lighting/sky
    weather.update(dt, env, camera.position);

    // 4. Push synchronized state to shared GPU shader uniforms
    sharedUniforms.uTime.value = simTime;
    sharedUniforms.uCloudCoverage.value = env.cloudCoverage;
    sharedUniforms.uStormIntensity.value = env.stormIntensity;
    sharedUniforms.uLightningFlash.value = env.lightningFlash;
    sharedUniforms.uFogDensity.value = env.fogDensity;
    sharedUniforms.uTideLevel.value = env.tideLevel;
    sharedUniforms.uWaveHeight.value = env.waveHeight;
    sharedUniforms.uWaveFreq.value = env.waveFrequency;
    sharedUniforms.uWaterClarity.value = env.waterClarity;
    sharedUniforms.uWindSpeed.value = env.windSpeed;
    sharedUniforms.uRainIntensity.value = env.rainIntensity;

    // 5. Update sky dome, volumetric sun lighting & dynamic exposure
    const sun = sky.update(env, camera.position, dt);
    const targetExp = 1.04 + sun.goldenFactor * 0.14 - env.stormIntensity * 0.14;
    renderer.toneMappingExposure += (targetExp - renderer.toneMappingExposure) * Math.min(1, dt * 3.0);

    // 6. Update interactive sand wave-swash wetting & footprint wash erosion
    sand.update(dt, simTime, env, sun.daylight);

    // 7. Update soaring Meshy seagulls
    assets.update(dt, simTime, env);

    // 8. Update spatial environmental audio
    camera.getWorldDirection(camFwd);
    audio.update(dt, simTime, env, camera.position, camFwd, assets.seagulls);

    // 9. Offscreen underwater refraction pass -> main full-resolution scene pass
    ocean.renderRefraction(camera);
    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

bootstrap();
