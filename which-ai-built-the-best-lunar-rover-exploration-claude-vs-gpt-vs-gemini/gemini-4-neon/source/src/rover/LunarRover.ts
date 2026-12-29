import * as THREE from 'three';
import { ProceduralTextureLibrary } from '../textures/ProceduralTextures';
import { applySubsurfaceScattering, createVolumetricBeamMaterial } from '../rendering/Shaders';

export interface WheelRig {
  index: number;
  name: string;
  localHardpoint: THREE.Vector3; // Chassis-space suspension anchor
  isLeft: boolean;
  steerFactor: number;           // +1 front, 0 mid, -0.42 rear
  hubGroup: THREE.Group;         // Moves vertically with suspension
  steerGroup: THREE.Group;       // Rotates around Y for steering
  wheelMesh: THREE.Group;        // Spins around X for rolling/slip
  upperArm: THREE.Mesh;
  lowerArm: THREE.Mesh;
  strutMesh: THREE.Mesh;
  suspensionOffset: number;      // current vertical displacement relative to hardpoint
  steerAngle: number;
  spinAngle: number;
  grounded: boolean;
  slip: number;
  worldContact: THREE.Vector3;
  contactNormal: THREE.Vector3;
  contactAO: THREE.Mesh;
}

export class LunarRover {
  public readonly root = new THREE.Group();         // World transform of rover chassis
  public readonly chassisGroup = new THREE.Group(); // Chassis geometry (used for sharp motion-blur mask)
  public readonly wheels: WheelRig[] = [];

  public readonly wheelRadius = 0.52;
  public readonly wheelWidth = 0.36;
  public readonly suspensionRestLength = 0.56;

  // Dynamic accessories
  private dishPivot!: THREE.Group;
  private beaconLight!: THREE.PointLight;
  private beaconBulb!: THREE.MeshStandardMaterial;
  private brakeMat!: THREE.MeshStandardMaterial;
  private headSpotLeft!: THREE.SpotLight;
  private headSpotRight!: THREE.SpotLight;
  private headBeamLeft!: THREE.Mesh;
  private headBeamRight!: THREE.Mesh;
  private headBeamIntensity = { value: 0.0 };
  private headLensMat!: THREE.MeshStandardMaterial;

  // Robotic scientific sample arm
  private armTurret!: THREE.Group;
  private armUpper!: THREE.Group;
  private armFore!: THREE.Group;
  private laserBeam!: THREE.Mesh;
  private laserGlow!: THREE.PointLight;

  // Dynamic underneath Ambient Occlusion contact plane (in world space, added to scene separately)
  public readonly aoGroup = new THREE.Group();
  private chassisAO!: THREE.Mesh;

  // Cockpit camera mount point
  public readonly cockpitMount = new THREE.Object3D();
  public readonly wheelCamMount = new THREE.Object3D();

  public headlightsEnabled = true;

