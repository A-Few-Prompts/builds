import * as THREE from 'three';
import { clamp } from '../math/noise';
import { LunarRover } from '../rover/LunarRover';
import { LunarTerrain } from '../world/LunarTerrain';
import { ProceduralTextureLibrary } from '../textures/ProceduralTextures';

interface BallisticDust {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
  size: number;
  brightness: number;
  isSpark: boolean;
}

interface DisplacedRock {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  rotVel: THREE.Vector3;
  scale: number;
  bounces: number;
  age: number;
}

/**
 * Low-gravity vacuum ballistic particle simulation (ZERO atmospheric drag!):
 * 1. Wheel-driven fine regolith dust rooster-tails following pure parabolic trajectories
 *    with localized forward Mie-like solar volumetric light scattering.
 * 2. Displaced lunar pebbles & rock chunks bouncing realistically on impact.
 * 3. Metallic impact sparks & cyan spectrometer laser sampling particles.
 */
export class LunarParticleSystem {
  public readonly group = new THREE.Group();
  public airborneDustMetric = 0; // Feeds localized volumetric headlight scattering intensity

  private readonly maxDust = 1600;
  private readonly dustPool: BallisticDust[] = [];
  private dustCursor = 0;

  private readonly dustPositions: Float32Array;
  private readonly dustSizes: Float32Array;
  private readonly dustAlphas: Float32Array;
  private readonly dustColors: Float32Array;
  private readonly dustGeom: THREE.BufferGeometry;
  private readonly dustMat: THREE.ShaderMaterial;

  private readonly maxRocks = 180;
  private readonly rockPool: DisplacedRock[] = [];
  private rockCursor = 0;
  private readonly rockInstanced: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();

  private spawnAccum = 0;

