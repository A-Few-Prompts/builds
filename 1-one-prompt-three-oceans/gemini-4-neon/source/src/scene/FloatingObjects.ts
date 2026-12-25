import * as THREE from 'three';
import { FloatingBody, BuoyancyWorld, BuoyancySamplePoint } from '../sim/BuoyancyPhysics';
import { ProceduralTextureSet } from './ProceduralTextures';

export interface FloatingObjectEntry {
  body: FloatingBody;
  mesh: THREE.Object3D;
  beaconLight?: THREE.PointLight;
  beaconMesh?: THREE.Mesh;
  beaconPhase?: number;
  kind: 'buoy' | 'crate' | 'barrel' | 'lifering' | 'driftwood' | 'pontoon';
}

function makeBoxSamples(hx: number, hy: number, hz: number, radius: number): BuoyancySamplePoint[] {
  const pts: BuoyancySamplePoint[] = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      pts.push({
        localPos: new THREE.Vector3(sx * hx, -hy * 0.45, sz * hz),
        radius,
        volumeWeight: 1,
      });
    }
  }
  return pts;
}

export function createNavigationBuoy(
  id: string,
  pos: THREE.Vector3,
  colorHex: number,
  beaconColor: number,
  phase: number,
): FloatingObjectEntry {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.42,
    metalness: 0.35,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf0f4f8,
    roughness: 0.45,
    metalness: 0.2,
  });
  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x26313d,
    roughness: 0.5,
    metalness: 0.65,
  });

  // Wide buoyant cylindrical float + submerged skirt ballast
  const floatCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.05, 0.95, 20), bodyMat);
  group.add(floatCyl);

  const whiteStripe = new THREE.Mesh(new THREE.CylinderGeometry(1.17, 1.16, 0.24, 20), whiteMat);
  whiteStripe.position.y = 0.14;
  group.add(whiteStripe);

  const keelCone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.15, 16), darkSteel);
  keelCone.rotation.x = Math.PI;
  keelCone.position.y = -1.0;
  group.add(keelCone);

  // Lattice steel tower
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 2.3, 8), bodyMat);
    strut.position.set(Math.cos(a) * 0.48, 1.55, Math.sin(a) * 0.48);
    strut.rotation.z = Math.cos(a) * 0.18;
    strut.rotation.x = -Math.sin(a) * 0.18;
    group.add(strut);
  }

  const topRing = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.40, 0.26, 12), whiteMat);
  topRing.position.y = 2.68;
  group.add(topRing);

  const beaconMat = new THREE.MeshStandardMaterial({
    color: beaconColor,
    emissive: beaconColor,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const beaconMesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), beaconMat);
  beaconMesh.position.y = 2.95;
  group.add(beaconMesh);

  const beaconLight = new THREE.PointLight(beaconColor, 2.5, 18, 1.8);
  beaconLight.position.y = 3.05;
  group.add(beaconLight);

  const samplePoints: BuoyancySamplePoint[] = [
    { localPos: new THREE.Vector3(0.75, -0.1, 0), radius: 0.55, volumeWeight: 1 },
    { localPos: new THREE.Vector3(-0.75, -0.1, 0), radius: 0.55, volumeWeight: 1 },
    { localPos: new THREE.Vector3(0, -0.1, 0.75), radius: 0.55, volumeWeight: 1 },
    { localPos: new THREE.Vector3(0, -0.1, -0.75), radius: 0.55, volumeWeight: 1 },
    { localPos: new THREE.Vector3(0, -0.65, 0), radius: 0.55, volumeWeight: 1.5 },
  ];

  const body = new FloatingBody({
    id,
    mass: 680,
    displacedVolume: 1.95,
    dimensions: new THREE.Vector3(2.3, 3.4, 2.3),
    collisionRadius: 1.3,
    bottomOffset: 1.35,
    linearDrag: new THREE.Vector3(760, 1250, 760),
    quadraticDrag: new THREE.Vector3(420, 620, 420),
    angularDrag: new THREE.Vector3(980, 720, 980),
    windage: 22,
    rightingTorque: 6200, // strong weighted keel righting moment
    samplePoints,
    initialPosition: pos,
    tetherRadius: 4.5,
    tetherStiffness: 380,
  });

  return { body, mesh: group, beaconLight, beaconMesh, beaconPhase: phase, kind: 'buoy' };
}

