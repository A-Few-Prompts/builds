import * as THREE from 'three';
import { clamp, lerp } from '../math/noise';
import { RoverControls, SurfaceType, UpgradeLevels } from '../types';
import { LunarTerrain, BoulderCollider } from '../world/LunarTerrain';
import { LunarRover } from './LunarRover';

export interface ImpactEvent {
  severity: number;       // 0..1+
  point: THREE.Vector3;
  isRolloverScrape: boolean;
}

export interface PhysicsState {
  speedMs: number;
  forwardSpeedMs: number;
  pitchDeg: number;
  rollDeg: number;
  headingDeg: number;
  slipRatio: number;
  groundedWheels: number;
  isOverturned: boolean;
  surfaceType: SurfaceType;
  motorLoad: number;      // 0..1.6 used for battery drain & audio
  terrainHeightUnderChassis: number;
  terrainNormalUnderChassis: THREE.Vector3;
}

/**
 * 6-wheel independent spring-damper rigid-body physics tuned specifically for
 * low-gravity lunar driving (g = 1.62 m/s^2): realistic inertia, wheel slippage,
 * terrain-dependent traction, crater jumps, and rollover mechanics.
 */
export class RoverPhysics {
  public readonly position = new THREE.Vector3(0, 1.1, 0);
  public readonly velocity = new THREE.Vector3();
  public readonly quaternion = new THREE.Quaternion();
  public readonly angularVelocity = new THREE.Vector3();

  public readonly state: PhysicsState = {
    speedMs: 0,
    forwardSpeedMs: 0,
    pitchDeg: 0,
    rollDeg: 0,
    headingDeg: 0,
    slipRatio: 0,
    groundedWheels: 6,
    isOverturned: false,
    surfaceType: 'outpost_pad',
    motorLoad: 0,
    terrainHeightUnderChassis: 0,
    terrainNormalUnderChassis: new THREE.Vector3(0, 1, 0),
  };

  private readonly mass = 780; // kg lunar rover wet mass
  private readonly invMass = 1 / 780;
  // Principal moments of inertia in chassis local frame (Ix pitch, Iy yaw, Iz roll)
  private readonly invInertia = new THREE.Vector3(1 / 1280, 1 / 1550, 1 / 820);

  private currentSteer = 0;
  private wheelAngularVel: number[] = [0, 0, 0, 0, 0, 0];
  private prevCompression: number[] = [0.25, 0.25, 0.25, 0.25, 0.25, 0.25];
  private overturnedTimer = 0;
  private scrapeCooldown = 0;

  // Static structure colliders registered by Outpost & Abandoned Equipment
  private readonly extraColliders: BoulderCollider[] = [];

  // Reusable scratch math objects
  private readonly forceAcc = new THREE.Vector3();
  private readonly torqueAcc = new THREE.Vector3();
  private readonly tmpV1 = new THREE.Vector3();
  private readonly tmpV2 = new THREE.Vector3();
  private readonly tmpV3 = new THREE.Vector3();
  private readonly tmpUp = new THREE.Vector3();
  private readonly tmpFwd = new THREE.Vector3();
  private readonly tmpRight = new THREE.Vector3();
  private readonly tmpNormal = new THREE.Vector3();

  constructor(
    private readonly rover: LunarRover,
    private readonly terrain: LunarTerrain
  ) {
    this.resetAtBase();
  }

  public addStaticCollider(x: number, y: number, z: number, radius: number): void {
    this.extraColliders.push({ x, y, z, radius });
  }

  public resetAtBase(): void {
    const startX = 0;
    const startZ = 0;
    const h = this.terrain.getHeight(startX, startZ);
    this.position.set(startX, h + 1.05, startZ);
    this.velocity.set(0, 0, 0);
    // Face North-Northeast straight down the open departure runway toward Earthrise & EXP-01!
    this.quaternion.setFromEuler(new THREE.Euler(0, -0.16, 0));
    this.angularVelocity.set(0, 0, 0);
    this.currentSteer = 0;
    this.wheelAngularVel.fill(0);
    this.prevCompression.fill(0.25);
    this.overturnedTimer = 0;
    this.state.isOverturned = false;
    this.syncRoverTransform();
  }

