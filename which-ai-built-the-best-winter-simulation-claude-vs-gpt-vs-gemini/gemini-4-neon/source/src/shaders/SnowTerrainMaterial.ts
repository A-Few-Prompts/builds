import * as THREE from 'three';
import { SNOW_DOMAIN } from '../world/Terrain';

export interface SnowTerrainUniforms {
  uSnowMap: { value: THREE.Texture | null };
  uShelterMap: { value: THREE.Texture | null };
  uSnowDomain: { value: number };
  uSunDir: { value: THREE.Vector3 };
  uSunColor: { value: THREE.Color };
  uTemperature: { value: number };
  uTime: { value: number };
  uBaseSnowFallback: { value: number };
  uBrushPos: { value: THREE.Vector3 };
  uBrushRadius: { value: number };
  uBrushActive: { value: number };
  uBrushColor: { value: THREE.Color };
}

export function createSnowTerrainMaterial(): {
  material: THREE.MeshStandardMaterial;
  uniforms: SnowTerrainUniforms;
} {
  const uniforms: SnowTerrainUniforms = {
    uSnowMap: { value: null },
    uShelterMap: { value: null },
    uSnowDomain: { value: SNOW_DOMAIN },
    uSunDir: { value: new THREE.Vector3(0.4, 0.55, 0.6).normalize() },
    uSunColor: { value: new THREE.Color(0xfff4e2) },
    uTemperature: { value: -6.0 },
    uTime: { value: 0 },
    uBaseSnowFallback: { value: 0.6 },
    uBrushPos: { value: new THREE.Vector3(0, -999, 0) },
    uBrushRadius: { value: 2.6 },
    uBrushActive: { value: 0 },
    uBrushColor: { value: new THREE.Color(0x63d7ff) },
  };

  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.02,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        attribute vec4 aTerrainInfo;
        uniform sampler2D uSnowMap;
        uniform float uSnowDomain;
        uniform float uBaseSnowFallback;
        varying vec3 vWorldPos;
        varying vec3 vBaseNormal;
        varying vec4 vTerrainInfo;
        varying vec2 vSnowUv;
        varying float vInSnowDomain;
        `
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        vTerrainInfo = aTerrainInfo;
        vBaseNormal = normalize(normal);

        vec4 worldPosRaw = modelMatrix * vec4(transformed, 1.0);
        vec2 sUv = (worldPosRaw.xz + uSnowDomain * 0.5) / uSnowDomain;
        vSnowUv = sUv;
        float inside = step(0.002, sUv.x) * step(sUv.x, 0.998) * step(0.002, sUv.y) * step(sUv.y, 0.998);
        vInSnowDomain = inside;

        if (inside > 0.5 && aTerrainInfo.z < 0.72) {
          vec4 snowS = texture2D(uSnowMap, clamp(sUv, 0.001, 0.999));
          float disp = max(0.0, snowS.r * (1.0 - snowS.g * 0.54) + snowS.b * 0.28);
          transformed += normal * disp;
        } else if (aTerrainInfo.z < 0.5) {
          // Smooth outer alpine foothill snow blanket beyond the high-res 240m dynamic simulation domain
          float outerSnow = uBaseSnowFallback * (1.0 - smoothstep(0.25, 0.72, aTerrainInfo.y));
          transformed += normal * (outerSnow * 0.55);
        }
        vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        `
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform sampler2D uSnowMap;
        uniform sampler2D uShelterMap;
        uniform float uSnowDomain;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uTemperature;
        uniform float uTime;
        uniform float uBaseSnowFallback;
        uniform vec3 uBrushPos;
        uniform float uBrushRadius;
        uniform float uBrushActive;
        uniform vec3 uBrushColor;

        varying vec3 vWorldPos;
        varying vec3 vBaseNormal;
        varying vec4 vTerrainInfo;
        varying vec2 vSnowUv;
        varying float vInSnowDomain;

        float hash21s(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.53);
          return fract(p.x * p.y);
        }

        vec2 hash22s(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.xx + p3.yz) * p3.zy);
        }

        float noiseS(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21s(i), hash21s(i + vec2(1.0, 0.0)), f.x),
            mix(hash21s(i + vec2(0.0, 1.0)), hash21s(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        float fbmS(vec2 p) {
          float s = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            s += a * noiseS(p);
            p *= 2.07;
            a *= 0.5;
          }
          return s;
        }
        `
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        vec4 sData = vec4(uBaseSnowFallback * (1.0 - vTerrainInfo.y * 0.8), 0.0, 0.0, 0.05);
        float shelterVal = 0.0;
        if (vInSnowDomain > 0.5) {
          sData = texture2D(uSnowMap, clamp(vSnowUv, 0.001, 0.999));
          shelterVal = texture2D(uShelterMap, clamp(vSnowUv, 0.001, 0.999)).r;
        }

        float snowDepth = sData.r;
        float compaction = sData.g;
        float rim = sData.b;
        float wetness = sData.a;

        // Procedural alpine rock, frost earth, and winding gravel trail textures
        float rockMacro = fbmS(vWorldPos.xz * 0.19 + vWorldPos.y * 0.14);
        float rockMicro = noiseS(vWorldPos.xz * 2.4 + vWorldPos.y * 1.9);
        float strata = sin(vWorldPos.y * 2.1 + rockMacro * 4.5) * 0.5 + 0.5;
        vec3 rockCol = mix(vec3(0.21, 0.23, 0.27), vec3(0.41, 0.43, 0.46), rockMacro * 0.65 + strata * 0.35);
        rockCol *= 0.82 + rockMicro * 0.34;

        // Frozen winter trail gravel / packed dirt
        float gravel = noiseS(vWorldPos.xz * 5.8) * 0.55 + noiseS(vWorldPos.xz * 14.0) * 0.45;
        vec3 pathCol = mix(vec3(0.25, 0.21, 0.18), vec3(0.39, 0.35, 0.31), gravel);
        vec3 soilCol = mix(vec3(0.18, 0.17, 0.14), vec3(0.26, 0.25, 0.22), rockMacro);

        vec3 groundCol = mix(soilCol, rockCol, smoothstep(0.08, 0.55, vTerrainInfo.y));
        groundCol = mix(groundCol, pathCol, vTerrainInfo.x * 0.92);
        // Wet darkened rock & mud when snow melts!
        groundCol *= (1.0 - wetness * 0.38);

        // Snow coverage transition (crisp natural feathered edge where snow meets exposed rock or carved trenches)
        float snowEdgeNoise = (fbmS(vWorldPos.xz * 1.1) - 0.5) * 0.09;
        float effSnow = max(0.0, snowDepth - compaction * 0.12 + rim * 0.25);
        float snowMask = smoothstep(0.035, 0.17, effSnow + snowEdgeNoise);

        // Physically realistic snow albedo: bright pure winter white on crests, luminous glacial-blue AO inside deep footprints & cavities
        float driftGrain = fbmS(vWorldPos.xz * 0.85) * 0.5 + noiseS(vWorldPos.xz * 5.2) * 0.5;
        vec3 snowCrest = vec3(0.955, 0.975, 1.0);
        vec3 snowShadowBlue = vec3(0.64, 0.78, 0.93);
        vec3 snowWet = vec3(0.76, 0.82, 0.88);

        vec3 snowCol = mix(snowCrest, snowWet, wetness * 0.62);
        // Deep footprints & carved trenches reveal unmistakable glacial-blue cavity AO & compressed shadow
        float troughShadow = clamp(compaction * 0.76 + shelterVal * 0.16, 0.0, 0.85);
        snowCol = mix(snowCol, snowShadowBlue, troughShadow * 0.68);
        // Raised displaced powder rims catch extra bright highlight
        snowCol += vec3(0.06, 0.068, 0.08) * clamp(rim * 1.9, 0.0, 1.0);
        snowCol *= (0.95 + driftGrain * 0.08);

        diffuseColor.rgb = mix(groundCol, snowCol, snowMask);
        `
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        #include <roughnessmap_fragment>
        // Dry fluffy powder is velvety matte (~0.84), compacted snow is smoother (~0.52), wet thaw glaze is glossy (~0.26)
        float snowRough = mix(0.84, 0.48, compaction * 0.75);
        snowRough = mix(snowRough, 0.24, wetness * 0.85);
        float rockRough = mix(0.92, 0.42, wetness * 0.75);
        roughnessFactor = mix(rockRough, snowRough, snowMask);
        `
      )
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `
        #include <normal_fragment_maps>
        // Compute razor-sharp real-time surface normals from the 2048x2048 GPU snow depth + footprint + rim map!
        if (vInSnowDomain > 0.5) {
          float tx = 1.0 / 2048.0;
          vec4 cL = texture2D(uSnowMap, clamp(vSnowUv - vec2(tx, 0.0), 0.001, 0.999));
          vec4 cR = texture2D(uSnowMap, clamp(vSnowUv + vec2(tx, 0.0), 0.001, 0.999));
          vec4 cD = texture2D(uSnowMap, clamp(vSnowUv - vec2(0.0, tx), 0.001, 0.999));
          vec4 cU = texture2D(uSnowMap, clamp(vSnowUv + vec2(0.0, tx), 0.001, 0.999));

          float hL = cL.r * (1.0 - cL.g * 0.68) + cL.b * 0.52;
          float hR = cR.r * (1.0 - cR.g * 0.68) + cR.b * 0.52;
          float hD = cD.r * (1.0 - cD.g * 0.68) + cD.b * 0.52;
          float hU = cU.r * (1.0 - cU.g * 0.68) + cU.b * 0.52;

          // Exaggerate fine micro-relief of individual boot prints & wind ripples for crisp oblique light catching
          float microRipX = (noiseS(vWorldPos.xz * 2.2 + vec2(0.08, 0.0)) - noiseS(vWorldPos.xz * 2.2 - vec2(0.08, 0.0))) * 0.10;
          float microRipZ = (noiseS(vWorldPos.xz * 2.2 + vec2(0.0, 0.08)) - noiseS(vWorldPos.xz * 2.2 - vec2(0.0, 0.08))) * 0.10;

          vec3 worldSnowN = normalize(vBaseNormal + vec3((hL - hR) * 8.2 + microRipX, 0.0, (hD - hU) * 8.2 + microRipZ));
          // Rock micro-normal perturbation where snow is absent
          float rnx = (noiseS(vWorldPos.xz * 4.5 + vec2(0.06, 0.0)) - noiseS(vWorldPos.xz * 4.5 - vec2(0.06, 0.0))) * 0.42;
          float rnz = (noiseS(vWorldPos.xz * 4.5 + vec2(0.0, 0.06)) - noiseS(vWorldPos.xz * 4.5 - vec2(0.0, 0.06))) * 0.42;
          vec3 worldRockN = normalize(vBaseNormal + vec3(rnx, 0.0, rnz));

          vec3 blendedWorldN = normalize(mix(worldRockN, worldSnowN, snowMask));
          normal = normalize((viewMatrix * vec4(blendedWorldN, 0.0)).xyz);
        }
        `
      )
      .replace(
        '#include <dithering_fragment>',
        /* glsl */ `
        // --- Physically Motivated Snow Subsurface Scattering & Sparkling Ice Crystal Micro-Glints ---
        vec3 viewWorld = normalize(cameraPosition - vWorldPos);
        vec3 nWorldApprox = normalize(vBaseNormal);

        // 1. Subsurface scattering (translucent sky-blue shadow bounce + warm backlit snow crest rim)
        float wrapLight = clamp((dot(nWorldApprox, uSunDir) + 0.55) / 1.55, 0.0, 1.0);
        float backScatter = pow(clamp(dot(viewWorld, -uSunDir), 0.0, 1.0), 4.0) * (1.0 - clamp(dot(nWorldApprox, viewWorld), 0.0, 1.0));
        float sunHeight = clamp(uSunDir.y, 0.0, 1.0);
        vec3 sssTint = mix(vec3(0.45, 0.68, 0.96), uSunColor, 0.35 + backScatter * 0.65);
        gl_FragColor.rgb += sssTint * snowMask * (0.045 * wrapLight + 0.16 * backScatter * (0.25 + sunHeight * 0.75)) * (1.0 - compaction * 0.45);

        // 2. Pinpoint Circular Diamond-Dust Ice Crystal Micro-Glints (zero square blocks!)
        float camDist = length(cameraPosition - vWorldPos);
        float sparkleFade = (1.0 - smoothstep(10.0, 44.0, camDist)) * snowMask * (1.0 - wetness * 0.85) * (1.0 - compaction * 0.5);
        if (sparkleFade > 0.01) {
          float coldBoost = smoothstep(2.0, -8.0, uTemperature);
          vec3 halfVec = normalize(uSunDir + viewWorld);

          // Ultra-fine jittered circular pinpoint crystals (no grid artifacts!)
          vec2 pA = vWorldPos.xz * 52.0;
          vec2 idA = floor(pA);
          vec2 fA = fract(pA);
          vec2 jitterA = 0.2 + 0.6 * hash22s(idA + 3.1);
          float dotA = smoothstep(0.19, 0.03, length(fA - jitterA));
          vec2 rndA = hash22s(idA + floor(viewWorld.xz * 5.0) * 0.37);
          vec3 facetA = normalize(vec3((rndA.x - 0.5) * 1.5, 1.0, (rndA.y - 0.5) * 1.5));
          float glintA = dotA * pow(max(dot(facetA, halfVec), 0.0), 82.0) * step(0.76, hash21s(idA + 17.3));

          vec2 pB = vWorldPos.xz * 96.0 + 13.7;
          vec2 idB = floor(pB);
          vec2 fB = fract(pB);
          vec2 jitterB = 0.2 + 0.6 * hash22s(idB + 9.4);
          float dotB = smoothstep(0.22, 0.04, length(fB - jitterB));
          vec2 rndB = hash22s(idB - floor(viewWorld.xz * 6.0) * 0.41);
          vec3 facetB = normalize(vec3((rndB.x - 0.5) * 1.6, 1.0, (rndB.y - 0.5) * 1.6));
          float glintB = dotB * pow(max(dot(facetB, halfVec), 0.0), 110.0) * step(0.72, hash21s(idB + 91.7));

          float lightAvail = max(0.18, dot(nWorldApprox, uSunDir) * 1.2);
          float sparkle = (glintA * 1.15 + glintB * 1.55) * sparkleFade * (0.4 + coldBoost * 0.75) * lightAvail;
          vec3 crystalColor = mix(vec3(0.84, 0.94, 1.0), uSunColor, 0.5);
          gl_FragColor.rgb += crystalColor * min(sparkle * 1.45, 1.35);
        }

        // 3. Interactive Snow Sculpting / Wind Gust Brush Ring Reticle projected cleanly onto terrain!
        if (uBrushActive > 0.5) {
          float bDist = length(vWorldPos.xz - uBrushPos.xz);
          float ringEdge = smoothstep(uBrushRadius - 0.14, uBrushRadius, bDist) * (1.0 - smoothstep(uBrushRadius, uBrushRadius + 0.16, bDist));
          float innerGlow = (1.0 - smoothstep(0.0, uBrushRadius, bDist)) * 0.14;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uBrushColor, clamp(ringEdge * 0.88 + innerGlow, 0.0, 0.9));
        }

        #include <dithering_fragment>
        `
      );
  };

  return { material, uniforms };
}