export function createWoodenCrate(
  id: string,
  pos: THREE.Vector3,
  size: number,
  textures: ProceduralTextureSet,
): FloatingObjectEntry {
  const mat = new THREE.MeshStandardMaterial({
    map: textures.crateWood,
    roughness: 0.82,
    metalness: 0.05,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.88, size), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const half = size * 0.42;
  const vol = size * size * (size * 0.88);
  const body = new FloatingBody({
    id,
    mass: vol * 440, // buoyant timber cargo (~44% of seawater density)
    displacedVolume: vol * 1.15,
    dimensions: new THREE.Vector3(size, size * 0.88, size),
    collisionRadius: size * 0.65,
    bottomOffset: size * 0.44,
    linearDrag: new THREE.Vector3(260, 420, 260),
    quadraticDrag: new THREE.Vector3(180, 240, 180),
    angularDrag: new THREE.Vector3(190, 160, 190),
    windage: 11,
    rightingTorque: 260,
    samplePoints: makeBoxSamples(half, size * 0.44, half, size * 0.34),
    initialPosition: pos,
    initialYaw: Math.random() * Math.PI * 2,
  });

  return { body, mesh, kind: 'crate' };
}

export function createOakBarrel(
  id: string,
  pos: THREE.Vector3,
  textures: ProceduralTextureSet,
): FloatingObjectEntry {
  const mat = new THREE.MeshStandardMaterial({
    map: textures.barrelStaves,
    roughness: 0.72,
    metalness: 0.14,
  });
  const geo = new THREE.CylinderGeometry(0.42, 0.42, 1.12, 16, 4);
  // Subtle barrel bulge
  const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i);
    const bulge = 1.0 + 0.14 * Math.cos((y / 0.56) * (Math.PI / 2));
    posAttr.setX(i, posAttr.getX(i) * bulge);
    posAttr.setZ(i, posAttr.getZ(i) * bulge);
  }
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const samplePoints: BuoyancySamplePoint[] = [
    { localPos: new THREE.Vector3(0, -0.35, 0), radius: 0.38, volumeWeight: 1.2 },
    { localPos: new THREE.Vector3(0, 0.35, 0), radius: 0.38, volumeWeight: 1.2 },
    { localPos: new THREE.Vector3(0.32, 0, 0), radius: 0.32, volumeWeight: 0.8 },
    { localPos: new THREE.Vector3(-0.32, 0, 0), radius: 0.32, volumeWeight: 0.8 },
  ];

  const body = new FloatingBody({
    id,
    mass: 115,
    displacedVolume: 0.34,
    dimensions: new THREE.Vector3(0.95, 1.15, 0.95),
    collisionRadius: 0.62,
    bottomOffset: 0.52,
    linearDrag: new THREE.Vector3(165, 250, 165),
    quadraticDrag: new THREE.Vector3(110, 150, 110),
    angularDrag: new THREE.Vector3(85, 85, 85),
    windage: 7.5,
    rightingTorque: 95,
    samplePoints,
    initialPosition: pos,
    initialYaw: Math.random() * Math.PI * 2,
  });

  return { body, mesh, kind: 'barrel' };
}

export function createLifeRing(
  id: string,
  pos: THREE.Vector3,
  textures: ProceduralTextureSet,
): FloatingObjectEntry {
  const mat = new THREE.MeshStandardMaterial({
    map: textures.lifeRing,
    roughness: 0.45,
    metalness: 0.05,
  });
  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.16, 12, 24), mat);
  torus.rotation.x = Math.PI / 2;

  const group = new THREE.Group();
  group.add(torus);

  const samplePoints: BuoyancySamplePoint[] = [
    { localPos: new THREE.Vector3(0.52, 0, 0), radius: 0.2, volumeWeight: 1 },
    { localPos: new THREE.Vector3(-0.52, 0, 0), radius: 0.2, volumeWeight: 1 },
    { localPos: new THREE.Vector3(0, 0, 0.52), radius: 0.2, volumeWeight: 1 },
    { localPos: new THREE.Vector3(0, 0, -0.52), radius: 0.2, volumeWeight: 1 },
  ];

  const body = new FloatingBody({
    id,
    mass: 24,
    displacedVolume: 0.12,
    dimensions: new THREE.Vector3(1.3, 0.34, 1.3),
    collisionRadius: 0.72,
    bottomOffset: 0.18,
    linearDrag: new THREE.Vector3(58, 120, 58),
    quadraticDrag: new THREE.Vector3(38, 65, 38),
    angularDrag: new THREE.Vector3(36, 30, 36),
    windage: 4.5,
    rightingTorque: 55,
    samplePoints,
    initialPosition: pos,
  });

  return { body, mesh: group, kind: 'lifering' };
}

