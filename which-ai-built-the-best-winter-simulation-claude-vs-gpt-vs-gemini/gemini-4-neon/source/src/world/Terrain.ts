import * as THREE from 'three';
import { clamp, distToSegment2D, fbm2D, lerp, ridged2D, smoothstep } from '../utils/noise';
import { ShelterZone } from '../types';

export const WORLD_SIZE = 420; // -210..+210 m playable + mountain foothills
export const SNOW_DOMAIN = 240; // -120..+120 m high-res dynamic snow map coverage
export const LAKE_CENTER = new THREE.Vector2(-26, 22);
export const LAKE_RX = 31;
export const LAKE_RZ = 23;
export const LAKE_LEVEL = 0.35;

export interface PathPolyline {
  points: [number, number][];
  width: number;
}

export const VILLAGE_PATHS: PathPolyline[] = [
  // Main village loop: central crossroads -> Hearthstone Lodge -> Pinecrest Cabin -> North shore -> Lake Pier
  {
    width: 3.4,
    points: [
      [2, 8],
      [10, 2],
      [15, -4],
      [8, -14],
      [-2, -18],
      [-10, -17],
      [-22, -16],
      [-34, -8],
      [-20, 0],
      [-7, 9],
      [2, 8],
    ],
  },
  // Eastern trail up toward Ridgeway Cabin and overlook
  {
    width: 3.1,
    points: [
      [10, 2],
      [22, 8],
      [32, 16],
      [35, 28],
      [20, 38],
      [2, 42],
      [-16, 48],
      [-36, 46],
      [-52, 34],
      [-58, 16],
      [-50, -2],
      [-34, -8],
    ],
  },
  // Spur to mountain pass south
  {
    width: 2.8,
    points: [
      [2, 8],
      [4, 24],
      [2, 42],
      [8, 62],
    ],
  },
];

export interface CabinPlacement {
  id: string;
  name: string;
  x: number;
  z: number;
  yaw: number;
  width: number;
  depth: number;
  scale: number;
}

export const CABIN_PLACEMENTS: CabinPlacement[] = [
  { id: 'hearthstone', name: 'Hearthstone Lodge', x: 22, z: -13, yaw: -0.62, width: 8.6, depth: 6.4, scale: 1.0 },
  { id: 'pinecrest', name: 'Pinecrest Cabin', x: -12, z: -26, yaw: 0.24, width: 6.8, depth: 5.4, scale: 0.92 },
  { id: 'ridgeway', name: 'Ridgeway Outpost', x: 40, z: 22, yaw: -2.18, width: 6.6, depth: 5.2, scale: 0.9 },
];

export interface TerrainSample {
  height: number;
  normal: THREE.Vector3;
  slope: number; // 0 = flat, 1 = vertical
  pathFactor: number; // 0..1
  lakeDepth: number; // > 0 when underwater beneath ice
  isLake: boolean;
  rockFactor: number; // 0..1 exposed rocky cliff factor
}

interface TerrainChunk {
  cx: number;
  cz: number;
  center: THREE.Vector3;
  bounds: THREE.Box3;
  lods: THREE.Mesh[];
  activeLod: number;
}

export class TerrainSystem {
  public readonly group = new THREE.Group();
  public readonly chunks: TerrainChunk[] = [];
  public readonly terrainDataTexture: THREE.DataTexture; // RGBA float/ubyte baked static terrain fields for GPU snow sim
  public readonly shelterTexture: THREE.DataTexture; // R8 shelter map (trees + cabins)
  public readonly distantMountains: THREE.Mesh;

  private readonly dataRes = 512;
  private readonly shelterRes = 512;
  private readonly shelterData: Uint8Array;
  private readonly terrainMaterial: THREE.Material;

  constructor(terrainMaterial: THREE.Material) {
    this.terrainMaterial = terrainMaterial;
    this.group.name = 'TerrainSystem';

    this.terrainDataTexture = this.bakeTerrainDataTexture();
    this.shelterData = new Uint8Array(this.shelterRes * this.shelterRes * 4);
    this.shelterTexture = new THREE.DataTexture(
      this.shelterData,
      this.shelterRes,
      this.shelterRes,
      THREE.RGBAFormat,
      THREE.UnsignedByteType
    );
    this.shelterTexture.wrapS = THREE.ClampToEdgeWrapping;
    this.shelterTexture.wrapT = THREE.ClampToEdgeWrapping;
    this.shelterTexture.minFilter = THREE.LinearFilter;
    this.shelterTexture.magFilter = THREE.LinearFilter;
    this.shelterTexture.needsUpdate = true;

    this.buildChunks();
    this.distantMountains = this.buildDistantMountainRing();
    this.group.add(this.distantMountains);
  }

