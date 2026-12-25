import * as THREE from 'three';
import {
  OceanParams,
  WeatherPresetKey,
  WEATHER_PRESETS,
  createDefaultOceanParams,
  getSunDirection,
  getWindVectorXZ,
} from './sim/OceanParams';
import {
  WAVE_COUNT,
  computeWaveComponents,
  packWaveUniforms,
  sampleOceanSurface,
  GerstnerWaveComponent,
} from './sim/WaveModel';
import { BuoyancyWorld } from './sim/BuoyancyPhysics';
import { BoatController, BoatInputState, createBoatBody, BoatTelemetry } from './sim/BoatController';
import { createSkyMaterial } from './shaders/skyShader';
import { createTerrainMaterial } from './shaders/terrainShader';
import { createOceanMaterial, MAX_FLOATERS_SHADER } from './shaders/oceanShader';
import { createUnderwaterAndWeatherEffects, UnderwaterEffectsRig } from './shaders/underwaterEffects';
import { createProceduralTextures, ProceduralTextureSet } from './scene/ProceduralTextures';
import { createBoatVisual, BoatVisualRig } from './scene/BoatMesh';
import {
  FloatingObjectEntry,
  populateInitialFloatingObjects,
  createWoodenCrate,
  createOakBarrel,
} from './scene/FloatingObjects';
import { createCoastalProps, CoastalPropsRig } from './scene/CoastalProps';
import { BoatWakeAndSpray, BuoyancyDebugOverlay } from './scene/ParticlesAndDebug';

export type CameraMode = 'follow' | 'orbit' | 'helm' | 'underwater';

/**
 * Creates a non-uniformly spaced ocean grid: high vertex density across the
 * interactive coastal bay & island (-115..+115m) and smooth expansion toward horizon.
 */
function buildAdaptiveOceanGeometry(segments = 230, maxExtent = 390): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(2, 2, segments, segments);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;

  const mapCoord = (u: number): number => {
    const s = Math.sign(u);
    const a = Math.abs(u);
    // Cubic warp concentrates ~70% of triangles inside the active playable bay
    return s * maxExtent * (0.34 * a + 0.66 * a * a * a);
  };

  for (let i = 0; i < pos.count; i++) {
    const x = mapCoord(pos.getX(i));
    const z = mapCoord(pos.getZ(i));
    pos.setXYZ(i, x, 0, z);
  }
  geo.computeBoundingSphere();
  return geo;
}

function buildAdaptiveTerrainGeometry(segments = 200, maxExtent = 260): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(2, 2, segments, segments);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;

  const mapCoord = (u: number): number => {
    const s = Math.sign(u);
    const a = Math.abs(u);
    return s * maxExtent * (0.48 * a + 0.52 * a * a * a);
  };

  for (let i = 0; i < pos.count; i++) {
    pos.setXYZ(i, mapCoord(pos.getX(i)), 0, mapCoord(pos.getZ(i)));
  }
  // Generous bounding sphere so frustum culling never clips displaced terrain
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), maxExtent * 1.6);
  return geo;
}

export class OceanApp {
  public readonly params: OceanParams = createDefaultOceanParams();
  public cameraMode: CameraMode = 'follow';
  public debugBuoyancy = false;

  private readonly _canvas: HTMLCanvasElement;
  private readonly _renderer: THREE.WebGLRenderer;
  private readonly _scene: THREE.Scene;
  private readonly _camera: THREE.PerspectiveCamera;
  private readonly _reflectionCamera: THREE.PerspectiveCamera;

  private readonly _reflectionRT: THREE.WebGLRenderTarget;
  private readonly _refractionRT: THREE.WebGLRenderTarget;

  private readonly _skyMat: THREE.ShaderMaterial;
  private readonly _skyMesh: THREE.Mesh;
  private readonly _terrainMat: THREE.ShaderMaterial;
  private readonly _terrainMesh: THREE.Mesh;
  private readonly _oceanMat: THREE.ShaderMaterial;
  private readonly _oceanMesh: THREE.Mesh;

