import * as THREE from 'three';
import {
  CameraMode,
  QUALITY_CONFIGS,
  QualityLevel,
  SimulationParams,
  WeatherPresetId,
} from './types';
import { createSnowTerrainMaterial } from './shaders/SnowTerrainMaterial';
import { TerrainSystem } from './world/Terrain';
import { FrozenLake } from './world/FrozenLake';
import { CabinVillage } from './world/Cabins';
import { EvergreenForest } from './world/Forest';
import { SnowSimulation } from './snow/SnowSimulation';
import { AtmosphereAndSky } from './sky/AtmosphereAndSky';
import { WeatherSystem } from './weather/WeatherSystem';
import { SnowParticleSystems } from './particles/SnowParticles';
import { AudioManager } from './audio/AudioManager';
import { CharacterSystem } from './characters/CharacterSystem';
import { SnowManipulator } from './interaction/SnowManipulator';
import { CinematicPostProcessing } from './rendering/PostProcessing';
import { ControlPanel } from './ui/ControlPanel';
import { clamp, lerp } from './utils/noise';

class FrostvaleApp {
  private readonly container = document.getElementById('canvas-container')!;
  private readonly loadingOverlay = document.getElementById('loading-overlay')!;
  private readonly loadingBar = document.getElementById('loading-bar-fill')!;
  private readonly loadingStatus = document.getElementById('loading-status')!;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;

  private readonly params: SimulationParams = {
    timeOfDay: 10.2,
    autoCycle: true,
    cycleSpeed: 0.4,
    temperature: -6.0,
    snowfallIntensity: 0.38,
    accumulationRate: 1.0,
    baseSnowDepth: 0.56,
    windSpeed: 6.2,
    windDirection: 32,
    gustIntensity: 0.28,
    cloudCoverage: 0.54,
    volumetricFog: 0.30,
    meltingRate: 1.0,
    simulationSpeed: 1.0,
    quality: 'high',
    activePreset: 'gentle',
    cameraMode: 'third-person',
    mouseTool: 'navigate',
    brushRadius: 2.6,
    masterVolume: 0.72,
    audioMuted: false,
  };

  private readonly terrain: TerrainSystem;
  private readonly terrainUniforms: ReturnType<typeof createSnowTerrainMaterial>['uniforms'];
  private readonly lake: FrozenLake;
  private readonly cabins: CabinVillage;
  private readonly forest: EvergreenForest;
  private readonly snowSim: SnowSimulation;
  private readonly atmosphere: AtmosphereAndSky;
  private readonly weather: WeatherSystem;
  private readonly particles: SnowParticleSystems;
  private readonly audio: AudioManager;
  private readonly characters: CharacterSystem;
  private readonly manipulator: SnowManipulator;
  private readonly postFX: CinematicPostProcessing;
  private readonly ui: ControlPanel;

  // Interactive camera orbit state (starts behind Explorer looking across Hearthstone Lodge, Frozen Lake & Alpine Peaks)
  private camYaw = 0.42;
  private camPitch = 0.22;
  private camDist = 6.2;
  private orbitDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private camPosSmooth = new THREE.Vector3(9, 6, 14);
  private camTargetSmooth = new THREE.Vector3(3, 2, 7.5);
  private scenicTime = 0;

  // Performance metrics tracking
  private simTime = 0;
  private lastFrameMs = performance.now();
  private fpsSmooth = 60;
  private frameMsSmooth = 16.6;
  private hudAcc = 0;
  private reflectionFrameToggle = 0;

  constructor() {
    this.setLoading(14, 'Creating WebGL2 renderer & alpine terrain…');

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.localClippingEnabled = true;
    this.renderer.info.autoReset = false;

    const qCfg = QUALITY_CONFIGS[this.params.quality];
    const dpr = Math.min(window.devicePixelRatio || 1, qCfg.dprMax);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.15, 2200);