  public getLakeMask(x: number, z: number): number {
    // Organic bay-shaped frozen alpine lake with gentle natural glacial basin
    const dx = (x - LAKE_CENTER.x) / LAKE_RX;
    const dz = (z - LAKE_CENTER.y) / LAKE_RZ;
    const angle = Math.atan2(dz, dx);
    const warp =
      0.13 * Math.sin(angle * 3.0 + 0.6) +
      0.07 * Math.cos(angle * 5.0 - 1.1) +
      0.09 * fbm2D(x * 0.03 + 4.1, z * 0.03 - 2.3, 3);
    const r = Math.hypot(dx, dz) + warp;
    return 1.0 - smoothstep(0.68, 1.12, r);
  }

  public getLakeBasinBlend(x: number, z: number): number {
    // Wide outer valley depression so snow meadows slope gently down to the lake ice with zero cliff drop
    const dx = (x - LAKE_CENTER.x) / (LAKE_RX * 1.38);
    const dz = (z - LAKE_CENTER.y) / (LAKE_RZ * 1.38);
    const angle = Math.atan2(dz, dx);
    const warp = 0.10 * Math.sin(angle * 3.0 + 0.6) + 0.06 * fbm2D(x * 0.025 + 4.1, z * 0.025 - 2.3, 2);
    const r = Math.hypot(dx, dz) + warp;
    return 1.0 - smoothstep(0.45, 1.18, r);
  }

  public getPathFactor(x: number, z: number): number {
    let minD = 999;
    let bestWidth = 3.2;
    for (const poly of VILLAGE_PATHS) {
      for (let i = 0; i < poly.points.length - 1; i++) {
        const [ax, az] = poly.points[i];
        const [bx, bz] = poly.points[i + 1];
        const d = distToSegment2D(x, z, ax, az, bx, bz);
        if (d < minD) {
          minD = d;
          bestWidth = poly.width;
        }
      }
    }
    const edgeNoise = fbm2D(x * 0.14, z * 0.14, 2) * 0.65;
    return 1.0 - smoothstep(bestWidth * 0.45, bestWidth * 0.95 + edgeNoise, minD);
  }

  public getBaseHeight(x: number, z: number): number {
    const dist = Math.hypot(x, z);

    // Gentle rolling valley floor
    const rolling =
      fbm2D(x * 0.0085 + 1.3, z * 0.0085 - 2.7, 5) * 6.5 +
      fbm2D(x * 0.028 - 4.1, z * 0.028 + 3.2, 3) * 1.45;

    // Dramatic encircling alpine peaks starting beyond valley basin
    const azimuth = Math.atan2(z, x);
    // Open scenic mountain pass toward South-Southwest (azimuth ~ +1.85 rad) for dramatic low sun shafts
    const passOpening = 1.0 - 0.58 * Math.exp(-Math.pow(Math.sin((azimuth - 1.85) * 0.5), 2) * 10.0);
    const mountainRing = smoothstep(52, 185, dist) * passOpening;
    const ridge1 = ridged2D(x * 0.0068 + 3.1, z * 0.0068 + 5.7, 5);
    const ridge2 = ridged2D(x * 0.015 - 1.9, z * 0.015 + 2.4, 3);
    const peaks = mountainRing * (22.0 + ridge1 * 62.0 + ridge2 * 16.0);

    // Subtle rocky knolls inside the valley
    const knoll = smoothstep(26, 65, dist) * Math.max(0, ridged2D(x * 0.019 + 8.2, z * 0.019 - 4.5, 3) - 0.52) * 10.5;

    let h = 1.2 + rolling + peaks + knoll;

    // Flatten cozy foundations beneath the 3 cabins
    for (const c of CABIN_PLACEMENTS) {
      const cd = Math.hypot(x - c.x, z - c.z);
      if (cd < 14) {
        const targetH = c.id === 'ridgeway' ? 4.4 : c.id === 'pinecrest' ? 1.55 : 2.15;
        const t = 1.0 - smoothstep(5.8, 13.5, cd);
        h = lerp(h, targetH, t);
      }
    }

    // Smooth path grading slightly into hillsides
    const path = this.getPathFactor(x, z);
    if (path > 0.001) {
      const smoothed = 1.2 + fbm2D(x * 0.0085 + 1.3, z * 0.0085 - 2.7, 3) * 5.2 + mountainRing * 20.0;
      h = lerp(h, smoothed - 0.14, path * 0.55);
    }

    // Gently grade valley floor toward the glacial lake basin before carving shallow shoreline & deep lakebed
    const basin = this.getLakeBasinBlend(x, z);
    if (basin > 0.001) {
      const gentleShoreTarget = LAKE_LEVEL + 0.55 + fbm2D(x * 0.04, z * 0.04, 2) * 0.25;
      h = lerp(h, gentleShoreTarget, basin * 0.85);
    }

    // Carve smooth glacial frozen lake depression (gentle sandy/rocky slope into frozen water)
    const lake = this.getLakeMask(x, z);
    if (lake > 0.001) {
      const bedDepth = LAKE_LEVEL - 0.12 - lake * lake * 2.85 + fbm2D(x * 0.06, z * 0.06, 2) * 0.18;
      h = lerp(h, bedDepth, smoothstep(0.0, 0.85, lake));
    }

    return h;
  }

