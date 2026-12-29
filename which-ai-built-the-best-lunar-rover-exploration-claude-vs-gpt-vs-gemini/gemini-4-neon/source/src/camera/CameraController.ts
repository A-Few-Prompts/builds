import * as THREE from 'three';
import { clamp, lerp } from '../math/noise';
import { CameraMode } from '../types';
import { LunarRover } from '../rover/LunarRover';
import { LunarTerrain } from '../world/LunarTerrain';

/**
 * Multi-perspective lunar rover camera rig featuring:
 * - 5 perspectives: Chase (default behind rover), Cockpit/Mast, Free Orbit, Low Wheel Action, Tactical Overhead
 * - Dynamic speed-dependent FOV (expands smoothly at high lunar velocity & boost)
 * - Smooth suspension-responsive camera movement + landing impact micro-shake
 * - Terrain collision clamping so the camera never clips below crater walls
 */
export class CameraController {
  public mode: CameraMode = 'chase';
  public impactShake = 0;

  private orbitYaw = 0.25;
  private orbitPitch = 0.26;
  private orbitDist = 9.5;
  private dragging = false;
  private lastMouseX = 0;
  private lastMouseY = 0;

  private smoothPos = new THREE.Vector3(0, 4.5, 19);
  private smoothLook = new THREE.Vector3(0, 1.5, 6);
  private suspImpulse = 0;
  private prevRoverY = 1.0;
  private currentFov = 58;
  private briefingAngle = 0;

  private readonly tmpTargetPos = new THREE.Vector3();
  private readonly tmpLookTarget = new THREE.Vector3();
  private readonly tmpFwd = new THREE.Vector3();
  private readonly tmpUp = new THREE.Vector3();
  private readonly tmpProj = new THREE.Vector3();

  constructor(
    public readonly camera: THREE.PerspectiveCamera,
    domElement: HTMLElement
  ) {
    domElement.addEventListener('pointerdown', (e) => {
      if (e.button === 0 || e.button === 2) {
        this.dragging = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      }
    });
    window.addEventListener('pointerup', () => {
      this.dragging = false;
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this.orbitYaw -= dx * 0.0055;
      this.orbitPitch = clamp(this.orbitPitch + dy * 0.0045, 0.05, 1.32);
    });
    domElement.addEventListener(
      'wheel',
      (e) => {
        if (this.mode === 'orbit' || this.mode === 'chase') {
          this.orbitDist = clamp(this.orbitDist + e.deltaY * 0.006, 5.2, 24);
        }
      },
      { passive: true }
    );
  }

  public cycleMode(): CameraMode {
    const order: CameraMode[] = ['chase', 'cockpit', 'orbit', 'wheel', 'tactical'];
    const idx = (order.indexOf(this.mode) + 1) % order.length;
    this.mode = order[idx];
    return this.mode;
  }

  public addImpactShake(severity: number): void {
    this.impactShake = clamp(this.impactShake + severity * 0.95, 0, 1.0);
  }

  public snapToRover(rover: LunarRover): void {
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(rover.root.quaternion);
    this.smoothPos
      .copy(rover.root.position)
      .addScaledVector(fwd, -8.5)
      .add(new THREE.Vector3(0, 3.6, 0));
    this.smoothLook.copy(rover.root.position).add(new THREE.Vector3(0, 1.3, 0));
    this.prevRoverY = rover.root.position.y;
  }

