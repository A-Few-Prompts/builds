import * as THREE from 'three';
import { SNOW_DOMAIN } from '../world/Terrain';
import { WindGustEvent } from '../types';
import { clamp } from '../utils/noise';

const MAX_SNOW_PARTICLES = 65000;
const MAX_BLOWING_PARTICLES = 18000;
const MAX_BURST_PARTICLES = 3600;

export class SnowParticleSystems {
  public readonly group = new THREE.Group();

  private readonly snowPoints: THREE.Points;
  private readonly snowMat: THREE.ShaderMaterial;

  private readonly blowingPoints: THREE.Points;
  private readonly blowingMat: THREE.ShaderMaterial;

  private readonly burstPoints: THREE.Points;
  private readonly burstGeo: THREE.BufferGeometry;
  private readonly burstMat: THREE.ShaderMaterial;

  // CPU ring-buffer for immediate high-impact footstep & mouse powder displacement bursts
  private readonly burstPos = new Float32Array(MAX_BURST_PARTICLES * 3);
  private readonly burstVel = new Float32Array(MAX_BURST_PARTICLES * 3);
  private readonly burstLife = new Float32Array(MAX_BURST_PARTICLES);
  private readonly burstMaxLife = new Float32Array(MAX_BURST_PARTICLES);
  private readonly burstSize = new Float32Array(MAX_BURST_PARTICLES);
  private burstCursor = 0;

  public activeSnowCount = 50000;
  public activeBlowingCount = 14000;
  private activeBurstCount = 0;