  public getWalkableHeight(x: number, z: number): number {
    const baseH = this.getBaseHeight(x, z);
    return Math.max(baseH, LAKE_LEVEL);
  }

  public sample(x: number, z: number): TerrainSample {
    const eps = 0.45;
    const h = this.getBaseHeight(x, z);
    const hx = this.getBaseHeight(x + eps, z) - this.getBaseHeight(x - eps, z);
    const hz = this.getBaseHeight(x, z + eps) - this.getBaseHeight(x, z - eps);
    const normal = new THREE.Vector3(-hx, 2 * eps, -hz).normalize();
    const slope = 1.0 - normal.y;
    const pathFactor = this.getPathFactor(x, z);
    const isLake = h < LAKE_LEVEL - 0.02;
    const lakeDepth = Math.max(0, LAKE_LEVEL - h);
    const rockFactor = clamp(smoothstep(0.16, 0.42, slope) + smoothstep(26, 60, h) * 0.35, 0, 1);

    return {
      height: h,
      normal,
      slope,
      pathFactor,
      lakeDepth,
      isLake,
      rockFactor,
    };
  }

  private bakeTerrainDataTexture(): THREE.DataTexture {
    const res = this.dataRes;
    const data = new Uint8Array(res * res * 4);
    const half = SNOW_DOMAIN * 0.5;

    for (let iz = 0; iz < res; iz++) {
      const v = iz / (res - 1);
      const z = -half + v * SNOW_DOMAIN;
      for (let ix = 0; ix < res; ix++) {
        const u = ix / (res - 1);
        const x = -half + u * SNOW_DOMAIN;
        const s = this.sample(x, z);
        const idx = (iz * res + ix) * 4;
        // R: normalized walkable height (-10..+90 -> 0..255)
        // G: slope (0..1)
        // B: pathFactor (0..1)
        // A: lakeMask (1 if frozen lake surface, 0 otherwise)
        const hNorm = clamp((Math.max(s.height, LAKE_LEVEL) + 10) / 100, 0, 1);
        data[idx + 0] = Math.round(hNorm * 255);
        data[idx + 1] = Math.round(clamp(s.slope * 2.2, 0, 1) * 255);
        data[idx + 2] = Math.round(clamp(s.pathFactor, 0, 1) * 255);
        data[idx + 3] = s.isLake ? 255 : Math.round(clamp(this.getLakeMask(x, z) * 0.5, 0, 1) * 255);
      }
    }

    const tex = new THREE.DataTexture(data, res, res, THREE.RGBAFormat, THREE.UnsignedByteType);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }

