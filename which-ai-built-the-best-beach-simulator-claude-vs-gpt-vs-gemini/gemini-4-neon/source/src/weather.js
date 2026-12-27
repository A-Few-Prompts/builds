import * as THREE from 'three';
import { getShorelineZ } from './terrain.js';

/**
 * Dynamic Weather & Atmospheric Particle VFX System:
 * - GPU-instanced wind-slanted Tropical Rain streaks following the camera
 * - Soft breaking-wave Sea Spray Mist drifting inland with ocean winds
 * - Volumetric Thunderstorm Lightning Bolt & Sky Flash scheduler
 */
export class WeatherVFXSystem {
  constructor(scene, sharedUniforms, onThunderCallback) {
    this.scene = scene;
    this.sharedUniforms = sharedUniforms;
    this.onThunderCallback = onThunderCallback;

    this._initRain(2400);
    this._initSeaSpray(220);
    this._initLightning();

    this.nextLightningTimer = 3.5;
    this.flashEnvelope = 0.0;
    this.boltLife = 0.0;
    this.pendingThunders = [];
  }

  _initRain(count) {
    // Slender vertical translucent raindrop streak ribbon
    const geo = new THREE.PlaneGeometry(0.018, 0.95);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: this.sharedUniforms.uTime,
        uRainIntensity: this.sharedUniforms.uRainIntensity,
        uWindSpeed: this.sharedUniforms.uWindSpeed,
        uWindDir: this.sharedUniforms.uWindDir,
        uCamPos: { value: new THREE.Vector3() },
        uLightningFlash: this.sharedUniforms.uLightningFlash,
        uSunDir: this.sharedUniforms.uSunDir,
      },
      vertexShader: /* glsl */`
        attribute vec3 aOffset;
        attribute float aSpeed;
        uniform float uTime;
        uniform float uWindSpeed;
        uniform vec2 uWindDir;
        uniform vec3 uCamPos;
        varying vec2 vUv;
        varying float vAlpha;

        void main() {
          vUv = uv;
          float boxW = 54.0;
          float boxH = 28.0;

          // Wrap rain volume continuously around camera!
          vec3 p = aOffset;
          float fallSpeed = (19.0 + aSpeed * 7.5);
          p.y = mod(p.y - uTime * fallSpeed - uCamPos.y + boxH * 0.5, boxH) + uCamPos.y - boxH * 0.25;
          p.x = mod(p.x + uWindDir.x * uWindSpeed * uTime * 0.35 - uCamPos.x + boxW * 0.5, boxW) + uCamPos.x - boxW * 0.5;
          p.z = mod(p.z + uWindDir.y * uWindSpeed * uTime * 0.35 - uCamPos.z + boxW * 0.5, boxW) + uCamPos.z - boxW * 0.5;

          // Slant rain streak along velocity vector
          vec3 windVel = vec3(uWindDir.x * uWindSpeed * 0.32, -fallSpeed, uWindDir.y * uWindSpeed * 0.32);
          vec3 streakDir = normalize(windVel);
          vec3 toCam = normalize(uCamPos - p);
          vec3 right = normalize(cross(toCam, streakDir));

          float stretch = 0.72 + aSpeed * 0.55;
          vec3 worldPos = p + right * position.x + streakDir * (position.y * stretch);

          float distFade = 1.0 - smoothstep(14.0, 26.0, length(p.xz - uCamPos.xz));
          vAlpha = distFade;

          gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
        }
      `,
      fragmentShader: /* glsl */`
        uniform float uRainIntensity;
        uniform float uLightningFlash;
        uniform vec3 uSunDir;
        varying vec2 vUv;
        varying float vAlpha;

        void main() {
          float edge = 1.0 - abs(vUv.x * 2.0 - 1.0);
          float tip = sin(vUv.y * 3.14159265);
          float a = edge * tip * vAlpha * uRainIntensity * 0.34;
          if (a < 0.005) discard;
          float dayLum = mix(0.28, 0.88, smoothstep(-0.08, 0.25, uSunDir.y));
          vec3 col = vec3(0.74, 0.82, 0.90) * dayLum + vec3(0.75, 0.86, 1.0) * uLightningFlash * 0.8;
          gl_FragColor = vec4(col, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });

    const instGeo = new THREE.InstancedBufferGeometry();
    instGeo.index = geo.index;
    instGeo.attributes.position = geo.attributes.position;
    instGeo.attributes.uv = geo.attributes.uv;

    const offsets = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      offsets[i * 3 + 0] = (Math.random() - 0.5) * 54;
      offsets[i * 3 + 1] = Math.random() * 28;
      offsets[i * 3 + 2] = (Math.random() - 0.5) * 54;
      speeds[i] = 0.6 + Math.random() * 0.8;
    }
    instGeo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
    instGeo.setAttribute('aSpeed', new THREE.InstancedBufferAttribute(speeds, 1));
    instGeo.instanceCount = count;

    this.rainMesh = new THREE.Mesh(instGeo, mat);
    this.rainMesh.frustumCulled = false;
    this.rainMesh.renderOrder = 6;
    this.rainMat = mat;
    this.scene.add(this.rainMesh);
  }

  _initSeaSpray(count) {
    // Soft wispy mist puffs rising along the surf break line
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 125;
      const sz = getShorelineZ(x) + 2.0 + Math.random() * 14.0;
      positions[i * 3 + 0] = x;
      positions[i * 3 + 1] = 0.4 + Math.random() * 1.5;
      positions[i * 3 + 2] = sz;

      seeds[i * 3 + 0] = Math.random(); // phase
      seeds[i * 3 + 1] = 0.6 + Math.random() * 1.1; // speed
      seeds[i * 3 + 2] = 0.7 + Math.random() * 1.4; // size scale
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));

    this.sprayMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: this.sharedUniforms.uTime,
        uWaveHeight: this.sharedUniforms.uWaveHeight,
        uWindSpeed: this.sharedUniforms.uWindSpeed,
        uWindDir: this.sharedUniforms.uWindDir,
        uTideLevel: this.sharedUniforms.uTideLevel,
        uSunDir: this.sharedUniforms.uSunDir,
        uSunColor: this.sharedUniforms.uSunColor,
        uStormIntensity: this.sharedUniforms.uStormIntensity,
        uLightningFlash: this.sharedUniforms.uLightningFlash,
      },
      vertexShader: /* glsl */`
        attribute vec3 aSeed;
        uniform float uTime;
        uniform float uWaveHeight;
        uniform float uWindSpeed;
        uniform vec2 uWindDir;
        uniform float uTideLevel;
        varying float vLife;
        varying float vIntensity;

