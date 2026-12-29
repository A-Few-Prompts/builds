import * as THREE from 'three';
import {
  clamp,
  createRng,
  fbm2D,
  lerp,
  ridgedFbm2D,
  smootherstep,
  smoothstep,
} from '../math/noise';
import { SurfaceInfo, SurfaceType } from '../types';
import { ProceduralTextureLibrary } from '../textures/ProceduralTextures';

export interface CraterDef {
  x: number;
  z: number;
  radius: number;
  depth: number;
  rimHeight: number;
  centralPeak: number;
  ejectaBright: number;
  isGiant?: boolean;
  name?: string;
}

export interface BoulderCollider {
  x: number;
  y: number;
  z: number;
  radius: number;
}

export class LunarTerrain {
  public readonly worldSize = 1800;      // playable high-res terrain [-900, +900]
  public readonly worldHalf = 900;
  public readonly outerRadius = 1480;    // horizon mountain ring extent
  public readonly outpostRadius = 36;    // leveled Selene Research Outpost plateau
  public readonly abyssalCrater: CraterDef;
  public readonly craters: CraterDef[] = [];
  public readonly colliders: BoulderCollider[] = [];
  public readonly group = new THREE.Group();
  public terrainMesh!: THREE.Mesh;

  private readonly tmpNormal = new THREE.Vector3();

  constructor(
    textures: ProceduralTextureLibrary,
    sunDirUniform: { value: THREE.Vector3 }
  ) {
    // 1. Curated Hero Landmarks + Procedural Overlapping Impact Craters
    this.abyssalCrater = {
      x: 520,
      z: -560,
      radius: 215,
      depth: 36,
      rimHeight: 21,
      centralPeak: 12.5,
      ejectaBright: 0.24,
      isGiant: true,
      name: 'Tycho-IX Abyssal Crater',
    };
    this.craters.push(this.abyssalCrater);

    // Hero Expedition Craters (carefully placed so routes are thrilling and drivable)
    const curated: CraterDef[] = [
      // Near-base scenic craters framing the opening vista
      { x: -135, z: -155, radius: 58, depth: 11.5, rimHeight: 5.5, centralPeak: 1.5, ejectaBright: 0.14 },
      { x: 165, z: -120, radius: 48, depth: 9.5, rimHeight: 4.5, centralPeak: 0, ejectaBright: 0.16 },
      { x: 55, z: -245, radius: 74, depth: 15.5, rimHeight: 7.2, centralPeak: 3.0, ejectaBright: 0.18 },
      // Twin-Rim Crater Complex (Expedition 2)
      { x: 310, z: 75, radius: 82, depth: 17.5, rimHeight: 8.5, centralPeak: 3.8, ejectaBright: 0.2 },
      { x: 372, z: 122, radius: 52, depth: 11.5, rimHeight: 5.5, centralPeak: 0, ejectaBright: 0.15 },
      // Serratus Ridge flank craters (Expedition 3)
      { x: -390, z: -80, radius: 95, depth: 20, rimHeight: 10.5, centralPeak: 5.0, ejectaBright: 0.18 },
      { x: -460, z: 180, radius: 68, depth: 14, rimHeight: 6.8, centralPeak: 2.0, ejectaBright: 0.12 },
      // Copernicus Debris Basin (Expedition 4)
      { x: -70, z: 540, radius: 135, depth: 25, rimHeight: 13.5, centralPeak: 7.5, ejectaBright: 0.22 },
      { x: 115, z: 470, radius: 64, depth: 13.5, rimHeight: 6.4, centralPeak: 0, ejectaBright: 0.17 },
      // Secondary overlapping craters near Abyssal Basin rim
      { x: 360, z: -420, radius: 62, depth: 13, rimHeight: 6.2, centralPeak: 0, ejectaBright: 0.16 },
      { x: 640, z: -340, radius: 78, depth: 16, rimHeight: 7.8, centralPeak: 2.8, ejectaBright: 0.18 },
      { x: 240, z: -610, radius: 88, depth: 18, rimHeight: 9.0, centralPeak: 4.0, ejectaBright: 0.15 },
    ];
    this.craters.push(...curated);

    // Add 44 medium overlapping procedural craters + 95 smaller impact bowls
    const rng = createRng(19690720);
    for (let i = 0; i < 44; i++) {
      const angle = rng() * Math.PI * 2;
      const dist = 92 + rng() * 780;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      const radius = 18 + Math.pow(rng(), 1.7) * 52;
      // Keep outpost docking plateau clean
      if (Math.hypot(x, z) < radius + this.outpostRadius + 16) continue;
      // Keep inner floor of abyssal crater dramatic rather than cluttered
      const dAbyss = Math.hypot(x - this.abyssalCrater.x, z - this.abyssalCrater.z);
      if (dAbyss < 85) continue;
      this.craters.push({
        x,
        z,
        radius,
        depth: radius * (0.16 + rng() * 0.08),
        rimHeight: radius * (0.075 + rng() * 0.045),
        centralPeak: radius > 44 ? radius * 0.045 : 0,
        ejectaBright: rng() * 0.15,
      });
    }

    for (let i = 0; i < 95; i++) {
      const angle = rng() * Math.PI * 2;
      const dist = 58 + rng() * 820;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      const radius = 5 + rng() * 14;
      if (Math.hypot(x, z) < radius + this.outpostRadius + 8) continue;
      this.craters.push({
        x,
        z,
        radius,
        depth: radius * (0.19 + rng() * 0.09),
        rimHeight: radius * (0.07 + rng() * 0.04),
        centralPeak: 0,
        ejectaBright: rng() * 0.12,
      });
    }

    this.buildTerrainMesh(textures, sunDirUniform);
    this.buildHorizonRing(textures);
    this.buildScatteredRocks(textures);
  }

