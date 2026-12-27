// Aura Residence — Detailed 3D Modern Multi-Story Architectural House Builder
// Coordinates in meters: 1 unit = 1m. Ground slab y=0.25, L2 slab y=3.80, Roof y=7.20.

import * as THREE from 'three';
import { ROOM_META, CAMERA_FEEDS, kelvinToRGB } from './state.js';
import { createPoolWaterMaterial, createFireMaterial } from './environment.js';

function addBox(parent, w, h, d, mat, x, y, z, cast = true, recv = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = recv;
  parent.add(mesh);
  return mesh;
}

function addCyl(parent, rt, rb, h, segs, mat, x, y, z, cast = true, recv = true) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = recv;
  parent.add(mesh);
  return mesh;
}

function makeRoomHitMesh(room) {
  const b = room.bounds;
  const w = b.x2 - b.x1;
  const d = b.z2 - b.z1;
  const cx = (b.x1 + b.x2) * 0.5;
  const cz = (b.z1 + b.z2) * 0.5;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.12, d - 0.12),
    new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(cx, b.y + 0.03, cz);
  mesh.userData = { roomId: room.id };
  return mesh;
}

function makeRoomOutline(room) {
  const b = room.bounds;
  const w = b.x2 - b.x1 - 0.16;
  const d = b.z2 - b.z1 - 0.16;
  const cx = (b.x1 + b.x2) * 0.5;
  const cz = (b.z1 + b.z2) * 0.5;
  const pts = [
    new THREE.Vector3(-w / 2, 0, -d / 2),
    new THREE.Vector3(w / 2, 0, -d / 2),
    new THREE.Vector3(w / 2, 0, d / 2),
    new THREE.Vector3(-w / 2, 0, d / 2),
    new THREE.Vector3(-w / 2, 0, -d / 2),
  ];
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color: 0xd6a96c, transparent: true, opacity: 0 });
  const line = new THREE.Line(geo, mat);
  line.position.set(cx, b.y + 0.06, cz);

  // Subtle floor fill tint when hovered/selected
  const fillMat = new THREE.MeshBasicMaterial({
    color: 0xd6a96c,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(w, d), fillMat);
  fill.rotation.x = -Math.PI / 2;
  fill.position.set(cx, b.y + 0.045, cz);

  // Occupancy pulse ring
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x5ec2d6,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.58, 32), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(cx, b.y + 0.055, cz);

  return { line, fill, ring, mat, fillMat, ringMat };
}

