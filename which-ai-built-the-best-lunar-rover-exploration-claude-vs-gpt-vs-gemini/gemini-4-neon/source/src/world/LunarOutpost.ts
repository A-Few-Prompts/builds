import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { ProceduralTextureLibrary } from '../textures/ProceduralTextures';
import { applySubsurfaceScattering, createVolumetricBeamMaterial } from '../rendering/Shaders';
import { RoverPhysics } from '../rover/RoverPhysics';

/**
 * Modular Lunar Research Outpost ("SELENE BASE ALPHA") framing the rover docking apron at (0, 0, 0):
 * - Open northern departure corridor (-Z) facing Earthrise and lunar craters
 * - West flank: Pressurized command cupola, twin cylindrical lab habitats (warm volumetric interiors),
 *   planar-reflective observation bay mirror, and subsurface-scattering translucent hydroponics dome
 * - East flank: Dual planar-reflecting Solar Array Farm, communications dish tower & cryo O2 storage
 */
export class LunarOutpost {
  public readonly group = new THREE.Group();
  public readonly dockCenter = new THREE.Vector3(0, 0, 0);
  public readonly dockRadius = 15.5;

  private radarDish!: THREE.Group;
  private beaconMat!: THREE.MeshStandardMaterial;
  private beaconLight!: THREE.PointLight;
  private dockRingMat!: THREE.MeshStandardMaterial;
  private volumetricIntensity = { value: 1.0 };

