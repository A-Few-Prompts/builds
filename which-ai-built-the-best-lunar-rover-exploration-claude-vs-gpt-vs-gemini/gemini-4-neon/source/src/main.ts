import * as THREE from 'three';
import './ui/styles.css';

import { CameraMode, RoverControls, SimSettings, UpgradeKey } from './types';
import { getProceduralTextures } from './textures/ProceduralTextures';
import { LunarTerrain } from './world/LunarTerrain';
import { OrbitalEnvironment } from './world/OrbitalEnvironment';
import { LunarOutpost } from './world/LunarOutpost';
import { PointsOfInterest } from './world/PointsOfInterest';
import { LunarRover } from './rover/LunarRover';
import { RoverPhysics } from './rover/RoverPhysics';
import { TireTrackSystem } from './effects/TireTracks';
import { LunarParticleSystem } from './effects/LunarParticles';
import { LunarPostProcessing } from './rendering/PostProcessing';
import { CameraController } from './camera/CameraController';
import { LunarAudio } from './audio/LunarAudio';
import { MissionSystem } from './gameplay/MissionSystem';
import { HudController } from './ui/HudController';

class SeleneHorizonGame {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly timeUniform = { value: 0 };

  private readonly settings: SimSettings = {
    gravity: 1.62,
    sunElevationDeg: 19,
    sunAzimuthDeg: 108,
    dustDensity: 1.0,
    motionBlur: 0.65,
    bloomStrength: 0.24,
    filmGrain: 0.25,
    exposure: 1.02,
    volumetricGlow: 1.0,
    cameraMode: 'chase',
    freeExploreMode: false,
    audioVolume: 0.45,
    muted: false,
  };

  private readonly orbital: OrbitalEnvironment;
  private readonly terrain: LunarTerrain;
  private readonly rover: LunarRover;
  private readonly physics: RoverPhysics;
  private readonly outpost: LunarOutpost;
  private readonly poi: PointsOfInterest;
  private readonly tracks: TireTrackSystem;
  private readonly particles: LunarParticleSystem;
  private readonly post: LunarPostProcessing;
  private readonly camRig: CameraController;
  private readonly audio: LunarAudio;
  private readonly mission: MissionSystem;
  private readonly hud: HudController;

  private readonly keys = new Set<string>();
  private lastFrameMs = performance.now();
  private inOutpostZone = true;

  constructor() {
    const container = document.getElementById('canvas-container')!;
    const hudRoot = document.getElementById('hud-root')!;

    // 1. WebGLRenderer configured for HDR PostProcessing (ACES handled in final shader pass)
    this.renderer = new THREE.WebGLRenderer({
      antialias: false, // MSAA enabled on HDR EffectComposer render target
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.NoToneMapping; // ACES applied cleanly in LunarPostProcessing
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // 2. Scene & Camera (vacuum clarity: deep black space background, NO distance fog!)
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);

    this.camera = new THREE.PerspectiveCamera(
      58,
      window.innerWidth / window.innerHeight,
      0.15,
      3600
    );

    // 3. Procedural PBR Texture Library (zero external requests)
    const textures = getProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());

    // 4. Orbital Space Environment (Earthrise, Stars, Sun, HDRI PMREM, Lunar Shadows)
    this.orbital = new OrbitalEnvironment(this.renderer, this.scene, textures);

    // 5. Procedural Lunar Landscape (overlapping craters, mountains, scattered rocks, AO)
    this.terrain = new LunarTerrain(textures, this.orbital.sunDirUniform);
    this.scene.add(this.terrain.group);

    // 6. Articulated 6-Wheel Lunar Rover & Realistic Low-Gravity Physics
    this.rover = new LunarRover(textures, this.orbital.sunDirUniform, this.timeUniform);
    this.scene.add(this.rover.root);
    this.scene.add(this.rover.aoGroup);
    this.physics = new RoverPhysics(this.rover, this.terrain);

    // 7. Modular Lunar Research Outpost (Planar Reflectors, SSS Dome, Volumetric Interiors)
    this.outpost = new LunarOutpost(
      textures,
      this.orbital.sunDirUniform,
      this.timeUniform,
      this.physics
    );
    this.scene.add(this.outpost.group);

    // 8. Mineral Deposits (5 Expeditions + Rare Crater Core) & 6 Abandoned Equipment Sites
    this.poi = new PointsOfInterest(
      this.terrain,
      textures,
      this.orbital.sunDirUniform,
      this.physics
    );
    this.scene.add(this.poi.group);

    // 9. Persistent Normal-Mapped Tire Tracks & Zero-Drag Ballistic Particles
    this.tracks = new TireTrackSystem(textures);
    this.scene.add(this.tracks.mesh);

    this.particles = new LunarParticleSystem(textures, this.orbital.sunDirUniform);
    this.scene.add(this.particles.group);

    // 10. Audio, Mission Progression, Camera Rig, Post-Processing & Compact HUD
    this.audio = new LunarAudio();
    this.mission = new MissionSystem(this.poi, this.outpost, this.audio);
    this.camRig = new CameraController(this.camera, this.renderer.domElement);
    this.camRig.snapToRover(this.rover);

    this.post = new LunarPostProcessing(
      this.renderer,
      this.scene,
      this.camera,
      this.rover.root
    );

    this.hud = new HudController(
      hudRoot,
      this.terrain,
      this.poi,
      this.mission,
      this.settings,
      {
        onStartMission: () => this.startNewMission(),
        onRetryFromBase: () => this.retryFromOutpost(),
        onContinueFreeRoam: () => {
          this.settings.freeExploreMode = true;
          this.mission.continueFreeRoam();
        },
        onCycleCamera: () => this.cycleCamera(),
        onSelectCamera: (mode: CameraMode) => {
          this.camRig.mode = mode;
          this.settings.cameraMode = mode;
        },
        onToggleHeadlights: () => {
          this.rover.setHeadlights(!this.rover.headlightsEnabled);
        },
        onRadarScan: () => {
          this.audio.unlock();
          this.mission.triggerRadarPulse(this.physics.position);
        },
        onPurchaseUpgrade: (key: UpgradeKey) => {
          this.audio.unlock();
          this.mission.purchaseUpgrade(key);
        },
        onSettingsChanged: () => this.applySettings(),
      }
    );

    this.bindInput();
    window.addEventListener('resize', () => this.onResize());

    // Expose read-only state handle for automated testing / inspection
    (window as unknown as Record<string, unknown>).__SELENE_GAME__ = {
      getTelemetry: () =>
        this.mission.buildTelemetry(
          this.physics.position,
          this.physics.state,
          this.rover.headlightsEnabled,
          0,
          this.inOutpostZone,
          true
        ),
      setCameraMode: (m: CameraMode) => {
        this.camRig.mode = m;
        this.settings.cameraMode = m;
        this.hud.syncCameraChips(m);
      },
      launch: () => this.startNewMission(),
    };

    requestAnimationFrame((now) => this.loop(now));
  }

