import * as THREE from 'three';
import { LunarTerrain } from '../world/LunarTerrain';
import { LunarRover } from '../rover/LunarRover';
import { ProceduralTextureLibrary } from '../textures/ProceduralTextures';

interface WheelTrackState {
  hasPrev: boolean;
  prevPos: THREE.Vector3;
  prevLeft: THREE.Vector3;
  prevRight: THREE.Vector3;
  prevNormal: THREE.Vector3;
  uvDist: number;
}

/**
 * Renders persistent, high-resolution, normal-mapped chevron lunar tire tracks
 * conforming accurately to terrain elevation & slope across all 6 independent wheels.
 * Supports thousands of meters of unbroken tracks with slip-modulated rut darkening.
 */
export class TireTrackSystem {
  public readonly mesh: THREE.Mesh;
  private readonly maxQuads = 3600; // ~2.2 km total across 6 wheels before ring-buffer recycling
  private quadCursor = 0;

  private readonly positions: Float32Array;
  private readonly normals: Float32Array;
  private readonly uvs: Float32Array;
  private readonly colors: Float32Array;
  private readonly geometry: THREE.BufferGeometry;

  private readonly wheelStates: WheelTrackState[] = [];
  private readonly halfWidth = 0.25;
  private readonly tmpMove = new THREE.Vector3();
  private readonly tmpSide = new THREE.Vector3();
  private readonly tmpL = new THREE.Vector3();
  private readonly tmpR = new THREE.Vector3();

  constructor(textures: ProceduralTextureLibrary) {
    const vertCount = this.maxQuads * 4;
    const indexCount = this.maxQuads * 6;

    this.positions = new Float32Array(vertCount * 3);
    this.normals = new Float32Array(vertCount * 3);
    this.uvs = new Float32Array(vertCount * 2);
    this.colors = new Float32Array(vertCount * 3);

    const indices = new Uint32Array(indexCount);
    for (let q = 0; q < this.maxQuads; q++) {
      const v = q * 4;
      const i = q * 6;
      indices[i] = v;
      indices[i + 1] = v + 1;
      indices[i + 2] = v + 2;
      indices[i + 3] = v + 2;
      indices[i + 4] = v + 1;
      indices[i + 5] = v + 3;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('normal', new THREE.BufferAttribute(this.normals, 3));
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(this.uvs, 2));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
    this.geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    this.geometry.setDrawRange(0, 0);

    const material = new THREE.MeshStandardMaterial({
      map: textures.tireTrack.map,
      normalMap: textures.tireTrack.normalMap,
      normalScale: new THREE.Vector2(2.4, 2.4),
      alphaMap: textures.tireTrack.alphaMap,
      transparent: true,
      opacity: 0.88,
      roughness: 0.96,
      metalness: 0.0,
      vertexColors: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });

    this.mesh = new THREE.Mesh(this.geometry, material);
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.name = 'PersistentTireTracks';

    for (let w = 0; w < 6; w++) {
      this.wheelStates.push({
        hasPrev: false,
        prevPos: new THREE.Vector3(),
        prevLeft: new THREE.Vector3(),
        prevRight: new THREE.Vector3(),
        prevNormal: new THREE.Vector3(0, 1, 0),
        uvDist: 0,
      });
    }
  }

  public clear(): void {
    this.quadCursor = 0;
    this.geometry.setDrawRange(0, 0);
    for (const s of this.wheelStates) {
      s.hasPrev = false;
      s.uvDist = 0;
    }
  }

