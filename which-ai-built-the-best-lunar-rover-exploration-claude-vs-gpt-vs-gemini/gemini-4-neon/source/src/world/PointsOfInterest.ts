import * as THREE from 'three';
import { AbandonedSite, MineralSite } from '../types';
import { LunarTerrain } from './LunarTerrain';
import { ProceduralTextureLibrary } from '../textures/ProceduralTextures';
import { applySubsurfaceScattering } from '../rendering/Shaders';
import { RoverPhysics } from '../rover/RoverPhysics';

interface MineralVisual {
  site: MineralSite;
  group: THREE.Group;
  crystalGroup: THREE.Group;
  beaconRing: THREE.Mesh;
  beaconPillar: THREE.Mesh;
  glowLight: THREE.PointLight | null;
}

interface AbandonedVisual {
  site: AbandonedSite;
  group: THREE.Group;
  strobeMat: THREE.MeshStandardMaterial;
  beaconRing: THREE.Mesh;
}

/**
 * Generates all scientific Mineral Deposits across the 5 Expeditions (including the
 * Rare Mineral Core inside the distant Tycho-IX Abyssal Crater) and 6 unique
 * handcrafted Abandoned Exploration Equipment wrecks with salvageable resources.
 */
export class PointsOfInterest {
  public readonly group = new THREE.Group();
  public readonly minerals: MineralSite[] = [];
  public readonly abandoned: AbandonedSite[] = [];

  private readonly mineralVisuals: MineralVisual[] = [];
  private readonly abandonedVisuals: AbandonedVisual[] = [];

  constructor(
    terrain: LunarTerrain,
    textures: ProceduralTextureLibrary,
    sunDirUniform: { value: THREE.Vector3 },
    physics: RoverPhysics
  ) {
    this.group.name = 'LunarPointsOfInterest';
    this.buildMineralSites(terrain, textures, sunDirUniform);
    this.buildAbandonedEquipment(terrain, textures, sunDirUniform, physics);
  }