export function createDriftwoodLog(id: string, pos: THREE.Vector3, yaw: number): FloatingObjectEntry {
  const mat = new THREE.MeshStandardMaterial({
    color: 0x6f5742,
    roughness: 0.92,
  });
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.30, 3.6, 10), mat);
  log.rotation.x = Math.PI / 2;

  const group = new THREE.Group();
  group.add(log);

  const samplePoints: BuoyancySamplePoint[] = [
    { localPos: new THREE.Vector3(0, 0, -1.4), radius: 0.28, volumeWeight: 1 },
    { localPos: new THREE.Vector3(0, 0, 0), radius: 0.30, volumeWeight: 1.2 },
    { localPos: new THREE.Vector3(0, 0, 1.4), radius: 0.26, volumeWeight: 1 },
  ];

  const body = new FloatingBody({
    id,
    mass: 210,
    displacedVolume: 0.48,
    dimensions: new THREE.Vector3(0.6, 0.6, 3.6),
    collisionRadius: 0.95,
    bottomOffset: 0.28,
    linearDrag: new THREE.Vector3(310, 420, 120),
    quadraticDrag: new THREE.Vector3(190, 240, 75),
    angularDrag: new THREE.Vector3(240, 260, 140),
    windage: 6,
    rightingTorque: 120,
    samplePoints,
    initialPosition: pos,
    initialYaw: yaw,
  });

  return { body, mesh: group, kind: 'driftwood' };
}

export function createFloatingPontoon(
  id: string,
  pos: THREE.Vector3,
  textures: ProceduralTextureSet,
): FloatingObjectEntry {
  const group = new THREE.Group();
  const deckMat = new THREE.MeshStandardMaterial({
    map: textures.teakDeck,
    roughness: 0.78,
  });
  const drumMat = new THREE.MeshStandardMaterial({
    color: 0x204d74,
    roughness: 0.45,
    metalness: 0.25,
  });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 4.4), deckMat);
  deck.position.y = 0.22;
  group.add(deck);

  for (const sx of [-1.25, 1.25]) {
    for (const sz of [-1.45, 1.45]) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.75, 14), drumMat);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(sx, -0.16, sz);
      group.add(drum);
    }
  }

  // Corner mooring cleats
  const bollardMat = new THREE.MeshStandardMaterial({ color: 0x3b444f, roughness: 0.4, metalness: 0.7 });
  for (const sx of [-1.45, 1.45]) {
    for (const sz of [-1.9, 1.9]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.28, 10), bollardMat);
      b.position.set(sx, 0.44, sz);
      group.add(b);
    }
  }

  const body = new FloatingBody({
    id,
    mass: 920,
    displacedVolume: 2.55,
    dimensions: new THREE.Vector3(3.4, 0.9, 4.4),
    collisionRadius: 2.2,
    bottomOffset: 0.56,
    linearDrag: new THREE.Vector3(1450, 2200, 1450),
    quadraticDrag: new THREE.Vector3(720, 1050, 720),
    angularDrag: new THREE.Vector3(1900, 1600, 1900),
    windage: 16,
    rightingTorque: 6400,
    samplePoints: makeBoxSamples(1.25, 0.28, 1.55, 0.46),
    initialPosition: pos,
    initialYaw: 0.65,
    tetherRadius: 2.8,
    tetherStiffness: 520,
  });

  return { body, mesh: group, kind: 'pontoon' };
}

export function populateInitialFloatingObjects(
  world: BuoyancyWorld,
  scene: THREE.Scene,
  textures: ProceduralTextureSet,
): FloatingObjectEntry[] {
  const entries: FloatingObjectEntry[] = [
    // Port (red) and Starboard (green) channel buoys framing the cove approach
    createNavigationBuoy('buoy-red', new THREE.Vector3(-4, 0.2, -10), 0xc72c28, 0xff3b30, 0.0),
    createNavigationBuoy('buoy-green', new THREE.Vector3(17, 0.2, -14), 0x1d8a56, 0x26f57c, 1.5),
    // Floating wooden mooring pontoon near the cove bay
    createFloatingPontoon('pontoon-cove', new THREE.Vector3(-12, 0.3, -24), textures),
    // Cargo crates & oak barrels bobbing in the swell
    createWoodenCrate('crate-1', new THREE.Vector3(11.5, 0.4, 5.5), 1.35, textures),
    createWoodenCrate('crate-2', new THREE.Vector3(-8.5, 0.4, 8.2), 1.15, textures),
    createWoodenCrate('crate-3', new THREE.Vector3(22.0, 0.4, 14.5), 1.45, textures),
    createOakBarrel('barrel-1', new THREE.Vector3(14.0, 0.35, 3.2), textures),
    createOakBarrel('barrel-2', new THREE.Vector3(-5.0, 0.35, 12.5), textures),
    createOakBarrel('barrel-3', new THREE.Vector3(2.5, 0.35, -2.5), textures),
    // High-vis life rings
    createLifeRing('lifering-1', new THREE.Vector3(8.0, 0.3, 10.0), textures),
    createLifeRing('lifering-2', new THREE.Vector3(-14.0, 0.3, -6.5), textures),
    // Driftwood logs
    createDriftwoodLog('driftwood-1', new THREE.Vector3(-18.5, 0.25, 16.0), 0.7),
    createDriftwoodLog('driftwood-2', new THREE.Vector3(26.5, 0.25, -4.0), -0.5),
  ];

  for (const e of entries) {
    world.addBody(e.body);
    scene.add(e.mesh);
  }
  return entries;
}
