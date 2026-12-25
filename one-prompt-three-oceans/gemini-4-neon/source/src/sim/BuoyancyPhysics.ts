import * as THREE from 'three';
import { OceanParams, getWindVectorXZ } from './OceanParams';
import { sampleTerrainHeight, sampleTerrainNormal } from './TerrainField';
import { GerstnerWaveComponent, sampleOceanSurface, WaveSurfaceSample } from './WaveModel';

export const WATER_DENSITY = 1025.0; // Seawater kg/m^3
export const GRAVITY = 9.81;

export interface BuoyancySamplePoint {
  /** Offset in body-local coordinates (meters) */
  localPos: THREE.Vector3;
  /** Effective sphere radius of this hull sample (meters) */
  radius: number;
  /** Relative share of the body's total displaced volume (weights normalized internally) */
  volumeWeight: number;
}

export interface SampleDebugState {
  worldPos: THREE.Vector3;
  waveHeight: number;
  submergedRatio: number;
  buoyancyForceY: number;
}

export interface FloatingBodyConfig {
  id: string;
  mass: number;
  /** Total hull displaced volume (m^3). Must exceed mass / WATER_DENSITY to float. */
  displacedVolume: number;
  /** Bounding dimensions (width X, height Y, length Z) for inertia tensor */
  dimensions: THREE.Vector3;
  /** Collision radius for body-to-body interactions */
  collisionRadius: number;
  /** Keel draft / bottom clearance for seabed grounding */
  bottomOffset: number;
  /** Linear hydrodynamic drag coefficients in body-local axes (X lateral, Y heave, Z longitudinal) */
  linearDrag: THREE.Vector3;
  /** Quadratic drag coefficients in body-local axes */
  quadraticDrag: THREE.Vector3;
  /** Angular hydrodynamic damping */
  angularDrag: THREE.Vector3;
  /** Windage factor (how strongly wind pushes exposed superstructure) */
  windage: number;
  /** Hydrostatic righting stiffness (helps keep buoys/boats upright) */
  rightingTorque: number;
  /** Distributed hull buoyancy sample points */
  samplePoints: BuoyancySamplePoint[];
  /** Initial world position */
  initialPosition: THREE.Vector3;
  /** Initial yaw in radians */
  initialYaw?: number;
  /** Whether anchored near its spawn (e.g., navigation buoy with mooring chain) */
  tetherRadius?: number;
  tetherStiffness?: number;
}

export class FloatingBody {
  public readonly id: string;
  public readonly mass: number;
  public readonly invMass: number;
  public readonly displacedVolume: number;
  public readonly collisionRadius: number;
  public readonly bottomOffset: number;
  public readonly linearDrag: THREE.Vector3;
  public readonly quadraticDrag: THREE.Vector3;
  public readonly angularDrag: THREE.Vector3;
  public readonly windage: number;
  public readonly rightingTorque: number;
  public readonly samplePoints: BuoyancySamplePoint[];
  public readonly invInertiaLocal: THREE.Vector3;

  public readonly spawnPosition: THREE.Vector3;
  public readonly initialYaw: number;
  public readonly tetherRadius: number;
  public readonly tetherStiffness: number;

  public readonly position: THREE.Vector3;
  public readonly velocity = new THREE.Vector3();
  public readonly quaternion = new THREE.Quaternion();
  public readonly angularVelocity = new THREE.Vector3();

  public readonly forceAccum = new THREE.Vector3();
  public readonly torqueAccum = new THREE.Vector3();
  /** External drive forces (e.g. boat propeller/rudder) held constant across physics substeps */
  public readonly persistentForce = new THREE.Vector3();
  public readonly persistentTorque = new THREE.Vector3();

  public submergedFraction = 0;
  public currentWaveHeight = 0;
  public currentWaterDepth = 18;
  public isGrounded = false;
  public readonly sampleDebug: SampleDebugState[];

  // Reusable scratch vectors to avoid GC churn at 120Hz
  private readonly _worldPt = new THREE.Vector3();
  private readonly _relPos = new THREE.Vector3();
  private readonly _ptVel = new THREE.Vector3();
  private readonly _relVel = new THREE.Vector3();
  private readonly _localRelVel = new THREE.Vector3();
  private readonly _localDrag = new THREE.Vector3();
  private readonly _worldDrag = new THREE.Vector3();
  private readonly _invQuat = new THREE.Quaternion();
  private readonly _torqueTmp = new THREE.Vector3();
  private readonly _upWorld = new THREE.Vector3();
  private readonly _rightingAxis = new THREE.Vector3();
  private readonly _terrainNorm = new THREE.Vector3();
  private readonly _localAngVel = new THREE.Vector3();
  private readonly _localTorque = new THREE.Vector3();
  private readonly _windXZ = new THREE.Vector2();
  private readonly _waveSample: WaveSurfaceSample = {
    height: 0,
    normal: new THREE.Vector3(0, 1, 0),
    velocity: new THREE.Vector3(),
    crestFoam: 0,
    waterDepth: 18,
  };