    // 1. Snow terrain material & chunked LOD alpine terrain
    const { material: terrainMat, uniforms: terrainUniforms } = createSnowTerrainMaterial();
    this.terrainUniforms = terrainUniforms;
    this.terrain = new TerrainSystem(terrainMat);
    this.scene.add(this.terrain.group);

    this.setLoading(32, 'Constructing alpine cabins, frozen lake & evergreen forest…');

    // 2. Cabins, frozen alpine lake & instanced wind-reactive evergreen forest
    this.cabins = new CabinVillage(this.terrain);
    this.scene.add(this.cabins.group);

    this.forest = new EvergreenForest(this.terrain);
    this.scene.add(this.forest.group);

    // Bake combined cabin + evergreen canopy shelter map BEFORE initializing GPU snow simulation!
    this.terrain.bakeShelterMap([...this.cabins.shelterZones, ...this.forest.shelterZones]);
    this.terrainUniforms.uShelterMap.value = this.terrain.shelterTexture;

    this.lake = new FrozenLake(qCfg.reflectionSize);
    this.scene.add(this.lake.mesh);

    this.setLoading(48, 'Initializing 1024×1024 GPU persistent snow simulation…');

    // 3. GPU Ping-Pong Snow Simulation
    this.snowSim = new SnowSimulation(this.renderer, this.terrain, this.params.baseSnowDepth);
    this.terrainUniforms.uSnowMap.value = this.snowSim.snowTexture;
    this.lake.uniforms.uSnowMap.value = this.snowSim.snowTexture;

    // 4. Atmosphere, Volumetric Clouds, Dynamic Sun/Moon, Weather & GPU Particle Systems
    this.atmosphere = new AtmosphereAndSky(this.scene, qCfg.shadowMapSize);
    this.weather = new WeatherSystem();
    this.particles = new SnowParticleSystems(this.terrain.terrainDataTexture);
    this.particles.setQuality(qCfg.snowParticles, qCfg.blowingParticles, dpr);
    this.scene.add(this.particles.group);

    // 5. Audio, Characters, Snow Manipulator, Post-Processing & UI
    this.audio = new AudioManager();
    this.characters = new CharacterSystem(
      this.terrain,
      this.snowSim,
      this.particles,
      this.audio,
      this.cabins.colliders,
      this.forest.colliders
    );
    this.scene.add(this.characters.group);

    this.manipulator = new SnowManipulator(
      this.renderer.domElement,
      this.camera,
      this.terrain,
      this.snowSim,
      this.particles,
      this.weather,
      this.audio,
      this.terrainUniforms,
      () => this.params
    );

    this.postFX = new CinematicPostProcessing(
      this.renderer,
      this.scene,
      this.camera,
      window.innerWidth,
      window.innerHeight
    );

    this.ui = new ControlPanel(this.params, {
      onSelectPreset: (preset: WeatherPresetId) => this.weather.applyPreset(preset, this.params, false),
      onManualWeatherChange: () => this.weather.cancelTransition(this.params),
      onResetSnowDepth: (depth: number) =>
        this.snowSim.reset(this.renderer, depth, this.weather.windDirX, this.weather.windDirZ),
      onQualityChange: (q: QualityLevel) => this.applyQuality(q),
      onCameraModeChange: (m: CameraMode) => this.characters.setFirstPersonVisibility(m),
      onResetPlayer: () => this.characters.resetPlayerPosition(),
      onTriggerGust: () => this.triggerGustAhead(),
      onToolChange: () => {},
      onAudioChange: (vol, muted) => this.audio.setMasterVolume(vol, muted),
    });

    this.setupCameraInput();
    window.addEventListener('resize', () => this.onResize());

