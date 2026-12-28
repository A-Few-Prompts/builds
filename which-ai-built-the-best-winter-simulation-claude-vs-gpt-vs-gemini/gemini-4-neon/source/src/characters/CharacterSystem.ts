import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import {
  CABIN_PLACEMENTS,
  LAKE_LEVEL,
  SNOW_DOMAIN,
  TerrainSystem,
} from '../world/Terrain';
import { SnowSimulation } from '../snow/SnowSimulation';
import { SnowParticleSystems } from '../particles/SnowParticles';
import { AudioManager } from '../audio/AudioManager';
import {
  CameraMode,
  ColliderBox,
  ColliderCylinder,
  STAMP_MODE_FOOTPRINT,
} from '../types';
import { clamp, lerp } from '../utils/noise';

interface RigAssetBundle {
  id: string;
  heightMeters: number;
  baseScene: THREE.Group;
  clips: {
    idle?: THREE.AnimationClip;
    walk?: THREE.AnimationClip;
    run?: THREE.AnimationClip;
    jump?: THREE.AnimationClip;
  };
}

interface LegRigBones {
  hips: THREE.Bone | null;
  spine: THREE.Bone | null;
  head: THREE.Bone | null;
  leftUpLeg: THREE.Bone | null;
  leftLeg: THREE.Bone | null;
  leftFoot: THREE.Bone | null;
  rightUpLeg: THREE.Bone | null;
  rightLeg: THREE.Bone | null;
  rightFoot: THREE.Bone | null;
  upperLegLen: number;
  lowerLegLen: number;
}

export interface CharacterAgent {
  id: string;
  isPlayer: boolean;
  root: THREE.Group;
  model: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  activeActionName: string;
  bones: LegRigBones;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  yaw: number;
  targetYaw: number;
  groundY: number;
  snowDepthUnder: number;
  sinkDepth: number;
  grounded: boolean;
  stridePhase: number;
  lastStepSide: number;
  stepCooldownL: number;
  stepCooldownR: number;
  // Smooth IK state
  pelvisOffsetSmooth: number;
  ikLeftBend: number;
  ikRightBend: number;
  // NPC AI fields
  waypoints: THREE.Vector3[];
  waypointIndex: number;
  waitTimer: number;
  npcSpeedPref: number;
}

const _tmpVecA = new THREE.Vector3();
const _tmpVecB = new THREE.Vector3();
const _tmpVecC = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();

export class CharacterSystem {
  public readonly group = new THREE.Group();
  public player!: CharacterAgent;
  public readonly npcs: CharacterAgent[] = [];
  public readonly allAgents: CharacterAgent[] = [];

  private readonly loader = new GLTFLoader();
  private readonly terrain: TerrainSystem;
  private readonly snowSim: SnowSimulation;
  private readonly particles: SnowParticleSystems;
  private readonly audio: AudioManager;
  private readonly boxColliders: ColliderBox[];
  private readonly cylColliders: ColliderCylinder[];

  // Keyboard input state for playable explorer
  private readonly keys = new Set<string>();
  private jumpQueued = false;
  private iceCreakCooldown = 0;

  constructor(
    terrain: TerrainSystem,
    snowSim: SnowSimulation,
    particles: SnowParticleSystems,
    audio: AudioManager,
    boxColliders: ColliderBox[],
    cylColliders: ColliderCylinder[]
  ) {
    this.group.name = 'CharacterSystem';
    this.terrain = terrain;
    this.snowSim = snowSim;
    this.particles = particles;
    this.audio = audio;
    this.boxColliders = boxColliders;
    this.cylColliders = cylColliders;

    window.addEventListener('keydown', (e) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const code = e.code;
      this.keys.add(code);
      if (code === 'Space') {
        this.jumpQueued = true;
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
    });
  }

