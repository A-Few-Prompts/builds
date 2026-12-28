import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CABIN_PLACEMENTS, LAKE_LEVEL, TerrainSystem, WORLD_SIZE } from './Terrain';
import { ColliderCylinder, ShelterZone, WindGustEvent } from '../types';
import { clamp, mulberry32 } from '../utils/noise';

export interface ForestUniforms {
  uTime: { value: number };
  uWindDir: { value: THREE.Vector2 };
  uWindSpeed: { value: number };
  uSnowLoad: { value: number }; // 0..1 canopy snow accumulation
  uTemperature: { value: number };
  uGustPos: { value: THREE.Vector3 };
  uGustDir: { value: THREE.Vector2 };
  uGustStrength: { value: number };
  uGustRadius: { value: number };
}

interface ForestCluster {
  bounds: THREE.Box3;
  center: THREE.Vector3;
  highTrunks: THREE.InstancedMesh;
  highFoliage: THREE.InstancedMesh;
  lowFoliage: THREE.InstancedMesh;
}

export class EvergreenForest {
  public readonly group = new THREE.Group();
  public readonly colliders: ColliderCylinder[] = [];
  public readonly shelterZones: ShelterZone[] = [];
  public readonly uniforms: ForestUniforms;

  private readonly clusters: ForestCluster[] = [];
  private readonly rockMat: THREE.MeshStandardMaterial;

