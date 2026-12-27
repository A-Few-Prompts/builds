import * as THREE from 'three';
import { getTerrainHeight, getShorelineZ } from './terrain.js';

// Remember: Three.js camera forward vector is (-sin(yaw), 0, -cos(yaw)).
// Ocean is in +Z, Beach & Palms are in -Z, East headland is +X, West headland is -X!
// So yaw = PI faces directly seaward (+Z); yaw = -2.32 faces diagonally along the golden shoreline (+X, +Z)!
export const CAMERA_VISTAS = {
  shoreline: {
    label: 'Shoreline Walk',
    mode: 'fps',
    pos: [-22.5, 2.2, -9.5],
    yaw: -2.18, // Standing on the wet/dry golden sand looking diagonally across the sweeping palm cove, turquoise surf & eastern rocky headland!
    pitch: -0.05,
  },
  coveAerial: {
    label: 'Cove Aerial',
    mode: 'flight',
    pos: [-44.0, 15.5, -24.0],
    yaw: -2.35, // Sweeping aerial vista showcasing palms, dunes, golden crescent beach, breaking turquoise surf, headlands & clouds!
    pitch: -0.22,
  },
  tidepool: {
    label: 'Tidepool & Rocks',
    mode: 'flight',
    pos: [17.5, 3.8, -5.2],
    yaw: -2.38, // Close view of coastal boulders, tidepool slabs, seashells, wet sand mirror reflections & crystal refracted surf!
    pitch: -0.20,
  },
  surfSkim: {
    label: 'Breaking Surf',
    mode: 'flight',
    pos: [-16.0, 3.6, 18.5],
    yaw: -0.45, // Out over the turquoise breaking waves looking back toward the palm-fringed cove & beach!
    pitch: -0.06,
  },
};

/**
 * Dual-mode exploration controller + interactive sand sculpting & ocean ripple raycaster:
 * - First-Person Mode: terrain-hugging walking, head-bob, alternating sand footprints & shallow water wading
 * - Cinematic Free-Flight Mode: smooth damped 6-DOF flight + scenic vista presets + optional coastal orbit
 * - Direct Mouse Interaction: Left-drag on sand carves persistent footprints/trails; Left-drag on water launches ripples;
 *   Right-drag (or Pointer Lock) smoothly looks around in both modes!
 */
export class BeachControls {
  constructor(camera, domElement, envState, sandSystem, oceanSystem, assetsSystem, audioSystem) {
    this.camera = camera;
    this.domElement = domElement;
    this.envState = envState;
    this.sand = sandSystem;
    this.ocean = oceanSystem;
    this.assets = assetsSystem;
    this.audio = audioSystem;

    this.keys = new Set();
    this.yaw = CAMERA_VISTAS.shoreline.yaw;
    this.pitch = CAMERA_VISTAS.shoreline.pitch;
    this.targetYaw = this.yaw;
    this.targetPitch = this.pitch;

    this.velocity = new THREE.Vector3();
    this.eyeHeight = 1.72;
    this.verticalVel = 0;
    this.onGround = true;
    this.walkDistance = 0;
    this.stepAccum = 0;
    this.nextRightFoot = true;
    this.flightSpeed = 16.0;
    this.orbitAngle = 0.0;

    // Mouse state
    this.isLooking = false;
    this.isInteracting = false;
    this.pointerLocked = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.lastInteractPos = new THREE.Vector3();
    this.lastRippleTime = -10;
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.waterPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // Place camera at scenic default shoreline starting point!
    this.applyVista('shoreline');
    this._bindEvents();
  }

  applyVista(key) {
    const v = CAMERA_VISTAS[key];
    if (!v) return;
    this.envState.setParam('cameraMode', v.mode);
    this.envState.setParam('autoOrbit', false);

    let y = v.pos[1];
    if (v.mode === 'fps') {
      const ground = getTerrainHeight(v.pos[0], v.pos[2]);
      y = Math.max(ground, this.envState.current.tideLevel - 0.35) + this.eyeHeight;
    }
    this.camera.position.set(v.pos[0], y, v.pos[2]);
    this.yaw = this.targetYaw = v.yaw;
    this.pitch = this.targetPitch = v.pitch;
    this.velocity.set(0, 0, 0);
    this._syncCameraRotation();
    window.dispatchEvent(new CustomEvent('beach-mode-changed', { detail: v.mode }));
  }