  public async loadAll(onProgress?: (msg: string) => void): Promise<void> {
    onProgress?.('Loading Meshy-rigged winter explorer & alpine NPCs…');

    const [explorerBundle, rangerBundle, woodsmanBundle] = await Promise.all([
      this.loadCharacterBundle('explorer', 1.78, true),
      this.loadCharacterBundle('ranger', 1.70, false),
      this.loadCharacterBundle('woodsman', 1.82, false),
    ]);

    // 1. Spawn Playable Winter Mountaineer / Explorer cleanly on snowy village trail overlooking Hearthstone Lodge & Frozen Lake!
    this.player = this.spawnAgent('player-explorer', explorerBundle, true, 8.8, 4.2, -2.55, []);
    this.allAgents.push(this.player);

    // 2. Spawn 4 Autonomous Winter NPCs patrolling cabins, winding trails, frozen lake overlook & forest paths
    const npcConfigs: {
      id: string;
      bundle: RigAssetBundle;
      startX: number;
      startZ: number;
      tint?: THREE.Color;
      waypoints: [number, number][];
    }[] = [
      {
        id: 'npc-ranger-north',
        bundle: rangerBundle,
        startX: -6.5,
        startZ: -16.0,
        waypoints: [
          [-10.5, -20.5], // Pinecrest Cabin porch
          [-2.0, -17.5],
          [14.5, -5.5], // Hearthstone Lodge trail
          [16.5, -10.0], // Hearthstone porch
          [9.5, 2.0],
          [-6.5, 9.5], // Lake Pier approach
          [-20.0, 0.5],
          [-32.0, -7.5],
        ],
      },
      {
        id: 'npc-woodsman-east',
        bundle: woodsmanBundle,
        startX: 25.0,
        startZ: 10.0,
        waypoints: [
          [35.5, 19.5], // Ridgeway Cabin approach
          [34.5, 27.5],
          [20.5, 37.5],
          [4.0, 41.0],
          [3.5, 23.0],
          [9.5, 3.0],
          [16.5, -8.5],
          [24.0, 9.0],
        ],
      },
      {
        id: 'npc-ranger-lake',
        bundle: rangerBundle,
        startX: -19.0,
        startZ: 28.0,
        tint: new THREE.Color(0xd2e0eb), // subtle frosted cool parka tint for distinct second ranger
        waypoints: [
          [-17.0, 18.0], // Walks right across the frozen alpine lake!
          [-33.0, 24.0],
          [-45.0, 32.0],
          [-35.0, 45.0],
          [-15.0, 46.5],
          [-7.5, 13.0],
        ],
      },
      {
        id: 'npc-woodsman-village',
        bundle: woodsmanBundle,
        startX: 11.5,
        startZ: -4.5,
        tint: new THREE.Color(0xdfd3c7),
        waypoints: [
          [16.5, -9.5],
          [7.5, -13.5],
          [-10.0, -17.5],
          [-24.0, -15.0],
          [-16.0, -4.5],
          [-5.0, 8.0],
          [8.0, 4.0],
        ],
      },
    ];

    for (const cfg of npcConfigs) {
      const wps = cfg.waypoints.map(([wx, wz]) => new THREE.Vector3(wx, this.terrain.getWalkableHeight(wx, wz), wz));
      const agent = this.spawnAgent(cfg.id, cfg.bundle, false, cfg.startX, cfg.startZ, 0, wps, cfg.tint);
      this.npcs.push(agent);
      this.allAgents.push(agent);
    }
  }