  constructor(config: FloatingBodyConfig) {
    this.id = config.id;
    this.mass = Math.max(1, config.mass);
    this.invMass = 1.0 / this.mass;
    this.displacedVolume = Math.max(0.01, config.displacedVolume);
    this.collisionRadius = config.collisionRadius;
    this.bottomOffset = config.bottomOffset;
    this.linearDrag = config.linearDrag.clone();
    this.quadraticDrag = config.quadraticDrag.clone();
    this.angularDrag = config.angularDrag.clone();
    this.windage = config.windage;
    this.rightingTorque = config.rightingTorque;

    this.spawnPosition = config.initialPosition.clone();
    this.initialYaw = config.initialYaw ?? 0;
    this.tetherRadius = config.tetherRadius ?? 0;
    this.tetherStiffness = config.tetherStiffness ?? 0;

    // Normalize volume weights so their sum equals 1.0
    const weightSum = config.samplePoints.reduce((acc, p) => acc + Math.max(0.001, p.volumeWeight), 0);
    this.samplePoints = config.samplePoints.map((p) => ({
      localPos: p.localPos.clone(),
      radius: Math.max(0.05, p.radius),
      volumeWeight: Math.max(0.001, p.volumeWeight) / weightSum,
    }));

    // Box inertia tensor approximation: Ixx = m/12 * (h^2 + l^2), etc.
    const w = Math.max(0.2, config.dimensions.x);
    const h = Math.max(0.2, config.dimensions.y);
    const l = Math.max(0.2, config.dimensions.z);
    const ix = (this.mass / 12.0) * (h * h + l * l);
    const iy = (this.mass / 12.0) * (w * w + l * l);
    const iz = (this.mass / 12.0) * (w * w + h * h);
    this.invInertiaLocal = new THREE.Vector3(1 / ix, 1 / iy, 1 / iz);

    this.position = config.initialPosition.clone();
    this.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.initialYaw);

