import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getTerrainHeight, getTerrainNormal, getShorelineZ, fbm2D } from './terrain.js';
import { COMMON_GLSL } from './shaders/common.js';

const ASSET_IDS = [
  'palm_tall',
  'palm_leaning',
  'coastal_rock_outcrop',
  'driftwood_log',
  'tropical_shrub',
  'tidepool_rock_slab',
  'tropical_fern_clump',
  'shell_conch',
  'shell_scallop',
  'seagull',
];

function base64ToArrayBuffer(b64) {
  const binStr = atob(b64);
  const len = binStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return bytes.buffer;
}

function makeRng(seedStart) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Enhances a Meshy PBR MeshStandardMaterial with:
 * - Synchronized moving cloud shadows
 * - Unified atmospheric aerial perspective haze
 * - Optional GPU wind sway (palms, shrubs, ferns)
 * - Optional dynamic tide shoreline wetness (coastal rocks)
 * - Optional GPU wing-flapping articulation (seagulls)
 */
function enhanceMeshyMaterial(mat, sharedUniforms, mode = 'static', extraUniforms = {}) {
  const cloned = mat.clone();
  // Ensure realistic organic matte-to-gloss response (Meshy foliage shouldn't look metallic)
  if (mode === 'palm' || mode === 'shrub' || mode === 'fern') {
    cloned.metalness = Math.min(cloned.metalness ?? 0, 0.04);
    cloned.roughness = Math.max(cloned.roughness ?? 0.6, 0.52);
    cloned.side = THREE.DoubleSide;
  } else if (mode === 'rock') {
    cloned.metalness = Math.min(cloned.metalness ?? 0, 0.06);
  } else if (mode === 'seagull') {
    cloned.metalness = 0.0;
    cloned.roughness = 0.65;
  }

  cloned.customProgramCacheKey = () => `meshy_${mode}`;

  cloned.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = sharedUniforms.uTime;
    shader.uniforms.uSunDir = sharedUniforms.uSunDir;
    shader.uniforms.uCloudOffset = sharedUniforms.uCloudOffset;
    shader.uniforms.uCloudCoverage = sharedUniforms.uCloudCoverage;
    shader.uniforms.uStormIntensity = sharedUniforms.uStormIntensity;
    shader.uniforms.uLightningFlash = sharedUniforms.uLightningFlash;
    shader.uniforms.uFogDensity = sharedUniforms.uFogDensity;
    shader.uniforms.uTideLevel = sharedUniforms.uTideLevel;
    shader.uniforms.uWindSpeed = sharedUniforms.uWindSpeed;
    shader.uniforms.uWindDir = sharedUniforms.uWindDir;
    shader.uniforms.uRainIntensity = sharedUniforms.uRainIntensity;
    for (const [k, v] of Object.entries(extraUniforms)) {
      shader.uniforms[k] = v;
    }

    // Vertex customization
    let vertDecls = `
      uniform float uTime;
      uniform float uWindSpeed;
      uniform vec2 uWindDir;
      varying vec3 vAssetWorldPos;
    `;
    let vertBegin = '';

    if (mode === 'palm') {
      vertBegin = `
        vec4 instOrigin = vec4(0.0, 0.0, 0.0, 1.0);
        #ifdef USE_INSTANCING
          instOrigin = instanceMatrix * instOrigin;
        #endif
        instOrigin = modelMatrix * instOrigin;
        float phase = instOrigin.x * 0.23 + instOrigin.z * 0.19;

        // Height-quadratic trunk bend along wind direction + turbulent canopy frond flutter
        float hFrac = clamp(transformed.y / 9.5, 0.0, 1.15);
        float swayBend = hFrac * hFrac;
        float windMag = 0.03 + uWindSpeed * 0.058;
        float gust = 0.65 + 0.35 * sin(uTime * (0.95 + uWindSpeed * 0.07) + phase)
                   + 0.20 * sin(uTime * (2.15 + uWindSpeed * 0.11) + phase * 2.1);

        // Transform world wind direction into approximate local space using inverse rotation of instance
        vec3 worldWind = vec3(uWindDir.x, 0.0, uWindDir.y);
        vec3 localWind = worldWind;
        #ifdef USE_INSTANCING
          localWind = transpose(mat3(instanceMatrix)) * worldWind;
        #endif
        float lwLen = length(localWind.xz);
        vec2 lwXZ = lwLen > 0.001 ? (localWind.xz / lwLen) : vec2(1.0, 0.0);

        // Trunk bend
        transformed.x += lwXZ.x * swayBend * windMag * gust;
        transformed.z += lwXZ.y * swayBend * windMag * gust;
        transformed.y -= min(0.55, swayBend * windMag * windMag * 0.14);

        // High-frequency palm frond flutter at outer crown
        float crownMask = smoothstep(0.45, 0.85, hFrac);
        float rad = length(transformed.xz);
        float frondFlut = sin(uTime * (3.2 + uWindSpeed * 0.26) + transformed.x * 1.9 + transformed.z * 1.9 + phase)
                        * (0.025 + uWindSpeed * 0.014) * crownMask * clamp(rad * 0.35, 0.0, 1.4);
        transformed.y += frondFlut;
        transformed.x += frondFlut * lwXZ.x * 0.65;
        transformed.z += frondFlut * lwXZ.y * 0.65;
      `;
    } else if (mode === 'shrub' || mode === 'fern') {
      const hRef = mode === 'shrub' ? 2.2 : 1.35;
      vertBegin = `
        vec4 instOrigin = vec4(0.0, 0.0, 0.0, 1.0);
        #ifdef USE_INSTANCING
          instOrigin = instanceMatrix * instOrigin;
        #endif
        instOrigin = modelMatrix * instOrigin;
        float phase = instOrigin.x * 0.41 + instOrigin.z * 0.37;
        float hFrac = clamp(transformed.y / ${hRef.toFixed(2)}, 0.0, 1.2);
        float windMag = (0.018 + uWindSpeed * 0.016) * hFrac * hFrac;
        float rustle = sin(uTime * (2.6 + uWindSpeed * 0.22) + transformed.x * 3.1 + transformed.z * 2.7 + phase);
        transformed.x += (uWindDir.x * 0.7 + rustle * 0.45) * windMag;
        transformed.z += (uWindDir.y * 0.7 + rustle * 0.45) * windMag;
        transformed.y += rustle * windMag * 0.28;
      `;
    } else if (mode === 'seagull') {
      vertDecls += `
        uniform float uFlapPhase;
        uniform float uFlapAmp;
      `;
      vertBegin = `
        // Articulated seagull wing flapping around wing root (wingspan along X)
        float wingDist = max(0.0, abs(transformed.x) - 0.07);
        float spanFrac = clamp(wingDist / 0.62, 0.0, 1.0);
        // Natural phase lag from shoulder to primary wingtips!
        float flapAngle = sin(uFlapPhase - spanFrac * 0.75) * uFlapAmp;
        float liftY = flapAngle * spanFrac * 0.34;
        float inwardX = (1.0 - cos(flapAngle * 0.45)) * wingDist * 0.38;
        transformed.y += liftY;
        transformed.x -= sign(transformed.x) * inwardX;
        // Subtle body counter-bob
        transformed.y -= sin(uFlapPhase) * uFlapAmp * 0.025 * (1.0 - spanFrac);
      `;
    }

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${vertDecls}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${vertBegin}`)
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 bAssetWP = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          bAssetWP = instanceMatrix * bAssetWP;
        #endif
        bAssetWP = modelMatrix * bAssetWP;
        vAssetWorldPos = bAssetWP.xyz;
        `
      );

    // Fragment customization: cloud shadows, dynamic rock tide wetness, rain sheen, unified aerial haze
    let rockColorPatch = '';
    let rockRoughPatch = '';
    if (mode === 'rock' || mode === 'driftwood') {
      rockColorPatch = `
        float bWetZone = smoothstep(uTideLevel + 1.15, uTideLevel - 0.05, vAssetWorldPos.y);
        float bRainWet = uRainIntensity * 0.52;
        float bTotWet = clamp(max(bWetZone, bRainWet), 0.0, 1.0);
        // Subtle lift on ultra-dark basalt so sculpted crevices & barnacles stay legible in shadow
        diffuseColor.rgb = max(diffuseColor.rgb, vec3(0.032, 0.030, 0.028));
        diffuseColor.rgb *= mix(1.0, 0.54, bTotWet);
      `;
      rockRoughPatch = `
        float bWetRZone = smoothstep(uTideLevel + 1.15, uTideLevel - 0.05, vAssetWorldPos.y);
        float bTotWetR = clamp(max(bWetRZone, uRainIntensity * 0.52), 0.0, 1.0);
        roughnessFactor = mix(roughnessFactor, 0.14, bTotWetR);
      `;
    } else if (mode === 'palm' || mode === 'shrub' || mode === 'fern') {
      rockRoughPatch = `
        roughnessFactor = mix(roughnessFactor, 0.22, uRainIntensity * 0.65);
      `;
    }

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec2 uCloudOffset;
        uniform float uCloudCoverage;
        uniform float uStormIntensity;
        uniform float uLightningFlash;
        uniform float uFogDensity;
        uniform float uTideLevel;
        uniform float uRainIntensity;
        varying vec3 vAssetWorldPos;
        ${COMMON_GLSL}
        `
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        ${rockColorPatch}
        `
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        ${rockRoughPatch}
        `
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        float bCShad = b_cloudShadowFactor(vAssetWorldPos, uSunDir, uCloudOffset, uCloudCoverage);
        reflectedLight.directDiffuse *= bCShad;
        reflectedLight.directSpecular *= bCShad;
        `
      )
      .replace(
        '#include <tonemapping_fragment>',
        `outgoingLight = b_applyAerialHaze(
          outgoingLight,
          vAssetWorldPos,
          cameraPosition,
          uSunDir,
          uFogDensity,
          uCloudCoverage,
          uStormIntensity,
          uLightningFlash
        );
        #include <tonemapping_fragment>
        `
      );
  };

  return cloned;
}