  setMode(mode) {
    this.envState.setParam('cameraMode', mode);
    window.dispatchEvent(new CustomEvent('beach-mode-changed', { detail: mode }));
    if (mode === 'fps') {
      // Snap softly to beach ground if switching from flight
      const cx = Math.max(-72, Math.min(72, this.camera.position.x));
      const cz = Math.max(-52, Math.min(22, this.camera.position.z));
      const gh = getTerrainHeight(cx, cz);
      this.camera.position.set(cx, Math.max(gh, this.envState.current.tideLevel - 0.4) + this.eyeHeight, cz);
      this.verticalVel = 0;
      this.onGround = true;
    } else {
      // Lift slightly when entering flight if right on sand
      const gh = getTerrainHeight(this.camera.position.x, this.camera.position.z);
      if (this.camera.position.y < gh + 2.5) {
        this.camera.position.y = gh + 3.2;
      }
    }
  }

  togglePointerLock() {
    if (document.pointerLockElement === this.domElement) {
      document.exitPointerLock();
    } else if (this.domElement.requestPointerLock) {
      this.domElement.requestPointerLock();
    }
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      this.keys.add(e.code);
      if (e.code === 'KeyC') {
        const next = this.envState.current.cameraMode === 'fps' ? 'flight' : 'fps';
        this.setMode(next);
        window.dispatchEvent(new CustomEvent('beach-mode-changed', { detail: next }));
      } else if (e.code === 'KeyL') {
        this.togglePointerLock();
      } else if (e.code === 'Space' && this.envState.current.cameraMode === 'fps' && this.onGround) {
        this.verticalVel = 4.8;
        this.onGround = false;
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === this.domElement;
      window.dispatchEvent(new CustomEvent('beach-pointerlock-changed', { detail: this.pointerLocked }));
    });

    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

    this.domElement.addEventListener('pointerdown', (e) => {
      this.audio.unlock();
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;

      if (this.pointerLocked) {
        // In pointer-lock FPS mode, left-click interacts with center crosshair!
        if (e.button === 0) {
          this.isInteracting = true;
          this._interactAtNDC(0, 0, true);
        }
        return;
      }

      if (e.button === 2 || e.button === 1 || e.shiftKey) {
        this.isLooking = true;
        this.envState.setParam('autoOrbit', false);
      } else if (e.button === 0) {
        // Check if user clicked sand or water -> interact! If user clicked sky -> smooth camera drag-look!
        const hit = this._interactAtClient(e.clientX, e.clientY, true);
        if (hit) {
          this.isInteracting = true;
        } else {
          this.isLooking = true;
          this.envState.setParam('autoOrbit', false);
        }
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (this.pointerLocked) {
        this.targetYaw -= e.movementX * 0.0022;
        this.targetPitch = Math.max(-1.35, Math.min(1.25, this.targetPitch - e.movementY * 0.0022));
        if (this.isInteracting) this._interactAtNDC(0, 0, false);
        return;
      }

      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;

      if (this.isLooking) {
        this.targetYaw -= dx * 0.0042;
        this.targetPitch = Math.max(-1.35, Math.min(1.25, this.targetPitch - dy * 0.0042));
      } else if (this.isInteracting) {
        this._interactAtClient(e.clientX, e.clientY, false);
      }
    });

    window.addEventListener('pointerup', () => {
      this.isLooking = false;
      this.isInteracting = false;
    });

    this.domElement.addEventListener(
      'wheel',
      (e) => {
        if (this.envState.current.cameraMode === 'flight') {
          this.flightSpeed = Math.max(4, Math.min(55, this.flightSpeed * (e.deltaY > 0 ? 0.88 : 1.14)));
        }
      },
      { passive: true }
    );
  }

  _interactAtClient(clientX, clientY, isInitialClick) {
    const rect = this.domElement.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    return this._interactAtNDC(nx, ny, isInitialClick);
  }