  /**
   * Evaluates procedural lunar elevation, crater depth factor, and ejecta brightening at (x, z).
   */
  public evaluateRaw(x: number, z: number): {
    height: number;
    craterDepth: number;
    ejecta: number;
    ridgeMask: number;
  } {
    // 1. Macro rolling lunar maria & highlands
    const macro = fbm2D(x * 0.00145, z * 0.00145, 5, 101) * 26.0;
    const mid = fbm2D(x * 0.0052, z * 0.0052, 4, 202) * 5.2;
    const micro = fbm2D(x * 0.022, z * 0.022, 3, 303) * 0.65;

    // 2. Rocky lunar mountain chains & steep Serratus ridges
    const ridgeField = ridgedFbm2D(x * 0.0019 + 3.1, z * 0.0019 - 1.7, 4, 505);
    const distFromOrigin = Math.hypot(x, z);
    // Keep mountain ridges prominent in west/SW (Expedition 3), north horizon, and far perimeter
    const westRidgeBoost = Math.exp(-Math.pow((x + 410) / 210, 2) - Math.pow((z - 20) / 290, 2));
    const northRidgeBoost = Math.exp(-Math.pow((z + 620) / 240, 2) - Math.pow((x + 120) / 420, 2));
    const rimBoundary = smootherstep(670, 960, distFromOrigin);
    const ridgeMask = clamp(
      smoothstep(0.46, 0.86, ridgeField) * (0.32 + westRidgeBoost * 1.15 + northRidgeBoost * 0.9 + rimBoundary * 1.45),
      0,
      2.2
    );
    const ridgeHeight = ridgeMask * 44.0;

    let h = macro + mid + micro + ridgeHeight;
    let craterDepth = 0;
    let ejecta = 0;

    // 3. Overlapping analytic impact craters with realistic bowls, terraced rims & central peaks
    for (let i = 0; i < this.craters.length; i++) {
      const c = this.craters[i];
      const dx = x - c.x;
      const dz = z - c.z;
      const distSq = dx * dx + dz * dz;
      const outer = c.radius * 1.72;
      if (distSq > outer * outer) continue;

      const r = Math.sqrt(distSq) / c.radius;
      if (r < 1.0) {
        // Parabolic / flat-floored crater bowl with gentle entry ramp on the south-west lip of giant crater
        const bowlProfile = Math.pow(1.0 - r * r, 1.38);
        let depthScale = 1.0;
        if (c.isGiant) {
          // Natural collapsed slump ramp along SW rim (angle ~ 2.35 rad) so skilled drivers can descend & climb!
          const ang = Math.atan2(dz, dx);
          const diff = Math.atan2(Math.sin(ang - 2.32), Math.cos(ang - 2.32));
          const ramp = Math.exp(-(diff * diff) / 0.14) * smoothstep(0.58, 1.0, r);
          depthScale = 1.0 - ramp * 0.34;
        }
        const drop = bowlProfile * c.depth * depthScale;
        h -= drop;
        craterDepth = Math.max(craterDepth, bowlProfile * clamp(c.depth / 22, 0.25, 1.0));

        // Central rebound peak on large complex craters
        if (c.centralPeak > 0 && r < 0.34) {
          const peak = Math.cos((r / 0.34) * Math.PI * 0.5);
          h += peak * peak * c.centralPeak;
        }
      }

      // Raised crater rim with radial decay into ejecta blanket
      if (r > 0.72 && r < 1.72) {
        let rimScale = 1.0;
        if (c.isGiant) {
          const ang = Math.atan2(dz, dx);
          const diff = Math.atan2(Math.sin(ang - 2.32), Math.cos(ang - 2.32));
          rimScale = 1.0 - Math.exp(-(diff * diff) / 0.15) * 0.58;
        }
        const rim = Math.exp(-Math.pow((r - 1.03) / 0.21, 2)) * c.rimHeight * rimScale;
        h += rim;
        ejecta += Math.exp(-Math.pow((r - 1.06) / 0.32, 2)) * c.ejectaBright;
      }
    }

    // 4. Gently level Selene Research Outpost plateau around (0, 0) at height = 0
    if (distFromOrigin < this.outpostRadius + 38) {
      const flatBlend = smootherstep(this.outpostRadius, this.outpostRadius + 38, distFromOrigin);
      h = lerp(0.0, h, flatBlend);
      craterDepth *= flatBlend;
    }

    return { height: h, craterDepth, ejecta: clamp(ejecta, 0, 0.45), ridgeMask };
  }