  constructor(terrainDataTex: THREE.Texture) {
    this.group.name = 'GPUSnowParticles';

    // --- 1. GPU Toroidal 3D Volumetric Snowfall System (65k particles wrapped around camera) ---
    const snowGeo = new THREE.BufferGeometry();
    const snowSeeds = new Float32Array(MAX_SNOW_PARTICLES * 3);
    const snowParams = new Float32Array(MAX_SNOW_PARTICLES * 3); // x: fallSpeed, y: size, z: phase
    for (let i = 0; i < MAX_SNOW_PARTICLES; i++) {
      snowSeeds[i * 3 + 0] = Math.random();
      snowSeeds[i * 3 + 1] = Math.random();
      snowSeeds[i * 3 + 2] = Math.random();
      snowParams[i * 3 + 0] = 0.68 + Math.random() * 0.72;
      snowParams[i * 3 + 1] = 0.65 + Math.random() * 1.45;
      snowParams[i * 3 + 2] = Math.random() * Math.PI * 2;
    }
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowSeeds, 3));
    snowGeo.setAttribute('aParam', new THREE.BufferAttribute(snowParams, 3));
    snowGeo.setDrawRange(0, this.activeSnowCount);

    this.snowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uCamPos: { value: new THREE.Vector3() },
        uBoxSize: { value: new THREE.Vector3(64, 34, 64) },
        uWind: { value: new THREE.Vector3(4, -2.4, 2) },
        uIntensity: { value: 0.4 },
        uTurbulence: { value: 0.45 },
        uColor: { value: new THREE.Color(0xf4f9ff) },
        uGustPos: { value: new THREE.Vector3(0, -999, 0) },
        uGustDir: { value: new THREE.Vector2(1, 0) },
        uGustStrength: { value: 0 },
        uGustRadius: { value: 16 },
        uPixelRatio: { value: 1 },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aParam;
        uniform float uTime;
        uniform vec3 uCamPos;
        uniform vec3 uBoxSize;
        uniform vec3 uWind;
        uniform float uIntensity;
        uniform float uTurbulence;
        uniform vec3 uGustPos;
        uniform vec2 uGustDir;
        uniform float uGustStrength;
        uniform float uGustRadius;
        uniform float uPixelRatio;

        varying float vAlpha;
        varying float vSpark;

        void main() {
          // Fraction of flakes active scales cleanly with snowfallIntensity
          float activeCutoff = smoothstep(aParam.z / 6.2831853, aParam.z / 6.2831853 + 0.08, uIntensity * 1.06);
          if (activeCutoff < 0.01) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            gl_PointSize = 0.0;
            vAlpha = 0.0;
            vSpark = 0.0;
            return;
          }

          vec3 base = position * uBoxSize;
          float speed = aParam.x;
          float phase = aParam.z;

          // Continuous drift + gravity wrapped seamlessly inside 3D toroidal camera box
          vec3 drift = uWind * (uTime * speed);
          vec3 rel = mod(base + drift - uCamPos + uBoxSize * 0.5, uBoxSize) - uBoxSize * 0.5;
          vec3 worldPos = uCamPos + rel;

          // 3D aerodynamic flutter & turbulent swirls
          float swirlAmp = 0.45 + uTurbulence * 1.45;
          worldPos.x += sin(uTime * 1.6 * speed + phase + worldPos.y * 0.25) * swirlAmp;
          worldPos.z += cos(uTime * 1.35 * speed + phase * 1.7 + worldPos.x * 0.22) * swirlAmp;
          worldPos.y += sin(uTime * 2.1 + phase) * 0.18 * uTurbulence;

          // Localized user/storm wind gust vortex kick!
          float gDist = length(worldPos.xz - uGustPos.xz);
          float gMask = smoothstep(uGustRadius, 0.0, gDist) * uGustStrength;
          if (gMask > 0.01) {
            float gustWave = sin(uTime * 7.5 + phase);
            worldPos.xz += uGustDir * gMask * (2.8 + gustWave * 1.2);
            worldPos.y += gMask * (0.9 + gustWave * 0.8);
          }

          vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
          float dist = max(1.0, -mvPos.z);

          // Soft boundary fade at toroidal edges & near camera lens
          vec3 edge = abs(rel) / (uBoxSize * 0.5);
          float edgeFade = (1.0 - smoothstep(0.75, 1.0, max(edge.x, max(edge.y, edge.z))));
          float nearFade = smoothstep(0.7, 2.4, dist);

          vAlpha = activeCutoff * edgeFade * nearFade * (0.48 + uIntensity * 0.42);
          vSpark = 0.5 + 0.5 * sin(uTime * 4.5 + phase * 5.0);

          gl_PointSize = clamp((aParam.y * 42.0 * uPixelRatio) / dist, 1.2, 11.5);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        varying float vSpark;

        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float r = length(c);
          if (r > 0.5) discard;
          // Crisp crystalline core with soft feathered snowflake aura
          float soft = smoothstep(0.5, 0.08, r);
          float core = smoothstep(0.24, 0.0, r);
          vec3 col = uColor * (0.9 + core * 0.35 + vSpark * 0.18);
          gl_FragColor = vec4(col, soft * vAlpha);
        }
      `,
    });

    this.snowPoints = new THREE.Points(snowGeo, this.snowMat);
    this.snowPoints.frustumCulled = false;
    this.snowPoints.renderOrder = 6;
    this.group.add(this.snowPoints);

    // --- 2. GPU Ground-Level Blowing Snow / Spindrift Sheets (hugs terrain heightfield!) ---
    const blowGeo = new THREE.BufferGeometry();
    const blowSeeds = new Float32Array(MAX_BLOWING_PARTICLES * 3);
    const blowRand = new Float32Array(MAX_BLOWING_PARTICLES * 2);
    for (let i = 0; i < MAX_BLOWING_PARTICLES; i++) {
      blowSeeds[i * 3 + 0] = Math.random();
      blowSeeds[i * 3 + 1] = Math.random();
      blowSeeds[i * 3 + 2] = Math.random();
      blowRand[i * 2 + 0] = 0.7 + Math.random() * 1.1;
      blowRand[i * 2 + 1] = Math.random() * Math.PI * 2;
    }
    blowGeo.setAttribute('position', new THREE.BufferAttribute(blowSeeds, 3));
    blowGeo.setAttribute('aRand', new THREE.BufferAttribute(blowRand, 2));
    blowGeo.setDrawRange(0, this.activeBlowingCount);

    this.blowingMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uCamPos: { value: new THREE.Vector3() },
        uTerrainData: { value: terrainDataTex },
        uSnowDomain: { value: SNOW_DOMAIN },
        uWindDir: { value: new THREE.Vector2(0.85, 0.52) },
        uWindSpeed: { value: 6.0 },
        uBlowAmount: { value: 0.2 },
        uColor: { value: new THREE.Color(0xebf4ff) },
        uGustPos: { value: new THREE.Vector3(0, -999, 0) },
        uGustDir: { value: new THREE.Vector2(1, 0) },
        uGustStrength: { value: 0 },
        uGustRadius: { value: 16 },
        uPixelRatio: { value: 1 },
      },
      vertexShader: /* glsl */ `
        attribute vec2 aRand;
        uniform float uTime;
        uniform vec3 uCamPos;
        uniform sampler2D uTerrainData;
        uniform float uSnowDomain;
        uniform vec2 uWindDir;
        uniform float uWindSpeed;
        uniform float uBlowAmount;
        uniform vec3 uGustPos;
        uniform vec2 uGustDir;
        uniform float uGustStrength;
        uniform float uGustRadius;
        uniform float uPixelRatio;

        varying float vAlpha;

        void main() {
          float boxXZ = 74.0;
          vec2 drift = uWindDir * (uTime * max(3.0, uWindSpeed * 0.92) * aRand.x);
          vec2 relXZ = mod(position.xz * boxXZ + drift - uCamPos.xz + boxXZ * 0.5, boxXZ) - boxXZ * 0.5;
          vec2 worldXZ = uCamPos.xz + relXZ;

          // Local gust amplification allows localized spindrift plumes even on calm days!
          float gDist = length(worldXZ - uGustPos.xz);
          float gMask = smoothstep(uGustRadius, 0.0, gDist) * uGustStrength;
          float localStrength = max(uBlowAmount, gMask * 1.15);

          if (localStrength < 0.03) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            gl_PointSize = 0.0;
            vAlpha = 0.0;
            return;
          }

          vec2 tUv = clamp((worldXZ + uSnowDomain * 0.5) / uSnowDomain, 0.002, 0.998);
          float hNorm = texture2D(uTerrainData, tUv).r;
          float groundY = hNorm * 100.0 - 10.0;

          float waveY = 0.25 + position.y * (1.2 + localStrength * 2.2) + sin(uTime * 4.2 + aRand.y + worldXZ.x * 0.2) * 0.28;
          vec3 worldPos = vec3(worldXZ.x, groundY + waveY + gMask * 1.4, worldXZ.y);
          worldPos.xz += uGustDir * gMask * 2.4;

          vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
          float dist = max(1.0, -mvPos.z);
          float edge = max(abs(relXZ.x), abs(relXZ.y)) / (boxXZ * 0.5);
          float fade = (1.0 - smoothstep(0.68, 1.0, edge)) * smoothstep(1.2, 3.8, dist);

          vAlpha = clamp(localStrength * 0.34 * fade, 0.0, 0.42);
          gl_PointSize = clamp((aRand.x * 165.0 * uPixelRatio) / dist, 3.0, 34.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          // Slightly elongated wind-streaked spindrift wisp
          float r = length(vec2(c.x * 0.85, c.y * 1.35));
          if (r > 0.5) discard;
          float soft = pow(1.0 - r * 2.0, 1.8);
          gl_FragColor = vec4(uColor, soft * vAlpha);
        }
      `,
    });

    this.blowingPoints = new THREE.Points(blowGeo, this.blowingMat);
    this.blowingPoints.frustumCulled = false;
    this.blowingPoints.renderOrder = 5;
    this.group.add(this.blowingPoints);

    // --- 3. Interactive Footstep / Sculpting / Wind Gust Powder Displacement Burst Pool ---
    this.burstGeo = new THREE.BufferGeometry();
    this.burstGeo.setAttribute('position', new THREE.BufferAttribute(this.burstPos, 3));
    this.burstGeo.setAttribute('aLife', new THREE.BufferAttribute(this.burstLife, 1));
    this.burstGeo.setAttribute('aMaxLife', new THREE.BufferAttribute(this.burstMaxLife, 1));
    this.burstGeo.setAttribute('aSize', new THREE.BufferAttribute(this.burstSize, 1));

    this.burstMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color(0xf2f8ff) },
        uPixelRatio: { value: 1 },
      },
      vertexShader: /* glsl */ `
        attribute float aLife;
        attribute float aMaxLife;
        attribute float aSize;
        uniform float uPixelRatio;
        varying float vAlpha;

        void main() {
          if (aLife <= 0.0 || aMaxLife <= 0.0) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            gl_PointSize = 0.0;
            vAlpha = 0.0;
            return;
          }
          float t = 1.0 - clamp(aLife / aMaxLife, 0.0, 1.0);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float dist = max(0.8, -mvPos.z);
          float env = sin(min(1.0, t * 4.5) * 1.5707) * pow(1.0 - t, 1.35);
          vAlpha = env * 0.68;
          gl_PointSize = clamp((aSize * (1.0 + t * 1.35) * 85.0 * uPixelRatio) / dist, 1.5, 28.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float r = length(c);
          if (r > 0.5) discard;
          float soft = pow(1.0 - r * 2.0, 1.5);
          gl_FragColor = vec4(uColor, soft * vAlpha);
        }
      `,
    });

    this.burstPoints = new THREE.Points(this.burstGeo, this.burstMat);
    this.burstPoints.frustumCulled = false;
    this.burstPoints.renderOrder = 7;
    this.group.add(this.burstPoints);
  }

  public setQuality(snowCount: number, blowingCount: number, pixelRatio: number): void {
    this.activeSnowCount = clamp(snowCount, 4000, MAX_SNOW_PARTICLES);
    this.activeBlowingCount = clamp(blowingCount, 1500, MAX_BLOWING_PARTICLES);
    this.snowPoints.geometry.setDrawRange(0, this.activeSnowCount);
    this.blowingPoints.geometry.setDrawRange(0, this.activeBlowingCount);
    this.snowMat.uniforms.uPixelRatio.value = pixelRatio;
    this.blowingMat.uniforms.uPixelRatio.value = pixelRatio;
    this.burstMat.uniforms.uPixelRatio.value = pixelRatio;
  }

  public emitPowderBurst(
    x: number,
    y: number,
    z: number,
    count: number,
    spreadRadius: number,
    upSpeed: number,
    dirX = 0,
    dirZ = 0,
    sizeBase = 0.65
  ): void {
    for (let i = 0; i < count; i++) {
      const idx = this.burstCursor;
      this.burstCursor = (this.burstCursor + 1) % MAX_BURST_PARTICLES;

      const ang = Math.random() * Math.PI * 2;
      const rad = Math.random() * spreadRadius;
      this.burstPos[idx * 3 + 0] = x + Math.cos(ang) * rad;
      this.burstPos[idx * 3 + 1] = y + Math.random() * 0.25;
      this.burstPos[idx * 3 + 2] = z + Math.sin(ang) * rad;

      const outSpd = (0.4 + Math.random() * 1.4) * (spreadRadius * 1.2 + 0.5);
      this.burstVel[idx * 3 + 0] = Math.cos(ang) * outSpd + dirX * (1.2 + Math.random() * 2.2);
      this.burstVel[idx * 3 + 1] = upSpeed * (0.45 + Math.random() * 0.85);
      this.burstVel[idx * 3 + 2] = Math.sin(ang) * outSpd + dirZ * (1.2 + Math.random() * 2.2);

      const maxL = 0.55 + Math.random() * 0.75;
      this.burstLife[idx] = maxL;
      this.burstMaxLife[idx] = maxL;
      this.burstSize[idx] = sizeBase * (0.65 + Math.random() * 0.9);
    }
  }

  public update(
    dt: number,
    time: number,
    cameraPos: THREE.Vector3,
    snowfallIntensity: number,
    windDirX: number,
    windDirZ: number,
    effectiveWindSpeed: number,
    gustIntensity: number,
    activeGust: WindGustEvent | null,
    lightTint: THREE.Color,
    dayFactor: number
  ): void {
    // Snow flake lighting smoothly shifts from bright winter sunlit white to silver-blue moonlit flakes at night
    const flakeColor = new THREE.Color(0x7f9ec8).lerp(new THREE.Color(0xf6faff), 0.25 + dayFactor * 0.75);
    flakeColor.lerp(lightTint, 0.22);

    const su = this.snowMat.uniforms;
    su.uTime.value = time;
    (su.uCamPos.value as THREE.Vector3).copy(cameraPos);
    (su.uWind.value as THREE.Vector3).set(
      windDirX * (0.45 + effectiveWindSpeed * 0.42),
      -(1.55 + snowfallIntensity * 1.85),
      windDirZ * (0.45 + effectiveWindSpeed * 0.42)
    );
    su.uIntensity.value = snowfallIntensity;
    su.uTurbulence.value = clamp(0.25 + gustIntensity * 0.75 + effectiveWindSpeed * 0.025, 0, 1.5);
    (su.uColor.value as THREE.Color).copy(flakeColor);

    const bu = this.blowingMat.uniforms;
    bu.uTime.value = time;
    (bu.uCamPos.value as THREE.Vector3).copy(cameraPos);
    (bu.uWindDir.value as THREE.Vector2).set(windDirX, windDirZ);
    bu.uWindSpeed.value = effectiveWindSpeed;
    // Ground-level blowing snow intensifies dramatically above 7 m/s wind speed
    const blowStrength = clamp((effectiveWindSpeed - 5.5) / 17.0, 0, 1.15) * (0.45 + snowfallIntensity * 0.55);
    bu.uBlowAmount.value = blowStrength;
    (bu.uColor.value as THREE.Color).copy(flakeColor);

    if (activeGust) {
      const env = Math.sin(clamp(activeGust.age / activeGust.maxAge, 0, 1) * Math.PI);
      const gs = activeGust.strength * env;
      (su.uGustPos.value as THREE.Vector3).set(activeGust.x, activeGust.y, activeGust.z);
      (su.uGustDir.value as THREE.Vector2).set(activeGust.dirX, activeGust.dirZ);
      su.uGustStrength.value = gs;
      su.uGustRadius.value = activeGust.radius;

      (bu.uGustPos.value as THREE.Vector3).set(activeGust.x, activeGust.y, activeGust.z);
      (bu.uGustDir.value as THREE.Vector2).set(activeGust.dirX, activeGust.dirZ);
      bu.uGustStrength.value = gs;
      bu.uGustRadius.value = activeGust.radius;
    } else {
      su.uGustStrength.value *= 0.88;
      bu.uGustStrength.value *= 0.88;
    }

    // Integrate powder displacement burst pool
    (this.burstMat.uniforms.uColor.value as THREE.Color).copy(flakeColor);
    const windPushX = windDirX * effectiveWindSpeed * 0.35;
    const windPushZ = windDirZ * effectiveWindSpeed * 0.35;
    let alive = 0;
    const drag = Math.exp(-dt * 2.6);

    for (let i = 0; i < MAX_BURST_PARTICLES; i++) {
      const life = this.burstLife[i];
      if (life <= 0) continue;
      const nl = life - dt;
      this.burstLife[i] = nl;
      if (nl <= 0) continue;
      alive++;

      const i3 = i * 3;
      this.burstVel[i3 + 0] = this.burstVel[i3 + 0] * drag + windPushX * dt * 1.4;
      this.burstVel[i3 + 1] = this.burstVel[i3 + 1] * drag - 4.4 * dt;
      this.burstVel[i3 + 2] = this.burstVel[i3 + 2] * drag + windPushZ * dt * 1.4;

      this.burstPos[i3 + 0] += this.burstVel[i3 + 0] * dt;
      this.burstPos[i3 + 1] += this.burstVel[i3 + 1] * dt;
      this.burstPos[i3 + 2] += this.burstVel[i3 + 2] * dt;
    }
    this.activeBurstCount = alive;
    (this.burstGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.burstGeo.attributes.aLife as THREE.BufferAttribute).needsUpdate = true;
    (this.burstGeo.attributes.aMaxLife as THREE.BufferAttribute).needsUpdate = true;
    (this.burstGeo.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;
  }

  public getDisplayedParticleCount(snowfallIntensity: number, effectiveWindSpeed: number): number {
    const sCount = Math.round(this.activeSnowCount * clamp(snowfallIntensity, 0, 1));
    const bCount = Math.round(this.activeBlowingCount * clamp((effectiveWindSpeed - 5.5) / 17.0, 0, 1));
    return sCount + bCount + this.activeBurstCount;
  }
}