    this.sampleDebug = this.samplePoints.map((p) => ({
      worldPos: p.localPos.clone().add(this.position),
      waveHeight: 0,
      submergedRatio: 0,
      buoyancyForceY: 0,
    }));
  }

  public reset(): void {
    this.position.copy(this.spawnPosition);
    this.velocity.set(0, 0, 0);
    this.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.initialYaw);
    this.angularVelocity.set(0, 0, 0);
    this.forceAccum.set(0, 0, 0);
    this.torqueAccum.set(0, 0, 0);
    this.persistentForce.set(0, 0, 0);
    this.persistentTorque.set(0, 0, 0);
    this.isGrounded = false;
  }

  public clearPersistentForces(): void {
    this.persistentForce.set(0, 0, 0);
    this.persistentTorque.set(0, 0, 0);
  }

  public addPersistentForce(force: THREE.Vector3): void {
    this.persistentForce.add(force);
  }

  public addPersistentTorque(torque: THREE.Vector3): void {
    this.persistentTorque.add(torque);
  }

  public addPersistentForceAtLocalPoint(worldForce: THREE.Vector3, localPoint: THREE.Vector3): void {
    this.persistentForce.add(worldForce);
    this._relPos.copy(localPoint).applyQuaternion(this.quaternion);
    this._torqueTmp.crossVectors(this._relPos, worldForce);
    this.persistentTorque.add(this._torqueTmp);
  }

  public addForce(force: THREE.Vector3): void {
    this.forceAccum.add(force);
  }

  public addTorque(torque: THREE.Vector3): void {
    this.torqueAccum.add(torque);
  }

  public addForceAtLocalPoint(worldForce: THREE.Vector3, localPoint: THREE.Vector3): void {
    this.forceAccum.add(worldForce);
    this._relPos.copy(localPoint).applyQuaternion(this.quaternion);
    this._torqueTmp.crossVectors(this._relPos, worldForce);
    this.torqueAccum.add(this._torqueTmp);
  }

  public getForwardWorld(out = new THREE.Vector3()): THREE.Vector3 {
    // Boat & objects face -Z in Three.js standard forward convention
    return out.set(0, 0, -1).applyQuaternion(this.quaternion).normalize();
  }

  public getRightWorld(out = new THREE.Vector3()): THREE.Vector3 {
    return out.set(1, 0, 0).applyQuaternion(this.quaternion).normalize();
  }

  public step(
    dt: number,
    time: number,
    waves: readonly GerstnerWaveComponent[],
    params: OceanParams,
  ): void {
    if (dt <= 0) return;

    this._invQuat.copy(this.quaternion).invert();

    // 1. Gravity + external drive forces held across substeps
    this.forceAccum.add(this.persistentForce);
    this.torqueAccum.add(this.persistentTorque);
    this.forceAccum.y -= this.mass * GRAVITY;

    // 2. Multi-point Archimedes buoyancy + hydrodynamic drag + orbital wave push
    let totalSubmerged = 0;
    let avgWaveHeight = 0;

    for (let i = 0; i < this.samplePoints.length; i++) {
      const sp = this.samplePoints[i];
      this._relPos.copy(sp.localPos).applyQuaternion(this.quaternion);
      this._worldPt.copy(this.position).add(this._relPos);

      sampleOceanSurface(this._worldPt.x, this._worldPt.z, time, waves, params.waterDepth, this._waveSample);
      const waveY = this._waveSample.height;
      avgWaveHeight += waveY * sp.volumeWeight;

      const depthBelowWave = waveY - (this._worldPt.y - sp.radius);
      const submergedRatio = THREE.MathUtils.clamp(depthBelowWave / (2.0 * sp.radius), 0, 1);
      totalSubmerged += submergedRatio * sp.volumeWeight;

      let buoyForceY = 0;
      if (submergedRatio > 0) {
        const vol = this.displacedVolume * sp.volumeWeight * submergedRatio;
        buoyForceY = WATER_DENSITY * GRAVITY * vol;

        // Vertical Archimedes buoyancy + slight wave-slope lateral drift force
        const slopePush = buoyForceY * 0.14;
        const fx = this._waveSample.normal.x * slopePush;
        const fy = buoyForceY;
        const fz = this._waveSample.normal.z * slopePush;

        this.forceAccum.x += fx;
        this.forceAccum.y += fy;
        this.forceAccum.z += fz;

        // Torque = r x F
        this._torqueTmp.set(fx, fy, fz);
        this._torqueTmp.crossVectors(this._relPos, this._torqueTmp);
        this.torqueAccum.add(this._torqueTmp);

        // Point velocity v_p = v + omega x r
        this._ptVel.crossVectors(this.angularVelocity, this._relPos).add(this.velocity);
        // Relative velocity wrt moving wave water
        this._relVel.subVectors(this._ptVel, this._waveSample.velocity);

        // Transform relative velocity into body-local frame for anisotropic hull drag
        this._localRelVel.copy(this._relVel).applyQuaternion(this._invQuat);

        const subWeight = sp.volumeWeight * submergedRatio;
        this._localDrag.set(
          -(this.linearDrag.x * this._localRelVel.x + this.quadraticDrag.x * this._localRelVel.x * Math.abs(this._localRelVel.x)) * subWeight,
          -(this.linearDrag.y * this._localRelVel.y + this.quadraticDrag.y * this._localRelVel.y * Math.abs(this._localRelVel.y)) * subWeight,
          -(this.linearDrag.z * this._localRelVel.z + this.quadraticDrag.z * this._localRelVel.z * Math.abs(this._localRelVel.z)) * subWeight,
        );

        // Cap drag impulse so high dt or extreme velocity never explodes numerically
        const maxDragForce = (this.mass * 24.0) * subWeight;
        const dragLenSq = this._localDrag.lengthSq();
        if (dragLenSq > maxDragForce * maxDragForce) {
          this._localDrag.multiplyScalar(maxDragForce / Math.sqrt(dragLenSq));
        }

        this._worldDrag.copy(this._localDrag).applyQuaternion(this.quaternion);
        this.forceAccum.add(this._worldDrag);
        this._torqueTmp.crossVectors(this._relPos, this._worldDrag);
        this.torqueAccum.add(this._torqueTmp);
      }

      const dbg = this.sampleDebug[i];
      dbg.worldPos.copy(this._worldPt);
      dbg.waveHeight = waveY;
      dbg.submergedRatio = submergedRatio;
      dbg.buoyancyForceY = buoyForceY;
    }

    this.submergedFraction = totalSubmerged;
    this.currentWaveHeight = avgWaveHeight;

    // 3. Wind force on exposed freeboard above water
    const exposed = 1.0 - totalSubmerged * 0.65;
    if (this.windage > 0 && params.windSpeed > 0.1) {
      getWindVectorXZ(params, this._windXZ);
      const windMag = this.windage * exposed * params.windSpeed * (0.4 + 0.08 * params.windSpeed);
      this.forceAccum.x += this._windXZ.x * windMag;
      this.forceAccum.z += this._windXZ.y * windMag;
    }

    // 4. Hydrostatic righting moment (low metacenter stability)
    if (this.rightingTorque > 0) {
      this._upWorld.set(0, 1, 0).applyQuaternion(this.quaternion);
      this._rightingAxis.crossVectors(this._upWorld, THREE.Object3D.DEFAULT_UP);
      const stabilityFactor = 0.25 + 0.75 * totalSubmerged;
      this.torqueAccum.addScaledVector(this._rightingAxis, this.rightingTorque * stabilityFactor);
    }

    // 5. Mooring tether for anchored buoys
    if (this.tetherRadius > 0 && this.tetherStiffness > 0) {
      const dx = this.position.x - this.spawnPosition.x;
      const dz = this.position.z - this.spawnPosition.z;
      const dist = Math.hypot(dx, dz);
      if (dist > this.tetherRadius) {
        const stretch = dist - this.tetherRadius;
        const pull = stretch * this.tetherStiffness;
        this.forceAccum.x -= (dx / dist) * pull;
        this.forceAccum.z -= (dz / dist) * pull;
      }
    }

    // 6. Angular hydrodynamic damping (in body frame)
    this._localAngVel.copy(this.angularVelocity).applyQuaternion(this._invQuat);
    const dampMul = 0.22 + 0.78 * totalSubmerged;
    this._localTorque.set(
      -this._localAngVel.x * this.angularDrag.x * dampMul,
      -this._localAngVel.y * this.angularDrag.y * dampMul,
      -this._localAngVel.z * this.angularDrag.z * dampMul,
    );
    this._localTorque.applyQuaternion(this.quaternion);
    this.torqueAccum.add(this._localTorque);

    // 7. Seabed / island grounding & shoreline collision response
    const bedHeight = sampleTerrainHeight(this.position.x, this.position.z, params.waterDepth);
    this.currentWaterDepth = Math.max(0, avgWaveHeight - bedHeight);
    const keelY = this.position.y - this.bottomOffset;
    const penetration = bedHeight - keelY;
    this.isGrounded = penetration > 0;

    if (penetration > 0) {
      sampleTerrainNormal(this.position.x, this.position.z, params.waterDepth, this._terrainNorm);
      const springK = this.mass * 42.0;
      const vn = this.velocity.dot(this._terrainNorm);
      const normalForce = Math.max(0, penetration * springK - Math.min(0, vn) * this.mass * 7.5);
      this.forceAccum.addScaledVector(this._terrainNorm, normalForce);

      // Gentle push away from steep island shoreline rocks
      if (this._terrainNorm.y < 0.96) {
        this.forceAccum.x += this._terrainNorm.x * this.mass * 16.0;
        this.forceAccum.z += this._terrainNorm.z * this.mass * 16.0;
      }

      // Grounding friction
      this.velocity.multiplyScalar(Math.max(0, 1.0 - 4.0 * dt));
    }

    // 8. Semi-implicit Euler integration (linear)
    this.velocity.addScaledVector(this.forceAccum, this.invMass * dt);
    // Air resistance
    this.velocity.multiplyScalar(Math.max(0, 1.0 - 0.08 * dt));
    this.position.addScaledVector(this.velocity, dt);

    // Hard seabed floor clamp so nothing ever tunnels beneath the island
    const postBed = sampleTerrainHeight(this.position.x, this.position.z, params.waterDepth);
    const minY = postBed + this.bottomOffset * 0.75;
    if (this.position.y < minY) {
      this.position.y = minY;
      if (this.velocity.y < 0) this.velocity.y *= -0.15;
    }

    // Keep objects inside the playable ocean arena (radius 185m)
    const arenaRadius = 185;
    const rHoriz = Math.hypot(this.position.x, this.position.z);
    if (rHoriz > arenaRadius) {
      const nx = this.position.x / rHoriz;
      const nz = this.position.z / rHoriz;
      this.position.x = nx * arenaRadius;
      this.position.z = nz * arenaRadius;
      const outward = this.velocity.x * nx + this.velocity.z * nz;
      if (outward > 0) {
        this.velocity.x -= nx * outward * 1.4;
        this.velocity.z -= nz * outward * 1.4;
      }
    }

    // 9. Semi-implicit Euler integration (angular in body frame)
    this._localTorque.copy(this.torqueAccum).applyQuaternion(this._invQuat);
    this._localAngVel.copy(this.angularVelocity).applyQuaternion(this._invQuat);
    this._localAngVel.x += this._localTorque.x * this.invInertiaLocal.x * dt;
    this._localAngVel.y += this._localTorque.y * this.invInertiaLocal.y * dt;
    this._localAngVel.z += this._localTorque.z * this.invInertiaLocal.z * dt;

    // Clamp extreme angular velocity
    const maxAng = 4.2;
    if (this._localAngVel.lengthSq() > maxAng * maxAng) {
      this._localAngVel.setLength(maxAng);
    }
    this.angularVelocity.copy(this._localAngVel).applyQuaternion(this.quaternion);

    // Integrate quaternion: dq/dt = 0.5 * omega_quat * q
    const wx = this.angularVelocity.x;
    const wy = this.angularVelocity.y;
    const wz = this.angularVelocity.z;
    const qx = this.quaternion.x;
    const qy = this.quaternion.y;
    const qz = this.quaternion.z;
    const qw = this.quaternion.w;

    const halfDt = 0.5 * dt;
    this.quaternion.set(
      qx + halfDt * (wx * qw + wy * qz - wz * qy),
      qy + halfDt * (wy * qw + wz * qx - wx * qz),
      qz + halfDt * (wz * qw + wx * qy - wy * qx),
      qw + halfDt * (-wx * qx - wy * qy - wz * qz),
    );
    this.quaternion.normalize();

    // Clear accumulators
    this.forceAccum.set(0, 0, 0);
    this.torqueAccum.set(0, 0, 0);
  }
}