        void main() {
          float life = fract(aSeed.x + uTime * (0.14 + uWindSpeed * 0.012) * aSeed.y);
          vLife = life;

          vec3 p = position;
          p.y = uTideLevel + 0.15 + life * (1.2 + uWaveHeight * 1.1 + uWindSpeed * 0.12);
          p.x += uWindDir.x * life * (1.5 + uWindSpeed * 0.45);
          p.z += (uWindDir.y * 0.5 - 0.75) * life * (1.6 + uWindSpeed * 0.35);

          vIntensity = smoothstep(0.35, 1.9, uWaveHeight + uWindSpeed * 0.075);

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float ptSize = (180.0 + life * 260.0) * aSeed.z * (0.65 + uWaveHeight * 0.35) / max(-mv.z, 2.5);
          gl_PointSize = clamp(ptSize, 2.0, 96.0);
        }
      `,
      fragmentShader: /* glsl */`
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uStormIntensity;
        uniform float uLightningFlash;
        varying float vLife;
        varying float vIntensity;

        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float r = length(c) * 2.0;
          if (r > 1.0) discard;
          float soft = pow(1.0 - r * r, 2.2);
          float fade = sin(vLife * 3.14159265);
          float alpha = soft * fade * vIntensity * 0.13;
          if (alpha < 0.002) discard;