  public getHeight(x: number, z: number): number {
    return this.evaluateRaw(x, z).height;
  }

  public getNormal(x: number, z: number, out = new THREE.Vector3()): THREE.Vector3 {
    const eps = 0.85;
    const hL = this.getHeight(x - eps, z);
    const hR = this.getHeight(x + eps, z);
    const hD = this.getHeight(x, z - eps);
    const hU = this.getHeight(x, z + eps);
    return out.set(hL - hR, 2.0 * eps, hD - hU).normalize();
  }

  public getSurfaceInfo(x: number, z: number, outNormal?: THREE.Vector3): SurfaceInfo {
    const raw = this.evaluateRaw(x, z);
    const normal = this.getNormal(x, z, outNormal ?? this.tmpNormal);
    const slope = Math.acos(clamp(normal.y, -1, 1));
    const distFromBase = Math.hypot(x, z);

    let surfaceType: SurfaceType = 'regolith';
    let traction = 0.82;
    let dustiness = 0.85;

    if (distFromBase < 16.5) {
      surfaceType = 'outpost_pad';
      traction = 1.08;
      dustiness = 0.14;
    } else if (slope > 0.44 || raw.ridgeMask > 0.72) {
      surfaceType = 'rock_ridge';
      traction = 0.64;
      dustiness = 0.42;
    } else if (raw.craterDepth > 0.48) {
      surfaceType = 'crater_floor';
      traction = 0.72;
      dustiness = 1.15;
    } else if (raw.ejecta > 0.11 || (raw.craterDepth > 0.12 && slope > 0.22)) {
      surfaceType = 'crater_dust';
      traction = 0.58;
      dustiness = 1.38;
    }

    const ao = clamp(1.0 - raw.craterDepth * 0.28 - smoothstep(0.32, 0.82, slope) * 0.16, 0.52, 1.0);
    return {
      height: raw.height,
      normal,
      slope,
      traction,
      dustiness,
      surfaceType,
      craterDepth: raw.craterDepth,
      ao,
    };
  }