  private async loadCharacterBundle(id: string, heightMeters: number, hasJump: boolean): Promise<RigAssetBundle> {
    const baseUrl = `./assets/characters/${id}`;
    const loadGltf = (url: string) =>
      new Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] } | null>((resolve) => {
        this.loader.load(
          url,
          (gltf) => resolve({ scene: gltf.scene, animations: gltf.animations }),
          undefined,
          () => resolve(null)
        );
      });

    const [riggedGltf, idleGltf, walkGltf, runGltf, jumpGltf] = await Promise.all([
      loadGltf(`${baseUrl}/rigged.glb`),
      loadGltf(`${baseUrl}/idle.glb`),
      loadGltf(`${baseUrl}/walk.glb`),
      loadGltf(`${baseUrl}/run.glb`),
      hasJump ? loadGltf(`${baseUrl}/jump.glb`) : Promise.resolve(null),
    ]);

    // If a file failed to download, fall back cleanly to whichever GLB succeeded
    const primary = riggedGltf || idleGltf || walkGltf;
    if (!primary) {
      throw new Error(`Failed to load Meshy character GLBs for ${id} from ${baseUrl}`);
    }

    const baseScene = primary.scene;
    baseScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false; // animated skinned meshes shouldn't pop out of view
      }
    });

    // Normalize model height to real-world heightMeters and rest soles cleanly at local y = 0
    baseScene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(baseScene);
    const size = new THREE.Vector3();
    box.getSize(size);
    if (size.y > 0.01) {
      const scale = heightMeters / size.y;
      baseScene.scale.multiplyScalar(scale);
      baseScene.updateMatrixWorld(true);
      const box2 = new THREE.Box3().setFromObject(baseScene);
      baseScene.position.y -= box2.min.y;
    }

    // Collect canonical bone names on the rigged skeleton so animation tracks bind cleanly
    const boneNames = new Set<string>();
    baseScene.traverse((o) => {
      if ((o as THREE.Bone).isBone || o.name) boneNames.add(o.name);
    });

    const cleanClip = (clip: THREE.AnimationClip | undefined, name: string): THREE.AnimationClip | undefined => {
      if (!clip) return undefined;
      const cloned = clip.clone();
      cloned.name = name;
      const keptTracks: THREE.KeyframeTrack[] = [];

      for (const track of cloned.tracks) {
        // Strip root horizontal XZ drift on Hips position tracks while keeping natural vertical bob
        const isPos = track.name.endsWith('.position');
        const nodeName = track.name.split('.')[0];
        if (isPos && /hips|pelvis|root/i.test(nodeName)) {
          const vals = track.values as Float32Array;
          if (vals.length >= 3) {
            const x0 = vals[0];
            const z0 = vals[2];
            for (let i = 0; i < vals.length; i += 3) {
              vals[i] = x0;
              vals[i + 2] = z0;
            }
          }
        }
        // Remap track node prefix if needed (e.g. Armature|mixamorig:Hips -> Hips)
        if (!boneNames.has(nodeName)) {
          const stripped = nodeName.replace(/^.*[:|]/, '');
          if (boneNames.has(stripped)) {
            track.name = track.name.replace(nodeName, stripped);
          }
        }
        keptTracks.push(track);
      }
      cloned.tracks = keptTracks;
      return cloned;
    };

    return {
      id,
      heightMeters,
      baseScene,
      clips: {
        idle: cleanClip(idleGltf?.animations?.[0] || primary.animations?.[0], 'idle'),
        walk: cleanClip(walkGltf?.animations?.[0], 'walk'),
        run: cleanClip(runGltf?.animations?.[0], 'run'),
        jump: cleanClip(jumpGltf?.animations?.[0], 'jump'),
      },
    };
  }

  private findRigBones(model: THREE.Object3D): LegRigBones {
    const bones: THREE.Bone[] = [];
    model.traverse((o) => {
      if ((o as THREE.Bone).isBone) bones.push(o as THREE.Bone);
    });

    const match = (re: RegExp, exclude?: RegExp): THREE.Bone | null => {
      for (const b of bones) {
        if (re.test(b.name) && (!exclude || !exclude.test(b.name))) return b;
      }
      return null;
    };

    const hips = match(/hips|pelvis/i);
    const spine = match(/spine2|spine1|spine/i);
    const head = match(/head/i, /top|end/i);
    const leftUpLeg = match(/(left|l_).*?(upleg|thigh|upperleg)/i) || match(/(upleg|thigh).*?(l|left)/i);
    const leftLeg = match(/(left|l_).*?(leg|shin|calf|knee)/i, /up|upper|foot|toe/i);
    const leftFoot = match(/(left|l_).*?(foot|ankle)/i, /toe/i);
    const rightUpLeg = match(/(right|r_).*?(upleg|thigh|upperleg)/i) || match(/(upleg|thigh).*?(r|right)/i);
    const rightLeg = match(/(right|r_).*?(leg|shin|calf|knee)/i, /up|upper|foot|toe/i);
    const rightFoot = match(/(right|r_).*?(foot|ankle)/i, /toe/i);

    model.updateMatrixWorld(true);
    let upperLegLen = 0.44;
    let lowerLegLen = 0.43;
    if (leftUpLeg && leftLeg && leftFoot) {
      leftUpLeg.getWorldPosition(_tmpVecA);
      leftLeg.getWorldPosition(_tmpVecB);
      leftFoot.getWorldPosition(_tmpVecC);
      upperLegLen = clamp(_tmpVecA.distanceTo(_tmpVecB), 0.25, 0.75);
      lowerLegLen = clamp(_tmpVecB.distanceTo(_tmpVecC), 0.25, 0.75);
    }

    return {
      hips,
      spine,
      head,
      leftUpLeg,
      leftLeg,
      leftFoot,
      rightUpLeg,
      rightLeg,
      rightFoot,
      upperLegLen,
      lowerLegLen,
    };
  }

  private spawnAgent(
    id: string,
    bundle: RigAssetBundle,
    isPlayer: boolean,
    x: number,
    z: number,
    yaw: number,
    waypoints: THREE.Vector3[],
    tint?: THREE.Color
  ): CharacterAgent {
    const root = new THREE.Group();
    root.name = id;

    const model = SkeletonUtils.clone(bundle.baseScene);
    if (tint) {
      model.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const m = o as THREE.Mesh;
          if (Array.isArray(m.material)) {
            m.material = m.material.map((mat) => {
              const c = mat.clone() as THREE.MeshStandardMaterial;
              if (c.color) c.color.multiply(tint);
              return c;
            });
          } else if (m.material) {
            const c = m.material.clone() as THREE.MeshStandardMaterial;
            if (c.color) c.color.multiply(tint);
            m.material = c;
          }
        }
      });
    }

    root.add(model);
    this.group.add(root);

    const mixer = new THREE.AnimationMixer(model);
    const actions: Record<string, THREE.AnimationAction> = {};
    for (const [k, clip] of Object.entries(bundle.clips)) {
      if (!clip) continue;
      const act = mixer.clipAction(clip);
      if (k === 'jump') {
        act.setLoop(THREE.LoopOnce, 1);
        act.clampWhenFinished = true;
      } else {
        act.setLoop(THREE.LoopRepeat, Infinity);
      }
      actions[k] = act;
    }

    const startAnim = actions.idle ? 'idle' : Object.keys(actions)[0] || '';
    if (startAnim && actions[startAnim]) {
      actions[startAnim].play();
    }

    const bones = this.findRigBones(model);
    const groundY = this.terrain.getWalkableHeight(x, z);
    const snowInfo = this.snowSim.getSnowAtCPU(x, z);
    const sinkDepth = clamp(snowInfo.effectiveDepth * 0.56, 0, 0.42);
    const pos = new THREE.Vector3(x, groundY + snowInfo.effectiveDepth - sinkDepth, z);
    root.position.copy(pos);
    root.rotation.y = yaw;

    return {
      id,
      isPlayer,
      root,
      model,
      mixer,
      actions,
      activeActionName: startAnim,
      bones,
      position: pos,
      velocity: new THREE.Vector3(),
      yaw,
      targetYaw: yaw,
      groundY,
      snowDepthUnder: snowInfo.depth,
      sinkDepth,
      grounded: true,
      stridePhase: Math.random() * Math.PI * 2,
      lastStepSide: 1,
      stepCooldownL: 0,
      stepCooldownR: 0,
      pelvisOffsetSmooth: 0,
      ikLeftBend: 0,
      ikRightBend: 0,
      waypoints,
      waypointIndex: 0,
      waitTimer: isPlayer ? 0 : 1.0 + Math.random() * 2.5,
      npcSpeedPref: 1.55 + Math.random() * 0.4,
    };
  }

  private transitionAction(agent: CharacterAgent, nextName: string, fadeSec = 0.22): void {
    if (!agent.actions[nextName] || agent.activeActionName === nextName) return;
    const prev = agent.actions[agent.activeActionName];
    const next = agent.actions[nextName];
    next.reset();
    next.enabled = true;
    next.setEffectiveTimeScale(1);
    next.setEffectiveWeight(1);
    next.play();
    if (prev) {
      prev.crossFadeTo(next, fadeSec, false);
    }
    agent.activeActionName = nextName;
  }

  private resolveCollisions(pos: THREE.Vector3, radius = 0.46): void {
    // Clamp within high-resolution playable alpine snow valley
    const maxBound = SNOW_DOMAIN * 0.47;
    pos.x = clamp(pos.x, -maxBound, maxBound);
    pos.z = clamp(pos.z, -maxBound, maxBound);

    for (const b of this.boxColliders) {
      const cx = clamp(pos.x, b.minX, b.maxX);
      const cz = clamp(pos.z, b.minZ, b.maxZ);
      const dx = pos.x - cx;
      const dz = pos.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq < radius * radius) {
        if (dSq > 1e-6) {
          const d = Math.sqrt(dSq);
          pos.x = cx + (dx / d) * radius;
          pos.z = cz + (dz / d) * radius;
        } else {
          // Inside box fallback: push out along nearest axis
          const dl = Math.abs(pos.x - b.minX);
          const dr = Math.abs(b.maxX - pos.x);
          const dt = Math.abs(pos.z - b.minZ);
          const db = Math.abs(b.maxZ - pos.z);
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) pos.x = b.minX - radius;
          else if (m === dr) pos.x = b.maxX + radius;
          else if (m === dt) pos.z = b.minZ - radius;
          else pos.z = b.maxZ + radius;
        }
      }
    }

    for (const c of this.cylColliders) {
      const dx = pos.x - c.x;
      const dz = pos.z - c.z;
      const minD = c.radius + radius;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD && dSq > 1e-6) {
        const d = Math.sqrt(dSq);
        pos.x = c.x + (dx / d) * minD;
        pos.z = c.z + (dz / d) * minD;
      }
    }
  }

  public setFirstPersonVisibility(mode: CameraMode): void {
    if (!this.player) return;
    // Hide player body in First-Person mode so head/collar never clips the near plane
    this.player.model.visible = mode !== 'first-person';
  }

  public resetPlayerPosition(): void {
    if (!this.player) return;
    const x = 8.8;
    const z = 4.2;
    const y = this.terrain.getWalkableHeight(x, z);
    this.player.position.set(x, y + 0.15, z);
    this.player.velocity.set(0, 0, 0);
    this.player.yaw = -2.55;
    this.player.targetYaw = -2.55;
    this.player.grounded = true;
  }

  public update(
    dt: number,
    cameraYaw: number,
    windDirX: number,
    windDirZ: number,
    effectiveWindSpeed: number,
    snowfallIntensity: number
  ): void {
    if (!this.player) return;
    this.iceCreakCooldown = Math.max(0, this.iceCreakCooldown - dt);

    // 1. Update Playable Explorer movement
    this.updatePlayerMovement(dt, cameraYaw, windDirX, windDirZ, effectiveWindSpeed);

    // 2. Update Autonomous Winter NPCs
    for (const npc of this.npcs) {
      this.updateNpcAI(npc, dt, effectiveWindSpeed, snowfallIntensity);
    }

    // 3. Shared physics, snow sinking, animation blending, 2-bone IK & individual footprints for EVERY character!
    for (const agent of this.allAgents) {
      this.integrateSnowLocomotionAndIK(agent, dt, windDirX, windDirZ, effectiveWindSpeed);
    }
  }

  private updatePlayerMovement(
    dt: number,
    cameraYaw: number,
    windDirX: number,
    windDirZ: number,
    effectiveWindSpeed: number
  ): void {
    const p = this.player;
    let forward = 0;
    let right = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) right += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) right -= 1;

    const hasInput = forward !== 0 || right !== 0;
    const sprinting = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');

    // Deep snow resistance physically slows wading speed vs packed trail or frozen lake!
    const snowDrag = 1.0 - clamp(p.snowDepthUnder * 0.34, 0, 0.38);
    const tSample = this.terrain.sample(p.position.x, p.position.z);
    const slopeDrag = 1.0 - clamp(tSample.slope * 0.85, 0, 0.42);
    const maxSpeed = (sprinting ? 5.65 : 2.65) * snowDrag * slopeDrag;

    if (hasInput) {
      const len = Math.hypot(forward, right);
      forward /= len;
      right /= len;

      // Camera forward on XZ plane is (-sin(cameraYaw), -cos(cameraYaw))
      const sinY = Math.sin(cameraYaw);
      const cosY = Math.cos(cameraYaw);
      const moveX = -sinY * forward + cosY * right;
      const moveZ = -cosY * forward - sinY * right;

      // Strong headwind in extreme blizzard subtly pushes back
      const headwindDot = -(moveX * windDirX + moveZ * windDirZ);
      const windSlow = 1.0 - clamp(headwindDot * (effectiveWindSpeed / 45.0), -0.1, 0.25);

      const accel = p.grounded ? 14.0 : 4.5;
      p.velocity.x = lerp(p.velocity.x, moveX * maxSpeed * windSlow, clamp(accel * dt, 0, 1));
      p.velocity.z = lerp(p.velocity.z, moveZ * maxSpeed * windSlow, clamp(accel * dt, 0, 1));
      p.targetYaw = Math.atan2(moveX, moveZ);
    } else {
      const friction = p.grounded ? (tSample.isLake && p.snowDepthUnder < 0.08 ? 3.2 : 11.5) : 1.5;
      p.velocity.x = lerp(p.velocity.x, 0, clamp(friction * dt, 0, 1));
      p.velocity.z = lerp(p.velocity.z, 0, clamp(friction * dt, 0, 1));
    }

    // Jump impulse (slightly cushioned by deep powder)
    if (this.jumpQueued && p.grounded) {
      p.velocity.y = 6.2 - clamp(p.snowDepthUnder * 0.9, 0, 0.85);
      p.grounded = false;
      this.transitionAction(p, 'jump', 0.12);
      // Launch snow kick puff on takeoff!
      this.stampFootprintAndPowder(p, -1, 1.1, 18);
      this.stampFootprintAndPowder(p, 1, 1.1, 18);
      this.audio.playFootstep(1.0, tSample.isLake && p.snowDepthUnder < 0.08);
    }
    this.jumpQueued = false;
  }

  private updateNpcAI(
    npc: CharacterAgent,
    dt: number,
    effectiveWindSpeed: number,
    snowfallIntensity: number
  ): void {
    if (npc.waypoints.length === 0) return;

    // During extreme blizzards, autonomous NPCs hustle toward the nearest cabin porch for shelter!
    const isBlizzard = effectiveWindSpeed > 20 && snowfallIntensity > 0.72;
    let target = npc.waypoints[npc.waypointIndex];

    if (isBlizzard) {
      let bestDist = Infinity;
      for (const c of CABIN_PLACEMENTS) {
        const porchX = c.x + Math.sin(c.yaw) * (c.depth * 0.5 + 3.4);
        const porchZ = c.z + Math.cos(c.yaw) * (c.depth * 0.5 + 3.4);
        const d = Math.hypot(porchX - npc.position.x, porchZ - npc.position.z);
        if (d < bestDist) {
          bestDist = d;
          target = _tmpVecA.set(porchX, this.terrain.getWalkableHeight(porchX, porchZ), porchZ);
        }
      }
    }

    const dx = target.x - npc.position.x;
    const dz = target.z - npc.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 1.8) {
      npc.velocity.x = lerp(npc.velocity.x, 0, clamp(dt * 8, 0, 1));
      npc.velocity.z = lerp(npc.velocity.z, 0, clamp(dt * 8, 0, 1));
      if (!isBlizzard) {
        npc.waitTimer -= dt;
        if (npc.waitTimer <= 0) {
          npc.waypointIndex = (npc.waypointIndex + 1) % npc.waypoints.length;
          npc.waitTimer = 2.8 + Math.random() * 5.2;
        }
      }
      return;
    }

    // Subtle steering repulsion from player & other NPCs so characters never overlap
    let steerX = dx / dist;
    let steerZ = dz / dist;
    for (const other of this.allAgents) {
      if (other === npc) continue;
      const ox = npc.position.x - other.position.x;
      const oz = npc.position.z - other.position.z;
      const od = Math.hypot(ox, oz);
      if (od < 2.2 && od > 0.01) {
        const push = (2.2 - od) / 2.2;
        steerX += (ox / od) * push * 1.4;
        steerZ += (oz / od) * push * 1.4;
      }
    }
    const sLen = Math.hypot(steerX, steerZ) || 1;
    steerX /= sLen;
    steerZ /= sLen;

    const snowDrag = 1.0 - clamp(npc.snowDepthUnder * 0.3, 0, 0.35);
    const speed = (isBlizzard ? 3.55 : npc.npcSpeedPref) * snowDrag;
    npc.velocity.x = lerp(npc.velocity.x, steerX * speed, clamp(dt * 5.5, 0, 1));
    npc.velocity.z = lerp(npc.velocity.z, steerZ * speed, clamp(dt * 5.5, 0, 1));
    npc.targetYaw = Math.atan2(steerX, steerZ);
  }

  private integrateSnowLocomotionAndIK(
    agent: CharacterAgent,
    dt: number,
    windDirX: number,
    windDirZ: number,
    effectiveWindSpeed: number
  ): void {
    const wasGrounded = agent.grounded;

    // Horizontal motion + terrain/obstacle collision resolution
    agent.position.x += agent.velocity.x * dt;
    agent.position.z += agent.velocity.z * dt;
    this.resolveCollisions(agent.position);

    // Sample underlying terrain & live GPU-mirrored snow depth
    const groundY = this.terrain.getWalkableHeight(agent.position.x, agent.position.z);
    const snowInfo = this.snowSim.getSnowAtCPU(agent.position.x, agent.position.z);
    const tSample = this.terrain.sample(agent.position.x, agent.position.z);
    agent.groundY = groundY;
    agent.snowDepthUnder = snowInfo.depth;

    // Realistic boot sinking into deep loose snow (less sink on already-compacted tracks or solid ice!)
    const looseSnow = snowInfo.effectiveDepth;
    const targetSink = tSample.isLake
      ? clamp(looseSnow * 0.45, 0, 0.22)
      : clamp(looseSnow * 0.64, 0, 0.44);
    agent.sinkDepth = lerp(agent.sinkDepth, targetSink, clamp(dt * 9.0, 0, 1));

    // Character soles rest on the compacted snow floor (terrain + snow surface - realistic sink depth)
    const floorY = groundY + looseSnow - agent.sinkDepth;

    // Gravity & landing
    if (!agent.grounded) {
      agent.velocity.y -= 16.5 * dt;
      agent.position.y += agent.velocity.y * dt;
      if (agent.position.y <= floorY) {
        agent.position.y = floorY;
        const impact = Math.abs(agent.velocity.y);
        agent.velocity.y = 0;
        agent.grounded = true;

        // Deep twin landing footprints + big billowing snow powder cloud!
        if (!wasGrounded && impact > 2.2) {
          this.stampFootprintAndPowder(agent, -1, 1.35, 28);
          this.stampFootprintAndPowder(agent, 1, 1.35, 28);
          if (agent.isPlayer) {
            this.audio.playFootstep(1.2, tSample.isLake && snowInfo.depth < 0.08);
          }
        }
      }
    } else {
      agent.position.y = lerp(agent.position.y, floorY, clamp(dt * 16.0, 0, 1));
    }

    // Shortest angular yaw smoothing
    let yawDiff = agent.targetYaw - agent.yaw;
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    agent.yaw += yawDiff * clamp(dt * 11.0, 0, 1);

    agent.root.position.copy(agent.position);
    agent.root.rotation.y = agent.yaw;

    // --- Smooth Animation Blending (Idle <-> Walk <-> Run <-> Jump) ---
    const horizSpeed = Math.hypot(agent.velocity.x, agent.velocity.z);
    if (agent.grounded) {
      if (horizSpeed < 0.25) {
        this.transitionAction(agent, 'idle', 0.24);
      } else if (horizSpeed < 3.15) {
        this.transitionAction(agent, 'walk', 0.2);
        if (agent.actions.walk) {
          agent.actions.walk.setEffectiveTimeScale(clamp(horizSpeed / 1.75, 0.65, 1.55));
        }
      } else {
        this.transitionAction(agent, 'run', 0.18);
        if (agent.actions.run) {
          agent.actions.run.setEffectiveTimeScale(clamp(horizSpeed / 4.2, 0.85, 1.45));
        }
      }
    }

    agent.mixer.update(dt);

    // --- Analytical 2-Bone Leg IK, Terrain Slope Alignment, Deep-Snow High Step & Wind Lean ---
    this.applyProceduralIKAndWindLean(agent, dt, horizSpeed, tSample, windDirX, windDirZ, effectiveWindSpeed);

    // --- Stance-Phase Footstep Detection -> Persistent Individual Footprints + Powder Kicks + Crunch Audio ---
    agent.stepCooldownL = Math.max(0, agent.stepCooldownL - dt);
    agent.stepCooldownR = Math.max(0, agent.stepCooldownR - dt);

    if (agent.grounded && horizSpeed > 0.35) {
      // Stride cadence linked naturally to locomotion speed & deep snow wading effort
      const strideRate = horizSpeed * (horizSpeed > 3.1 ? 1.85 : 2.35);
      const prevPhase = agent.stridePhase;
      agent.stridePhase += dt * strideRate;

      const prevSin = Math.sin(prevPhase);
      const currSin = Math.sin(agent.stridePhase);

      // Left foot strike on zero-crossing upward, right foot strike on zero-crossing downward
      if (prevSin <= 0 && currSin > 0 && agent.stepCooldownL <= 0) {
        agent.stepCooldownL = 0.22;
        this.onFootPlant(agent, -1, horizSpeed, tSample.isLake);
      } else if (prevSin >= 0 && currSin < 0 && agent.stepCooldownR <= 0) {
        agent.stepCooldownR = 0.22;
        this.onFootPlant(agent, 1, horizSpeed, tSample.isLake);
      }
    }
  }

  private applyProceduralIKAndWindLean(
    agent: CharacterAgent,
    dt: number,
    horizSpeed: number,
    tSample: ReturnType<TerrainSystem['sample']>,
    windDirX: number,
    windDirZ: number,
    effectiveWindSpeed: number
  ): void {
    const b = agent.bones;
    agent.root.updateMatrixWorld(true);

    // 1. Subtle natural posture lean into fierce blizzard winds & uphill snow climbs
    if (b.spine) {
      const fwdX = Math.sin(agent.yaw);
      const fwdZ = Math.cos(agent.yaw);
      const headwind = -(fwdX * windDirX + fwdZ * windDirZ);
      const windLean = clamp(headwind * (effectiveWindSpeed / 26.0) * 0.24, -0.06, 0.28);
      const wadeLean = clamp(agent.snowDepthUnder * 0.16 * clamp(horizSpeed / 2.5, 0, 1), 0, 0.16);
      const slopePitch = clamp((tSample.normal.x * fwdX + tSample.normal.z * fwdZ) * 0.35, -0.18, 0.18);
      b.spine.rotation.x += windLean + wadeLean - slopePitch;
    }

    // 2. Analytical 2-Bone Foot Placement IK on slopes & uneven snowdrifts
    if (!b.leftUpLeg || !b.leftLeg || !b.leftFoot || !b.rightUpLeg || !b.rightLeg || !b.rightFoot) {
      return;
    }

    // Sample true ground + compacted snow floor beneath Left and Right foot world XZ coordinates
    b.leftFoot.getWorldPosition(_tmpVecA);
    b.rightFoot.getWorldPosition(_tmpVecB);

    const sampleFootFloor = (wx: number, wz: number) => {
      const g = this.terrain.getWalkableHeight(wx, wz);
      const sn = this.snowSim.getSnowAtCPU(wx, wz);
      return g + sn.effectiveDepth - clamp(sn.effectiveDepth * 0.62, 0, 0.42);
    };

    const leftFloorY = sampleFootFloor(_tmpVecA.x, _tmpVecA.z);
    const rightFloorY = sampleFootFloor(_tmpVecB.x, _tmpVecB.z);
    const lowestFloor = Math.min(leftFloorY, rightFloorY);

    // Drop pelvis smoothly so the downhill foot reaches sloped mountain ground without stretching!
    const pelvisDropTarget = agent.grounded ? clamp(lowestFloor - agent.position.y, -0.34, 0.18) : 0;
    agent.pelvisOffsetSmooth = lerp(agent.pelvisOffsetSmooth, pelvisDropTarget, clamp(dt * 12, 0, 1));
    agent.model.position.y = agent.pelvisOffsetSmooth;

    // Solve analytical 2-bone knee bend (Law of Cosines) for each leg relative to ground height & deep-snow swing lift
    const solveLegBend = (footWorldY: number, targetFloorY: number, swingLift: number): number => {
      const liftNeeded = clamp(targetFloorY - footWorldY + swingLift, 0, 0.48);
      if (liftNeeded < 0.01) return 0;
      const L1 = b.upperLegLen;
      const L2 = b.lowerLegLen;
      const baseDist = (L1 + L2) * 0.985;
      const targetDist = clamp(baseDist - liftNeeded, Math.abs(L1 - L2) + 0.06, baseDist);
      const cosKnee = clamp((L1 * L1 + L2 * L2 - targetDist * targetDist) / (2 * L1 * L2), -1, 1);
      const kneeInterior = Math.acos(cosKnee);
      const kneeBend = Math.PI - kneeInterior;
      return clamp(kneeBend * 0.72, 0, 1.15);
    };

    // High-stepping procedural knee lift during swing phase when wading through deep snowdrifts!
    const wadeFactor = agent.grounded ? clamp(horizSpeed / 2.2, 0, 1) * clamp(agent.snowDepthUnder * 0.85, 0, 1) : 0;
    const leftSwing = Math.max(0, -Math.sin(agent.stridePhase)) * wadeFactor * 0.22;
    const rightSwing = Math.max(0, Math.sin(agent.stridePhase)) * wadeFactor * 0.22;

    const targetBendL = agent.grounded ? solveLegBend(_tmpVecA.y, leftFloorY, leftSwing) : 0.28;
    const targetBendR = agent.grounded ? solveLegBend(_tmpVecB.y, rightFloorY, rightSwing) : 0.18;

    agent.ikLeftBend = lerp(agent.ikLeftBend, targetBendL, clamp(dt * 14, 0, 1));
    agent.ikRightBend = lerp(agent.ikRightBend, targetBendR, clamp(dt * 14, 0, 1));

    // Apply clean anatomical hip flexion + knee flexion + ankle counter-pitch
    if (agent.ikLeftBend > 0.005) {
      b.leftUpLeg.rotation.x -= agent.ikLeftBend * 0.55;
      b.leftLeg.rotation.x += agent.ikLeftBend;
      b.leftFoot.rotation.x -= agent.ikLeftBend * 0.42;
    }
    if (agent.ikRightBend > 0.005) {
      b.rightUpLeg.rotation.x -= agent.ikRightBend * 0.55;
      b.rightLeg.rotation.x += agent.ikRightBend;
      b.rightFoot.rotation.x -= agent.ikRightBend * 0.42;
    }
  }

  private onFootPlant(agent: CharacterAgent, side: -1 | 1, horizSpeed: number, isLake: boolean): void {
    const strength = clamp(0.68 + horizSpeed * 0.08 + agent.snowDepthUnder * 0.35, 0.55, 1.0);
    const puffCount = Math.round(clamp(agent.snowDepthUnder * 22 + horizSpeed * 2.5, 4, 24));
    this.stampFootprintAndPowder(agent, side, strength, puffCount);

    // Spatialized ElevenLabs snow crunch audio (plus occasional eerie alpine ice creak on frozen lake!)
    const onBareIce = isLake && agent.snowDepthUnder < 0.09;
    if (agent.isPlayer) {
      this.audio.playFootstep(clamp(0.55 + horizSpeed * 0.11, 0.45, 1.0), onBareIce);
      if (isLake && this.iceCreakCooldown <= 0 && Math.random() < 0.18) {
        this.audio.playIceCreak(0.55);
        this.iceCreakCooldown = 11.0;
      }
    } else if (this.player) {
      const distToPlayer = agent.position.distanceTo(this.player.position);
      if (distToPlayer < 18) {
        const gain = clamp(1.0 - distToPlayer / 18.0, 0, 1) * 0.42;
        this.audio.playFootstep(gain, onBareIce);
      }
    }
  }

  private stampFootprintAndPowder(
    agent: CharacterAgent,
    side: -1 | 1, // -1 left foot, +1 right foot
    strength: number,
    powderCount: number
  ): void {
    // Use actual skeleton foot bone world XZ if available, else anatomical stance offset
    let fx = agent.position.x;
    let fz = agent.position.z;
    const footBone = side < 0 ? agent.bones.leftFoot : agent.bones.rightFoot;
    if (footBone) {
      footBone.getWorldPosition(_tmpVecC);
      fx = _tmpVecC.x;
      fz = _tmpVecC.z;
    } else {
      const rightX = Math.cos(agent.yaw);
      const rightZ = -Math.sin(agent.yaw);
      fx += rightX * side * 0.17;
      fz += rightZ * side * 0.17;
    }

    // Subtle natural anatomical outward toe angle (~5 degrees)
    const footYaw = agent.yaw + side * 0.085;

    // Stamp crisp individually oriented winter boot print into the persistent 2048x2048 GPU Snow Simulation!
    this.snowSim.queueStamp({
      x: fx,
      z: fz,
      yaw: footYaw,
      radiusX: 0.16,
      radiusZ: 0.28,
      strength,
      mode: STAMP_MODE_FOOTPRINT,
      mirror: side,
    });

    // Emit realistic displaced snow powder burst kicked backward/outward by boot stride!
    if (agent.snowDepthUnder > 0.05 && powderCount > 0) {
      const kickX = -Math.sin(agent.yaw) * 0.75 + (Math.random() - 0.5) * 0.35;
      const kickZ = -Math.cos(agent.yaw) * 0.75 + (Math.random() - 0.5) * 0.35;
      const surfaceY = this.terrain.getWalkableHeight(fx, fz) + agent.snowDepthUnder * 0.55;
      this.particles.emitPowderBurst(
        fx,
        surfaceY,
        fz,
        powderCount,
        0.26,
        1.15 + Math.min(1.6, agent.snowDepthUnder * 1.4),
        kickX,
        kickZ,
        0.52
      );
    }
  }
}

void _tmpQuat;
void LAKE_LEVEL;