/**
 * Loads all 10 Meshy PBR 3D assets (offline from embedded base64 or dev fetch)
 * and builds the entire rich coastal ecosystem with GPU instancing & animation.
 */
export class CoastalAssetsSystem {
  constructor(scene, sharedUniforms) {
    this.scene = scene;
    this.sharedUniforms = sharedUniforms;
    this.loader = new GLTFLoader();
    this.templates = {};
    this.vegetationInstancedGroups = []; // { meshes, maxCount } scaled by vegetationDensity
    this.seagulls = [];
    this.perchedGulls = [];
    this.rockColliders = []; // { x, z, r } for gentle FPS collision
  }

  async loadAll(onProgress) {
    const embedded = window.__MESHY_ASSETS__ || null;
    let loaded = 0;

    for (const id of ASSET_IDS) {
      let buffer;
      if (embedded && embedded[id]) {
        buffer = base64ToArrayBuffer(embedded[id]);
      } else {
        const res = await fetch(`./assets/meshy/opt/${id}.glb`);
        if (!res.ok) throw new Error(`Failed loading ${id}.glb (${res.status})`);
        buffer = await res.arrayBuffer();
      }

      const gltf = await new Promise((resolve, reject) => {
        this.loader.parse(buffer, '', resolve, reject);
      });

      // Extract mesh primitives with baked local transforms
      const parts = [];
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((obj) => {
        if (obj.isMesh) {
          const geo = obj.geometry.clone();
          if (!obj.matrixWorld.equals(new THREE.Matrix4())) {
            geo.applyMatrix4(obj.matrixWorld);
          }
          parts.push({ geometry: geo, material: obj.material });
        }
      });
      this.templates[id] = parts;
      loaded++;
      if (onProgress) onProgress(loaded / ASSET_IDS.length, id);
    }

    this._buildCoastalEnvironment();
  }

