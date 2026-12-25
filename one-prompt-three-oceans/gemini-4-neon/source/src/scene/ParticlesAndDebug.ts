import * as THREE from 'three';
import { FloatingBody } from '../sim/BuoyancyPhysics';
import { MAX_WAKE_POINTS_SHADER } from '../shaders/oceanShader';

interface SprayParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
}

export class BoatWakeAndSpray {
  public readonly sprayPoints: THREE.Points;
  public readonly wakeUniforms: THREE.Vector4[];

  private readonly _particles: SprayParticle[] = [];
  private readonly _geo: THREE.BufferGeometry;
  private readonly _positions: Float32Array;
  private _cursor = 0;
  private _wakeTimer = 0;
  private _wakeCursor = 0;

  constructor(maxSpray = 260) {
    this._positions = new Float32Array(maxSpray * 3);
    for (let i = 0; i < maxSpray; i++) {
      this._particles.push({
        pos: new THREE.Vector3(0, -999, 0),
        vel: new THREE.Vector3(),
        age: 99,
        maxAge: 1,
      });
      this._positions[i * 3 + 1] = -999;
    }

    this._geo = new THREE.BufferGeometry();
    this._geo.setAttribute('position', new THREE.BufferAttribute(this._positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xf0f9ff,
      size: 0.28,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.sprayPoints = new THREE.Points(this._geo, mat);
    this.sprayPoints.frustumCulled = false;

    this.wakeUniforms = [];
    for (let i = 0; i < MAX_WAKE_POINTS_SHADER; i++) {
      // (x, z, age01, radius)
      this.wakeUniforms.push(new THREE.Vector4(0, 0, 1, 0));
    }
  }

  public reset(): void {
    for (let i = 0; i < this.wakeUniforms.length; i++) {
      this.wakeUniforms[i].set(0, 0, 1, 0);
    }
    for (let i = 0; i < this._particles.length; i++) {
      this._particles[i].age = 99;
      this._positions[i * 3 + 1] = -999;
    }
    (this._geo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
  }

  public update(
    dt: number,
    boatBody: FloatingBody,
    wakeIntensity: number,
    windSpeed: number,
    underwaterFactor: number,
  ): void {
    const safeDt = Math.min(dt, 0.05);

    // 1. Age existing wake rings and expand their Kelvin radius
    for (let i = 0; i < this.wakeUniforms.length; i++) {
      const wp = this.wakeUniforms[i];
      if (wp.w > 0.01) {
        wp.z += safeDt * 0.20; // ~5s lifetime
        wp.w += safeDt * 1.45; // expands outward
        if (wp.z >= 1.0) {
          wp.set(0, 0, 1, 0);
        }
      }
    }

    // Emit new wake ring at boat stern when moving or running throttle
    this._wakeTimer += safeDt;
    const forward = boatBody.getForwardWorld();
    const right = boatBody.getRightWorld();
    if (wakeIntensity > 0.08 && this._wakeTimer > 0.12) {
      this._wakeTimer = 0;
      const sternX = boatBody.position.x - forward.x * 2.4;
      const sternZ = boatBody.position.z - forward.z * 2.4;
      this.wakeUniforms[this._wakeCursor].set(sternX, sternZ, 0.0, 1.0 + wakeIntensity * 0.75);
      this._wakeCursor = (this._wakeCursor + 1) % this.wakeUniforms.length;
    }

    // 2. Emit lively bow spray droplets when slicing waves at speed
    const speed = Math.hypot(boatBody.velocity.x, boatBody.velocity.z);
    const emitCount =
      underwaterFactor < 0.5 && speed > 2.2
        ? Math.min(10, Math.floor((speed - 1.8) * (1.2 + windSpeed * 0.04)))
        : 0;

    for (let e = 0; e < emitCount; e++) {
      const p = this._particles[this._cursor];
      this._cursor = (this._cursor + 1) % this._particles.length;

      const side = Math.random() < 0.5 ? -1 : 1;
      const bowDist = 1.6 + Math.random() * 1.1;
      p.pos.set(
        boatBody.position.x + forward.x * bowDist + right.x * side * 0.7,
        boatBody.position.y + 0.15,
        boatBody.position.z + forward.z * bowDist + right.z * side * 0.7,
      );
      const outSpeed = 1.6 + Math.random() * 2.6 + speed * 0.25;
      p.vel.set(
        boatBody.velocity.x * 0.35 + right.x * side * outSpeed + (Math.random() - 0.5) * 1.2,
        1.8 + Math.random() * 2.4 + speed * 0.18,
        boatBody.velocity.z * 0.35 + right.z * side * outSpeed + (Math.random() - 0.5) * 1.2,
      );
      p.age = 0;
      p.maxAge = 0.55 + Math.random() * 0.55;
    }

    // Integrate ballistic spray droplets
    for (let i = 0; i < this._particles.length; i++) {
      const p = this._particles[i];
      if (p.age < p.maxAge) {
        p.age += safeDt;
        p.vel.y -= 9.81 * safeDt;
        p.pos.addScaledVector(p.vel, safeDt);
        this._positions[i * 3 + 0] = p.pos.x;
        this._positions[i * 3 + 1] = p.pos.y;
        this._positions[i * 3 + 2] = p.pos.z;
      } else {
        this._positions[i * 3 + 1] = -999;
      }
    }
    this.sprayPoints.visible = underwaterFactor < 0.5;
    (this._geo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
  }
}

/**
 * Toggleable 3D Buoyancy Physics Debug Overlay showing hull sample spheres
 * colored by submersion state (green = submerged, amber = waterline, grey = dry).
 */
export class BuoyancyDebugOverlay {
  public readonly group = new THREE.Group();
  private readonly _sphereGeo = new THREE.SphereGeometry(0.18, 8, 8);
  private readonly _matSub = new THREE.MeshBasicMaterial({ color: 0x26f59a });
  private readonly _matMid = new THREE.MeshBasicMaterial({ color: 0xffc845 });
  private readonly _matDry = new THREE.MeshBasicMaterial({ color: 0x8ba0b2 });
  private readonly _pool: THREE.Mesh[] = [];

  constructor() {
    this.group.visible = false;
  }

  public setVisible(v: boolean): void {
    this.group.visible = v;
  }

  public update(bodies: readonly FloatingBody[]): void {
    if (!this.group.visible) return;
    let idx = 0;
    for (const b of bodies) {
      for (const sd of b.sampleDebug) {
        if (idx >= this._pool.length) {
          const m = new THREE.Mesh(this._sphereGeo, this._matDry);
          this.group.add(m);
          this._pool.push(m);
        }
        const m = this._pool[idx++];
        m.visible = true;
        m.position.copy(sd.worldPos);
        const s = 0.7 + sd.submergedRatio * 0.85;
        m.scale.setScalar(s);
        m.material = sd.submergedRatio > 0.65 ? this._matSub : sd.submergedRatio > 0.05 ? this._matMid : this._matDry;
      }
    }
    for (let i = idx; i < this._pool.length; i++) {
      this._pool[i].visible = false;
    }
  }
}
