import * as THREE from 'three';
import { ProceduralTextureSet } from './ProceduralTextures';

export interface BoatVisualRig {
  root: THREE.Group;
  outboardPivot: THREE.Group;
  propeller: THREE.Group;
  steeringWheel: THREE.Group;
  lanternLight: THREE.PointLight;
  update: (
    position: THREE.Vector3,
    quaternion: THREE.Quaternion,
    rudderAngleRad: number,
    propellerAngle: number,
    stormIntensity: number,
  ) => void;
}

/**
 * Generates a smooth, flared V-hull BufferGeometry facing -Z.
 * Length: 5.6 m (z from -2.85 bow to +2.65 stern), max beam: 2.24 m.
 */
function buildBoatHullGeometry(): THREE.BufferGeometry {
  // Longitudinal stations from bow (-2.85) to stern (+2.65)
  const stations = [
    { z: -2.85, halfBeam: 0.02, chineY: 0.22, gunwaleY: 0.68, keelY: 0.14 },
    { z: -2.20, halfBeam: 0.56, chineY: -0.14, gunwaleY: 0.62, keelY: -0.34 },
    { z: -1.30, halfBeam: 0.94, chineY: -0.22, gunwaleY: 0.56, keelY: -0.50 },
    { z: -0.20, halfBeam: 1.12, chineY: -0.24, gunwaleY: 0.52, keelY: -0.54 },
    { z: 1.00, halfBeam: 1.10, chineY: -0.22, gunwaleY: 0.50, keelY: -0.50 },
    { z: 2.10, halfBeam: 1.02, chineY: -0.18, gunwaleY: 0.48, keelY: -0.44 },
    { z: 2.65, halfBeam: 0.94, chineY: -0.15, gunwaleY: 0.48, keelY: -0.40 },
  ];

  // Cross-section profile points from starboard gunwale -> chine -> keel -> port chine -> port gunwale
  const ringPts = 7;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const colorAntiFoul = new THREE.Color(0x7c1f24); // classic maritime red-oxide underwater hull
  const colorNavy = new THREE.Color(0x16324f);     // deep marine navy hull side
  const colorIvory = new THREE.Color(0xf2efe9);    // crisp upper hull sheer & boot stripe

  for (let s = 0; s < stations.length; s++) {
    const st = stations[s];
    const hb = st.halfBeam;
    const chineW = hb * 0.86;
    const profile: Array<[number, number, THREE.Color]> = [
      [hb, st.gunwaleY, colorIvory],
      [hb * 0.98, st.gunwaleY * 0.42 + st.chineY * 0.58, colorNavy],
      [chineW, st.chineY, colorNavy],
      [0, st.keelY, colorAntiFoul],
      [-chineW, st.chineY, colorNavy],
      [-hb * 0.98, st.gunwaleY * 0.42 + st.chineY * 0.58, colorNavy],
      [-hb, st.gunwaleY, colorIvory],
    ];

    for (let p = 0; p < ringPts; p++) {
      positions.push(profile[p][0], profile[p][1], st.z);
      colors.push(profile[p][2].r, profile[p][2].g, profile[p][2].b);
    }
  }

  // Loft quads between consecutive stations
  for (let s = 0; s < stations.length - 1; s++) {
    const rowA = s * ringPts;
    const rowB = (s + 1) * ringPts;
    for (let p = 0; p < ringPts - 1; p++) {
      const a = rowA + p;
      const b = rowA + p + 1;
      const c = rowB + p;
      const d = rowB + p + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  // Close the transom (stern cap)
  const sternRow = (stations.length - 1) * ringPts;
  const centerIdx = positions.length / 3;
  const lastSt = stations[stations.length - 1];
  positions.push(0, (lastSt.gunwaleY + lastSt.keelY) * 0.5, lastSt.z);
  colors.push(colorIvory.r, colorIvory.g, colorIvory.b);
  for (let p = 0; p < ringPts - 1; p++) {
    indices.push(sternRow + p, centerIdx, sternRow + p + 1);
  }
  indices.push(sternRow + ringPts - 1, centerIdx, sternRow);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createBoatVisual(textures: ProceduralTextureSet): BoatVisualRig {
  const root = new THREE.Group();

  // 1. Sculpted V-Hull
  const hullGeo = buildBoatHullGeometry();
  const hullMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.32,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });
  const hullMesh = new THREE.Mesh(hullGeo, hullMat);
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  root.add(hullMesh);

  // 2. Teak foredeck & cockpit floor
  const teakMat = new THREE.MeshStandardMaterial({
    map: textures.teakDeck,
    roughness: 0.68,
    metalness: 0.04,
  });

  const foredeckShape = new THREE.Shape();
  foredeckShape.moveTo(0, 2.75);
  foredeckShape.quadraticCurveTo(0.85, 1.8, 1.04, 0.5);
  foredeckShape.lineTo(-1.04, 0.5);
  foredeckShape.quadraticCurveTo(-0.85, 1.8, 0, 2.75);

  const foredeckGeo = new THREE.ExtrudeGeometry(foredeckShape, {
    depth: 0.07,
    bevelEnabled: false,
  });
  foredeckGeo.rotateX(-Math.PI / 2);
  const foredeck = new THREE.Mesh(foredeckGeo, teakMat);
  foredeck.position.set(0, 0.49, 0);
  root.add(foredeck);

  const cockpitFloor = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.08, 3.0), teakMat);
  cockpitFloor.position.set(0, 0.08, 1.05);
  root.add(cockpitFloor);

  // Mahogany gunwale coamings & rub rail
  const mahoganyMat = new THREE.MeshStandardMaterial({
    color: 0x5c2e16,
    roughness: 0.42,
    metalness: 0.08,
  });
  const leftCoaming = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 3.1), mahoganyMat);
  leftCoaming.position.set(-0.98, 0.51, 1.0);
  root.add(leftCoaming);

  const rightCoaming = leftCoaming.clone();
  rightCoaming.position.x = 0.98;
  root.add(rightCoaming);

  const transomCap = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.14, 0.16), mahoganyMat);
  transomCap.position.set(0, 0.50, 2.60);
  root.add(transomCap);

  // 3. Curved Tinted Marine Windshield + Chrome Frame
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd9e2ec,
    roughness: 0.18,
    metalness: 0.88,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7fd4e6,
    transparent: true,
    opacity: 0.44,
    roughness: 0.08,
    metalness: 0.1,
    transmission: 0.45,
    side: THREE.DoubleSide,
  });

  const windCenter = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.48, 0.04), glassMat);
  windCenter.position.set(0, 0.75, -0.42);
  windCenter.rotation.x = -0.45;
  root.add(windCenter);

  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.045, 0.055), chromeMat);
  frameTop.position.set(0, 0.97, -0.32);
  root.add(frameTop);

  for (const side of [-1, 1]) {
    const sidePane = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.72), glassMat);
    sidePane.position.set(side * 0.84, 0.72, -0.04);
    sidePane.rotation.y = side * -0.14;
    root.add(sidePane);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 8), chromeMat);
    post.position.set(side * 0.81, 0.74, -0.36);
    post.rotation.x = -0.35;
    root.add(post);
  }

  // 4. Helm Console, Steering Wheel & Cushioned Captain's Bench
  const consoleMat = new THREE.MeshStandardMaterial({
    color: 0xeae6de,
    roughness: 0.42,
    metalness: 0.08,
  });
  const helmConsole = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 0.54), consoleMat);
  helmConsole.position.set(0.18, 0.38, -0.05);
  root.add(helmConsole);

  // Brass compass binnacle on dashboard
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a448,
    roughness: 0.28,
    metalness: 0.85,
  });
  const binnacle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 12), brassMat);
  binnacle.position.set(0.18, 0.71, -0.14);
  root.add(binnacle);

  // Rotating Ship's Wheel
  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(0.18, 0.58, 0.25);
  steeringWheel.rotation.x = -0.35;
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 10, 24), mahoganyMat);
  steeringWheel.add(wheelRim);
  const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 12), brassMat);
  wheelHub.rotation.x = Math.PI / 2;
  steeringWheel.add(wheelHub);
  for (let i = 0; i < 6; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.38, 6), brassMat);
    spoke.rotation.z = (i * Math.PI) / 3;
    steeringWheel.add(spoke);
  }
  root.add(steeringWheel);

  // Cushioned Marine Bench & Aft Seat
  const cushionMat = new THREE.MeshStandardMaterial({
    color: 0xd8cdb8,
    roughness: 0.75,
  });
  const helmSeat = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 0.52), cushionMat);
  helmSeat.position.set(0, 0.34, 0.92);
  root.add(helmSeat);
  const helmBack = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.40, 0.12), cushionMat);
  helmBack.position.set(0, 0.58, 1.14);
  helmBack.rotation.x = -0.14;
  root.add(helmBack);

  const aftBench = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.16, 0.56), cushionMat);
  aftBench.position.set(0, 0.34, 2.08);
  root.add(aftBench);

  // 5. Bow Cleat, Mast, Navigation Lights & Warm Lantern
  const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.06), chromeMat);
  cleat.position.set(0, 0.62, -2.18);
  root.add(cleat);

  const portLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xff2b2b, emissive: 0xff1e1e, emissiveIntensity: 1.8 }),
  );
  portLight.position.set(-0.88, 0.62, -0.78);
  root.add(portLight);

  const stbdLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x22ff66, emissive: 0x1ae65b, emissiveIntensity: 1.8 }),
  );
  stbdLight.position.set(0.88, 0.62, -0.78);
  root.add(stbdLight);

  const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 1.38, 10), chromeMat);
  mastPole.position.set(-0.72, 1.14, 2.35);
  root.add(mastPole);

  const lanternGlobe = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfff0c4, emissive: 0xffc864, emissiveIntensity: 2.4 }),
  );
  lanternGlobe.position.set(-0.72, 1.86, 2.35);
  root.add(lanternGlobe);

  const lanternLight = new THREE.PointLight(0xffcf7a, 1.8, 12, 1.8);
  lanternLight.position.set(-0.72, 1.92, 2.35);
  root.add(lanternLight);

  // 6. Articulated Outboard Motor + 3-Blade Spinning Brass Propeller
  const outboardPivot = new THREE.Group();
  outboardPivot.position.set(0, 0.36, 2.74);

  const cowlingMat = new THREE.MeshStandardMaterial({
    color: 0x1c2530,
    roughness: 0.28,
    metalness: 0.45,
  });
  const motorHead = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.52), cowlingMat);
  motorHead.position.set(0, 0.24, 0.14);
  outboardPivot.add(motorHead);

  const accentStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.40, 0.06, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x38d9e8, roughness: 0.3 }),
  );
  accentStripe.position.set(0, 0.26, 0.14);
  outboardPivot.add(accentStripe);

  const motorShaft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.82, 0.22), cowlingMat);
  motorShaft.position.set(0, -0.34, 0.10);
  outboardPivot.add(motorShaft);

  const skeg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.34), cowlingMat);
  skeg.position.set(0, -0.78, 0.14);
  outboardPivot.add(skeg);

  const propeller = new THREE.Group();
  propeller.position.set(0, -0.70, 0.28);
  const propHub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.14, 10), brassMat);
  propHub.rotation.x = Math.PI / 2;
  propeller.add(propHub);
  for (let b = 0; b < 3; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.22, 0.02), brassMat);
    const angle = (b * Math.PI * 2) / 3;
    blade.position.set(Math.cos(angle) * 0.11, Math.sin(angle) * 0.11, 0);
    blade.rotation.z = angle - Math.PI / 2;
    blade.rotation.y = 0.42;
    propeller.add(blade);
  }
  outboardPivot.add(propeller);
  root.add(outboardPivot);

  const update = (
    position: THREE.Vector3,
    quaternion: THREE.Quaternion,
    rudderAngleRad: number,
    propellerAngle: number,
    stormIntensity: number,
  ): void => {
    root.position.copy(position);
    root.quaternion.copy(quaternion);
    outboardPivot.rotation.y = -rudderAngleRad;
    steeringWheel.rotation.z = -rudderAngleRad * 3.2;
    propeller.rotation.z = propellerAngle;
    lanternLight.intensity = 1.4 + stormIntensity * 3.4;
  };

  return { root, outboardPivot, propeller, steeringWheel, lanternLight, update };
}