  constructor(terrain: TerrainSystem) {
    this.group.name = 'EvergreenForest';
    this.uniforms = {
      uTime: { value: 0 },
      uWindDir: { value: new THREE.Vector2(0.85, 0.52) },
      uWindSpeed: { value: 6.0 },
      uSnowLoad: { value: 0.72 },
      uTemperature: { value: -6.0 },
      uGustPos: { value: new THREE.Vector3(0, -999, 0) },
      uGustDir: { value: new THREE.Vector2(1, 0) },
      uGustStrength: { value: 0 },
      uGustRadius: { value: 14 },
    };

    const trunkMat = this.createWindBarkMaterial();
    const foliageMat = this.createWindFoliageMaterial();
    this.rockMat = this.createSnowRockMaterial();

    const highTrunkGeo = this.createTrunkGeometry();
    const highFoliageGeo = this.createDetailedSpruceFoliageGeometry();
    const lowFoliageGeo = this.createLowLodSpruceGeometry();

    // Generate 540 alpine spruce/pine placements across natural forest zones, partitioned into a 4x4 spatial grid for frustum + LOD culling!
    const rand = mulberry32(42107);
    const grid = 4;
    const cellSize = WORLD_SIZE / grid;
    const half = WORLD_SIZE * 0.5;
    const buckets: { x: number; y: number; z: number; scale: number; yaw: number; lean: number }[][] = Array.from(
      { length: grid * grid },
      () => []
    );

    const occupied: { x: number; z: number; r: number }[] = [];
    const targetTrees = 560;
    let attempts = 0;

    while (occupied.length < targetTrees && attempts < 14000) {
      attempts++;
      const x = (rand() - 0.5) * (WORLD_SIZE - 26);
      const z = (rand() - 0.5) * (WORLD_SIZE - 26);
      const s = terrain.sample(x, z);

      // Avoid frozen lake, shoreline mud, carved village paths, steep rocky cliffs, and high alpine tree-line
      if (s.isLake || s.height < LAKE_LEVEL + 0.75 || s.height > 36) continue;
      if (s.slope > 0.34) continue;
      if (s.pathFactor > 0.12) continue;

      // Avoid immediate cabin clearings & spawn clearing
      if (Math.hypot(x - 2, z - 8) < 9.5) continue;
      let nearCabin = false;
      for (const c of CABIN_PLACEMENTS) {
        if (Math.hypot(x - c.x, z - c.z) < 11.2) {
          nearCabin = true;
          break;
        }
      }
      if (nearCabin) continue;

      // Enforce natural tree spacing
      const minSpacing = 4.2 + rand() * 2.2;
      let tooClose = false;
      for (let i = Math.max(0, occupied.length - 120); i < occupied.length; i++) {
        const dx = occupied[i].x - x;
        const dz = occupied[i].z - z;
        if (dx * dx + dz * dz < minSpacing * minSpacing) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const altitudeFactor = 1.0 - clamp((s.height - 16) / 26, 0, 0.45);
      const scale = (0.72 + rand() * 0.92) * altitudeFactor;
      const yaw = rand() * Math.PI * 2;
      const lean = (rand() - 0.5) * 0.06;

      occupied.push({ x, z, r: 1.8 * scale });
      const gx = clamp(Math.floor((x + half) / cellSize), 0, grid - 1);
      const gz = clamp(Math.floor((z + half) / cellSize), 0, grid - 1);
      buckets[gz * grid + gx].push({ x, y: s.height - 0.25, z, scale, yaw, lean });

      // Only register collisions & snow shelter inside playable basin
      if (Math.abs(x) < 120 && Math.abs(z) < 120) {
        this.colliders.push({ x, z, radius: 0.48 * scale });
        this.shelterZones.push({
          type: 'circle',
          x,
          z,
          rx: 2.65 * scale,
          rz: 2.65 * scale,
          yaw: 0,
          strength: 0.62,
        });
      }
    }

    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();

    for (let gz = 0; gz < grid; gz++) {
      for (let gx = 0; gx < grid; gx++) {
        const list = buckets[gz * grid + gx];
        if (list.length === 0) continue;

        const highTrunks = new THREE.InstancedMesh(highTrunkGeo, trunkMat, list.length);
        const highFoliage = new THREE.InstancedMesh(highFoliageGeo, foliageMat, list.length);
        const lowFoliage = new THREE.InstancedMesh(lowFoliageGeo, foliageMat, list.length);
        highTrunks.castShadow = true;
        highTrunks.receiveShadow = true;
        highFoliage.castShadow = true;
        highFoliage.receiveShadow = true;
        lowFoliage.castShadow = false;
        lowFoliage.receiveShadow = true;
        highTrunks.frustumCulled = false;
        highFoliage.frustumCulled = false;
        lowFoliage.frustumCulled = false;

        const bounds = new THREE.Box3();
        for (let i = 0; i < list.length; i++) {
          const t = list[i];
          dummy.position.set(t.x, t.y, t.z);
          dummy.rotation.set(t.lean, t.yaw, -t.lean * 0.7);
          dummy.scale.set(t.scale, t.scale * (0.94 + (i % 5) * 0.04), t.scale);
          dummy.updateMatrix();
          highTrunks.setMatrixAt(i, dummy.matrix);
          highFoliage.setMatrixAt(i, dummy.matrix);
          lowFoliage.setMatrixAt(i, dummy.matrix);

          // Rich alpine pine/spruce color variation
          const hueShift = ((i * 29) % 100) / 100;
          tint.setRGB(
            0.10 + hueShift * 0.05,
            0.22 + hueShift * 0.09,
            0.15 + hueShift * 0.06
          );
          highFoliage.setColorAt(i, tint);
          lowFoliage.setColorAt(i, tint);

          bounds.expandByPoint(new THREE.Vector3(t.x - 4 * t.scale, t.y, t.z - 4 * t.scale));
          bounds.expandByPoint(new THREE.Vector3(t.x + 4 * t.scale, t.y + 13 * t.scale, t.z + 4 * t.scale));
        }
        highTrunks.instanceMatrix.needsUpdate = true;
        highFoliage.instanceMatrix.needsUpdate = true;
        lowFoliage.instanceMatrix.needsUpdate = true;
        if (highFoliage.instanceColor) highFoliage.instanceColor.needsUpdate = true;
        if (lowFoliage.instanceColor) lowFoliage.instanceColor.needsUpdate = true;

        this.group.add(highTrunks, highFoliage, lowFoliage);
        const center = new THREE.Vector3();
        bounds.getCenter(center);
        this.clusters.push({ bounds, center, highTrunks, highFoliage, lowFoliage });
      }
    }

    // Build instanced snow-dusted granite boulders & rocky outcrops
    this.buildRockyOutcrops(terrain, rand);
  }

  private createTrunkGeometry(): THREE.BufferGeometry {
    const geo = new THREE.CylinderGeometry(0.11, 0.34, 4.6, 7);
    geo.translate(0, 2.3, 0);
    return geo;
  }

  private createDetailedSpruceFoliageGeometry(): THREE.BufferGeometry {
    // 6 overlapping irregular drooping alpine spruce bough tiers with steeper natural conifer profile
    const tiers = [
      { y: 2.0, r: 2.55, h: 2.95, segs: 10 },
      { y: 3.45, r: 2.22, h: 2.75, segs: 10 },
      { y: 4.85, r: 1.88, h: 2.60, segs: 9 },
      { y: 6.20, r: 1.50, h: 2.45, segs: 9 },
      { y: 7.45, r: 1.12, h: 2.30, segs: 8 },
      { y: 8.65, r: 0.74, h: 2.20, segs: 8 },
    ];
    const parts: THREE.BufferGeometry[] = [];
    for (let t = 0; t < tiers.length; t++) {
      const cfg = tiers[t];
      const cone = new THREE.ConeGeometry(cfg.r, cfg.h, cfg.segs, 3, false);
      const pos = cone.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const angle = Math.atan2(vz, vx);
        const rad = Math.hypot(vx, vz);
        if (rad > 0.05) {
          // Organic notched spruce boughs with drooping snowy pine tips
          const fluting = 1.0 + 0.24 * Math.sin(angle * cfg.segs * 0.5 + t * 1.9) + 0.10 * Math.cos(angle * 3.0 - t);
          const droop = vy < 0 ? -0.34 * (rad / cfg.r) : 0;
          pos.setXYZ(i, vx * fluting, vy + droop, vz * fluting);
        }
      }
      cone.translate(0, cfg.y + cfg.h * 0.5, 0);
      cone.computeVertexNormals();
      parts.push(cone);
    }
    const merged = mergeGeometries(parts, false);
    for (const p of parts) p.dispose();
    return merged;
  }

