import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  MATERIAL_SPECS,
  createMaterialLibrary,
  evaluateStressColor,
} from './materials.js';
import {
  BAY,
  FLOOR_H,
  BASE_Y,
  COMPONENT_DEFS,
  createStructuralElement,
  StructuralSolver,
} from './structuralSolver.js';
import { PhysicsEngine } from './physicsEngine.js';
import { BUILDING_PRESETS } from './buildings.js';
import { EffectsSystem } from './particles.js';
import { ProceduralAudio } from './audio.js';
import { buildEnvironment } from './environment.js';
import { loadModularGeometries, getGeometryKeyForElement } from './assetLoader.js';

const _tmpColor = new THREE.Color();
const _tmpVec = new THREE.Vector3();
const _tmpVec2 = new THREE.Vector3();

export class StructuralSimulation {
  constructor(canvas, onStatsUpdate) {
    this.canvas = canvas;
    this.onStatsUpdate = onStatsUpdate;

    // Core Three.js rendering stack
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.2,
      450
    );
    this.camera.position.set(20, 15, 22);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.maxPolarAngle = Math.PI * 0.492;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 85;
    this.controls.target.set(0, 8.2, 0);

    // Subsystems
    this.env = buildEnvironment(this.scene, this.renderer);
    this.matLib = createMaterialLibrary();
    this.solver = new StructuralSolver();
    this.physics = new PhysicsEngine();
    this.effects = new EffectsSystem(this.scene);
    this.audio = new ProceduralAudio();
    this.geometries = null;

    // Scene groups
    this.structureGroup = new THREE.Group();
    this.debrisGroup = new THREE.Group();
    this.overlayGroup = new THREE.Group();
    this.scene.add(this.structureGroup, this.debrisGroup, this.overlayGroup);

    // State
    this.currentPresetId = 'tower';
    this.elements = [];
    this.intactPickables = [];
    this.nextElementId = 1;
    this.collapsedCount = 0;

    // Simulation parameters
    this.paused = false;
    this.timeScale = 1.0;
    this.gravity = 9.81;
    this.materialStrength = 1.0;
    this.forceMagnitudeKN = 1400;
    this.seismicIntensity = 0.0; // 0..1
    this.seismicPhase = 0;
    this.vizMode = 'realistic'; // 'realistic' | 'stress' | 'loadpaths'
    this.cameraShakeEnabled = true;
    this.cameraShake = 0;

    // Interactive Tool state
    this.activeTool = 'demolish'; // 'demolish' | 'charge' | 'force' | 'drop' | 'build' | 'inspect'
    this.dropSubMode = 'ball';    // 'ball' | 'block' | 'launch'
    this.buildType = 'column';
    this.buildMaterial = 'concrete';
    this.buildVariant = 'flat';
    this.buildStory = 0;
    this.buildRotY = 0;
    this.buildGhost = null;
    this.buildValidPos = null;

    // Charges queue for sequential controlled demolition
    this.charges = [];
    this.detonationQueue = [];
    this.detonationTimer = 0;

    // Hover & Inspection
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2(-99, -99);
    this.pointerClient = { x: 0, y: 0 };
    this.hoveredElement = null;
    this.inspectedElement = null;
    this.hoverOutline = null;

    // Camera transition animation
    this.camAnim = null;
    this.keysDown = new Set();

    // Performance metrics
    this.fps = 60;
    this.frameTimeMs = 16.6;
    this._fpsFrames = 0;
    this._fpsAccum = 0;
    this._lastTime = performance.now();
    this._statsTimer = 0;
    this._stepOnce = false;

    // Event callbacks for UI
    this.onHoverChange = null;
    this.onInspectChange = null;
    this.onChargesChange = null;
    this.onEventLog = null;