  _createInstancedAsset(id, transforms, mode, castShadow = true, receiveShadow = true, tints = null) {
    const parts = this.templates[id];
    if (!parts || !parts.length || !transforms.length) return [];

    const meshes = [];
    const count = transforms.length;

    for (const part of parts) {
      const mat = enhanceMeshyMaterial(part.material, this.sharedUniforms, mode);
      const inst = new THREE.InstancedMesh(part.geometry, mat, count);
      inst.castShadow = castShadow;
      inst.receiveShadow = receiveShadow;
      inst.frustumCulled = false;

      for (let i = 0; i < count; i++) {
        inst.setMatrixAt(i, transforms[i]);
        if (tints) inst.setColorAt(i, tints[i]);
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.name = `Meshy_${id}`;
      this.scene.add(inst);
      meshes.push(inst);
    }

    return meshes;
  }

  _buildCoastalEnvironment() {
    this._placeCoastalRocks();
    this._placePalmGrove();
    this._placeTropicalUndergrowth();
    this._placeDriftwood();
    this._placeSeashells();
    this._spawnSeagulls();
  }

  _placeCoastalRocks() {
    const rand = makeRng(104729);
    const outcropMatrices = [];
    const slabMatrices = [];
    const dummy = new THREE.Object3D();

    const addRock = (targetArr, x, z, sx, sy, sz, rotY, sink = 0.65, tiltScale = 0.16) => {
      const y = getTerrainHeight(x, z);
      dummy.position.set(x, y - sink, z);
      dummy.rotation.set(
        (rand() - 0.5) * tiltScale,
        rotY,
        (rand() - 0.5) * tiltScale
      );
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      targetArr.push(dummy.matrix.clone());
      this.rockColliders.push({ x, z, r: Math.max(sx, sz) * 1.9 });
    };

    // 1. Hero Left Rocky Headland framing the crescent bay (x: -54..-104, z: -26..+36)
    const leftCenters = [
      [-62, 6, 2.3], [-69, 14, 2.8], [-76, 22, 3.2], [-84, 28, 3.6],
      [-58, -6, 1.9], [-66, -15, 2.5], [-78, -2, 3.1], [-88, 10, 3.8],
      [-54, 12, 1.4], [-63, 21, 1.8], [-72, 31, 2.2], [-95, 18, 4.1],
    ];
    for (const [cx, cz, sc] of leftCenters) {
      addRock(outcropMatrices, cx, cz, sc * (0.9 + rand() * 0.3), sc * (0.85 + rand() * 0.45), sc * (0.9 + rand() * 0.3), rand() * Math.PI * 2, sc * 0.42);
      // Companion tidepool ledge slabs stepping down into the surf
      addRock(slabMatrices, cx + 4.5 + rand() * 4, cz + 2 + rand() * 4, sc * 0.72, sc * 0.65, sc * 0.78, rand() * Math.PI * 2, sc * 0.25, 0.12);
    }

    // 2. Hero Right Rocky Headland framing the east cove (x: +52..+102, z: -22..+38)
    const rightCenters = [
      [58, 7, 2.2], [66, 15, 2.9], [74, 24, 3.3], [83, 30, 3.7],
      [56, -7, 2.0], [65, -16, 2.4], [76, 1, 3.2], [87, 13, 3.9],
      [51, 13, 1.35], [60, 22, 1.75], [70, 33, 2.1], [94, 21, 4.0],
    ];
    for (const [cx, cz, sc] of rightCenters) {
      addRock(outcropMatrices, cx, cz, sc * (0.9 + rand() * 0.3), sc * (0.85 + rand() * 0.45), sc * (0.9 + rand() * 0.3), rand() * Math.PI * 2, sc * 0.42);
      addRock(slabMatrices, cx - 4.5 - rand() * 4, cz + 2 + rand() * 4, sc * 0.7, sc * 0.62, sc * 0.74, rand() * Math.PI * 2, sc * 0.25, 0.12);
    }

    // 3. Scenic Foreground & Midground Shoreline Tidepool Boulders (partially washed by turquoise waves!)
    const tidepoolRocks = [
      // Left-mid cove surf boulders
      { x: -33, z: getShorelineZ(-33) + 2.5, s: 1.05, slab: false },
      { x: -36.5, z: getShorelineZ(-36.5) + 4.8, s: 0.95, slab: true },
      { x: -29.8, z: getShorelineZ(-29.8) + 0.6, s: 0.58, slab: true },
      { x: -41, z: getShorelineZ(-41) - 1.5, s: 1.25, slab: false },
      // Right-mid cove tidepool shelf
      { x: 31, z: getShorelineZ(31) + 3.2, s: 1.15, slab: false },
      { x: 35.5, z: getShorelineZ(35.5) + 5.6, s: 1.0, slab: true },
      { x: 27.5, z: getShorelineZ(27.5) + 1.4, s: 0.62, slab: true },
      { x: 39.2, z: getShorelineZ(39.2) - 2.2, s: 1.3, slab: false },
      // Shallow submerged offshore reef stones showing off water refraction & foam swirl!
      { x: -18, z: getShorelineZ(-18) + 9.5, s: 0.85, slab: true },
      { x: 16.5, z: getShorelineZ(16.5) + 11.2, s: 0.92, slab: false },
      { x: 43, z: getShorelineZ(43) + 14.0, s: 1.45, slab: false },
      { x: -46, z: getShorelineZ(-46) + 13.5, s: 1.5, slab: false },
    ];
    for (const r of tidepoolRocks) {
      if (r.slab) {
        addRock(slabMatrices, r.x, r.z, r.s, r.s * 0.85, r.s * 1.05, rand() * Math.PI * 2, 0.35 * r.s, 0.14);
      } else {
        addRock(outcropMatrices, r.x, r.z, r.s, r.s * 0.88, r.s, rand() * Math.PI * 2, 0.45 * r.s, 0.16);
      }
    }

    this._createInstancedAsset('coastal_rock_outcrop', outcropMatrices, 'rock', true, true);
    this._createInstancedAsset('tidepool_rock_slab', slabMatrices, 'rock', true, true);
  }

  _placePalmGrove() {
    const rand = makeRng(33199);
    const tallMatrices = [];
    const tallTints = [];
    const leanMatrices = [];
    const leanTints = [];
    const dummy = new THREE.Object3D();
    const placedPositions = [];

    const isFarEnough = (x, z, minDist) => {
      for (const p of placedPositions) {
        const dx = p.x - x;
        const dz = p.z - z;
        if (dx * dx + dz * dz < minDist * minDist) return false;
      }
      return true;
    };

    // 1. Signature Sweeping Coastal Leaning Palms arching gracefully seaward (+Z) along the beach edge!
    // Remember: in local frame palm_leaning leans toward -X, so yaw = +PI/2 aims its arch directly seaward (+Z)!
    const heroLeaningSpots = [
      { x: -24, inland: 14.5, yawOff: 0.18, s: 1.12 },
      { x: -13, inland: 15.8, yawOff: -0.22, s: 1.05 },
      { x: 14.5, inland: 15.2, yawOff: -0.15, s: 1.16 },
      { x: 26.5, inland: 14.0, yawOff: -0.35, s: 1.08 },
      { x: -39, inland: 16.5, yawOff: 0.35, s: 1.14 },
      { x: 40.5, inland: 16.0, yawOff: -0.42, s: 1.10 },
      { x: -4.5, inland: 19.5, yawOff: 0.12, s: 0.98 },
      { x: 6.8, inland: 18.2, yawOff: -0.25, s: 1.02 },
    ];

    for (const spot of heroLeaningSpots) {
      const z = getShorelineZ(spot.x) - spot.inland;
      const y = getTerrainHeight(spot.x, z);
      dummy.position.set(spot.x, y - 0.42, z);
      dummy.rotation.set((rand() - 0.5) * 0.08, Math.PI * 0.5 + spot.yawOff, (rand() - 0.5) * 0.08);
      dummy.scale.setScalar(spot.s);
      dummy.updateMatrix();
      leanMatrices.push(dummy.matrix.clone());
      leanTints.push(new THREE.Color().setHSL(0.0, 0.0, 0.92 + rand() * 0.16));
      placedPositions.push({ x: spot.x, z });
    }

    // 2. Organic lush multi-tier coastal palm grove carpeting the backshore dunes & tropical hillside
    let attempts = 0;
    while (tallMatrices.length + leanMatrices.length < 78 && attempts < 1400) {
      attempts++;
      const x = (rand() * 2 - 1) * 86;
      const shoreZ = getShorelineZ(x);
      const inland = 16.0 + Math.pow(rand(), 0.72) * 58.0;
      const z = shoreZ - inland;
      if (Math.abs(x) > 58 && inland < 24) continue;
      if (!isFarEnough(x, z, 4.4)) continue;

      const y = getTerrainHeight(x, z);
      if (y < 1.35 || y > 15.0) continue;

      const useLeaning = inland < 24 ? rand() < 0.45 : rand() < 0.25;
      const scale = (0.85 + rand() * 0.50) * (inland > 32 ? 1.12 : 1.0);
      dummy.position.set(x, y - 0.42, z);

      if (useLeaning) {
        // Aim leaning palms mostly seaward with natural breeze variation
        const yaw = Math.PI * 0.5 + (rand() - 0.5) * 1.35;
        dummy.rotation.set((rand() - 0.5) * 0.1, yaw, (rand() - 0.5) * 0.1);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        leanMatrices.push(dummy.matrix.clone());
        leanTints.push(new THREE.Color().setRGB(0.94 + rand() * 0.12, 0.96 + rand() * 0.10, 0.90 + rand() * 0.12));
      } else {
        dummy.rotation.set((rand() - 0.5) * 0.12, rand() * Math.PI * 2, (rand() - 0.5) * 0.12);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        tallMatrices.push(dummy.matrix.clone());
        tallTints.push(new THREE.Color().setRGB(0.92 + rand() * 0.14, 0.95 + rand() * 0.12, 0.88 + rand() * 0.14));
      }
      placedPositions.push({ x, z });
    }

    const tallMeshes = this._createInstancedAsset('palm_tall', tallMatrices, 'palm', true, true, tallTints);
    const leanMeshes = this._createInstancedAsset('palm_leaning', leanMatrices, 'palm', true, true, leanTints);
    this.palmPositions = placedPositions;

    // Keep hero beachfront palms visible even at medium density by ordering hero spots first!
    this.vegetationInstancedGroups.push({ meshes: tallMeshes, maxCount: tallMatrices.length, minKeep: 4 });
    this.vegetationInstancedGroups.push({ meshes: leanMeshes, maxCount: leanMatrices.length, minKeep: 3 });
  }

  _placeTropicalUndergrowth() {
    const rand = makeRng(77213);
    const shrubMatrices = [];
    const shrubTints = [];
    const fernMatrices = [];
    const fernTints = [];
    const dummy = new THREE.Object3D();

    // Cluster lush shrubs & ferns organically around palm bases + coastal dune line
    for (const palm of this.palmPositions || []) {
      const clusterCount = 1 + Math.floor(rand() * 2);
      for (let c = 0; c < clusterCount; c++) {
        const ang = rand() * Math.PI * 2;
        const dist = 1.4 + rand() * 3.4;
        const x = palm.x + Math.cos(ang) * dist;
        const z = palm.z + Math.sin(ang) * dist;
        const y = getTerrainHeight(x, z);
        if (y < 1.35) continue;

        dummy.position.set(x, y - 0.12, z);
        dummy.rotation.set((rand() - 0.5) * 0.16, rand() * Math.PI * 2, (rand() - 0.5) * 0.16);
        const isFern = rand() < 0.58;
        const s = isFern ? (0.72 + rand() * 0.68) : (0.68 + rand() * 0.62);
        dummy.scale.set(s * (0.9 + rand() * 0.25), s * (0.85 + rand() * 0.3), s * (0.9 + rand() * 0.25));
        dummy.updateMatrix();

        const tint = new THREE.Color().setRGB(0.90 + rand() * 0.18, 0.93 + rand() * 0.16, 0.86 + rand() * 0.14);
        if (isFern) {
          fernMatrices.push(dummy.matrix.clone());
          fernTints.push(tint);
        } else {
          shrubMatrices.push(dummy.matrix.clone());
          shrubTints.push(tint);
        }
      }
    }

    // Additional coastal dune & tropical hillside thickets framing the upper beach
    for (let i = 0; i < 155; i++) {
      const x = (rand() * 2 - 1) * 86;
      const shoreZ = getShorelineZ(x);
      const inland = 16.5 + rand() * 58;
      const z = shoreZ - inland;
      if (Math.abs(x) > 60 && inland < 22) continue;
      if (fbm2D(x * 0.07, z * 0.07, 2) < -0.24) continue;

      const y = getTerrainHeight(x, z);
      if (y < 1.4 || y > 15.0) continue;

      dummy.position.set(x, y - 0.24, z);
      dummy.rotation.set((rand() - 0.5) * 0.18, rand() * Math.PI * 2, (rand() - 0.5) * 0.18);
      const isFern = rand() < 0.50;
      const s = isFern ? (0.82 + rand() * 0.85) : (0.92 + rand() * 0.95);
      dummy.scale.set(s * (0.9 + rand() * 0.24), s * (0.85 + rand() * 0.35), s * (0.9 + rand() * 0.24));
      dummy.updateMatrix();

      const tint = new THREE.Color().setRGB(0.88 + rand() * 0.20, 0.92 + rand() * 0.16, 0.85 + rand() * 0.16);
      if (isFern) {
        fernMatrices.push(dummy.matrix.clone());
        fernTints.push(tint);
      } else {
        shrubMatrices.push(dummy.matrix.clone());
        shrubTints.push(tint);
      }
    }

    const shrubMeshes = this._createInstancedAsset('tropical_shrub', shrubMatrices, 'shrub', true, true, shrubTints);
    const fernMeshes = this._createInstancedAsset('tropical_fern_clump', fernMatrices, 'fern', false, true, fernTints);

    this.vegetationInstancedGroups.push({ meshes: shrubMeshes, maxCount: shrubMatrices.length, minKeep: 0 });
    this.vegetationInstancedGroups.push({ meshes: fernMeshes, maxCount: fernMatrices.length, minKeep: 0 });
  }

  _placeDriftwood() {
    const rand = makeRng(51907);
    const matrices = [];
    const dummy = new THREE.Object3D();
    const normal = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const quat = new THREE.Quaternion();
    const yawQuat = new THREE.Quaternion();

    // Sun-bleached driftwood logs nestled naturally along the upper beach wrack line
    const spots = [
      { x: -16.5, inland: 9.8, yaw: 0.22, s: 0.92 },
      { x: 11.2, inland: 11.2, yaw: -0.35, s: 1.05 },
      { x: -34.0, inland: 12.6, yaw: 0.48, s: 1.18 },
      { x: 25.8, inland: 9.2, yaw: 2.82, s: 0.85 },
      { x: 42.5, inland: 13.8, yaw: -0.58, s: 1.24 },
      { x: -46.2, inland: 14.5, yaw: 2.55, s: 1.12 },
      { x: -2.4, inland: 14.0, yaw: 0.14, s: 0.78 },
    ];

    for (const sp of spots) {
      const z = getShorelineZ(sp.x) - sp.inland;
      const y = getTerrainHeight(sp.x, z);
      getTerrainNormal(sp.x, z, normal);

      quat.setFromUnitVectors(up, normal);
      yawQuat.setFromAxisAngle(up, sp.yaw);
      quat.multiply(yawQuat);

      dummy.position.set(sp.x, y - 0.14 * sp.s, z);
      dummy.quaternion.copy(quat);
      dummy.scale.set(sp.s, sp.s * 0.92, sp.s);
      dummy.updateMatrix();
      matrices.push(dummy.matrix.clone());
    }

    this._createInstancedAsset('driftwood_log', matrices, 'driftwood', true, true);
  }

  _placeSeashells() {
    const rand = makeRng(91813);
    const conchMatrices = [];
    const scallopMatrices = [];
    const dummy = new THREE.Object3D();
    const normal = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const alignQ = new THREE.Quaternion();
    const layQ = new THREE.Quaternion();
    const euler = new THREE.Euler();

    // Organic seashell clusters along the damp/dry tideline (including near player spawn for close inspection!)
    const clusterCenters = [
      { x: -4.2, inland: 4.8 },
      { x: 2.6, inland: 5.5 },
      { x: 9.4, inland: 4.2 },
      { x: -12.5, inland: 6.0 },
      { x: -24.0, inland: 5.2 },
      { x: 21.5, inland: 6.4 },
      { x: 32.0, inland: 4.5 },
      { x: -31.0, inland: 4.0 },
    ];

    for (const c of clusterCenters) {
      const nShells = 9 + Math.floor(rand() * 7);
      for (let i = 0; i < nShells; i++) {
        const ang = rand() * Math.PI * 2;
        const r = Math.pow(rand(), 0.7) * 5.2;
        const x = c.x + Math.cos(ang) * r;
        const inland = Math.max(1.8, c.inland + Math.sin(ang) * r * 0.55);
        const z = getShorelineZ(x) - inland;
        const y = getTerrainHeight(x, z);
        if (y < 0.12) continue;

        getTerrainNormal(x, z, normal);
        alignQ.setFromUnitVectors(up, normal);

        const isConch = rand() < 0.45;
        // Spin yaw around Y first, THEN lay flat around X ('YXZ' order!) so shells rest organically on the sand
        euler.order = 'YXZ';
        if (isConch) {
          euler.set(Math.PI * 0.47 + (rand() - 0.5) * 0.18, rand() * Math.PI * 2, (rand() - 0.5) * 0.18);
        } else {
          euler.set(Math.PI * 0.49 + (rand() - 0.5) * 0.14, rand() * Math.PI * 2, (rand() - 0.5) * 0.14);
        }
        layQ.setFromEuler(euler);
        alignQ.multiply(layQ);

        const sc = isConch ? (0.50 + rand() * 0.55) : (0.55 + rand() * 0.58);
        dummy.position.set(x, y + 0.01 * sc, z);
        dummy.quaternion.copy(alignQ);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();

        if (isConch) conchMatrices.push(dummy.matrix.clone());
        else scallopMatrices.push(dummy.matrix.clone());
      }
    }

    this._createInstancedAsset('shell_conch', conchMatrices, 'static', true, true);
    this._createInstancedAsset('shell_scallop', scallopMatrices, 'static', true, true);
  }

  _spawnSeagulls() {
    const parts = this.templates.seagull;
    if (!parts || !parts.length) return;
    const rand = makeRng(62017);

    // 14 graceful soaring seagulls circling above the cove, waves, and rocky headlands
    for (let i = 0; i < 14; i++) {
      const flapPhase = { value: rand() * Math.PI * 2 };
      const flapAmp = { value: 0.7 };
      const group = new THREE.Group();

      for (const part of parts) {
        const mat = enhanceMeshyMaterial(part.material, this.sharedUniforms, 'seagull', {
          uFlapPhase: flapPhase,
          uFlapAmp: flapAmp,
        });
        const mesh = new THREE.Mesh(part.geometry, mat);
        mesh.castShadow = i < 6;
        mesh.receiveShadow = false;
        group.add(mesh);
      }

      const scale = 0.85 + rand() * 0.42;
      group.scale.setScalar(scale);
      this.scene.add(group);

      this.seagulls.push({
        group,
        flapPhase,
        flapAmp,
        centerX: (rand() - 0.5) * 65,
        centerZ: -5 + rand() * 48,
        radiusX: 22 + rand() * 34,
        radiusZ: 14 + rand() * 24,
        baseY: 9.5 + rand() * 19.0,
        speed: (0.16 + rand() * 0.14) * (rand() < 0.5 ? 1 : -1),
        angle: rand() * Math.PI * 2,
        bobFreq: 0.35 + rand() * 0.35,
        bobAmp: 1.2 + rand() * 2.2,
        flapRate: 4.8 + rand() * 1.8,
        glideCycleOffset: rand() * 20,
        lastPos: new THREE.Vector3(),
      });
    }
  }

  setVegetationDensity(density) {
    const d = Math.max(0, Math.min(1, density));
    for (const grp of this.vegetationInstancedGroups) {
      const target = Math.max(
        d > 0.02 ? grp.minKeep : 0,
        Math.round(grp.maxCount * d)
      );
      for (const mesh of grp.meshes) {
        mesh.count = Math.min(grp.maxCount, target);
      }
    }
  }

  update(dt, time, env) {
    const windFactor = 1.0 + Math.min(1.2, env.windSpeed * 0.04);
    const stormDip = 1.0 - env.stormIntensity * 0.25;

    for (const g of this.seagulls) {
      g.angle += g.speed * windFactor * dt;

      // Smooth figure-8 / elliptical thermal soaring trajectory
      const nx = g.centerX + Math.cos(g.angle) * g.radiusX + Math.sin(g.angle * 0.5) * 8.0;
      const nz = g.centerZ + Math.sin(g.angle) * g.radiusZ;
      const ny = g.baseY * stormDip + Math.sin(time * g.bobFreq + g.glideCycleOffset) * g.bobAmp;

      // Compute instantaneous velocity heading for banking & pitch
      const vx = nx - g.lastPos.x;
      const vy = ny - g.lastPos.y;
      const vz = nz - g.lastPos.z;

      if (g.lastPos.lengthSq() > 0.001) {
        const horiz = Math.hypot(vx, vz);
        if (horiz > 0.0001) {
          // Meshy seagull faces +Z in local space
          const targetYaw = Math.atan2(vx, vz);
          const pitch = -Math.atan2(vy, horiz) * 0.65;
          // Bank smoothly into the turn
          const bank = (g.speed > 0 ? -1 : 1) * (0.24 + 0.16 * Math.sin(g.angle * 2.0));
          g.group.rotation.order = 'YXZ';
          g.group.rotation.set(pitch, targetYaw, bank);
        }
      }

      g.group.position.set(nx, ny, nz);
      g.lastPos.set(nx, ny, nz);

      // Realistic seagull cadence: 3-4 rhythmic wingbeats followed by serene outstretched glide
      const cycle = Math.sin(time * 0.42 + g.glideCycleOffset);
      const isClimbing = vy > 0.008;
      const targetAmp = (cycle > -0.15 || isClimbing || env.windSpeed > 12) ? 0.92 : 0.08;
      g.flapAmp.value += (targetAmp - g.flapAmp.value) * Math.min(1, dt * 3.5);
      g.flapPhase.value += g.flapRate * (0.85 + g.flapAmp.value * 0.35) * dt;
    }
  }
}