  _interactAtNDC(nx, ny, isInitialClick) {
    this.ndc.set(nx, ny);
    this.raycaster.setFromCamera(this.ndc, this.camera);

    const tide = this.envState.current.tideLevel;
    this.waterPlane.constant = -tide;

    const waterHit = new THREE.Vector3();
    const hitWaterPlane = this.raycaster.ray.intersectPlane(this.waterPlane, waterHit);
    const sandHits = this.raycaster.intersectObject(this.sand.mesh, false);
    const sandHit = sandHits.length > 0 ? sandHits[0] : null;

    const now = performance.now() * 0.001;
    const simTime = this.ocean.sharedUniforms.uTime.value;

    // Determine whether closer visible hit is water surface or exposed beach sand
    let waterDist = Infinity;
    if (hitWaterPlane && waterHit.distanceTo(this.camera.position) < 165) {
      const bedY = getTerrainHeight(waterHit.x, waterHit.z);
      if (bedY < tide + 0.12) {
        waterDist = waterHit.distanceTo(this.camera.position);
      }
    }
    const sandDist = sandHit && sandHit.distance < 120 ? sandHit.distance : Infinity;

    if (waterDist < sandDist && waterDist < 165) {
      // Create expanding circular water ripple!
      if (isInitialClick || now - this.lastRippleTime > 0.11 || waterHit.distanceTo(this.lastInteractPos) > 1.1) {
        this.ocean.addRipple(waterHit.x, waterHit.z, simTime, isInitialClick ? 1.25 : 0.9);
        if (isInitialClick || now - this.lastRippleTime > 0.24) {
          this.audio.playWaterRipple(isInitialClick ? 1.0 : 0.55);
        }
        this.lastRippleTime = now;
        this.lastInteractPos.copy(waterHit);
      }
      return true;
    }

    if (sandHit && sandDist < 120) {
      const p = sandHit.point;
      if (isInitialClick || p.distanceTo(this.lastInteractPos) > 0.28) {
        const heading = Math.atan2(p.x - this.lastInteractPos.x, p.z - this.lastInteractPos.z);
        this.sand.stampImpression(p.x, p.z, 0.52, 0.92, heading, 1.05);
        if (isInitialClick) {
          this.audio.playFootstep(this.sand.getWetnessAt(p.x, p.z), false);
        }
        this.lastInteractPos.copy(p);
      }
      return true;
    }

    return false;
  }

  _syncCameraRotation() {
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    this.camera.rotation.z = 0;
  }

