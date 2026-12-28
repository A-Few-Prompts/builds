import * as THREE from 'three';
import { CABIN_PLACEMENTS, LAKE_CENTER, LAKE_LEVEL, TerrainSystem } from './Terrain';
import { ColliderBox, ShelterZone } from '../types';

interface SmokePuff {
  origin: THREE.Vector3;
  pos: THREE.Vector3;
  age: number;
  maxAge: number;
  seed: number;
}

export class CabinVillage {
  public readonly group = new THREE.Group();
  public readonly colliders: ColliderBox[] = [];
  public readonly shelterZones: ShelterZone[] = [];
  public readonly hearthPositions: THREE.Vector3[] = [];
  public readonly cabinPorchWaypoints: THREE.Vector3[] = [];

  private readonly windowMaterials: THREE.MeshStandardMaterial[] = [];
  private readonly cabinLights: THREE.PointLight[] = [];
  private readonly roofSnowMeshes: THREE.Mesh[] = [];
  private readonly roofSnowMaterials: THREE.MeshStandardMaterial[] = [];
  private readonly icicleMeshes: THREE.InstancedMesh[] = [];

  private smokePoints: THREE.Points;
  private smokeGeo!: THREE.BufferGeometry;
  private smokePosArr!: Float32Array;
  private smokeAlphaArr!: Float32Array;
  private smokeSizeArr!: Float32Array;
  private smokePuffs: SmokePuff[] = [];

  private logTex: THREE.CanvasTexture;
  private stoneTex: THREE.CanvasTexture;
  private roofWoodTex: THREE.CanvasTexture;

  constructor(terrain: TerrainSystem) {
    this.group.name = 'CabinVillage';
    this.logTex = this.createWoodTexture('#5c3c24', '#3b2415', true);
    this.roofWoodTex = this.createWoodTexture('#3a271b', '#22160f', false);
    this.stoneTex = this.createStoneTexture();

    const chimneyOrigins: THREE.Vector3[] = [];

    for (const cfg of CABIN_PLACEMENTS) {
      const groundY = terrain.getBaseHeight(cfg.x, cfg.z);
      const { cabinGroup, chimneyTop, porchWorld } = this.buildCabin(cfg, groundY);
      this.group.add(cabinGroup);
      chimneyOrigins.push(chimneyTop);
      this.hearthPositions.push(new THREE.Vector3(cfg.x, groundY + 1.5, cfg.z));
      this.cabinPorchWaypoints.push(porchWorld);

      // Register cabin collision AABB (conservatively oriented)
      const rad = Math.hypot(cfg.width * 0.5, cfg.depth * 0.5) * 0.85;
      this.colliders.push({
        minX: cfg.x - rad,
        maxX: cfg.x + rad,
        minZ: cfg.z - rad,
        maxZ: cfg.z + rad,
        roofHeight: groundY + 5.8,
      });

      // Register cabin footprint & roof overhang into snow shelter map
      this.shelterZones.push({
        type: 'rect',
        x: cfg.x,
        z: cfg.z,
        rx: cfg.width * 0.62,
        rz: cfg.depth * 0.68,
        yaw: cfg.yaw,
        strength: 0.96,
      });
    }

    // Build rustic timber Lake Viewing Pier & Lantern Posts along the paths
    this.buildLakePier(terrain);
    this.buildTrailLanterns(terrain);

    // Chimney smoke soft volumetric point sprites (no geometric spheres!)
    this.smokePoints = this.buildChimneySmoke(chimneyOrigins);
    this.group.add(this.smokePoints);
  }

  private createWoodTexture(baseHex: string, grainHex: string, horizontalLogs: boolean): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    const bands = horizontalLogs ? 10 : 16;
    const bandH = 256 / bands;
    for (let i = 0; i < bands; i++) {
      const y = i * bandH;
      const grad = ctx.createLinearGradient(0, y, 0, y + bandH);
      grad.addColorStop(0, grainHex);
      grad.addColorStop(0.28, baseHex);
      grad.addColorStop(0.75, baseHex);
      grad.addColorStop(1, '#1b1008');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, 256, bandH);

