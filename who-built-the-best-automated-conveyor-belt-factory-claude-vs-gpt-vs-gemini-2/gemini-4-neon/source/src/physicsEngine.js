import * as THREE from 'three';
import { MATERIAL_SPECS } from './materials.js';

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _local = new THREE.Vector3();
const _worldPt = new THREE.Vector3();
const _normal = new THREE.Vector3();
const _relVel = new THREE.Vector3();
const _rA = new THREE.Vector3();
const _rB = new THREE.Vector3();
const _crossA = new THREE.Vector3();
const _crossB = new THREE.Vector3();
const _tmpQ = new THREE.Quaternion();
const _invQ = new THREE.Quaternion();
const _mat3 = new THREE.Matrix3();
const _m4 = new THREE.Matrix4();

const BOX_CORNERS = [
  [-1, -1, -1], [1, -1, -1], [-1, 1, -1], [1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [-1, 1, 1], [1, 1, 1],
];

/**
 * High-performance 3D Rigid Body, Secondary Impact & Debris Stacking Engine.
 *
 * Features:
 *  - Full 3D linear + angular rigid body dynamics (principal box & sphere inertia tensors)
 *  - Exact 8-corner OBB vs ground contact manifold with Coulomb friction & restitution
 *  - Dynamic Rigid Body vs Intact Structural Elements collisions:
 *      reads real impact impulse & kinetic energy and injects dynamic loads + damage
 *      into StructuralSolver to drive genuine cascading pancake collapses!
 *  - Spatial-hashed Rigid Body vs Rigid Body debris collision & pile stacking
 *  - Automatic sleep/wake so settled rubble mounds rest cleanly at 60 FPS
 *  - Secondary impact shattering: large falling structural slabs/columns/walls shatter
 *    into angular sculpted debris chunks + rebar + dust on high-speed impact!
 */
export class PhysicsEngine {
  constructor() {
    this.bodies = [];
    this.nextBodyId = 1;
    this.gravity = 9.81;
    this.lastStepMs = 0;
    this.maxDynamicBodies = 260;

    // Callbacks hooked by simulation orchestrator
    this.onImpactIntact = null;     // (body, intactEl, impulseKN, impactPoint, normal, impactSpeed)
    this.onGroundImpact = null;     // (body, impactPoint, impactSpeed, impulse)
    this.onSecondaryShatter = null; // (body, impactPoint, impactSpeed)
  }

  clear() {
    this.bodies = [];
  }

  /**
   * Create a rigid body (box OBB or sphere).
   */
  addBody(opts) {
    const mat = MATERIAL_SPECS[opts.material || 'concrete'] || MATERIAL_SPECS.concrete;
    const shape = opts.shape || 'box';
    const mass = Math.max(5, opts.mass || 250);
    const invMass = 1.0 / mass;

    const halfExtents = opts.halfExtents
      ? opts.halfExtents.clone()
      : new THREE.Vector3(0.4, 0.4, 0.4);
    const radius = opts.radius || halfExtents.length();

    // Principal inertia tensor in local coordinates
    const invInertiaLocal = new THREE.Vector3();
    if (shape === 'sphere') {
      const I = 0.4 * mass * radius * radius;
      invInertiaLocal.set(1 / I, 1 / I, 1 / I);
    } else {
      const wx = halfExtents.x * 2;
      const wy = halfExtents.y * 2;
      const wz = halfExtents.z * 2;
      const ix = (mass / 12) * (wy * wy + wz * wz);
      const iy = (mass / 12) * (wx * wx + wz * wz);
      const iz = (mass / 12) * (wx * wx + wy * wy);
      invInertiaLocal.set(1 / Math.max(0.5, ix), 1 / Math.max(0.5, iy), 1 / Math.max(0.5, iz));
    }

    const body = {
      id: this.nextBodyId++,
      kind: opts.kind || 'debris', // 'structural' | 'debris' | 'projectile'
      structuralType: opts.structuralType || null,
      material: mat.id,
      shape,
      pos: opts.pos.clone(),
      quat: opts.quat ? opts.quat.clone() : new THREE.Quaternion(),
      vel: opts.vel ? opts.vel.clone() : new THREE.Vector3(),
      angVel: opts.angVel ? opts.angVel.clone() : new THREE.Vector3(),
      mass,
      invMass,
      halfExtents,
      radius,
      boundingRadius: shape === 'sphere' ? radius : halfExtents.length(),
      invInertiaLocal,
      restitution: opts.restitution !== undefined ? opts.restitution : mat.restitution,
      friction: opts.friction !== undefined ? opts.friction : mat.friction,
      asleep: false,
      sleepTimer: 0,
      age: 0,
      shatterThreshold: opts.shatterThreshold || Infinity,
      canShatter: !!opts.canShatter,
      shattered: false,
      mesh: opts.mesh || null,
      extraMesh: opts.extraMesh || null,
      userData: opts.userData || null,
    };

    this.bodies.push(body);
    return body;
  }

  /**
   * Enforce clean performance budget by gracefully recycling oldest sleeping tiny debris
   * while preserving large hero structural pieces and projectiles.
   */
  trimDebris(onRemoveBody) {
    if (this.bodies.length <= this.maxDynamicBodies) return;
    let excess = this.bodies.length - this.maxDynamicBodies;

    for (let i = 0; i < this.bodies.length && excess > 0; i++) {
      const b = this.bodies[i];
      if (b.kind === 'debris' && (b.asleep || b.age > 7.0)) {
        if (onRemoveBody) onRemoveBody(b);
        this.bodies.splice(i, 1);
        i--;
        excess--;
      }
    }
    // Second pass if still over budget
    for (let i = 0; i < this.bodies.length && excess > 0; i++) {
      const b = this.bodies[i];
      if (b.kind === 'debris') {
        if (onRemoveBody) onRemoveBody(b);
        this.bodies.splice(i, 1);
        i--;
        excess--;
      }
    }
  }

  /**
   * Apply world-space impulse at world-space contact point on a rigid body.
   */
  applyImpulse(body, impulse, contactPoint) {
    if (body.invMass === 0) return;
    body.asleep = false;
    body.sleepTimer = 0;

    body.vel.addScaledVector(impulse, body.invMass);

    _rA.subVectors(contactPoint, body.pos);
    _crossA.crossVectors(_rA, impulse); // world torque impulse

    // Convert torque impulse to body local frame, scale by invInertiaLocal, rotate back
    _invQ.copy(body.quat).invert();
    _crossA.applyQuaternion(_invQ);
    _crossA.multiply(body.invInertiaLocal);
    _crossA.applyQuaternion(body.quat);

    body.angVel.add(_crossA);
  }

  /**
   * Compute angular denominator term: ((I^-1 (r x n)) x r) . n
   */
  _angularTerm(body, r, dir) {
    _crossA.crossVectors(r, dir);
    _invQ.copy(body.quat).invert();
    _crossA.applyQuaternion(_invQ);
    _crossA.multiply(body.invInertiaLocal);
    _crossA.applyQuaternion(body.quat);
    _crossB.crossVectors(_crossA, r);
    return _crossB.dot(dir);
  }

  /**
   * Advance all active rigid bodies with sub-stepping for crisp tunneling-free impacts.
   */
  step(dt, intactElements, onRemoveBody) {
    const t0 = performance.now();
    if (dt <= 0 || this.bodies.length === 0) {
      this.lastStepMs = 0;
      return;
    }

    const substeps = dt > 0.012 ? 2 : 1;
    const h = dt / substeps;
    const g = this.gravity;

    for (let s = 0; s < substeps; s++) {
      // 1. Integrate forces & velocities
      for (let i = 0; i < this.bodies.length; i++) {
        const b = this.bodies[i];
        b.age += h;
        if (b.asleep) continue;

        b.vel.y -= g * h;

        // Mild aerodynamic & rotational drag
        const linDamp = Math.exp(-0.18 * h);
        const angDamp = Math.exp(-0.42 * h);
        b.vel.multiplyScalar(linDamp);
        b.angVel.multiplyScalar(angDamp);

        // Cap extreme velocities for rock-solid numerical stability
        const speedSq = b.vel.lengthSq();
        if (speedSq > 45 * 45) b.vel.multiplyScalar(45 / Math.sqrt(speedSq));
        const angSq = b.angVel.lengthSq();
        if (angSq > 16 * 16) b.angVel.multiplyScalar(16 / Math.sqrt(angSq));

        b.pos.addScaledVector(b.vel, h);

        // Quaternion angular integration: q' = q + 0.5 * h * (0, w) * q
        const wx = b.angVel.x * h * 0.5;
        const wy = b.angVel.y * h * 0.5;
        const wz = b.angVel.z * h * 0.5;
        const qx = b.quat.x, qy = b.quat.y, qz = b.quat.z, qw = b.quat.w;
        b.quat.set(
          qx + (wx * qw + wy * qz - wz * qy),
          qy + (wy * qw + wz * qx - wx * qz),
          qz + (wz * qw + wx * qy - wy * qx),
          qw + (-wx * qx - wy * qy - wz * qz)
        ).normalize();
      }

      // 2. Collide against Ground Plane (y = 0)
      for (let i = 0; i < this.bodies.length; i++) {
        const b = this.bodies[i];
        if (b.asleep || b.shattered) continue;
        this._resolveGroundCollision(b, h);
      }

      // 3. Collide Dynamic Bodies against Intact Building Elements (Secondary Impacts!)
      if (intactElements && intactElements.length > 0) {
        for (let i = 0; i < this.bodies.length; i++) {
          const b = this.bodies[i];
          if (b.asleep || b.shattered) continue;
          // Tiny settled debris shouldn't waste cycles testing intact high-up floors
          if (b.kind === 'debris' && b.vel.lengthSq() < 1.2) continue;
          this._resolveIntactCollisions(b, intactElements, h);
        }
      }

      // 4. Spatial-Hash Dynamic Body vs Dynamic Body Collisions (Rubble Stacking!)
      this._resolveBodyPairCollisions(h);

      // 5. Sleep check & out-of-bounds cleanup
      for (let i = this.bodies.length - 1; i >= 0; i--) {
        const b = this.bodies[i];
        if (b.shattered || b.pos.y < -15 || Math.abs(b.pos.x) > 85 || Math.abs(b.pos.z) > 85) {
          if (onRemoveBody) onRemoveBody(b);
          this.bodies.splice(i, 1);
          continue;
        }
        if (!b.asleep) {
          const linSpdSq = b.vel.lengthSq();
          const angSpdSq = b.angVel.lengthSq();
          if (linSpdSq < 0.035 && angSpdSq < 0.045 && b.pos.y < 14.0) {
            b.sleepTimer += h;
            if (b.sleepTimer > 0.65) {
              b.asleep = true;
              b.vel.set(0, 0, 0);
              b.angVel.set(0, 0, 0);
            }
          } else {
            b.sleepTimer = 0;
          }
        }
      }
    }

    // Sync Three.js transforms
    for (let i = 0; i < this.bodies.length; i++) {
      const b = this.bodies[i];
      if (b.mesh) {
        b.mesh.position.copy(b.pos);
        b.mesh.quaternion.copy(b.quat);
      }
      if (b.extraMesh) {
        b.extraMesh.position.copy(b.pos);
        b.extraMesh.quaternion.copy(b.quat);
      }
    }

    this.trimDebris(onRemoveBody);
    this.lastStepMs = performance.now() - t0;
  }

  _resolveGroundCollision(b, h) {
    if (b.pos.y - b.boundingRadius > 0.02) return;

    const up = _normal.set(0, 1, 0);
    let maxImpactSpeed = 0;
    let deepestY = 0;
    let hitPoint = null;

    if (b.shape === 'sphere') {
      const pen = b.radius - b.pos.y;
      if (pen > 0) {
        b.pos.y += pen;
        _worldPt.set(b.pos.x, 0, b.pos.z);
        _rA.subVectors(_worldPt, b.pos);
        _relVel.copy(b.vel).add(_crossA.crossVectors(b.angVel, _rA));
        const vn = _relVel.y;
        if (vn < 0) {
          maxImpactSpeed = -vn;
          hitPoint = _worldPt.clone();
          const e = maxImpactSpeed > 1.2 ? b.restitution : 0;
          const denom = b.invMass + this._angularTerm(b, _rA, up);
          const jn = -(1 + e) * vn / denom;
          _v1.set(0, jn, 0);
          this.applyImpulse(b, _v1, _worldPt);

          // Tangential ground friction
          _v2.set(_relVel.x, 0, _relVel.z);
          const vt = _v2.length();
          if (vt > 1e-4) {
            _v2.multiplyScalar(1 / vt);
            const denomT = b.invMass + this._angularTerm(b, _rA, _v2);
            let jt = -vt / denomT;
            const maxJt = jn * b.friction;
            jt = Math.max(-maxJt, Math.min(maxJt, jt));
            _v1.copy(_v2).multiplyScalar(jt);
            this.applyImpulse(b, _v1, _worldPt);
          }
        }
      }
    } else {
      // Exact 8-corner OBB vs Ground contact manifold
      const hx = b.halfExtents.x;
      const hy = b.halfExtents.y;
      const hz = b.halfExtents.z;

      let contactCount = 0;
      for (let c = 0; c < 8; c++) {
        const corner = BOX_CORNERS[c];
        _local.set(corner[0] * hx, corner[1] * hy, corner[2] * hz);
        _local.applyQuaternion(b.quat);
        const wy = b.pos.y + _local.y;
        if (wy < 0) {
          contactCount++;
          const pen = -wy;
          if (pen > deepestY) {
            deepestY = pen;
            hitPoint = new THREE.Vector3(b.pos.x + _local.x, 0, b.pos.z + _local.z);
          }

          _worldPt.set(b.pos.x + _local.x, wy, b.pos.z + _local.z);
          _rA.copy(_local);
          _relVel.copy(b.vel).add(_crossA.crossVectors(b.angVel, _rA));
          const vn = _relVel.y;

          if (vn < 0) {
            if (-vn > maxImpactSpeed) maxImpactSpeed = -vn;
            const e = -vn > 1.3 ? b.restitution : 0.0;
            const denom = b.invMass + this._angularTerm(b, _rA, up);
            const jn = (-(1 + e) * vn / denom) * (contactCount > 1 ? 0.65 : 1.0);
            if (jn > 0) {
              _v1.set(0, jn, 0);
              this.applyImpulse(b, _v1, _worldPt);

              // Recompute tangential velocity for friction
              _relVel.copy(b.vel).add(_crossA.crossVectors(b.angVel, _rA));
              _v2.set(_relVel.x, 0, _relVel.z);
              const vt = _v2.length();
              if (vt > 1e-4) {
                _v2.multiplyScalar(1 / vt);
                const denomT = b.invMass + this._angularTerm(b, _rA, _v2);
                let jt = -vt / denomT;
                const maxJt = jn * b.friction;
                jt = Math.max(-maxJt, Math.min(maxJt, jt));
                _v1.copy(_v2).multiplyScalar(jt);
                this.applyImpulse(b, _v1, _worldPt);
              }
            }
          }
        }
      }
      if (deepestY > 0) {
        b.pos.y += deepestY * 0.88;
        // Extra rotational damping when resting flat on ground so slabs settle naturally
        if (contactCount >= 3 && maxImpactSpeed < 1.2) {
          b.angVel.multiplyScalar(0.84);
          b.vel.x *= 0.90;
          b.vel.z *= 0.90;
        }
      }
    }

    if (hitPoint && maxImpactSpeed > 2.2) {
      const impulse = b.mass * maxImpactSpeed;
      if (this.onGroundImpact) {
        this.onGroundImpact(b, hitPoint, maxImpactSpeed, impulse);
      }
      // Secondary shatter when heavy falling structural slabs/walls/columns slam the ground!
      if (b.canShatter && !b.shattered && maxImpactSpeed >= b.shatterThreshold) {
        b.shattered = true;
        if (this.onSecondaryShatter) {
          this.onSecondaryShatter(b, hitPoint, maxImpactSpeed);
        }
      }
    }
  }

  _resolveIntactCollisions(b, intactElements, h) {
    const bRad = b.boundingRadius;
    const bx = b.pos.x, by = b.pos.y, bz = b.pos.z;

    for (let i = 0; i < intactElements.length; i++) {
      const el = intactElements[i];
      if (el.state !== 'intact') continue;

      // Fast sphere-AABB broadphase
      const eh = el.worldHalfExtents;
      const dx = bx - el.pos.x;
      const dy = by - el.pos.y;
      const dz = bz - el.pos.z;

      const sumX = eh.x + bRad;
      const sumY = eh.y + bRad;
      const sumZ = eh.z + bRad;
      if (Math.abs(dx) > sumX || Math.abs(dy) > sumY || Math.abs(dz) > sumZ) continue;

      // Closest point on intact element AABB to body center (or OBB extent test)
      const cx = Math.max(-eh.x, Math.min(eh.x, dx));
      const cy = Math.max(-eh.y, Math.min(eh.y, dy));
      const cz = Math.max(-eh.z, Math.min(eh.z, dz));

      // Effective dynamic radius along collision axis
      let effR;
      if (b.shape === 'sphere') {
        effR = b.radius;
      } else {
        // Compute tighter projected OBB radius along displacement direction
        _v3.set(dx - cx, dy - cy, dz - cz);
        const len = _v3.length();
        if (len > 1e-4) {
          _v3.multiplyScalar(1 / len);
          _invQ.copy(b.quat).invert();
          _v4.copy(_v3).applyQuaternion(_invQ);
          effR =
            Math.abs(_v4.x) * b.halfExtents.x +
            Math.abs(_v4.y) * b.halfExtents.y +
            Math.abs(_v4.z) * b.halfExtents.z;
        } else {
          effR = Math.min(b.halfExtents.x, b.halfExtents.y, b.halfExtents.z);
        }
      }

      const diffX = dx - cx;
      const diffY = dy - cy;
      const diffZ = dz - cz;
      const distSq = diffX * diffX + diffY * diffY + diffZ * diffZ;

      let nx, ny, nz, pen;
      if (distSq > 1e-8) {
        const dist = Math.sqrt(distSq);
        if (dist >= effR) continue;
        nx = diffX / dist;
        ny = diffY / dist;
        nz = diffZ / dist;
        pen = effR - dist;
      } else {
        // Center is inside intact AABB — push along shallowest axis
        const ox = eh.x - Math.abs(dx);
        const oy = eh.y - Math.abs(dy);
        const oz = eh.z - Math.abs(dz);
        if (oy <= ox && oy <= oz) {
          nx = 0; ny = dy >= 0 ? 1 : -1; nz = 0;
          pen = oy + effR * 0.5;
        } else if (ox <= oz) {
          nx = dx >= 0 ? 1 : -1; ny = 0; nz = 0;
          pen = ox + effR * 0.5;
        } else {
          nx = 0; ny = 0; nz = dz >= 0 ? 1 : -1;
          pen = oz + effR * 0.5;
        }
      }

      _normal.set(nx, ny, nz);
      _worldPt.set(el.pos.x + cx, el.pos.y + cy, el.pos.z + cz);
      _rA.subVectors(_worldPt, b.pos);
      _relVel.copy(b.vel).add(_crossA.crossVectors(b.angVel, _rA));
      const vn = _relVel.dot(_normal);

      // Positional separation
      b.pos.addScaledVector(_normal, pen * 0.85);

      if (vn < 0) {
        const impactSpeed = -vn;
        const e = impactSpeed > 1.5 ? Math.min(0.35, b.restitution) : 0;
        const denom = b.invMass + this._angularTerm(b, _rA, _normal);
        const jn = -(1 + e) * vn / denom;

        // Calculate real engineering impact force (kN) transferred into the intact element!
        // Peak short-duration collision force F = impulse / dt_impact (~0.055s structural shock pulse)
        const impulseKN = (jn / 1000.0) / 0.055;

        // Notify simulation so intact element absorbs dynamic load & can fracture immediately!
        let punchedThrough = false;
        if (this.onImpactIntact && impactSpeed > 1.1) {
          punchedThrough = this.onImpactIntact(
            b,
            el,
            impulseKN,
            _worldPt.clone(),
            _normal.clone(),
            impactSpeed
          );
        }

        if (punchedThrough) {
          // Momentum loss from smashing right through a floor/wall/window!
          b.vel.multiplyScalar(el.type === 'window' ? 0.94 : 0.62);
        } else {
          // Elastic-plastic rebound off intact structure
          _v1.copy(_normal).multiplyScalar(jn);
          this.applyImpulse(b, _v1, _worldPt);

          // Tangential friction
          _v2.copy(_relVel).addScaledVector(_normal, -vn);
          const vt = _v2.length();
          if (vt > 1e-4) {
            _v2.multiplyScalar(1 / vt);
            const denomT = b.invMass + this._angularTerm(b, _rA, _v2);
            let jt = -vt / denomT;
            const maxJt = jn * b.friction;
            jt = Math.max(-maxJt, Math.min(maxJt, jt));
            _v1.copy(_v2).multiplyScalar(jt);
            this.applyImpulse(b, _v1, _worldPt);
          }
        }

        // Heavy structural element hitting an intact slab at high speed can also shatter!
        if (b.canShatter && !b.shattered && impactSpeed >= b.shatterThreshold * 1.1) {
          b.shattered = true;
          if (this.onSecondaryShatter) {
            this.onSecondaryShatter(b, _worldPt.clone(), impactSpeed);
          }
          break;
        }
      }
    }
  }

  _resolveBodyPairCollisions(h) {
    const n = this.bodies.length;
    if (n < 2) return;

    // Spatial hash grid (cellSize = 2.6 m) for fast O(N) broadphase
    const cellSize = 2.6;
    const invCell = 1 / cellSize;
    const grid = new Map();

    for (let i = 0; i < n; i++) {
      const b = this.bodies[i];
      if (b.shattered) continue;
      const r = b.boundingRadius;
      const minX = Math.floor((b.pos.x - r) * invCell);
      const maxX = Math.floor((b.pos.x + r) * invCell);
      const minY = Math.floor((b.pos.y - r) * invCell);
      const maxY = Math.floor((b.pos.y + r) * invCell);
      const minZ = Math.floor((b.pos.z - r) * invCell);
      const maxZ = Math.floor((b.pos.z + r) * invCell);

      for (let gx = minX; gx <= maxX; gx++) {
        for (let gy = minY; gy <= maxY; gy++) {
          for (let gz = minZ; gz <= maxZ; gz++) {
            const key = (gx * 73856093) ^ (gy * 19349663) ^ (gz * 83492791);
            let bucket = grid.get(key);
            if (!bucket) {
              bucket = [];
              grid.set(key, bucket);
            }
            bucket.push(i);
          }
        }
      }
    }

    const tested = new Set();

    for (const bucket of grid.values()) {
      const len = bucket.length;
      if (len < 2) continue;
      for (let ii = 0; ii < len; ii++) {
        const i = bucket[ii];
        const a = this.bodies[i];
        for (let jj = ii + 1; jj < len; jj++) {
          const j = bucket[jj];
          const b = this.bodies[j];
          if (a.asleep && b.asleep) continue;
          if (a.shattered || b.shattered) continue;

          const pairKey = i < j ? (i << 12) | j : (j << 12) | i;
          if (tested.has(pairKey)) continue;
          tested.add(pairKey);

          const dx = b.pos.x - a.pos.x;
          const dy = b.pos.y - a.pos.y;
          const dz = b.pos.z - a.pos.z;
          const distSq = dx * dx + dy * dy + dz * dz;
          const radSum = a.boundingRadius + b.boundingRadius;
          if (distSq >= radSum * radSum || distSq < 1e-8) continue;

          const dist = Math.sqrt(distSq);
          _normal.set(dx / dist, dy / dist, dz / dist);

          // Projected half-extents along collision axis for accurate OBB-to-OBB contact!
          let rAProj, rBProj;
          if (a.shape === 'sphere') {
            rAProj = a.radius;
          } else {
            _invQ.copy(a.quat).invert();
            _v3.copy(_normal).applyQuaternion(_invQ);
            rAProj =
              Math.abs(_v3.x) * a.halfExtents.x +
              Math.abs(_v3.y) * a.halfExtents.y +
              Math.abs(_v3.z) * a.halfExtents.z;
          }
          if (b.shape === 'sphere') {
            rBProj = b.radius;
          } else {
            _invQ.copy(b.quat).invert();
            _v3.copy(_normal).applyQuaternion(_invQ);
            rBProj =
              Math.abs(_v3.x) * b.halfExtents.x +
              Math.abs(_v3.y) * b.halfExtents.y +
              Math.abs(_v3.z) * b.halfExtents.z;
          }

          const pen = rAProj + rBProj - dist;
          if (pen <= 0) continue;

          const totalInvM = a.invMass + b.invMass;
          if (totalInvM <= 0) continue;

          // Positional correction (Baumgarte-style gentle depenetration)
          const corr = (pen * 0.58) / totalInvM;
          a.pos.addScaledVector(_normal, -corr * a.invMass);
          b.pos.addScaledVector(_normal, corr * b.invMass);

          // Contact midpoint
          _worldPt.copy(a.pos).addScaledVector(_normal, rAProj - pen * 0.5);
          _rA.subVectors(_worldPt, a.pos);
          _rB.subVectors(_worldPt, b.pos);

          // Relative velocity at contact
          _v1.copy(a.vel).add(_crossA.crossVectors(a.angVel, _rA));
          _v2.copy(b.vel).add(_crossB.crossVectors(b.angVel, _rB));
          _relVel.subVectors(_v2, _v1);

          const vn = _relVel.dot(_normal);
          if (vn >= 0) continue;

          // Wake sleeping body only on meaningful hit
          if (-vn > 0.6) {
            a.asleep = false;
            b.asleep = false;
            a.sleepTimer = 0;
            b.sleepTimer = 0;
          }

          const e = -vn > 1.4 ? Math.min(a.restitution, b.restitution) : 0.0;
          const denom =
            totalInvM +
            this._angularTerm(a, _rA, _normal) +
            this._angularTerm(b, _rB, _normal);
          const jn = -(1 + e) * vn / denom;

          _v1.copy(_normal).multiplyScalar(jn);
          this.applyImpulse(b, _v1, _worldPt);
          _v1.negate();
          this.applyImpulse(a, _v1, _worldPt);

          // Pairwise friction
          _v2.copy(_relVel).addScaledVector(_normal, -vn);
          const vt = _v2.length();
          if (vt > 1e-4) {
            _v2.multiplyScalar(1 / vt);
            const denomT =
              totalInvM +
              this._angularTerm(a, _rA, _v2) +
              this._angularTerm(b, _rB, _v2);
            let jt = -vt / denomT;
            const mu = Math.sqrt(a.friction * b.friction);
            const maxJt = jn * mu;
            jt = Math.max(-maxJt, Math.min(maxJt, jt));
            _v1.copy(_v2).multiplyScalar(jt);
            this.applyImpulse(b, _v1, _worldPt);
            _v1.negate();
            this.applyImpulse(a, _v1, _worldPt);
          }

          // High-speed projectile smashing large falling structural slab can shatter it in midair!
          const impactSpeed = -vn;
          if (a.kind === 'projectile' && b.canShatter && !b.shattered && impactSpeed > b.shatterThreshold) {
            b.shattered = true;
            if (this.onSecondaryShatter) this.onSecondaryShatter(b, _worldPt.clone(), impactSpeed);
          } else if (b.kind === 'projectile' && a.canShatter && !a.shattered && impactSpeed > a.shatterThreshold) {
            a.shattered = true;
            if (this.onSecondaryShatter) this.onSecondaryShatter(a, _worldPt.clone(), impactSpeed);
          }
        }
      }
    }
  }
}