  private buildTerrainMesh(
    textures: ProceduralTextureLibrary,
    sunDirUniform: { value: THREE.Vector3 }
  ): void {
    const segs = 300;
    const geom = new THREE.PlaneGeometry(this.worldSize, this.worldSize, segs, segs);
    geom.rotateX(-Math.PI / 2);

    const pos = geom.attributes.position as THREE.BufferAttribute;
    const count = pos.count;
    const colors = new Float32Array(count * 3);
    const gridW = segs + 1;

    // Pass 1: Evaluate elevations
    const heights = new Float32Array(count);
    const craterDepths = new Float32Array(count);
    const ejectas = new Float32Array(count);
    const ridges = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = this.evaluateRaw(x, z);
      heights[i] = r.height;
      craterDepths[i] = r.craterDepth;
      ejectas[i] = r.ejecta;
      ridges[i] = r.ridgeMask;
      pos.setY(i, r.height);
    }

    geom.computeVertexNormals();
    const norm = geom.attributes.normal as THREE.BufferAttribute;

    // Pass 2: Bake curvature Ambient Occlusion + geological lunar albedo variations
    for (let iz = 0; iz < gridW; iz++) {
      for (let ix = 0; ix < gridW; ix++) {
        const i = iz * gridW + ix;
        const hC = heights[i];
        const ixL = Math.max(0, ix - 1);
        const ixR = Math.min(segs, ix + 1);
        const izD = Math.max(0, iz - 1);
        const izU = Math.min(segs, iz + 1);

        const avgNeighbors =
          (heights[iz * gridW + ixL] +
            heights[iz * gridW + ixR] +
            heights[izD * gridW + ix] +
            heights[izU * gridW + ix]) *
          0.25;

        // Concave crevices & crater bases get darker AO; convex rims stay crisp
        const concavity = clamp((avgNeighbors - hC) * 0.42, -0.12, 0.45);
        const ao = clamp(1.0 - concavity * 0.85 - craterDepths[i] * 0.24, 0.44, 1.05);

        const ny = norm.getY(i);
        const steep = smoothstep(0.88, 0.56, ny);
        const highland = smoothstep(4.0, 26.0, hC);
        const mareBasalt = smoothstep(0.2, 0.85, craterDepths[i]);

        // Realistic Moon color palette: cool-neutral grey basalt, pale highland anorthosite, fresh ejecta
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const patch = fbm2D(x * 0.008, z * 0.008, 3, 777) * 0.09;

        let lum = 0.78 + highland * 0.15 + ejectas[i] * 0.36 - mareBasalt * 0.22 - steep * 0.16 + patch;
        lum = clamp(lum * ao, 0.28, 1.08);

        // Subtle cool-mineral tint inside deep craters & ridges
        colors[i * 3] = lum * (1.0 - mareBasalt * 0.03);
        colors[i * 3 + 1] = lum * (1.0 - mareBasalt * 0.015);
        colors[i * 3 + 2] = lum * (1.0 + mareBasalt * 0.025 + ridges[i] * 0.015);
      }
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // World-scaled UV tiling for macro regolith
    const uv = geom.attributes.uv as THREE.BufferAttribute;
    const tiles = 115;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * tiles, uv.getY(i) * tiles);
    }

    const material = new THREE.MeshStandardMaterial({
      map: textures.regolith.map,
      normalMap: textures.regolith.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: textures.regolith.roughnessMap,
      roughness: 0.96,
      metalness: 0.02,
      vertexColors: true,
    });

    // Inject multi-scale detail normal, slope-exposed fractured rock, and authentic lunar retroreflective opposition response
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uDetailNormal = { value: textures.regolithDetailNormal };
      shader.uniforms.uRockMap = { value: textures.rock.map };
      shader.uniforms.uRockNormal = { value: textures.rock.normalMap };
      shader.uniforms.uSunDir = sunDirUniform;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           varying vec3 vTerrainWorldPos;
           varying vec3 vTerrainWorldNormal;`
        )
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
           vTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
           vTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform sampler2D uDetailNormal;
           uniform sampler2D uRockMap;
           uniform sampler2D uRockNormal;
           uniform vec3 uSunDir;
           varying vec3 vTerrainWorldPos;
           varying vec3 vTerrainWorldNormal;`
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
           {
             float slopeFactor = smoothstep(0.87, 0.56, vTerrainWorldNormal.y);
             vec2 rockUv = vTerrainWorldPos.xz * 0.095 + vTerrainWorldPos.y * 0.06;
             vec3 rockSample = texture2D(uRockMap, rockUv).rgb;
             // Macro breakup to prevent any visible tile repetition at large scales
             vec3 macroVar = texture2D(map, vTerrainWorldPos.xz * 0.0085).rgb;
             vec3 macroVar2 = texture2D(map, vTerrainWorldPos.xz * 0.023 + vec2(0.37, 0.61)).rgb;
             diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (0.64 + macroVar * 0.45 + macroVar2 * 0.27), 0.52);
             diffuseColor.rgb = mix(diffuseColor.rgb, rockSample * 0.78, slopeFactor * 0.75);
           }`
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
           {
             float camDist = length(cameraPosition - vTerrainWorldPos);
             float detailWeight = 1.0 - smoothstep(14.0, 95.0, camDist);
             if (detailWeight > 0.01) {
               vec3 dN = texture2D(uDetailNormal, vTerrainWorldPos.xz * 0.62).xyz * 2.0 - 1.0;
               normal = normalize(normal + vec3(dN.xy * 0.48 * detailWeight, 0.0));
             }
             float slopeN = smoothstep(0.88, 0.55, vTerrainWorldNormal.y);
             if (slopeN > 0.01) {
               vec3 rN = texture2D(uRockNormal, vTerrainWorldPos.xz * 0.11 + vTerrainWorldPos.y * 0.08).xyz * 2.0 - 1.0;
               normal = normalize(normal + vec3(rN.xy * 0.72 * slopeN, 0.0));
             }
           }`
        )
        .replace(
          '#include <dithering_fragment>',
          `{
             // Subtle Lunar Opposition Surge (Heiligenschein retroreflection of porous regolith)
             vec3 V = normalize(cameraPosition - vTerrainWorldPos);
             vec3 L = normalize(uSunDir);
             vec3 N = normalize(vTerrainWorldNormal);
             float nDotL = max(dot(N, L), 0.0);
             float opposition = pow(max(dot(V, L), 0.0), 6.0) * 0.14 * smoothstep(0.0, 0.25, nDotL);
             gl_FragColor.rgb *= (1.0 + opposition);
           }
           #include <dithering_fragment>`
        );
    };

    this.terrainMesh = new THREE.Mesh(geom, material);
    this.terrainMesh.receiveShadow = true;
    this.terrainMesh.castShadow = true;
    this.terrainMesh.name = 'LunarTerrain';
    this.group.add(this.terrainMesh);
  }

  /**
   * Builds distant jagged lunar mountain rims framing the black horizon beyond the playable zone.
   */
  private buildHorizonRing(textures: ProceduralTextureLibrary): void {
    const radialSegs = 128;
    const ringSegs = 14;
    const innerR = this.worldHalf - 25;
    const outerR = this.outerRadius;

    const geom = new THREE.BufferGeometry();
    const positions: number[] = [];
    const uvs: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    for (let ir = 0; ir <= ringSegs; ir++) {
      const t = ir / ringSegs;
      const radius = lerp(innerR, outerR, Math.pow(t, 1.18));
      for (let ia = 0; ia <= radialSegs; ia++) {
        const u = ia / radialSegs;
        const ang = u * Math.PI * 2;
        const x = Math.cos(ang) * radius;
        const z = Math.sin(ang) * radius;

        // Seamless edge blend from playable terrain into soaring lunar crater-wall mountains
        const edgeX = clamp(x, -this.worldHalf, this.worldHalf);
        const edgeZ = clamp(z, -this.worldHalf, this.worldHalf);
        const edgeH = this.getHeight(edgeX, edgeZ);

        const peakNoise = ridgedFbm2D(x * 0.0022, z * 0.0022, 4, 8888);
        const mtn = smoothstep(0.0, 0.65, t) * (1.0 - smoothstep(0.84, 1.0, t)) * (25 + peakNoise * 135);
        // Curve gently downward at extreme edge like real Moon curvature!
        const curvatureDrop = t * t * 38;
        const y = lerp(edgeH, edgeH * 0.65 + mtn - curvatureDrop, smoothstep(0.0, 0.22, t));

        positions.push(x, y, z);
        uvs.push(u * 42, t * 12);

        const lum = clamp(0.62 + peakNoise * 0.25 - t * 0.14, 0.36, 0.92);
        colors.push(lum, lum, lum * 1.01);
      }
    }

    const row = radialSegs + 1;
    for (let ir = 0; ir < ringSegs; ir++) {
      for (let ia = 0; ia < radialSegs; ia++) {
        const a = ir * row + ia;
        const b = (ir + 1) * row + ia;
        const c = (ir + 1) * row + ia + 1;
        const d = ir * row + ia + 1;
        indices.push(a, b, d, b, c, d);
      }
    }

    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      map: textures.regolith.map,
      normalMap: textures.rock.normalMap,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughness: 0.96,
      metalness: 0.02,
      vertexColors: true,
    });

    const mesh = new THREE.Mesh(geom, mat);
    mesh.receiveShadow = false;
    mesh.castShadow = false;
    mesh.name = 'LunarHorizonMountains';
    this.group.add(mesh);
  }

  /**
   * Generates fractured angular basalt boulders and small scattered lunar cobbles
   * with vertex ambient occlusion and ground-contact AO shadow rings.
   */
  private createFracturedRockGeometry(seed: number, detail = 2): THREE.BufferGeometry {
    const geom = new THREE.IcosahedronGeometry(1.0, detail);
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const rng = createRng(seed);

    // Random fracture cleavage planes
    const planes: { nx: number; ny: number; nz: number; d: number }[] = [];
    for (let p = 0; p < 7; p++) {
      const v = new THREE.Vector3(rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1).normalize();
      planes.push({ nx: v.x, ny: v.y, nz: v.z, d: 0.62 + rng() * 0.28 });
    }

    const scaleX = 0.85 + rng() * 0.45;
    const scaleY = 0.58 + rng() * 0.34;
    const scaleZ = 0.85 + rng() * 0.45;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      let vx = pos.getX(i);
      let vy = pos.getY(i);
      let vz = pos.getZ(i);

      // Slice flat angular basaltic faces against random planes
      for (let p = 0; p < planes.length; p++) {
        const pl = planes[p];
        const proj = vx * pl.nx + vy * pl.ny + vz * pl.nz;
        if (proj > pl.d) {
          const excess = (proj - pl.d) * 0.72;
          vx -= pl.nx * excess;
          vy -= pl.ny * excess;
          vz -= pl.nz * excess;
        }
      }

      const n = fbm2D(vx * 2.1 + vz * 1.4, vy * 2.3 + seed * 0.1, 3, seed);
      const rScale = 1.0 + n * 0.24;
      vx *= scaleX * rScale;
      vy *= scaleY * rScale;
      vz *= scaleZ * rScale;

      // Flatten base slightly so boulders seat organically into regolith
      if (vy < -0.25) vy = -0.25 + (vy + 0.25) * 0.35;

      pos.setXYZ(i, vx, vy, vz);

      // Vertex AO: darker near regolith contact underside, crisper on upper facets
      const ao = clamp(0.45 + smoothstep(-0.35, 0.55, vy) * 0.55 + n * 0.12, 0.32, 1.0);
      colors[i * 3] = ao;
      colors[i * 3 + 1] = ao;
      colors[i * 3 + 2] = ao * 1.02;
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }

  private buildScatteredRocks(textures: ProceduralTextureLibrary): void {
    const rng = createRng(424242);

    const boulderMat = new THREE.MeshStandardMaterial({
      map: textures.rock.map,
      normalMap: textures.rock.normalMap,
      normalScale: new THREE.Vector2(1.75, 1.75),
      roughnessMap: textures.rock.roughnessMap,
      roughness: 0.9,
      metalness: 0.04,
      vertexColors: true,
    });

    const variants = [
      this.createFracturedRockGeometry(111, 2),
      this.createFracturedRockGeometry(222, 2),
      this.createFracturedRockGeometry(333, 1),
    ];

    const boulderPositions: { x: number; y: number; z: number; s: number; rx: number; ry: number; rz: number; v: number }[] = [];
    const cobblePositions: { x: number; y: number; z: number; s: number; rx: number; ry: number; rz: number }[] = [];

    // 1. Place large & medium fractured boulders (clustered realistically near crater rims, ejecta, ridges)
    const targetBoulders = 950;
    let attempts = 0;
    while (boulderPositions.length < targetBoulders && attempts < 4500) {
      attempts++;
      let x = (rng() * 2 - 1) * 820;
      let z = (rng() * 2 - 1) * 820;

      // 45% bias toward crater rims for authentic impact ejecta fields
      if (rng() < 0.45 && this.craters.length > 0) {
        const cr = this.craters[Math.floor(rng() * Math.min(this.craters.length, 48))];
        const ang = rng() * Math.PI * 2;
        const rad = cr.radius * (0.86 + rng() * 0.55);
        x = cr.x + Math.cos(ang) * rad;
        z = cr.z + Math.sin(ang) * rad;
      }

      if (Math.abs(x) > 840 || Math.abs(z) > 840) continue;
      // Keep Outpost docking apron & primary south/north approach road clear
      const distBase = Math.hypot(x, z);
      if (distBase < this.outpostRadius + 14) continue;
      // Keep direct center of Abyssal Crater rare deposit clear
      if (Math.hypot(x - this.abyssalCrater.x, z - this.abyssalCrater.z) < 22) continue;

      const s = 0.65 + Math.pow(rng(), 2.3) * 4.6;
      const y = this.getHeight(x, z) - s * 0.16;

      boulderPositions.push({
        x,
        y,
        z,
        s,
        rx: (rng() - 0.5) * 0.55,
        ry: rng() * Math.PI * 2,
        rz: (rng() - 0.5) * 0.55,
        v: Math.floor(rng() * variants.length),
      });

      // Register collision spheres for drive-hazard rocks (> 0.9m)
      if (s > 0.92) {
        this.colliders.push({ x, y: y + s * 0.2, z, radius: s * 0.78 });
      }
    }

    // Build 3 instanced meshes for large/medium boulders
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    for (let vIdx = 0; vIdx < variants.length; vIdx++) {
      const list = boulderPositions.filter((b) => b.v === vIdx);
      const inst = new THREE.InstancedMesh(variants[vIdx], boulderMat, list.length);
      inst.castShadow = true;
      inst.receiveShadow = true;
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        dummy.position.set(b.x, b.y, b.z);
        dummy.rotation.set(b.rx, b.ry, b.rz);
        dummy.scale.set(b.s, b.s * (0.72 + (i % 5) * 0.11), b.s);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        const shade = 0.68 + ((i * 73) % 100) / 280;
        tint.setRGB(shade, shade, shade * 1.02);
        inst.setColorAt(i, tint);
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.name = `LunarBoulders_${vIdx}`;
      this.group.add(inst);
    }

    // Ground-contact Ambient Occlusion dark rings beneath prominent boulders
    const aoCanvas = document.createElement('canvas');
    aoCanvas.width = 64;
    aoCanvas.height = 64;
    const aoCtx = aoCanvas.getContext('2d')!;
    const grad = aoCtx.createRadialGradient(32, 32, 6, 32, 32, 31);
    grad.addColorStop(0.0, 'rgba(0,0,0,0.68)');
    grad.addColorStop(0.58, 'rgba(0,0,0,0.34)');
    grad.addColorStop(1.0, 'rgba(0,0,0,0.0)');
    aoCtx.fillStyle = grad;
    aoCtx.fillRect(0, 0, 64, 64);
    const aoTex = new THREE.CanvasTexture(aoCanvas);

    const largeBoulders = boulderPositions.filter((b) => b.s > 1.2);
    const aoPlane = new THREE.PlaneGeometry(1, 1);
    aoPlane.rotateX(-Math.PI / 2);
    const aoMat = new THREE.MeshBasicMaterial({
      map: aoTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const aoInst = new THREE.InstancedMesh(aoPlane, aoMat, largeBoulders.length);
    const up = new THREE.Vector3(0, 1, 0);
    const nVec = new THREE.Vector3();
    const q = new THREE.Quaternion();
    for (let i = 0; i < largeBoulders.length; i++) {
      const b = largeBoulders[i];
      this.getNormal(b.x, b.z, nVec);
      q.setFromUnitVectors(up, nVec);
      dummy.position.set(b.x, this.getHeight(b.x, b.z) + 0.05, b.z);
      dummy.quaternion.copy(q);
      dummy.scale.setScalar(b.s * 2.55);
      dummy.updateMatrix();
      aoInst.setMatrixAt(i, dummy.matrix);
    }
    aoInst.instanceMatrix.needsUpdate = true;
    this.group.add(aoInst);

    // 2. Scatter 2,200 small regolith rocks / cobbles for rich foreground ground scale
    for (let i = 0; i < 2200; i++) {
      const ang = rng() * Math.PI * 2;
      const dist = 24 + Math.pow(rng(), 0.72) * 780;
      const x = Math.cos(ang) * dist;
      const z = Math.sin(ang) * dist;
      const s = 0.12 + Math.pow(rng(), 2.0) * 0.48;
      const y = this.getHeight(x, z) - s * 0.14;
      cobblePositions.push({
        x,
        y,
        z,
        s,
        rx: rng() * Math.PI,
        ry: rng() * Math.PI,
        rz: rng() * Math.PI,
      });
    }

    const cobbleGeom = this.createFracturedRockGeometry(909, 0);
    const cobbleInst = new THREE.InstancedMesh(cobbleGeom, boulderMat, cobblePositions.length);
    cobbleInst.castShadow = false;
    cobbleInst.receiveShadow = true;
    for (let i = 0; i < cobblePositions.length; i++) {
      const c = cobblePositions[i];
      dummy.position.set(c.x, c.y, c.z);
      dummy.rotation.set(c.rx, c.ry, c.rz);
      dummy.scale.set(c.s, c.s * 0.7, c.s);
      dummy.updateMatrix();
      cobbleInst.setMatrixAt(i, dummy.matrix);
    }
    cobbleInst.instanceMatrix.needsUpdate = true;
    this.group.add(cobbleInst);
  }
}