export class BuoyancyWorld {
  public readonly bodies: FloatingBody[] = [];
  private readonly _delta = new THREE.Vector3();
  private readonly _relVel = new THREE.Vector3();

  public addBody(body: FloatingBody): FloatingBody {
    this.bodies.push(body);
    return body;
  }

  public removeBody(id: string): void {
    const idx = this.bodies.findIndex((b) => b.id === id);
    if (idx >= 0) this.bodies.splice(idx, 1);
  }

  public step(
    dt: number,
    time: number,
    waves: readonly GerstnerWaveComponent[],
    params: OceanParams,
  ): void {
    const clampedDt = Math.min(dt, 0.05);
    const substeps = Math.max(1, Math.ceil(clampedDt / (1 / 90)));
    const subDt = clampedDt / substeps;

    for (let s = 0; s < substeps; s++) {
      const subTime = time + s * subDt;
      for (let i = 0; i < this.bodies.length; i++) {
        this.bodies[i].step(subDt, subTime, waves, params);
      }
      this.resolveBodyCollisions();
    }

    for (let i = 0; i < this.bodies.length; i++) {
      this.bodies[i].clearPersistentForces();
    }
  }

  private resolveBodyCollisions(): void {
    const n = this.bodies.length;
    for (let i = 0; i < n; i++) {
      const a = this.bodies[i];
      for (let j = i + 1; j < n; j++) {
        const b = this.bodies[j];
        this._delta.subVectors(b.position, a.position);
        this._delta.y *= 0.45; // horizontal-dominant marine contact
        const minDist = a.collisionRadius + b.collisionRadius;
        const distSq = this._delta.lengthSq();
        if (distSq > 1e-6 && distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = this._delta.x / dist;
          const nz = this._delta.z / dist;
          const overlap = minDist - dist;
          const invSum = a.invMass + b.invMass;

          // Position separation
          const sepA = overlap * (a.invMass / invSum);
          const sepB = overlap * (b.invMass / invSum);
          a.position.x -= nx * sepA;
          a.position.z -= nz * sepA;
          b.position.x += nx * sepB;
          b.position.z += nz * sepB;

          // Elastic impulse
          this._relVel.subVectors(b.velocity, a.velocity);
          const velAlongNormal = this._relVel.x * nx + this._relVel.z * nz;
          if (velAlongNormal < 0) {
            const restitution = 0.35;
            const impulse = (-(1 + restitution) * velAlongNormal) / invSum;
            a.velocity.x -= nx * impulse * a.invMass;
            a.velocity.z -= nz * impulse * a.invMass;
            b.velocity.x += nx * impulse * b.invMass;
            b.velocity.z += nz * impulse * b.invMass;
          }
        }
      }
    }
  }
}