  public update(params: {
    dt: number;
    time: number;
    rover: LunarRover;
    roverVel: THREE.Vector3;
    terrain: LunarTerrain;
    isBriefing: boolean;
    boostActive: boolean;
  }): { roverScreenCenter: THREE.Vector2; keepRoverSharp: boolean } {
    const { dt, time, rover, roverVel, terrain, isBriefing, boostActive } = params;
    const speed = roverVel.length();

    // Suspension-responsive vertical jolt coupling
    const dy = (rover.root.position.y - this.prevRoverY) / Math.max(dt, 0.005);
    this.prevRoverY = rover.root.position.y;
    this.suspImpulse = lerp(this.suspImpulse, clamp(dy * 0.055, -0.42, 0.42), clamp(dt * 8, 0, 1));
    this.impactShake = Math.max(0, this.impactShake - dt * 2.4);

    if (isBriefing) {
      // Dramatic establishing vista showing the rover, flanking Outpost modules, craters & luminous Earthrise!
      this.briefingAngle += dt * 0.08;
      const sway = Math.sin(this.briefingAngle) * 0.22;
      const cx = rover.root.position.x + Math.sin(0.28 + sway) * 9.5;
      const cz = rover.root.position.z + Math.cos(0.28 + sway) * 9.5;
      const cy = Math.max(terrain.getHeight(cx, cz) + 2.2, rover.root.position.y + 2.65);
      this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), clamp(dt * 3, 0, 1));
      this.camera.lookAt(
        rover.root.position.x + 1.8,
        rover.root.position.y + 3.2,
        rover.root.position.z - 16.0
      );
      this.setFov(58, dt);
      return { roverScreenCenter: new THREE.Vector2(0.5, 0.5), keepRoverSharp: true };
    }

    this.tmpFwd.set(0, 0, -1).applyQuaternion(rover.root.quaternion);
    this.tmpUp.set(0, 1, 0).applyQuaternion(rover.root.quaternion);
    const flatFwd = new THREE.Vector3(this.tmpFwd.x, 0, this.tmpFwd.z);
    if (flatFwd.lengthSq() < 0.01) flatFwd.set(0, 0, -1);
    flatFwd.normalize();

    let keepRoverSharp = true;
    let targetFov = 57 + clamp(speed * 0.72, 0, 14) + (boostActive ? 4.0 : 0);

    if (this.mode === 'chase') {
      // Seen from behind, smooth suspension-responsive tracking with slight dynamic distance pull-back
      const chaseDist = clamp(this.orbitDist * 0.85, 6.8, 12.5) + clamp(speed * 0.12, 0, 2.5);
      const chaseHeight = 3.15 + clamp(speed * 0.04, 0, 0.7) - this.suspImpulse * 0.65;

      // Gently re-align behind rover velocity when driving, while allowing mouse look nudge
      const yawDir = flatFwd.clone();
      if (this.dragging) {
        yawDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.orbitYaw);
      } else {
        this.orbitYaw = lerp(this.orbitYaw, 0, clamp(dt * 2.2, 0, 1));
        yawDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.orbitYaw);
      }

      this.tmpTargetPos
        .copy(rover.root.position)
        .addScaledVector(yawDir, -chaseDist)
        .add(new THREE.Vector3(0, chaseHeight, 0));

      // Keep camera above terrain surface with generous margin
      const groundAtCam = terrain.getHeight(this.tmpTargetPos.x, this.tmpTargetPos.z);
      if (this.tmpTargetPos.y < groundAtCam + 1.35) {
        this.tmpTargetPos.y = groundAtCam + 1.35;
      }

      this.tmpLookTarget
        .copy(rover.root.position)
        .addScaledVector(yawDir, 5.2)
        .add(new THREE.Vector3(0, 1.55 + this.suspImpulse * 0.35, 0));

      this.smoothPos.lerp(this.tmpTargetPos, clamp(dt * 6.8, 0, 1));
      this.smoothLook.lerp(this.tmpLookTarget, clamp(dt * 10.5, 0, 1));
      this.camera.position.copy(this.smoothPos);
      this.camera.lookAt(this.smoothLook);
    } else if (this.mode === 'cockpit') {
      keepRoverSharp = false;
      targetFov = 68 + clamp(speed * 0.65, 0, 12);
      rover.cockpitMount.getWorldPosition(this.tmpTargetPos);
      this.tmpLookTarget
        .copy(this.tmpTargetPos)
        .addScaledVector(this.tmpFwd, 24)
        .addScaledVector(this.tmpUp, -1.2);
      this.camera.position.copy(this.tmpTargetPos);
      this.camera.up.lerp(this.tmpUp, clamp(dt * 8, 0, 1));
      this.camera.lookAt(this.tmpLookTarget);
    } else if (this.mode === 'orbit') {
      targetFov = 56 + clamp(speed * 0.45, 0, 8);
      const r = this.orbitDist;
      const cx = rover.root.position.x + Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * r;
      const cy = rover.root.position.y + 1.2 + Math.sin(this.orbitPitch) * r;
      const cz = rover.root.position.z + Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * r;
      const gY = terrain.getHeight(cx, cz);
      this.tmpTargetPos.set(cx, Math.max(cy, gY + 1.1), cz);
      this.smoothPos.lerp(this.tmpTargetPos, clamp(dt * 9, 0, 1));
      this.camera.up.set(0, 1, 0);
      this.camera.position.copy(this.smoothPos);
      this.camera.lookAt(rover.root.position.x, rover.root.position.y + 0.9, rover.root.position.z);
    } else if (this.mode === 'wheel') {
      // Dramatic low-angle side suspension & wheel-roostertail cinematography cam!
      targetFov = 62 + clamp(speed * 0.7, 0, 12);
      rover.wheelCamMount.getWorldPosition(this.tmpTargetPos);
      const gY = terrain.getHeight(this.tmpTargetPos.x, this.tmpTargetPos.z);
      this.tmpTargetPos.y = Math.max(this.tmpTargetPos.y, gY + 0.55);
      this.smoothPos.lerp(this.tmpTargetPos, clamp(dt * 12, 0, 1));
      this.camera.up.set(0, 1, 0);
      this.camera.position.copy(this.smoothPos);
      this.tmpLookTarget
        .copy(rover.root.position)
        .addScaledVector(this.tmpFwd, 2.2)
        .add(new THREE.Vector3(0, 0.45, 0));
      this.camera.lookAt(this.tmpLookTarget);
    } else {
      // Tactical elevated terrain survey perspective
      targetFov = 52;
      this.tmpTargetPos.set(
        rover.root.position.x - flatFwd.x * 16,
        rover.root.position.y + 24,
        rover.root.position.z - flatFwd.z * 16
      );
      this.smoothPos.lerp(this.tmpTargetPos, clamp(dt * 5.5, 0, 1));
      this.camera.up.set(0, 1, 0);
      this.camera.position.copy(this.smoothPos);
      this.camera.lookAt(rover.root.position.x, rover.root.position.y, rover.root.position.z);
    }

    // Apply subtle impact & rough-regolith camera shake
    if (this.impactShake > 0.01) {
      const s = this.impactShake * 0.24;
      this.camera.position.x += Math.sin(time * 47) * s;
      this.camera.position.y += Math.cos(time * 53) * s;
    }

    if (this.mode !== 'cockpit') {
      this.camera.up.set(0, 1, 0);
    }

    this.setFov(targetFov, dt);

    // Project rover center to NDC -> UV for velocity-centered sharp motion blur
    this.tmpProj.copy(rover.root.position).add(new THREE.Vector3(0, 0.75, 0)).project(this.camera);
    const screenCenter = new THREE.Vector2(
      clamp(this.tmpProj.x * 0.5 + 0.5, 0.15, 0.85),
      clamp(this.tmpProj.y * 0.5 + 0.5, 0.15, 0.85)
    );
    return { roverScreenCenter: screenCenter, keepRoverSharp };
  }

  private setFov(target: number, dt: number): void {
    this.currentFov = lerp(this.currentFov, target, clamp(dt * 5.5, 0, 1));
    if (Math.abs(this.camera.fov - this.currentFov) > 0.05) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }
  }
}