  constructor(
    textures: ProceduralTextureLibrary,
    sunDirUniform: { value: THREE.Vector3 },
    timeUniform: { value: number },
    physics: RoverPhysics
  ) {
    this.group.name = 'SeleneResearchOutpost';

    const hullWhiteMat = new THREE.MeshStandardMaterial({
      map: textures.metalPanel.map,
      normalMap: textures.metalPanel.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: textures.metalPanel.roughnessMap,
      roughness: 0.44,
      metalness: 0.46,
      color: 0xe0e6ee,
    });

    const darkSteelMat = new THREE.MeshStandardMaterial({
      map: textures.metalPanel.map,
      normalMap: textures.metalPanel.normalMap,
      roughnessMap: textures.metalPanel.roughnessMap,
      roughness: 0.42,
      metalness: 0.8,
      color: 0x3e4652,
    });

    const goldFoilMat = new THREE.MeshStandardMaterial({
      map: textures.goldFoil.map,
      normalMap: textures.goldFoil.normalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughnessMap: textures.goldFoil.roughnessMap,
      roughness: 0.32,
      metalness: 0.86,
      color: 0xe8b84e,
    });

    const solarOverlayMat = new THREE.MeshStandardMaterial({
      map: textures.solarPanel.map,
      normalMap: textures.solarPanel.normalMap,
      roughnessMap: textures.solarPanel.roughnessMap,
      roughness: 0.12,
      metalness: 0.35,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    });

    // Translucent pressurized protective dome with Subsurface Scattering (SSS)
    const sssDomeMat = new THREE.MeshStandardMaterial({
      map: textures.thermalFabric.map,
      normalMap: textures.thermalFabric.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: textures.thermalFabric.roughnessMap,
      roughness: 0.56,
      metalness: 0.04,
      color: 0xf2ece0,
      transparent: true,
      opacity: 0.88,
    });
    applySubsurfaceScattering(sssDomeMat, {
      sssColor: 0xffb86b,
      thickness: 0.88,
      power: 2.2,
      distortion: 0.48,
      ambient: 0.18,
      sunDirUniform,
    });

    const windowGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a2c44,
      roughness: 0.06,
      metalness: 0.12,
      transparent: true,
      opacity: 0.38,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0,
    });

    // --- 1. SINTERED REGOLITH ROVER SERVICE & DOCKING PAD AT (0, 0, 0) ---
    const padGeom = new THREE.CylinderGeometry(14.0, 15.8, 0.22, 32);
    const padMat = new THREE.MeshStandardMaterial({
      map: textures.outpostPad.map,
      normalMap: textures.outpostPad.normalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: textures.outpostPad.roughnessMap,
      roughness: 0.82,
      metalness: 0.06,
    });
    const pad = new THREE.Mesh(padGeom, padMat);
    pad.position.set(0, 0.04, 0);
    pad.receiveShadow = true;
    this.group.add(pad);

    // Perimeter LED guide bollards (leaving clear wide departure opening toward North -Z!)
    this.dockRingMat = new THREE.MeshStandardMaterial({
      color: 0x26e8ff,
      emissive: 0x1bd6ff,
      emissiveIntensity: 1.7,
      roughness: 0.2,
    });
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const bx = Math.cos(ang) * 14.1;
      const bz = Math.sin(ang) * 14.1;
      // Leave wide open runway gap facing North (-Z)
      if (bz < -10.5 && Math.abs(bx) < 8.5) continue;

      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.52, 8), darkSteelMat);
      bollard.position.set(bx, 0.32, bz);
      bollard.castShadow = true;
      this.group.add(bollard);

      const led = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 8), this.dockRingMat);
      led.position.set(bx, 0.56, bz);
      this.group.add(led);
    }

    // --- 2. WEST FLANK PRESSURIZED HABITAT COMPLEX (rotated facing the Docking Pad) ---
    const westComplex = new THREE.Group();
    westComplex.position.set(-21.5, 0, -5.5);
    westComplex.rotation.y = Math.PI * 0.42; // Faces right toward the Service Pad & open North vista!

    const interiorBeamMat = createVolumetricBeamMaterial({
      color: 0xffdfa8,
      opacity: 0.28,
      timeUniform,
      intensityUniform: this.volumetricIntensity,
    });

    // Central octagonal command hub
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.2, 5.2, 8), hullWhiteMat);
    hub.position.set(0, 2.6, 0);
    hub.castShadow = true;
    hub.receiveShadow = true;
    westComplex.add(hub);

    const hubSkirt = new THREE.Mesh(new THREE.CylinderGeometry(5.25, 5.5, 1.15, 8), goldFoilMat);
    hubSkirt.position.set(0, 0.58, 0);
    hubSkirt.castShadow = true;
    westComplex.add(hubSkirt);

    // Observation Cupola with warm glowing interior & localized volumetric light shaft
    const cupolaFrame = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.9, 2.1, 12, 1, true), darkSteelMat);
    cupolaFrame.position.set(0, 6.2, 0);
    westComplex.add(cupolaFrame);

    const cupolaRoof = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.25, 0.5, 12), hullWhiteMat);
    cupolaRoof.position.set(0, 7.45, 0);
    cupolaRoof.castShadow = true;
    westComplex.add(cupolaRoof);

    const interiorGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(2.65, 3.0, 1.75, 16),
      new THREE.MeshBasicMaterial({ color: 0xffd295, side: THREE.BackSide })
    );
    interiorGlow.position.set(0, 6.2, 0);
    westComplex.add(interiorGlow);

    const cupolaGlass = new THREE.Mesh(new THREE.CylinderGeometry(3.12, 3.68, 1.85, 16), windowGlassMat);
    cupolaGlass.position.set(0, 6.2, 0);
    westComplex.add(cupolaGlass);

    const cupolaShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 2.4, 3.1, 18, 1, true), interiorBeamMat);
    cupolaShaft.position.set(0.25, 6.0, 0);
    cupolaShaft.rotation.z = 0.28;
    westComplex.add(cupolaShaft);

    const habWarmLight = new THREE.PointLight(0xffcb85, 14, 28, 1.6);
    habWarmLight.position.set(0, 6.4, 1.5);
    westComplex.add(habWarmLight);

    // Connected Pressurized Cylindrical Laboratory Wing extending along North-West side
    const buildLabCylinder = (xLocal: number, side: number) => {
      const wing = new THREE.Group();
      wing.position.set(xLocal, 0, 0);

      const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 5.4, 16), darkSteelMat);
      tunnel.rotation.z = Math.PI / 2;
      tunnel.position.set(-side * 4.8, 2.4, 0);
      tunnel.castShadow = true;
      wing.add(tunnel);

      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.0, 11.4, 24), hullWhiteMat);
      cyl.rotation.z = Math.PI / 2;
      cyl.position.set(0, 3.2, 0);
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      wing.add(cyl);

      for (let r = -4.0; r <= 4.0; r += 4.0) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(3.06, 0.13, 10, 24), darkSteelMat);
        rib.rotation.y = Math.PI / 2;
        rib.position.set(r, 3.2, 0);
        wing.add(rib);

        for (const lz of [-1.85, 1.85]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.2, 0.4), darkSteelMat);
          leg.position.set(r, 1.05, lz);
          leg.castShadow = true;
          wing.add(leg);
        }
      }

      // Panoramic window facing the docking bay (+Z local)
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.65, 0.34), darkSteelMat);
      winFrame.position.set(0, 3.4, 2.94);
      wing.add(winFrame);

      const labInterior = new THREE.Mesh(
        new THREE.PlaneGeometry(4.75, 1.28),
        new THREE.MeshBasicMaterial({ color: 0xffd598 })
      );
      labInterior.position.set(0, 3.4, 2.98);
      wing.add(labInterior);

      const labGlass = new THREE.Mesh(new THREE.PlaneGeometry(4.85, 1.35), windowGlassMat);
      labGlass.position.set(0, 3.4, 3.12);
      wing.add(labGlass);

      // Localized volumetric interior scatter inside pressurized window
      const windowShaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 2.0, 3.8, 16, 1, true),
        interiorBeamMat
      );
      windowShaft.position.set(0, 2.8, 4.1);
      windowShaft.rotation.x = Math.PI * 0.42;
      wing.add(windowShaft);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(2.95, 18, 12), goldFoilMat);
      cap.scale.set(0.4, 1, 1);
      cap.position.set(side * 5.7, 3.2, 0);
      cap.castShadow = true;
      wing.add(cap);

      westComplex.add(wing);
    };

    buildLabCylinder(-11.8, -1);
    buildLabCylinder(11.8, 1);

    // Polished Optical Calibration / Observation Bay Planar Reflector facing Docking Pad!
    const mirrorStand = new THREE.Group();
    mirrorStand.position.set(0, 0, 5.5);
    const standFrame = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.6, 0.24), darkSteelMat);
    standFrame.position.y = 1.95;
    standFrame.castShadow = true;
    mirrorStand.add(standFrame);

    const obsReflector = new Reflector(new THREE.PlaneGeometry(5.6, 2.2), {
      clipBias: 0.004,
      textureWidth: 512,
      textureHeight: 256,
      color: 0x6c829e,
    });
    obsReflector.position.set(0, 1.95, 0.14);
    mirrorStand.add(obsReflector);

    const obsTint = new THREE.Mesh(
      new THREE.PlaneGeometry(5.62, 2.22),
      new THREE.MeshBasicMaterial({
        color: 0x203552,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
      })
    );
    obsTint.position.set(0, 1.95, 0.155);
    mirrorStand.add(obsTint);
    westComplex.add(mirrorStand);

    this.group.add(westComplex);

    // Register world-space colliders for West Habitat Complex
    physics.addStaticCollider(-21.5, 2.8, -5.5, 6.2);
    physics.addStaticCollider(-18.5, 2.8, -16.8, 6.0);
    physics.addStaticCollider(-24.5, 2.8, 5.8, 6.0);

    // --- 3. TRANSLUCENT SSS HYDROPONICS / AIRLOCK DOME (North-West flank) ---
    const domeGroup = new THREE.Group();
    domeGroup.position.set(-16.5, 0, -23.5);
    const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.1, 0.85, 20), darkSteelMat);
    domeBase.position.y = 0.42;
    domeBase.castShadow = true;
    domeGroup.add(domeBase);

    const sssDome = new THREE.Mesh(
      new THREE.SphereGeometry(4.55, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54),
      sssDomeMat
    );
    sssDome.position.y = 0.72;
    sssDome.castShadow = true;
    sssDome.receiveShadow = true;
    domeGroup.add(sssDome);

    const domeCore = new THREE.PointLight(0xffb86c, 12, 18, 1.8);
    domeCore.position.set(0, 2.4, 0);
    domeGroup.add(domeCore);

    const domeShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 2.8, 3.8, 16, 1, true), interiorBeamMat);
    domeShaft.position.set(0, 2.5, 0);
    domeGroup.add(domeShaft);

    this.group.add(domeGroup);
    physics.addStaticCollider(-16.5, 2.4, -23.5, 5.4);

    // --- 4. EAST FLANK PLANAR-REFLECTING SOLAR ARRAY FARM ---
    const solarArrayGroup = new THREE.Group();
    solarArrayGroup.position.set(20.5, 0, -8.5);
    solarArrayGroup.rotation.y = -0.68; // Angled toward Sun & visible from launch pad!

    for (let p = 0; p < 2; p++) {
      const zOff = p === 0 ? -3.8 : 3.8;
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.36, 3.5, 10), darkSteelMat);
      pylon.position.set(0, 1.75, zOff);
      pylon.castShadow = true;
      solarArrayGroup.add(pylon);

      const panelHolder = new THREE.Group();
      panelHolder.position.set(0, 3.55, zOff);
      panelHolder.rotation.x = -0.42;
      solarArrayGroup.add(panelHolder);

      const backing = new THREE.Mesh(new THREE.BoxGeometry(8.6, 5.0, 0.16), darkSteelMat);
      backing.castShadow = true;
      backing.receiveShadow = true;
      panelHolder.add(backing);

      const reflector = new Reflector(new THREE.PlaneGeometry(8.2, 4.6), {
        clipBias: 0.004,
        textureWidth: 512,
        textureHeight: 512,
        color: 0x3b5882,
      });
      reflector.position.z = 0.095;
      panelHolder.add(reflector);

      const cellOverlay = new THREE.Mesh(new THREE.PlaneGeometry(8.22, 4.62), solarOverlayMat);
      cellOverlay.position.z = 0.115;
      panelHolder.add(cellOverlay);
    }
    this.group.add(solarArrayGroup);
    physics.addStaticCollider(20.5, 2.5, -8.5, 6.0);

    // --- 5. COMMUNICATIONS DISH TOWER & CRYO O2 TANKS ---
    const towerGroup = new THREE.Group();
    towerGroup.position.set(17.5, 0, -21.5);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.54, 15.5, 8), darkSteelMat);
    mast.position.y = 7.75;
    mast.castShadow = true;
    towerGroup.add(mast);

    this.radarDish = new THREE.Group();
    this.radarDish.position.set(0, 14.3, 0);
    towerGroup.add(this.radarDish);

    const dishPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.95, 0.2),
      new THREE.Vector2(2.15, 0.78),
      new THREE.Vector2(2.75, 1.32),
    ];
    const bigDish = new THREE.Mesh(
      new THREE.LatheGeometry(dishPts, 24),
      new THREE.MeshStandardMaterial({
        color: 0xdce1e8,
        roughness: 0.42,
        metalness: 0.55,
        side: THREE.DoubleSide,
      })
    );
    bigDish.rotation.x = Math.PI * 0.38;
    bigDish.castShadow = true;
    this.radarDish.add(bigDish);

    this.beaconMat = new THREE.MeshStandardMaterial({
      color: 0xff3b2f,
      emissive: 0xff3b2f,
      emissiveIntensity: 3.5,
      roughness: 0.15,
    });
    const tipBulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), this.beaconMat);
    tipBulb.position.y = 15.8;
    towerGroup.add(tipBulb);

    this.beaconLight = new THREE.PointLight(0xff4433, 8, 35, 1.8);
    this.beaconLight.position.set(0, 16.0, 0);
    towerGroup.add(this.beaconLight);

    this.group.add(towerGroup);
    physics.addStaticCollider(17.5, 4, -21.5, 2.0);

    // Cryogenic Oxygen Storage Spheres on South-East flank
    for (let t = 0; t < 3; t++) {
      const tx = 16.5 + t * 3.8;
      const tz = 11.5;
      const tank = new THREE.Mesh(new THREE.SphereGeometry(1.75, 18, 14), t === 1 ? goldFoilMat : hullWhiteMat);
      tank.position.set(tx, 2.05, tz);
      tank.castShadow = true;
      tank.receiveShadow = true;
      this.group.add(tank);

      const cradle = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.3, 0.9, 12), darkSteelMat);
      cradle.position.set(tx, 0.45, tz);
      this.group.add(cradle);
    }
    physics.addStaticCollider(20.3, 2, 11.5, 5.4);

    // Docking Bay Floodlight Towers flanking the pad
    const floodPositions = [
      new THREE.Vector3(-12.5, 0, 11.5),
      new THREE.Vector3(12.5, 0, 11.5),
    ];
    for (const fp of floodPositions) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 6.8, 8), darkSteelMat);
      pole.position.set(fp.x, 3.4, fp.z);
      pole.castShadow = true;
      this.group.add(pole);

      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.36, 0.3),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0xdcf0ff,
          emissiveIntensity: 3.2,
        })
      );
      lamp.position.set(fp.x, 6.8, fp.z);
      lamp.lookAt(0, 0, 0);
      this.group.add(lamp);

      const pLight = new THREE.PointLight(0xd9ecff, 18, 32, 1.7);
      pLight.position.set(fp.x * 0.85, 6.4, fp.z * 0.85);
      this.group.add(pLight);

      physics.addStaticCollider(fp.x, 2, fp.z, 0.8);
    }
  }

  public isRoverInDockZone(pos: THREE.Vector3): boolean {
    const dx = pos.x - this.dockCenter.x;
    const dz = pos.z - this.dockCenter.z;
    return dx * dx + dz * dz <= this.dockRadius * this.dockRadius;
  }

  public update(dt: number, time: number, roverDocked: boolean, volumetricScale: number): void {
    this.radarDish.rotation.y += dt * 0.26;
    const blink = Math.pow(Math.max(0, Math.sin(time * 2.6)), 6.0);
    this.beaconMat.emissiveIntensity = 0.6 + blink * 5.0;
    this.beaconLight.intensity = 1.2 + blink * 12.0;

    if (roverDocked) {
      this.dockRingMat.color.setHex(0x28ff9c);
      this.dockRingMat.emissive.setHex(0x16e884);
      this.dockRingMat.emissiveIntensity = 2.2 + Math.sin(time * 5) * 0.5;
    } else {
      this.dockRingMat.color.setHex(0x30d8ff);
      this.dockRingMat.emissive.setHex(0x18b4e8);
      this.dockRingMat.emissiveIntensity = 1.4 + Math.sin(time * 2) * 0.3;
    }

    this.volumetricIntensity.value = volumetricScale;
  }
}