  update(dt, simTime) {
    const stepDt = Math.min(dt, 0.05);
    const env = this.envState.current;

    // Optional cinematic coastal orbit in Free-Flight mode
    if (env.autoOrbit && env.cameraMode === 'flight') {
      this.orbitAngle += stepDt * 0.14;
      const cx = Math.sin(this.orbitAngle) * 44.0;
      const cz = 10.0 + Math.cos(this.orbitAngle) * 30.0;
      const cy = 10.5 + Math.sin(this.orbitAngle * 1.5) * 3.2;
      this.camera.position.set(cx, cy, cz);
      this.camera.lookAt(0, 1.8, -4);
      const euler = new THREE.Euler().setFromQuaternion(this.camera.quaternion, 'YXZ');
      this.yaw = this.targetYaw = euler.y;
      this.pitch = this.targetPitch = euler.x;
      return;
    }

    // Smooth camera rotation damping
    const rotSmooth = 1.0 - Math.exp(-16.0 * stepDt);
    this.yaw += (this.targetYaw - this.yaw) * rotSmooth;
    this.pitch += (this.targetPitch - this.pitch) * rotSmooth;

    // Keyboard turn support (Q/E in FPS mode or Arrow keys)
    if (env.cameraMode === 'fps') {
      if (this.keys.has('KeyQ')) this.targetYaw += 1.6 * stepDt;
      if (this.keys.has('KeyE')) this.targetYaw -= 1.6 * stepDt;
    }

    const fwd = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    let moveF = 0;
    let moveR = 0;
    let moveU = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveF += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveF -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveR += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveR -= 1;
    if (env.cameraMode === 'flight') {
      if (this.keys.has('KeyE') || this.keys.has('Space')) moveU += 1;
      if (this.keys.has('KeyQ') || this.keys.has('ControlLeft')) moveU -= 1;
    }

    const isSprint = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');

    if (env.cameraMode === 'fps') {
      const speed = isSprint ? 7.8 : 4.2;
      const moveVec = new THREE.Vector3()
        .addScaledVector(fwd, moveF)
        .addScaledVector(right, moveR);
      if (moveVec.lengthSq() > 0.001) moveVec.normalize().multiplyScalar(speed);

      const damp = 1.0 - Math.exp(-10.0 * stepDt);
      this.velocity.x += (moveVec.x - this.velocity.x) * damp;
      this.velocity.z += (moveVec.z - this.velocity.z) * damp;

      let nx = this.camera.position.x + this.velocity.x * stepDt;
      let nz = this.camera.position.z + this.velocity.z * stepDt;

      // Playable beach & wading bounds (allow wading into shallow turquoise water up to ~1.1m deep!)
      nx = Math.max(-72, Math.min(72, nx));
      const maxSeaZ = getShorelineZ(nx) + 12.0;
      nz = Math.max(-52, Math.min(maxSeaZ, nz));

      // Gentle circular push-out against large coastal headland boulders
      for (const rc of this.assets.rockColliders) {
        const dx = nx - rc.x;
        const dz = nz - rc.z;
        const dist = Math.hypot(dx, dz);
        const minR = rc.r + 0.7;
        if (dist < minR && dist > 0.001) {
          nx = rc.x + (dx / dist) * minR;
          nz = rc.z + (dz / dist) * minR;
        }
      }

      const groundY = getTerrainHeight(nx, nz);
      const waterLevel = env.tideLevel;
      const inWater = groundY < waterLevel - 0.04;
      const targetFloorY = Math.max(groundY, waterLevel - 0.82);

      // Gravity & jump
      this.verticalVel -= 14.5 * stepDt;
      let ny = this.camera.position.y + this.verticalVel * stepDt;
      const standY = targetFloorY + this.eyeHeight;
      if (ny <= standY) {
        ny = standY;
        this.verticalVel = 0;
        this.onGround = true;
      }

      // Natural subtle footsteps, head-bob, sand footprint imprinting, and shallow-water ripples!
      const horizSpeed = Math.hypot(this.velocity.x, this.velocity.z);
      if (this.onGround && horizSpeed > 0.35) {
        const strideLen = isSprint ? 1.55 : 1.15;
        this.walkDistance += horizSpeed * stepDt;
        this.stepAccum += horizSpeed * stepDt;

        // Subtle organic vertical head bob
        const bob = Math.sin(this.walkDistance * (Math.PI / strideLen) * 2.0) * (isSprint ? 0.055 : 0.032);
        ny += bob;

        if (this.stepAccum >= strideLen) {
          this.stepAccum -= strideLen;
          const heading = Math.atan2(this.velocity.x, this.velocity.z);
          if (inWater) {
            // Wading in shallow turquoise surf creates expanding ripples & water splash!
            this.ocean.addRipple(nx, nz, simTime, 0.85);
            this.audio.playFootstep(1.0, true);
          } else {
            // Imprint realistic alternating left/right boot/footstep depressions in sand!
            this.sand.stampFootstep(nx, nz, heading, this.nextRightFoot);
            this.audio.playFootstep(this.sand.getWetnessAt(nx, nz), false);
          }
          this.nextRightFoot = !this.nextRightFoot;
        }
      }

      this.camera.position.set(nx, ny, nz);
      this._syncCameraRotation();
    } else {
      // Smooth Cinematic Free-Flight 6-DOF Mode
      const fwd3D = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));
      const speed = this.flightSpeed * (isSprint ? 2.4 : 1.0);
      const desired = new THREE.Vector3()
        .addScaledVector(fwd3D, moveF)
        .addScaledVector(right, moveR);
      desired.y += moveU;
      if (desired.lengthSq() > 0.001) desired.normalize().multiplyScalar(speed);

      const damp = 1.0 - Math.exp(-5.5 * stepDt);
      this.velocity.lerp(desired, damp);
      this.camera.position.addScaledVector(this.velocity, stepDt);

      // Keep camera safely above sand/ocean floor and within scenic world envelope
      this.camera.position.x = Math.max(-220, Math.min(220, this.camera.position.x));
      this.camera.position.z = Math.max(-140, Math.min(240, this.camera.position.z));
      const minFloor = Math.max(getTerrainHeight(this.camera.position.x, this.camera.position.z), env.tideLevel) + 0.85;
      this.camera.position.y = Math.max(minFloor, Math.min(110, this.camera.position.y));
      this._syncCameraRotation();
    }
  }
}