      // Subtle wood fibers
      ctx.strokeStyle = 'rgba(20, 10, 4, 0.25)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g++) {
        ctx.beginPath();
        const gy = y + (g + 0.5) * (bandH / 6);
        ctx.moveTo(0, gy);
        for (let x = 0; x <= 256; x += 32) {
          ctx.lineTo(x, gy + Math.sin(x * 0.05 + i * 2.1 + g) * 1.4);
        }
        ctx.stroke();
      }
      if (horizontalLogs) {
        // Pale mortar chinking seam between logs
        ctx.fillStyle = 'rgba(205, 195, 178, 0.38)';
        ctx.fillRect(0, y + bandH - 2, 256, 2);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createStoneTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#5d6166';
    ctx.fillRect(0, 0, 256, 256);
    const rows = 8;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r++) {
      let x = (r % 2) * -22;
      while (x < 256) {
        const w = 32 + ((r * 19 + x * 7) % 28);
        const shade = 78 + ((r * 31 + x * 13) % 45);
        ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 6})`;
        ctx.fillRect(x + 2, r * rh + 2, w - 4, rh - 4);
        ctx.strokeStyle = '#36393d';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, r * rh + 2, w - 4, rh - 4);
        x += w;
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildCabin(
    cfg: (typeof CABIN_PLACEMENTS)[number],
    groundY: number
  ): { cabinGroup: THREE.Group; chimneyTop: THREE.Vector3; porchWorld: THREE.Vector3 } {
    const g = new THREE.Group();
    g.position.set(cfg.x, groundY - 0.15, cfg.z);
    g.rotation.y = cfg.yaw;
    g.scale.setScalar(cfg.scale);

    const w = cfg.width;
    const d = cfg.depth;
    const wallH = 3.1;
    const ridgeH = 2.45;
    const foundationH = 0.72;

    const stoneMat = new THREE.MeshStandardMaterial({
      map: this.stoneTex,
      roughness: 0.92,
      metalness: 0.04,
    });
    const logMat = new THREE.MeshStandardMaterial({
      map: this.logTex,
      roughness: 0.86,
      metalness: 0.02,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x352216,
      roughness: 0.88,
    });
    const roofBaseMat = new THREE.MeshStandardMaterial({
      map: this.roofWoodTex,
      roughness: 0.88,
    });

    // Stone masonry foundation (sunk deep into hillside so no floating corners)
    const foundation = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, foundationH + 1.4, d + 1.9), stoneMat);
    foundation.position.set(0, foundationH * 0.5 - 0.7, 0.55);
    foundation.castShadow = true;
    foundation.receiveShadow = true;
    g.add(foundation);

    // Main cabin timber core
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), logMat);
    body.position.set(0, foundationH + wallH * 0.5, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Corner interlocking notched log ends protruding authentically
    const logGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.56, 7);
    const logRows = 8;
    const cornerSigns = [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ];
    for (let r = 0; r < logRows; r++) {
      const ly = foundationH + 0.22 + r * ((wallH - 0.3) / logRows);
      for (const [sx, sz] of cornerSigns) {
        const stubX = new THREE.Mesh(logGeo, logMat);
        stubX.rotation.z = Math.PI / 2;
        stubX.position.set(sx * (w * 0.5 + 0.14), ly, sz * (d * 0.5 - 0.18));
        stubX.castShadow = true;
        g.add(stubX);

        const stubZ = new THREE.Mesh(logGeo, logMat);
        stubZ.rotation.x = Math.PI / 2;
        stubZ.position.set(sx * (w * 0.5 - 0.18), ly + 0.12, sz * (d * 0.5 + 0.14));
        stubZ.castShadow = true;
        g.add(stubZ);
      }
    }

    // Triangular front & back gable walls
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-w * 0.5, 0);
    gableShape.lineTo(w * 0.5, 0);
    gableShape.lineTo(0, ridgeH);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: d, bevelEnabled: false });
    gableGeo.translate(0, 0, -d * 0.5);
    const gableMesh = new THREE.Mesh(gableGeo, logMat);
    gableMesh.position.set(0, foundationH + wallH, 0);
    gableMesh.castShadow = true;
    gableMesh.receiveShadow = true;
    g.add(gableMesh);

    // Pitched overhanging roof planes
    const roofOverhangX = 0.85;
    const roofOverhangZ = 1.75; // extends forward over timber porch
    const halfSpan = w * 0.5 + roofOverhangX;
    const slopeLen = Math.hypot(halfSpan, ridgeH + 0.32);
    const slopeAngle = Math.atan2(ridgeH + 0.32, halfSpan);
    const roofLenZ = d + roofOverhangZ * 1.45;
    const roofCenterZ = 0.52;

    const roofSnowMat = new THREE.MeshStandardMaterial({
      color: 0xeef5fc,
      roughness: 0.78,
      metalness: 0.04,
    });
    this.roofSnowMaterials.push(roofSnowMat);

    for (const side of [-1, 1]) {
      const planeGroup = new THREE.Group();
      planeGroup.position.set(0, foundationH + wallH + ridgeH + 0.18, roofCenterZ);
      planeGroup.rotation.z = -side * slopeAngle;

      const plank = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.2, roofLenZ), roofBaseMat);
      plank.position.set(side * slopeLen * 0.5, 0, 0);
      plank.castShadow = true;
      plank.receiveShadow = true;
      planeGroup.add(plank);

      // Dynamic accumulating rooftop snow blanket (thickness scaled dynamically with weather!)
      const snowCap = new THREE.Mesh(
        new THREE.BoxGeometry(slopeLen + 0.14, 0.42, roofLenZ + 0.14),
        roofSnowMat
      );
      snowCap.position.set(side * slopeLen * 0.5, 0.22, 0);
      snowCap.castShadow = true;
      snowCap.receiveShadow = true;
      planeGroup.add(snowCap);
      this.roofSnowMeshes.push(snowCap);

      g.add(planeGroup);
    }

    // Translucent glistening icicles along both roof eaves!
    const icicleGeo = new THREE.ConeGeometry(0.036, 0.48, 5);
    icicleGeo.rotateX(Math.PI);
    const icicleMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9f0ff,
      roughness: 0.12,
      metalness: 0.05,
      transmission: 0.68,
      transparent: true,
      opacity: 0.82,
    });
    const icicleCount = 34;
    const icicles = new THREE.InstancedMesh(icicleGeo, icicleMat, icicleCount);
    const eaveX = halfSpan - 0.12;
    const eaveY = foundationH + wallH - 0.15;
    const tmp = new THREE.Object3D();
    for (let i = 0; i < icicleCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const t = Math.floor(i / 2) / (icicleCount / 2 - 1);
      const iz = roofCenterZ - roofLenZ * 0.46 + t * roofLenZ * 0.92;
      const lenScale = 0.55 + ((i * 37) % 100) / 100 * 1.15;
      tmp.position.set(side * eaveX, eaveY - 0.18 * lenScale, iz);
      tmp.scale.set(0.8 + (i % 3) * 0.2, lenScale, 0.8 + (i % 3) * 0.2);
      tmp.rotation.set(0, i * 1.1, 0);
      tmp.updateMatrix();
      icicles.setMatrixAt(i, tmp.matrix);
    }
    icicles.instanceMatrix.needsUpdate = true;
    g.add(icicles);
    this.icicleMeshes.push(icicles);

    // Timber front porch + posts + steps + firewood pile
    const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.22, 1.9), trimMat);
    porchDeck.position.set(0, foundationH, d * 0.5 + 0.92);
    porchDeck.receiveShadow = true;
    g.add(porchDeck);

    const postGeo = new THREE.CylinderGeometry(0.11, 0.12, wallH + 0.2, 8);
    for (const px of [-w * 0.45, -w * 0.16, w * 0.16, w * 0.45]) {
      const post = new THREE.Mesh(postGeo, trimMat);
      post.position.set(px, foundationH + wallH * 0.5, d * 0.5 + 1.65);
      post.castShadow = true;
      g.add(post);
    }

    // Porch steps
    for (let st = 0; st < 3; st++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.22, 0.42), trimMat);
      step.position.set(0, foundationH - (st + 1) * 0.21, d * 0.5 + 1.95 + st * 0.38);
      step.receiveShadow = true;
      g.add(step);
    }

    // Heavy timber door with iron handle
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.25, 0.14), trimMat);
    door.position.set(0, foundationH + 1.15, d * 0.5 + 0.04);
    g.add(door);

    // Glowing multi-pane frosted winter windows
    const winMat = new THREE.MeshStandardMaterial({
      color: 0xffd79b,
      emissive: new THREE.Color(0xff9a38),
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });
    this.windowMaterials.push(winMat);

    const addWindow = (wx: number, wy: number, wz: number, rotY: number, ww = 1.25, wh = 1.15) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = rotY;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.18, wh + 0.18, 0.14), trimMat);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), winMat);
      pane.position.z = 0.08;
      // Mullions
      const mV = new THREE.Mesh(new THREE.BoxGeometry(0.06, wh, 0.18), trimMat);
      const mH = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.06, 0.18), trimMat);
      wg.add(frame, pane, mV, mH);
      g.add(wg);
    };

    // Front windows flanking door + gable attic window + side windows
    addWindow(-w * 0.3, foundationH + 1.65, d * 0.5 + 0.02, 0);
    addWindow(w * 0.3, foundationH + 1.65, d * 0.5 + 0.02, 0);
    addWindow(0, foundationH + wallH + 0.95, d * 0.5 + 0.02, 0, 0.9, 0.85);
    addWindow(-w * 0.5 - 0.02, foundationH + 1.65, 0, -Math.PI / 2, 1.35, 1.15);
    addWindow(w * 0.5 + 0.02, foundationH + 1.65, 0, Math.PI / 2, 1.35, 1.15);

    // Stone Chimney rising out of roof
    const chimneyH = wallH + ridgeH + 1.6;
    const chimneyX = w * 0.32;
    const chimneyZ = -d * 0.22;
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.15, chimneyH, 1.15), stoneMat);
    chimney.position.set(chimneyX, foundationH + chimneyH * 0.5, chimneyZ);
    chimney.castShadow = true;
    chimney.receiveShadow = true;
    g.add(chimney);

    // Stacked firewood pile under porch eave
    const fireLogGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.72, 6);
    fireLogGeo.rotateX(Math.PI / 2);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5 - row; col++) {
        const fl = new THREE.Mesh(fireLogGeo, logMat);
        fl.position.set(
          -w * 0.34 + col * 0.19 + row * 0.09,
          foundationH + 0.16 + row * 0.16,
          d * 0.5 + 0.58
        );
        g.add(fl);
      }
    }

    // Hanging porch lantern with warm glowing point light
    const lanternGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.09, 0.26, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd584 })
    );
    lanternGlass.position.set(0.82, foundationH + 2.55, d * 0.5 + 1.48);
    g.add(lanternGlass);

    const light = new THREE.PointLight(0xffa042, 3.2, 20, 1.7);
    light.position.set(0.82, foundationH + 2.45, d * 0.5 + 1.55);
    g.add(light);
    this.cabinLights.push(light);

    g.updateMatrixWorld(true);
    const chimneyTop = new THREE.Vector3(chimneyX, foundationH + chimneyH + 0.25, chimneyZ).applyMatrix4(
      g.matrixWorld
    );
    const porchWorld = new THREE.Vector3(0, 0, d * 0.5 + 3.4).applyMatrix4(g.matrixWorld);

    return { cabinGroup: g, chimneyTop, porchWorld };
  }

  private buildLakePier(terrain: TerrainSystem): void {
    // Walk outward from LAKE_CENTER toward NE village trail (+0.82, -0.57) until we hit solid dry shore!
    const dirToShoreX = 0.84;
    const dirToShoreZ = -0.54;
    let shoreDist = 24;
    for (let d = 14; d <= 45; d += 0.5) {
      const sx = LAKE_CENTER.x + dirToShoreX * d;
      const sz = LAKE_CENTER.y + dirToShoreZ * d;
      if (terrain.getBaseHeight(sx, sz) >= LAKE_LEVEL + 0.35) {
        shoreDist = d + 1.2; // anchor abutment solidly 1.2m into the dry snowy bank!
        break;
      }
    }

    const px = LAKE_CENTER.x + dirToShoreX * shoreDist;
    const pz = LAKE_CENTER.y + dirToShoreZ * shoreDist;
    // Point pier directly outward into the frozen lake (opposite of dirToShore)
    const pierYaw = Math.atan2(-dirToShoreX, -dirToShoreZ);

    const pierGroup = new THREE.Group();
    pierGroup.position.set(px, LAKE_LEVEL + 0.44, pz);
    pierGroup.rotation.y = pierYaw;

    const woodMat = new THREE.MeshStandardMaterial({ map: this.roofWoodTex, roughness: 0.9 });
    const stoneMat = new THREE.MeshStandardMaterial({ map: this.stoneTex, roughness: 0.92 });

    // Stone shoreline abutment solidly connecting the pier into the snowy shore bank
    const abutment = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 2.2), stoneMat);
    abutment.position.set(0, -0.55, -0.4);
    abutment.castShadow = true;
    abutment.receiveShadow = true;
    pierGroup.add(abutment);

    // Timber stringer beams running beneath planks
    for (const sx of [-1.05, 0, 1.05]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 8.6), woodMat);
      beam.position.set(sx, -0.14, 4.1);
      pierGroup.add(beam);
    }

    // Deck planks stretching 8.5m cleanly from the snowy shore out onto the frozen ice!
    for (let i = 0; i < 21; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 0.36), woodMat);
      plank.position.set(0, 0, i * 0.41);
      plank.castShadow = true;
      plank.receiveShadow = true;
      pierGroup.add(plank);
    }

    // Heavy timber pilings + rustic rope railing posts
    const postGeo = new THREE.CylinderGeometry(0.12, 0.13, 3.2, 7);
    for (let i = 0; i < 5; i++) {
      for (const sx of [-1.18, 1.18]) {
        const post = new THREE.Mesh(postGeo, woodMat);
        post.position.set(sx, -0.65, i * 2.0 + 0.4);
        post.castShadow = true;
        pierGroup.add(post);
      }
    }
    // Side handrails
    for (const sx of [-1.18, 1.18]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 8.2), woodMat);
      rail.position.set(sx, 0.85, 4.2);
      pierGroup.add(rail);
    }

    // Pier end lantern post
    const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 7), woodMat);
    lPost.position.set(1.18, 1.15, 8.2);
    pierGroup.add(lPost);
    const lBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd078 })
    );
    lBulb.position.set(0.92, 2.15, 8.2);
    pierGroup.add(lBulb);
    const lLight = new THREE.PointLight(0xff9b3a, 2.5, 16, 1.8);
    lLight.position.set(0.92, 2.1, 8.2);
    pierGroup.add(lLight);
    this.cabinLights.push(lLight);

    this.group.add(pierGroup);
  }

  private buildTrailLanterns(terrain: TerrainSystem): void {
    const lanternSpots: [number, number][] = [
      [8.0, 5.2],
      [13.5, -5.8],
      [-4.5, -16.8],
      [25.5, 10.2],
      [-18.5, -14.5],
      [16.0, 20.5],
    ];
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.9 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });

    for (const [x, z] of lanternSpots) {
      const y = terrain.getBaseHeight(x, z);
      // Strictly keep trail lanterns on dry snowy ground above the frozen lake surface
      if (y < LAKE_LEVEL + 0.32) continue;
      const lg = new THREE.Group();
      lg.position.set(x, y - 0.12, z);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 6), woodMat);
      post.position.y = 1.25;
      post.castShadow = true;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), woodMat);
      arm.position.set(0.24, 2.4, 0);
      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.22, 6), bulbMat);
      bulb.position.set(0.46, 2.22, 0);
      lg.add(post, arm, bulb);

      const pt = new THREE.PointLight(0xff9f3e, 2.0, 14, 1.85);
      pt.position.set(0.46, 2.15, 0);
      lg.add(pt);
      this.cabinLights.push(pt);
      this.group.add(lg);
    }
  }

  private buildChimneySmoke(origins: THREE.Vector3[]): THREE.Points {
    const puffsPerChimney = 34;
    const total = origins.length * puffsPerChimney;

    this.smokePosArr = new Float32Array(total * 3);
    this.smokeAlphaArr = new Float32Array(total);
    this.smokeSizeArr = new Float32Array(total);

    for (const origin of origins) {
      for (let i = 0; i < puffsPerChimney; i++) {
        const maxAge = 6.8 + (i % 5) * 0.75;
        this.smokePuffs.push({
          origin: origin.clone(),
          pos: origin.clone(),
          age: (i / puffsPerChimney) * maxAge,
          maxAge,
          seed: i * 1.73 + origin.x,
        });
      }
    }

    this.smokeGeo = new THREE.BufferGeometry();
    this.smokeGeo.setAttribute('position', new THREE.BufferAttribute(this.smokePosArr, 3));
    this.smokeGeo.setAttribute('aAlpha', new THREE.BufferAttribute(this.smokeAlphaArr, 1));
    this.smokeGeo.setAttribute('aSize', new THREE.BufferAttribute(this.smokeSizeArr, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color(0xcbd5e2) },
      },
      vertexShader: /* glsl */ `
        attribute float aAlpha;
        attribute float aSize;
        varying float vAlpha;
        void main() {
          vAlpha = aAlpha;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float dist = max(1.0, -mvPos.z);
          gl_PointSize = clamp((aSize * 260.0) / dist, 4.0, 110.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float r = length(c);
          if (r > 0.5) discard;
          // Wispy Gaussian feather so smoke looks like soft organic woodsmoke, never hard circles
          float wisp = exp(-r * r * 14.0);
          gl_FragColor = vec4(uColor, wisp * vAlpha);
        }
      `,
    });

    const pts = new THREE.Points(this.smokeGeo, mat);
    pts.frustumCulled = false;
    pts.renderOrder = 4;
    return pts;
  }

  public update(
    dt: number,
    time: number,
    windX: number,
    windZ: number,
    nightFactor: number,
    roofSnowLevel: number,
    temperature: number
  ): void {
    // Animate warm cabin windows & porch lanterns glowing smoothly at dusk/night
    const warmStrength = 0.22 + nightFactor * 2.15;
    for (const wm of this.windowMaterials) {
      wm.emissiveIntensity = warmStrength;
    }
    for (let i = 0; i < this.cabinLights.length; i++) {
      const flicker = 0.93 + 0.07 * Math.sin(time * 7.2 + i * 2.1) * Math.cos(time * 11.4 + i);
      this.cabinLights[i].intensity = (0.35 + nightFactor * 5.2) * flicker;
    }

    // Dynamic rooftop snow accumulation & melting!
    const snowThickness = Math.max(0.02, Math.min(1.65, roofSnowLevel));
    for (const rMesh of this.roofSnowMeshes) {
      rMesh.visible = snowThickness > 0.05;
      rMesh.scale.y = snowThickness;
      rMesh.position.y = 0.1 + snowThickness * 0.14;
    }
    const meltWet = Math.max(0, Math.min(1, (temperature + 0.5) / 6.0));
    for (const rm of this.roofSnowMaterials) {
      rm.roughness = 0.78 - meltWet * 0.35;
    }
    // Icicles shrink/melt when temperature rises well above freezing
    const icicleScale = Math.max(0.0, Math.min(1.0, 1.0 - (temperature - 1.5) / 7.5));
    for (const ic of this.icicleMeshes) {
      ic.visible = icicleScale > 0.06;
      ic.scale.set(1, icicleScale, 1);
    }

    // Wind-bent rising chimney smoke plumes (soft wispy billboards)
    const smokeCol = (this.smokePoints.material as THREE.ShaderMaterial).uniforms.uColor.value as THREE.Color;
    smokeCol.setRGB(0.84 - nightFactor * 0.42, 0.87 - nightFactor * 0.40, 0.92 - nightFactor * 0.34);

    for (let i = 0; i < this.smokePuffs.length; i++) {
      const p = this.smokePuffs[i];
      p.age += dt;
      if (p.age >= p.maxAge) {
        p.age -= p.maxAge;
        p.pos.copy(p.origin);
      }
      const t = p.age / p.maxAge;
      const rise = 2.05 * (1.0 - t * 0.35);
      p.pos.x = p.origin.x + windX * p.age * 0.22 + Math.sin(time * 1.4 + p.seed + t * 5.0) * (0.2 + t * 1.05);
      p.pos.y = p.origin.y + p.age * rise;
      p.pos.z = p.origin.z + windZ * p.age * 0.22 + Math.cos(time * 1.2 + p.seed + t * 4.2) * (0.2 + t * 1.05);

      this.smokePosArr[i * 3 + 0] = p.pos.x;
      this.smokePosArr[i * 3 + 1] = p.pos.y;
      this.smokePosArr[i * 3 + 2] = p.pos.z;
      this.smokeSizeArr[i] = 0.85 + t * 3.4;
      this.smokeAlphaArr[i] = Math.sin(Math.min(1, t * 4.0) * Math.PI * 0.5) * Math.pow(1.0 - t, 1.4) * (0.24 - nightFactor * 0.08);
    }
    (this.smokeGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.smokeGeo.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;
    (this.smokeGeo.attributes.aAlpha as THREE.BufferAttribute).needsUpdate = true;
  }
}