  public bakeShelterMap(zones: ShelterZone[]): void {
    const res = this.shelterRes;
    const half = SNOW_DOMAIN * 0.5;
    this.shelterData.fill(0);

    for (const z of zones) {
      const maxR = Math.max(z.rx, z.rz) * 1.45;
      const minIx = Math.max(0, Math.floor(((z.x - maxR + half) / SNOW_DOMAIN) * (res - 1)));
      const maxIx = Math.min(res - 1, Math.ceil(((z.x + maxR + half) / SNOW_DOMAIN) * (res - 1)));
      const minIz = Math.max(0, Math.floor(((z.z - maxR + half) / SNOW_DOMAIN) * (res - 1)));
      const maxIz = Math.min(res - 1, Math.ceil(((z.z + maxR + half) / SNOW_DOMAIN) * (res - 1)));

      const cosY = Math.cos(-z.yaw);
      const sinY = Math.sin(-z.yaw);

      for (let iz = minIz; iz <= maxIz; iz++) {
        const wz = -half + (iz / (res - 1)) * SNOW_DOMAIN;
        for (let ix = minIx; ix <= maxIx; ix++) {
          const wx = -half + (ix / (res - 1)) * SNOW_DOMAIN;
          const dx = wx - z.x;
          const dz = wz - z.z;

          let sVal = 0;
          let obstacleVal = 0; // solid blocker for leeward drift accumulation
          if (z.type === 'circle') {
            const d = Math.hypot(dx / z.rx, dz / z.rz);
            sVal = (1.0 - smoothstep(0.35, 1.0, d)) * z.strength;
            obstacleVal = (1.0 - smoothstep(0.12, 0.35, d)) * 0.7;
          } else {
            const lx = dx * cosY - dz * sinY;
            const lz = dx * sinY + dz * cosY;
            const edgeX = 1.0 - smoothstep(z.rx * 0.88, z.rx * 1.15, Math.abs(lx));
            const edgeZ = 1.0 - smoothstep(z.rz * 0.88, z.rz * 1.15, Math.abs(lz));
            sVal = edgeX * edgeZ * z.strength;
            const solidX = 1.0 - smoothstep(z.rx * 0.72, z.rx * 0.92, Math.abs(lx));
            const solidZ = 1.0 - smoothstep(z.rz * 0.72, z.rz * 0.92, Math.abs(lz));
            obstacleVal = solidX * solidZ;
          }

          if (sVal > 0.001 || obstacleVal > 0.001) {
            const idx = (iz * res + ix) * 4;
            this.shelterData[idx + 0] = Math.max(this.shelterData[idx + 0], Math.round(clamp(sVal, 0, 1) * 255));
            this.shelterData[idx + 1] = Math.max(
              this.shelterData[idx + 1],
              Math.round(clamp(obstacleVal, 0, 1) * 255)
            );
            this.shelterData[idx + 3] = 255;
          }
        }
      }
    }

    this.shelterTexture.needsUpdate = true;
  }

  public sampleShelterCPU(x: number, z: number): number {
    const half = SNOW_DOMAIN * 0.5;
    const u = clamp((x + half) / SNOW_DOMAIN, 0, 1);
    const v = clamp((z + half) / SNOW_DOMAIN, 0, 1);
    const ix = Math.round(u * (this.shelterRes - 1));
    const iz = Math.round(v * (this.shelterRes - 1));
    return this.shelterData[(iz * this.shelterRes + ix) * 4] / 255;
  }

  private buildChunks(): void {
    const grid = 6;
    const chunkSize = WORLD_SIZE / grid; // 70m per chunk
    const half = WORLD_SIZE * 0.5;

    for (let cz = 0; cz < grid; cz++) {
      for (let cx = 0; cx < grid; cx++) {
        const minX = -half + cx * chunkSize;
        const minZ = -half + cz * chunkSize;
        const centerX = minX + chunkSize * 0.5;
        const centerZ = minZ + chunkSize * 0.5;
        const isCore = Math.abs(centerX) <= SNOW_DOMAIN * 0.55 && Math.abs(centerZ) <= SNOW_DOMAIN * 0.55;

        // Higher tessellation inside the playable snow basin for silky smooth sculpting & footprint relief
        const lodSegs = isCore ? [112, 48, 20] : [44, 24, 12];
        const lods: THREE.Mesh[] = [];
        const bounds = new THREE.Box3();

        for (let l = 0; l < lodSegs.length; l++) {
          const geo = this.createChunkGeometry(minX, minZ, chunkSize, lodSegs[l]);
          if (l === 0) {
            geo.computeBoundingBox();
            if (geo.boundingBox) bounds.copy(geo.boundingBox);
            bounds.max.y += 2.5;
          }
          const mesh = new THREE.Mesh(geo, this.terrainMaterial);
          mesh.receiveShadow = true;
          mesh.castShadow = true;
          mesh.visible = l === 1;
          mesh.frustumCulled = false; // managed explicitly per chunk with snow height margin
          this.group.add(mesh);
          lods.push(mesh);
        }

        const centerY = this.getBaseHeight(centerX, centerZ);
        this.chunks.push({
          cx,
          cz,
          center: new THREE.Vector3(centerX, centerY, centerZ),
          bounds,
          lods,
          activeLod: 1,
        });
      }
    }
  }