          float dayLum = mix(0.15, 0.95, smoothstep(-0.08, 0.25, uSunDir.y));
          vec3 col = mix(vec3(0.88, 0.94, 0.98) * uSunColor, vec3(0.55, 0.62, 0.70), uStormIntensity * 0.75) * dayLum;
          col += vec3(0.7, 0.84, 1.0) * uLightningFlash * 0.65;
          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });

    this.sprayPoints = new THREE.Points(geo, this.sprayMat);
    this.sprayPoints.frustumCulled = false;
    this.sprayPoints.renderOrder = 5;
    this.scene.add(this.sprayPoints);
  }

  _initLightning() {
    // Glowing volumetric ribbon mesh for dramatic thick-core branching thunderstorm lightning!
    const maxSegs = 28;
    const positions = new Float32Array(maxSegs * 4 * 3);
    const uvs = new Float32Array(maxSegs * 4 * 2);
    const indices = [];
    for (let i = 0; i < maxSegs; i++) {
      const base = i * 4;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      uvs[base * 2 + 0] = 0; uvs[base * 2 + 1] = 0;
      uvs[(base + 1) * 2 + 0] = 1; uvs[(base + 1) * 2 + 1] = 0;
      uvs[(base + 2) * 2 + 0] = 0; uvs[(base + 2) * 2 + 1] = 1;
      uvs[(base + 3) * 2 + 0] = 1; uvs[(base + 3) * 2 + 1] = 1;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);

    this.boltMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uOpacity: { value: 0.0 } },
      vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */`
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float distFromCore = abs(vUv.x * 2.0 - 1.0);
          float core = exp(-distFromCore * 8.5);
          float halo = exp(-distFromCore * 2.6) * 0.55;
          vec3 col = mix(vec3(0.45, 0.68, 1.0), vec3(1.0, 1.0, 1.0), core) * (core * 2.4 + halo);
          float a = clamp((core + halo) * uOpacity, 0.0, 1.0);
          gl_FragColor = vec4(col, a);
        }
      `,
    });
    this.boltLine = new THREE.Mesh(geo, this.boltMat);
    this.boltLine.frustumCulled = false;
    this.boltLine.visible = false;
    this.boltLine.renderOrder = 8;
    this.scene.add(this.boltLine);
  }

  _triggerLightning() {
    // Dramatic offshore sea-horizon bolt visible from the cove
    const x = (Math.random() - 0.5) * 320;
    const z = 190 + Math.random() * 210;
    const topY = 235 + Math.random() * 55;

    this.sharedUniforms.uLightningPos.value.set(x, topY * 0.85, z);

    const pos = this.boltLine.geometry.attributes.position;
    let segIdx = 0;
    const pushQuad = (ax, ay, az, bx, by, bz, halfW) => {
      if (segIdx >= 28) return;
      const base = segIdx * 4;
      pos.setXYZ(base + 0, ax - halfW, ay, az);
      pos.setXYZ(base + 1, ax + halfW, ay, az);
      pos.setXYZ(base + 2, bx - halfW * 0.92, by, bz);
      pos.setXYZ(base + 3, bx + halfW * 0.92, by, bz);
      segIdx++;
    };

    let cx = x, cy = topY, cz = z;
    const mainSegs = 14;
    for (let i = 0; i < mainSegs; i++) {
      const t = (i + 1) / mainSegs;
      const nx = cx + (Math.random() - 0.5) * 28;
      const ny = topY * (1.0 - t);
      const nz = cz + (Math.random() - 0.5) * 16;
      const width = 3.2 * (1.0 - t * 0.42);
      pushQuad(cx, cy, cz, nx, ny, nz, width);

      if ((i === 3 || i === 6 || i === 9) && segIdx + 3 <= 28) {
        let bx = nx, by = ny, bz = nz;
        const bDir = Math.random() < 0.5 ? -1 : 1;
        for (let b = 0; b < 3; b++) {
          const bnx = bx + bDir * (10 + Math.random() * 14);
          const bny = by - (14 + Math.random() * 18);
          const bnz = bz + (Math.random() - 0.5) * 10;
          pushQuad(bx, by, bz, bnx, bny, bnz, width * (0.58 - b * 0.14));
          bx = bnx; by = bny; bz = bnz;
        }
      }
      cx = nx; cy = ny; cz = nz;
    }
    while (segIdx < 28) {
      pushQuad(0, -600, 0, 0, -600, 0, 0);
    }
    pos.needsUpdate = true;

    this.boltLine.visible = true;
    this.boltLife = 0.28;
    this.flashEnvelope = 1.0;

    const distMeters = Math.hypot(x, z);
    const delaySec = Math.max(0.45, Math.min(3.2, distMeters / 220.0));
    this.pendingThunders.push({ delay: delaySec, intensity: Math.max(0.45, 1.0 - distMeters / 600.0) });
  }

  update(dt, env, cameraPos) {
    // Rain visibility & camera wrapping
    const rainActive = env.rainIntensity > 0.02;
    this.rainMesh.visible = rainActive;
    if (rainActive) {
      this.rainMat.uniforms.uCamPos.value.copy(cameraPos);
    }

    // Sea spray visibility
    this.sprayPoints.visible = env.waveHeight > 0.35 || env.windSpeed > 5.0;

    // Thunderstorm lightning scheduler
    if (env.stormIntensity > 0.55) {
      this.nextLightningTimer -= dt * env.stormIntensity;
      if (this.nextLightningTimer <= 0) {
        this._triggerLightning();
        this.nextLightningTimer = 3.2 + Math.random() * 5.8;
      }
    }

    // Realistic double-flicker lightning envelope decay
    if (this.flashEnvelope > 0.001) {
      this.flashEnvelope = Math.max(0, this.flashEnvelope - dt * 3.4);
      const flicker = this.boltLife > 0.08 && this.boltLife < 0.14 ? 0.35 : 1.0;
      env.lightningFlash = Math.pow(this.flashEnvelope, 1.6) * flicker;
    } else {
      env.lightningFlash = 0.0;
    }

    if (this.boltLife > 0) {
      this.boltLife -= dt;
      this.boltMat.uniforms.uOpacity.value = Math.min(1.0, (this.boltLife / 0.28) * 1.5);
      if (this.boltLife <= 0) this.boltLine.visible = false;
    }

    // Process speed-of-sound delayed thunder claps
    for (let i = this.pendingThunders.length - 1; i >= 0; i--) {
      this.pendingThunders[i].delay -= dt;
      if (this.pendingThunders[i].delay <= 0) {
        if (this.onThunderCallback) this.onThunderCallback(this.pendingThunders[i].intensity);
        this.pendingThunders.splice(i, 1);
      }
    }
  }
}