  public update(rover: LunarRover, terrain: LunarTerrain): void {
    let dirty = false;

    for (let i = 0; i < rover.wheels.length; i++) {
      const w = rover.wheels[i];
      const st = this.wheelStates[i];

      if (!w.grounded) {
        st.hasPrev = false;
        continue;
      }

      const surf = terrain.getSurfaceInfo(w.worldContact.x, w.worldContact.z);
      // Faint tracks on sintered concrete docking pad, rich tracks on regolith & crater dust
      const isPad = surf.surfaceType === 'outpost_pad';

      const curPos = w.worldContact.clone().addScaledVector(surf.normal, 0.032);

      if (!st.hasPrev) {
        st.hasPrev = true;
        st.prevPos.copy(curPos);
        st.prevNormal.copy(surf.normal);
        // Estimate initial side vector from chassis right
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(rover.root.quaternion);
        right.addScaledVector(surf.normal, -right.dot(surf.normal)).normalize();
        st.prevLeft.copy(curPos).addScaledVector(right, -this.halfWidth);
        st.prevRight.copy(curPos).addScaledVector(right, this.halfWidth);
        continue;
      }

      this.tmpMove.subVectors(curPos, st.prevPos);
      const dist = this.tmpMove.length();
      if (dist < 0.42) continue;

      // Guard against teleports / resets
      if (dist > 6.0) {
        st.hasPrev = false;
        continue;
      }

      this.tmpMove.divideScalar(dist);
      this.tmpSide.crossVectors(this.tmpMove, surf.normal).normalize();

      // Wider track gouge slightly when wheel slips heavily in loose dust
      const width = this.halfWidth * (1.0 + w.slip * 0.22);
      this.tmpL.copy(curPos).addScaledVector(this.tmpSide, -width);
      this.tmpR.copy(curPos).addScaledVector(this.tmpSide, width);

      // Snap left & right edges directly to lunar terrain elevation to eliminate floating on ridges
      this.tmpL.y = terrain.getHeight(this.tmpL.x, this.tmpL.z) + 0.032;
      this.tmpR.y = terrain.getHeight(this.tmpR.x, this.tmpR.z) + 0.032;

      const v0 = st.uvDist;
      const v1 = v0 + dist * 0.65;

      // Darker compressed soil on high slip or deep dust; subtle scuff on sintered outpost pad
      const shade = isPad ? 0.96 : Math.max(0.45, 0.88 - w.slip * 0.34 - (surf.dustiness > 1 ? 0.1 : 0));

      const qIdx = this.quadCursor % this.maxQuads;
      const baseV = qIdx * 4;

      this.writeVert(baseV, st.prevLeft, st.prevNormal, 0, v0, shade);
      this.writeVert(baseV + 1, st.prevRight, st.prevNormal, 1, v0, shade);
      this.writeVert(baseV + 2, this.tmpL, surf.normal, 0, v1, shade);
      this.writeVert(baseV + 3, this.tmpR, surf.normal, 1, v1, shade);

      this.quadCursor++;
      st.prevPos.copy(curPos);
      st.prevLeft.copy(this.tmpL);
      st.prevRight.copy(this.tmpR);
      st.prevNormal.copy(surf.normal);
      st.uvDist = v1;
      dirty = true;
    }

    if (dirty) {
      const drawnQuads = Math.min(this.quadCursor, this.maxQuads);
      this.geometry.setDrawRange(0, drawnQuads * 6);
      (this.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (this.geometry.attributes.normal as THREE.BufferAttribute).needsUpdate = true;
      (this.geometry.attributes.uv as THREE.BufferAttribute).needsUpdate = true;
      (this.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;
    }
  }

  private writeVert(
    idx: number,
    p: THREE.Vector3,
    n: THREE.Vector3,
    u: number,
    v: number,
    shade: number
  ): void {
    const p3 = idx * 3;
    const u2 = idx * 2;
    this.positions[p3] = p.x;
    this.positions[p3 + 1] = p.y;
    this.positions[p3 + 2] = p.z;

    this.normals[p3] = n.x;
    this.normals[p3 + 1] = n.y;
    this.normals[p3 + 2] = n.z;

    this.uvs[u2] = u;
    this.uvs[u2 + 1] = v;

    this.colors[p3] = shade;
    this.colors[p3 + 1] = shade;
    this.colors[p3 + 2] = shade;
  }
}