  private readonly _sunLight: THREE.DirectionalLight;
  private readonly _hemiLight: THREE.HemisphereLight;

  private readonly _textures: ProceduralTextureSet;
  private readonly _world = new BuoyancyWorld();
  private readonly _boatController: BoatController;
  private readonly _boatVisual: BoatVisualRig;
  private readonly _floaters: FloatingObjectEntry[];
  private readonly _coastalProps: CoastalPropsRig;
  private readonly _underwaterEffects: UnderwaterEffectsRig;
  private readonly _wakeAndSpray: BoatWakeAndSpray;
  private readonly _buoyancyDebug: BuoyancyDebugOverlay;

  private _waves: GerstnerWaveComponent[] = [];
  private _simTime = 0;
  private _lastFrameMs = 0;
  private _fps = 60;
  private _fpsAccum = 0;
  private _fpsFrames = 0;
  private _lightningVal = 0;
  private _lightningCooldown = 4.0;
  private _underwaterFactor = 0;
  private _spawnCounter = 0;

  // Input state
  private readonly _keys = new Set<string>();
  private readonly _boatInput: BoatInputState = { throttle: 0, steer: 0, boost: false, brake: false };

  // Orbit / chase camera spherical offsets
  private _isDragging = false;
  private _lastPointerX = 0;
  private _lastPointerY = 0;
  private _camYawOffset = 0.0;
  private _camPitch = 0.24;
  private _camDistance = 15.5;
  private _orbitYaw = 0.52;
  private _orbitPitch = 0.22;
  private _orbitDist = 24.0;
  private readonly _orbitTarget = new THREE.Vector3(0, 0.5, 4);
  private readonly _camLookTarget = new THREE.Vector3();

  // Scratch vectors
  private readonly _sunDir = new THREE.Vector3();
  private readonly _windDir = new THREE.Vector2();
  private readonly _desiredCamPos = new THREE.Vector3();
  private readonly _desiredLook = new THREE.Vector3();
  private readonly _boatFwd = new THREE.Vector3();

  private _rafId = 0;
  private _onTelemetry?: (t: BoatTelemetry, fps: number, isUnderwater: boolean) => void;

  constructor(canvas: HTMLCanvasElement, onTelemetry?: (t: BoatTelemetry, fps: number, isUnderwater: boolean) => void) {
    this._canvas = canvas;
    this._onTelemetry = onTelemetry;

    // 1. WebGL2 Renderer with crisp tone mapping
    this._renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this._renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this._renderer.setSize(window.innerWidth, window.innerHeight);
    this._renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this._renderer.toneMappingExposure = 1.08;
    this._renderer.outputColorSpace = THREE.SRGBColorSpace;

    // 2. Scene & Cameras
    this._scene = new THREE.Scene();
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this._camera = new THREE.PerspectiveCamera(56, aspect, 0.25, 950);
    this._camera.position.set(14, 5.5, 29);
    this._reflectionCamera = new THREE.PerspectiveCamera(56, aspect, 0.25, 950);

    // 3. Offscreen Render Targets for Real-Time Planar Reflections & Depth-Aware Refraction
    const reflW = Math.max(256, Math.floor(window.innerWidth * 0.5));
    const reflH = Math.max(256, Math.floor(window.innerHeight * 0.5));
    this._reflectionRT = new THREE.WebGLRenderTarget(reflW, reflH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
    });