    this._setupPhysicsCallbacks();
    this._setupHoverOutline();
    this._bindEvents();
  }

  async init() {
    this.geometries = await loadModularGeometries();
    this._rebuildBuildGhost();
    this.loadPreset('tower');
    this._animate();
  }

  _setupHoverOutline() {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.72,
      depthTest: false,
    });
    this.hoverOutline = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat);
    this.hoverOutline.visible = false;
    this.hoverOutline.renderOrder = 20;
    this.overlayGroup.add(this.hoverOutline);
  }

  _setupPhysicsCallbacks() {
    // 1. Secondary Impact: Falling rigid body or wrecking ball hits an INTACT element!
    this.physics.onImpactIntact = (body, el, impulseKN, impactPoint, normal, impactSpeed) => {
      if (el.state !== 'intact') return false;
      const mat = MATERIAL_SPECS[el.material];
      const def = COMPONENT_DEFS[el.type];
      const effStrength = this.materialStrength;

      // Kinetic energy & momentum transfer scaled to structural resistance
      const keKJ = 0.5 * body.mass * impactSpeed * impactSpeed / 1000.0;
      const resistance =
        (def.baseAxialKN * 0.45 + def.baseShearKN * 0.55) *
        mat.compressiveCap *
        effStrength;

      // Impact force amplification for heavy projectiles & falling slabs
      const totalShockKN = impulseKN * 1.35 + keKJ * 2.2;
      const damageRatio = totalShockKN / Math.max(40, resistance * 1.45);

      // Inject dynamic load into structural solver (causes neighboring columns/beams to feel the blow!)
      _tmpVec.copy(normal).negate();
      this.solver.applyImpactLoad(el, totalShockKN, _tmpVec, damageRatio * 0.85);

      // Visual & audio hit feedback
      this.audio.playImpact(el.material, impactSpeed);
      if (el.material === 'steel' || body.material === 'steel') {
        this.effects.emitSparks(impactPoint, Math.min(28, Math.ceil(impactSpeed * 2.5)), {
          speed: Math.min(12, impactSpeed * 0.9),
        });
      }
      this.effects.emitDust(impactPoint, Math.min(16, Math.ceil(impactSpeed * 1.4)), {
        color: mat.dustColor,
        spread: 0.8,
        speed: 2.6,
        size: 1.6,
      });

      if (impactSpeed > 6.5 && body.mass > 1500) {
        this._addCameraShake(Math.min(0.45, (body.mass * impactSpeed) / 140000));
      }

      // Immediate punch-through fracture if impact overwhelms local resistance!
      // Windows shatter almost effortlessly on any falling debris strike!
      if (
        (el.type === 'window' && impactSpeed > 1.8) ||
        damageRatio >= 0.92 ||
        el.integrity <= 0.05
      ) {
        this.fractureElement(el, body.vel.clone().multiplyScalar(0.35), 'IMPACT SHATTER');
        return true; // Body punches right through!
      }
      return false;
    };

    // 2. Heavy Debris slams the ground concrete pad
    this.physics.onGroundImpact = (body, hitPoint, impactSpeed, impulse) => {
      if (impactSpeed < 2.6) return;
      const mat = MATERIAL_SPECS[body.material] || MATERIAL_SPECS.concrete;
      const isHero = body.kind === 'structural' || body.kind === 'projectile';
      const dustCount = isHero
        ? Math.min(24, Math.ceil(impactSpeed * 2.4))
        : Math.min(5, Math.ceil(impactSpeed * 0.4));
      if (dustCount > 0) {
        this.effects.emitDust(hitPoint, dustCount, {
          color: mat.dustColor,
          spread: isHero ? 1.7 : 0.45,
          speed: Math.min(6.5, impactSpeed * 0.48),
          size: isHero ? 2.5 : 1.1,
          life: isHero ? 4.2 : 1.8,
          opacity: isHero ? 0.55 : 0.32,
        });
      }
      if (isHero) {
        this.audio.playImpact(body.material, impactSpeed);
        if (body.material === 'steel') {
          this.effects.emitSparks(hitPoint, 12, { speed: 6 });
        }
        if (body.mass > 2200 && impactSpeed > 5.0) {
          this._addCameraShake(Math.min(0.5, (body.mass * impactSpeed) / 160000));
        }
      }
    };

    // 3. Secondary Shattering: Heavy falling structural slab/wall/column hits ground or lower floor hard!
    this.physics.onSecondaryShatter = (body, hitPoint, impactSpeed) => {
      this._spawnMaterialDebris(
        body.pos,
        body.quat,
        body.halfExtents,
        body.material,
        body.structuralType || 'floor',
        body.vel.clone().multiplyScalar(0.42),
        1.15
      );
      this.audio.playFracture(body.material, Math.min(1.0, impactSpeed / 10));
      this._addCameraShake(Math.min(0.45, impactSpeed * 0.032));
    };
  }

  _addCameraShake(amount) {
    if (!this.cameraShakeEnabled) return;
    this.cameraShake = Math.min(0.85, this.cameraShake + amount);
  }

  _bindEvents() {
    window.addEventListener('resize', () => this._onResize());

    let downX = 0;
    let downY = 0;
    let downBtn = -1;

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlock();
      downX = e.clientX;
      downY = e.clientY;
      downBtn = e.button;
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.pointerClient.x = e.clientX;
      this.pointerClient.y = e.clientY;
      this._updateHover();
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.hoveredElement = null;
      this.hoverOutline.visible = false;
      if (this.buildGhost) this.buildGhost.visible = false;
      if (this.onHoverChange) this.onHoverChange(null, this.pointerClient);
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (e.button !== 0 || downBtn !== 0) return;
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return; // User was orbiting camera!
      this._handleLeftClick();
    });

    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      const k = e.key.toLowerCase();
      this.keysDown.add(k);

      if (k === '1') this.setTool('demolish');
      else if (k === '2') this.setTool('charge');
      else if (k === '3') this.setTool('force');
      else if (k === '4') this.setTool('drop');
      else if (k === '5') this.setTool('build');
      else if (k === '6') this.setTool('inspect');
      else if (k === ' ') {
        e.preventDefault();
        if (this.charges.length > 0 && this.activeTool === 'charge') {
          this.detonateAllCharges();
        } else {
          this.togglePause();
        }
      } else if (k === 'r') {
        if (this.activeTool === 'build') {
          this.rotateBuildGhost();
        } else {
          this.resetBuilding();
        }
      } else if (k === 'v') {
        const order = ['realistic', 'stress', 'loadpaths'];
        this.setVizMode(order[(order.indexOf(this.vizMode) + 1) % order.length]);
      } else if (k === '[' && this.activeTool === 'build') {
        this.setBuildStory(Math.max(0, this.buildStory - 1));
      } else if (k === ']' && this.activeTool === 'build') {
        this.setBuildStory(Math.min(7, this.buildStory + 1));
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keysDown.delete(e.key.toLowerCase());
    });
  }

  _onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // ===========================================================================
  // BUILDING LOADING, INSTANTIATION & RESET
  // ===========================================================================

  loadPreset(presetId) {
    const preset = BUILDING_PRESETS[presetId] || BUILDING_PRESETS.tower;
    this.currentPresetId = preset.id;
    this._clearWorld();

    const specs = preset.build();
    for (const s of specs) {
      this._spawnStructuralElement(s, false);
    }

    this.solver.setElements(this.elements);
    this.solver.gravity = this.gravity;
    this.solver.materialStrength = this.materialStrength;
    // Initial steady-state equilibrium solve (several passes so smoothStress starts converged!)
    for (let i = 0; i < 4; i++) {
      this.solver.solve(0.016);
    }
    for (const el of this.elements) {
      el.smoothStress = el.stressRatio;
      el.smoothDeflection.copy(el.deflection);
    }
    this._syncAllVisuals(0.016);

    this.animateCameraTo(preset.cameraPos, preset.cameraTarget);
    if (this.onEventLog) {
      this.onEventLog(`Loaded ${preset.name} (${this.elements.length} modular components)`);
    }
    this._emitStatsNow();
  }

  resetBuilding() {
    this.loadPreset(this.currentPresetId);
  }

  _clearWorld() {
    // Clean structural meshes
    for (const el of this.elements) {
      if (el.mesh) {
        this.structureGroup.remove(el.mesh);
        if (el.mesh.material && el.mesh.material !== this.matLib.shared.mullion) {
          el.mesh.material.dispose();
        }
      }
      if (el.windowFrameMesh) {
        this.structureGroup.remove(el.windowFrameMesh);
      }
      if (el.chargeMesh) {
        this.overlayGroup.remove(el.chargeMesh);
      }
    }
    // Clean debris meshes
    for (const b of this.physics.bodies) {
      this._removeBodyMeshes(b);
    }

    this.elements = [];
    this.intactPickables = [];
    this.charges = [];
    this.detonationQueue = [];
    this.nextElementId = 1;
    this.collapsedCount = 0;
    this.hoveredElement = null;
    this.inspectedElement = null;
    this.hoverOutline.visible = false;
    this.physics.clear();
    this.effects.clear();
    if (this.onChargesChange) this.onChargesChange(0);
    if (this.onInspectChange) this.onInspectChange(null);
  }

  _removeBodyMeshes(b) {
    if (b.mesh) {
      this.debrisGroup.remove(b.mesh);
      // Dispose per-element cloned material if it came from a detached intact structure
      if (b.kind === 'structural' && b.mesh.material && !Object.values(this.matLib.shared).includes(b.mesh.material)) {
        b.mesh.material.dispose();
      }
    }
    if (b.extraMesh) {
      this.debrisGroup.remove(b.extraMesh);
    }
  }

  _spawnStructuralElement(spec, connectLive = true) {
    const el = createStructuralElement(spec, this.nextElementId++);
    const geoKey = getGeometryKeyForElement(el.type, el.material, el.variant);
    const geo = this.geometries[geoKey] || this.geometries.column_concrete;

    const matKey = el.type === 'hvac' ? 'hvac' : el.material;
    const mat = this.matLib.createComponentMaterial(matKey);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(el.pos);
    mesh.quaternion.copy(el.quat);
    mesh.castShadow = el.type !== 'window';
    mesh.receiveShadow = true;
    mesh.userData.element = el;
    this.structureGroup.add(mesh);
    el.mesh = mesh;
    this.intactPickables.push(mesh);

    // Pair architectural aluminum mullion frame with every curtain window glass pane!
    if (el.type === 'window' && this.geometries.window_frame) {
      const frameMat = this.matLib.shared.mullion;
      const frameMesh = new THREE.Mesh(this.geometries.window_frame, frameMat);
      frameMesh.position.copy(el.pos);
      frameMesh.quaternion.copy(el.quat);
      frameMesh.castShadow = true;
      frameMesh.receiveShadow = true;
      frameMesh.userData.element = el;
      this.structureGroup.add(frameMesh);
      el.windowFrameMesh = frameMesh;
      this.intactPickables.push(frameMesh);
    }

    if (connectLive) {
      this.solver.addElement(el);
    } else {
      this.elements.push(el);
    }
    return el;
  }

  // ===========================================================================
  // FRACTURE, DETACHMENT & MATERIAL-SPECIFIC DEBRIS SPAWNING
  // ===========================================================================

  /**
   * Surgically removes or shatters an element due to overstress, impact, explosion, or user tool.
   */
  fractureElement(el, extraVel = null, reason = 'FRACTURED', silentRemove = false) {
    if (!el || el.state !== 'intact') return;

    el.state = silentRemove ? 'removed' : 'fractured';
    el.failureMode = reason;
    this.collapsedCount++;
    this.solver.disconnectElement(el);
    this._clearChargeOn(el);
    this._detachPickables(el);

    if (this.inspectedElement === el) {
      this.inspectedElement = null;
      if (this.onInspectChange) this.onInspectChange(null);
    }

    if (el.mesh) {
      this.structureGroup.remove(el.mesh);
      if (el.mesh.material) el.mesh.material.dispose();
      el.mesh = null;
    }
    if (el.windowFrameMesh) {
      this.structureGroup.remove(el.windowFrameMesh);
      // When glass shatters from collapse/impact, drop the bent aluminum mullion frame as physics debris!
      if (!silentRemove) {
        const frameDebris = new THREE.Mesh(
          this.geometries.window_frame,
          this.matLib.shared.mullion
        );
        frameDebris.position.copy(el.pos);
        frameDebris.quaternion.copy(el.quat);
        frameDebris.castShadow = true;
        this.debrisGroup.add(frameDebris);
        this.physics.addBody({
          kind: 'debris',
          material: 'steel',
          pos: el.pos,
          quat: el.quat,
          halfExtents: el.localHalfExtents,
          mass: 110,
          vel: extraVel
            ? extraVel.clone()
            : new THREE.Vector3((Math.random() - 0.5) * 2.5, 0.5, (Math.random() - 0.5) * 2.5),
          angVel: new THREE.Vector3(
            (Math.random() - 0.5) * 3,
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 3
          ),
          mesh: frameDebris,
        });
      }
      el.windowFrameMesh = null;
    }

    if (!silentRemove) {
      this._spawnMaterialDebris(
        el.pos,
        el.quat,
        el.localHalfExtents,
        el.material,
        el.type,
        extraVel || new THREE.Vector3(),
        1.0
      );
      this.audio.playFracture(el.material, 0.85);
    }
  }

  /**
   * Transitions an unsupported / disconnected structural component into a live falling
   * rigid body (retaining its full Blender mesh!) with realistic hinge torque around
   * its last surviving support direction — and secondary shattering upon high-speed impact!
   */
  detachElementAsFallingBody(el) {
    if (!el || el.state !== 'intact') return;

    // Fragile windows always shatter explosively when their bay loses structural support!
    if (el.type === 'window') {
      this.fractureElement(el, new THREE.Vector3((Math.random() - 0.5) * 2, -0.5, (Math.random() - 0.5) * 2), 'UNSUPPORTED SHATTER');
      return;
    }

    el.state = 'falling';
    this.collapsedCount++;
    this.solver.disconnectElement(el);
    this._clearChargeOn(el);
    this._detachPickables(el);

    if (this.inspectedElement === el) {
      this.inspectedElement = null;
      if (this.onInspectChange) this.onInspectChange(null);
    }

    const mesh = el.mesh;
    if (!mesh) return;

    // Move mesh from static structure group to dynamic debris physics group
    this.structureGroup.remove(mesh);
    this.debrisGroup.add(mesh);
    // Reset heatmap tint back to natural weathered material when falling (or keep stress hint subtle)
    if (this.vizMode === 'loadpaths') {
      mesh.material.transparent = false;
      mesh.material.opacity = 1.0;
    }
    el.mesh = null;

    // Compute physically convincing initial tipping angular velocity from last support eccentricity!
    // Torque = r_com_from_support x gravity
    const rFromSupport = _tmpVec.copy(el.lastSupportDir).negate();
    const down = _tmpVec2.set(0, -1, 0);
    const tipAxis = new THREE.Vector3().crossVectors(rFromSupport, down);
    if (tipAxis.lengthSq() < 0.01) {
      tipAxis.set((Math.random() - 0.5), 0, (Math.random() - 0.5));
    }
    tipAxis.normalize().multiplyScalar(0.55 + Math.random() * 0.65);

    const initVel = new THREE.Vector3(
      rFromSupport.x * 0.6 + (Math.random() - 0.5) * 0.5,
      -0.4,
      rFromSupport.z * 0.6 + (Math.random() - 0.5) * 0.5
    );

    const shatterThreshold =
      el.material === 'concrete'
        ? 5.0
        : el.material === 'wood'
        ? 6.5
        : el.material === 'steel'
        ? 11.5
        : 3.0;

    this.physics.addBody({
      kind: 'structural',
      structuralType: el.type,
      material: el.material,
      shape: 'box',
      pos: el.pos,
      quat: el.quat,
      vel: initVel,
      angVel: tipAxis,
      mass: el.mass,
      halfExtents: el.localHalfExtents,
      canShatter: el.type !== 'foundation',
      shatterThreshold,
      mesh,
    });

    // Dust puff at detached joints
    const matSpec = MATERIAL_SPECS[el.material];
    this.effects.emitDust(el.pos, 7, {
      color: matSpec.dustColor,
      spread: Math.max(el.localHalfExtents.x, el.localHalfExtents.z) * 0.7,
      speed: 2.2,
      size: 1.8,
      opacity: 0.42,
    });
    if (el.material === 'steel') {
      this.effects.emitSparks(el.pos, 10, { speed: 5.5 });
    }
    this.audio.playFracture(el.material, 0.55);
  }

  _detachPickables(el) {
    if (el.mesh) {
      const idx = this.intactPickables.indexOf(el.mesh);
      if (idx !== -1) this.intactPickables.splice(idx, 1);
    }
    if (el.windowFrameMesh) {
      const idx = this.intactPickables.indexOf(el.windowFrameMesh);
      if (idx !== -1) this.intactPickables.splice(idx, 1);
    }
  }

  /**
   * Spawns material-authentic sculpted Blender fracture debris + particles:
   *  - Concrete: angular rubble chunks + bent steel rebar + dense dust clouds
   *  - Steel: twisted broken I-beam sections + hot spark shower
   *  - Wood: jagged fibrous timber splinters + sawdust clouds
   *  - Glass: sharp sparkling translucent shards + crystalline glint burst
   */
  _spawnMaterialDebris(center, quat, halfExtents, material, type, baseVel, intensity = 1.0) {
    const matSpec = MATERIAL_SPECS[material] || MATERIAL_SPECS.concrete;
    const span = Math.max(halfExtents.x, halfExtents.y, halfExtents.z);
    const localOffset = new THREE.Vector3();

    if (material === 'glass') {
      const count = Math.round(11 * intensity);
      for (let i = 0; i < count; i++) {
        localOffset.set(
          (Math.random() - 0.5) * halfExtents.x * 1.8,
          (Math.random() - 0.5) * halfExtents.y * 1.8,
          (Math.random() - 0.5) * 0.25
        ).applyQuaternion(quat);
        const pos = center.clone().add(localOffset);
        const s = 0.55 + Math.random() * 0.9;
        const mesh = new THREE.Mesh(this.geometries.debris_glass, this.matLib.shared.debrisGlass);
        mesh.scale.set(s, s, s);
        mesh.position.copy(pos);
        this.debrisGroup.add(mesh);

        const vel = baseVel.clone().add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 7.5,
            Math.random() * 3.5 + 0.5,
            (Math.random() - 0.5) * 7.5
          )
        );
        this.physics.addBody({
          kind: 'debris',
          material: 'glass',
          pos,
          quat: new THREE.Quaternion().setFromEuler(
            new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)
          ),
          vel,
          angVel: new THREE.Vector3(
            (Math.random() - 0.5) * 14,
            (Math.random() - 0.5) * 14,
            (Math.random() - 0.5) * 14
          ),
          mass: 18,
          halfExtents: new THREE.Vector3(0.24 * s, 0.04, 0.22 * s),
          mesh,
        });
      }
      // Sparkling bright glass glint burst
      this.effects.emitSparks(center, 18, { color: 0xcff5ff, speed: 6.5, size: 0.26 });
      this.effects.emitDust(center, 8, { color: 0xe6f7ff, spread: 1.2, speed: 2.4, size: 1.4, opacity: 0.24, life: 1.5 });
      return;
    }

    if (material === 'steel') {
      // Twisted broken steel I-beam sections + weld snap spark shower
      const count = type === 'floor' || type === 'roof' ? 4 : 3;
      for (let i = 0; i < count; i++) {
        const t = (i / Math.max(1, count - 1) - 0.5) * 1.4;
        localOffset.set(
          t * halfExtents.x,
          (Math.random() - 0.5) * halfExtents.y * 0.9,
          (Math.random() - 0.5) * halfExtents.z * 0.9
        ).applyQuaternion(quat);
        const pos = center.clone().add(localOffset);
        const scaleX = 0.75 + Math.random() * 0.65;
        const mesh = new THREE.Mesh(this.geometries.debris_steel, this.matLib.shared.debrisSteel);
        mesh.scale.set(scaleX, 0.95, 0.95);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.position.copy(pos);
        this.debrisGroup.add(mesh);

        const vel = baseVel.clone().add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 5.2,
            Math.random() * 2.8 + 0.6,
            (Math.random() - 0.5) * 5.2
          )
        );
        this.physics.addBody({
          kind: 'debris',
          material: 'steel',
          pos,
          quat: quat.clone(),
          vel,
          angVel: new THREE.Vector3(
            (Math.random() - 0.5) * 6,
            (Math.random() - 0.5) * 6,
            (Math.random() - 0.5) * 6
          ),
          mass: 240,
          halfExtents: new THREE.Vector3(0.58 * scaleX, 0.16, 0.15),
          mesh,
        });
      }
      this.effects.emitSparks(center, 34, { color: 0xffb347, speed: 9.5, size: 0.42 });
      this.effects.emitDust(center, 10, { color: 0x6c757e, spread: span * 0.6, speed: 2.8, size: 1.9, opacity: 0.36 });
      return;
    }

    if (material === 'wood') {
      // Jagged elongated fibrous timber splinters + warm sawdust plume
      const count = type === 'floor' || type === 'roof' || type === 'wall' ? 7 : 5;
      for (let i = 0; i < count; i++) {
        localOffset.set(
          (Math.random() - 0.5) * halfExtents.x * 1.6,
          (Math.random() - 0.5) * halfExtents.y * 1.4,
          (Math.random() - 0.5) * halfExtents.z * 1.6
        ).applyQuaternion(quat);
        const pos = center.clone().add(localOffset);
        const sx = 0.75 + Math.random() * 0.95;
        const sy = 0.8 + Math.random() * 0.65;
        const mesh = new THREE.Mesh(this.geometries.debris_wood, this.matLib.shared.debrisWood);
        mesh.scale.set(sx, sy, sy);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.position.copy(pos);
        this.debrisGroup.add(mesh);

        const vel = baseVel.clone().add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 6.5,
            Math.random() * 3.6 + 0.8,
            (Math.random() - 0.5) * 6.5
          )
        );
        this.physics.addBody({
          kind: 'debris',
          material: 'wood',
          pos,
          quat: new THREE.Quaternion().setFromEuler(
            new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)
          ),
          vel,
          angVel: new THREE.Vector3(
            (Math.random() - 0.5) * 9,
            (Math.random() - 0.5) * 9,
            (Math.random() - 0.5) * 9
          ),
          mass: 55,
          halfExtents: new THREE.Vector3(0.60 * sx, 0.08 * sy, 0.11 * sy),
          mesh,
        });
      }
      this.effects.emitDust(center, 16, {
        color: matSpec.dustColor,
        spread: span * 0.75,
        speed: 3.4,
        size: 2.1,
        opacity: 0.44,
        life: 2.8,
      });
      return;
    }

    // CONCRETE (default): Angular sculpted concrete chunks + exposed bent rebar + billowing concrete dust!
    const chunkGeos = [
      this.geometries.debris_concrete_a,
      this.geometries.debris_concrete_b,
      this.geometries.debris_concrete_c,
    ];
    const count = type === 'floor' || type === 'wall' ? 7 : 5;
    for (let i = 0; i < count; i++) {
      localOffset.set(
        (Math.random() - 0.5) * halfExtents.x * 1.65,
        (Math.random() - 0.5) * halfExtents.y * 1.45,
        (Math.random() - 0.5) * halfExtents.z * 1.65
      ).applyQuaternion(quat);
      const pos = center.clone().add(localOffset);
      const geo = chunkGeos[i % chunkGeos.length];
      const s = (type === 'floor' || type === 'wall' ? 0.65 : 0.48) + Math.random() * 0.58;
      const mesh = new THREE.Mesh(geo, this.matLib.shared.debrisConcrete);
      mesh.scale.set(s, s * (0.75 + Math.random() * 0.4), s);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.copy(pos);
      this.debrisGroup.add(mesh);

      const vel = baseVel.clone().add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 5.8,
          Math.random() * 3.0 + 0.5,
          (Math.random() - 0.5) * 5.8
        )
      );
      this.physics.addBody({
        kind: 'debris',
        material: 'concrete',
        pos,
        quat: new THREE.Quaternion().setFromEuler(
          new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)
        ),
        vel,
        angVel: new THREE.Vector3(
          (Math.random() - 0.5) * 7.5,
          (Math.random() - 0.5) * 7.5,
          (Math.random() - 0.5) * 7.5
        ),
        mass: Math.round(140 * s * s * s),
        halfExtents: new THREE.Vector3(0.42 * s, 0.32 * s, 0.38 * s),
        mesh,
      });
    }

    // Exposed bent rebar rod bursting out of reinforced concrete fracture!
    if (this.geometries.debris_rebar) {
      const rebarMesh = new THREE.Mesh(this.geometries.debris_rebar, this.matLib.shared.rebar);
      rebarMesh.position.copy(center);
      rebarMesh.castShadow = true;
      this.debrisGroup.add(rebarMesh);
      this.physics.addBody({
        kind: 'debris',
        material: 'steel',
        pos: center,
        quat: new THREE.Quaternion().setFromEuler(
          new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)
        ),
        vel: baseVel.clone().add(new THREE.Vector3((Math.random() - 0.5) * 5, 2.2, (Math.random() - 0.5) * 5)),
        angVel: new THREE.Vector3(5, -4, 6),
        mass: 42,
        halfExtents: new THREE.Vector3(0.55, 0.08, 0.08),
        mesh: rebarMesh,
      });
    }

    // Dense billowing beige-grey concrete demolition dust cloud!
    this.effects.emitDust(center, Math.round(22 * intensity), {
      color: matSpec.dustColor,
      spread: Math.max(0.9, span * 0.8),
      speed: 3.4,
      size: 2.6,
      opacity: 0.56,
      life: 4.2,
    });
  }

  // ===========================================================================
  // INTERACTIVE TOOLS (Demolish, Charges, Force, Drop/Launch, Build, Inspect)
  // ===========================================================================

  setTool(toolId) {
    this.activeTool = toolId;
    if (this.buildGhost) {
      this.buildGhost.visible = toolId === 'build';
    }
    this._updateHover();
    if (this.onToolChange) this.onToolChange(toolId);
  }

  setDropSubMode(sub) {
    this.dropSubMode = sub;
  }

  setBuildConfig(type, material, variant = 'flat') {
    this.buildType = type;
    if (type === 'window') this.buildMaterial = 'glass';
    else if (type === 'foundation') this.buildMaterial = 'concrete';
    else if (type === 'hvac') this.buildMaterial = 'steel';
    else this.buildMaterial = material;
    this.buildVariant = variant;
    this._rebuildBuildGhost();
  }

  setBuildStory(story) {
    this.buildStory = Math.max(0, Math.min(7, story));
    if (this.onBuildStateChange) this.onBuildStateChange();
  }

  rotateBuildGhost() {
    this.buildRotY = (this.buildRotY + Math.PI * 0.5) % (Math.PI * 2);
    if (this.buildGhost) this.buildGhost.rotation.y = this.buildRotY;
  }

  _rebuildBuildGhost() {
    if (!this.geometries) return;
    if (this.buildGhost) {
      this.overlayGroup.remove(this.buildGhost);
      this.buildGhost.material.dispose();
    }
    const key = getGeometryKeyForElement(this.buildType, this.buildMaterial, this.buildVariant);
    const geo = this.geometries[key] || this.geometries.column_concrete;
    const mat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.48,
      wireframe: false,
      depthWrite: false,
    });
    this.buildGhost = new THREE.Mesh(geo, mat);
    this.buildGhost.rotation.y = this.buildRotY;
    this.buildGhost.visible = false;
    this.buildGhost.renderOrder = 15;
    this.overlayGroup.add(this.buildGhost);
  }

  _updateHover() {
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    if (this.activeTool === 'build') {
      this.hoveredElement = null;
      this.hoverOutline.visible = false;
      this._updateBuildPreview();
      if (this.onHoverChange) this.onHoverChange(null, this.pointerClient);
      return;
    }

    if (this.buildGhost) this.buildGhost.visible = false;

    const hits = this.raycaster.intersectObjects(this.intactPickables, false);
    if (hits.length > 0) {
      const el = hits[0].object.userData.element;
      if (el && el.state === 'intact') {
        this.hoveredElement = el;
        this.hoverOutline.visible = true;
        this.hoverOutline.position.copy(el.pos);
        this.hoverOutline.quaternion.copy(el.quat);
        this.hoverOutline.scale.set(
          el.localHalfExtents.x * 2.04,
          el.localHalfExtents.y * 2.04,
          el.localHalfExtents.z * 2.04
        );
        const toolColors = {
          demolish: 0xf43f5e,
          charge: 0xf97316,
          force: 0xfbbf24,
          drop: 0x38bdf8,
          inspect: 0x22d3ee,
        };
        this.hoverOutline.material.color.setHex(toolColors[this.activeTool] || 0x38bdf8);
        if (this.onHoverChange) this.onHoverChange(el, this.pointerClient);
        return;
      }
    }

    this.hoveredElement = null;
    this.hoverOutline.visible = false;
    if (this.onHoverChange) this.onHoverChange(null, this.pointerClient);
  }

  _updateBuildPreview() {
    if (!this.buildGhost) return;
    // Raycast against horizontal build plane at current story elevation
    const storyY =
      this.buildType === 'foundation'
        ? BASE_Y * 0.5
        : BASE_Y + this.buildStory * FLOOR_H;
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -storyY);
    const pt = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(plane, pt)) {
      this.buildGhost.visible = false;
      this.buildValidPos = null;
      return;
    }
    if (Math.abs(pt.x) > 14 || Math.abs(pt.z) > 12) {
      this.buildGhost.visible = false;
      this.buildValidPos = null;
      return;
    }

    // Snap cleanly to our 4.0m architectural structural bay grid (offset by 0.5 bay in X to match preset grid [-1.5,-0.5,0.5,1.5])
    const snapColX = (v) => Math.round(v / BAY - 0.5) * BAY + BAY * 0.5;
    const snapColZ = (v) => Math.round(v / BAY) * BAY;
    const snapBayX = (v) => Math.round(v / BAY) * BAY;
    const snapBayZ = (v) => Math.round(v / BAY - 0.5) * BAY + BAY * 0.5;

    const rotZ = Math.abs(Math.sin(this.buildRotY)) > 0.5;
    let sx, sy, sz;

    switch (this.buildType) {
      case 'foundation':
        sx = snapColX(pt.x);
        sy = BASE_Y * 0.5;
        sz = snapColZ(pt.z);
        break;
      case 'column':
        sx = snapColX(pt.x);
        sy = BASE_Y + (this.buildStory + 0.5) * FLOOR_H;
        sz = snapColZ(pt.z);
        break;
      case 'beam':
        sx = rotZ ? snapColX(pt.x) : snapBayX(pt.x);
        sy = BASE_Y + (this.buildStory + 1) * FLOOR_H - 0.16;
        sz = rotZ ? snapBayZ(pt.z) : snapColZ(pt.z);
        break;
      case 'wall':
      case 'window':
        sx = rotZ ? snapColX(pt.x) : snapBayX(pt.x);
        sy = BASE_Y + (this.buildStory + 0.5) * FLOOR_H;
        sz = rotZ ? snapBayZ(pt.z) : snapColZ(pt.z);
        break;
      case 'floor':
        sx = snapBayX(pt.x);
        sy = BASE_Y + (this.buildStory + 1) * FLOOR_H;
        sz = snapBayZ(pt.z);
        break;
      case 'stair':
        sx = snapBayX(pt.x);
        sy = BASE_Y + (this.buildStory + 0.5) * FLOOR_H;
        sz = snapBayZ(pt.z);
        break;
      case 'roof':
        sx = snapBayX(pt.x);
        sy =
          BASE_Y +
          (this.buildStory + 1) * FLOOR_H +
          (this.buildVariant === 'pitched' ? 0.56 : 0.24);
        sz = snapBayZ(pt.z);
        break;
      case 'hvac':
        sx = snapBayX(pt.x);
        sy = BASE_Y + (this.buildStory + 1) * FLOOR_H + 1.02;
        sz = snapBayZ(pt.z);
        break;
      default:
        sx = snapColX(pt.x);
        sy = storyY;
        sz = snapColZ(pt.z);
    }

    this.buildGhost.position.set(sx, sy, sz);
    this.buildGhost.rotation.y = this.buildRotY;
    this.buildGhost.visible = true;
    this.buildValidPos = { x: sx, y: sy, z: sz };
  }

  _handleLeftClick() {
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    // BUILD TOOL
    if (this.activeTool === 'build') {
      if (!this.buildValidPos) return;
      const { x, y, z } = this.buildValidPos;
      // Avoid exact duplicate overlapping same type
      const dup = this.elements.find(
        (e) =>
          e.state === 'intact' &&
          e.type === this.buildType &&
          Math.abs(e.restPos.x - x) < 0.4 &&
          Math.abs(e.restPos.y - y) < 0.4 &&
          Math.abs(e.restPos.z - z) < 0.4
      );
      if (dup) return;

      const el = this._spawnStructuralElement(
        {
          type: this.buildType,
          material: this.buildMaterial,
          variant: this.buildVariant,
          x,
          y,
          z,
          rotY: this.buildRotY,
        },
        true
      );
      this.audio.playPlace();
      this.effects.emitDust(el.pos, 6, { color: 0x34d399, spread: 0.6, speed: 1.5, size: 1.0, life: 0.9, opacity: 0.3 });
      if (this.onEventLog) {
        this.onEventLog(`Built ${COMPONENT_DEFS[el.type].label} (${MATERIAL_SPECS[el.material].shortName}) on Level ${this.buildStory + 1}`);
      }
      return;
    }

    // DROP / LAUNCH HEAVY OBJECT TOOL
    if (this.activeTool === 'drop') {
      const hits = this.raycaster.intersectObjects([...this.intactPickables, this.env.ground], false);
      if (hits.length === 0) return;
      const targetPt = hits[0].point.clone();

      if (this.dropSubMode === 'launch') {
        this._launchWreckingProjectile(targetPt);
      } else {
        this._dropHeavyPayload(targetPt, this.dropSubMode);
      }
      return;
    }

    // Remaining tools act on hovered intact structural component
    const hits = this.raycaster.intersectObjects(this.intactPickables, false);
    if (hits.length === 0) return;
    const hit = hits[0];
    const el = hit.object.userData.element;
    if (!el || el.state !== 'intact') return;

    if (this.activeTool === 'demolish') {
      // Surgically remove/shatter the clicked component!
      const push = this.raycaster.ray.direction.clone().multiplyScalar(2.4);
      this.fractureElement(el, push, 'REMOVED BY USER', false);
      if (this.onEventLog) {
        this.onEventLog(`Demolished ${COMPONENT_DEFS[el.type].label} (#${el.id}) — recalculating load paths`);
      }
    } else if (this.activeTool === 'charge') {
      this._toggleChargeOn(el, hit.point);
    } else if (this.activeTool === 'force') {
      this._applyForceBlast(el, hit.point, this.raycaster.ray.direction);
    } else if (this.activeTool === 'inspect') {
      this.inspectedElement = el;
      if (this.onInspectChange) this.onInspectChange(el);
    }
  }

  _toggleChargeOn(el, hitPoint) {
    if (el.hasCharge) {
      this._clearChargeOn(el);
      return;
    }
    el.hasCharge = true;
    const chargeGroup = new THREE.Group();
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.24, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4, metalness: 0.2 })
    );
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffdd33 })
    );
    led.position.set(0, 0.14, 0.08);
    chargeGroup.add(pack, led);
    chargeGroup.position.copy(hitPoint).lerp(el.pos, 0.25);
    chargeGroup.userData.led = led;
    this.overlayGroup.add(chargeGroup);

    el.chargeMesh = chargeGroup;
    this.charges.push(el);
    this.audio.playPlace();
    if (this.onChargesChange) this.onChargesChange(this.charges.length);
  }

  _clearChargeOn(el) {
    if (!el.hasCharge) return;
    el.hasCharge = false;
    if (el.chargeMesh) {
      this.overlayGroup.remove(el.chargeMesh);
      el.chargeMesh = null;
    }
    const idx = this.charges.indexOf(el);
    if (idx !== -1) this.charges.splice(idx, 1);
    if (this.onChargesChange) this.onChargesChange(this.charges.length);
  }

  clearAllCharges() {
    const copy = [...this.charges];
    for (const el of copy) this._clearChargeOn(el);
  }

  detonateAllCharges() {
    if (this.charges.length === 0) return;
    // Queue staggered controlled-demolition micro-delays (110ms per charge!)
    this.detonationQueue = [...this.charges];
    this.detonationTimer = 0;
    if (this.onEventLog) {
      this.onEventLog(`Detonating ${this.detonationQueue.length} sequential demolition charges!`);
    }
  }

  _detonateSingleElement(el) {
    if (!el || el.state !== 'intact') return;
    const center = el.pos.clone();
    this._clearChargeOn(el);
    this.audio.playExplosion();
    this.effects.emitShockwave(center, 7.2, 0xff7b29, true);
    this.effects.emitSparks(center, 42, { color: 0xffaa33, speed: 12.5, size: 0.55 });
    this.effects.emitDust(center, 28, { color: 0xb8b0a4, spread: 1.8, speed: 5.5, size: 3.1, life: 4.8, opacity: 0.65 });
    this._addCameraShake(0.55);

    // Fracture target directly
    this.fractureElement(el, new THREE.Vector3((Math.random() - 0.5) * 8, 3.2, (Math.random() - 0.5) * 8), 'EXPLOSIVE BLAST');

    // Radial blast wave damages nearby structural components & shatters nearby windows!
    const blastRadius = 5.4;
    for (const other of this.elements) {
      if (other.state !== 'intact') continue;
      const d = other.pos.distanceTo(center);
      if (d < blastRadius) {
        const falloff = 1.0 - d / blastRadius;
        const dir = other.pos.clone().sub(center).normalize();
        const blastKN = this.forceMagnitudeKN * 0.75 * falloff;
        this.solver.applyImpactLoad(other, blastKN, dir, falloff * 0.55);
        if (other.type === 'window' && falloff > 0.25) {
          this.fractureElement(other, dir.multiplyScalar(7 * falloff), 'BLAST OVERPRESSURE');
        }
      }
    }

    // Push nearby loose debris outward
    for (const b of this.physics.bodies) {
      const d = b.pos.distanceTo(center);
      if (d < 7.5 && d > 0.1) {
        const dir = b.pos.clone().sub(center).normalize();
        const imp = dir.multiplyScalar((1 - d / 7.5) * b.mass * 7.0);
        this.physics.applyImpulse(b, imp, b.pos);
      }
    }
  }

  _applyForceBlast(el, hitPoint, rayDir) {
    const dir = rayDir.clone().normalize();
    const forceKN = this.forceMagnitudeKN;
    const mat = MATERIAL_SPECS[el.material];
    const def = COMPONENT_DEFS[el.type];
    const resistance = (def.baseShearKN + def.baseMomentKNm) * mat.shearCap * this.materialStrength;
    const dmg = (forceKN / Math.max(80, resistance * 1.35)) * 0.85;

    this.solver.applyImpactLoad(el, forceKN, dir, dmg);
    this.effects.emitShockwave(hitPoint, 4.5, 0xfbbf24, false);
    this.effects.emitDust(hitPoint, 14, { color: mat.dustColor, spread: 0.9, speed: 3.5, size: 1.8 });
    this.effects.emitSparks(hitPoint, 18, { color: 0xffcc55, speed: 8.0 });
    this.audio.playImpact(el.material, 9.0);
    this._addCameraShake(0.28);

    // Also propagate lateral shock to directly connected neighbors
    for (const j of el.joints) {
      if (!j.intact) continue;
      const nb = j.a === el ? j.b : j.a;
      if (nb.state === 'intact') {
        this.solver.applyImpactLoad(nb, forceKN * 0.35, dir, dmg * 0.25);
      }
    }

    if (dmg >= 0.95 || el.integrity <= 0.05) {
      this.fractureElement(el, dir.multiplyScalar(7.5), 'LATERAL IMPACT');
    }

    if (this.onEventLog) {
      this.onEventLog(`Applied ${Math.round(forceKN)} kN impulse to ${COMPONENT_DEFS[el.type].label}`);
    }
  }

  _dropHeavyPayload(targetPt, mode) {
    const dropHeight = Math.max(targetPt.y + 13.5, 22.0);
    const spawnPos = new THREE.Vector3(targetPt.x, dropHeight, targetPt.z);

    if (mode === 'ball') {
      const mesh = new THREE.Mesh(this.geometries.wrecking_sphere, this.matLib.shared.wrecking);
      mesh.scale.setScalar(1.22);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.copy(spawnPos);
      this.debrisGroup.add(mesh);

      this.physics.addBody({
        kind: 'projectile',
        material: 'steel',
        shape: 'sphere',
        pos: spawnPos,
        vel: new THREE.Vector3(0, -4.0, 0),
        mass: 12000, // 12-ton solid cast-iron demolition sphere!
        radius: 1.02,
        restitution: 0.24,
        friction: 0.55,
        mesh,
      });
      if (this.onEventLog) this.onEventLog('Dropped 12-Ton Cast-Iron Wrecking Ball');
    } else {
      // 20-Ton Heavy Reinforced Concrete Counterweight Block
      const mesh = new THREE.Mesh(
        this.geometries.foundation_footing,
        this.matLib.shared.debrisConcrete
      );
      mesh.scale.set(1.6, 3.2, 1.6);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.copy(spawnPos);
      this.debrisGroup.add(mesh);

      this.physics.addBody({
        kind: 'projectile',
        material: 'concrete',
        shape: 'box',
        pos: spawnPos,
        vel: new THREE.Vector3(0, -3.5, 0),
        angVel: new THREE.Vector3(0.15, 0.2, -0.1),
        mass: 20000, // 20-ton block!
        halfExtents: new THREE.Vector3(1.15, 0.80, 1.15),
        restitution: 0.12,
        friction: 0.78,
        mesh,
      });
      if (this.onEventLog) this.onEventLog('Dropped 20-Ton Concrete Mass Block');
    }
    this.audio.playPlace();
  }

  _launchWreckingProjectile(targetPt) {
    const startPos = this.camera.position.clone().addScaledVector(
      targetPt.clone().sub(this.camera.position).normalize(),
      2.6
    );
    const dir = targetPt.clone().sub(startPos).normalize();
    const speed = 26.0 + (this.forceMagnitudeKN / 4000.0) * 14.0;

    const mesh = new THREE.Mesh(this.geometries.wrecking_sphere, this.matLib.shared.wrecking);
    mesh.scale.setScalar(0.95);
    mesh.castShadow = true;
    mesh.position.copy(startPos);
    this.debrisGroup.add(mesh);

    this.physics.addBody({
      kind: 'projectile',
      material: 'steel',
      shape: 'sphere',
      pos: startPos,
      vel: dir.multiplyScalar(speed),
      angVel: new THREE.Vector3(4, 2, -3),
      mass: 8500,
      radius: 0.80,
      restitution: 0.28,
      friction: 0.45,
      mesh,
    });
    this.audio.playExplosion();
    this._addCameraShake(0.18);
    if (this.onEventLog) this.onEventLog(`Launched 8.5-Ton Wrecking Sphere at ${Math.round(speed)} m/s`);
  }

  // ===========================================================================
  // PARAMETERS, VISUALIZATION & CAMERA CONTROLS
  // ===========================================================================

  setGravity(g) {
    this.gravity = g;
    this.solver.gravity = g;
    this.physics.gravity = g;
  }

  setMaterialStrength(mult) {
    this.materialStrength = mult;
    this.solver.materialStrength = mult;
  }

  setTimeScale(s) {
    this.timeScale = s;
  }

  setForceMagnitude(kn) {
    this.forceMagnitudeKN = kn;
  }

  setSeismicIntensity(val) {
    this.seismicIntensity = val;
  }

  setVizMode(mode) {
    this.vizMode = mode;
    this._syncAllVisuals(0.016);
    if (this.onVizModeChange) this.onVizModeChange(mode);
  }

  togglePause() {
    this.paused = !this.paused;
    if (this.onPauseChange) this.onPauseChange(this.paused);
  }

  stepFrame() {
    this.paused = true;
    this._stepOnce = true;
    if (this.onPauseChange) this.onPauseChange(true);
  }

  animateCameraTo(posArr, targetArr) {
    this.camAnim = {
      startPos: this.camera.position.clone(),
      endPos: new THREE.Vector3(...posArr),
      startTarget: this.controls.target.clone(),
      endTarget: new THREE.Vector3(...targetArr),
      t: 0,
      duration: 0.65,
    };
  }

  setCameraPreset(view) {
    const preset = BUILDING_PRESETS[this.currentPresetId] || BUILDING_PRESETS.tower;
    const h = preset.cameraTarget[1];
    switch (view) {
      case 'hero':
        this.animateCameraTo(preset.cameraPos, preset.cameraTarget);
        break;
      case 'low':
        this.animateCameraTo([14, 3.2, 18], [0, h + 1.2, 0]);
        break;
      case 'top':
        this.animateCameraTo([0.1, 34, 8], [0, 3, 0]);
        break;
      case 'side':
        this.animateCameraTo([28, h + 1.5, 0.1], [0, h, 0]);
        break;
    }
  }

  // ===========================================================================
  // VISUAL SYNCHRONIZATION (Deflection, Yield Bending, Stress Heatmap, X-Ray)
  // ===========================================================================

  _syncAllVisuals(dt) {
    const mode = this.vizMode;
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.014);

    // Subtle ground seismic visual offset during Earthquake mode
    const shakeX = this.seismicIntensity > 0.01 ? this.solver.seismicDir.x * this.solver.seismicAccel * 0.025 : 0;
    const shakeZ = this.seismicIntensity > 0.01 ? this.solver.seismicDir.z * this.solver.seismicAccel * 0.025 : 0;

    for (let i = 0; i < this.elements.length; i++) {
      const el = this.elements[i];
      if (el.state !== 'intact' || !el.mesh) continue;

      // Apply live elastic-plastic nodal deflection (exaggerated subtly so real structural sagging is visible!)
      const defScale = 3.2;
      const dx = el.smoothDeflection.x * defScale + shakeX;
      const dy = el.smoothDeflection.y * defScale;
      const dz = el.smoothDeflection.z * defScale + shakeZ;

      // Micro-shudder right before brittle fracture or steel snap
      let jitterX = 0, jitterZ = 0;
      if (el.stressRatio > 0.92 && !this.paused) {
        const amp = Math.min(0.035, (el.stressRatio - 0.92) * 0.12);
        jitterX = (Math.random() - 0.5) * amp;
        jitterZ = (Math.random() - 0.5) * amp;
      }

      el.pos.set(el.restPos.x + dx + jitterX, el.restPos.y + dy, el.restPos.z + dz + jitterZ);
      el.mesh.position.copy(el.pos);

      // Visible plastic tilt/sag for overloaded cantilevered beams & slabs!
      if (el._cantileverSpan > 0.5 && el.smoothStress > 0.55) {
        const sagAngle = Math.min(0.14, Math.abs(dy) * 0.35 + Math.max(0, el.smoothStress - 0.65) * 0.12);
        const axisX = el.lastSupportDir.z;
        const axisZ = -el.lastSupportDir.x;
        el.mesh.rotation.set(axisX * sagAngle, el.rotY, axisZ * sagAngle);
      } else {
        el.mesh.rotation.set(0, el.rotY, 0);
      }
      el.quat.copy(el.mesh.quaternion);

      if (el.windowFrameMesh) {
        el.windowFrameMesh.position.copy(el.pos);
        el.windowFrameMesh.quaternion.copy(el.quat);
        el.windowFrameMesh.visible = mode !== 'loadpaths';
      }

      // Material visualization styling
      const mat = el.mesh.material;
      if (mode === 'stress') {
        evaluateStressColor(el.smoothStress, _tmpColor);
        mat.color.copy(_tmpColor);
        if (el.type === 'window') {
          mat.transparent = true;
          mat.opacity = 0.55;
        } else {
          mat.transparent = false;
          mat.opacity = 1.0;
        }
        if (el.smoothStress > 0.88) {
          mat.emissive.copy(_tmpColor).multiplyScalar(0.35 + pulse * 0.45);
        } else {
          mat.emissive.setRGB(0, 0, 0);
        }
      } else if (mode === 'loadpaths') {
        // Translucent CAD ghost skeleton so glowing 3D load paths stand out vividly!
        mat.color.setHex(0x28384a);
        mat.transparent = true;
        mat.opacity = el.type === 'foundation' ? 0.45 : 0.17;
        mat.depthWrite = false;
        mat.emissive.setHex(el.smoothStress > 0.85 ? 0x551122 : 0x050b12);
      } else {
        // Realistic PBR mode!
        if (el.type === 'window') {
          mat.color.setHex(0x88cde0);
          mat.transparent = true;
          mat.opacity = 0.44;
          mat.depthWrite = false;
        } else {
          const baseHex =
            el.type === 'hvac'
              ? 0xc8d0d6
              : el.material === 'concrete'
              ? 0xe6e2da
              : el.material === 'steel'
              ? 0x9fb2c4
              : 0xe8c49a;
          mat.color.setHex(baseHex);
          mat.transparent = false;
          mat.opacity = 1.0;
          mat.depthWrite = true;
          // Visible fracture/damage darkening when structural integrity degrades!
          if (el.integrity < 0.92) {
            const dmgShade = 0.58 + 0.42 * el.integrity;
            mat.color.multiplyScalar(dmgShade);
          }
        }
        // Subtle glowing hot yield stress cue ONLY when critically overloaded (>86%)
        if (el.smoothStress > 0.86) {
          const glow = Math.min(1, (el.smoothStress - 0.86) / 0.25);
          mat.emissive.setRGB(0.65 * glow * (0.7 + 0.3 * pulse), 0.12 * glow, 0.04 * glow);
        } else {
          mat.emissive.setRGB(0, 0, 0);
        }
      }
    }

    // Blinking LED indicators on planted demolition charges
    for (const el of this.charges) {
      if (el.chargeMesh && el.chargeMesh.userData.led) {
        el.chargeMesh.userData.led.material.color.setHex(pulse > 0.5 ? 0xffee44 : 0xff2222);
      }
    }

    // Show live 3D structural load-transfer vectors in Load Paths & Stress modes
    this.effects.updateLoadPaths(
      this.solver.loadPaths,
      mode === 'loadpaths' || mode === 'stress'
    );
  }

  // ===========================================================================
  // MAIN SIMULATION LOOP
  // ===========================================================================

  _animate() {
    requestAnimationFrame(() => this._animate());

    const now = performance.now();
    const rawDt = Math.min(0.05, (now - this._lastTime) / 1000.0);
    this._lastTime = now;

    // FPS tracking
    this._fpsFrames++;
    this._fpsAccum += rawDt;
    if (this._fpsAccum >= 0.35) {
      this.fps = Math.round(this._fpsFrames / this._fpsAccum);
      this.frameTimeMs = (this._fpsAccum / this._fpsFrames) * 1000;
      this._fpsFrames = 0;
      this._fpsAccum = 0;
    }

    // Smooth camera preset animation
    if (this.camAnim) {
      this.camAnim.t += rawDt;
      const u = Math.min(1, this.camAnim.t / this.camAnim.duration);
      const eased = 1 - Math.pow(1 - u, 3);
      this.camera.position.lerpVectors(this.camAnim.startPos, this.camAnim.endPos, eased);
      this.controls.target.lerpVectors(this.camAnim.startTarget, this.camAnim.endTarget, eased);
      if (u >= 1) this.camAnim = null;
    }

    // Keyboard WASD/QE camera panning
    this._updateKeyboardCamera(rawDt);
    this.controls.update();

    // Subtle impact camera shake
    let savedCamPos = null;
    if (this.cameraShake > 0.002) {
      savedCamPos = this.camera.position.clone();
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShake;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShake * 0.7;
      this.camera.position.z += (Math.random() - 0.5) * this.cameraShake;
      this.cameraShake *= Math.exp(-rawDt * 8.5);
    }

    // Simulation step (honoring Pause / Slow-Motion / Single-Step!)
    const shouldStep = !this.paused || this._stepOnce;
    const simDt = this._stepOnce ? 0.016 : rawDt * this.timeScale;
    this._stepOnce = false;

    if (shouldStep && simDt > 0) {
      this._stepSimulation(Math.min(0.033, simDt));
    }

    this.renderer.render(this.scene, this.camera);

    if (savedCamPos) {
      this.camera.position.copy(savedCamPos);
    }

    // Throttled HUD telemetry update (~12 Hz)
    this._statsTimer += rawDt;
    if (this._statsTimer >= 0.085) {
      this._statsTimer = 0;
      this._emitStatsNow();
    }
  }

  _updateKeyboardCamera(dt) {
    if (this.keysDown.size === 0) return;
    const speed = 15 * dt;
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() > 1e-4) forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const move = new THREE.Vector3();
    if (this.keysDown.has('w')) move.addScaledVector(forward, speed);
    if (this.keysDown.has('s')) move.addScaledVector(forward, -speed);
    if (this.keysDown.has('d')) move.addScaledVector(right, speed);
    if (this.keysDown.has('a')) move.addScaledVector(right, -speed);
    if (this.keysDown.has('e') && this.activeTool !== 'build') move.y += speed;
    if (this.keysDown.has('q') && this.activeTool !== 'build') move.y -= speed;

    if (move.lengthSq() > 0) {
      this.camAnim = null;
      this.camera.position.add(move);
      this.controls.target.add(move);
    }
  }

  _stepSimulation(dt) {
    // 1. Sequential demolition charge detonation timer
    if (this.detonationQueue.length > 0) {
      this.detonationTimer -= dt;
      if (this.detonationTimer <= 0) {
        const nextEl = this.detonationQueue.shift();
        this._detonateSingleElement(nextEl);
        this.detonationTimer = 0.11;
      }
    }

    // 2. Live Seismic / Earthquake Ground Acceleration Wave
    if (this.seismicIntensity > 0.01) {
      this.seismicPhase += dt * (7.5 + this.seismicIntensity * 6.5);
      const wave =
        Math.sin(this.seismicPhase) * 0.65 +
        Math.sin(this.seismicPhase * 2.37 + 1.1) * 0.35;
      // Up to ~12 m/s^2 (~1.2g extreme seismic ground acceleration at 100%)
      this.solver.seismicAccel = Math.abs(wave) * this.seismicIntensity * 12.5;
      this.solver.seismicDir.set(
        Math.cos(this.seismicPhase * 0.35),
        0,
        Math.sin(this.seismicPhase * 0.35)
      ).normalize();
      if (this.seismicIntensity > 0.2) {
        this._addCameraShake(this.seismicIntensity * 0.035);
      }
    } else {
      this.solver.seismicAccel = 0;
    }

    // 3. Genuine Structural Integrity & Load-Transfer Solver
    const { newlyDisconnected, newlyFractured } = this.solver.solve(dt);

    // Handle overstressed / crushed / buckled / racked elements FIRST!
    for (const el of newlyFractured) {
      if (el.state !== 'intact') continue;
      // Compute realistic outward burst direction for crushed columns/beams
      const burst = new THREE.Vector3(
        (Math.random() - 0.5) * 3.2,
        -0.5,
        (Math.random() - 0.5) * 3.2
      );
      // Ductile steel snaps with extra spark burst before detaching/breaking!
      if (el.material === 'steel') {
        this.effects.emitSparks(el.pos, 26, { color: 0xffc055, speed: 9.0 });
      }
      // Large horizontal slabs failing in bending detach as heavy falling structural slabs (which shatter on hitting floor below!);
      // Columns, beams, walls & windows failing under crush/snap fracture visibly into material debris!
      if ((el.type === 'floor' || el.type === 'roof') && el.failureMode !== 'IMPACT SHATTER') {
        this.detachElementAsFallingBody(el);
      } else {
        this.fractureElement(el, burst, el.failureMode);
      }
    }

    // Handle completely unsupported detached elements/islands -> transition into falling rigid bodies!
    for (const el of newlyDisconnected) {
      if (el.state !== 'intact') continue;
      this.detachElementAsFallingBody(el);
    }

    // 4. Advance 3D Rigid Body Debris & Secondary Impact Physics
    const intactList = this.elements.filter((e) => e.state === 'intact');
    this.physics.step(dt, intactList, (removedBody) => this._removeBodyMeshes(removedBody));

    // 5. Advance Particles, Shockwaves & Visual Sync
    this.effects.update(dt, this.gravity);
    this._syncAllVisuals(dt);
  }

  _emitStatsNow() {
    if (!this.onStatsUpdate) return;
    let intactCount = 0;
    for (const el of this.elements) {
      if (el.state === 'intact') intactCount++;
    }
    this.onStatsUpdate({
      fps: this.fps,
      frameTimeMs: this.frameTimeMs,
      physicsMs: this.physics.lastStepMs,
      solverMs: this.solver.lastSolveMs,
      intactCount,
      totalCount: this.elements.length,
      collapsedCount: this.collapsedCount,
      activeBodies: this.physics.bodies.length,
      activeParticles: this.effects.activeParticleCount,
      totalMassTons: this.solver.totalMassKg / 1000.0,
      peakStressPct: Math.round(this.solver.peakStress * 100),
      stabilityPct: Math.round(this.solver.stabilityIndex * 100),
      inspectedElement: this.inspectedElement,
      hoveredElement: this.hoveredElement,
    });
  }
}