  private createLowLodSpruceGeometry(): THREE.BufferGeometry {
    const p1 = new THREE.ConeGeometry(2.5, 5.2, 6);
    p1.translate(0, 4.4, 0);
    const p2 = new THREE.ConeGeometry(1.5, 4.8, 6);
    p2.translate(0, 7.6, 0);
    const merged = mergeGeometries([p1, p2], false);
    p1.dispose();
    p2.dispose();
    return merged;
  }

  private injectWindShader(mat: THREE.MeshStandardMaterial, isFoliage: boolean): void {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.uniforms.uTime;
      shader.uniforms.uWindDir = this.uniforms.uWindDir;
      shader.uniforms.uWindSpeed = this.uniforms.uWindSpeed;
      shader.uniforms.uSnowLoad = this.uniforms.uSnowLoad;
      shader.uniforms.uTemperature = this.uniforms.uTemperature;
      shader.uniforms.uGustPos = this.uniforms.uGustPos;
      shader.uniforms.uGustDir = this.uniforms.uGustDir;
      shader.uniforms.uGustStrength = this.uniforms.uGustStrength;
      shader.uniforms.uGustRadius = this.uniforms.uGustRadius;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          /* glsl */ `
          #include <common>
          uniform float uTime;
          uniform vec2 uWindDir;
          uniform float uWindSpeed;
          uniform vec3 uGustPos;
          uniform vec2 uGustDir;
          uniform float uGustStrength;
          uniform float uGustRadius;
          varying vec3 vWorldNormalTree;
          varying vec3 vWorldPosTree;
          varying float vLocalHeight;
          `
        )
        .replace(
          '#include <begin_vertex>',
          /* glsl */ `
          #include <begin_vertex>
          vLocalHeight = position.y;
          vec4 instWorld = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            instWorld = instanceMatrix * instWorld;
          #endif
          vec3 treeWorldPos = (modelMatrix * instWorld).xyz;
          float hFactor = clamp(position.y / 9.5, 0.0, 1.25);
          float bend = hFactor * hFactor;

          // Global alpine wind sway + fluttering needle turbulence
          float phase = treeWorldPos.x * 0.14 + treeWorldPos.z * 0.11;
          float windForce = (uWindSpeed / 26.0);
          float sway = (0.55 + 0.45 * sin(uTime * (1.5 + windForce * 3.2) + phase)) * windForce * 1.15;
          float flutter = sin(uTime * (5.2 + windForce * 5.0) + phase * 3.7 + position.x * 2.1) * windForce * 0.12 * hFactor;

          // Localized user-triggered wind gust impulse!
          vec2 toTree = treeWorldPos.xz - uGustPos.xz;
          float gDist = length(toTree);
          float gustMask = smoothstep(uGustRadius, 0.0, gDist) * uGustStrength;
          vec2 gustPush = uGustDir * gustMask * 1.45 * bend;

          vec2 totalDisp = uWindDir * (sway * bend + flutter) + gustPush;
          // Transform world XZ displacement into local instance space approximately
          transformed.x += totalDisp.x;
          transformed.z += totalDisp.y;
          transformed.y -= length(totalDisp) * 0.16 * hFactor;

          vWorldPosTree = treeWorldPos;
          vec3 nLocal = objectNormal;
          #ifdef USE_INSTANCING
            nLocal = mat3(instanceMatrix) * nLocal;
          #endif
          vWorldNormalTree = normalize(mat3(modelMatrix) * nLocal);
          `
        );