  private buildMineralSites(
    terrain: LunarTerrain,
    textures: ProceduralTextureLibrary,
    sunDirUniform: { value: THREE.Vector3 }
  ): void {
    const abyss = terrain.abyssalCrater;

    const specs: {
      id: string;
      name: string;
      mineralType: string;
      exp: number;
      x: number;
      z: number;
      credits: number;
      isRare?: boolean;
      color: number;
      emissive: number;
    }[] = [
      // Expedition 1: Mare Tranquillitatis Flats (~145 - 220m)
      {
        id: 'min-1a',
        name: 'Tranquillitatis Basalt Core',
        mineralType: 'Titanium-Rich Ilmenite',
        exp: 1,
        x: 92,
        z: -118,
        credits: 140,
        color: 0x5ae2ff,
        emissive: 0x1ba8d8,
      },
      {
        id: 'min-1b',
        name: 'North-West Mare Vent',
        mineralType: 'Vesicular Lunar Basalt',
        exp: 1,
        x: -112,
        z: -162,
        credits: 150,
        color: 0x5ae2ff,
        emissive: 0x1ba8d8,
      },
      // Expedition 2: Twin-Rim Crater Assay (~270 - 380m East)
      {
        id: 'min-2a',
        name: 'Twin-Rim Impact Vein',
        mineralType: 'Shocked Impact Breccia',
        exp: 2,
        x: 274,
        z: 42,
        credits: 210,
        color: 0x62ffb8,
        emissive: 0x1ec87c,
      },
      {
        id: 'min-2b',
        name: 'East Basin Central Peak',
        mineralType: 'KREEP Glass Spherules',
        exp: 2,
        x: 342,
        z: 112,
        credits: 240,
        color: 0x62ffb8,
        emissive: 0x1ec87c,
      },
      // Expedition 3: Serratus Basalt Ridge (~390 - 510m West)
      {
        id: 'min-3a',
        name: 'Serratus Highland Outcrop',
        mineralType: 'Ferroan Anorthosite',
        exp: 3,
        x: -362,
        z: -42,
        credits: 290,
        color: 0xffc854,
        emissive: 0xd98a18,
      },
      {
        id: 'min-3b',
        name: 'West Scarp Fracture',
        mineralType: 'Magnesian Troctolite',
        exp: 3,
        x: -445,
        z: 128,
        credits: 310,
        color: 0xffc854,
        emissive: 0xd98a18,
      },
      {
        id: 'min-3c',
        name: 'Highland Rim Spire',
        mineralType: 'Norite Plutonic Vein',
        exp: 3,
        x: -325,
        z: 238,
        credits: 310,
        color: 0xffc854,
        emissive: 0xd98a18,
      },
      // Expedition 4: Copernicus Debris Basin (~480 - 630m South)
      {
        id: 'min-4a',
        name: 'Copernicus Rim Ejecta',
        mineralType: 'Mantle Olivine Cluster',
        exp: 4,
        x: 112,
        z: 448,
        credits: 360,
        color: 0xc27bff,
        emissive: 0x8a38e6,
      },
      {
        id: 'min-4b',
        name: 'South Basin Uplift',
        mineralType: 'Pyroxene Melt Sheet',
        exp: 4,
        x: -66,
        z: 536,
        credits: 390,
        color: 0xc27bff,
        emissive: 0x8a38e6,
      },
      {
        id: 'min-4c',
        name: 'Deep Debris Crevasse',
        mineralType: 'Spinel-Rich Regolith',
        exp: 4,
        x: -178,
        z: 482,
        credits: 380,
        color: 0xc27bff,
        emissive: 0x8a38e6,
      },
      // Expedition 5: Tycho-IX Distant Abyssal Crater + RARE MINERAL SAMPLE!
      {
        id: 'min-5a',
        name: 'Abyssal Rim Terrace',
        mineralType: 'Helium-3 Enriched Ilmenite',
        exp: 5,
        x: abyss.x - 165,
        z: abyss.z + 150,
        credits: 450,
        color: 0xff7096,
        emissive: 0xd92862,
      },
      {
        id: 'min-5b',
        name: 'Abyssal Wall Scree',
        mineralType: 'Rare Earth Monazite',
        exp: 5,
        x: abyss.x - 90,
        z: abyss.z + 72,
        credits: 480,
        color: 0xff7096,
        emissive: 0xd92862,
      },
      {
        id: 'min-rare',
        name: 'QUANTUM ARMALCOLITE CORE (RARE)',
        mineralType: 'Rare Abyssal Crater Crystal',
        exp: 5,
        x: abyss.x + 14,
        z: abyss.z - 12,
        credits: 1250,
        isRare: true,
        color: 0x42fff2,
        emissive: 0x00e5ff,
      },
    ];

    const basaltBaseMat = new THREE.MeshStandardMaterial({
      map: textures.rock.map,
      normalMap: textures.rock.normalMap,
      roughnessMap: textures.rock.roughnessMap,
      roughness: 0.9,
      metalness: 0.08,
      color: 0x4f545e,
    });

    for (const s of specs) {
      const y = terrain.getHeight(s.x, s.z);
      const site: MineralSite = {
        id: s.id,
        name: s.name,
        mineralType: s.mineralType,
        expeditionIndex: s.exp,
        isRare: Boolean(s.isRare),
        position: new THREE.Vector3(s.x, y, s.z),
        creditValue: s.credits,
        collected: false,
        discovered: s.exp === 1, // First expedition targets start pinged on orbital scan
        extractProgress: 0,
      };
      this.minerals.push(site);

      const g = new THREE.Group();
      g.position.copy(site.position);
      const n = terrain.getNormal(s.x, s.z);
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);

      // Rocky mineral matrix mound
      const moundScale = s.isRare ? 2.4 : 1.35;
      const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(moundScale, 1), basaltBaseMat);
      mound.scale.set(1.25, 0.55, 1.18);
      mound.position.y = 0.22;
      mound.castShadow = true;
      mound.receiveShadow = true;
      g.add(mound);

      // Translucent SSS mineral crystal spires jutting out of the lunar rock
      const crystalMat = new THREE.MeshStandardMaterial({
        color: s.color,
        emissive: s.emissive,
        emissiveIntensity: s.isRare ? 1.45 : 0.65,
        roughness: 0.14,
        metalness: 0.25,
        transparent: true,
        opacity: 0.92,
      });
      applySubsurfaceScattering(crystalMat, {
        sssColor: s.color,
        thickness: 0.95,
        power: 2.0,
        distortion: 0.35,
        ambient: 0.25,
        sunDirUniform,
      });

