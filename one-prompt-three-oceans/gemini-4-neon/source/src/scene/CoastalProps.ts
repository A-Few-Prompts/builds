import * as THREE from 'three';
import { sampleTerrainHeight } from '../sim/TerrainField';
import { ProceduralTextureSet } from './ProceduralTextures';

export interface CoastalPropsRig {
  group: THREE.Group;
  update: (time: number, waterDepth: number, stormIntensity: number, underwaterFactor: number) => void;
}

export function createCoastalProps(textures: ProceduralTextureSet): CoastalPropsRig {
  const group = new THREE.Group();

  // 1. Coastal Striped Lighthouse perched on the headland (-34, -64)
  const lhX = -34;
  const lhZ = -64;
  const lighthouseGroup = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5d6266, roughness: 0.9 });
  const towerMat = new THREE.MeshStandardMaterial({
    map: textures.lighthouseStripes,
    roughness: 0.62,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x8f221d, roughness: 0.45, metalness: 0.2 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xfff3cb,
    emissive: 0xffd27a,
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });

  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.1, 2.8, 12), stoneMat);
  basePlinth.position.y = 0.8;
  lighthouseGroup.add(basePlinth);

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.75, 14.5, 20), towerMat);
  tower.position.y = 9.0;
  lighthouseGroup.add(tower);

  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.05, 0.65, 20), stoneMat);
  gallery.position.y = 16.4;
  lighthouseGroup.add(gallery);

  const lanternRoom = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 2.1, 16), glassMat);
  lanternRoom.position.y = 17.7;
  lighthouseGroup.add(lanternRoom);

  const capRoof = new THREE.Mesh(new THREE.ConeGeometry(1.85, 2.2, 16), roofMat);
  capRoof.position.y = 19.7;
  lighthouseGroup.add(capRoof);

  // Rotating volumetric lighthouse beacon beam
  const beamPivot = new THREE.Group();
  beamPivot.position.y = 17.7;
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe4a1,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const beamGeo = new THREE.ConeGeometry(6.5, 58, 16, 1, true);
  beamGeo.translate(0, -29, 0);
  beamGeo.rotateX(Math.PI / 2);

  const beam1 = new THREE.Mesh(beamGeo, beamMat);
  const beam2 = new THREE.Mesh(beamGeo, beamMat);
  beam2.rotation.y = Math.PI;
  beamPivot.add(beam1, beam2);
  lighthouseGroup.add(beamPivot);

  // Keeper's cottage beside lighthouse
  const cottage = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 3.2, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.8 }),
  );
  cottage.position.set(-5.2, 1.6, 2.8);
  cottage.rotation.y = 0.35;
  lighthouseGroup.add(cottage);

  const cottageRoof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.1, 4), roofMat);
  cottageRoof.position.set(-5.2, 4.1, 2.8);
  cottageRoof.rotation.y = 0.35 + Math.PI / 4;
  lighthouseGroup.add(cottageRoof);

  group.add(lighthouseGroup);

  // 2. Island Coastal Pines / Tropical Palms on the main island crest
  const treeCoords: Array<[number, number, number]> = [
    [-46, -50, 1.2],
    [-54, -46, 1.4],
    [-58, -56, 1.1],
    [-49, -60, 1.35],
    [-43, -55, 1.0],
    [-61, -48, 1.15],
    [-52, -41, 0.95],
  ];
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.92 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x24592a, roughness: 0.85 });
  const trees: Array<{ grp: THREE.Group; x: number; z: number }> = [];

  for (const [tx, tz, sc] of treeCoords) {
    const tGrp = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * sc, 0.36 * sc, 3.6 * sc, 7), trunkMat);
    trunk.position.y = 1.6 * sc;
    tGrp.add(trunk);
    for (let tier = 0; tier < 3; tier++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry((2.1 - tier * 0.45) * sc, (2.6 - tier * 0.3) * sc, 8),
        foliageMat,
      );
      cone.position.y = (3.4 + tier * 1.45) * sc;
      tGrp.add(cone);
    }
    group.add(tGrp);
    trees.push({ grp: tGrp, x: tx, z: tz });
  }

  // 3. Underwater Swaying Kelp Forest around the reef mound & sea stacks (tapered organic fronds)
  const kelpCount = 64;
  const kelpGeo = new THREE.PlaneGeometry(0.54, 4.4, 2, 10);
  kelpGeo.translate(0, 2.2, 0);
  const kPos = kelpGeo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < kPos.count; i++) {
    const y = kPos.getY(i);
    const t = THREE.MathUtils.clamp(y / 4.4, 0, 1);
    // Taper to pointed leaf tip and undulating seaweed blade
    const widthProfile = Math.sin(Math.pow(t, 0.75) * Math.PI) * (0.85 + 0.25 * Math.sin(t * 14.0));
    kPos.setX(i, kPos.getX(i) * Math.max(0.06, widthProfile) + Math.sin(t * 7.0) * 0.14);
  }
  kelpGeo.computeVertexNormals();
  const kelpMat = new THREE.MeshStandardMaterial({
    color: 0x226a43,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const kelpMesh = new THREE.InstancedMesh(kelpGeo, kelpMat, kelpCount);
  const kelpSeeds: Array<{ x: number; z: number; scaleY: number; rotY: number; phase: number }> = [];

  const reefCenters: Array<[number, number, number]> = [
    [24, 22, 11],
    [-17, -18, 10],
    [35, -26, 9],
    [-22, 37, 9],
  ];

  for (let i = 0; i < kelpCount; i++) {
    const center = reefCenters[i % reefCenters.length];
    const angle = (i * 2.39996) % (Math.PI * 2);
    const rad = 2.5 + ((i * 7) % 10) * (center[2] / 10);
    kelpSeeds.push({
      x: center[0] + Math.cos(angle) * rad,
      z: center[1] + Math.sin(angle) * rad,
      scaleY: 0.65 + (i % 5) * 0.22,
      rotY: angle,
      phase: i * 0.7,
    });
  }
  group.add(kelpMesh);

  // 4. Ambient Underwater Fish School circling the lagoon reef
  const fishCount = 28;
  const fishGeo = new THREE.ConeGeometry(0.11, 0.56, 5);
  fishGeo.rotateX(Math.PI / 2);
  const fishMat = new THREE.MeshStandardMaterial({
    color: 0x7fd8e8,
    roughness: 0.3,
    metalness: 0.55,
  });
  const fishMesh = new THREE.InstancedMesh(fishGeo, fishMat, fishCount);
  group.add(fishMesh);

  const dummy = new THREE.Object3D();

  const update = (time: number, waterDepth: number, stormIntensity: number, underwaterFactor: number): void => {
    // Keep lighthouse & island trees planted on terrain even when Water Depth slider moves
    const lhY = sampleTerrainHeight(lhX, lhZ, waterDepth);
    lighthouseGroup.position.set(lhX, lhY - 0.5, lhZ);
    beamPivot.rotation.y = time * 0.65;
    beamMat.opacity = 0.08 + stormIntensity * 0.22;
    beamPivot.visible = underwaterFactor < 0.5;

    for (const t of trees) {
      const ty = sampleTerrainHeight(t.x, t.z, waterDepth);
      t.grp.position.set(t.x, ty - 0.2, t.z);
      t.grp.visible = ty > 0.6;
      t.grp.rotation.z = Math.sin(time * 1.4 + t.x) * (0.02 + stormIntensity * 0.06);
    }

    // Swaying underwater kelp fronds — keep tips safely below deep storm troughs
    for (let i = 0; i < kelpCount; i++) {
      const k = kelpSeeds[i];
      const bedY = sampleTerrainHeight(k.x, k.z, waterDepth);
      const depth = -bedY;
      if (depth < 3.4) {
        dummy.scale.set(0, 0, 0);
      } else {
        const maxLen = Math.min(k.scaleY, (depth - 2.6) / 4.4);
        dummy.position.set(k.x, bedY - 0.1, k.z);
        dummy.rotation.set(
          Math.sin(time * 1.3 + k.phase) * 0.18,
          k.rotY,
          Math.cos(time * 1.1 + k.phase) * 0.18,
        );
        dummy.scale.set(1, Math.max(0.12, maxLen), 1);
      }
      dummy.updateMatrix();
      kelpMesh.setMatrixAt(i, dummy.matrix);
    }
    kelpMesh.instanceMatrix.needsUpdate = true;

    // Circling silver reef fish underwater
    for (let i = 0; i < fishCount; i++) {
      const orbitA = time * (0.35 + (i % 4) * 0.04) + i * 0.24;
      const rad = 7.0 + (i % 5) * 1.4;
      const fx = 8.0 + Math.cos(orbitA) * rad;
      const fz = 6.0 + Math.sin(orbitA) * rad;
      const bedY = sampleTerrainHeight(fx, fz, waterDepth);
      const fy = Math.max(bedY + 1.1, Math.min(-1.8, -3.2 + Math.sin(time * 1.6 + i) * 0.9));
      dummy.position.set(fx, fy, fz);
      dummy.rotation.set(0, -orbitA, Math.sin(time * 8 + i) * 0.12);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      fishMesh.setMatrixAt(i, dummy.matrix);
    }
    fishMesh.instanceMatrix.needsUpdate = true;
  };

  return { group, update };
}