      if (isFoliage) {
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            /* glsl */ `
            #include <common>
            uniform float uSnowLoad;
            uniform float uTemperature;
            varying vec3 vWorldNormalTree;
            varying vec3 vWorldPosTree;
            varying float vLocalHeight;

            float hashTree(vec2 p) {
              p = fract(p * vec2(127.1, 311.7));
              p += dot(p, p + 34.53);
              return fract(p.x * p.y);
            }
            float noiseTree(vec2 p) {
              vec2 i = floor(p);
              vec2 f = fract(p);
              f = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(hashTree(i), hashTree(i + vec2(1.0, 0.0)), f.x),
                mix(hashTree(i + vec2(0.0, 1.0)), hashTree(i + vec2(1.0, 1.0)), f.x),
                f.y
              );
            }
            `
          )
          .replace(
            '#include <color_fragment>',
            /* glsl */ `
            #include <color_fragment>
            // Rich layered dark alpine pine needles with feathery snow perched only on upper bough ledges!
            float pineFine = noiseTree(vWorldPosTree.xz * 3.8 + vWorldPosTree.y * 2.7);
            float pineClump = noiseTree(vWorldPosTree.xz * 1.35 - vWorldPosTree.y * 0.9);
            float boughShadow = clamp(0.45 + 0.55 * smoothstep(1.2, 8.8, vLocalHeight), 0.35, 1.0);
            vec3 richPine = diffuseColor.rgb * (0.68 + pineFine * 0.45) * boughShadow;

            // Snow clings naturally to flatter upper bough shoulders & needle tufts, keeping lush dark green visible underneath!
            float upFacing = smoothstep(0.42, 0.80, vWorldNormalTree.y);
            float boughBand = smoothstep(0.32, 0.78, fract(vLocalHeight * 0.72 + pineClump * 0.35));
            float snowPatch = (upFacing * 0.72 + boughBand * 0.28 + (pineClump - 0.48) * 0.42 + (pineFine - 0.5) * 0.22);
            float snowMask = smoothstep(0.48, 0.76, snowPatch * clamp(uSnowLoad * 1.18, 0.0, 1.25));
            vec3 snowCol = vec3(0.92, 0.96, 1.0);
            diffuseColor.rgb = mix(richPine, snowCol, snowMask * 0.88);
            `
          );
      }
    };
  }

  private createWindBarkMaterial(): THREE.MeshStandardMaterial {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x3b2a1e,
      roughness: 0.95,
      metalness: 0.0,
    });
    this.injectWindShader(mat, false);
    return mat;
  }

  private createWindFoliageMaterial(): THREE.MeshStandardMaterial {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff, // multiplied by per-instance alpine spruce color
      roughness: 0.84,
      metalness: 0.02,
    });
    this.injectWindShader(mat, true);
    return mat;
  }

  private createSnowRockMaterial(): THREE.MeshStandardMaterial {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x4b5159,
      roughness: 0.92,
      metalness: 0.04,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSnowLoad = this.uniforms.uSnowLoad;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>\nvarying vec3 vRockWorldN;`
        )
        .replace(
          '#include <begin_vertex>',
          /* glsl */ `
          #include <begin_vertex>
          vec3 rn = objectNormal;
          #ifdef USE_INSTANCING
            rn = mat3(instanceMatrix) * rn;
          #endif
          vRockWorldN = normalize(mat3(modelMatrix) * rn);
          `
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>\nuniform float uSnowLoad;\nvarying vec3 vRockWorldN;`
        )
        .replace(
          '#include <color_fragment>',
          /* glsl */ `
          #include <color_fragment>
          float rockSnow = smoothstep(0.45, 0.82, vRockWorldN.y) * clamp(uSnowLoad * 1.35, 0.0, 1.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.96, 1.0), rockSnow * 0.92);
          `
        );
    };
    return mat;
  }

  private buildRockyOutcrops(terrain: TerrainSystem, rand: () => number): void {
    const baseRockGeo = new THREE.DodecahedronGeometry(1.0, 1);
    const pos = baseRockGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const jagged = 0.78 + 0.36 * Math.abs(Math.sin(x * 3.1 + y * 2.7) * Math.cos(z * 2.9 - x));
      pos.setXYZ(i, x * jagged, y * jagged * 0.72, z * jagged);
    }
    baseRockGeo.computeVertexNormals();

    const rocks: { x: number; y: number; z: number; sx: number; sy: number; sz: number; yaw: number }[] = [];
    for (let i = 0; i < 240; i++) {
      const x = (rand() - 0.5) * (WORLD_SIZE - 40);
      const z = (rand() - 0.5) * (WORLD_SIZE - 40);
      const s = terrain.sample(x, z);
      if (s.isLake || s.pathFactor > 0.15) continue;
      if (Math.hypot(x - 2, z - 8) < 8) continue;
      let nearCabin = false;
      for (const c of CABIN_PLACEMENTS) {
        if (Math.hypot(x - c.x, z - c.z) < 10) nearCabin = true;
      }
      if (nearCabin) continue;

      // Favor rocky slopes and lake shoreline boulders
      const isShore = Math.abs(s.height - LAKE_LEVEL) < 2.2;
      if (!isShore && s.slope < 0.08 && rand() > 0.35) continue;

      const scale = isShore ? 0.65 + rand() * 1.45 : 0.8 + rand() * 2.6;
      rocks.push({
        x,
        y: s.height - scale * 0.22,
        z,
        sx: scale * (0.85 + rand() * 0.5),
        sy: scale * (0.65 + rand() * 0.45),
        sz: scale * (0.85 + rand() * 0.5),
        yaw: rand() * Math.PI * 2,
      });

      if (Math.abs(x) < 115 && Math.abs(z) < 115 && scale > 0.9) {
        this.colliders.push({ x, z, radius: scale * 0.78 });
      }
    }

    const inst = new THREE.InstancedMesh(baseRockGeo, this.rockMat, rocks.length);
    inst.castShadow = true;
    inst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < rocks.length; i++) {
      const r = rocks[i];
      dummy.position.set(r.x, r.y, r.z);
      dummy.rotation.set(0.1 * (i % 3), r.yaw, 0.08 * (i % 2));
      dummy.scale.set(r.sx, r.sy, r.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    this.group.add(inst);
  }

  public update(
    time: number,
    windDirX: number,
    windDirZ: number,
    windSpeed: number,
    snowLoad: number,
    temperature: number,
    activeGust: WindGustEvent | null,
    camera: THREE.Camera
  ): void {
    this.uniforms.uTime.value = time;
    this.uniforms.uWindDir.value.set(windDirX, windDirZ);
    this.uniforms.uWindSpeed.value = windSpeed;
    this.uniforms.uSnowLoad.value = clamp(snowLoad, 0, 1.15);
    this.uniforms.uTemperature.value = temperature;

    if (activeGust) {
      const fade = Math.sin(clamp(activeGust.age / activeGust.maxAge, 0, 1) * Math.PI);
      this.uniforms.uGustPos.value.set(activeGust.x, activeGust.y, activeGust.z);
      this.uniforms.uGustDir.value.set(activeGust.dirX, activeGust.dirZ);
      this.uniforms.uGustStrength.value = activeGust.strength * fade;
      this.uniforms.uGustRadius.value = activeGust.radius;
    } else {
      this.uniforms.uGustStrength.value *= 0.9;
    }

    // Spatial frustum culling + LOD switch across evergreen forest clusters
    const frustum = new THREE.Frustum();
    const pv = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(pv);
    const camPos = camera.position;

    for (const c of this.clusters) {
      const visible = frustum.intersectsBox(c.bounds);
      if (!visible) {
        c.highTrunks.visible = false;
        c.highFoliage.visible = false;
        c.lowFoliage.visible = false;
        continue;
      }
      const dist = c.center.distanceTo(camPos);
      const detailed = dist < 135;
      c.highTrunks.visible = detailed;
      c.highFoliage.visible = detailed;
      c.lowFoliage.visible = !detailed;
    }
  }
}
