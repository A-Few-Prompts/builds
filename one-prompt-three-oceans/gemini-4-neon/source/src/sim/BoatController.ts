import * as THREE from 'three';
import { FloatingBody, BuoyancySamplePoint } from './BuoyancyPhysics';

export interface BoatInputState {
  throttle: number; // -1 (reverse) to +1 (full ahead)
  steer: number;    // -1 (port/left) to +1 (starboard/right)
  boost: boolean;
  brake: boolean;
}

export interface BoatTelemetry {
  speedKnots: number;
  speedMs: number;
  headingDeg: number;
  pitchDeg: number;
  rollDeg: number;
  waterDepth: number;
  waveHeight: number;
  isGrounded: boolean;
  rudderAngleRad: number;
  throttleActual: number;
  propellerRpm: number;
}

/**
 * Creates a physically calibrated 12-point coastal motorboat rigid body.
 * Length ~ 5.6 m, Beam ~ 2.2 m, Mass ~ 1,150 kg.
 */
export function createBoatBody(initialPosition = new THREE.Vector3(6, 0.25, 16), initialYaw = 0.55): FloatingBody {
  const samplePoints: BuoyancySamplePoint[] = [
    // Bow tip & flared bow shoulders
    { localPos: new THREE.Vector3(0.0, -0.18, -2.55), radius: 0.42, volumeWeight: 0.9 },
    { localPos: new THREE.Vector3(-0.62, -0.22, -1.70), radius: 0.48, volumeWeight: 1.0 },
    { localPos: new THREE.Vector3(0.62, -0.22, -1.70), radius: 0.48, volumeWeight: 1.0 },
    // Midships chine & keel
    { localPos: new THREE.Vector3(-0.95, -0.28, -0.45), radius: 0.55, volumeWeight: 1.25 },
    { localPos: new THREE.Vector3(0.95, -0.28, -0.45), radius: 0.55, volumeWeight: 1.25 },
    { localPos: new THREE.Vector3(0.0, -0.46, -0.20), radius: 0.52, volumeWeight: 1.4 },
    // Aft-midships
    { localPos: new THREE.Vector3(-0.98, -0.26, 0.95), radius: 0.55, volumeWeight: 1.25 },
    { localPos: new THREE.Vector3(0.98, -0.26, 0.95), radius: 0.55, volumeWeight: 1.25 },
    { localPos: new THREE.Vector3(0.0, -0.42, 1.15), radius: 0.50, volumeWeight: 1.3 },
    // Transom / Stern
    { localPos: new THREE.Vector3(-0.82, -0.22, 2.25), radius: 0.50, volumeWeight: 1.1 },
    { localPos: new THREE.Vector3(0.82, -0.22, 2.25), radius: 0.50, volumeWeight: 1.1 },
    { localPos: new THREE.Vector3(0.0, -0.32, 2.45), radius: 0.48, volumeWeight: 1.1 },
  ];

  return new FloatingBody({
    id: 'player-boat',
    mass: 1150,
    displacedVolume: 3.15, // ~2.8x buoyancy reserve so hull rides crisply with dry freeboard
    dimensions: new THREE.Vector3(2.2, 1.3, 5.6),
    collisionRadius: 2.3,
    bottomOffset: 0.62,
    // Anisotropic hull drag: high lateral keel resistance (X), heave damping (Y), sleek forward hull (Z)
    linearDrag: new THREE.Vector3(1950, 2600, 240),
    quadraticDrag: new THREE.Vector3(980, 1450, 95),
    angularDrag: new THREE.Vector3(2800, 2400, 2600),
    windage: 26,
    rightingTorque: 9800,
    samplePoints,
    initialPosition,
    initialYaw,
  });
}

export class BoatController {
  public readonly body: FloatingBody;
  public rudderAngleRad = 0;
  public throttleActual = 0;
  public propellerAngle = 0;
  public wakeIntensity = 0;

  private readonly _forward = new THREE.Vector3();
  private readonly _right = new THREE.Vector3();
  private readonly _thrust = new THREE.Vector3();
  private readonly _sternLocal = new THREE.Vector3(0, -0.32, 2.55);
  private readonly _euler = new THREE.Euler(0, 0, 0, 'YXZ');

  constructor(body: FloatingBody) {
    this.body = body;
  }