  /**
   * Fires emergency RCS thrusters to upright an overturned rover cleanly onto its wheels.
   */
  public triggerSelfRight(): void {
    const h = this.terrain.getHeight(this.position.x, this.position.z);
    const euler = new THREE.Euler().setFromQuaternion(this.quaternion, 'YXZ');
    this.quaternion.setFromEuler(new THREE.Euler(0, euler.y, 0));
    this.position.y = Math.max(this.position.y + 0.95, h + 1.35);
    this.velocity.set(0, 1.4, 0);
    this.angularVelocity.set(0, 0, 0);
    this.overturnedTimer = 0;
    this.state.isOverturned = false;
  }

  public step(
    dt: number,
    controls: RoverControls,
    gravity: number,
    upgrades: UpgradeLevels,
    powerAvailable: boolean,
    onImpact: (ev: ImpactEvent) => void
  ): void {
    const clampedDt = Math.min(dt, 0.05);
    const subSteps = 3;
    const h = clampedDt / subSteps;

    for (let s = 0; s < subSteps; s++) {
      this.stepSub(h, controls, gravity, upgrades, powerAvailable, onImpact);
    }

    this.syncRoverTransform();
    this.computeTelemetry();
  }

  private stepSub(
    dt: number,
    controls: RoverControls,
    gravity: number,
    upgrades: UpgradeLevels,
    powerAvailable: boolean,
    onImpact: (ev: ImpactEvent) => void
  ): void {
    this.forceAcc.set(0, -this.mass * gravity, 0);
    this.torqueAcc.set(0, 0, 0);

    // Local chassis basis in world space
    this.tmpRight.set(1, 0, 0).applyQuaternion(this.quaternion);
    this.tmpUp.set(0, 1, 0).applyQuaternion(this.quaternion);
    this.tmpFwd.set(0, 0, -1).applyQuaternion(this.quaternion);

    const speed = this.velocity.length();
    const fwdSpeed = this.velocity.dot(this.tmpFwd);

    // Smooth steering input with gentle speed sensitivity so high-speed driving stays composed
    const speedSteerScale = clamp(1.0 - speed * 0.024, 0.42, 1.0);
    const maxSteer = 0.54 * speedSteerScale;
    const targetSteer = -controls.steer * maxSteer;
    this.currentSteer = lerp(this.currentSteer, targetSteer, clamp(dt * 8.5, 0, 1));

    // Upgrade bonuses
    const tireGripMult = 1.0 + (upgrades.tires - 1) * 0.18;       // 1.0 -> 1.54
    const suspStiffMult = 1.0 + (upgrades.suspension - 1) * 0.16; // 1.0 -> 1.48
    const impactArmor = 1.0 - (upgrades.suspension - 1) * 0.21;   // 1.0 -> 0.37 damage multiplier

    // Spring stiffness scales proportionally with gravity so low-G Lunar (1.62) has authentic plush suspension travel!
    const gRatio = clamp(gravity / 1.62, 0.45, 6.2);
    const springK = 3650 * (0.45 + 0.55 * gRatio) * suspStiffMult;
    const damperBump = 920 * Math.sqrt(0.45 + 0.55 * gRatio) * Math.sqrt(suspStiffMult);
    const damperRebound = 1150 * Math.sqrt(0.45 + 0.55 * gRatio) * Math.sqrt(suspStiffMult);

    const maxSpeed = controls.boost ? 24.5 : 17.5;
    const driveInput = powerAvailable ? controls.throttle : 0;
    const motorTorqueScale = (controls.boost ? 1.48 : 1.0) * (1.0 + (upgrades.tires - 1) * 0.12);

    let groundedCount = 0;
    let totalSlip = 0;
    let totalLoad = 0;
    let dominantSurface: SurfaceType = 'regolith';

    const restLen = this.rover.suspensionRestLength;
    const wheelR = this.rover.wheelRadius;

    for (let i = 0; i < this.rover.wheels.length; i++) {
      const w = this.rover.wheels[i];
      // Rear counter-steering diminishes above 8 m/s for high-speed stability
      const rearFactor = w.steerFactor < 0 ? w.steerFactor * clamp(1.0 - speed * 0.08, 0.15, 1.0) : w.steerFactor;
      w.steerAngle = this.currentSteer * rearFactor;

      // World position of wheel suspension hardpoint
      const hardpointW = this.tmpV1
        .copy(w.localHardpoint)
        .applyQuaternion(this.quaternion)
        .add(this.position);

      // Query lunar terrain directly below hardpoint (projected along world vertical & chassis down)
      const castX = hardpointW.x - this.tmpUp.x * (restLen * 0.6);
      const castZ = hardpointW.z - this.tmpUp.z * (restLen * 0.6);
      const surf = this.terrain.getSurfaceInfo(castX, castZ, this.tmpNormal);

      // Distance from hardpoint along chassis down (-tmpUp) to ground surface
      const denom = Math.max(0.28, this.tmpUp.dot(surf.normal));
      const vertDistToGround = (hardpointW.y - surf.height) / denom;
      const distToWheelBottom = vertDistToGround - wheelR;

      if (this.tmpUp.y > 0.25 && distToWheelBottom < restLen) {
        groundedCount++;
        dominantSurface = surf.surfaceType;
        w.grounded = true;

        const compression = clamp(restLen - distToWheelBottom, 0, restLen * 1.12);
        const compVel = (compression - this.prevCompression[i]) / dt;
        this.prevCompression[i] = compression;

        // Visual wheel hub offset inside chassis local frame
        w.suspensionOffset = -(restLen - Math.min(compression, restLen * 0.96));
        w.worldContact.set(castX, surf.height, castZ);
        w.contactNormal.copy(surf.normal);

        // Hard bottom-out check for crater landing impact damage
        if (compression > restLen * 0.94 && compVel > 5.4) {
          const severity = clamp((compVel - 5.4) * 0.11 * impactArmor, 0.04, 0.55);
          onImpact({ severity, point: w.worldContact.clone(), isRolloverScrape: false });
        }

        // Hooke's law + asymmetric bump/rebound damping
        const damper = compVel >= 0 ? damperBump : damperRebound;
        let normalForce = Math.max(0, compression * springK + compVel * damper);
        // Clamp extreme bottom-out spike while still catching hard crater falls
        if (compression > restLen * 0.95) {
          normalForce += (compression - restLen * 0.95) * springK * 4.0;
        }
        normalForce = Math.min(normalForce, this.mass * 24);

        // Apply suspension force along surface normal blended with chassis up
        const suspForceDir = this.tmpV2.copy(surf.normal).lerp(this.tmpUp, 0.32).normalize();
        const suspForce = this.tmpV3.copy(suspForceDir).multiplyScalar(normalForce);
        this.addForceAtPoint(suspForce, hardpointW);

        // Wheel contact point velocity
        const rArm = this.tmpV2.subVectors(w.worldContact, this.position);
        const velAtWheel = new THREE.Vector3().crossVectors(this.angularVelocity, rArm).add(this.velocity);

        // Wheel heading & lateral axes projected onto terrain tangent plane
        const wheelFwd = this.tmpFwd.clone().applyAxisAngle(this.tmpUp, w.steerAngle);
        wheelFwd.addScaledVector(surf.normal, -wheelFwd.dot(surf.normal)).normalize();
        const wheelRight = new THREE.Vector3().crossVectors(wheelFwd, surf.normal).normalize();

        const vLong = velAtWheel.dot(wheelFwd);
        const vLat = velAtWheel.dot(wheelRight);

        // Effective traction depends on terrain surface (crater dust vs pad vs rock) + Tire Upgrade
        const effectiveMu = surf.traction * tireGripMult;
        // Max friction circle force at this wheel under low-G normal load (+ slight lunar cleat bite floor)
        const maxFriction = (normalForce + 260 * effectiveMu) * effectiveMu * 1.15;

        // Compute desired longitudinal drive/braking force
        let fLong = 0;
        if (controls.brake) {
          fLong = -clamp(vLong * 950, -maxFriction * 1.15, maxFriction * 1.15);
          this.wheelAngularVel[i] = lerp(this.wheelAngularVel[i], 0, clamp(dt * 12, 0, 1));
        } else if (Math.abs(driveInput) > 0.02) {
          // Electric hub motor: high low-end torque tapering near top speed
          const speedRatio = clamp(Math.abs(vLong) / maxSpeed, 0, 1.3);
          const sameDir = Math.sign(driveInput) === Math.sign(vLong) || Math.abs(vLong) < 0.8;
          const torqueCurve = sameDir ? clamp(1.12 - speedRatio * 0.92, 0.04, 1.15) : 1.45;
          const requestedForce = driveInput * 690 * motorTorqueScale * torqueCurve;
          fLong = clamp(requestedForce, -maxFriction, maxFriction);

          // Wheel rim spins faster than terrain when motor force exceeds loose regolith grip!
          const excessRatio = Math.max(0, (Math.abs(requestedForce) - maxFriction * 0.68) / (maxFriction + 1));
          const targetOmega = (vLong / wheelR) + Math.sign(driveInput) * excessRatio * 14.5;
          this.wheelAngularVel[i] = lerp(this.wheelAngularVel[i], targetOmega, clamp(dt * 10, 0, 1));
          totalLoad += Math.abs(driveInput) * (0.65 + excessRatio * 0.65) * (controls.boost ? 1.6 : 1.0);
        } else {
          // Gentle regolith rolling resistance
          const rollRes = (surf.surfaceType === 'crater_dust' ? 95 : 52) * clamp(Math.abs(vLong), 0, 2);
          fLong = -Math.sign(vLong) * Math.min(rollRes, Math.abs(vLong) * 180);
          this.wheelAngularVel[i] = lerp(this.wheelAngularVel[i], vLong / wheelR, clamp(dt * 14, 0, 1));
        }

        // Lateral cornering force (low-G allows expressive dusty drifts at high speed!)
        const corneringStiffness = 540 * effectiveMu;
        const fLatRaw = -vLat * corneringStiffness;
        // Friction circle coupling: spinning wheels lose lateral grip naturally!
        const availLat = Math.sqrt(Math.max(100, maxFriction * maxFriction - fLong * fLong * 0.65));
        const fLat = clamp(fLatRaw, -availLat, availLat);

        // Compute slip ratio for dust particles, tire tracks darkening, and telemetry
        const rimSpeed = this.wheelAngularVel[i] * wheelR;
        const longSlip = clamp(Math.abs(rimSpeed - vLong) / (Math.abs(vLong) + 2.4), 0, 1);
        const latSlip = clamp(Math.abs(vLat) / (Math.abs(vLong) + 3.2), 0, 1);
        w.slip = clamp(Math.max(longSlip, latSlip * 0.9), 0, 1);
        totalSlip += w.slip;

        // Apply combined tire traction force slightly below chassis center for authentic body roll
        const tireForce = wheelFwd.multiplyScalar(fLong).addScaledVector(wheelRight, fLat);
        const forcePoint = hardpointW.clone().addScaledVector(this.tmpUp, -0.32);
        this.addForceAtPoint(tireForce, forcePoint);
      } else {
        // Airborne wheel: extends smoothly to full droop
        w.grounded = false;
        w.slip = 0;
        this.prevCompression[i] = 0;
        w.suspensionOffset = lerp(w.suspensionOffset, -restLen, clamp(dt * 9, 0, 1));
        if (Math.abs(driveInput) > 0.05) {
          this.wheelAngularVel[i] = lerp(this.wheelAngularVel[i], driveInput * 18, clamp(dt * 4, 0, 1));
          totalLoad += Math.abs(driveInput) * 0.25;
        } else {
          this.wheelAngularVel[i] *= 1.0 - clamp(dt * 1.2, 0, 0.2);
        }
      }

      // Advance visible wheel rotation angle (negative around local X moves forward along -Z)
      w.spinAngle -= this.wheelAngularVel[i] * dt;
    }

    // --- Anti-roll bar / active lunar attitude damping (keeps driving fun yet physically responsive) ---
    if (groundedCount >= 3) {
      // Subtle gyroscopic roll stabilization scaled by Suspension upgrade
      const localAngVel = this.angularVelocity.clone().applyQuaternion(this.quaternion.clone().invert());
      const stab = 240 * suspStiffMult;
      const dampLocal = new THREE.Vector3(
        -localAngVel.x * stab * 1.1,
        -localAngVel.y * 280,
        -localAngVel.z * stab * 1.45
      );
      this.torqueAcc.add(dampLocal.applyQuaternion(this.quaternion));
    } else if (groundedCount === 0) {
      // Subtle mid-air reaction-wheel stabilization while airborne in low gravity
      this.angularVelocity.multiplyScalar(1.0 - clamp(dt * 0.45, 0, 0.2));
      // Allow subtle pitch/yaw trim in low-G jumps using controls
      const airTrim = new THREE.Vector3(controls.throttle * 110, -controls.steer * 140, 0)
        .applyQuaternion(this.quaternion);
      this.torqueAcc.add(airTrim);
    }

    // --- Chassis roof/hull ground contact & rollover collision ---
    const chassisGround = this.terrain.getSurfaceInfo(this.position.x, this.position.z, this.tmpNormal);
    this.state.terrainHeightUnderChassis = chassisGround.height;
    this.state.terrainNormalUnderChassis.copy(chassisGround.normal);

    const minHullY = chassisGround.height + (this.tmpUp.y < 0.3 ? 0.78 : 0.48);
    if (this.position.y < minHullY) {
      const pen = minHullY - this.position.y;
      this.position.y = minHullY;
      const vn = this.velocity.dot(chassisGround.normal);
      if (vn < 0) {
        const impactSpd = -vn;
        this.velocity.addScaledVector(chassisGround.normal, impactSpd * 1.18);
        // Sliding friction if hull scrapes ground
        this.velocity.multiplyScalar(0.92);
        this.angularVelocity.multiplyScalar(0.86);
        if (impactSpd > 3.2 && this.scrapeCooldown <= 0) {
          const sev = clamp((impactSpd - 3.2) * 0.14 * impactArmor, 0.05, 0.6);
          onImpact({
            severity: sev,
            point: this.position.clone().setY(chassisGround.height + 0.2),
            isRolloverScrape: this.tmpUp.y < 0.35,
          });
          this.scrapeCooldown = 0.4;
        }
      } else {
        this.forceAcc.y += pen * 4200;
      }
    }

    // --- Integrate linear & angular velocities ---
    this.velocity.addScaledVector(this.forceAcc, this.invMass * dt);
    // Tiny vacuum numerical stability cap (no atmospheric drag!)
    if (this.velocity.lengthSq() > 36 * 36) {
      this.velocity.setLength(36);
    }
    this.position.addScaledVector(this.velocity, dt);

    // Angular acceleration in local principal axes
    const invQ = this.quaternion.clone().invert();
    const localTorque = this.torqueAcc.clone().applyQuaternion(invQ);
    const localAlpha = new THREE.Vector3(
      localTorque.x * this.invInertia.x,
      localTorque.y * this.invInertia.y,
      localTorque.z * this.invInertia.z
    );
    const worldAlpha = localAlpha.applyQuaternion(this.quaternion);
    this.angularVelocity.addScaledVector(worldAlpha, dt);
    this.angularVelocity.multiplyScalar(1.0 - clamp(dt * 0.25, 0, 0.1));

    // Integrate orientation quaternion
    const angSpd = this.angularVelocity.length();
    if (angSpd > 1e-5) {
      const dq = new THREE.Quaternion().setFromAxisAngle(
        this.angularVelocity.clone().divideScalar(angSpd),
        angSpd * dt
      );
      this.quaternion.premultiply(dq).normalize();
    }

    // --- Solid collisions with scattered lunar boulders, outpost modules & derelicts ---
    this.resolveObstacleCollisions(impactArmor, onImpact);

    // --- Keep inside expansive playable lunar sector (±840m rim wall) ---
    const bound = this.terrain.worldHalf - 55;
    if (Math.abs(this.position.x) > bound) {
      this.position.x = Math.sign(this.position.x) * bound;
      this.velocity.x *= -0.35;
    }
    if (Math.abs(this.position.z) > bound) {
      this.position.z = Math.sign(this.position.z) * bound;
      this.velocity.z *= -0.35;
    }

    // --- Overturned state check ---
    if (this.scrapeCooldown > 0) this.scrapeCooldown -= dt;
    if (this.tmpUp.y < 0.24 && speed < 3.5) {
      this.overturnedTimer += dt;
    } else if (this.tmpUp.y > 0.55) {
      this.overturnedTimer = Math.max(0, this.overturnedTimer - dt * 2);
    }
    this.state.isOverturned = this.overturnedTimer > 1.1;

    this.state.groundedWheels = groundedCount;
    this.state.slipRatio = groundedCount > 0 ? totalSlip / groundedCount : 0;
    this.state.surfaceType = dominantSurface;
    this.state.motorLoad = totalLoad / 6;
    this.state.forwardSpeedMs = fwdSpeed;
  }