export function buildSmartHouse(scene, materials) {
  const root = new THREE.Group();
  scene.add(root);

  const layers = {
    ground: new THREE.Group(),
    level1: new THREE.Group(),
    level1Cutaway: new THREE.Group(),
    level2: new THREE.Group(),
    level2Cutaway: new THREE.Group(),
    roof: new THREE.Group(),
    overlays: new THREE.Group(),
  };
  Object.values(layers).forEach((g) => root.add(g));

  // Registry of all live-animated & interactive 3D targets
  const refs = {
    layers,
    roomLights: {}, // roomId -> { pointLight, emissives: [mat], baseIntensity }
    blinds: {},     // roomId -> [{ mesh, bar, fullHeight, topY }]
    doors: {},      // doorId -> { pivot/panel, lockLedMat, currentVal }
    appliances: {},
    cameras: {},    // camId -> { headGroup, ledMat, coneMesh, basePos, baseLookAt }
    hitMeshes: [],
    outlines: {},
    waterMat: createPoolWaterMaterial(),
    fireMatLiving: createFireMaterial(),
    fireMatPit: createFireMaterial(),
    steamPuffs: [],
    evCablePulses: [],
  };

  function registerEmissive(roomId, color = 0xffe4b8) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(color),
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });
    if (!refs.roomLights[roomId]) refs.roomLights[roomId] = { pointLight: null, emissives: [], baseIntensity: 6.5 };
    refs.roomLights[roomId].emissives.push(mat);
    return mat;
  }

  function addRoomLight(roomId, parent, x, y, z, distance = 11, baseIntensity = 7.5) {
    const pl = new THREE.PointLight(0xffe1b5, baseIntensity, distance, 1.65);
    pl.position.set(x, y, z);
    parent.add(pl);
    if (!refs.roomLights[roomId]) refs.roomLights[roomId] = { pointLight: null, emissives: [], baseIntensity };
    refs.roomLights[roomId].pointLight = pl;
    refs.roomLights[roomId].baseIntensity = baseIntensity;
    return pl;
  }

  function addBlind(roomId, parent, x, topY, z, width, fullHeight, rotY = 0) {
    const holder = new THREE.Group();
    holder.position.set(x, topY, z);
    holder.rotation.y = rotY;

    // Valance housing box
    addBox(holder, width + 0.08, 0.09, 0.1, materials.darkBronze, 0, -0.04, 0, false, false);

    // Blind fabric mesh pivoted from top edge
    const geo = new THREE.BoxGeometry(width - 0.04, fullHeight, 0.024);
    geo.translate(0, -fullHeight / 2, 0);
    const mesh = new THREE.Mesh(geo, materials.blindMaterial);
    mesh.position.set(0, -0.08, 0);
    mesh.castShadow = true;
    holder.add(mesh);

    // Weighted bottom aluminum rail
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.02, 0.035, 0.045), materials.darkBronze);
    bar.position.set(0, -0.08 - fullHeight, 0);
    holder.add(bar);

    parent.add(holder);
    if (!refs.blinds[roomId]) refs.blinds[roomId] = [];
    refs.blinds[roomId].push({ mesh, bar, fullHeight, currentDrop: 0.3 });
  }

  // =========================================================================
  // 1. LANDSCAPED GROUNDS, TERRACE, INFINITY POOL, PERGOLA & TREES
  // =========================================================================
  const gnd = layers.ground;

  // Vast estate lawn & subtle dark perimeter earth
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(58, 0.4, 52), materials.grass);
  lawn.position.set(0, -0.2, 2);
  lawn.receiveShadow = true;
  gnd.add(lawn);

  // Subtle architectural garden perimeter low wall (North & West framing)
  addBox(gnd, 32, 0.75, 0.35, materials.travertine, 0, 0.375, -13.5);
  addBox(gnd, 0.35, 0.75, 29, materials.travertine, -16, 0.375, 1.0);

  // Dark Slate Driveway on East side connecting to Garage (x: 8 -> 18, z: -5.5 -> 0.5)
  addBox(gnd, 11.5, 0.08, 5.4, materials.driveway, 13.7, 0.04, -2.6, false, true);

  // Architectural Entry Stepping Stones (North walkway to Pivot Front Door at x=0.25, z=-4.5)
  for (let i = 0; i < 6; i++) {
    addBox(gnd, 2.2, 0.07, 0.95, materials.paver, 0.25, 0.045, -5.4 - i * 1.25, false, true);
  }
  // Entry stone landing pad
  addBox(gnd, 3.8, 0.14, 2.0, materials.paver, 0.25, 0.07, -5.3, false, true);

  // South Travertine Pool Terrace Deck (surrounding infinity pool)
  // North terrace apron between house and pool (z: 4.5 -> 6.0)
  addBox(gnd, 18.4, 0.22, 1.6, materials.paver, 0, 0.11, 5.25, false, true);
  // East pergola patio (x: 1.0 -> 9.2, z: 6.0 -> 11.4)
  addBox(gnd, 8.2, 0.22, 5.4, materials.paver, 5.1, 0.11, 8.7, false, true);
  // West pool coping deck (x: -9.2 -> -7.5, z: 6.0 -> 11.4)
  addBox(gnd, 1.7, 0.22, 5.4, materials.paver, -8.35, 0.11, 8.7, false, true);
  // South pool sun-deck (x: -7.5 -> 1.0, z: 10.0 -> 11.4)
  addBox(gnd, 8.5, 0.22, 1.4, materials.paver, -3.25, 0.11, 10.7, false, true);

  // Heated Infinity Plunge Pool (x: -7.5 -> 1.0, z: 6.0 -> 10.0)
  const poolW = 8.5, poolD = 4.0, poolCX = -3.25, poolCZ = 8.0;
  // Pool tiled floor & inner walls
  addBox(gnd, poolW, 0.15, poolD, materials.poolTile, poolCX, -0.55, poolCZ, false, true);
  addBox(gnd, poolW + 0.3, 0.72, 0.2, materials.poolTile, poolCX, -0.18, 5.95, false, true);
  addBox(gnd, poolW + 0.3, 0.72, 0.2, materials.poolTile, poolCX, -0.18, 10.05, false, true);
  addBox(gnd, 0.2, 0.72, poolD, materials.poolTile, -7.55, -0.18, poolCZ, false, true);
  addBox(gnd, 0.2, 0.72, poolD, materials.poolTile, 1.05, -0.18, poolCZ, false, true);

  // Animated Shader Water Surface
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(poolW - 0.1, poolD - 0.1, 36, 18), refs.waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(poolCX, 0.08, poolCZ);
  gnd.add(waterMesh);

  // 4 Underwater Pool LED Lights + Real Pool PointLight
  const poolLedMat = new THREE.MeshBasicMaterial({ color: 0x2de2e6 });
  for (let i = 0; i < 4; i++) {
    const lx = -6.4 + i * 2.1;
    const led = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 16), poolLedMat);
    led.rotation.x = Math.PI / 2;
    led.position.set(lx, -0.22, 6.08);
    gnd.add(led);
  }
  const poolPointLight = new THREE.PointLight(0x2de2e6, 5.5, 12, 1.5);
  poolPointLight.position.set(poolCX, 0.75, poolCZ);
  gnd.add(poolPointLight);
  refs.appliances.poolLights = { light: poolPointLight, ledMat: poolLedMat, waterMat: refs.waterMat };

  // Two Sleek Poolside Sun Loungers
  [-5.7, -3.5].forEach((lx) => {
    const lounger = new THREE.Group();
    lounger.position.set(lx, 0.22, 10.75);
    addBox(lounger, 0.78, 0.14, 1.85, materials.warmOakWood, 0, 0.16, 0);
    addBox(lounger, 0.72, 0.09, 1.25, materials.boucleCream, 0, 0.27, 0.24);
    const back = addBox(lounger, 0.72, 0.09, 0.62, materials.boucleCream, 0, 0.42, -0.58);
    back.rotation.x = 0.48;
    gnd.add(lounger);
  });

  // Architectural Cedar Pergola & Fire Pit Lounge (East Terrace: x=2.6..8.4, z=6.2..10.6)
  const pergola = new THREE.Group();
  const pPosts = [[2.7, 6.3], [8.3, 6.3], [2.7, 10.5], [8.3, 10.5]];
  pPosts.forEach(([px, pz]) => addBox(pergola, 0.18, 2.95, 0.18, materials.darkBronze, px, 1.68, pz));
  // Perimeter pergola beams
  addBox(pergola, 5.8, 0.2, 0.18, materials.darkBronze, 5.5, 3.1, 6.3);
  addBox(pergola, 5.8, 0.2, 0.18, materials.darkBronze, 5.5, 3.1, 10.5);
  addBox(pergola, 0.18, 0.2, 4.4, materials.darkBronze, 2.7, 3.1, 8.4);
  addBox(pergola, 0.18, 0.2, 4.4, materials.darkBronze, 8.3, 3.1, 8.4);
  // Cedar louver slats across top
  for (let i = 0; i < 11; i++) {
    addBox(pergola, 0.08, 0.12, 4.15, materials.warmOakWood, 3.05 + i * 0.49, 3.1, 8.4);
  }
  // Integrated terrace pergola soffit light strips
  const terraceLightMat = registerEmissive('terrace', 0xffd196);
  addBox(pergola, 5.2, 0.04, 0.06, terraceLightMat, 5.5, 2.98, 6.32, false, false);
  addBox(pergola, 5.2, 0.04, 0.06, terraceLightMat, 5.5, 2.98, 10.48, false, false);
  gnd.add(pergola);

  // Outdoor Lounge Sofa under Pergola
  addBox(gnd, 3.2, 0.34, 0.9, materials.accentCharcoal, 5.5, 0.39, 9.75);
  addBox(gnd, 3.05, 0.16, 0.82, materials.boucleCream, 5.5, 0.62, 9.72);
  addBox(gnd, 3.05, 0.42, 0.22, materials.boucleCream, 5.5, 0.85, 10.05);
  // Side lounge chairs
  addBox(gnd, 0.85, 0.34, 1.5, materials.accentCharcoal, 3.4, 0.39, 8.1);
  addBox(gnd, 0.76, 0.15, 1.4, materials.boucleCream, 3.4, 0.61, 8.1);

  // Circular Architectural Stone Fire Pit (x=5.5, z=8.1)
  addCyl(gnd, 0.72, 0.66, 0.42, 24, materials.travertine, 5.5, 0.43, 8.1);
  const pitBedMat = new THREE.MeshStandardMaterial({ color: 0x241d1a, emissive: 0xff4800, emissiveIntensity: 1.2, roughness: 0.9 });
  addCyl(gnd, 0.46, 0.46, 0.08, 18, pitBedMat, 5.5, 0.62, 8.1, false, false);
  const pitFlame1 = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.78), refs.fireMatPit);
  pitFlame1.position.set(5.5, 0.94, 8.1);
  const pitFlame2 = pitFlame1.clone();
  pitFlame2.rotation.y = Math.PI / 2;
  gnd.add(pitFlame1, pitFlame2);
  const firePitLight = new THREE.PointLight(0xff7722, 4.5, 9, 1.7);
  firePitLight.position.set(5.5, 1.15, 8.1);
  gnd.add(firePitLight);
  refs.appliances.firePit = { light: firePitLight, bedMat: pitBedMat, fireMat: refs.fireMatPit };

  // Exterior Pathway Bollard Lights (connected to Terrace lighting!)
  const bollardCoords = [
    [-1.4, -6.4], [1.9, -6.4], [-1.4, -9.2], [1.9, -9.2],
    [-8.9, 5.6], [-8.9, 10.6], [8.9, 5.6], [8.9, 10.6],
  ];
  bollardCoords.forEach(([bx, bz]) => {
    addBox(gnd, 0.14, 0.65, 0.14, materials.darkBronze, bx, 0.34, bz);
    addBox(gnd, 0.12, 0.14, 0.12, terraceLightMat, bx, 0.56, bz, false, false);
  });
  addRoomLight('terrace', gnd, 5.5, 2.75, 8.2, 16, 7.5);

  // Stylized Architectural Landscaping (Cypress Trees, Olive Trees & Boxwood Hedges)
  function addCypress(x, z, scale = 1.0) {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    addCyl(t, 0.1, 0.14, 1.0 * scale, 8, materials.bark, 0, 0.5 * scale, 0);
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.78 * scale, 4.4 * scale, 10), materials.foliageDeep);
    c1.position.y = 2.8 * scale;
    c1.castShadow = true;
    c1.receiveShadow = true;
    t.add(c1);
    gnd.add(t);
  }
  function addOliveTree(x, z, scale = 1.0) {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    addCyl(t, 0.13 * scale, 0.2 * scale, 1.9 * scale, 8, materials.bark, 0, 0.95 * scale, 0);
    const offsets = [[0, 2.4, 0, 1.25], [-0.75, 2.1, 0.35, 0.85], [0.7, 2.2, -0.35, 0.92], [0.1, 2.95, 0.15, 0.85]];
    offsets.forEach(([ox, oy, oz, rad]) => {
      const f = new THREE.Mesh(new THREE.IcosahedronGeometry(rad * scale, 1), materials.foliageOlive);
      f.position.set(ox * scale, oy * scale, oz * scale);
      f.castShadow = true;
      f.receiveShadow = true;
      t.add(f);
    });
    gnd.add(t);
  }
  addCypress(-12.2, -6.5, 1.15);
  addCypress(-13.4, -3.5, 0.95);
  addCypress(-12.4, 1.2, 1.05);
  addCypress(12.2, 5.5, 1.1);
  addCypress(13.4, 8.2, 0.92);
  addOliveTree(-12.8, 7.6, 1.05);
  addOliveTree(-6.2, -8.8, 1.0);
  addOliveTree(10.5, -8.2, 0.95);

  // Sculpted Architectural Boxwood Hedges
  addBox(gnd, 5.2, 0.72, 0.85, materials.foliageDeep, -5.2, 0.36, -5.6);
  addBox(gnd, 4.4, 0.72, 0.85, materials.foliageDeep, 5.2, 0.36, -5.6);
  addBox(gnd, 0.85, 0.65, 5.4, materials.foliageDeep, -9.8, 0.33, 8.2);
  addBox(gnd, 0.85, 0.65, 4.8, materials.foliageDeep, 9.8, 0.33, 8.2);

  // =========================================================================
  // 2. GROUND FLOOR — LEVEL 1 (y = 0.25 floor, y = 3.45 ceiling)
  // =========================================================================
  const l1 = layers.level1;
  const l1Cut = layers.level1Cutaway;
  const F1Y = 0.25;
  const H1 = 3.2;
  const W1Mid = F1Y + H1 / 2;

  // Main Structural Ground Foundation Slab (x: -8..+8, z: -4.5..+4.5)
  addBox(l1, 16.4, 0.26, 9.4, materials.travertine, 0, 0.13, 0, false, true);

  // Room-Specific Interior Floors
  addBox(l1, 6.2, 0.03, 9.0, materials.oakFloor, -4.9, F1Y + 0.015, 0, false, true); // Living
  addBox(l1, 3.6, 0.03, 9.0, materials.oakFloor, 0.0, F1Y + 0.015, 0, false, true);  // Foyer
  addBox(l1, 6.2, 0.03, 5.2, materials.oakFloor, 4.9, F1Y + 0.015, 1.9, false, true); // Kitchen
  addBox(l1, 6.2, 0.03, 3.8, materials.garageFloor, 4.9, F1Y + 0.015, -2.6, false, true); // Garage

  // Permanent Structural North Wall (z = -4.5) with Front Pivot Door cutout (x: -0.6..+1.1)
  addBox(l1, 7.4, H1, 0.28, materials.travertine, -4.3, W1Mid, -4.5); // North-West Living + Foyer left
  addBox(l1, 6.9, H1, 0.28, materials.travertine, 4.55, W1Mid, -4.5); // North-East Foyer right + Garage
  addBox(l1, 1.7, 0.6, 0.28, materials.travertine, 0.25, F1Y + H1 - 0.3, -4.5); // Transom above front door

  // East Structural Wall (x = +8.0) with Garage Door opening (z: -4.05..-1.15) and Kitchen East glass
  addBox(l1, 0.28, H1, 0.6, materials.travertine, 8.0, W1Mid, -4.25);
  addBox(l1, 0.28, H1, 0.85, materials.travertine, 8.0, W1Mid, -0.78);
  addBox(l1, 0.28, 0.72, 2.9, materials.travertine, 8.0, F1Y + H1 - 0.36, -2.6); // Header over garage door
  addBox(l1Cut, 0.06, H1 - 0.2, 4.6, materials.architecturalGlass, 7.98, W1Mid, 2.1, false, false); // Kitchen East glass
  addBox(l1Cut, 0.14, H1, 0.14, materials.darkBronze, 8.0, W1Mid, 4.46); // SE corner mullion

  // Interior Partition Walls (Level 1)
  // Garage / Kitchen divider (z = -0.7, x: 1.8..8.0)
  addBox(l1, 6.1, H1, 0.2, materials.interiorWall, 4.9, W1Mid, -0.7);
  // Garage / Foyer divider (x = 1.8, z: -4.5..-0.7) with interior passage door frame
  addBox(l1, 0.2, H1, 3.8, materials.interiorWall, 1.8, W1Mid, -2.6);
  // Partial Living / Foyer architectural slat divider (x = -1.8, z: -4.5..-0.8) — leaves open gallery flow to South!
  addBox(l1, 0.2, H1, 3.7, materials.interiorWall, -1.8, W1Mid, -2.65);

  // Exterior Curtain Wall Glass (Cutaway-responsive so cutaway & floorplan reveal rooms cleanly!)
  // West Living Glass (x = -8.0, z: -4.2..+4.4)
  addBox(l1Cut, 0.06, H1 - 0.1, 8.6, materials.architecturalGlass, -7.96, W1Mid, 0.1, false, false);
  [-4.35, -1.5, 1.5, 4.42].forEach((mz) => addBox(l1Cut, 0.12, H1, 0.12, materials.darkBronze, -7.96, W1Mid, mz));
  // South Living & Foyer Panoramic Glass (z = +4.5, x: -7.9..+2.0)
  addBox(l1Cut, 9.9, H1 - 0.1, 0.06, materials.architecturalGlass, -2.95, W1Mid, 4.46, false, false);
  [-4.8, -1.8, 1.8].forEach((mx) => addBox(l1Cut, 0.12, H1, 0.12, materials.darkBronze, mx, W1Mid, 4.46));
  // South Kitchen fixed panel (x: 5.0..7.95, z = 4.46) — leaves x: 2.0..5.0 for interactive Sliding Patio Door!
  addBox(l1Cut, 2.95, H1 - 0.1, 0.06, materials.architecturalGlass, 6.48, W1Mid, 4.46, false, false);
  addBox(l1Cut, 0.12, H1, 0.12, materials.darkBronze, 5.0, W1Mid, 4.46);

  // --- INTERACTIVE DOORS (Level 1) ---
  // 1. Pivot Front Door (North Foyer: x = 0.25, z = -4.5, width 1.45m)
  {
    const pivot = new THREE.Group();
    pivot.position.set(-0.42, F1Y, -4.5);
    addBox(pivot, 1.44, 2.6, 0.11, materials.cedarSlat, 0.72, 1.3, 0);
    // Bronze vertical architectural pull handle
    addCyl(pivot, 0.022, 0.022, 1.3, 10, materials.brushedBrass, 1.24, 1.28, -0.09);
    addCyl(pivot, 0.022, 0.022, 1.3, 10, materials.brushedBrass, 1.24, 1.28, 0.09);
    // Smart deadbolt LED ring (Green = Locked, Amber = Unlocked)
    const lockLedMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    addBox(pivot, 0.08, 0.18, 0.14, materials.darkBronze, 1.32, 1.15, 0);
    addBox(pivot, 0.05, 0.05, 0.16, lockLedMat, 1.32, 1.2, 0, false, false);
    l1.add(pivot);
    refs.doors.frontDoor = { type: 'pivot', group: pivot, lockLedMat, currentVal: 0 };
  }

  // 2. Kitchen Patio Sliding Glass Door (South Kitchen: x: 2.0..5.0, z = 4.46)
  {
    const panel = new THREE.Group();
    panel.position.set(3.5, F1Y, 4.42);
    addBox(panel, 2.94, 2.95, 0.05, materials.architecturalGlass, 0, 1.48, 0, false, false);
    addBox(panel, 2.98, 0.09, 0.09, materials.darkBronze, 0, 2.96, 0);
    addBox(panel, 2.98, 0.09, 0.09, materials.darkBronze, 0, 0.04, 0);
    addBox(panel, 0.09, 2.98, 0.09, materials.darkBronze, -1.46, 1.48, 0);
    addBox(panel, 0.09, 2.98, 0.09, materials.darkBronze, 1.46, 1.48, 0);
    const lockLedMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    addBox(panel, 0.07, 0.14, 0.12, lockLedMat, -1.36, 1.15, 0, false, false);
    l1Cut.add(panel);
    refs.doors.patioDoor = { type: 'slideX', group: panel, baseX: 3.5, slideOffset: 2.55, lockLedMat, currentVal: 0 };
  }

  // 3. Smart Slatted Garage Door (East Garage: x = 7.98, z = -2.6, width 2.9m, height 2.48m)
  {
    const panel = new THREE.Group();
    panel.position.set(7.98, F1Y + 1.24, -2.6);
    addBox(panel, 0.1, 2.48, 2.9, materials.cedarSlat, 0, 0, 0);
    addBox(panel, 0.13, 0.08, 2.94, materials.darkBronze, 0, -1.21, 0);
    addBox(panel, 0.13, 0.08, 2.94, materials.darkBronze, 0, 1.21, 0);
    // Horizontal aluminum accent grooves
    [-0.6, 0, 0.6].forEach((gy) => addBox(panel, 0.12, 0.03, 2.92, materials.darkBronze, 0, gy, 0));
    const lockLedMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    addBox(l1, 0.08, 0.18, 0.12, materials.darkBronze, 8.15, 1.55, -0.95);
    addBox(l1, 0.09, 0.06, 0.06, lockLedMat, 8.16, 1.6, -0.95, false, false);
    l1.add(panel);
    refs.doors.garageDoor = { type: 'garage', group: panel, baseY: F1Y + 1.24, lockLedMat, currentVal: 0 };
  }

  // --- LEVEL 1 MOTORIZED BLINDS ---
  addBlind('living', l1Cut, -4.9, F1Y + H1 - 0.06, 4.34, 5.9, 2.95, 0);
  addBlind('living', l1Cut, -7.84, F1Y + H1 - 0.06, 0.1, 8.2, 2.95, Math.PI / 2);
  addBlind('kitchen', l1Cut, 6.45, F1Y + H1 - 0.06, 4.34, 2.85, 2.95, 0);
  addBlind('kitchen', l1Cut, 7.84, F1Y + H1 - 0.06, 2.1, 4.4, 2.95, Math.PI / 2);

  // --- LIVING LOUNGE FURNISHINGS & APPLIANCES ---
  {
    const lv = new THREE.Group();
    // Feature Media & Fireplace Wall on North Wall (z = -4.28, x = -4.9)
    addBox(lv, 4.8, 3.15, 0.16, materials.cedarSlat, -4.9, F1Y + 1.57, -4.3);
    addBox(lv, 4.2, 0.44, 0.62, materials.travertine, -4.9, F1Y + 0.22, -4.05); // Floating hearth bench

    // Linear Hearth Fireplace recess + animated 3D flame shader
    addBox(lv, 2.1, 0.46, 0.3, materials.accentCharcoal, -4.9, F1Y + 0.68, -4.18);
    const emberMat = new THREE.MeshStandardMaterial({ color: 0x261a14, emissive: 0xff5200, emissiveIntensity: 1.5 });
    addBox(lv, 1.86, 0.06, 0.2, emberMat, -4.9, F1Y + 0.5, -4.12, false, false);
    const fpFlame = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.42), refs.fireMatLiving);
    fpFlame.position.set(-4.9, F1Y + 0.68, -4.06);
    lv.add(fpFlame);
    const fpLight = new THREE.PointLight(0xff6b1a, 3.2, 7.5, 1.8);
    fpLight.position.set(-4.9, F1Y + 0.85, -3.5);
    lv.add(fpLight);
    refs.appliances.fireplace = { light: fpLight, emberMat, fireMat: refs.fireMatLiving };

    // 75" Wall-Mounted 4K OLED Smart TV + Soundbar
    addBox(lv, 2.24, 1.28, 0.06, materials.darkBronze, -4.9, F1Y + 1.88, -4.18);
    const livingTvScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 1.18), materials.tvScreenOn);
    livingTvScreen.position.set(-4.9, F1Y + 1.88, -4.14);
    lv.add(livingTvScreen);
    const tvGlow = new THREE.PointLight(0x88b4e8, 1.4, 5.5, 2.0);
    tvGlow.position.set(-4.9, F1Y + 1.85, -3.5);
    lv.add(tvGlow);
    refs.appliances.livingTv = { screen: livingTvScreen, light: tvGlow };

    // Spatial Soundbar with subtle status LED
    addBox(lv, 1.45, 0.09, 0.12, materials.accentCharcoal, -4.9, F1Y + 1.12, -4.12);
    const sbLed = new THREE.MeshBasicMaterial({ color: 0x5ec2d6 });
    addBox(lv, 0.36, 0.018, 0.02, sbLed, -4.9, F1Y + 1.12, -4.05, false, false);
    refs.appliances.soundbar = { ledMat: sbLed };

    // Woven Area Rug
    addBox(lv, 4.6, 0.025, 4.0, materials.rug, -4.9, F1Y + 0.04, 0.45, false, true);

    // L-Shaped Luxury Bouclé Sectional Sofa
    addBox(lv, 3.8, 0.36, 1.02, materials.boucleCream, -4.9, F1Y + 0.24, 1.65); // Main seat
    addBox(lv, 3.8, 0.56, 0.24, materials.boucleCream, -4.9, F1Y + 0.62, 2.08); // Backrest
    addBox(lv, 1.05, 0.36, 2.35, materials.boucleCream, -6.28, F1Y + 0.24, 0.55); // Chaise L-wing
    addBox(lv, 0.24, 0.56, 2.35, materials.boucleCream, -6.72, F1Y + 0.62, 0.55); // Left armrest/back
    // Accent Throw Pillows
    const p1 = addBox(lv, 0.44, 0.42, 0.16, materials.cognacLeather, -3.45, F1Y + 0.58, 1.82);
    p1.rotation.z = 0.12;
    const p2 = addBox(lv, 0.44, 0.42, 0.16, materials.linenSage, -5.85, F1Y + 0.58, 1.82);
    p2.rotation.z = -0.14;
    const p3 = addBox(lv, 0.16, 0.4, 0.44, materials.linenSlate, -6.42, F1Y + 0.56, 0.0);

    // Walnut & Travertine Coffee Table
    addBox(lv, 1.75, 0.09, 0.96, materials.travertine, -4.75, F1Y + 0.42, -0.35);
    addBox(lv, 1.35, 0.32, 0.65, materials.walnutWood, -4.75, F1Y + 0.2, -0.35);
    // Decorative Ceramic Bowl + Art Book on coffee table
    addCyl(lv, 0.18, 0.11, 0.09, 16, materials.ceramicWhite, -4.35, F1Y + 0.51, -0.32);
    addBox(lv, 0.36, 0.04, 0.26, materials.accentCharcoal, -5.1, F1Y + 0.48, -0.4);

    // Sculptural Arc Floor Lamp
    const livingEmissive = registerEmissive('living');
    addCyl(lv, 0.24, 0.26, 0.05, 16, materials.travertine, -6.95, F1Y + 0.04, 2.35);
    addCyl(lv, 0.025, 0.025, 2.25, 8, materials.brushedBrass, -6.95, F1Y + 1.15, 2.35);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), livingEmissive);
    globe.position.set(-6.55, F1Y + 2.25, 2.05);
    lv.add(globe);

    // Recessed Architectural Ceiling Downlights (Living)
    [[-6.2, -1.6], [-3.6, -1.6], [-6.2, 1.8], [-3.6, 1.8]].forEach(([dx, dz]) => {
      addCyl(lv, 0.11, 0.11, 0.03, 14, livingEmissive, dx, F1Y + H1 - 0.04, dz, false, false);
    });
    addRoomLight('living', lv, -4.9, F1Y + H1 - 0.35, 0.3, 13.5, 8.5);

    // Indoor Fiddle-Leaf Fig Tree in Sculpted Ceramic Planter
    addCyl(lv, 0.26, 0.2, 0.5, 14, materials.ceramicWhite, -7.15, F1Y + 0.26, -3.55);
    addCyl(lv, 0.04, 0.05, 1.1, 8, materials.bark, -7.15, F1Y + 0.88, -3.55);
    const figTop = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), materials.foliageDeep);
    figTop.position.set(-7.15, F1Y + 1.52, -3.55);
    lv.add(figTop);

    l1.add(lv);
  }

  // --- GRAND FOYER & FLOATING ARCHITECTURAL STAIRCASE ---
  {
    const fy = new THREE.Group();
    // Floating Open-Riser Oak Staircase ascending from South-East to North-East (x = 1.1, y = 0.25 -> 3.80)
    const steps = 15;
    for (let i = 0; i < steps; i++) {
      const sy = F1Y + 0.22 + i * ((3.8 - F1Y) / steps);
      const sz = 2.6 - i * 0.34;
      addBox(fy, 1.24, 0.08, 0.32, materials.warmOakWood, 1.05, sy, sz);
    }
    // Steel center stringer beam
    const stringer = addBox(fy, 0.14, 0.24, 6.2, materials.darkBronze, 1.05, F1Y + 1.75, 0.15);
    stringer.rotation.x = 0.59;
    // Frameless Glass Stair Balustrade
    const stairGlass = addBox(fy, 0.04, 0.95, 5.4, materials.railingGlass, 0.42, F1Y + 2.2, 0.15, false, false);
    stairGlass.rotation.x = 0.59;

    // Entry Console Table + Sculpture + Framed Artwork on West partition wall (x = -1.6)
    addBox(fy, 0.42, 0.78, 1.55, materials.walnutWood, -1.45, F1Y + 0.39, -2.5);
    const sculp = new THREE.Mesh(new THREE.TorusKnotGeometry(0.14, 0.045, 48, 8), materials.brushedBrass);
    sculp.position.set(-1.45, F1Y + 0.98, -2.5);
    fy.add(sculp);
    // Framed Art 1
    addBox(fy, 0.05, 1.15, 0.92, materials.darkBronze, -1.66, F1Y + 1.75, -2.5);
    const art1 = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.06), materials.art1);
    art1.rotation.y = Math.PI / 2;
    art1.position.set(-1.63, F1Y + 1.75, -2.5);
    fy.add(art1);

    // Sculptural Drop Chandelier in Double-Height Stair Atrium
    const foyerEmissive = registerEmissive('foyer');
    addCyl(fy, 0.015, 0.015, 1.8, 6, materials.brushedBrass, -0.25, F1Y + 3.8, -0.5, false, false);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.032, 10, 32), foyerEmissive);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.set(-0.25, F1Y + 2.95, -0.5);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.026, 10, 28), foyerEmissive);
    ring2.rotation.x = Math.PI / 2 + 0.25;
    ring2.position.set(-0.25, F1Y + 2.6, -0.5);
    fy.add(ring1, ring2);
    addRoomLight('foyer', fy, -0.2, F1Y + 2.85, -0.7, 11.5, 6.5);

    l1.add(fy);
  }

  // --- CHEF'S KITCHEN & DINING ---
  {
    const kt = new THREE.Group();
    // North Full-Height Cabinetry Wall (z = -0.35, x: 2.1..7.8) + Honed Marble Backsplash
    addBox(kt, 5.7, 0.9, 0.65, materials.accentCharcoal, 4.95, F1Y + 0.45, -0.28);
    addBox(kt, 5.7, 0.06, 0.68, materials.marbleCounter, 4.95, F1Y + 0.93, -0.27);
    addBox(kt, 5.65, 1.05, 0.04, materials.marbleCounter, 4.95, F1Y + 1.48, -0.58);
    addBox(kt, 5.7, 0.85, 0.42, materials.walnutWood, 4.95, F1Y + 2.45, -0.38);
    // Undermount Sink & Brushed Brass Faucet on Marble Island (x = 4.78, z = 1.42)
    addBox(kt, 0.52, 0.03, 0.38, materials.accentCharcoal, 4.78, F1Y + 0.93, 1.42);
    addCyl(kt, 0.018, 0.022, 0.3, 8, materials.brushedBrass, 4.78, F1Y + 1.08, 1.2);
    addBox(kt, 0.035, 0.03, 0.16, materials.brushedBrass, 4.78, F1Y + 1.22, 1.28);

    // Stainless Smart French-Door Refrigerator (x = 2.65, z = -0.25)
    addBox(kt, 1.05, 2.25, 0.72, materials.brushedSteel, 2.65, F1Y + 1.13, -0.22);
    addBox(kt, 0.02, 2.22, 0.03, materials.darkBronze, 2.65, F1Y + 1.13, 0.15);
    const fridgeLed = new THREE.MeshBasicMaterial({ color: 0x5ec2d6 });
    addBox(kt, 0.22, 0.34, 0.02, fridgeLed, 2.9, F1Y + 1.48, 0.15, false, false);
    refs.appliances.fridge = { ledMat: fridgeLed };

    // Built-In Steam Convection Oven (x = 4.35, z = -0.22)
    addBox(kt, 0.84, 0.72, 0.68, materials.darkBronze, 4.35, F1Y + 0.54, -0.24);
    const ovenGlassMat = new THREE.MeshStandardMaterial({ color: 0x1a1412, emissive: 0xff8a2b, emissiveIntensity: 1.4, roughness: 0.15 });
    addBox(kt, 0.66, 0.42, 0.04, ovenGlassMat, 4.35, F1Y + 0.54, 0.11, false, false);
    refs.appliances.oven = { glassMat: ovenGlassMat };

    // Barista Espresso Hub (x = 6.0, z = -0.25)
    addBox(kt, 0.46, 0.44, 0.36, materials.brushedSteel, 6.0, F1Y + 1.18, -0.25);
    const espLed = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    addBox(kt, 0.12, 0.04, 0.03, espLed, 6.0, F1Y + 1.32, -0.06, false, false);
    refs.appliances.espresso = { ledMat: espLed };

    // Waterfall Calacatta Marble Kitchen Island (x = 3.9, z = 1.45, 2.55 x 0.98)
    addBox(kt, 2.55, 0.92, 0.98, materials.marbleCounter, 3.9, F1Y + 0.46, 1.45);
    addBox(kt, 2.38, 0.84, 0.86, materials.walnutWood, 3.9, F1Y + 0.42, 1.44);

    // 4-Zone Flush Black Induction Cooktop + Glowing Induction Rings
    addBox(kt, 0.88, 0.025, 0.56, materials.accentCharcoal, 3.85, F1Y + 0.935, 1.42);
    const burnerMat = new THREE.MeshBasicMaterial({ color: 0xff3b14, transparent: true, opacity: 0.0 });
    [[-0.22, -0.13], [0.22, -0.13], [-0.22, 0.13], [0.22, 0.13]].forEach(([bx, bz]) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.095, 20), burnerMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(3.85 + bx, F1Y + 0.952, 1.42 + bz);
      kt.add(ring);
    });
    refs.appliances.cooktop = { burnerMat };

    // 3 Cognac Leather Bar Stools along Island South edge
    [3.15, 3.9, 4.65].forEach((sx) => {
      addCyl(kt, 0.03, 0.03, 0.65, 8, materials.darkBronze, sx, F1Y + 0.33, 2.15);
      addCyl(kt, 0.2, 0.18, 0.08, 16, materials.cognacLeather, sx, F1Y + 0.68, 2.15);
      addBox(kt, 0.34, 0.22, 0.07, materials.cognacLeather, sx, F1Y + 0.8, 2.31);
    });

    // 6-Seat Sculpted Oak Dining Table (East Kitchen Dining: x = 6.55, z = 2.05)
    addBox(kt, 1.18, 0.07, 2.25, materials.warmOakWood, 6.55, F1Y + 0.76, 2.05);
    addBox(kt, 0.12, 0.74, 0.72, materials.darkBronze, 6.55, F1Y + 0.37, 1.35);
    addBox(kt, 0.12, 0.74, 0.72, materials.darkBronze, 6.55, F1Y + 0.37, 2.75);
    // Dining Chairs (3 West, 3 East)
    [1.35, 2.05, 2.75].forEach((cz) => {
      [-0.72, 0.72].forEach((dx) => {
        const cx = 6.55 + dx;
        addBox(kt, 0.44, 0.06, 0.44, materials.boucleCream, cx, F1Y + 0.46, cz);
        addBox(kt, 0.06, 0.42, 0.44, materials.walnutWood, cx + Math.sign(dx) * 0.2, F1Y + 0.67, cz);
        addCyl(kt, 0.02, 0.02, 0.45, 6, materials.darkBronze, cx, F1Y + 0.22, cz);
      });
    });

    // Sculptural Brass Linear Pendant Chandelier over Island & Dining
    const kitchenEmissive = registerEmissive('kitchen');
    addBox(kt, 2.1, 0.06, 0.08, materials.brushedBrass, 3.9, F1Y + 2.35, 1.45);
    addBox(kt, 2.0, 0.04, 0.05, kitchenEmissive, 3.9, F1Y + 2.31, 1.45, false, false);
    addBox(kt, 0.08, 0.06, 1.85, materials.brushedBrass, 6.55, F1Y + 2.38, 2.05);
    addBox(kt, 0.05, 0.04, 1.78, kitchenEmissive, 6.55, F1Y + 2.34, 2.05, false, false);
    addRoomLight('kitchen', kt, 5.1, F1Y + H1 - 0.35, 1.75, 12.5, 8.0);

    l1.add(kt);
  }

  // --- EV GARAGE & HOME ENERGY HUB ---
  {
    const gr = new THREE.Group();
    // Sleek Modern Electric Vehicle (x = 4.95, z = -2.6, facing West)
    const ev = new THREE.Group();
    ev.position.set(4.95, F1Y, -2.6);
    // Sculpted lower body
    addBox(ev, 4.15, 0.56, 1.82, materials.evPaint, 0, 0.52, 0);
    // Sleek coupe cabin greenhouse
    addBox(ev, 2.15, 0.48, 1.54, materials.evGlass, 0.15, 0.98, 0);
    addBox(ev, 1.65, 0.07, 1.46, materials.evPaint, 0.18, 1.24, 0);
    // Front & rear LED light bars
    const evHeadMat = new THREE.MeshBasicMaterial({ color: 0xdff6ff });
    const evTailMat = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
    addBox(ev, 0.05, 0.07, 1.64, evHeadMat, -2.07, 0.62, 0, false, false);
    addBox(ev, 0.05, 0.07, 1.64, evTailMat, 2.07, 0.65, 0, false, false);
    // 4 Alloy Wheels
    [[-1.32, 0.9], [-1.32, -0.9], [1.32, 0.9], [1.32, -0.9]].forEach(([wx, wz]) => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 18), materials.blackLeather);
      tire.rotation.x = Math.PI / 2;
      tire.position.set(wx, 0.34, wz);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.24, 14), materials.brushedSteel);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(wx, 0.34, wz);
      ev.add(tire, rim);
    });
    gr.add(ev);

    // Wallbox EV Charger on North Garage Wall (x = 3.7, z = -4.32)
    addBox(gr, 0.36, 0.56, 0.15, materials.ceramicWhite, 3.7, F1Y + 1.35, -4.32);
    const evLedMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    addBox(gr, 0.06, 0.36, 0.17, evLedMat, 3.7, F1Y + 1.35, -4.32, false, false);
    // Curved EV Charging Cable from Wallbox to EV charge port
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.7, F1Y + 1.08, -4.24),
      new THREE.Vector3(3.65, F1Y + 0.52, -3.9),
      new THREE.Vector3(3.75, F1Y + 0.65, -3.52),
    ]);
    const cableMesh = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 18, 0.025, 8, false), materials.darkBronze);
    gr.add(cableMesh);
    // Animated energy pulse beads moving along charging cable!
    for (let i = 0; i < 4; i++) {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), evLedMat);
      gr.add(bead);
      refs.evCablePulses.push({ mesh: bead, curve: cableCurve, phase: i * 0.25 });
    }
    const evLight = new THREE.PointLight(0x34d399, 1.5, 4.5, 2.0);
    evLight.position.set(3.7, F1Y + 1.35, -3.8);
    gr.add(evLight);
    refs.appliances.evCharger = { ledMat: evLedMat, light: evLight };

    // Home Battery Wall (Powerwall unit at x = 2.65, z = -4.32)
    addBox(gr, 0.72, 1.18, 0.16, materials.ceramicWhite, 2.65, F1Y + 1.25, -4.32);
    const batBarMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    addBox(gr, 0.04, 0.78, 0.18, batBarMat, 2.98, F1Y + 1.25, -4.32, false, false);
    refs.batteryLedMat = batBarMat;

    // Garage Linear LED Fixture
    const garageEmissive = registerEmissive('garage', 0xeaf4ff);
    addBox(gr, 2.8, 0.05, 0.16, garageEmissive, 4.9, F1Y + H1 - 0.06, -2.6, false, false);
    addRoomLight('garage', gr, 4.9, F1Y + H1 - 0.35, -2.6, 10, 5.5);

    l1.add(gr);
  }

  // =========================================================================
  // 3. UPPER FLOOR — LEVEL 2 (y = 3.80 floor, y = 6.90 ceiling)
  // =========================================================================
  const l2 = layers.level2;
  const l2Cut = layers.level2Cutaway;
  const F2Y = 3.8;
  const H2 = 3.1;
  const W2Mid = F2Y + H2 / 2;

  // Cantilevered Structural Slab (x: -8.6..+7.6, z: -4.5..+4.1) WITH Stairwell Void Cutout (x: -1.6..+1.7, z: -2.9..+2.8)
  // West slab (Master + Bath)
  addBox(l2, 7.0, 0.32, 8.7, materials.travertine, -5.1, 3.64, -0.2);
  // East slab (Office + Guest)
  addBox(l2, 6.0, 0.32, 8.7, materials.travertine, 4.65, 3.64, -0.2);
  // Center North bridge & South bridge around Stair Atrium
  addBox(l2, 3.5, 0.32, 2.0, materials.travertine, 0.05, 3.64, -3.55);
  addBox(l2, 3.5, 0.32, 1.5, materials.travertine, 0.05, 3.64, 3.4);

  // Cantilevered Master Balcony Deck (x: -8.6..-1.7, z: +4.1..+5.7) + Frameless Glass Balustrade + Warm Soffit Downlights
  addBox(l2, 6.9, 0.24, 1.65, materials.paver, -5.15, 3.68, 4.9);
  [-7.6, -5.8, -4.0, -2.4].forEach((sx) => {
    addCyl(l2, 0.09, 0.09, 0.03, 12, terraceLightMat, sx, 3.55, 5.25, false, false);
  });
  addBox(l2, 6.86, 1.02, 0.05, materials.railingGlass, -5.15, 4.31, 5.68, false, false);
  addBox(l2, 0.05, 1.02, 1.6, materials.railingGlass, -8.56, 4.31, 4.88, false, false);
  addBox(l2, 0.05, 1.02, 1.6, materials.railingGlass, -1.74, 4.31, 4.88, false, false);
  // Bronze handrail cap
  addBox(l2, 6.9, 0.045, 0.06, materials.darkBronze, -5.15, 4.82, 5.68);
  // Upper Stairwell Gallery Glass Railing
  addBox(l2, 0.04, 1.0, 5.2, materials.railingGlass, -1.65, F2Y + 0.5, 0.05, false, false);
  addBox(l2, 3.3, 1.0, 0.04, materials.railingGlass, 0.0, F2Y + 0.5, 2.65, false, false);

  // Upper Floor Room Finishes
  addBox(l2, 6.7, 0.03, 5.2, materials.oakFloor, -5.15, F2Y + 0.015, 1.4, false, true);    // Master
  addBox(l2, 6.7, 0.03, 3.3, materials.marbleFloor, -5.15, F2Y + 0.015, -2.85, false, true); // Spa Bath
  addBox(l2, 5.7, 0.03, 4.6, materials.oakFloor, 4.65, F2Y + 0.015, 1.7, false, true);      // Study
  addBox(l2, 5.7, 0.03, 3.9, materials.oakFloor, 4.65, F2Y + 0.015, -2.55, false, true);    // Guest

  // Interior Partitions (Level 2)
  addBox(l2, 6.7, H2, 0.2, materials.interiorWall, -5.15, W2Mid, -1.2);  // Master / Bath
  addBox(l2, 0.2, H2, 8.5, materials.interiorWall, -1.8, W2Mid, -0.25);  // West wing / Hall
  addBox(l2, 0.2, H2, 8.5, materials.interiorWall, 1.8, W2Mid, -0.25);   // East wing / Hall
  addBox(l2, 5.7, H2, 0.2, materials.interiorWall, 4.65, W2Mid, -0.6);   // Study / Guest

  // Upper Floor Exterior Architectural Envelope (Cutaway-responsive!)
  // North Solid Cladding Wall (z = -4.5) with sleek horizontal ribbon windows
  addBox(l2, 16.0, 1.25, 0.26, materials.stuccoWhite, -0.5, F2Y + 0.62, -4.5);
  addBox(l2, 16.0, 0.72, 0.26, materials.stuccoWhite, -0.5, F2Y + H2 - 0.36, -4.5);
  addBox(l2, 15.8, 1.15, 0.06, materials.architecturalGlass, -0.5, F2Y + 1.82, -4.48, false, false);

  // West Cantilevered Cedar Cladding Wall (x = -8.5) — Dramatic architectural massing!
  addBox(l2Cut, 0.28, H2, 3.4, materials.cedarSlat, -8.5, W2Mid, -2.8); // Solid Spa Bath privacy wall
  addBox(l2Cut, 0.28, H2, 1.6, materials.cedarSlat, -8.5, W2Mid, 3.2);  // Architectural corner pier
  addBox(l2Cut, 0.06, H2 - 0.15, 3.6, materials.architecturalGlass, -8.46, W2Mid, 0.65, false, false);

  // East Exterior Architectural Wall (x = +7.5)
  addBox(l2Cut, 0.28, H2, 3.9, materials.travertine, 7.5, W2Mid, -2.55);
  addBox(l2Cut, 0.06, H2 - 0.15, 4.5, materials.architecturalGlass, 7.46, W2Mid, 1.75, false, false);

  // South Panoramic Glass Facades (Level 2: Master, Atrium, Study)
  addBox(l2Cut, 3.7, H2 - 0.12, 0.06, materials.architecturalGlass, -6.55, W2Mid, 4.0, false, false); // Master left
  addBox(l2Cut, 3.6, H2 - 0.12, 0.06, materials.architecturalGlass, 0.0, W2Mid, 4.0, false, false);   // Atrium South
  addBox(l2Cut, 5.7, H2 - 0.12, 0.06, materials.architecturalGlass, 4.65, W2Mid, 4.0, false, false);  // Study South
  [-8.46, -4.7, -1.8, 1.8, 4.65, 7.46].forEach((mx) => addBox(l2Cut, 0.12, H2, 0.12, materials.darkBronze, mx, W2Mid, 4.0));

  // Exterior Facade Architectural Wall-Wash Sconces (connected to Terrace lighting!)
  [[-8.66, 4.8, -2.8], [-8.66, 4.8, 3.2], [7.66, 4.8, -2.6]].forEach(([sx, sy, sz]) => {
    addBox(l2Cut, 0.1, 0.36, 0.12, materials.darkBronze, sx, sy, sz);
    addBox(l2Cut, 0.08, 0.05, 0.1, terraceLightMat, sx, sy + 0.18, sz, false, false);
    addBox(l2Cut, 0.08, 0.05, 0.1, terraceLightMat, sx, sy - 0.18, sz, false, false);
  });

  // 4. Interactive Master Balcony Sliding Door (x: -4.7..-1.9, z = 4.0)
  {
    const panel = new THREE.Group();
    panel.position.set(-3.3, F2Y, 3.96);
    addBox(panel, 2.75, 2.85, 0.05, materials.architecturalGlass, 0, 1.43, 0, false, false);
    addBox(panel, 2.8, 0.08, 0.08, materials.darkBronze, 0, 2.86, 0);
    addBox(panel, 2.8, 0.08, 0.08, materials.darkBronze, 0, 0.04, 0);
    addBox(panel, 0.08, 2.88, 0.08, materials.darkBronze, -1.38, 1.43, 0);
    addBox(panel, 0.08, 2.88, 0.08, materials.darkBronze, 1.38, 1.43, 0);
    const lockLedMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    addBox(panel, 0.06, 0.12, 0.11, lockLedMat, 1.28, 1.15, 0, false, false);
    l2Cut.add(panel);
    refs.doors.balconyDoor = { type: 'slideX', group: panel, baseX: -3.3, slideOffset: -2.3, lockLedMat, currentVal: 0 };
  }

  // --- LEVEL 2 MOTORIZED BLINDS ---
  addBlind('master', l2Cut, -6.55, F2Y + H2 - 0.06, 3.88, 3.6, 2.85, 0);
  addBlind('master', l2Cut, -8.34, F2Y + H2 - 0.06, 0.65, 3.5, 2.85, Math.PI / 2);
  addBlind('bath', l2, -5.15, F2Y + 2.42, -4.34, 5.2, 1.15, 0);
  addBlind('office', l2Cut, 4.65, F2Y + H2 - 0.06, 3.88, 5.5, 2.85, 0);
  addBlind('office', l2Cut, 7.34, F2Y + H2 - 0.06, 1.75, 4.3, 2.85, Math.PI / 2);
  addBlind('guest', l2, 4.65, F2Y + 2.42, -4.34, 4.8, 1.15, 0);

  // --- MASTER SUITE FURNISHINGS & APPLIANCES ---
  {
    const ms = new THREE.Group();
    const masterEmissive = registerEmissive('master');

    // Area Rug
    addBox(ms, 3.8, 0.025, 3.2, materials.rug, -5.7, F2Y + 0.04, 1.35, false, true);

    // King Platform Bed (head against North partition z = -1.0, facing South balcony panorama!)
    addBox(ms, 2.25, 0.34, 2.35, materials.walnutWood, -5.3, F2Y + 0.18, 0.25);
    addBox(ms, 2.08, 0.28, 2.15, materials.boucleCream, -5.3, F2Y + 0.48, 0.28);
    // Layered Duvet Throw
    addBox(ms, 2.12, 0.14, 1.45, materials.linenSlate, -5.3, F2Y + 0.59, 0.65);
    // Pillows
    addBox(ms, 0.85, 0.18, 0.42, materials.ceramicWhite, -5.8, F2Y + 0.68, -0.52);
    addBox(ms, 0.85, 0.18, 0.42, materials.ceramicWhite, -4.8, F2Y + 0.68, -0.52);
    // Architectural Upholstered Headboard + Glowing Warm Cove Strip
    addBox(ms, 3.3, 1.25, 0.14, materials.cedarSlat, -5.3, F2Y + 0.72, -1.02);
    addBox(ms, 3.18, 0.05, 0.06, masterEmissive, -5.3, F2Y + 1.36, -1.0, false, false);

    // Dual Floating Nightstands & Glowing Globe Table Lamps
    [-6.72, -3.88].forEach((nx) => {
      addBox(ms, 0.56, 0.26, 0.44, materials.walnutWood, nx, F2Y + 0.36, -0.78);
      addCyl(ms, 0.06, 0.08, 0.16, 12, materials.brushedBrass, nx, F2Y + 0.57, -0.78);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), masterEmissive);
      lamp.position.set(nx, F2Y + 0.74, -0.78);
      ms.add(lamp);
    });

    // Wall-mounted Suite OLED Frame TV on East Master wall (x = -1.96, z = 1.4)
    addBox(ms, 0.06, 0.96, 1.56, materials.darkBronze, -1.96, F2Y + 1.58, 1.4);
    const masterTvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.88), materials.tvScreenOff);
    masterTvScreen.rotation.y = -Math.PI / 2;
    masterTvScreen.position.set(-2.0, F2Y + 1.58, 1.4);
    ms.add(masterTvScreen);
    refs.appliances.masterTv = { screen: masterTvScreen };

    // Animated 3D Architectural Ceiling Fan (Master Suite)
    const fanGroup = new THREE.Group();
    fanGroup.position.set(-5.3, F2Y + H2 - 0.28, 1.1);
    addCyl(fanGroup, 0.04, 0.04, 0.32, 10, materials.darkBronze, 0, 0.14, 0);
    addCyl(fanGroup, 0.16, 0.14, 0.1, 14, materials.darkBronze, 0, -0.02, 0);
    const fanBlades = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.y = (i * Math.PI * 2) / 3;
      const blade = addBox(bladePivot, 0.92, 0.024, 0.16, materials.walnutWood, 0.54, -0.02, 0);
      blade.rotation.x = 0.12;
      fanBlades.add(bladePivot);
    }
    fanGroup.add(fanBlades);
    ms.add(fanGroup);
    refs.appliances.masterFan = { blades: fanBlades, speedVal: 1.5 };

    // Balcony Designer Accent Chairs + Side Table
    [-7.1, -5.5].forEach((bx) => {
      addBox(ms, 0.68, 0.1, 0.66, materials.walnutWood, bx, F2Y + 0.28, 4.95);
      addBox(ms, 0.62, 0.1, 0.6, materials.boucleCream, bx, F2Y + 0.37, 4.95);
      const bk = addBox(ms, 0.62, 0.42, 0.1, materials.boucleCream, bx, F2Y + 0.56, 4.66);
      bk.rotation.x = -0.18;
      [[-0.28, -0.26], [0.28, -0.26], [-0.28, 0.26], [0.28, 0.26]].forEach(([lx, lz]) => {
        addCyl(ms, 0.02, 0.02, 0.28, 6, materials.darkBronze, bx + lx, F2Y + 0.14, 4.95 + lz);
      });
    });
    addCyl(ms, 0.24, 0.2, 0.42, 14, materials.travertine, -6.3, F2Y + 0.21, 5.05);

    addRoomLight('master', ms, -5.3, F2Y + H2 - 0.38, 1.15, 11.5, 7.0);
    l2.add(ms);
  }

  // --- SPA BATHROOM FURNISHINGS & APPLIANCES ---
  {
    const bt = new THREE.Group();
    const bathEmissive = registerEmissive('bath', 0xfff0d8);

    // Sculptural Freestanding Stone Soaking Tub (x = -6.7, z = -2.9)
    const tubOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.78, 0.64, 24), materials.ceramicWhite);
    tubOuter.scale.set(1.25, 1, 0.68);
    tubOuter.position.set(-6.75, F2Y + 0.34, -2.95);
    tubOuter.castShadow = true;
    bt.add(tubOuter);
    // Warm bath water surface inside tub
    const tubWaterMat = new THREE.MeshPhysicalMaterial({ color: 0x6dd5e8, roughness: 0.1, transparent: true, opacity: 0.78 });
    const tubWater = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.04, 22), tubWaterMat);
    tubWater.scale.set(1.22, 1, 0.64);
    tubWater.position.set(-6.75, F2Y + 0.62, -2.95);
    bt.add(tubWater);
    // Rising 3D Steam Puffs (animated when Spa Tub is active!)
    for (let i = 0; i < 6; i++) {
      const puffMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false });
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.18 + (i % 3) * 0.07, 10, 8), puffMat);
      puff.position.set(-6.75 + (i - 2.5) * 0.25, F2Y + 0.8 + i * 0.14, -2.95);
      bt.add(puff);
      refs.steamPuffs.push({ mesh: puff, mat: puffMat, baseX: -6.75 + (i - 2.5) * 0.26, baseZ: -2.95 + ((i % 2) - 0.5) * 0.3, phase: i * 1.1 });
    }
    refs.appliances.spaTub = { water: tubWater, waterMat: tubWaterMat };

    // Floating Walnut Double Vanity (against South Bath wall z = -1.48) + Backlit Oval LED Mirrors
    addBox(bt, 2.3, 0.48, 0.54, materials.walnutWood, -4.65, F2Y + 0.64, -1.55);
    addBox(bt, 2.34, 0.06, 0.58, materials.marbleCounter, -4.65, F2Y + 0.9, -1.55);
    const mirrorHaloMat = new THREE.MeshBasicMaterial({ color: 0xfff2dc });
    [-5.25, -4.05].forEach((vx) => {
      addCyl(bt, 0.22, 0.17, 0.14, 16, materials.ceramicWhite, vx, F2Y + 0.99, -1.55);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 10, 28), mirrorHaloMat);
      halo.position.set(vx, F2Y + 1.66, -1.34);
      const mirrorGlass = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), materials.brushedSteel);
      mirrorGlass.rotation.y = Math.PI;
      mirrorGlass.position.set(vx, F2Y + 1.66, -1.35);
      bt.add(halo, mirrorGlass);
    });
    refs.appliances.vanityMirror = { haloMat: mirrorHaloMat };

    // Frameless Glass Walk-In Rain Shower (East Bath corner x = -2.6, z = -3.4)
    addBox(bt, 0.04, 2.25, 1.9, materials.railingGlass, -3.35, F2Y + 1.14, -3.45, false, false);
    addBox(bt, 0.36, 0.04, 0.36, materials.brushedBrass, -2.55, F2Y + 2.48, -3.55);

    // Recessed Spa Ceiling Lights
    addCyl(bt, 0.11, 0.11, 0.03, 14, bathEmissive, -6.5, F2Y + H2 - 0.04, -2.9, false, false);
    addCyl(bt, 0.11, 0.11, 0.03, 14, bathEmissive, -4.4, F2Y + H2 - 0.04, -2.5, false, false);
    addRoomLight('bath', bt, -5.1, F2Y + H2 - 0.35, -2.8, 10, 6.2);
    l2.add(bt);
  }

  // --- EXECUTIVE STUDY / HOME OFFICE ---
  {
    const of = new THREE.Group();
    const officeEmissive = registerEmissive('office', 0xfff6e8);

    // Full-Height Architectural Bookshelf along North Partition (z = -0.34, x = 4.6)
    addBox(of, 3.8, 2.65, 0.38, materials.walnutWood, 4.6, F2Y + 1.33, -0.34);
    const bookColors = [0x2d3a4b, 0x9b5a3a, 0xd6cfc2, 0x3f5e4d, 0x7c3b36, 0x4b5563];
    for (let row = 0; row < 4; row++) {
      const sy = F2Y + 0.52 + row * 0.58;
      // Glowing architectural shelf LED strip
      addBox(of, 3.6, 0.025, 0.04, officeEmissive, 4.6, sy + 0.44, -0.22, false, false);
      for (let b = 0; b < 9; b++) {
        const bm = new THREE.MeshStandardMaterial({ color: bookColors[(row * 5 + b) % bookColors.length], roughness: 0.72 });
        addBox(of, 0.14, 0.28 + ((b + row) % 3) * 0.05, 0.22, bm, 3.05 + b * 0.38, sy + 0.16, -0.32);
      }
    }

    // Cantilevered Walnut Executive Desk (x = 4.9, z = 1.85)
    addBox(of, 2.25, 0.08, 0.96, materials.walnutWood, 4.9, F2Y + 0.76, 1.85);
    addBox(of, 0.08, 0.74, 0.86, materials.darkBronze, 3.85, F2Y + 0.37, 1.85);
    addBox(of, 0.48, 0.74, 0.86, materials.accentCharcoal, 5.78, F2Y + 0.37, 1.85);

    // Dual 5K Ultrawide Curved Monitors (live canvas texture!)
    const monGroup = new THREE.Group();
    monGroup.position.set(4.85, F2Y + 1.15, 1.72);
    addBox(monGroup, 0.12, 0.38, 0.08, materials.brushedSteel, 0, -0.22, -0.05);
    addBox(monGroup, 1.38, 0.56, 0.05, materials.darkBronze, 0, 0.04, 0);
    const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.5), materials.monScreenOn);
    monScreen.position.set(0, 0.04, 0.032);
    monGroup.add(monScreen);
    of.add(monGroup);
    const wsLight = new THREE.PointLight(0x5ec2d6, 1.2, 4.2, 2.0);
    wsLight.position.set(4.85, F2Y + 1.2, 2.2);
    of.add(wsLight);
    refs.appliances.workstation = { screen: monScreen, light: wsLight };

    // Ergonomic Leather Task Chair
    addCyl(of, 0.04, 0.28, 0.46, 10, materials.darkBronze, 4.85, F2Y + 0.23, 2.68);
    addBox(of, 0.56, 0.1, 0.54, materials.blackLeather, 4.85, F2Y + 0.48, 2.68);
    addBox(of, 0.54, 0.72, 0.1, materials.blackLeather, 4.85, F2Y + 0.86, 2.92);

    // Articulated Brass Desk Lamp + Ceiling Linear Bar
    addCyl(of, 0.1, 0.1, 0.03, 12, materials.brushedBrass, 3.98, F2Y + 0.82, 1.62);
    addCyl(of, 0.02, 0.02, 0.52, 8, materials.brushedBrass, 3.98, F2Y + 1.06, 1.62);
    addBox(of, 0.32, 0.05, 0.09, officeEmissive, 4.1, F2Y + 1.32, 1.62, false, false);
    addBox(of, 2.4, 0.05, 0.1, officeEmissive, 4.85, F2Y + H2 - 0.06, 1.85, false, false);
    addRoomLight('office', of, 4.8, F2Y + H2 - 0.35, 1.75, 11, 7.2);
    l2.add(of);
  }

  // --- GUEST LOFT FURNISHINGS ---
  {
    const gs = new THREE.Group();
    const guestEmissive = registerEmissive('guest', 0xffe4bc);

    addBox(gs, 3.1, 0.025, 2.6, materials.rug, 4.9, F2Y + 0.04, -2.5, false, true);
    // Queen Minimalist Bed (head against East wall x = 7.25)
    addBox(gs, 2.15, 0.32, 1.75, materials.warmOakWood, 6.05, F2Y + 0.16, -2.55);
    addBox(gs, 2.02, 0.24, 1.65, materials.boucleCream, 6.02, F2Y + 0.42, -2.55);
    addBox(gs, 1.32, 0.13, 1.68, materials.linenSage, 5.65, F2Y + 0.52, -2.55);
    addBox(gs, 0.38, 0.16, 0.68, materials.ceramicWhite, 6.72, F2Y + 0.6, -2.92);
    addBox(gs, 0.38, 0.16, 0.68, materials.ceramicWhite, 6.72, F2Y + 0.6, -2.18);

    // Side Table + Ambient Smart Speaker with Glowing Ring
    addBox(gs, 0.46, 0.48, 0.46, materials.walnutWood, 6.75, F2Y + 0.24, -1.25);
    addCyl(gs, 0.09, 0.09, 0.22, 14, materials.accentCharcoal, 6.75, F2Y + 0.6, -1.25);
    const spkMat = new THREE.MeshBasicMaterial({ color: 0x5ec2d6 });
    const spkRing = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.012, 8, 20), spkMat);
    spkRing.rotation.x = Math.PI / 2;
    spkRing.position.set(6.75, F2Y + 0.71, -1.25);
    gs.add(spkRing);
    refs.appliances.guestSpeaker = { ledMat: spkMat };

    // Framed Artwork 2 & 3 on South Partition
    addBox(gs, 1.05, 1.25, 0.05, materials.darkBronze, 3.7, F2Y + 1.65, -0.74);
    const art2 = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.15), materials.art2);
    art2.rotation.y = Math.PI;
    art2.position.set(3.7, F2Y + 1.65, -0.78);
    gs.add(art2);

    addCyl(gs, 0.16, 0.16, 0.05, 16, guestEmissive, 4.9, F2Y + H2 - 0.05, -2.55, false, false);
    addRoomLight('guest', gs, 4.9, F2Y + H2 - 0.35, -2.55, 10, 6.0);
    l2.add(gs);
  }

  // =========================================================================
  // 4. FLAT ARCHITECTURAL ROOF, ATRIUM SKYLIGHT & 12-PANEL SOLAR PV ARRAY
  // =========================================================================
  const rf = layers.roof;
  const RY = 7.05;

  // Main Roof Deck Slabs around Central Atrium Skylight (x: -1.6..+1.6, z: -1.3..+1.9)
  addBox(rf, 7.2, 0.34, 9.2, materials.travertine, -5.2, RY, -0.2); // West roof overhang
  addBox(rf, 6.4, 0.34, 9.2, materials.travertine, 4.8, RY, -0.2);  // East roof
  addBox(rf, 3.6, 0.34, 3.4, materials.travertine, 0.0, RY, -3.1);  // North bridge roof
  addBox(rf, 3.6, 0.34, 2.7, materials.travertine, 0.0, RY, 3.05);  // South bridge roof
  // Roof Gravel Membrane
  addBox(rf, 6.8, 0.06, 8.6, materials.roofGravel, -5.2, RY + 0.18, -0.2, false, true);
  addBox(rf, 6.0, 0.06, 8.6, materials.roofGravel, 4.8, RY + 0.18, -0.2, false, true);

  // Architectural Parapet Coping Edges (Dark Bronze)
  addBox(rf, 16.9, 0.38, 0.22, materials.darkBronze, -0.4, RY + 0.34, -4.75);
  addBox(rf, 16.9, 0.38, 0.22, materials.darkBronze, -0.4, RY + 0.34, 4.35);
  addBox(rf, 0.22, 0.38, 9.2, materials.darkBronze, -8.75, RY + 0.34, -0.2);
  addBox(rf, 0.22, 0.38, 9.2, materials.darkBronze, 7.95, RY + 0.34, -0.2);

  // Recessed Central Atrium Skylight (x: -1.6..+1.6, z: -1.4..+1.7)
  addBox(rf, 3.2, 0.06, 3.1, materials.architecturalGlass, 0, RY + 0.22, 0.15, false, false);
  [-1.58, 0, 1.58].forEach((sx) => addBox(rf, 0.09, 0.14, 3.16, materials.darkBronze, sx, RY + 0.24, 0.15));
  [-1.4, 0.15, 1.7].forEach((sz) => addBox(rf, 3.24, 0.14, 0.09, materials.darkBronze, 0, RY + 0.24, sz));

  // 12-Panel Monocrystalline Rooftop Solar Array (East Roof Deck, angled south!)
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const px = 2.45 + col * 1.48;
      const pz = -2.85 + row * 2.1;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.05, 1.62), materials.solarPanel);
      panel.position.set(px, RY + 0.42, pz);
      panel.rotation.x = 0.28; // 16 deg south tilt
      panel.castShadow = true;
      rf.add(panel);
      // Aluminum rack strut
      addBox(rf, 0.06, 0.36, 0.06, materials.brushedSteel, px - 0.5, RY + 0.24, pz - 0.55);
      addBox(rf, 0.06, 0.36, 0.06, materials.brushedSteel, px + 0.5, RY + 0.24, pz - 0.55);
    }
  }

  // Low-Profile Dark Anodized Louvered Roof HVAC Mechanical Screen (West-North roof)
  addBox(rf, 1.55, 0.42, 0.95, materials.darkBronze, -6.4, RY + 0.36, -3.15);
  addBox(rf, 1.45, 0.44, 0.85, materials.accentCharcoal, -6.4, RY + 0.37, -3.15);

  // =========================================================================
  // 5. PHYSICAL 3D SECURITY CAMERAS + ARTICULATED HEADS + FOV CONES
  // =========================================================================
  CAMERA_FEEDS.forEach((camCfg) => {
    const camRoot = new THREE.Group();
    camRoot.position.set(...camCfg.mountPos);

    // Wall mount arm
    addCyl(camRoot, 0.04, 0.06, 0.14, 10, materials.darkBronze, 0, 0.06, 0, false, false);

    // Articulated Pan/Tilt Head
    const head = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.22), materials.ceramicWhite);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.06, 12), materials.accentCharcoal);
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.12;
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), ledMat);
    led.position.set(0.04, 0.035, 0.115);
    head.add(body, lens, led);

    // Translucent 3D FOV Vision Cone pointing forward along +Z of head
    const coneLen = 5.4;
    const coneRad = Math.tan(THREE.MathUtils.degToRad(camCfg.fov * 0.42)) * coneLen;
    const coneGeo = new THREE.ConeGeometry(coneRad, coneLen, 20, 1, true);
    coneGeo.translate(0, -coneLen / 2, 0);
    coneGeo.rotateX(-Math.PI / 2);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0x5ec2d6,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.z = 0.14;
    cone.visible = false;
    head.add(cone);

    camRoot.add(head);
    const parentLayer = camCfg.id === 'cam_living' ? l1 : gnd;
    parentLayer.add(camRoot);

    const basePos = new THREE.Vector3(...camCfg.mountPos);
    const baseLookAt = new THREE.Vector3(...camCfg.baseLookAt);
    head.lookAt(baseLookAt);

    refs.cameras[camCfg.id] = {
      root: camRoot,
      head,
      ledMat,
      cone,
      coneMat,
      basePos,
      baseLookAt,
    };
  });

  // =========================================================================
  // 6. INTERACTIVE ROOM HIT PLANES & SELECTION OUTLINES
  // =========================================================================
  ROOM_META.forEach((room) => {
    const hit = makeRoomHitMesh(room);
    const targetLayer = room.floor === 2 ? l2 : l1;
    targetLayer.add(hit);
    refs.hitMeshes.push(hit);

    const outline = makeRoomOutline(room);
    targetLayer.add(outline.line, outline.fill, outline.ring);
    refs.outlines[room.id] = outline;
  });

  // =========================================================================
  // 7. REAL-TIME SYNC FUNCTION (State -> 3D Visuals & Smooth Animations)
  // =========================================================================
  const poolColorMap = {
    aqua: { hex: 0x2de2e6, water: '#137a94' },
    warm: { hex: 0xffc87a, water: '#3a7a88' },
    sapphire: { hex: 0x3b82f6, water: '#0f4c8a' },
    sunset: { hex: 0xf97316, water: '#5e4c70' },
  };

  function syncVisuals(state, dt, elapsed, hoveredRoomId, nightFactor) {
    // 1. Update Room Lighting (Color Temp Kelvin + Brightness + Emissive Fixtures)
    for (const [roomId, room] of Object.entries(state.rooms)) {
      const target = refs.roomLights[roomId];
      if (!target) continue;
      const { r, g, b } = kelvinToRGB(room.kelvin);
      const col = new THREE.Color(r / 255, g / 255, b / 255);
      const power = room.lightOn ? room.brightness / 100 : 0;
      // Boost perceived warmth slightly at night so house glows like architectural photography
      const nightBoost = 1.0 + nightFactor * 0.45;

      if (target.pointLight) {
        target.pointLight.color.copy(col);
        target.pointLight.intensity = target.baseIntensity * power * nightBoost;
      }
      for (const mat of target.emissives) {
        mat.emissive.copy(col);
        mat.emissiveIntensity = room.lightOn ? 0.35 + power * 2.2 : 0.0;
        mat.color.setHex(room.lightOn ? 0xffffff : 0x555961);
      }
    }

    // 2. Smooth Motorized Blinds Animation
    for (const [roomId, room] of Object.entries(state.rooms)) {
      const list = refs.blinds[roomId];
      if (!list) continue;
      const targetDrop = Math.max(0.04, 1 - room.blinds / 100);
      for (const b of list) {
        b.currentDrop += (targetDrop - b.currentDrop) * Math.min(1, dt * 6.5);
        b.mesh.scale.y = b.currentDrop;
        b.bar.position.y = -0.08 - b.fullHeight * b.currentDrop;
      }
    }

    // 3. Smooth Doors & Locks Animation
    for (const [doorId, doorState] of Object.entries(state.doors)) {
      const d = refs.doors[doorId];
      if (!d) continue;
      const targetVal = doorState.open ? 1 : 0;
      d.currentVal += (targetVal - d.currentVal) * Math.min(1, dt * 5.2);

      if (d.type === 'pivot') {
        d.group.rotation.y = -d.currentVal * 1.38;
      } else if (d.type === 'slideX') {
        d.group.position.x = d.baseX + d.currentVal * d.slideOffset;
      } else if (d.type === 'garage') {
        // Garage sectional door rises smoothly and retracts cleanly inside ceiling
        d.group.position.y = d.baseY + d.currentVal * 2.15;
        d.group.rotation.z = d.currentVal * 1.48;
        d.group.position.x = 7.98 - d.currentVal * 1.15;
      }

      if (d.lockLedMat) {
        d.lockLedMat.color.setHex(doorState.locked ? 0x34d399 : 0xf59e0b);
      }
    }

    // 4. Interactive Appliances Visuals & Animations
    const a = state.appliances;
    // Living OLED TV
    if (refs.appliances.livingTv) {
      refs.appliances.livingTv.screen.material = a.livingTv.on ? materials.tvScreenOn : materials.tvScreenOff;
      refs.appliances.livingTv.light.intensity = a.livingTv.on ? 1.55 + Math.sin(elapsed * 2.3) * 0.2 : 0;
    }
    // Master Frame TV
    if (refs.appliances.masterTv) {
      refs.appliances.masterTv.screen.material = a.masterTv.on ? materials.tvScreenOn : materials.tvScreenOff;
    }
    // Soundbar
    if (refs.appliances.soundbar) {
      refs.appliances.soundbar.ledMat.color.setHex(a.soundbar.on ? 0x5ec2d6 : 0x22262e);
    }
    // Living Fireplace
    if (refs.appliances.fireplace) {
      const fp = refs.appliances.fireplace;
      fp.fireMat.uniforms.uTime.value = elapsed;
      fp.fireMat.uniforms.uActive.value = a.fireplace.on ? 1.0 : 0.0;
      fp.emberMat.emissiveIntensity = a.fireplace.on ? 1.4 + Math.sin(elapsed * 7.5) * 0.25 : 0.0;
      fp.light.intensity = a.fireplace.on ? 3.4 + Math.sin(elapsed * 9.2) * 0.55 : 0;
    }
    // Terrace Fire Pit
    if (refs.appliances.firePit) {
      const pit = refs.appliances.firePit;
      pit.fireMat.uniforms.uTime.value = elapsed + 2.5;
      pit.fireMat.uniforms.uActive.value = a.firePit.on ? 1.0 : 0.0;
      pit.bedMat.emissiveIntensity = a.firePit.on ? 1.35 + Math.cos(elapsed * 6.8) * 0.25 : 0.0;
      pit.light.intensity = a.firePit.on ? 4.8 + Math.sin(elapsed * 8.4) * 0.65 : 0;
    }
    // Pool Water & Underwater LEDs
    refs.waterMat.uniforms.uTime.value = elapsed;
    if (refs.appliances.poolLights) {
      const pl = refs.appliances.poolLights;
      const preset = poolColorMap[a.poolLights.color] || poolColorMap.aqua;
      pl.ledMat.color.setHex(a.poolLights.on ? preset.hex : 0x1e2b34);
      pl.light.color.setHex(preset.hex);
      pl.light.intensity = a.poolLights.on ? (3.8 + nightFactor * 4.2) : 0;
      pl.waterMat.uniforms.uGlowColor.value.setHex(preset.hex);
      pl.waterMat.uniforms.uBaseColor.value.set(preset.water);
      pl.waterMat.uniforms.uGlowIntensity.value = a.poolLights.on ? (0.55 + nightFactor * 0.7) : 0.04;
    }
    // Kitchen Cooktop, Oven, Espresso, Fridge
    if (refs.appliances.cooktop) {
      refs.appliances.cooktop.burnerMat.opacity = a.cooktop.on ? (0.78 + Math.sin(elapsed * 5.0) * 0.16) : 0.0;
    }
    if (refs.appliances.oven) {
      refs.appliances.oven.glassMat.emissiveIntensity = a.oven.on ? 1.6 : 0.0;
    }
    if (refs.appliances.espresso) {
      refs.appliances.espresso.ledMat.color.setHex(a.espresso.on ? 0xf59e0b : 0x22262e);
    }
    if (refs.appliances.fridge) {
      refs.appliances.fridge.ledMat.color.setHex(a.fridge.on ? 0x5ec2d6 : 0x22262e);
    }
    // EV Charger + Pulsing Energy Beads
    if (refs.appliances.evCharger) {
      const on = a.evCharger.on;
      const pulse = 0.55 + 0.45 * Math.sin(elapsed * 4.5);
      refs.appliances.evCharger.ledMat.color.setHex(on ? 0x34d399 : 0x475569);
      refs.appliances.evCharger.light.intensity = on ? 1.2 + pulse * 1.1 : 0;
      refs.evCablePulses.forEach((p) => {
        p.mesh.visible = on;
        if (on) {
          const u = Math.max(0.001, Math.min(0.999, (((elapsed * 0.45 + p.phase) % 1) + 1) % 1));
          p.curve.getPointAt(u, p.mesh.position);
        }
      });
    }
    // Master Ceiling Fan
    if (refs.appliances.masterFan) {
      const f = refs.appliances.masterFan;
      const targetSpd = a.masterFan.on ? (a.masterFan.speed === 1 ? 2.6 : a.masterFan.speed === 2 ? 5.4 : 9.2) : 0;
      f.speedVal += (targetSpd - f.speedVal) * Math.min(1, dt * 3.0);
      f.blades.rotation.y += f.speedVal * dt;
    }
    // Spa Tub & Rising Steam
    if (refs.appliances.spaTub) {
      refs.appliances.spaTub.water.visible = a.spaTub.on;
      refs.steamPuffs.forEach((s) => {
        s.mesh.visible = a.spaTub.on;
        if (a.spaTub.on) {
          const cycle = (elapsed * 0.35 + s.phase) % 1;
          s.mesh.position.y = F2Y + 0.68 + cycle * 1.15;
          s.mesh.position.x = s.baseX + Math.sin(elapsed * 1.4 + s.phase) * 0.08;
          s.mesh.scale.setScalar(0.65 + cycle * 0.9);
          s.mat.opacity = Math.sin(cycle * Math.PI) * 0.24;
        }
      });
    }
    // Vanity Mirrors
    if (refs.appliances.vanityMirror) {
      refs.appliances.vanityMirror.haloMat.color.setHex(a.vanityMirror.on ? 0xfff2dc : 0x3a3e46);
    }
    // Executive Study Workstation
    if (refs.appliances.workstation) {
      refs.appliances.workstation.screen.material = a.workstation.on ? materials.monScreenOn : materials.monScreenOff;
      refs.appliances.workstation.light.intensity = a.workstation.on ? 1.25 : 0;
    }
    // Guest Smart Speaker
    if (refs.appliances.guestSpeaker) {
      refs.appliances.guestSpeaker.ledMat.color.setHex(a.guestSpeaker.on ? 0x5ec2d6 : 0x22262e);
    }

    // 5. Security Cameras Pan/Tilt, Blinking REC LED & FOV Cones
    state.cameras.forEach((camState) => {
      const c = refs.cameras[camState.id];
      if (!c) return;
      // Compute articulated look-at direction from baseLookAt + pan/tilt offsets
      const dir = c.baseLookAt.clone().sub(c.basePos);
      const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(camState.pan));
      dir.applyQuaternion(qYaw);
      dir.y += Math.tan(THREE.MathUtils.degToRad(camState.tilt)) * dir.length() * 0.6;
      const targetLook = c.basePos.clone().add(dir);
      c.head.lookAt(targetLook);
      c.currentLookAt = targetLook;

      const blink = Math.sin(elapsed * 4.2) > 0;
      c.ledMat.color.setHex(camState.motionDetected ? (blink ? 0xff2e2e : 0xf59e0b) : (blink ? 0xef4444 : 0x451212));
      c.cone.visible = state.showCameraCones || state.activeTab === 'security';
      c.coneMat.color.setHex(camState.motionDetected ? 0xf59e0b : (state.selectedCamera === camState.id ? 0xd6a96c : 0x5ec2d6));
      c.coneMat.opacity = state.selectedCamera === camState.id ? 0.22 : 0.11;
    });

    // 6. View Mode & Floor Filter Smooth Structural Transitions (Exterior / Cutaway / Floor Plan)
    const isCutaway = state.viewMode === 'cutaway';
    const isFloorplan = state.viewMode === 'floorplan';
    const hideRoof = isCutaway || isFloorplan || state.floorFilter === 1 || state.floorFilter === 2;
    const hideLevel2 = state.floorFilter === 1;
    const hideCutawayWalls = isCutaway || isFloorplan;

    // Smoothly lift & hide Roof
    const roofTargetY = hideRoof ? 6.5 : 0;
    layers.roof.position.y += (roofTargetY - layers.roof.position.y) * Math.min(1, dt * 7);
    layers.roof.visible = layers.roof.position.y < 5.8;

    // Smoothly lift & hide Level 2 when viewing Ground Floor (L1) only
    const l2TargetY = hideLevel2 ? 9.5 : 0;
    layers.level2.position.y += (l2TargetY - layers.level2.position.y) * Math.min(1, dt * 7);
    layers.level2.visible = layers.level2.position.y < 8.4;

    // Cutaway Front/Side Exterior Walls smoothly tuck away
    const l1CutTargetY = hideCutawayWalls ? -3.45 : 0;
    layers.level1Cutaway.position.y += (l1CutTargetY - layers.level1Cutaway.position.y) * Math.min(1, dt * 8);
    layers.level1Cutaway.visible = layers.level1Cutaway.position.y > -3.1;

    const l2CutTargetY = (hideLevel2 || hideCutawayWalls) ? 8.5 : 0;
    layers.level2Cutaway.position.y += (l2CutTargetY - layers.level2Cutaway.position.y) * Math.min(1, dt * 8);
    layers.level2Cutaway.visible = layers.level2Cutaway.position.y < 7.6;

    // 7. Room Selection Outlines & Occupancy Radar Pulses
    ROOM_META.forEach((room) => {
      const o = refs.outlines[room.id];
      const rState = state.rooms[room.id];
      if (!o || !rState) return;
      const isSelected = state.selectedRoom === room.id;
      const isHovered = hoveredRoomId === room.id;
      const targetLineOp = isSelected ? 0.92 : isHovered ? 0.58 : isFloorplan ? 0.34 : 0;
      const targetFillOp = isSelected ? 0.12 : isHovered ? 0.08 : 0;
      o.mat.opacity += (targetLineOp - o.mat.opacity) * Math.min(1, dt * 9);
      o.fillMat.opacity += (targetFillOp - o.fillMat.opacity) * Math.min(1, dt * 9);
      o.mat.color.setHex(isSelected ? 0xd6a96c : 0x5ec2d6);
      o.fillMat.color.setHex(isSelected ? 0xd6a96c : 0x5ec2d6);

      // Subtle occupancy pulse ring in Cutaway & Floor Plan views
      if (rState.occupied && (isCutaway || isFloorplan || isSelected)) {
        const pulse = (elapsed * 0.75) % 1;
        o.ring.visible = true;
        o.ring.scale.setScalar(0.75 + pulse * 1.4);
        o.ringMat.opacity = (1 - pulse) * 0.55;
      } else {
        o.ring.visible = false;
      }
    });
  }

  return { root, refs, syncVisuals };
}