    // Expose read/control handle for live diagnostics & interactive verification
    (window as unknown as Record<string, unknown>).__FROSTVALE__ = {
      params: this.params,
      applyPreset: (id: WeatherPresetId, immediate = false) => {
        this.weather.applyPreset(id, this.params, immediate);
        this.ui.syncPresetHighlight();
      },
      setCameraMode: (mode: CameraMode) => {
        this.params.cameraMode = mode;
        this.characters.setFirstPersonVisibility(mode);
        this.ui.syncCameraUI();
      },
      triggerGust: () => this.triggerGustAhead(),
      getStats: () => ({
        playerPos: this.characters.player?.position.toArray() || [],
        npcCount: this.characters.npcs.length,
        localSnowDepth: this.characters.player?.snowDepthUnder || 0,
        fps: Math.round(this.fpsSmooth),
        drawCalls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
        activePreset: this.params.activePreset,
        timeOfDay: this.params.timeOfDay,
      }),
    };

    this.bootstrapAssets();
  }

  private setLoading(pct: number, text: string): void {
    this.loadingBar.style.width = `${pct}%`;
    this.loadingStatus.textContent = text;
  }

  private async bootstrapAssets(): Promise<void> {
    try {
      this.setLoading(64, 'Loading ElevenLabs winter soundscape & Meshy rigged characters…');
      await Promise.all([
        this.audio.preload(),
        this.characters.loadAll((m) => this.setLoading(82, m)),
      ]);
      this.setLoading(100, 'Ready — welcome to Frostvale');

      // Snap initial camera cleanly behind playable winter explorer facing cabins, snowy pines & frozen lake
      if (this.characters.player) {
        const p = this.characters.player.position;
        this.camTargetSmooth.set(p.x, p.y + 1.48, p.z);
        this.camPosSmooth.set(p.x + Math.sin(this.camYaw) * this.camDist, p.y + 2.9, p.z + Math.cos(this.camYaw) * this.camDist);
      }

      setTimeout(() => {
        this.loadingOverlay.classList.add('hidden');
      }, 260);

      this.lastFrameMs = performance.now();
      this.animate();
    } catch (err) {
      console.error('Failed to bootstrap Frostvale assets:', err);
      this.loadingStatus.textContent = `Asset load notice: ${String(err)}. Starting simulation…`;
      setTimeout(() => {
        this.loadingOverlay.classList.add('hidden');
      }, 800);
      this.lastFrameMs = performance.now();
      this.animate();
    }
  }

  private setupCameraInput(): void {
    const dom = this.renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      // Allow right-button orbit anytime, or left-button orbit in Navigate mode!
      if (e.button === 2 || (e.button === 0 && this.params.mouseTool === 'navigate')) {
        this.orbitDragging = true;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.orbitDragging) return;
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      this.camYaw -= dx * 0.0055;
      const maxPitch = this.params.cameraMode === 'first-person' ? 1.15 : 1.12;
      const minPitch = this.params.cameraMode === 'first-person' ? -1.1 : -0.18;
      this.camPitch = clamp(this.camPitch + dy * 0.0045, minPitch, maxPitch);
    });

    window.addEventListener('pointerup', () => {
      this.orbitDragging = false;
    });

    dom.addEventListener('contextmenu', (e) => e.preventDefault());

    dom.addEventListener(
      'wheel',
      (e) => {
        if (this.params.mouseTool === 'navigate' && this.params.cameraMode !== 'first-person') {
          this.camDist = clamp(this.camDist + e.deltaY * 0.0045, 2.8, 22.0);
        }
      },
      { passive: true }
    );
  }

  private applyQuality(q: QualityLevel): void {
    const cfg = QUALITY_CONFIGS[q];
    const dpr = Math.min(window.devicePixelRatio || 1, cfg.dprMax);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.atmosphere.setShadowQuality(cfg.shadowMapSize, cfg.cloudSteps);
    this.lake.setReflectionQuality(cfg.planarReflection, cfg.reflectionSize);
    this.particles.setQuality(cfg.snowParticles, cfg.blowingParticles, dpr);
    this.postFX.setQuality(cfg.bloomEnabled, window.innerWidth, window.innerHeight, dpr);
  }

  private onResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = this.renderer.getPixelRatio();
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.postFX.resize(w, h, dpr);
  }

  private triggerGustAhead(): void {
    const p = this.characters.player?.position || new THREE.Vector3(0, 2, 0);
    const dirX = this.weather.windDirX;
    const dirZ = this.weather.windDirZ;
    const gx = p.x - Math.sin(this.camYaw) * 9.0;
    const gz = p.z - Math.cos(this.camYaw) * 9.0;
    const gy = this.terrain.getWalkableHeight(gx, gz);
    this.weather.spawnLocalizedGust(gx, gy, gz, dirX, dirZ, 1.9, 18.0);
    this.particles.emitPowderBurst(gx, gy + 0.5, gz, 90, 4.5, 3.2, dirX * 6.5, dirZ * 6.5, 1.0);
    this.audio.playWindGust(1.0);
  }

  private updateCamera(dt: number, realDt: number): void {
    const player = this.characters.player;
    const pPos = player ? player.position : new THREE.Vector3(3, 2, 7.5);
    const mode = this.params.cameraMode;

    if (mode === 'third-person') {
      const targetY = pPos.y + 1.48;
      const desiredTarget = new THREE.Vector3(pPos.x, targetY, pPos.z);

      const horizDist = Math.cos(this.camPitch) * this.camDist;
      const desiredPos = new THREE.Vector3(
        pPos.x + Math.sin(this.camYaw) * horizDist,
        targetY + Math.sin(this.camPitch) * this.camDist + 0.45,
        pPos.z + Math.cos(this.camYaw) * horizDist
      );

      // Keep camera smoothly above terrain & snow surface
      const groundAtCam =
        this.terrain.getWalkableHeight(desiredPos.x, desiredPos.z) +
        this.snowSim.getSnowAtCPU(desiredPos.x, desiredPos.z).effectiveDepth +
        0.55;
      if (desiredPos.y < groundAtCam) desiredPos.y = groundAtCam;

      const k = 1.0 - Math.exp(-realDt * 11.0);
      this.camTargetSmooth.lerp(desiredTarget, k);
      this.camPosSmooth.lerp(desiredPos, k);

      this.camera.position.copy(this.camPosSmooth);
      this.camera.lookAt(this.camTargetSmooth);
    } else if (mode === 'first-person') {
      const speed = player ? Math.hypot(player.velocity.x, player.velocity.z) : 0;
      const headBob =
        player && player.grounded && speed > 0.35
          ? Math.sin(player.stridePhase * 2.0) * 0.045 * clamp(speed / 3.0, 0, 1)
          : 0;
      const eyePos = new THREE.Vector3(pPos.x, pPos.y + 1.62 + headBob, pPos.z);
      const lookDir = new THREE.Vector3(
        -Math.sin(this.camYaw) * Math.cos(this.camPitch),
        -Math.sin(this.camPitch),
        -Math.cos(this.camYaw) * Math.cos(this.camPitch)
      );
      this.camera.position.copy(eyePos);
      this.camera.lookAt(eyePos.clone().add(lookDir));
    } else if (mode === 'cinematic-orbit') {
      this.scenicTime += realDt * 0.22;
      const rad = Math.max(9.5, this.camDist * 1.65);
      const ang = this.camYaw + this.scenicTime;
      const desiredPos = new THREE.Vector3(
        pPos.x + Math.sin(ang) * rad,
        pPos.y + 5.2 + Math.sin(this.scenicTime * 0.7) * 1.4,
        pPos.z + Math.cos(ang) * rad
      );
      const groundAtCam = this.terrain.getWalkableHeight(desiredPos.x, desiredPos.z) + 1.6;
      desiredPos.y = Math.max(desiredPos.y, groundAtCam);
      this.camPosSmooth.lerp(desiredPos, 1.0 - Math.exp(-realDt * 4.5));
      this.camTargetSmooth.lerp(new THREE.Vector3(pPos.x, pPos.y + 1.4, pPos.z), 1.0 - Math.exp(-realDt * 5.0));
      this.camera.position.copy(this.camPosSmooth);
      this.camera.lookAt(this.camTargetSmooth);
    } else {
      // Scenic Flyover sweeping over Hearthstone Lodge, Frozen Alpine Lake, Pine Forest & Snow Peaks
      this.scenicTime += realDt * 0.14;
      const t = this.scenicTime;
      const camX = Math.cos(t) * 46 - 4;
      const camZ = Math.sin(t * 0.85) * 44 + 6;
      const groundH = this.terrain.getWalkableHeight(camX, camZ);
      const camY = Math.max(groundH + 10.5, 16.5 + Math.sin(t * 1.4) * 5.5);

      const lookX = Math.sin(t * 0.5) * 14 - 4;
      const lookZ = Math.cos(t * 0.45) * 12 + 4;
      const lookY = this.terrain.getWalkableHeight(lookX, lookZ) + 2.2;

      this.camPosSmooth.lerp(new THREE.Vector3(camX, camY, camZ), 1.0 - Math.exp(-realDt * 2.5));
      this.camTargetSmooth.lerp(new THREE.Vector3(lookX, lookY, lookZ), 1.0 - Math.exp(-realDt * 2.5));
      this.camera.position.copy(this.camPosSmooth);
      this.camera.lookAt(this.camTargetSmooth);
    }
    void dt;
  }

  private animate = (): void => {
    requestAnimationFrame(this.animate);
    this.renderer.info.reset();

    const now = performance.now();
    const realDt = clamp((now - this.lastFrameMs) / 1000, 0.001, 0.05);
    this.lastFrameMs = now;
    const simDt = realDt * this.params.simulationSpeed;
    this.simTime += simDt;

    // 1. Weather & Wind State
    const focusPos = this.characters.player?.position || new THREE.Vector3(0, 2, 0);
    this.weather.update(simDt, this.simTime, this.params, focusPos);
    const activeGust = this.weather.getDominantGust();

    // 2. Characters (Playable Explorer + 4 Autonomous NPCs, IK, Deep Snow Sinking & Footprints)
    this.characters.update(
      simDt,
      this.camYaw,
      this.weather.windDirX,
      this.weather.windDirZ,
      this.weather.effectiveWindSpeed,
      this.params.snowfallIntensity
    );

    // 3. Mouse Snow Sculpting & Wind Gust Tool
    this.manipulator.update(realDt, this.params);

    // 4. Camera Update + Spatial Frustum/LOD Culling for Terrain & Forest
    this.updateCamera(simDt, realDt);
    this.camera.updateMatrixWorld();
    this.terrain.updateLOD(this.camera);

    // 5. Atmosphere, Sun/Moon, Volumetric Clouds & Fog
    this.atmosphere.update(
      simDt,
      this.simTime,
      this.params.timeOfDay,
      this.params.cloudCoverage,
      this.params.volumetricFog,
      this.params.snowfallIntensity,
      this.params.temperature,
      this.weather.windDirX,
      this.weather.windDirZ,
      this.weather.effectiveWindSpeed,
      focusPos,
      this.camera.position
    );

    // 6. GPU Ping-Pong Snow Depth, Deformation, Drift, Refilling & Melting Pass
    this.snowSim.step(
      this.renderer,
      simDt,
      this.simTime,
      this.params.snowfallIntensity,
      this.params.accumulationRate,
      this.params.temperature,
      this.params.meltingRate,
      this.weather.windDirX,
      this.weather.windDirZ,
      this.weather.effectiveWindSpeed,
      this.atmosphere.state.dayFactor
    );

    // Bind latest ping-pong snow state to Terrain & Frozen Lake shaders
    this.terrainUniforms.uSnowMap.value = this.snowSim.snowTexture;
    this.terrainUniforms.uSunDir.value.copy(this.atmosphere.state.activeLightDir);
    this.terrainUniforms.uSunColor.value.copy(this.atmosphere.state.activeLightColor);
    this.terrainUniforms.uTemperature.value = this.params.temperature;
    this.terrainUniforms.uTime.value = this.simTime;
    this.terrainUniforms.uBaseSnowFallback.value = this.snowSim.averageCanopySnow * 0.72;

    // 7. Cabins (glowing windows, dynamic roof snow, icicles, wind-bent chimney smoke) & Forest (wind sway, gust whip, branch snow)
    const windVecX = this.weather.windDirX * this.weather.effectiveWindSpeed;
    const windVecZ = this.weather.windDirZ * this.weather.effectiveWindSpeed;
    this.cabins.update(
      simDt,
      this.simTime,
      windVecX,
      windVecZ,
      this.atmosphere.state.nightFactor,
      this.snowSim.averageRoofSnow,
      this.params.temperature
    );
    this.forest.update(
      this.simTime,
      this.weather.windDirX,
      this.weather.windDirZ,
      this.weather.effectiveWindSpeed,
      this.snowSim.averageCanopySnow,
      this.params.temperature,
      activeGust,
      this.camera
    );

    // 8. GPU Snowfall, Ground Spindrift & Powder Displacement Bursts
    this.particles.update(
      simDt,
      this.simTime,
      this.camera.position,
      this.params.snowfallIntensity,
      this.weather.windDirX,
      this.weather.windDirZ,
      this.weather.effectiveWindSpeed,
      this.params.gustIntensity,
      activeGust,
      this.atmosphere.state.activeLightColor,
      this.atmosphere.state.dayFactor
    );

    // 9. Frozen Alpine Lake Uniforms + Planar Reflections (rendered every 2nd frame for ultra-smooth 60 FPS!)
    const lu = this.lake.uniforms;
    lu.uTime.value = this.simTime;
    lu.uSnowMap.value = this.snowSim.snowTexture;
    lu.uSunDir.value.copy(this.atmosphere.state.activeLightDir);
    lu.uSunColor.value.copy(this.atmosphere.state.activeLightColor);
    lu.uSkyZenith.value.copy(this.atmosphere.state.skyZenith);
    lu.uSkyHorizon.value.copy(this.atmosphere.state.skyHorizon);
    lu.uFogColor.value.copy(this.atmosphere.state.fogColor);
    lu.uFogDensity.value = this.atmosphere.state.fogDensity;
    lu.uTemperature.value = this.params.temperature;
    lu.uAmbientColor.value.copy(this.atmosphere.state.ambientColor);

    this.reflectionFrameToggle = (this.reflectionFrameToggle + 1) % 2;
    if (this.reflectionFrameToggle === 0) {
      this.lake.renderReflection(this.renderer, this.scene, this.camera);
    }

    // 10. Dynamic Environmental Audio Mixing
    this.audio.updateAmbience(
      this.weather.effectiveWindSpeed,
      this.weather.gustSurge,
      this.camera.position,
      this.cabins.hearthPositions
    );

    // 11. Cinematic Post-Processing & Display Render
    this.postFX.render(
      this.renderer,
      this.scene,
      this.camera,
      this.simTime,
      this.atmosphere.state.sunsetFactor,
      this.atmosphere.state.nightFactor,
      this.params.temperature,
      this.weather.effectiveWindSpeed,
      this.params.snowfallIntensity
    );

    // 12. Live Performance Metrics HUD Update
    const instFps = 1.0 / realDt;
    this.fpsSmooth = lerp(this.fpsSmooth, instFps, 0.08);
    this.frameMsSmooth = lerp(this.frameMsSmooth, realDt * 1000, 0.08);
    this.hudAcc += realDt;
    if (this.hudAcc >= 0.14) {
      this.hudAcc = 0;
      this.ui.updateHUD({
        fps: this.fpsSmooth,
        frameMs: this.frameMsSmooth,
        drawCalls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
        localSnowDepth: this.characters.player ? this.characters.player.snowDepthUnder : this.params.baseSnowDepth,
        activeParticles: this.particles.getDisplayedParticleCount(
          this.params.snowfallIntensity,
          this.weather.effectiveWindSpeed
        ),
        effectiveWindSpeed: this.weather.effectiveWindSpeed,
      });
    }
  };
}

new FrostvaleApp();
