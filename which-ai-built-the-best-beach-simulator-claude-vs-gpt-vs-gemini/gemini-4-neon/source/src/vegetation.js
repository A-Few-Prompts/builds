import * as THREE from 'three';
import { getTerrainHeight, getShorelineZ, fbm2D } from './terrain.js';
import { COMMON_GLSL } from './shaders/common.js';

/**
 * High-density GPU-instanced tropical coastal beach grass / sea oats tussocks.
 * Complements the Meshy palm trees, broadleaf shrubs, and tropical ferns with
 * thousands of fine wind-swept golden-green coastal grass blades rolling in gusts.
 */
export class BeachGrassSystem {
  constructor(scene, sharedUniforms, maxClusters = 3600) {
    this.maxClusters = maxClusters;
    this.sharedUniforms = sharedUniforms;

    const geo = this._createGrassTuftGeometry();
    const mat = this._createGrassMaterial();

    this.mesh = new THREE.InstancedMesh(geo, mat, maxClusters);
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.name = 'CoastalBeachGrass';

    this._populateInstances();
    scene.add(this.mesh);
  }

  /**
   * Builds a rich multi-blade curved organic grass tuft (7 arching tapered blades per cluster)
   */
  _createGrassTuftGeometry() {
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    const blades = 13;
    const segs = 4;
    let vOff = 0;

    for (let b = 0; b < blades; b++) {
      const ang = (b / blades) * Math.PI * 2.0 + (b * 1.618);
      const radius = 0.02 + (b % 4) * 0.055;
      const ox = Math.cos(ang) * radius;
      const oz = Math.sin(ang) * radius;
      const bladeH = 0.44 + ((b * 0.37) % 0.44);
      const bladeW = 0.024 + ((b * 0.13) % 0.011);
      const lean = 0.36 + ((b * 0.31) % 0.36);

      const dirX = Math.cos(ang);
      const dirZ = Math.sin(ang);
      const sideX = -dirZ;
      const sideZ = dirX;

      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const w = bladeW * (1.0 - t * 0.94);
        const curve = t * t * lean;
        const y = t * bladeH - t * t * t * (lean * 0.42);
        const cx = ox + dirX * curve;
        const cz = oz + dirZ * curve;

        // Left & right vertices of blade ribbon
        positions.push(cx - sideX * w, y, cz - sideZ * w);
        positions.push(cx + sideX * w, y, cz + sideZ * w);

        // Gently upward-biased natural grass normal
        const nx = dirX * 0.35;
        const ny = 0.92;
        const nz = dirZ * 0.35;
        normals.push(nx, ny, nz, nx, ny, nz);

        uvs.push(0, t, 1, t);

        if (s < segs) {
          const i0 = vOff + s * 2;
          const i1 = i0 + 1;
          const i2 = i0 + 2;
          const i3 = i0 + 3;
          indices.push(i0, i1, i2, i1, i3, i2);
        }
      }
      vOff += (segs + 1) * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  _populateInstances() {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const colors = new Float32Array(this.maxClusters * 3);

    // Deterministic seeded PRNG for natural reproducible coastal dune grass patches
    let seed = 48271;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    let placed = 0;
    let attempts = 0;
    while (placed < this.maxClusters && attempts < this.maxClusters * 12) {
      attempts++;
      const x = (rand() * 2 - 1) * 86;
      const shoreZ = getShorelineZ(x);
      // Natural dune grass belt starting just behind the dry beach berm
      const inland = 13.0 + Math.pow(rand(), 0.85) * 44.0;
      const z = shoreZ - inland;

      // Avoid rocky headlands
      if (Math.abs(x) > 64 && inland < 24) continue;
      // Natural clumpy patch distribution via FBM noise so sand trails weave between grass patches!
      const patch = fbm2D(x * 0.085 + 2.4, z * 0.085 - 1.1, 3);
      if (patch < -0.14 && rand() > 0.18) continue;

      const y = getTerrainHeight(x, z);
      if (y < 1.25 || y > 10.5) continue;

      dummy.position.set(x, y - 0.05, z);
      dummy.rotation.set(
        (rand() - 0.5) * 0.14,
        rand() * Math.PI * 2,
        (rand() - 0.5) * 0.14
      );
      const sc = 0.72 + rand() * 0.95;
      dummy.scale.set(sc * (0.85 + rand() * 0.35), sc * (0.8 + rand() * 0.55), sc * (0.85 + rand() * 0.35));
      dummy.updateMatrix();
      this.mesh.setMatrixAt(placed, dummy.matrix);

      // Organic rich linear coastal emerald-olive to sunlit golden sea-oat color variation
      const dryMix = Math.max(0, Math.min(1, (22 - inland) / 14)) * 0.42 + rand() * 0.32;
      color.setRGB(
        0.045 + dryMix * 0.11,
        0.105 + dryMix * 0.065 + (rand() - 0.5) * 0.025,
        0.018 + dryMix * 0.015
      );
      colors[placed * 3 + 0] = color.r;
      colors[placed * 3 + 1] = color.g;
      colors[placed * 3 + 2] = color.b;
      placed++;
    }

    this.totalPlaced = placed;
    this.mesh.count = placed;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.geometry.setAttribute('aInstanceTint', new THREE.InstancedBufferAttribute(colors, 3));
  }

  setDensity(density) {
    this.mesh.count = Math.floor(this.totalPlaced * Math.max(0, Math.min(1, density)));
  }

  _createGrassMaterial() {
    const u = this.sharedUniforms;
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: {
        uTime: u.uTime,
        uSunDir: u.uSunDir,
        uSunColor: u.uSunColor,
        uCloudOffset: u.uCloudOffset,
        uCloudCoverage: u.uCloudCoverage,
        uStormIntensity: u.uStormIntensity,
        uLightningFlash: u.uLightningFlash,
        uFogDensity: u.uFogDensity,
        uWindSpeed: u.uWindSpeed,
        uWindDir: u.uWindDir,
      },
      vertexShader: /* glsl */`
        attribute vec3 aInstanceTint;
        uniform float uTime;
        uniform float uWindSpeed;
        uniform vec2 uWindDir;

        varying vec2 vUv;
        varying vec3 vTint;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        void main() {
          vUv = uv;
          vTint = aInstanceTint;

          vec4 instBase = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);

          // Travelling wind gust wave sweeping across coastal dunes
          vec2 wd = normalize(uWindDir + vec2(0.0001));
          float gustPhase = dot(instBase.xz, wd) * 0.22 - uTime * (1.45 + uWindSpeed * 0.16);
          float gust = 0.55 + 0.45 * sin(gustPhase) + 0.25 * sin(gustPhase * 2.3 + instBase.x * 0.4);
          float flutter = sin(uTime * (3.6 + uWindSpeed * 0.25) + instBase.x * 1.7 + instBase.z * 1.3) * 0.18;

          float bendFactor = uv.y * uv.y;
          float windAmt = (0.045 + uWindSpeed * 0.036) * (gust + flutter) * bendFactor;
          worldPos.x += wd.x * windAmt;
          worldPos.z += wd.y * windAmt;
          // Slight vertical droop when bent strongly by gale winds
          worldPos.y -= min(0.28, windAmt * windAmt * 0.35);

          vWorldPos = worldPos.xyz;
          vWorldNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);

          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */`
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec2 uCloudOffset;
        uniform float uCloudCoverage;
        uniform float uStormIntensity;
        uniform float uLightningFlash;
        uniform float uFogDensity;

        varying vec2 vUv;
        varying vec3 vTint;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        ${COMMON_GLSL}

        void main() {
          vec3 L = normalize(uSunDir);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 N = normalize(vWorldNormal);
          if (!gl_FrontFacing) N = -N;

          float dayFactor = smoothstep(-0.08, 0.24, L.y);
          float cloudShad = b_cloudShadowFactor(vWorldPos, L, uCloudOffset, uCloudCoverage);

          // Rich shaded coastal emerald base transitioning to sunlit warm golden sea-oat tips (linear RGB!)
          vec3 baseCol = vTint * 0.48;
          vec3 tipCol = mix(vTint * 1.45, vec3(0.32, 0.26, 0.08), 0.42);
          vec3 albedo = mix(baseCol, tipCol, smoothstep(0.08, 0.95, vUv.y));

          float NdotL = max(dot(N, L), 0.0);
          // Subsurface leaf translucency when sunlight shines through grass blades
          float sss = pow(max(dot(V, -L), 0.0), 3.0) * vUv.y * 0.65;

          float clearSun = (1.0 - uStormIntensity * 0.72) * dayFactor * cloudShad;
          vec3 direct = uSunColor * (NdotL * 0.9 + sss + 0.18) * clearSun;
          vec3 ambient = mix(vec3(0.24, 0.34, 0.42), vec3(0.11, 0.14, 0.18), uStormIntensity) * mix(0.08, 0.75, dayFactor);
          ambient += vec3(0.45, 0.6, 0.85) * uLightningFlash * 0.5;

          // Subtle root ambient occlusion
          float ao = mix(0.42, 1.0, smoothstep(0.0, 0.45, vUv.y));
          vec3 col = albedo * (direct + ambient) * ao;

          col = b_applyAerialHaze(
            col,
            vWorldPos,
            cameraPosition,
            L,
            uFogDensity,
            uCloudCoverage,
            uStormIntensity,
            uLightningFlash
          );

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
  }
}