  constructor(
    textures: ProceduralTextureLibrary,
    sunDirUniform: { value: THREE.Vector3 }
  ) {
    this.group.name = 'LunarBallisticParticles';

    // --- 1. BALLISTIC REGOLITH DUST + VOLUMETRIC SOLAR SCATTERING SHADER ---
    this.dustPositions = new Float32Array(this.maxDust * 3);
    this.dustSizes = new Float32Array(this.maxDust);
    this.dustAlphas = new Float32Array(this.maxDust);
    this.dustColors = new Float32Array(this.maxDust * 3);

    for (let i = 0; i < this.maxDust; i++) {
      this.dustPool.push({
        active: false,
        pos: new THREE.Vector3(0, -9999, 0),
        vel: new THREE.Vector3(),
        age: 0,
        maxAge: 1,
        size: 0.4,
        brightness: 1,
        isSpark: false,
      });
      this.dustPositions[i * 3 + 1] = -9999;
    }

    this.dustGeom = new THREE.BufferGeometry();
    this.dustGeom.setAttribute('position', new THREE.BufferAttribute(this.dustPositions, 3));
    this.dustGeom.setAttribute('aSize', new THREE.BufferAttribute(this.dustSizes, 1));
    this.dustGeom.setAttribute('aAlpha', new THREE.BufferAttribute(this.dustAlphas, 1));
    this.dustGeom.setAttribute('aColor', new THREE.BufferAttribute(this.dustColors, 3));

    this.dustMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uSprite: { value: textures.dustSprite },
        uSunDir: sunDirUniform,
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uVolumetricGlow: { value: 1.0 },
      },
      vertexShader: `
        attribute float aSize;
        attribute float aAlpha;
        attribute vec3 aColor;
        varying float vAlpha;
        varying vec3 vColor;
        varying float vForwardScatter;
        uniform vec3 uSunDir;
        uniform float uPixelRatio;

        void main() {
          vAlpha = aAlpha;
          vColor = aColor;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vec3 viewDir = normalize(wp.xyz - cameraPosition);
          // Localized Mie-like forward scattering when sunlight passes through airborne lunar dust!
          float cosTheta = dot(viewDir, normalize(uSunDir));
          vForwardScatter = pow(clamp(cosTheta * 0.5 + 0.5, 0.0, 1.0), 4.0);

          vec4 mv = viewMatrix * wp;
          gl_Position = projectionMatrix * mv;
          float dist = max(-mv.z, 1.0);
          gl_PointSize = clamp((aSize * 290.0 * uPixelRatio) / dist, 1.0, 130.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uSprite;
        uniform float uVolumetricGlow;
        varying float vAlpha;
        varying vec3 vColor;
        varying float vForwardScatter;

        void main() {
          if (vAlpha <= 0.005) discard;
          vec4 tex = texture2D(uSprite, gl_PointCoord);
          float alpha = tex.a * vAlpha;
          if (alpha <= 0.005) discard;
          // Sunlit warm-white rim scatter through airborne dust grains
          vec3 scatterTint = vec3(1.18, 1.14, 1.06) * vForwardScatter * 0.72 * uVolumetricGlow;
          vec3 finalCol = tex.rgb * vColor + scatterTint * tex.rgb;
          gl_FragColor = vec4(finalCol, alpha);
        }
      `,
    });

    const dustPoints = new THREE.Points(this.dustGeom, this.dustMat);
    dustPoints.frustumCulled = false;
    this.group.add(dustPoints);

    // --- 2. DISPLACED LUNAR PEBBLES & ROCK CHUNKS ---
    const pebbleGeom = new THREE.DodecahedronGeometry(0.11, 0);
    const pebbleMat = new THREE.MeshStandardMaterial({
      map: textures.rock.map,
      normalMap: textures.rock.normalMap,
      roughness: 0.92,
      metalness: 0.05,
      color: 0x7c7f86,
    });
    this.rockInstanced = new THREE.InstancedMesh(pebbleGeom, pebbleMat, this.maxRocks);
    this.rockInstanced.castShadow = true;
    this.rockInstanced.frustumCulled = false;
    this.dummy.position.set(0, -9999, 0);
    this.dummy.scale.setScalar(0.001);
    this.dummy.updateMatrix();
    for (let i = 0; i < this.maxRocks; i++) {
      this.rockPool.push({
        active: false,
        pos: new THREE.Vector3(0, -9999, 0),
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(),
        rotVel: new THREE.Vector3(),
        scale: 1,
        bounces: 0,
        age: 0,
      });
      this.rockInstanced.setMatrixAt(i, this.dummy.matrix);
    }
    this.rockInstanced.instanceMatrix.needsUpdate = true;
    this.group.add(this.rockInstanced);
  }

  public spawnImpactBurst(point: THREE.Vector3, severity: number): void {
    const count = Math.floor(clamp(16 + severity * 55, 16, 70));
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (1.6 + Math.random() * 5.2) * (0.6 + severity);
      const up = 1.4 + Math.random() * 4.4 * (0.6 + severity);
      const isSpark = i < count * 0.35;
      this.emitDust(
        point.x + (Math.random() - 0.5) * 0.5,
        point.y + 0.15,
        point.z + (Math.random() - 0.5) * 0.5,
        Math.cos(ang) * spd,
        up,
        Math.sin(ang) * spd,
        isSpark ? 0.22 : 0.7 + Math.random() * 0.9,
        isSpark ? 1.1 : 2.6,
        isSpark
      );
    }

    const rockCount = Math.floor(clamp(6 + severity * 18, 6, 24));
    for (let i = 0; i < rockCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (1.5 + Math.random() * 4.6) * (0.7 + severity);
      this.emitRock(
        point.x,
        point.y + 0.18,
        point.z,
        Math.cos(ang) * spd,
        1.8 + Math.random() * 3.8,
        Math.sin(ang) * spd,
        0.55 + Math.random() * 1.15
      );
    }
  }

  public spawnSamplingSparks(target: THREE.Vector3, dt: number): void {
    const count = Math.max(1, Math.floor(dt * 45));
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 2.4;
      const p = this.dustPool[this.dustCursor];
      this.dustCursor = (this.dustCursor + 1) % this.maxDust;
      p.active = true;
      p.pos.set(
        target.x + (Math.random() - 0.5) * 0.6,
        target.y + 0.65,
        target.z + (Math.random() - 0.5) * 0.6
      );
      p.vel.set(Math.cos(ang) * spd, 1.4 + Math.random() * 2.5, Math.sin(ang) * spd);
      p.age = 0;
      p.maxAge = 0.9 + Math.random() * 0.7;
      p.size = 0.24 + Math.random() * 0.18;
      p.brightness = 2.0;
      p.isSpark = true;
      const c3 = ((this.dustCursor - 1 + this.maxDust) % this.maxDust) * 3;
      this.dustColors[c3] = 0.35;
      this.dustColors[c3 + 1] = 1.45;
      this.dustColors[c3 + 2] = 1.8;
    }
  }

  private emitDust(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    size: number,
    maxAge: number,
    isSpark = false
  ): void {
    const idx = this.dustCursor;
    this.dustCursor = (this.dustCursor + 1) % this.maxDust;
    const p = this.dustPool[idx];
    p.active = true;
    p.pos.set(x, y, z);
    p.vel.set(vx, vy, vz);
    p.age = 0;
    p.maxAge = maxAge;
    p.size = size;
    p.brightness = isSpark ? 2.4 : 0.72 + Math.random() * 0.32;
    p.isSpark = isSpark;

    const c3 = idx * 3;
    if (isSpark) {
      this.dustColors[c3] = 2.4;
      this.dustColors[c3 + 1] = 1.35;
      this.dustColors[c3 + 2] = 0.45;
    } else {
      const g = 0.64 + Math.random() * 0.22;
      this.dustColors[c3] = g;
      this.dustColors[c3 + 1] = g;
      this.dustColors[c3 + 2] = g * 0.99;
    }
  }

  private emitRock(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    scale: number
  ): void {
    const idx = this.rockCursor;
    this.rockCursor = (this.rockCursor + 1) % this.maxRocks;
    const r = this.rockPool[idx];
    r.active = true;
    r.pos.set(x, y, z);
    r.vel.set(vx, vy, vz);
    r.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    r.rotVel.set(
      (Math.random() - 0.5) * 11,
      (Math.random() - 0.5) * 11,
      (Math.random() - 0.5) * 11
    );
    r.scale = scale;
    r.bounces = 0;
    r.age = 0;
  }

  public update(params: {
    dt: number;
    gravity: number;
    dustDensity: number;
    volumetricGlow: number;
    rover: LunarRover;
    roverVelocity: THREE.Vector3;
    terrain: LunarTerrain;
  }): void {
    const { dt, gravity, dustDensity, volumetricGlow, rover, roverVelocity, terrain } = params;
    this.dustMat.uniforms.uVolumetricGlow.value = volumetricGlow;

    const speed = roverVelocity.length();
    const roverFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(rover.root.quaternion);

    // --- 1. EMIT WHEEL-DRIVEN BALLISTIC REGOLITH PLUMES & DISPLACED PEBBLES ---
    if (dustDensity > 0.02 && (speed > 0.85 || rover.wheels.some((w) => w.grounded && w.slip > 0.16))) {
      this.spawnAccum += dt * dustDensity;
      const emitInterval = 0.018;
      while (this.spawnAccum >= emitInterval) {
        this.spawnAccum -= emitInterval;
        for (let i = 0; i < rover.wheels.length; i++) {
          const w = rover.wheels[i];
          if (!w.grounded) continue;
          const surf = terrain.getSurfaceInfo(w.worldContact.x, w.worldContact.z);
          const kickEnergy = (speed * 0.36 + w.slip * 8.5) * surf.dustiness;
          if (kickEnergy < 0.75) continue;

          // Apollo LRV rooster-tail physics: dust ejects backward & upward tangent to tire rim
          const ejectProb = clamp(kickEnergy * 0.28, 0.05, 1.0);
          if (Math.random() > ejectProb) continue;

          const dirSign = roverVelocity.dot(roverFwd) >= -0.2 ? -1 : 1;
          const ejectBack = roverFwd.clone().multiplyScalar(dirSign);
          const sideSpread = (Math.random() - 0.5) * (0.9 + w.slip * 1.4);
          const right = new THREE.Vector3(1, 0, 0).applyQuaternion(rover.root.quaternion);

          const vx =
            roverVelocity.x * 0.42 +
            ejectBack.x * (1.8 + kickEnergy * 0.65) +
            right.x * sideSpread;
          const vy = 1.15 + Math.random() * clamp(kickEnergy * 0.42, 0.6, 4.2);
          const vz =
            roverVelocity.z * 0.42 +
            ejectBack.z * (1.8 + kickEnergy * 0.65) +
            right.z * sideSpread;

          this.emitDust(
            w.worldContact.x + (Math.random() - 0.5) * 0.28,
            w.worldContact.y + 0.12,
            w.worldContact.z + (Math.random() - 0.5) * 0.28,
            vx,
            vy,
            vz,
            0.34 + Math.random() * 0.48 + w.slip * 0.35,
            2.4 + Math.random() * 2.2,
            false
          );

          // Occasionally kick loose lunar pebbles & gravel into low-G ballistic arcs!
          if (Math.random() < 0.14 * clamp(w.slip + speed * 0.04, 0, 1)) {
            this.emitRock(
              w.worldContact.x,
              w.worldContact.y + 0.14,
              w.worldContact.z,
              vx * 1.15,
              vy * 1.1 + 0.5,
              vz * 1.15,
              0.42 + Math.random() * 0.95
            );
          }
        }
      }
    }

    // --- 2. INTEGRATE VACUUM BALLISTIC DUST (STRICT ZERO ATMOSPHERIC DRAG!) ---
    let activeDustNearRover = 0;
    const rx = rover.root.position.x;
    const rz = rover.root.position.z;

    for (let i = 0; i < this.maxDust; i++) {
      const p = this.dustPool[i];
      if (!p.active) {
        this.dustAlphas[i] = 0;
        continue;
      }

      p.age += dt;
      // Pure vacuum gravity integration: v(t+dt) = v(t) - g*dt, x(t+dt) = x(t) + v*dt (NO air drag!)
      p.vel.y -= gravity * dt;
      p.pos.addScaledVector(p.vel, dt);

      const groundY = terrain.getHeight(p.pos.x, p.pos.z);
      if (p.age >= p.maxAge || p.pos.y <= groundY - 0.05) {
        p.active = false;
        this.dustAlphas[i] = 0;
        this.dustPositions[i * 3 + 1] = -9999;
        continue;
      }

      const life = p.age / p.maxAge;
      const p3 = i * 3;
      this.dustPositions[p3] = p.pos.x;
      this.dustPositions[p3 + 1] = p.pos.y;
      this.dustPositions[p3 + 2] = p.pos.z;

      // In vacuum, dust fans disperse geometrically rather than billowing like Earth smoke
      this.dustSizes[i] = p.isSpark ? p.size * (1.0 - life * 0.5) : p.size * (0.75 + life * 0.85);
      this.dustAlphas[i] = p.isSpark
        ? (1.0 - life) * 0.95
        : Math.sin(clamp(life * 5.0, 0, 1) * Math.PI * 0.5) * (1.0 - life * 0.72) * 0.56;

      // Measure local dust concentration around rover for volumetric headlight scatter
      const dSq = (p.pos.x - rx) * (p.pos.x - rx) + (p.pos.z - rz) * (p.pos.z - rz);
      if (!p.isSpark && dSq < 225) {
        activeDustNearRover++;
      }
    }

    this.airborneDustMetric = THREE.MathUtils.lerp(
      this.airborneDustMetric,
      clamp(activeDustNearRover / 85, 0, 1.4),
      clamp(dt * 4, 0, 1)
    );

    (this.dustGeom.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.dustGeom.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;
    (this.dustGeom.attributes.aAlpha as THREE.BufferAttribute).needsUpdate = true;
    (this.dustGeom.attributes.aColor as THREE.BufferAttribute).needsUpdate = true;

    // --- 3. INTEGRATE DISPLACED LUNAR PEBBLES WITH LOW-G TERRAIN BOUNCES ---
    let anyRockUpdated = false;
    for (let i = 0; i < this.maxRocks; i++) {
      const r = this.rockPool[i];
      if (!r.active) continue;
      anyRockUpdated = true;
      r.age += dt;
      r.vel.y -= gravity * dt;
      r.pos.addScaledVector(r.vel, dt);
      r.rot.x += r.rotVel.x * dt;
      r.rot.y += r.rotVel.y * dt;
      r.rot.z += r.rotVel.z * dt;

      const gY = terrain.getHeight(r.pos.x, r.pos.z);
      if (r.pos.y <= gY + 0.06) {
        r.pos.y = gY + 0.06;
        if (r.bounces < 2 && Math.abs(r.vel.y) > 0.65) {
          r.vel.y = -r.vel.y * 0.38;
          r.vel.x *= 0.62;
          r.vel.z *= 0.62;
          r.rotVel.multiplyScalar(0.65);
          r.bounces++;
        } else {
          r.active = false;
          this.dummy.position.set(0, -9999, 0);
          this.dummy.scale.setScalar(0.001);
          this.dummy.updateMatrix();
          this.rockInstanced.setMatrixAt(i, this.dummy.matrix);
          continue;
        }
      }

      if (r.age > 5.5) {
        r.active = false;
        this.dummy.position.set(0, -9999, 0);
        this.dummy.scale.setScalar(0.001);
        this.dummy.updateMatrix();
        this.rockInstanced.setMatrixAt(i, this.dummy.matrix);
        continue;
      }

      this.dummy.position.copy(r.pos);
      this.dummy.rotation.copy(r.rot);
      this.dummy.scale.setScalar(r.scale);
      this.dummy.updateMatrix();
      this.rockInstanced.setMatrixAt(i, this.dummy.matrix);
    }
    if (anyRockUpdated) {
      this.rockInstanced.instanceMatrix.needsUpdate = true;
    }
  }
}