  private startNewMission(): void {
    this.audio.unlock();
    this.physics.resetAtBase();
    this.tracks.clear();
    this.hud.clearTrail();
    this.mission.startNewMission();
    this.camRig.snapToRover(this.rover);
    this.hud.toggleUpgradeModal(false, true);
  }

  private retryFromOutpost(): void {
    this.audio.unlock();
    this.physics.resetAtBase();
    this.mission.retryFromOutpost();
    this.camRig.snapToRover(this.rover);
  }

  private cycleCamera(): void {
    const mode = this.camRig.cycleMode();
    this.settings.cameraMode = mode;
    this.hud.syncCameraChips(mode);
  }

  private applySettings(): void {
    this.orbital.setSunAngles(this.settings.sunElevationDeg, this.settings.sunAzimuthDeg);
    this.audio.setVolume(this.settings.audioVolume, this.settings.muted);
  }

  private bindInput(): void {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      this.audio.unlock();

      if (code === 'Tab') {
        e.preventDefault();
        this.hud.toggleSettings();
        return;
      }
      if (code === 'Escape') {
        if (this.hud.upgradeModalOpen) this.hud.toggleUpgradeModal(false, this.inOutpostZone);
        if (this.hud.settingsOpen) this.hud.toggleSettings(false);
        return;
      }

      if (this.mission.status === 'briefing' && (code === 'Enter' || code === 'Space')) {
        e.preventDefault();
        document.getElementById('btn-launch-mission')?.click();
        return;
      }

      if (this.mission.status !== 'playing') return;

      if (!e.repeat) {
        if (code === 'KeyC') {
          this.cycleCamera();
        } else if (code === 'KeyL') {
          this.rover.setHeadlights(!this.rover.headlightsEnabled);
        } else if (code === 'KeyF') {
          this.mission.triggerRadarPulse(this.physics.position);
        } else if (code === 'KeyU') {
          this.hud.toggleUpgradeModal(undefined, this.inOutpostZone);
        } else if (code === 'KeyR' && this.physics.state.isOverturned) {
          if (this.mission.consumeSelfRightCost()) {
            this.physics.triggerSelfRight();
            this.particles.spawnImpactBurst(this.physics.position, 0.45);
          }
        }
      }

      if (code === 'Space' || code.startsWith('Arrow')) {
        e.preventDefault();
      }
      this.keys.add(code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
    });
  }

  private sampleControls(): RoverControls {
    if (this.mission.status !== 'playing' || this.hud.upgradeModalOpen) {
      return { throttle: 0, steer: 0, brake: true, boost: false, interact: false };
    }
    const fwd = this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0;
    const rev = this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0;
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0;
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0;
    return {
      throttle: fwd - rev,
      steer: right - left,
      brake: this.keys.has('Space'),
      boost: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'),
      interact: this.keys.has('KeyE'),
    };
  }

  private onResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.post.resize(w, h);
  }

  private loop(nowMs: number): void {
    requestAnimationFrame((t) => this.loop(t));

    const dt = Math.min((nowMs - this.lastFrameMs) / 1000, 0.05);
    this.lastFrameMs = nowMs;
    this.timeUniform.value += dt;
    const time = this.timeUniform.value;

    const controls = this.sampleControls();
    const powerAvailable = this.mission.batteryKwh > 0.05 || this.settings.freeExploreMode;

    // 1. Step 6-Wheel Low-Gravity Lunar Rover Physics
    if (this.mission.status === 'playing') {
      this.physics.step(
        dt,
        controls,
        this.settings.gravity,
        this.mission.upgrades,
        powerAvailable,
        (impact) => {
          this.mission.applyImpactDamage(impact.severity, impact.isRolloverScrape);
          this.particles.spawnImpactBurst(impact.point, impact.severity);
          this.camRig.addImpactShake(impact.severity);
          this.audio.playImpact(impact.severity);
        }
      );
    }

    // 2. Step Survival, Sampling, Outpost Docking & Progression
    const missionTick = this.mission.update({
      dt,
      roverPos: this.physics.position,
      phys: this.physics.state,
      headlightsOn: this.rover.headlightsEnabled,
      interactHeld: controls.interact,
      sunDir: this.orbital.sunDir,
      freeExploreMode: this.settings.freeExploreMode,
    });
    this.inOutpostZone = missionTick.inOutpostZone;

    // 3. Update World Systems, Tire Tracks, Ballistic Dust & Visual Linkages
    this.poi.update(
      time,
      this.physics.position,
      this.mission.currentExpedition,
      this.mission.getScannerRange()
    );
    this.outpost.update(dt, time, this.inOutpostZone, this.settings.volumetricGlow);

    if (this.mission.status === 'playing') {
      this.tracks.update(this.rover, this.terrain);
    }

    this.particles.update({
      dt,
      gravity: this.settings.gravity,
      dustDensity: this.settings.dustDensity,
      volumetricGlow: this.settings.volumetricGlow,
      rover: this.rover,
      roverVelocity: this.physics.velocity,
      terrain: this.terrain,
    });

    if (this.mission.isSamplingNow && missionTick.samplingWorldTarget) {
      this.particles.spawnSamplingSparks(missionTick.samplingWorldTarget, dt);
    }

    this.rover.updateVisuals({
      dt,
      time,
      earthDir: this.orbital.earthDir,
      braking: controls.brake || controls.throttle < -0.1,
      airborneDustLevel: this.particles.airborneDustMetric,
      volumetricScale: this.settings.volumetricGlow,
      terrainHeightAtChassis: this.physics.state.terrainHeightUnderChassis,
      terrainNormalAtChassis: this.physics.state.terrainNormalUnderChassis,
      samplingTargetWorld: missionTick.samplingWorldTarget,
      samplingActive: this.mission.isSamplingNow,
    });

    // 4. Update Multi-Perspective Suspension-Responsive Camera & Orbital Skybox/Shadows
    const camResult = this.camRig.update({
      dt,
      time,
      rover: this.rover,
      roverVel: this.physics.velocity,
      terrain: this.terrain,
      isBriefing: this.mission.status === 'briefing',
      boostActive: controls.boost && Math.abs(controls.throttle) > 0.1,
    });

    this.orbital.update(this.camera.position, this.physics.position, dt);

    // 5. Update Procedural Audio & Compact Telemetry HUD
    const telemetry = this.mission.buildTelemetry(
      this.physics.position,
      this.physics.state,
      this.rover.headlightsEnabled,
      missionTick.batteryNetRate,
      missionTick.inOutpostZone,
      missionTick.inSunlight
    );

    this.audio.updateContinuous({
      speedMs: this.mission.status === 'playing' ? telemetry.speedMs : 0,
      motorLoad: this.mission.status === 'playing' ? this.physics.state.motorLoad : 0,
      slipRatio: telemetry.slipRatio,
      groundedWheels: telemetry.groundedWheels,
      extracting: this.mission.isSamplingNow,
      lowVitalAlert:
        this.mission.status === 'playing' &&
        !this.settings.freeExploreMode &&
        (telemetry.batteryPct < 18 || telemetry.oxygenPct < 18 || telemetry.integrityPct < 22),
    });

    this.hud.update(telemetry, this.camRig.mode);

    // 6. Render HDR Post-Processed Frame (Rover-Sharp Motion Blur + Bloom + ACES + Vignette + Film Grain)
    this.post.render({
      time,
      roverSpeedMs: this.mission.status === 'playing' ? telemetry.speedMs : 0,
      lateralTurnRate: this.physics.angularVelocity.y,
      motionBlurSetting: this.settings.motionBlur,
      bloomStrength: this.settings.bloomStrength,
      exposure: this.settings.exposure,
      filmGrain: this.settings.filmGrain,
      impactShake: this.camRig.impactShake,
      roverScreenCenter: camResult.roverScreenCenter,
      keepRoverSharp: camResult.keepRoverSharp,
    });
  }
}

new SeleneHorizonGame();