  public applyControls(input: BoatInputState, dt: number): void {
    const safeDt = Math.min(dt, 0.05);

    // Smooth engine throttle response
    const targetThrottle = input.brake ? 0 : THREE.MathUtils.clamp(input.throttle, -0.65, 1.0);
    const boostMul = input.boost && targetThrottle > 0.05 ? 1.55 : 1.0;
    this.throttleActual = THREE.MathUtils.lerp(
      this.throttleActual,
      targetThrottle * boostMul,
      1.0 - Math.exp(-5.5 * safeDt),
    );

    // Smooth outboard motor steering angle
    const maxRudder = 0.55; // ~31 deg
    const targetRudder = THREE.MathUtils.clamp(input.steer, -1, 1) * maxRudder;
    this.rudderAngleRad = THREE.MathUtils.lerp(
      this.rudderAngleRad,
      targetRudder,
      1.0 - Math.exp(-9.0 * safeDt),
    );

    this.body.getForwardWorld(this._forward);
    this.body.getRightWorld(this._right);

    // Propeller is submerged when stern buoyancy point has water contact
    const sternSample = this.body.sampleDebug[this.body.sampleDebug.length - 1];
    const propSubmerged = sternSample ? Math.min(1, sternSample.submergedRatio * 1.4) : this.body.submergedFraction;

    // 1. Outboard marine thrust (Newtons) — held across all physics substeps
    const maxThrust = 10800;
    const thrustMag = this.throttleActual * maxThrust * propSubmerged;
    // Slightly horizontalized thrust so bow rises naturally on plane without flipping
    this._thrust.copy(this._forward);
    this._thrust.y *= 0.25;
    this._thrust.normalize().multiplyScalar(thrustMag);
    this.body.addPersistentForceAtLocalPoint(this._thrust, this._sternLocal);

    // 2. Active hydrodynamic steering torque (outboard thrust vectoring + rudder water flow)
    const forwardSpeed = this.body.velocity.dot(this._forward);
    const steerEffectiveness =
      propSubmerged * (Math.abs(this.throttleActual) * 0.85 + Math.min(1.2, Math.abs(forwardSpeed) / 5.5) * 0.75 + 0.12);
    const reverseSign = forwardSpeed < -0.6 && this.throttleActual <= 0 ? -1 : 1;
    // Negative Y angular velocity turns clockwise (starboard / right) in Y-up right-handed coords
    const yawTorque = -this.rudderAngleRad * reverseSign * 8600 * steerEffectiveness;
    this.body.persistentTorque.y += yawTorque;

    // Subtle realistic inward bank when carving a turn at speed
    const bankTorque = -this.rudderAngleRad * Math.max(0, forwardSpeed) * 210 * propSubmerged;
    this.body.persistentTorque.addScaledVector(this._forward, bankTorque);

    // 3. Hydrodynamic brake / sea anchor
    if (input.brake && this.body.submergedFraction > 0.1) {
      this.body.persistentForce.addScaledVector(this.body.velocity, -1850 * this.body.submergedFraction);
    }

    // 4. Spin propeller visually & track wake intensity
    const propSpeed = 8 + Math.abs(this.throttleActual) * 42;
    this.propellerAngle += propSpeed * safeDt * (this.throttleActual >= -0.05 ? 1 : -1);
    this.wakeIntensity = THREE.MathUtils.clamp(
      (Math.abs(forwardSpeed) / 10.0 + Math.abs(this.throttleActual) * 0.45) * propSubmerged,
      0,
      1.3,
    );
  }

  public getTelemetry(): BoatTelemetry {
    this.body.getForwardWorld(this._forward);
    const horizSpeed = Math.hypot(this.body.velocity.x, this.body.velocity.z);
    const speedKnots = horizSpeed * 1.94384;

    // Compass heading: 0° = North (-Z), 90° = East (+X)
    let headingDeg = THREE.MathUtils.radToDeg(Math.atan2(this._forward.x, -this._forward.z));
    if (headingDeg < 0) headingDeg += 360;

    this._euler.setFromQuaternion(this.body.quaternion, 'YXZ');
    const pitchDeg = THREE.MathUtils.radToDeg(this._euler.x);
    const rollDeg = THREE.MathUtils.radToDeg(this._euler.z);

    return {
      speedKnots,
      speedMs: horizSpeed,
      headingDeg,
      pitchDeg,
      rollDeg,
      waterDepth: this.body.currentWaterDepth,
      waveHeight: this.body.currentWaveHeight,
      isGrounded: this.body.isGrounded,
      rudderAngleRad: this.rudderAngleRad,
      throttleActual: this.throttleActual,
      propellerRpm: Math.round(700 + Math.abs(this.throttleActual) * 4200),
    };
  }
}