      const crystalGroup = new THREE.Group();
      const spireCount = s.isRare ? 9 : 5;
      for (let k = 0; k < spireCount; k++) {
        const ang = (k / spireCount) * Math.PI * 2;
        const h = (s.isRare ? 2.8 : 1.35) * (0.65 + ((k * 37) % 10) / 16);
        const r = (s.isRare ? 0.42 : 0.24) * (0.7 + ((k * 19) % 10) / 20);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), crystalMat);
        const dist = k === 0 ? 0 : (s.isRare ? 0.95 : 0.5);
        spire.position.set(Math.cos(ang) * dist, h * 0.45 + 0.2, Math.sin(ang) * dist);
        spire.rotation.set(Math.sin(ang) * 0.34, ang, -Math.cos(ang) * 0.34);
        spire.castShadow = true;
        crystalGroup.add(spire);
      }
      g.add(crystalGroup);

      // Holographic scanner ground ring & vertical signal beam (visible when in scanner/active range)
      const ringMat = new THREE.MeshBasicMaterial({
        color: s.isRare ? 0x38fff6 : s.color,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const beaconRing = new THREE.Mesh(
        new THREE.RingGeometry(s.isRare ? 4.4 : 2.9, s.isRare ? 4.9 : 3.2, 32),
        ringMat
      );
      beaconRing.rotation.x = -Math.PI / 2;
      beaconRing.position.y = 0.22;
      g.add(beaconRing);

      const pillarMat = new THREE.MeshBasicMaterial({
        color: s.isRare ? 0x38fff6 : s.color,
        transparent: true,
        opacity: s.isRare ? 0.28 : 0.16,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const beaconPillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.75, s.isRare ? 32 : 16, 12, 1, true),
        pillarMat
      );
      beaconPillar.position.y = s.isRare ? 16 : 8;
      g.add(beaconPillar);

      let glowLight: THREE.PointLight | null = null;
      if (s.isRare) {
        glowLight = new THREE.PointLight(0x38fff6, 18, 36, 1.5);
        glowLight.position.y = 2.6;
        g.add(glowLight);
      }

      this.group.add(g);
      this.mineralVisuals.push({
        site,
        group: g,
        crystalGroup,
        beaconRing,
        beaconPillar,
        glowLight,
      });
    }
  }

  private buildAbandonedEquipment(
    terrain: LunarTerrain,
    textures: ProceduralTextureLibrary,
    sunDirUniform: { value: THREE.Vector3 },
    physics: RoverPhysics
  ): void {
    const goldMat = new THREE.MeshStandardMaterial({
      map: textures.goldFoil.map,
      normalMap: textures.goldFoil.normalMap,
      normalScale: new THREE.Vector2(1.9, 1.9),
      roughnessMap: textures.goldFoil.roughnessMap,
      roughness: 0.24,
      metalness: 0.94,
      color: 0xf4c452,
    });

    const wornMetalMat = new THREE.MeshStandardMaterial({
      map: textures.metalPanel.map,
      normalMap: textures.metalPanel.normalMap,
      roughnessMap: textures.metalPanel.roughnessMap,
      roughness: 0.56,
      metalness: 0.72,
      color: 0x868d98,
    });

    const darkFrameMat = new THREE.MeshStandardMaterial({
      roughness: 0.62,
      metalness: 0.78,
      color: 0x2b3038,
    });

    const solarMat = new THREE.MeshStandardMaterial({
      map: textures.solarPanel.map,
      normalMap: textures.solarPanel.normalMap,
      roughnessMap: textures.solarPanel.roughnessMap,
      roughness: 0.14,
      metalness: 0.45,
    });

    const sssChuteMat = new THREE.MeshStandardMaterial({
      map: textures.thermalFabric.map,
      normalMap: textures.thermalFabric.normalMap,
      roughness: 0.75,
      color: 0xffd29d,
      side: THREE.DoubleSide,
    });
    applySubsurfaceScattering(sssChuteMat, {
      sssColor: 0xff9b44,
      thickness: 0.85,
      power: 2.0,
      distortion: 0.4,
      ambient: 0.15,
      sunDirUniform,
    });

    const derelictSpecs: (Omit<AbandonedSite, 'position' | 'salvaged' | 'discovered'> & {
      x: number;
      z: number;
    })[] = [
      {
        id: 'ab-1',
        name: 'Valkyrie-4 Descent Lander',
        kind: 'lander',
        description: 'Abandoned Apollo-era lunar lander with intact fuel cells and O2 tank.',
        x: 175,
        z: -145,
        rotationY: 0.6,
        radius: 4.0,
        rewardCredits: 180,
        rewardBattery: 35,
        rewardOxygen: 30,
        rewardIntegrity: 15,
        bonusNote: '+180 RC • +35% Power • +30% O2',
      },
      {
        id: 'ab-2',
        name: 'Pathfinder-2 Survey Crawler',
        kind: 'rover',
        description: 'Half-buried reconnaissance rover carrying spare suspension hydraulics.',
        x: -210,
        z: -65,
        rotationY: 2.1,
        radius: 2.6,
        rewardCredits: 210,
        rewardBattery: 25,
        rewardOxygen: 20,
        rewardIntegrity: 35,
        bonusNote: '+210 RC • +35% Hull Repair • +25% Power',
      },
      {
        id: 'ab-3',
        name: 'Orbital Supply Drop C-7',
        kind: 'pod',
        description: 'Scorched logistics capsule packed with emergency O2 canisters & cells.',
        x: 245,
        z: 195,
        rotationY: -0.9,
        radius: 2.8,
        rewardCredits: 250,
        rewardBattery: 45,
        rewardOxygen: 45,
        rewardIntegrity: 20,
        bonusNote: '+250 RC • +45% Power • +45% O2',
      },
      {
        id: 'ab-4',
        name: 'GeoNode-9 Seismic Relay',
        kind: 'relay',
        description: 'Defunct lunar telemetry mast with archived deep-crater spectral maps.',
        x: -295,
        z: 310,
        rotationY: 1.4,
        radius: 2.4,
        rewardCredits: 280,
        rewardBattery: 30,
        rewardOxygen: 25,
        rewardIntegrity: 25,
        bonusNote: '+280 RC • +30% Power • +25% Hull',
      },
      {
        id: 'ab-5',
        name: 'Borealis-3 Core Drill Rig',
        kind: 'drill',
        description: 'Automated deep-core extractor jammed in fractured crater basalt.',
        x: 28,
        z: 365,
        rotationY: -1.6,
        radius: 3.1,
        rewardCredits: 320,
        rewardBattery: 40,
        rewardOxygen: 35,
        rewardIntegrity: 30,
        bonusNote: '+320 RC • +40% Power • +35% O2',
      },
      {
        id: 'ab-6',
        name: 'Nomad-X Heavy Solar Mule',
        kind: 'mule',
        description: 'Overturned deep-range logistics hauler near the Abyssal Crater approach.',
        x: 345,
        z: -365,
        rotationY: 0.85,
        radius: 3.5,
        rewardCredits: 420,
        rewardBattery: 65,
        rewardOxygen: 65,
        rewardIntegrity: 50,
        bonusNote: '+420 RC • +65% Power & O2 • +50% Hull',
      },
    ];

    for (const d of derelictSpecs) {
      const y = terrain.getHeight(d.x, d.z);
      const site: AbandonedSite = {
        id: d.id,
        name: d.name,
        kind: d.kind,
        description: d.description,
        position: new THREE.Vector3(d.x, y, d.z),
        rotationY: d.rotationY,
        radius: d.radius,
        salvaged: false,
        discovered: false,
        rewardCredits: d.rewardCredits,
        rewardBattery: d.rewardBattery,
        rewardOxygen: d.rewardOxygen,
        rewardIntegrity: d.rewardIntegrity,
        bonusNote: d.bonusNote,
      };
      this.abandoned.push(site);

      const g = new THREE.Group();
      g.position.copy(site.position);
      const n = terrain.getNormal(d.x, d.z);
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
      g.rotateY(d.rotationY);

      if (d.kind === 'lander') {
        // Octagonal Apollo-style descent stage wrapped in crinkled gold Kapton foil
        const body = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.55, 1.85, 8), goldMat);
        body.position.y = 2.0;
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);

        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 1.1, 14, 1, true), darkFrameMat);
        nozzle.position.y = 0.72;
        g.add(nozzle);

        // 4 spider landing struts with saucer footpads
        for (let l = 0; l < 4; l++) {
          const ang = (l / 4) * Math.PI * 2 + Math.PI * 0.25;
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.6, 8), goldMat);
          strut.position.set(Math.cos(ang) * 2.55, 1.35, Math.sin(ang) * 2.55);
          strut.rotation.z = Math.cos(ang) * 0.62;
          strut.rotation.x = -Math.sin(ang) * 0.62;
          strut.castShadow = true;
          g.add(strut);

          const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.14, 12), wornMetalMat);
          pad.position.set(Math.cos(ang) * 3.85, 0.08, Math.sin(ang) * 3.85);
          g.add(pad);
        }

        // Tilted upper cabin ring & broken dish
        const upper = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.4, 2.1), wornMetalMat);
        upper.position.set(0.15, 3.5, -0.1);
        upper.rotation.set(0.14, 0.3, -0.18);
        upper.castShadow = true;
        g.add(upper);
      } else if (d.kind === 'rover' || d.kind === 'mule') {
        const scale = d.kind === 'mule' ? 1.35 : 0.95;
        const hull = new THREE.Mesh(new THREE.BoxGeometry(1.8 * scale, 0.85 * scale, 3.2 * scale), wornMetalMat);
        hull.position.y = 0.8 * scale;
        hull.rotation.set(0.15, 0, d.kind === 'mule' ? 0.78 : -0.32);
        hull.castShadow = true;
        g.add(hull);

        const foil = new THREE.Mesh(new THREE.BoxGeometry(1.4 * scale, 0.55 * scale, 1.6 * scale), goldMat);
        foil.position.set(0, 1.2 * scale, 0.3 * scale);
        foil.rotation.copy(hull.rotation);
        g.add(foil);

        const brokenWing = new THREE.Mesh(new THREE.BoxGeometry(2.4 * scale, 0.08, 1.2 * scale), solarMat);
        brokenWing.position.set(1.6 * scale, 0.45, -0.4);
        brokenWing.rotation.set(0.2, 0.35, -0.42);
        brokenWing.castShadow = true;
        g.add(brokenWing);

        // Exposed wheels
        for (const wx of [-1.05, 1.05]) {
          for (const wz of [-1.15, 1.15]) {
            const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.45 * scale, 0.45 * scale, 0.32 * scale, 14), darkFrameMat);
            wh.rotation.z = Math.PI / 2;
            wh.position.set(wx * scale, 0.48 * scale, wz * scale);
            g.add(wh);
          }
        }
      } else if (d.kind === 'pod') {
        // Half-embedded reentry capsule + billowing translucent SSS ballistic cover!
        const capsule = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.0, 2.4, 16), wornMetalMat);
        capsule.position.set(0, 1.05, 0);
        capsule.rotation.set(0.42, 0.2, -0.28);
        capsule.castShadow = true;
        g.add(capsule);

        const shield = new THREE.Mesh(new THREE.SphereGeometry(2.05, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.4), goldMat);
        shield.position.set(0.45, 0.42, -0.65);
        g.add(shield);

        // Translucent SSS protective cargo tarp draped across adjacent rocks
        const tarp = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 12, 0, Math.PI, 0, Math.PI * 0.6), sssChuteMat);
        tarp.scale.set(1.4, 0.48, 1.1);
        tarp.position.set(-1.9, 0.25, 1.2);
        tarp.rotation.y = 0.7;
        tarp.castShadow = true;
        g.add(tarp);

        // Spilled supply crates
        for (let c = 0; c < 3; c++) {
          const crate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.52, 0.58), goldMat);
          crate.position.set(1.8 + c * 0.65, 0.26, 1.1 - c * 0.45);
          crate.rotation.y = c * 0.9;
          crate.castShadow = true;
          g.add(crate);
        }
      } else if (d.kind === 'relay') {
        const tripodBase = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.5, 1.1, 6), goldMat);
        tripodBase.position.y = 0.55;
        tripodBase.castShadow = true;
        g.add(tripodBase);

        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 6.2, 8), darkFrameMat);
        mast.position.y = 3.2;
        mast.rotation.z = 0.22;
        mast.castShadow = true;
        g.add(mast);

        const wing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 0.1), solarMat);
        wing.position.set(-0.6, 3.8, 0);
        wing.rotation.set(0.4, 0.2, 0.35);
        wing.castShadow = true;
        g.add(wing);
      } else {
        // Core drill gantry
        const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4.6, 2.4), darkFrameMat);
        frame.position.y = 2.3;
        frame.castShadow = true;
        g.add(frame);

        const drillBox = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.8, 1.8), goldMat);
        drillBox.position.y = 1.4;
        g.add(drillBox);

        const auger = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 3.2, 10), wornMetalMat);
        auger.position.y = 1.6;
        g.add(auger);
      }

      // Flashing amber salvage distress beacon atop each abandoned equipment site
      const strobeMat = new THREE.MeshStandardMaterial({
        color: 0xffaa22,
        emissive: 0xff8800,
        emissiveIntensity: 3.0,
        roughness: 0.15,
      });
      const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), strobeMat);
      strobe.position.set(0, d.kind === 'relay' ? 6.1 : 3.9, 0);
      g.add(strobe);

      const beaconRing = new THREE.Mesh(
        new THREE.RingGeometry(d.radius + 1.2, d.radius + 1.55, 32),
        new THREE.MeshBasicMaterial({
          color: 0xffb338,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beaconRing.rotation.x = -Math.PI / 2;
      beaconRing.position.y = 0.24;
      g.add(beaconRing);

      this.group.add(g);
      physics.addStaticCollider(d.x, y + 1.2, d.z, d.radius * 0.82);
      this.abandonedVisuals.push({ site, group: g, strobeMat, beaconRing });
    }
  }

  public update(
    time: number,
    roverPos: THREE.Vector3,
    currentExpedition: number,
    scannerRange: number
  ): void {
    // Update Mineral beacons & discovery status
    for (const mv of this.mineralVisuals) {
      const dist = roverPos.distanceTo(mv.site.position);
      if (!mv.site.discovered && dist <= scannerRange) {
        mv.site.discovered = true;
      }

      const isActiveExp = mv.site.expeditionIndex <= currentExpedition;
      const showBeacon = !mv.site.collected && (mv.site.discovered || isActiveExp);

      mv.crystalGroup.visible = !mv.site.collected;
      mv.beaconRing.visible = showBeacon;
      mv.beaconPillar.visible = showBeacon && (dist < scannerRange * 1.45 || isActiveExp);

      if (showBeacon) {
        const pulse = 0.85 + Math.sin(time * 3.4 + mv.site.position.x * 0.1) * 0.18;
        mv.beaconRing.scale.setScalar(pulse);
        mv.beaconRing.rotation.z = time * 0.6;
      }
      if (mv.glowLight) {
        mv.glowLight.visible = !mv.site.collected;
        mv.glowLight.intensity = 15 + Math.sin(time * 3.8) * 5;
      }
    }

    // Update Abandoned Equipment distress beacons
    for (const av of this.abandonedVisuals) {
      const dist = roverPos.distanceTo(av.site.position);
      if (!av.site.discovered && dist <= scannerRange) {
        av.site.discovered = true;
      }

      if (av.site.salvaged) {
        av.strobeMat.emissive.setHex(0x18d878);
        av.strobeMat.emissiveIntensity = 0.7;
        av.beaconRing.visible = false;
      } else {
        const blink = Math.pow(Math.max(0, Math.sin(time * 4.5 + av.site.position.z)), 8.0);
        av.strobeMat.emissiveIntensity = 0.4 + blink * 5.2;
        av.beaconRing.visible = av.site.discovered || dist < scannerRange * 1.15;
        if (av.beaconRing.visible) {
          av.beaconRing.rotation.z = -time * 0.5;
        }
      }
    }
  }
}