  private addForceAtPoint(force: THREE.Vector3, worldPoint: THREE.Vector3): void {
    this.forceAcc.add(force);
    const r = worldPoint.clone().sub(this.position);
    this.torqueAcc.add(r.cross(force));
  }

  private resolveObstacleCollisions(
    impactArmor: number,
    onImpact: (ev: ImpactEvent) => void
  ): void {
    const roverRadius = 1.62;
    const checkList = (list: BoulderCollider[]) => {
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        const dx = this.position.x - c.x;
        const dz = this.position.z - c.z;
        const minDist = roverRadius + c.radius;
        const distSq = dx * dx + dz * dz;
        if (distSq >= minDist * minDist || distSq < 1e-6) continue;

        // Vertical check (allow clearing low rocks during big jumps)
        if (this.position.y - c.y > c.radius + 1.25) continue;

        const dist = Math.sqrt(distSq);
        const nx = dx / dist;
        const nz = dz / dist;
        const overlap = minDist - dist;

        this.position.x += nx * overlap;
        this.position.z += nz * overlap;

        const vn = this.velocity.x * nx + this.velocity.z * nz;
        if (vn < 0) {
          const hitSpeed = -vn;
          const restitution = 0.28;
          this.velocity.x -= (1 + restitution) * vn * nx;
          this.velocity.z -= (1 + restitution) * vn * nz;
          this.velocity.y += Math.min(hitSpeed * 0.14, 1.8);

          // Spin torque from glancing collision
          this.angularVelocity.y += (nx * this.velocity.z - nz * this.velocity.x) * 0.08;

          if (hitSpeed > 2.4 && this.scrapeCooldown <= 0) {
            const severity = clamp((hitSpeed - 2.4) * 0.095 * impactArmor, 0.04, 0.65);
            onImpact({
              severity,
              point: new THREE.Vector3(c.x + nx * c.radius, this.position.y, c.z + nz * c.radius),
              isRolloverScrape: false,
            });
            this.scrapeCooldown = 0.28;
          }
        }
      }
    };

    checkList(this.terrain.colliders);
    checkList(this.extraColliders);
  }

  private syncRoverTransform(): void {
    this.rover.root.position.copy(this.position);
    this.rover.root.quaternion.copy(this.quaternion);
  }

  private computeTelemetry(): void {
    this.state.speedMs = this.velocity.length();
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.quaternion);

    this.state.pitchDeg = THREE.MathUtils.radToDeg(Math.asin(clamp(fwd.y, -1, 1)));
    this.state.rollDeg = THREE.MathUtils.radToDeg(Math.asin(clamp(right.y, -1, 1)));
    // Compass heading: 0 = North (-Z), 90 = East (+X), 180 = South (+Z), 270 = West (-X)
    const rawHeading = THREE.MathUtils.radToDeg(Math.atan2(fwd.x, -fwd.z));
    this.state.headingDeg = (rawHeading + 360) % 360;
  }
}