  private createChunkGeometry(minX: number, minZ: number, size: number, segs: number): THREE.BufferGeometry {
    const vertsPerRow = segs + 1;
    const vertCount = vertsPerRow * vertsPerRow;
    const positions = new Float32Array(vertCount * 3);
    const normals = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const attrs = new Float32Array(vertCount * 4); // x: pathFactor, y: rockFactor, z: lakeMask, w: shelterHint

    for (let iz = 0; iz <= segs; iz++) {
      const tz = iz / segs;
      const wz = minZ + tz * size;
      for (let ix = 0; ix <= segs; ix++) {
        const tx = ix / segs;
        const wx = minX + tx * size;
        const i = iz * vertsPerRow + ix;
        const s = this.sample(wx, wz);

        positions[i * 3 + 0] = wx;
        positions[i * 3 + 1] = s.height;
        positions[i * 3 + 2] = wz;

        normals[i * 3 + 0] = s.normal.x;
        normals[i * 3 + 1] = s.normal.y;
        normals[i * 3 + 2] = s.normal.z;

        uvs[i * 2 + 0] = (wx + SNOW_DOMAIN * 0.5) / SNOW_DOMAIN;
        uvs[i * 2 + 1] = (wz + SNOW_DOMAIN * 0.5) / SNOW_DOMAIN;

        attrs[i * 4 + 0] = s.pathFactor;
        attrs[i * 4 + 1] = s.rockFactor;
        attrs[i * 4 + 2] = this.getLakeMask(wx, wz);
        attrs[i * 4 + 3] = clamp((s.height - 20) / 55, 0, 1);
      }
    }

    // Add perimeter skirt vertices to prevent any hairline cracks between neighboring LOD chunks
    const skirtVerts = vertsPerRow * 4;
    const totalVerts = vertCount + skirtVerts;
    const fullPos = new Float32Array(totalVerts * 3);
    const fullNorm = new Float32Array(totalVerts * 3);
    const fullUv = new Float32Array(totalVerts * 2);
    const fullAttr = new Float32Array(totalVerts * 4);

    fullPos.set(positions);
    fullNorm.set(normals);
    fullUv.set(uvs);
    fullAttr.set(attrs);

    const indices: number[] = [];
    for (let iz = 0; iz < segs; iz++) {
      for (let ix = 0; ix < segs; ix++) {
        const a = iz * vertsPerRow + ix;
        const b = a + 1;
        const c = a + vertsPerRow;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const skirtDrop = 1.6;
    let cursor = vertCount;
    const addEdgeSkirt = (edgeIndices: number[], flip: boolean) => {
      const start = cursor;
      for (let k = 0; k < edgeIndices.length; k++) {
        const src = edgeIndices[k];
        fullPos[cursor * 3 + 0] = positions[src * 3 + 0];
        fullPos[cursor * 3 + 1] = positions[src * 3 + 1] - skirtDrop;
        fullPos[cursor * 3 + 2] = positions[src * 3 + 2];
        fullNorm[cursor * 3 + 0] = normals[src * 3 + 0];
        fullNorm[cursor * 3 + 1] = normals[src * 3 + 1];
        fullNorm[cursor * 3 + 2] = normals[src * 3 + 2];
        fullUv[cursor * 2 + 0] = uvs[src * 2 + 0];
        fullUv[cursor * 2 + 1] = uvs[src * 2 + 1];
        fullAttr[cursor * 4 + 0] = attrs[src * 4 + 0];
        fullAttr[cursor * 4 + 1] = attrs[src * 4 + 1];
        fullAttr[cursor * 4 + 2] = attrs[src * 4 + 2];
        fullAttr[cursor * 4 + 3] = attrs[src * 4 + 3];
        cursor++;
      }
      for (let k = 0; k < edgeIndices.length - 1; k++) {
        const t0 = edgeIndices[k];
        const t1 = edgeIndices[k + 1];
        const b0 = start + k;
        const b1 = start + k + 1;
        if (flip) {
          indices.push(t0, b0, t1, t1, b0, b1);
        } else {
          indices.push(t0, t1, b0, t1, b1, b0);
        }
      }
    };

    const topEdge: number[] = [];
    const bottomEdge: number[] = [];
    const leftEdge: number[] = [];
    const rightEdge: number[] = [];
    for (let k = 0; k <= segs; k++) {
      topEdge.push(k);
      bottomEdge.push(segs * vertsPerRow + k);
      leftEdge.push(k * vertsPerRow);
      rightEdge.push(k * vertsPerRow + segs);
    }
    addEdgeSkirt(topEdge, false);
    addEdgeSkirt(bottomEdge, true);
    addEdgeSkirt(leftEdge, true);
    addEdgeSkirt(rightEdge, false);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(fullPos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(fullNorm, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(fullUv, 2));
    geo.setAttribute('aTerrainInfo', new THREE.BufferAttribute(fullAttr, 4));
    geo.setIndex(indices);
    return geo;
  }

  private buildDistantMountainRing(): THREE.Mesh {
    const radialSegs = 128;
    const ringSegs = 14;
    const innerR = 196;
    const outerR = 1150;

    const vertCount = (radialSegs + 1) * (ringSegs + 1);
    const positions = new Float32Array(vertCount * 3);
    const normals = new Float32Array(vertCount * 3);
    const colors = new Float32Array(vertCount * 3);
    const indices: number[] = [];

    for (let r = 0; r <= ringSegs; r++) {
      const tr = r / ringSegs;
      const radius = lerp(innerR, outerR, Math.pow(tr, 1.35));
      for (let a = 0; a <= radialSegs; a++) {
        const theta = (a / radialSegs) * Math.PI * 2;
        const wx = Math.cos(theta) * radius;
        const wz = Math.sin(theta) * radius;

        const passOpening = 1.0 - 0.52 * Math.exp(-Math.pow(Math.sin((theta - 1.85) * 0.5), 2) * 8.0);
        const ridgeA = ridged2D(wx * 0.0022 + 2.3, wz * 0.0022 - 1.7, 5);
        const ridgeB = ridged2D(wx * 0.0055 - 4.1, wz * 0.0055 + 3.9, 3);
        const env = Math.sin(tr * Math.PI * 0.92);
        const innerBlend = 1.0 - smoothstep(0.0, 0.12, tr);

        let y = (18 + ridgeA * 185 + ridgeB * 48) * env * passOpening;
        if (innerBlend > 0.001) {
          const edgeH = this.getBaseHeight(
            clamp(wx, -WORLD_SIZE * 0.49, WORLD_SIZE * 0.49),
            clamp(wz, -WORLD_SIZE * 0.49, WORLD_SIZE * 0.49)
          );
          y = lerp(y, edgeH - 4.0, innerBlend);
        }

        const idx = r * (radialSegs + 1) + a;
        positions[idx * 3 + 0] = wx;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = wz;

        // Snow line vs exposed dark alpine granite
        const snowCap = smoothstep(32, 115, y) * 0.72 + (1.0 - smoothstep(0.42, 0.85, ridgeB)) * 0.28;
        const rockR = 0.22;
        const rockG = 0.25;
        const rockB = 0.31;
        colors[idx * 3 + 0] = lerp(rockR, 0.92, clamp(snowCap, 0, 1));
        colors[idx * 3 + 1] = lerp(rockG, 0.95, clamp(snowCap, 0, 1));
        colors[idx * 3 + 2] = lerp(rockB, 0.99, clamp(snowCap, 0, 1));
      }
    }

    for (let r = 0; r < ringSegs; r++) {
      for (let a = 0; a < radialSegs; a++) {
        const i0 = r * (radialSegs + 1) + a;
        const i1 = i0 + 1;
        const i2 = i0 + (radialSegs + 1);
        const i3 = i2 + 1;
        indices.push(i0, i2, i1, i1, i2, i3);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.02,
      fog: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = false;
    mesh.castShadow = false;
    mesh.name = 'DistantAlpinePeaks';
    return mesh;
  }

  public updateLOD(camera: THREE.Camera): void {
    const frustum = new THREE.Frustum();
    const projView = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(projView);
    const camPos = camera.position;

    for (const chunk of this.chunks) {
      const inFrustum = frustum.intersectsBox(chunk.bounds);
      if (!inFrustum) {
        for (const m of chunk.lods) m.visible = false;
        continue;
      }
      const dist = chunk.center.distanceTo(camPos);
      const targetLod = dist < 92 ? 0 : dist < 175 ? 1 : 2;
      chunk.activeLod = targetLod;
      for (let i = 0; i < chunk.lods.length; i++) {
        chunk.lods[i].visible = i === targetLod;
      }
    }
  }
}