  constructor(
    textures: ProceduralTextureLibrary,
    sunDirUniform: { value: THREE.Vector3 },
    timeUniform: { value: number }
  ) {
    this.root.name = 'ArtemisLunarRover';
    this.root.add(this.chassisGroup);

    // Shared photorealistic PBR materials
    const whiteMetalMat = new THREE.MeshStandardMaterial({
      map: textures.metalPanel.map,
      normalMap: textures.metalPanel.normalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: textures.metalPanel.roughnessMap,
      roughness: 0.44,
      metalness: 0.48,
      color: 0xdce3ec,
    });

    const titaniumMat = new THREE.MeshStandardMaterial({
      map: textures.metalPanel.map,
      normalMap: textures.metalPanel.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: textures.metalPanel.roughnessMap,
      roughness: 0.36,
      metalness: 0.78,
      color: 0x68717f,
    });

    const darkFrameMat = new THREE.MeshStandardMaterial({
      roughness: 0.48,
      metalness: 0.78,
      color: 0x262a32,
    });

    const goldFoilMat = new THREE.MeshStandardMaterial({
      map: textures.goldFoil.map,
      normalMap: textures.goldFoil.normalMap,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: textures.goldFoil.roughnessMap,
      roughness: 0.34,
      metalness: 0.86,
      color: 0xe6b650,
    });

    const solarMat = new THREE.MeshStandardMaterial({
      map: textures.solarPanel.map,
      normalMap: textures.solarPanel.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughnessMap: textures.solarPanel.roughnessMap,
      roughness: 0.11,
      metalness: 0.55,
      color: 0xd0e4ff,
      envMapIntensity: 2.0,
    });

    const visorGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1628,
      roughness: 0.06,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0,
      envMapIntensity: 2.2,
    });

    // Translucent thermal protective equipment cover with Subsurface Scattering (SSS)
    const sssCoverMat = new THREE.MeshStandardMaterial({
      map: textures.thermalFabric.map,
      normalMap: textures.thermalFabric.normalMap,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: textures.thermalFabric.roughnessMap,
      roughness: 0.72,
      metalness: 0.04,
      color: 0xf4eee2,
    });
    applySubsurfaceScattering(sssCoverMat, {
      sssColor: 0xffca80,
      thickness: 0.75,
      power: 2.4,
      distortion: 0.45,
      ambient: 0.12,
      sunDirUniform,
    });

    const tireMat = new THREE.MeshStandardMaterial({
      map: textures.tireMesh.map,
      normalMap: textures.tireMesh.normalMap,
      normalScale: new THREE.Vector2(1.9, 1.9),
      roughnessMap: textures.tireMesh.roughnessMap,
      roughness: 0.82,
      metalness: 0.24,
    });

    const accentOrangeMat = new THREE.MeshStandardMaterial({
      color: 0xe6681c,
      roughness: 0.36,
      metalness: 0.25,
    });

    // --- 1. MAIN LOWER TUB & GOLD MLI BELLY ---
    // Rover faces -Z (Three.js forward convention)
    const belly = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.42, 3.65), goldFoilMat);
    belly.position.set(0, 0.12, 0.02);
    belly.castShadow = true;
    belly.receiveShadow = true;
    this.chassisGroup.add(belly);

    // Structural lower spaceframe rails
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 3.92), darkFrameMat);
      rail.position.set(side * 0.94, 0.08, 0);
      rail.castShadow = true;
      this.chassisGroup.add(rail);

      // Side battery/avionics pods wrapped in gold foil + titanium guards
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 1.45), goldFoilMat);
      pod.position.set(side * 1.0, 0.34, 0.18);
      pod.castShadow = true;
      this.chassisGroup.add(pod);
    }

    // --- 2. PRESSURIZED FORWARD CABIN & SENSOR NOSE ---
    const cabinBody = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.76, 1.85), whiteMetalMat);
    cabinBody.position.set(0, 0.68, -0.58);
    cabinBody.castShadow = true;
    cabinBody.receiveShadow = true;
    this.chassisGroup.add(cabinBody);

    // Sloped forward nose cowl
    const nose = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.56, 0.92), whiteMetalMat);
    nose.position.set(0, 0.54, -1.68);
    nose.rotation.x = 0.28;
    nose.castShadow = true;
    this.chassisGroup.add(nose);

    // Panoramic reflective protective cockpit visor glass
    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.46, 0.78), visorGlassMat);
    visor.position.set(0, 0.84, -1.36);
    visor.rotation.x = -0.34;
    this.chassisGroup.add(visor);

    // Forward bumper bar & tow hooks
    const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.92, 12), titaniumMat);
    bumper.rotation.z = Math.PI / 2;
    bumper.position.set(0, 0.14, -2.14);
    bumper.castShadow = true;
    this.chassisGroup.add(bumper);

    // --- 3. TRANSLUCENT SSS PROTECTIVE EQUIPMENT COVER (TOP CARGO / LIFE SUPPORT SHROUD) ---
    const shroud = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.76, 1.38, 16, 1, false, 0, Math.PI),
      sssCoverMat
    );
    shroud.rotation.z = Math.PI / 2;
    shroud.rotation.y = Math.PI / 2;
    shroud.scale.set(1.05, 0.72, 1.0);
    shroud.position.set(0, 0.98, 0.55);
    shroud.castShadow = true;
    shroud.receiveShadow = true;
    this.chassisGroup.add(shroud);

    // High-visibility mission stripe & roll-cage hoops
    const rollBar = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.045, 10, 22, Math.PI), accentOrangeMat);
    rollBar.position.set(0, 0.92, -0.18);
    rollBar.castShadow = true;
    this.chassisGroup.add(rollBar);

    const rearRollBar = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.045, 10, 22, Math.PI), titaniumMat);
    rearRollBar.position.set(0, 0.90, 1.25);
    rearRollBar.castShadow = true;
    this.chassisGroup.add(rearRollBar);

    // --- 4. REAR RTG RADIATOR DECK & DUAL DEPLOYED SOLAR WINGS ---
    const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.56, 1.42), titaniumMat);
    rearDeck.position.set(0, 0.58, 1.18);
    rearDeck.castShadow = true;
    rearDeck.receiveShadow = true;
    this.chassisGroup.add(rearDeck);

    // Twin cylindrical O2 & battery cryo tanks at rear corners
    for (const side of [-1, 1]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.95, 14), whiteMetalMat);
      tank.rotation.x = Math.PI / 2;
      tank.position.set(side * 0.62, 0.96, 1.28);
      tank.castShadow = true;
      this.chassisGroup.add(tank);

      // Angled RTG cooling radiator fins at rear tail
      const rtg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.42), darkFrameMat);
      rtg.position.set(side * 0.46, 0.56, 1.98);
      rtg.rotation.x = -0.3;
      this.chassisGroup.add(rtg);

      // Angled dual Solar Panels mounted on rear deck frame
      const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 1.38), titaniumMat);
      panelFrame.position.set(side * 0.66, 1.32, 0.88);
      panelFrame.rotation.z = side * -0.16;
      panelFrame.rotation.x = 0.08;
      panelFrame.castShadow = true;
      this.chassisGroup.add(panelFrame);

      const panelFace = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.30), solarMat);
      panelFace.rotation.x = -Math.PI / 2;
      panelFace.position.y = 0.028;
      panelFrame.add(panelFace);
    }

    // --- 5. HIGH-GAIN EARTH-TRACKING PARABOLIC DISH & SENSOR MAST ---
    const mastPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.78, 10), titaniumMat);
    mastPost.position.set(-0.48, 1.42, -0.78);
    mastPost.castShadow = true;
    this.chassisGroup.add(mastPost);

    // Stereo navigation camera head on mast
    const camHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.22), whiteMetalMat);
    camHead.position.set(-0.48, 1.84, -0.78);
    camHead.castShadow = true;
    this.chassisGroup.add(camHead);

    for (const dx of [-0.11, 0.11]) {
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.06, 12), visorGlassMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(-0.48 + dx, 1.84, -0.90);
      this.chassisGroup.add(lens);
    }

    // Earth-tracking dish on starboard deck
    const dishBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.45, 10), darkFrameMat);
    dishBase.position.set(0.54, 1.24, -0.45);
    this.chassisGroup.add(dishBase);

    this.dishPivot = new THREE.Group();
    this.dishPivot.position.set(0.54, 1.50, -0.45);
    this.chassisGroup.add(this.dishPivot);

    const dishPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.18, 0.03),
      new THREE.Vector2(0.36, 0.11),
      new THREE.Vector2(0.48, 0.22),
    ];
    const dishMesh = new THREE.Mesh(
      new THREE.LatheGeometry(dishPts, 20),
      new THREE.MeshStandardMaterial({
        color: 0xe6e8ee,
        roughness: 0.34,
        metalness: 0.65,
        side: THREE.DoubleSide,
      })
    );
    dishMesh.rotation.x = Math.PI / 2;
    dishMesh.castShadow = true;
    this.dishPivot.add(dishMesh);

    const dishFeed = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.34, 8), goldFoilMat);
    dishFeed.rotation.x = Math.PI / 2;
    dishFeed.position.z = 0.18;
    this.dishPivot.add(dishFeed);

    // --- 6. HEADLIGHTS, VOLUMETRIC DUST BEAMS, BRAKE LEDS & STROBE ---
    this.headLensMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xdff2ff,
      emissiveIntensity: 3.4,
      roughness: 0.1,
    });

    const beamMatLeft = createVolumetricBeamMaterial({
      color: 0xcbe6ff,
      opacity: 0.085,
      timeUniform,
      intensityUniform: this.headBeamIntensity,
    });
    const beamMatRight = beamMatLeft.clone();
    beamMatRight.uniforms.uIntensity = this.headBeamIntensity;
    beamMatRight.uniforms.uTime = timeUniform;

    // Orient volumetric headlight cone FORWARD (-Z) out of headlamps!
    const beamGeom = new THREE.CylinderGeometry(0.14, 2.5, 14, 18, 1, true);
    beamGeom.translate(0, -7, 0);
    beamGeom.rotateX(Math.PI / 2);

    const createHeadlamp = (x: number, isLeft: boolean) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.18), darkFrameMat);
      pod.position.set(x, 0.56, -2.06);
      this.chassisGroup.add(pod);

      const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.11), this.headLensMat);
      lens.position.set(x, 0.56, -2.155);
      lens.rotation.y = Math.PI;
      this.chassisGroup.add(lens);

      const spot = new THREE.SpotLight(0xeef6ff, 26, 62, Math.PI * 0.24, 0.58, 1.55);
      spot.position.set(x, 0.56, -2.14);
      spot.target.position.set(x * 1.15, -0.5, -18);
      this.chassisGroup.add(spot);
      this.chassisGroup.add(spot.target);

      const beam = new THREE.Mesh(beamGeom, isLeft ? beamMatLeft : beamMatRight);
      beam.position.set(x, 0.54, -2.16);
      beam.rotation.x = -0.06;
      this.chassisGroup.add(beam);

      if (isLeft) {
        this.headSpotLeft = spot;
        this.headBeamLeft = beam;
      } else {
        this.headSpotRight = spot;
        this.headBeamRight = beam;
      }
    };
    createHeadlamp(-0.62, true);
    createHeadlamp(0.62, false);

    // Rear brake / tail LED strip
    this.brakeMat = new THREE.MeshStandardMaterial({
      color: 0xff2211,
      emissive: 0xff2211,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    for (const side of [-1, 1]) {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.06), this.brakeMat);
      tail.position.set(side * 0.54, 0.72, 1.92);
      this.chassisGroup.add(tail);
    }

    // Amber safety telemetry strobe on rear rollbar
    this.beaconBulb = new THREE.MeshStandardMaterial({
      color: 0xffaa22,
      emissive: 0xff8800,
      emissiveIntensity: 3.0,
      roughness: 0.15,
    });
    const beaconMesh = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), this.beaconBulb);
    beaconMesh.position.set(0, 1.66, 1.25);
    this.chassisGroup.add(beaconMesh);

    this.beaconLight = new THREE.PointLight(0xff9922, 1.8, 7, 2);
    this.beaconLight.position.copy(beaconMesh.position);
    this.chassisGroup.add(this.beaconLight);

    // --- 7. ARTICULATED ROBOTIC SCIENTIFIC SAMPLE ARM + SPECTROMETER LASER ---
    this.armTurret = new THREE.Group();
    this.armTurret.position.set(0.74, 0.66, -1.52);
    this.chassisGroup.add(this.armTurret);

    const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.18, 12), darkFrameMat);
    this.armTurret.add(turretBase);

    this.armUpper = new THREE.Group();
    this.armUpper.position.set(0, 0.09, 0);
    this.armTurret.add(this.armUpper);

    const upperBeam = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.08), accentOrangeMat);
    upperBeam.position.set(0, 0.31, 0);
    this.armUpper.add(upperBeam);

    this.armFore = new THREE.Group();
    this.armFore.position.set(0, 0.62, 0);
    this.armUpper.add(this.armFore);

    const foreBeam = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.58, 0.065), titaniumMat);
    foreBeam.position.set(0, 0.29, 0);
    this.armFore.add(foreBeam);

    const headPod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.18, 10), darkFrameMat);
    headPod.position.set(0, 0.62, 0);
    this.armFore.add(headPod);

    // Spectrometer laser beam extending from sampling head
    const laserGeom = new THREE.CylinderGeometry(0.014, 0.032, 3.6, 8);
    laserGeom.translate(0, 1.8, 0);
    this.laserBeam = new THREE.Mesh(
      laserGeom,
      new THREE.MeshBasicMaterial({
        color: 0x38f2ff,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.laserBeam.position.set(0, 0.68, 0);
    this.laserBeam.visible = false;
    this.armFore.add(this.laserBeam);

    this.laserGlow = new THREE.PointLight(0x38f2ff, 0, 8, 2);
    this.laserGlow.position.set(0, 0.72, 0);
    this.armFore.add(this.laserGlow);

    // Stowed arm posture
    this.armUpper.rotation.x = 0.72;
    this.armFore.rotation.x = -2.15;

    // --- 8. SIX INDEPENDENT ARTICULATED WHEELS & SUSPENSION ARMS ---
    const wheelConfigs = [
      { name: 'FL', x: -1.32, y: 0.04, z: -1.48, steer: 1.0 },
      { name: 'FR', x: 1.32, y: 0.04, z: -1.48, steer: 1.0 },
      { name: 'ML', x: -1.38, y: 0.04, z: 0.04, steer: 0.0 },
      { name: 'MR', x: 1.38, y: 0.04, z: 0.04, steer: 0.0 },
      { name: 'RL', x: -1.32, y: 0.04, z: 1.54, steer: -0.44 },
      { name: 'RR', x: 1.32, y: 0.04, z: 1.54, steer: -0.44 },
    ];

    const aoDiscTex = this.createContactAOTexture();
    const wheelAOPlane = new THREE.PlaneGeometry(1.35, 1.35);
    wheelAOPlane.rotateX(-Math.PI / 2);

    const armGeom = new THREE.BoxGeometry(0.56, 0.055, 0.14);
    const strutGeom = new THREE.CylinderGeometry(0.048, 0.038, 0.68, 10);
    const tireGeom = new THREE.CylinderGeometry(this.wheelRadius, this.wheelRadius, this.wheelWidth, 28, 1);
    tireGeom.rotateZ(Math.PI / 2);
    const rimGeom = new THREE.CylinderGeometry(this.wheelRadius * 0.58, this.wheelRadius * 0.58, this.wheelWidth * 1.03, 18);
    rimGeom.rotateZ(Math.PI / 2);
    const hubCapGeom = new THREE.CylinderGeometry(0.15, 0.18, this.wheelWidth * 1.12, 12);
    hubCapGeom.rotateZ(Math.PI / 2);
    const fenderGeom = new THREE.CylinderGeometry(
      this.wheelRadius + 0.09,
      this.wheelRadius + 0.09,
      this.wheelWidth + 0.06,
      14,
      1,
      true,
      -Math.PI * 0.34,
      Math.PI * 0.68
    );
    // Align arc cleanly over the TOP (+Y) of the tire, perpendicular to X axle
    fenderGeom.rotateY(Math.PI / 2);
    fenderGeom.rotateZ(Math.PI / 2);

    wheelConfigs.forEach((cfg, idx) => {
      const isLeft = cfg.x < 0;
      const side = isLeft ? -1 : 1;

      const hubGroup = new THREE.Group();
      hubGroup.position.set(cfg.x, cfg.y - this.suspensionRestLength * 0.5, cfg.z);
      this.chassisGroup.add(hubGroup);

      const steerGroup = new THREE.Group();
      hubGroup.add(steerGroup);

      // Protective dust mudguard mounted on steering knuckle
      const fender = new THREE.Mesh(fenderGeom, whiteMetalMat);
      fender.castShadow = true;
      steerGroup.add(fender);

      // Electric hub motor brake housing
      const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.24, 12), darkFrameMat);
      motor.rotation.z = Math.PI / 2;
      motor.position.x = -side * 0.16;
      steerGroup.add(motor);

      // Rotating tire + rim + visible spokes
      const wheelMesh = new THREE.Group();
      steerGroup.add(wheelMesh);

      const tire = new THREE.Mesh(tireGeom, tireMat);
      tire.castShadow = true;
      tire.receiveShadow = true;
      wheelMesh.add(tire);

      const rim = new THREE.Mesh(rimGeom, titaniumMat);
      wheelMesh.add(rim);

      const hubCap = new THREE.Mesh(hubCapGeom, accentOrangeMat);
      wheelMesh.add(hubCap);

      // 6 radial spokes so wheel spin and slippage are unmistakably visible!
      for (let s = 0; s < 6; s++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(this.wheelWidth * 1.07, 0.055, this.wheelRadius * 1.08), darkFrameMat);
        spoke.rotation.x = (s * Math.PI) / 3;
        wheelMesh.add(spoke);
      }

      // Articulated double-wishbone control arms & coilover strut
      const upperArm = new THREE.Mesh(armGeom, titaniumMat);
      upperArm.castShadow = true;
      this.chassisGroup.add(upperArm);

      const lowerArm = new THREE.Mesh(armGeom, darkFrameMat);
      lowerArm.castShadow = true;
      this.chassisGroup.add(lowerArm);

      const strutMesh = new THREE.Mesh(strutGeom, accentOrangeMat);
      strutMesh.castShadow = true;
      this.chassisGroup.add(strutMesh);

      const contactAO = new THREE.Mesh(
        wheelAOPlane,
        new THREE.MeshBasicMaterial({
          map: aoDiscTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
        })
      );
      this.aoGroup.add(contactAO);

      this.wheels.push({
        index: idx,
        name: cfg.name,
        localHardpoint: new THREE.Vector3(cfg.x, cfg.y, cfg.z),
        isLeft,
        steerFactor: cfg.steer,
        hubGroup,
        steerGroup,
        wheelMesh,
        upperArm,
        lowerArm,
        strutMesh,
        suspensionOffset: -this.suspensionRestLength * 0.5,
        steerAngle: 0,
        spinAngle: 0,
        grounded: true,
        slip: 0,
        worldContact: new THREE.Vector3(),
        contactNormal: new THREE.Vector3(0, 1, 0),
        contactAO,
      });
    });

    // Main under-chassis soft Ambient Occlusion shadow plane
    const bodyAOPlane = new THREE.PlaneGeometry(3.4, 5.2);
    bodyAOPlane.rotateX(-Math.PI / 2);
    this.chassisAO = new THREE.Mesh(
      bodyAOPlane,
      new THREE.MeshBasicMaterial({
        map: aoDiscTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    );
    this.aoGroup.add(this.chassisAO);

    // Camera mounts on chassis
    this.cockpitMount.position.set(0, 1.38, -1.02);
    this.chassisGroup.add(this.cockpitMount);
    this.wheelCamMount.position.set(-2.95, 0.62, 1.95);
    this.chassisGroup.add(this.wheelCamMount);
  }

  private createContactAOTexture(): THREE.CanvasTexture {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
    grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.85)');
    grad.addColorStop(0.52, 'rgba(0, 0, 0, 0.48)');
    grad.addColorStop(0.82, 'rgba(0, 0, 0, 0.14)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }

  public setHeadlights(on: boolean): void {
    this.headlightsEnabled = on;
    this.headSpotLeft.visible = on;
    this.headSpotRight.visible = on;
    this.headBeamLeft.visible = on;
    this.headBeamRight.visible = on;
    this.headLensMat.emissiveIntensity = on ? 3.4 : 0.08;
  }

  /**
   * Updates animated visual linkages: suspension wishbones/struts, wheel steering & rolling,
   * Earth-tracking dish, headlight volumetric dust scattering, brake lights, strobe, underbody AO,
   * and robotic sampling arm when extracting minerals.
   */
  public updateVisuals(params: {
    dt: number;
    time: number;
    earthDir: THREE.Vector3;
    braking: boolean;
    airborneDustLevel: number;
    volumetricScale: number;
    terrainHeightAtChassis: number;
    terrainNormalAtChassis: THREE.Vector3;
    samplingTargetWorld: THREE.Vector3 | null;
    samplingActive: boolean;
  }): void {
    const {
      dt,
      time,
      earthDir,
      braking,
      airborneDustLevel,
      volumetricScale,
      terrainHeightAtChassis,
      terrainNormalAtChassis,
      samplingTargetWorld,
      samplingActive,
    } = params;

    // 1. Update each wheel assembly & live wishbone suspension geometry
    const tmpA = new THREE.Vector3();
    const tmpB = new THREE.Vector3();
    const tmpDir = new THREE.Vector3();
    const upAxis = new THREE.Vector3(0, 1, 0);
    const xAxis = new THREE.Vector3(1, 0, 0);
    const q = new THREE.Quaternion();

    for (let i = 0; i < this.wheels.length; i++) {
      const w = this.wheels[i];
      const side = w.isLeft ? -1 : 1;
      const hx = w.localHardpoint.x;
      const hy = w.localHardpoint.y + w.suspensionOffset;
      const hz = w.localHardpoint.z;

      w.hubGroup.position.set(hx, hy, hz);
      w.steerGroup.rotation.y = w.steerAngle;
      w.wheelMesh.rotation.x = w.spinAngle;

      // Connect chassis anchor to wheel knuckle for upper/lower wishbones
      const innerX = side * 0.86;
      const outerX = hx - side * 0.16;

      // Upper wishbone
      tmpA.set(innerX, 0.24, hz);
      tmpB.set(outerX, hy + 0.12, hz);
      w.upperArm.position.copy(tmpA).add(tmpB).multiplyScalar(0.5);
      tmpDir.subVectors(tmpB, tmpA);
      const uLen = tmpDir.length();
      w.upperArm.scale.set(uLen / 0.56, 1, 1);
      q.setFromUnitVectors(xAxis, tmpDir.normalize());
      w.upperArm.quaternion.copy(q);

      // Lower wishbone
      tmpA.set(innerX, -0.02, hz);
      tmpB.set(outerX, hy - 0.10, hz);
      w.lowerArm.position.copy(tmpA).add(tmpB).multiplyScalar(0.5);
      tmpDir.subVectors(tmpB, tmpA);
      const lLen = tmpDir.length();
      w.lowerArm.scale.set(lLen / 0.56, 1, 1);
      q.setFromUnitVectors(xAxis, tmpDir.normalize());
      w.lowerArm.quaternion.copy(q);

      // Telescopic hydraulic strut from upper chassis tower down to wheel hub
      tmpA.set(innerX + side * 0.08, 0.44, hz);
      tmpB.set(outerX - side * 0.04, hy + 0.04, hz);
      w.strutMesh.position.copy(tmpA).add(tmpB).multiplyScalar(0.5);
      tmpDir.subVectors(tmpB, tmpA);
      const sLen = tmpDir.length();
      w.strutMesh.scale.set(1, sLen / 0.68, 1);
      q.setFromUnitVectors(upAxis, tmpDir.normalize());
      w.strutMesh.quaternion.copy(q);

      // Per-wheel contact AO disc on lunar regolith
      if (w.grounded) {
        w.contactAO.visible = true;
        w.contactAO.position.copy(w.worldContact).addScaledVector(w.contactNormal, 0.035);
        w.contactAO.quaternion.setFromUnitVectors(upAxis, w.contactNormal);
      } else {
        w.contactAO.visible = false;
      }
    }

    // 2. Under-chassis Ambient Occlusion softens gracefully when jumping off crater crests
    const clearance = Math.max(0, this.root.position.y - terrainHeightAtChassis);
    const aoStrength = THREE.MathUtils.clamp(1.0 - (clearance - 0.55) * 0.45, 0.0, 0.84);
    this.chassisAO.visible = aoStrength > 0.02;
    (this.chassisAO.material as THREE.MeshBasicMaterial).opacity = aoStrength;
    this.chassisAO.position.set(this.root.position.x, terrainHeightAtChassis + 0.045, this.root.position.z);
    // Align chassis AO horizontally with rover yaw projected onto terrain normal
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.root.quaternion);
    const right = new THREE.Vector3().crossVectors(forward, terrainNormalAtChassis).normalize();
    const projFwd = new THREE.Vector3().crossVectors(terrainNormalAtChassis, right).normalize();
    const m = new THREE.Matrix4().makeBasis(right, terrainNormalAtChassis, projFwd.negate());
    this.chassisAO.quaternion.setFromRotationMatrix(m);

    // 3. Parabolic high-gain dish smoothly tracks Earth in local chassis space
    const invChassisQ = this.root.quaternion.clone().invert();
    const localEarthDir = earthDir.clone().applyQuaternion(invChassisQ).normalize();
    const targetQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), localEarthDir);
    this.dishPivot.quaternion.slerp(targetQ, Math.min(1, dt * 2.5));

    // 4. Brake lights, amber telemetry strobe, and localized volumetric headlight dust beams
    this.brakeMat.emissiveIntensity = braking ? 5.2 : 1.1;
    const pulse = Math.pow(Math.max(0, Math.sin(time * 4.2)), 8.0);
    this.beaconBulb.emissiveIntensity = 0.6 + pulse * 4.5;
    this.beaconLight.intensity = 0.25 + pulse * 2.4;

    // Volumetric headlight beams ONLY scatter visibly when kicked-up airborne lunar dust is present!
    // (Preserves the crisp vacuum clarity of the Moon when stationary on clean rock)
    const targetBeam = this.headlightsEnabled
      ? (0.04 + THREE.MathUtils.clamp(airborneDustLevel, 0, 1.2) * 0.85) * volumetricScale
      : 0.0;
    this.headBeamIntensity.value = THREE.MathUtils.lerp(
      this.headBeamIntensity.value,
      targetBeam,
      Math.min(1, dt * 6)
    );

    // 5. Robotic sampling arm animation during mineral extraction
    if (samplingActive && samplingTargetWorld) {
      const localTarget = this.chassisGroup.worldToLocal(samplingTargetWorld.clone());
      const dx = localTarget.x - this.armTurret.position.x;
      const dz = localTarget.z - this.armTurret.position.z;
      const desiredYaw = Math.atan2(dx, dz);
      this.armTurret.rotation.y = THREE.MathUtils.lerp(this.armTurret.rotation.y, desiredYaw, Math.min(1, dt * 5));
      this.armUpper.rotation.x = THREE.MathUtils.lerp(
        this.armUpper.rotation.x,
        1.12 + Math.sin(time * 5) * 0.06,
        Math.min(1, dt * 5)
      );
      this.armFore.rotation.x = THREE.MathUtils.lerp(
        this.armFore.rotation.x,
        0.55 + Math.cos(time * 6) * 0.08,
        Math.min(1, dt * 5)
      );
      this.laserBeam.visible = true;
      this.laserGlow.intensity = 3.2 + Math.sin(time * 24) * 1.1;
    } else {
      this.armTurret.rotation.y = THREE.MathUtils.lerp(this.armTurret.rotation.y, 0, Math.min(1, dt * 4));
      this.armUpper.rotation.x = THREE.MathUtils.lerp(this.armUpper.rotation.x, 0.72, Math.min(1, dt * 4));
      this.armFore.rotation.x = THREE.MathUtils.lerp(this.armFore.rotation.x, -2.15, Math.min(1, dt * 4));
      this.laserBeam.visible = false;
      this.laserGlow.intensity = 0;
    }
  }
}