    const refrW = Math.max(256, Math.floor(window.innerWidth * 0.75));
    const refrH = Math.max(256, Math.floor(window.innerHeight * 0.75));
    this._refractionRT = new THREE.WebGLRenderTarget(refrW, refrH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
    });
    this._refractionRT.depthTexture = new THREE.DepthTexture(refrW, refrH);
    this._refractionRT.depthTexture.type = THREE.UnsignedIntType;

    // 4. Lighting
    this._sunLight = new THREE.DirectionalLight(0xfff4e0, 2.3);
    this._sunLight.position.set(60, 80, -70);
    this._scene.add(this._sunLight);

    this._hemiLight = new THREE.HemisphereLight(0x9bd2f5, 0x1e3846, 0.95);
    this._scene.add(this._hemiLight);

    // 5. Sky Dome
    this._skyMat = createSkyMaterial();
    this._skyMesh = new THREE.Mesh(new THREE.SphereGeometry(780, 32, 20), this._skyMat);
    this._skyMesh.frustumCulled = false;
    this._scene.add(this._skyMesh);

    // 6. Seabed, Island, Cove & Sea Stacks Terrain
    this._terrainMat = createTerrainMaterial();
    this._terrainMesh = new THREE.Mesh(buildAdaptiveTerrainGeometry(190, 260), this._terrainMat);
    this._terrainMesh.frustumCulled = false;
    this._scene.add(this._terrainMesh);

    // 7. Ocean Surface Mesh
    this._oceanMat = createOceanMaterial();
    this._oceanMat.uniforms.uReflectionTex.value = this._reflectionRT.texture;
    this._oceanMat.uniforms.uRefractionTex.value = this._refractionRT.texture;
    this._oceanMat.uniforms.uRefractionDepthTex.value = this._refractionRT.depthTexture;
    this._oceanMesh = new THREE.Mesh(buildAdaptiveOceanGeometry(220, 390), this._oceanMat);
    this._oceanMesh.frustumCulled = false;
    this._oceanMesh.renderOrder = 10;
    this._scene.add(this._oceanMesh);

    // 8. Procedural Textures, Boat, Floating Objects, Coastal Props & Effects
    this._textures = createProceduralTextures();

    const boatBody = createBoatBody(new THREE.Vector3(6, 0.25, 16), 0.55);
    this._world.addBody(boatBody);
    this._boatController = new BoatController(boatBody);
    this._boatVisual = createBoatVisual(this._textures);
    this._scene.add(this._boatVisual.root);

    this._floaters = populateInitialFloatingObjects(this._world, this._scene, this._textures);

    this._coastalProps = createCoastalProps(this._textures);
    this._scene.add(this._coastalProps.group);

    this._underwaterEffects = createUnderwaterAndWeatherEffects();
    this._scene.add(this._underwaterEffects.group);

    this._wakeAndSpray = new BoatWakeAndSpray();
    this._scene.add(this._wakeAndSpray.sprayPoints);

    this._buoyancyDebug = new BuoyancyDebugOverlay();
    this._scene.add(this._buoyancyDebug.group);

    this.refreshWaveSpectrum();
    this.bindEvents();

    // Settle initial buoyancy cleanly so frame 1 looks immediately natural
    for (let i = 0; i < 45; i++) {
      this._world.step(1 / 60, this._simTime, this._waves, this.params);
      this._simTime += 1 / 60;
    }
    this._camLookTarget.copy(this._boatController.body.position);
  }

  public start(): void {
    this._lastFrameMs = performance.now();
    const tick = (now: number) => {
      this._rafId = requestAnimationFrame(tick);
      const rawDt = Math.max(0.001, Math.min(0.05, (now - this._lastFrameMs) / 1000));
      this._lastFrameMs = now;
      this.update(rawDt);
      this.render();
    };
    this._rafId = requestAnimationFrame(tick);
  }

  public dispose(): void {
    cancelAnimationFrame(this._rafId);
    this._reflectionRT.dispose();
    this._refractionRT.dispose();
    this._renderer.dispose();
  }

  public refreshWaveSpectrum(): void {
    this._waves = computeWaveComponents(this.params);
    const waveA = this._oceanMat.uniforms.uWaveA.value as THREE.Vector4[];
    const waveB = this._oceanMat.uniforms.uWaveB.value as THREE.Vector4[];
    packWaveUniforms(this._waves, waveA, waveB);
    // Ensure array lengths remain exactly WAVE_COUNT
    if (waveA.length !== WAVE_COUNT) {
      this._oceanMat.uniforms.uWaveA.value = waveA.slice(0, WAVE_COUNT);
      this._oceanMat.uniforms.uWaveB.value = waveB.slice(0, WAVE_COUNT);
    }
  }

  public applyPreset(key: WeatherPresetKey): void {
    Object.assign(this.params, WEATHER_PRESETS[key]);
    this.refreshWaveSpectrum();
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
    if (mode === 'orbit') {
      this._orbitTarget.copy(this._boatController.body.position);
    }
  }

  public toggleUnderwater(): CameraMode {
    if (this.cameraMode === 'underwater') {
      this.setCameraMode('follow');
    } else {
      this.setCameraMode('underwater');
    }
    return this.cameraMode;
  }

  public toggleDebugBuoyancy(): boolean {
    this.debugBuoyancy = !this.debugBuoyancy;
    this._buoyancyDebug.setVisible(this.debugBuoyancy);
    return this.debugBuoyancy;
  }

  public dropObject(kind: 'crate' | 'barrel'): void {
    const bPos = this._boatController.body.position;
    this._boatController.body.getForwardWorld(this._boatFwd);
    const dropPos = new THREE.Vector3(
      bPos.x + this._boatFwd.x * 6.5 + (Math.random() - 0.5) * 4.5,
      bPos.y + 4.8,
      bPos.z + this._boatFwd.z * 6.5 + (Math.random() - 0.5) * 4.5,
    );

    const id = `dropped-${kind}-${++this._spawnCounter}`;
    const entry =
      kind === 'crate'
        ? createWoodenCrate(id, dropPos, 1.1 + Math.random() * 0.35, this._textures)
        : createOakBarrel(id, dropPos, this._textures);

    this._world.addBody(entry.body);
    this._scene.add(entry.mesh);
    this._floaters.push(entry);

    // Cap extra dropped objects to 12 to keep frame budget rock-solid
    if (this._floaters.length > 25) {
      const oldest = this._floaters.splice(13, 1)[0];
      if (oldest) {
        this._world.removeBody(oldest.body.id);
        this._scene.remove(oldest.mesh);
      }
    }
  }

  public resetScene(): void {
    this._boatController.body.reset();
    this._boatController.throttleActual = 0;
    this._boatController.rudderAngleRad = 0;
    this._wakeAndSpray.reset();

    // Remove dynamically dropped extras
    while (this._floaters.length > 13) {
      const extra = this._floaters.pop();
      if (extra) {
        this._world.removeBody(extra.body.id);
        this._scene.remove(extra.mesh);
      }
    }
    for (const f of this._floaters) {
      f.body.reset();
    }
  }

  public getStateSnapshot(): {
    params: OceanParams;
    cameraMode: CameraMode;
    fps: number;
    underwater: boolean;
    telemetry: BoatTelemetry;
    floatingCount: number;
  } {
    return {
      params: { ...this.params },
      cameraMode: this.cameraMode,
      fps: Math.round(this._fps),
      underwater: this._underwaterFactor > 0.5,
      telemetry: this._boatController.getTelemetry(),
      floatingCount: this._floaters.length,
    };
  }

  private readKeyboardInput(): void {
    const fwd = (this._keys.has('KeyW') || this._keys.has('ArrowUp') ? 1 : 0) -
                (this._keys.has('KeyS') || this._keys.has('ArrowDown') ? 1 : 0);
    const steer = (this._keys.has('KeyD') || this._keys.has('ArrowRight') ? 1 : 0) -
                  (this._keys.has('KeyA') || this._keys.has('ArrowLeft') ? 1 : 0);
    this._boatInput.throttle = fwd;
    this._boatInput.steer = steer;
    this._boatInput.boost = this._keys.has('ShiftLeft') || this._keys.has('ShiftRight');
    this._boatInput.brake = this._keys.has('Space');
  }

  private update(dt: number): void {
    this._simTime += dt;

    // FPS tracking
    this._fpsAccum += dt;
    this._fpsFrames++;
    if (this._fpsAccum >= 0.4) {
      this._fps = this._fpsFrames / this._fpsAccum;
      this._fpsAccum = 0;
      this._fpsFrames = 0;
    }

    // 1. Update boat controls & rigid-body buoyancy physics
    this.readKeyboardInput();
    this._boatController.applyControls(this._boatInput, dt);
    this._world.step(dt, this._simTime, this._waves, this.params);

    // 2. Sync visual meshes to physics bodies
    this._boatVisual.update(
      this._boatController.body.position,
      this._boatController.body.quaternion,
      this._boatController.rudderAngleRad,
      this._boatController.propellerAngle,
      this.params.stormIntensity,
    );

    const floaterUniforms = this._oceanMat.uniforms.uFloaters.value as THREE.Vector4[];
    // Slot 0 = Player Boat
    const bBody = this._boatController.body;
    const bSpeed = Math.min(1, Math.hypot(bBody.velocity.x, bBody.velocity.z) / 8.0);
    floaterUniforms[0].set(bBody.position.x, bBody.position.z, 1.95, 0.45 + bSpeed * 0.55);

    for (let i = 0; i < this._floaters.length; i++) {
      const entry = this._floaters[i];
      entry.mesh.position.copy(entry.body.position);
      entry.mesh.quaternion.copy(entry.body.quaternion);

      if (entry.beaconLight && entry.beaconMesh) {
        const pulse = Math.sin(this._simTime * 3.2 + (entry.beaconPhase ?? 0)) > 0.35 ? 1.0 : 0.12;
        entry.beaconLight.intensity = pulse * (1.8 + this.params.stormIntensity * 2.8);
        (entry.beaconMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse * 3.0;
      }

      if (i + 1 < MAX_FLOATERS_SHADER) {
        const spd = Math.min(1, entry.body.velocity.length() / 3.0);
        floaterUniforms[i + 1].set(
          entry.body.position.x,
          entry.body.position.z,
          entry.body.collisionRadius * 0.85,
          0.35 + spd * 0.65,
        );
      }
    }

    // 3. Storm sheet-lightning logic
    if (this.params.stormIntensity > 0.65) {
      this._lightningCooldown -= dt;
      if (this._lightningCooldown <= 0) {
        this._lightningVal = 0.85 + Math.random() * 0.55;
        this._lightningCooldown = 3.2 + Math.random() * (8.5 - this.params.stormIntensity * 4.5);
      }
    }
    this._lightningVal = Math.max(0, this._lightningVal - dt * 3.8);

    // 4. Update Camera & detect above/underwater crossing against exact wave surface!
    this.updateCamera(dt);
    const camWave = sampleOceanSurface(
      this._camera.position.x,
      this._camera.position.z,
      this._simTime,
      this._waves,
      this.params.waterDepth,
    );
    const isCamBelowWave = this._camera.position.y < camWave.height - 0.04;
    this._underwaterFactor = THREE.MathUtils.lerp(
      this._underwaterFactor,
      isCamBelowWave ? 1.0 : 0.0,
      1.0 - Math.exp(-16.0 * dt),
    );

    const uwOverlay = document.getElementById('underwater-overlay');
    if (uwOverlay) {
      uwOverlay.classList.toggle('active', isCamBelowWave);
    }

    // 5. Update Atmosphere, Lighting & Shader Uniforms
    getSunDirection(this.params, this._sunDir);
    getWindVectorXZ(this.params, this._windDir);

    this._sunLight.position.copy(this._sunDir).multiplyScalar(140);
    const storm = this.params.stormIntensity;
    const sunElev = THREE.MathUtils.clamp(this._sunDir.y, 0.05, 1);
    const sunColor = new THREE.Color().setHSL(0.09 + sunElev * 0.04, 0.65 * (1 - storm * 0.7), 0.78 + sunElev * 0.16);
    this._sunLight.color.copy(sunColor);
    this._sunLight.intensity = (2.4 - storm * 1.45) * (0.45 + 0.55 * sunElev) + this._lightningVal * 2.2;

    this._hemiLight.color.setHex(storm > 0.5 ? 0x5c7285 : 0x9bd2f5);
    this._hemiLight.groundColor.setHex(isCamBelowWave ? 0x0a3d52 : 0x1e3846);
    this._hemiLight.intensity = isCamBelowWave ? 1.25 : 0.95 - storm * 0.35 + this._lightningVal * 0.6;

    // Sky Dome follows camera position so horizon stays infinite
    this._skyMesh.position.copy(this._camera.position);
    this._skyMat.uniforms.uSunDir.value.copy(this._sunDir);
    this._skyMat.uniforms.uTime.value = this._simTime;
    this._skyMat.uniforms.uStormIntensity.value = storm;
    this._skyMat.uniforms.uWindSpeed.value = this.params.windSpeed;
    this._skyMat.uniforms.uWindDir.value.copy(this._windDir);
    this._skyMat.uniforms.uLightning.value = this._lightningVal;
    this._skyMat.uniforms.uUnderwaterFactor.value = this._underwaterFactor;

    // Terrain Shader Uniforms
    this._terrainMat.uniforms.uTime.value = this._simTime;
    this._terrainMat.uniforms.uWaterDepth.value = this.params.waterDepth;
    this._terrainMat.uniforms.uSunDir.value.copy(this._sunDir);
    this._terrainMat.uniforms.uStormIntensity.value = storm;
    this._terrainMat.uniforms.uWaveHeight.value = this.params.waveHeight;
    this._terrainMat.uniforms.uCameraUnderwater.value = isCamBelowWave ? 1.0 : 0.0;

    // Ocean Shader Uniforms
    this._oceanMat.uniforms.uTime.value = this._simTime;
    this._oceanMat.uniforms.uWaterDepth.value = this.params.waterDepth;
    this._oceanMat.uniforms.uWindSpeed.value = this.params.windSpeed;
    this._oceanMat.uniforms.uWindDir.value.copy(this._windDir);
    this._oceanMat.uniforms.uStormIntensity.value = storm;
    this._oceanMat.uniforms.uWaveHeight.value = this.params.waveHeight;
    this._oceanMat.uniforms.uSunDir.value.copy(this._sunDir);
    this._oceanMat.uniforms.uLightning.value = this._lightningVal;
    this._oceanMat.uniforms.uCameraNear.value = this._camera.near;
    this._oceanMat.uniforms.uCameraFar.value = this._camera.far;

    // Wake, Spray, Coastal Props, Underwater God Rays & Debug Overlay
    this._wakeAndSpray.update(dt, bBody, this._boatController.wakeIntensity, this.params.windSpeed, this._underwaterFactor);
    const wakeArr = this._oceanMat.uniforms.uWakePoints.value as THREE.Vector4[];
    for (let i = 0; i < wakeArr.length; i++) {
      wakeArr[i].copy(this._wakeAndSpray.wakeUniforms[i]);
    }

    this._coastalProps.update(this._simTime, this.params.waterDepth, storm, this._underwaterFactor);
    this._underwaterEffects.update(
      this._camera,
      this._simTime,
      dt,
      this._underwaterFactor,
      this._sunDir,
      storm,
      this._windDir,
      this.params.windSpeed,
    );
    this._buoyancyDebug.update(this._world.bodies);

    // 6. Emit HUD telemetry
    if (this._onTelemetry) {
      this._onTelemetry(this._boatController.getTelemetry(), this._fps, isCamBelowWave);
    }
  }

  private updateCamera(dt: number): void {
    const boat = this._boatController.body;
    boat.getForwardWorld(this._boatFwd);
    const smooth = 1.0 - Math.exp(-6.5 * dt);

    if (this.cameraMode === 'follow') {
      const boatYaw = Math.atan2(this._boatFwd.x, this._boatFwd.z);
      const camAzim = boatYaw + Math.PI + this._camYawOffset;
      const horiz = Math.cos(this._camPitch) * this._camDistance;
      const vert = Math.sin(this._camPitch) * this._camDistance;

      const desiredX = boat.position.x + Math.sin(camAzim) * horiz;
      const desiredZ = boat.position.z + Math.cos(camAzim) * horiz;
      let desiredY = boat.position.y + 1.6 + vert;
      // Keep Follow Boat camera above intervening storm swells unless user intentionally pitches down
      if (this._camPitch >= 0.02) {
        const localCamWave = sampleOceanSurface(desiredX, desiredZ, this._simTime, this._waves, this.params.waterDepth);
        desiredY = Math.max(desiredY, localCamWave.height + 2.3);
      }
      this._desiredCamPos.set(desiredX, desiredY, desiredZ);
      this._desiredLook.set(
        boat.position.x + this._boatFwd.x * 3.5,
        boat.position.y + 0.9,
        boat.position.z + this._boatFwd.z * 3.5,
      );
      this._camera.position.lerp(this._desiredCamPos, smooth);
      this._camLookTarget.lerp(this._desiredLook, smooth);
      this._camera.lookAt(this._camLookTarget);
    } else if (this.cameraMode === 'orbit') {
      const horiz = Math.cos(this._orbitPitch) * this._orbitDist;
      const vert = Math.sin(this._orbitPitch) * this._orbitDist;
      this._desiredCamPos.set(
        this._orbitTarget.x + Math.sin(this._orbitYaw) * horiz,
        this._orbitTarget.y + vert,
        this._orbitTarget.z + Math.cos(this._orbitYaw) * horiz,
      );
      this._camera.position.lerp(this._desiredCamPos, 1.0 - Math.exp(-10.0 * dt));
      this._camLookTarget.lerp(this._orbitTarget, 1.0 - Math.exp(-10.0 * dt));
      this._camera.lookAt(this._camLookTarget);
    } else if (this.cameraMode === 'helm') {
      // First-person captain view just behind the helm console
      const helmLocal = new THREE.Vector3(0.16, 1.38, 0.72).applyQuaternion(boat.quaternion);
      const lookLocal = new THREE.Vector3(0.0, 1.05, -14.0).applyQuaternion(boat.quaternion);
      this._camera.position.copy(boat.position).add(helmLocal);
      this._camLookTarget.copy(boat.position).add(lookLocal);
      this._camera.lookAt(this._camLookTarget);
    } else if (this.cameraMode === 'underwater') {
      // Underwater view beneath the boat looking gently upward toward Snell's window & keel
      const yaw = Math.atan2(this._boatFwd.x, this._boatFwd.z) + this._camYawOffset + 0.55;
      const dist = Math.max(6.5, Math.min(20, this._camDistance * 0.72));
      this._desiredCamPos.set(
        boat.position.x + Math.sin(yaw) * dist,
        -4.2 + Math.sin(this._simTime * 0.7) * 0.25,
        boat.position.z + Math.cos(yaw) * dist,
      );
      this._desiredLook.set(
        boat.position.x,
        0.55,
        boat.position.z,
      );
      this._camera.position.lerp(this._desiredCamPos, smooth);
      this._camLookTarget.lerp(this._desiredLook, smooth);
      this._camera.lookAt(this._camLookTarget);
    }
  }

  private render(): void {
    const isUnderwater = this._underwaterFactor > 0.5;

    // -----------------------------------------------------------------------
    // PASS 1: Refraction + Depth Buffer (everything except ocean surface)
    // -----------------------------------------------------------------------
    this._oceanMesh.visible = false;
    this._buoyancyDebug.group.visible = false;
    this._terrainMat.uniforms.uClipPlane.value.set(0, 1, 0, 1000);
    this._renderer.setRenderTarget(this._refractionRT);
    this._renderer.clear(true, true, false);
    this._renderer.render(this._scene, this._camera);

    // -----------------------------------------------------------------------
    // PASS 2: Real-Time Planar Reflection (when camera is above water)
    // -----------------------------------------------------------------------
    if (!isUnderwater) {
      this._reflectionCamera.fov = this._camera.fov;
      this._reflectionCamera.aspect = this._camera.aspect;
      this._reflectionCamera.near = this._camera.near;
      this._reflectionCamera.far = this._camera.far;
      this._reflectionCamera.updateProjectionMatrix();

      // Mirror camera across mean sea level (y = 0)
      this._reflectionCamera.position.set(
        this._camera.position.x,
        -this._camera.position.y,
        this._camera.position.z,
      );
      this._reflectionCamera.up.set(0, 1, 0);
      this._reflectionCamera.lookAt(
        this._camLookTarget.x,
        -this._camLookTarget.y,
        this._camLookTarget.z,
      );

      // Clip submerged seafloor slightly below wave trough so reflection stays crisp
      this._terrainMat.uniforms.uClipPlane.value.set(0, 1, 0, 0.35);
      const prevSprayVis = this._wakeAndSpray.sprayPoints.visible;
      this._wakeAndSpray.sprayPoints.visible = false;
      this._skyMesh.position.copy(this._reflectionCamera.position);

      this._renderer.setRenderTarget(this._reflectionRT);
      this._renderer.clear(true, true, false);
      this._renderer.render(this._scene, this._reflectionCamera);

      // Restore main-pass state
      this._skyMesh.position.copy(this._camera.position);
      this._wakeAndSpray.sprayPoints.visible = prevSprayVis;
      this._terrainMat.uniforms.uClipPlane.value.set(0, 1, 0, 1000);
    }

    // -----------------------------------------------------------------------
    // PASS 3: Main Full-Resolution Beauty Pass
    // -----------------------------------------------------------------------
    this._oceanMesh.visible = true;
    this._buoyancyDebug.group.visible = this.debugBuoyancy;
    this._renderer.setRenderTarget(null);
    this._renderer.render(this._scene, this._camera);
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      this._camera.aspect = w / h;
      this._camera.updateProjectionMatrix();
      this._renderer.setSize(w, h);
      this._reflectionRT.setSize(Math.max(256, Math.floor(w * 0.5)), Math.max(256, Math.floor(h * 0.5)));
      this._refractionRT.setSize(Math.max(256, Math.floor(w * 0.75)), Math.max(256, Math.floor(h * 0.75)));
    });

    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      this._keys.add(e.code);
      if (e.code === 'Space') e.preventDefault();
    });

    window.addEventListener('keyup', (e) => {
      this._keys.delete(e.code);
    });

    this._canvas.addEventListener('pointerdown', (e) => {
      this._isDragging = true;
      this._lastPointerX = e.clientX;
      this._lastPointerY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!this._isDragging) return;
      const dx = e.clientX - this._lastPointerX;
      const dy = e.clientY - this._lastPointerY;
      this._lastPointerX = e.clientX;
      this._lastPointerY = e.clientY;

      if (this.cameraMode === 'orbit') {
        this._orbitYaw -= dx * 0.006;
        // Allow orbiting smoothly beneath the water surface (-0.75 rad) up to overhead (+1.35 rad)
        this._orbitPitch = THREE.MathUtils.clamp(this._orbitPitch + dy * 0.006, -0.78, 1.35);
      } else {
        this._camYawOffset -= dx * 0.006;
        this._camPitch = THREE.MathUtils.clamp(this._camPitch + dy * 0.005, -0.45, 1.15);
      }
    });

    window.addEventListener('pointerup', () => {
      this._isDragging = false;
    });

    this._canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const factor = Math.exp(e.deltaY * 0.001);
        if (this.cameraMode === 'orbit') {
          this._orbitDist = THREE.MathUtils.clamp(this._orbitDist * factor, 6, 95);
        } else {
          this._camDistance = THREE.MathUtils.clamp(this._camDistance * factor, 7, 42);
        }
      },
      { passive: false },
    );
  }
}
