import * as THREE from 'three';
import {
  clamp,
  createRng,
  lerp,
  smoothstep,
  tileableFbm2D,
  tileableVoronoi2D,
} from '../math/noise';

export interface PBRTextureSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
  aoMap?: THREE.Texture;
}

export interface ProceduralTextureLibrary {
  regolith: PBRTextureSet;
  regolithDetailNormal: THREE.Texture;
  rock: PBRTextureSet;
  tireTrack: {
    map: THREE.Texture;
    normalMap: THREE.Texture;
    alphaMap: THREE.Texture;
  };
  metalPanel: PBRTextureSet;
  goldFoil: PBRTextureSet;
  solarPanel: PBRTextureSet;
  tireMesh: PBRTextureSet;
  thermalFabric: PBRTextureSet;
  outpostPad: PBRTextureSet;
  earth: {
    dayMap: THREE.Texture;
    nightMap: THREE.Texture;
    roughnessMap: THREE.Texture;
    cloudsMap: THREE.Texture;
  };
  dustSprite: THREE.Texture;
  softGlowSprite: THREE.Texture;
}

function finalizeTexture(
  tex: THREE.Texture,
  repeatX = 1,
  repeatY = 1,
  isColor = false,
  anisotropy = 8
): THREE.Texture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a seamless tangent-space normal map from a tileable scalar height array [0..1].
 */
function buildNormalFromHeight(
  height: Float32Array,
  size: number,
  strength: number
): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      // Sobel kernel for crisp directional normals
      const tl = height[ym * size + xm];
      const t = height[ym * size + x];
      const tr = height[ym * size + xp];
      const l = height[y * size + xm];
      const r = height[y * size + xp];
      const bl = height[yp * size + xm];
      const b = height[yp * size + x];
      const br = height[yp * size + xp];

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function buildGrayscaleTexture(values: Float32Array, size: number): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const v = Math.round(clamp(values[i], 0, 1) * 255);
    const idx = i * 4;
    data[idx] = v;
    data[idx + 1] = v;
    data[idx + 2] = v;
    data[idx + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function generateLunarRegolith(aniso: number): { set: PBRTextureSet; detailNormal: THREE.Texture } {
  const size = 512;
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);
  const albedo = new Uint8Array(size * size * 4);
  const rng = createRng(202614);

  // Scatter seamless micro-craters onto regolith tile
  const craters: { u: number; v: number; r: number; depth: number }[] = [];
  for (let i = 0; i < 65; i++) {
    craters.push({
      u: rng(),
      v: rng(),
      r: 0.012 + Math.pow(rng(), 2.2) * 0.065,
      depth: 0.14 + rng() * 0.25,
    });
  }

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const macro = tileableFbm2D(u, v, 4, 4, 101, 0.55);
      const grain = tileableFbm2D(u, v, 32, 3, 409, 0.52);
      const pebble = tileableVoronoi2D(u, v, 24, 711);

      let h = 0.5 + macro * 0.22 + grain * 0.11 + (1.0 - clamp(pebble.f1 * 2.2, 0, 1)) * 0.05;

      // Micro-crater bowls & subtle ejecta rims (tileable wrap)
      let ejecta = 0;
      for (let c = 0; c < craters.length; c++) {
        const cr = craters[c];
        let du = u - cr.u;
        let dv = v - cr.v;
        if (du > 0.5) du -= 1;
        if (du < -0.5) du += 1;
        if (dv > 0.5) dv -= 1;
        if (dv < -0.5) dv += 1;
        const d = Math.hypot(du, dv) / cr.r;
        if (d < 1.55) {
          if (d < 1.0) {
            const bowl = (1.0 - d * d) * cr.depth;
            h -= bowl;
          }
          const rim = Math.exp(-Math.pow((d - 1.02) / 0.24, 2)) * cr.depth * 0.34;
          h += rim;
          ejecta += rim * 0.85;
        }
      }

      const idx = y * size + x;
      height[idx] = clamp(h, 0, 1);

      // Authentic lunar regolith albedo (neutral-cool mid-dark grey, Apollo 11/17 albedo calibrated for ACES)
      const shade = clamp(0.46 + macro * 0.11 + grain * 0.06 + ejecta * 0.18 - (0.5 - h) * 0.12, 0.26, 0.72);
      const pIdx = idx * 4;
      albedo[pIdx] = Math.round(shade * 246);
      albedo[pIdx + 1] = Math.round(shade * 245);
      albedo[pIdx + 2] = Math.round(shade * 241);
      albedo[pIdx + 3] = 255;

      // Dry powdery lunar soil is highly matte (0.87 - 0.98)
      rough[idx] = clamp(0.91 - grain * 0.04 + (0.5 - h) * 0.06, 0.84, 0.99);
    }
  }

  const map = new THREE.DataTexture(albedo, size, size, THREE.RGBAFormat);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;

  const normalMap = buildNormalFromHeight(height, size, 2.35);
  const roughnessMap = buildGrayscaleTexture(rough, size);

  // High-frequency fine dust detail normal map (256x256)
  const dSize = 256;
  const dHeight = new Float32Array(dSize * dSize);
  for (let y = 0; y < dSize; y++) {
    const v = y / dSize;
    for (let x = 0; x < dSize; x++) {
      const u = x / dSize;
      const n1 = tileableFbm2D(u, v, 16, 4, 8821, 0.58);
      const n2 = tileableVoronoi2D(u, v, 36, 991);
      dHeight[y * dSize + x] = clamp(0.5 + n1 * 0.32 + smoothstep(0.18, 0.0, n2.f1) * 0.18, 0, 1);
    }
  }
  const detailNormal = finalizeTexture(buildNormalFromHeight(dHeight, dSize, 1.9), 1, 1, false, aniso);

  return {
    set: {
      map: finalizeTexture(map, 1, 1, true, aniso),
      normalMap: finalizeTexture(normalMap, 1, 1, false, aniso),
      roughnessMap: finalizeTexture(roughnessMap, 1, 1, false, aniso),
    },
    detailNormal,
  };
}

function generateFracturedRock(aniso: number): PBRTextureSet {
  const size = 512;
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);
  const albedo = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const vor1 = tileableVoronoi2D(u, v, 7, 303);
      const vor2 = tileableVoronoi2D(u, v, 18, 607);
      const grain = tileableFbm2D(u, v, 12, 4, 909, 0.56);

      // Sharp fracture crevices between angular basaltic facets
      const crack1 = smoothstep(0.0, 0.09, vor1.edge);
      const crack2 = smoothstep(0.0, 0.07, vor2.edge);
      const facetHeight = 0.35 + vor1.cellId * 0.25 + (1.0 - vor1.f1) * 0.25;
      const h = clamp(facetHeight * (0.55 + 0.45 * crack1) * (0.82 + 0.18 * crack2) + grain * 0.12, 0, 1);

      const idx = y * size + x;
      height[idx] = h;

      // Dark fractured basaltic rock with paler crystalline anorthosite flecks
      const base = clamp(0.24 + vor1.cellId * 0.16 + grain * 0.09, 0.12, 0.56) * (0.45 + 0.55 * crack1);
      const sparkle = grain > 0.38 ? 0.08 : 0.0;
      const pIdx = idx * 4;
      albedo[pIdx] = Math.round(clamp(base + sparkle, 0, 1) * 238);
      albedo[pIdx + 1] = Math.round(clamp(base + sparkle, 0, 1) * 240);
      albedo[pIdx + 2] = Math.round(clamp(base + sparkle * 1.15, 0, 1) * 246);
      albedo[pIdx + 3] = 255;

      // Rougher in dust-filled cracks, slightly crisper on fresh fracture faces
      rough[idx] = clamp(0.88 - (1.0 - crack1) * -0.09 - sparkle * 2.5 + grain * 0.06, 0.68, 0.97);
    }
  }

  const map = new THREE.DataTexture(albedo, size, size, THREE.RGBAFormat);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;

  return {
    map: finalizeTexture(map, 1, 1, true, aniso),
    normalMap: finalizeTexture(buildNormalFromHeight(height, size, 3.2), 1, 1, false, aniso),
    roughnessMap: finalizeTexture(buildGrayscaleTexture(rough, size), 1, 1, false, aniso),
  };
}

function generateTireTrack(aniso: number) {
  const size = 256;
  const height = new Float32Array(size * size);
  const albedo = new Uint8Array(size * size * 4);
  const alpha = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const cx = Math.abs(u - 0.5) * 2.0; // 0 center .. 1 outer edge
      const noise = tileableFbm2D(u, v, 12, 3, 515, 0.5);

      // Pressed central channel + raised displaced dust berm on left/right edges
      const insideTrack = 1.0 - smoothstep(0.68, 0.84, cx);
      const berm = Math.exp(-Math.pow((cx - 0.84) / 0.1, 2));

      // Chevron tread pattern repeating 6 times per tile along v
      const chevronPhase = (v * 6.0 + cx * 0.95) % 1.0;
      const lug = smoothstep(0.18, 0.34, chevronPhase) * (1.0 - smoothstep(0.56, 0.72, chevronPhase));
      // Central groove divider
      const centerSplit = smoothstep(0.03, 0.09, cx);

      const treadDepth = insideTrack * (0.28 + 0.35 * lug * centerSplit);
      const h = clamp(0.52 - treadDepth + berm * 0.28 + noise * 0.06, 0, 1);

      const idx = y * size + x;
      height[idx] = h;

      // Compressed lunar regolith looks distinctly darker than undisturbed topsoil (Apollo tracks!)
      const dark = lerp(0.50, 0.26, insideTrack) + berm * 0.09 - lug * insideTrack * 0.06 + noise * 0.04;
      const c = Math.round(clamp(dark, 0.12, 0.68) * 245);
      const pIdx = idx * 4;
      albedo[pIdx] = c;
      albedo[pIdx + 1] = c;
      albedo[pIdx + 2] = Math.round(c * 0.99);
      albedo[pIdx + 3] = 255;

      // Soft alpha mask fading cleanly beyond the raised dust berms
      const aMask = clamp((1.0 - smoothstep(0.84, 0.99, cx)) * (0.86 + noise * 0.14), 0, 1);
      const aByte = Math.round(aMask * 255);
      alpha[pIdx] = aByte;
      alpha[pIdx + 1] = aByte;
      alpha[pIdx + 2] = aByte;
      alpha[pIdx + 3] = 255;
    }
  }

  const map = new THREE.DataTexture(albedo, size, size, THREE.RGBAFormat);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;

  const alphaTex = new THREE.DataTexture(alpha, size, size, THREE.RGBAFormat);
  alphaTex.generateMipmaps = true;
  alphaTex.minFilter = THREE.LinearMipmapLinearFilter;

  return {
    map: finalizeTexture(map, 1, 1, true, aniso),
    normalMap: finalizeTexture(buildNormalFromHeight(height, size, 4.2), 1, 1, false, aniso),
    alphaMap: finalizeTexture(alphaTex, 1, 1, false, aniso),
  };
}

function generateMetalPanel(aniso: number): PBRTextureSet {
  const size = 512;
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);
  const albedo = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Brushed aerospace aluminum grain + micro wear
      const brush = tileableFbm2D(u * 0.25, v * 4.0, 8, 3, 141, 0.5);
      const grime = tileableFbm2D(u, v, 6, 3, 277, 0.5);

      // Panel grid seams (2x2 plates)
      const pu = (u * 2) % 1;
      const pv = (v * 2) % 1;
      const edgeDist = Math.min(pu, 1 - pu, pv, 1 - pv);
      const seam = smoothstep(0.008, 0.022, edgeDist);

      // Rivets near panel edges
      const rGridU = ((pu * 8) % 1) - 0.5;
      const rGridV = ((pv * 8) % 1) - 0.5;
      const nearEdge = edgeDist > 0.03 && edgeDist < 0.085;
      const rivetDist = Math.hypot(rGridU, rGridV);
      const rivet = nearEdge ? smoothstep(0.24, 0.08, rivetDist) * 0.25 : 0;

      // Subtle cooling louver slot in quadrant (0, 0)
      let louver = 0;
      if (u > 0.14 && u < 0.38 && v > 0.14 && v < 0.36) {
        const slot = ((v * 40) % 1);
        louver = slot > 0.35 && slot < 0.65 ? -0.22 : 0;
      }

      const h = clamp(0.55 * seam + 0.15 + rivet + louver + brush * 0.03, 0, 1);
      const idx = y * size + x;
      height[idx] = h;

      // Clean ceramic-white / aerospace titanium plate with subtle seam AO & lunar dust smudge
      const seamAO = 0.68 + 0.32 * seam;
      const base = clamp((0.80 + brush * 0.03 - Math.max(0, grime) * 0.08) * seamAO, 0.25, 0.92);
      const pIdx = idx * 4;
      albedo[pIdx] = Math.round(base * 246);
      albedo[pIdx + 1] = Math.round(base * 247);
      albedo[pIdx + 2] = Math.round(base * 250);
      albedo[pIdx + 3] = 255;

      // Polished metal plates (0.24-0.38), rougher in seams/dust
      rough[idx] = clamp(0.27 + (1.0 - seam) * 0.42 + Math.max(0, grime) * 0.22 + brush * 0.05, 0.16, 0.85);
    }
  }

  const map = new THREE.DataTexture(albedo, size, size, THREE.RGBAFormat);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;

  return {
    map: finalizeTexture(map, 1, 1, true, aniso),
    normalMap: finalizeTexture(buildNormalFromHeight(height, size, 2.5), 1, 1, false, aniso),
    roughnessMap: finalizeTexture(buildGrayscaleTexture(rough, size), 1, 1, false, aniso),
  };
}

function generateGoldFoil(aniso: number): PBRTextureSet {
  const size = 256;
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);
  const albedo = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const crinkle1 = tileableVoronoi2D(u, v, 9, 444);
      const crinkle2 = tileableVoronoi2D(u, v, 20, 888);
      const micro = tileableFbm2D(u, v, 14, 3, 212, 0.5);

      // Multi-layered crinkled MLI Kapton facets
      const h = clamp(0.45 + (1.0 - crinkle1.f1) * 0.34 + crinkle2.edge * 0.22 + micro * 0.08, 0, 1);
      const idx = y * size + x;
      height[idx] = h;

      // Rich aerospace gold-amber foil tint
      const tone = 0.84 + crinkle1.cellId * 0.16;
      const pIdx = idx * 4;
      albedo[pIdx] = Math.round(clamp(0.95 * tone, 0, 1) * 255);
      albedo[pIdx + 1] = Math.round(clamp(0.70 * tone, 0, 1) * 255);
      albedo[pIdx + 2] = Math.round(clamp(0.18 * tone, 0, 1) * 255);
      albedo[pIdx + 3] = 255;

      rough[idx] = clamp(0.19 + (1.0 - smoothstep(0.0, 0.1, crinkle1.edge)) * 0.16 + micro * 0.05, 0.12, 0.42);
    }
  }

  const map = new THREE.DataTexture(albedo, size, size, THREE.RGBAFormat);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;

  return {
    map: finalizeTexture(map, 2, 2, true, aniso),
    normalMap: finalizeTexture(buildNormalFromHeight(height, size, 3.6), 2, 2, false, aniso),
    roughnessMap: finalizeTexture(buildGrayscaleTexture(rough, size), 2, 2, false, aniso),
  };
}

function generateSolarPanel(aniso: number): PBRTextureSet {
  const size = 512;
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);
  const albedo = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const cu = (u * 6) % 1;
      const cv = (v * 10) % 1;
      const cellEdge = Math.min(cu, 1 - cu, cv, 1 - cv);
      const isGrid = cellEdge < 0.045;
      const isBusbar = Math.abs(cu - 0.5) < 0.018 || Math.abs(cu - 0.25) < 0.012 || Math.abs(cu - 0.75) < 0.012;
      const isFineFinger = ((cv * 12) % 1) < 0.08;
      const shimmer = tileableFbm2D(u, v, 8, 2, 333, 0.5);

      const idx = y * size + x;
      height[idx] = isGrid ? 0.32 : isBusbar ? 0.58 : 0.52;

      const pIdx = idx * 4;
      if (isGrid) {
        albedo[pIdx] = 190;
        albedo[pIdx + 1] = 202;
        albedo[pIdx + 2] = 215;
        rough[idx] = 0.42;
      } else if (isBusbar) {
        albedo[pIdx] = 165;
        albedo[pIdx + 1] = 180;
        albedo[pIdx + 2] = 198;
        rough[idx] = 0.22;
      } else {
        const fingerBoost = isFineFinger ? 10 : 0;
        albedo[pIdx] = clamp(12 + shimmer * 10 + fingerBoost, 5, 45);
        albedo[pIdx + 1] = clamp(24 + shimmer * 14 + fingerBoost, 12, 65);
        albedo[pIdx + 2] = clamp(62 + shimmer * 22 + fingerBoost * 1.4, 38, 115);
        rough[idx] = 0.08 + Math.abs(shimmer) * 0.04;
      }
      albedo[pIdx + 3] = 255;
    }
  }

  const map = new THREE.DataTexture(albedo, size, size, THREE.RGBAFormat);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;

  return {
    map: finalizeTexture(map, 1, 1, true, aniso),
    normalMap: finalizeTexture(buildNormalFromHeight(height, size, 1.8), 1, 1, false, aniso),
    roughnessMap: finalizeTexture(buildGrayscaleTexture(rough, size), 1, 1, false, aniso),
  };
}

function generateTireMesh(aniso: number): PBRTextureSet {
  const size = 256;
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);
  const albedo = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Woven wire-mesh diamond lattice + heavy chevron rubberized titanium cleats
      const d1 = Math.abs(((u * 16 + v * 16) % 1) - 0.5);
      const d2 = Math.abs(((u * 16 - v * 16 + 16) % 1) - 0.5);
      const meshWire = (d1 < 0.14 || d2 < 0.14) ? 0.52 : 0.24;

      const cx = Math.abs(u - 0.5) * 2.0;
      const chev = (v * 8.0 + cx * 0.9) % 1.0;
      const cleat = (chev > 0.22 && chev < 0.52 && cx > 0.08 && cx < 0.94) ? 0.42 : 0.0;
      const dust = tileableFbm2D(u, v, 8, 3, 622, 0.5);

      const h = clamp(meshWire + cleat, 0, 1);
      const idx = y * size + x;
      height[idx] = h;

      // Rubberized dark carbon/titanium mesh lightly dusted with grey lunar regolith
      const dustMix = clamp(0.22 + dust * 0.18, 0.05, 0.48);
      const base = cleat > 0.1 ? 0.17 : meshWire > 0.4 ? 0.28 : 0.11;
      const c = Math.round(lerp(base, 0.44, dustMix) * 245);
      const pIdx = idx * 4;
      albedo[pIdx] = c;
      albedo[pIdx + 1] = c;
      albedo[pIdx + 2] = c;
      albedo[pIdx + 3] = 255;

      rough[idx] = clamp(cleat > 0.1 ? 0.78 : 0.62 + dustMix * 0.28, 0.52, 0.92);
    }
  }

  const map = new THREE.DataTexture(albedo, size, size, THREE.RGBAFormat);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;

  return {
    map: finalizeTexture(map, 1, 2, true, aniso),
    normalMap: finalizeTexture(buildNormalFromHeight(height, size, 3.8), 1, 2, false, aniso),
    roughnessMap: finalizeTexture(buildGrayscaleTexture(rough, size), 1, 2, false, aniso),
  };
}

function generateThermalFabric(aniso: number): PBRTextureSet {
  const size = 256;
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);
  const albedo = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Quilted diamond thermal beta-cloth + fine ripstop weave
      const q1 = Math.abs(((u * 6 + v * 6) % 1) - 0.5);
      const q2 = Math.abs(((u * 6 - v * 6 + 6) % 1) - 0.5);
      const stitch = Math.min(q1, q2);
      const pillow = smoothstep(0.0, 0.14, stitch);
      const weave = (Math.sin(u * Math.PI * 96) * Math.sin(v * Math.PI * 96)) * 0.04;
      const wrinkle = tileableFbm2D(u, v, 5, 3, 742, 0.5) * 0.08;

      const h = clamp(0.28 + pillow * 0.5 + weave + wrinkle, 0, 1);
      const idx = y * size + x;
      height[idx] = h;

      const tone = clamp(0.82 + pillow * 0.12 + wrinkle * 0.3, 0.65, 0.96);
      const pIdx = idx * 4;
      albedo[pIdx] = Math.round(tone * 248);
      albedo[pIdx + 1] = Math.round(tone * 244);
      albedo[pIdx + 2] = Math.round(tone * 234);
      albedo[pIdx + 3] = 255;

      rough[idx] = clamp(0.76 - pillow * 0.08, 0.6, 0.88);
    }
  }

  const map = new THREE.DataTexture(albedo, size, size, THREE.RGBAFormat);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;

  return {
    map: finalizeTexture(map, 2, 2, true, aniso),
    normalMap: finalizeTexture(buildNormalFromHeight(height, size, 2.2), 2, 2, false, aniso),
    roughnessMap: finalizeTexture(buildGrayscaleTexture(rough, size), 2, 2, false, aniso),
  };
}

function generateOutpostPad(aniso: number): PBRTextureSet {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Sintered regolith concrete base
  ctx.fillStyle = '#565a62';
  ctx.fillRect(0, 0, size, size);

  // Subtle concrete slab grid
  ctx.strokeStyle = 'rgba(20, 22, 28, 0.55)';
  ctx.lineWidth = 3;
  const step = size / 8;
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();
  }

  // Outer hazard ring
  ctx.strokeStyle = '#d99b26';
  ctx.lineWidth = 10;
  ctx.setLineDash([24, 14]);
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.43, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Inner docking circle + crosshair
  ctx.strokeStyle = 'rgba(235, 240, 248, 0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.25, 0, Math.PI * 2);
  ctx.stroke();

  // Docking bay typography
  ctx.fillStyle = 'rgba(238, 242, 248, 0.78)';
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SELENE-01', size / 2, size * 0.18);
  ctx.font = 'bold 20px monospace';
  ctx.fillStyle = '#e5a934';
  ctx.fillText('ROVER SERVICE BAY', size / 2, size * 0.85);

  // Add subtle lunar dust speckle across pad
  const rng = createRng(9911);
  for (let i = 0; i < 4500; i++) {
    const px = rng() * size;
    const py = rng() * size;
    const alpha = rng() * 0.14;
    ctx.fillStyle = rng() > 0.5 ? `rgba(180,182,185,${alpha})` : `rgba(25,27,32,${alpha})`;
    ctx.fillRect(px, py, 2, 2);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = aniso;
  map.colorSpace = THREE.SRGBColorSpace;

  // Height & roughness for sintered concrete slabs
  const hArr = new Float32Array(size * size);
  const rArr = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const gU = (u * 8) % 1;
      const gV = (v * 8) % 1;
      const seam = Math.min(gU, 1 - gU, gV, 1 - gV) < 0.025 ? 0.2 : 0.6;
      const grain = tileableFbm2D(u, v, 16, 3, 610, 0.5);
      hArr[y * size + x] = clamp(seam + grain * 0.12, 0, 1);
      rArr[y * size + x] = clamp(0.76 + grain * 0.12, 0.58, 0.92);
    }
  }

  return {
    map,
    normalMap: finalizeTexture(buildNormalFromHeight(hArr, size, 1.9), 1, 1, false, aniso),
    roughnessMap: finalizeTexture(buildGrayscaleTexture(rArr, size), 1, 1, false, aniso),
  };
}

/**
 * Generates high-resolution equirectangular Earth maps (continents, oceans, ice caps,
 * cloud bands, and night city lights) for prominent photorealistic Earthrise in space.
 */
function generateEarthTextures(aniso: number) {
  const width = 1024;
  const height = 512;
  const dayData = new Uint8Array(width * height * 4);
  const nightData = new Uint8Array(width * height * 4);
  const roughData = new Uint8Array(width * height * 4);
  const cloudData = new Uint8Array(width * height * 4);

  // Broad continental anchor blobs so the sunlit hemisphere shows instantly recognizable Earth geography
  const continents = [
    { lon: 0.22, lat: 0.05, rx: 0.12, ry: 0.24, w: 0.44 },  // Africa
    { lon: 0.26, lat: 0.34, rx: 0.14, ry: 0.14, w: 0.36 },  // Europe
    { lon: 0.46, lat: 0.32, rx: 0.22, ry: 0.18, w: 0.44 },  // Asia
    { lon: 0.56, lat: -0.22, rx: 0.09, ry: 0.10, w: 0.34 }, // Australia
    { lon: 0.78, lat: 0.28, rx: 0.13, ry: 0.18, w: 0.42 },  // N. America
    { lon: 0.85, lat: -0.14, rx: 0.09, ry: 0.20, w: 0.40 }, // S. America
  ];

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = (0.5 - v) * Math.PI; // +pi/2 north .. -pi/2 south
    const absLat = Math.abs(lat) / (Math.PI * 0.5); // 0 equator .. 1 pole
    const normLat = 0.5 - v; // +0.5 .. -0.5

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const idx = (y * width + x) * 4;

      // Wrap-safe spherical noise using equirectangular tileable fbm
      const nMacro = tileableFbm2D(u, v, 4, 5, 1969, 0.54);
      const nDetail = tileableFbm2D(u, v, 16, 4, 1972, 0.52);

      let continentMask = -0.16;
      for (let c = 0; c < continents.length; c++) {
        const b = continents[c];
        let du = u - b.lon;
        if (du > 0.5) du -= 1;
        if (du < -0.5) du += 1;
        const dv = normLat - b.lat;
        const distSq = (du * du) / (b.rx * b.rx) + (dv * dv) / (b.ry * b.ry);
        continentMask += Math.exp(-distSq * 1.45) * b.w;
      }

      const elevation = continentMask + nMacro * 0.44 + nDetail * 0.11;
      const polarIce = smoothstep(0.76, 0.88, absLat + nMacro * 0.08);
      const isLand = elevation > 0.04;

      let r = 0;
      let g = 0;
      let b = 0;
      let rough = 0.24;
      let cityGlow = 0;

      if (polarIce > 0.55) {
        r = 236;
        g = 242;
        b = 248;
        rough = 0.72;
      } else if (!isLand) {
        // Deep sapphire ocean with turquoise shallow shelves near coasts
        const shelf = smoothstep(-0.14, 0.04, elevation);
        r = lerp(9, 24, shelf);
        g = lerp(34, 96, shelf);
        b = lerp(92, 152, shelf);
        rough = 0.20;
      } else {
        // Biomes by latitude + moisture noise
        const desertBand = Math.exp(-Math.pow((absLat - 0.26) / 0.14, 2));
        const moisture = tileableFbm2D(u + 0.3, v + 0.15, 6, 3, 2049, 0.5);
        const aridity = clamp(desertBand * 0.85 - moisture * 0.55, 0, 1);
        const mountain = smoothstep(0.28, 0.52, elevation);

        // Forest green -> savanna/desert ochre -> alpine snow
        let lr = lerp(34, 178, aridity);
        let lg = lerp(84, 148, aridity);
        let lb = lerp(42, 98, aridity);

        lr = lerp(lr, 140, mountain * 0.7);
        lg = lerp(lg, 134, mountain * 0.7);
        lb = lerp(lb, 128, mountain * 0.7);

        const snowPeak = smoothstep(0.42, 0.56, elevation);
        r = lerp(lr, 232, snowPeak);
        g = lerp(lg, 236, snowPeak);
        b = lerp(lb, 242, snowPeak);
        rough = 0.86;

        // Subtle coastal & temperate city lights on night side
        const coastal = smoothstep(0.20, 0.045, elevation);
        const temperate = 1.0 - smoothstep(0.55, 0.75, absLat);
        const urbanNoise = tileableFbm2D(u, v, 32, 3, 7777, 0.55);
        if (urbanNoise > 0.24 && coastal > 0.2) {
          cityGlow = clamp((urbanNoise - 0.24) * 3.8 * coastal * temperate, 0, 1);
        }
      }

      // Blend polar ice fringe softly
      if (polarIce > 0.02 && polarIce <= 0.55) {
        const t = smoothstep(0.02, 0.55, polarIce);
        r = lerp(r, 235, t);
        g = lerp(g, 241, t);
        b = lerp(b, 248, t);
        rough = lerp(rough, 0.72, t);
      }

      dayData[idx] = Math.round(clamp(r, 0, 255));
      dayData[idx + 1] = Math.round(clamp(g, 0, 255));
      dayData[idx + 2] = Math.round(clamp(b, 0, 255));
      dayData[idx + 3] = 255;

      nightData[idx] = Math.round(cityGlow * 255);
      nightData[idx + 1] = Math.round(cityGlow * 195);
      nightData[idx + 2] = Math.round(cityGlow * 105);
      nightData[idx + 3] = 255;

      const rByte = Math.round(rough * 255);
      roughData[idx] = rByte;
      roughData[idx + 1] = rByte;
      roughData[idx + 2] = rByte;
      roughData[idx + 3] = 255;

      // Swirling planetary cloud fronts
      const warpU = u + tileableFbm2D(u, v, 4, 3, 3001, 0.5) * 0.08;
      const warpV = v + tileableFbm2D(u + 0.5, v, 4, 3, 3007, 0.5) * 0.06;
      const cRaw = tileableFbm2D(warpU, warpV, 6, 5, 4123, 0.56);
      const bandBias = Math.cos(lat * 3.2) * 0.07;
      const cloudAlpha = smoothstep(0.03, 0.36, cRaw + bandBias);
      cloudData[idx] = 250;
      cloudData[idx + 1] = 252;
      cloudData[idx + 2] = 255;
      cloudData[idx + 3] = Math.round(cloudAlpha * 235);
    }
  }

  const makeTex = (buf: Uint8Array, isColor: boolean) => {
    const t = new THREE.DataTexture(buf, width, height, THREE.RGBAFormat);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = aniso;
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };

  return {
    dayMap: makeTex(dayData, true),
    nightMap: makeTex(nightData, true),
    roughnessMap: makeTex(roughData, false),
    cloudsMap: makeTex(cloudData, true),
  };
}

function generateDustSprite(): THREE.Texture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 2, half, half, half);
  grad.addColorStop(0.0, 'rgba(225, 224, 220, 0.92)');
  grad.addColorStop(0.32, 'rgba(185, 184, 180, 0.58)');
  grad.addColorStop(0.68, 'rgba(135, 134, 132, 0.18)');
  grad.addColorStop(1.0, 'rgba(110, 110, 110, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle gritty dust speckling inside the puff
  const rng = createRng(8080);
  for (let i = 0; i < 240; i++) {
    const a = rng() * Math.PI * 2;
    const rad = Math.sqrt(rng()) * (half * 0.72);
    const px = half + Math.cos(a) * rad;
    const py = half + Math.sin(a) * rad;
    ctx.fillStyle = `rgba(240, 238, 232, ${0.18 * (1 - rad / half)})`;
    ctx.fillRect(px, py, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function generateSoftGlowSprite(): THREE.Texture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.22, 'rgba(255, 250, 240, 0.65)');
  grad.addColorStop(0.55, 'rgba(220, 230, 255, 0.16)');
  grad.addColorStop(1.0, 'rgba(200, 220, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let cachedLibrary: ProceduralTextureLibrary | null = null;

export function getProceduralTextures(maxAnisotropy = 8): ProceduralTextureLibrary {
  if (cachedLibrary) return cachedLibrary;
  const aniso = Math.min(maxAnisotropy, 8);
  const reg = generateLunarRegolith(aniso);
  cachedLibrary = {
    regolith: reg.set,
    regolithDetailNormal: reg.detailNormal,
    rock: generateFracturedRock(aniso),
    tireTrack: generateTireTrack(aniso),
    metalPanel: generateMetalPanel(aniso),
    goldFoil: generateGoldFoil(aniso),
    solarPanel: generateSolarPanel(aniso),
    tireMesh: generateTireMesh(aniso),
    thermalFabric: generateThermalFabric(aniso),
    outpostPad: generateOutpostPad(aniso),
    earth: generateEarthTextures(aniso),
    dustSprite: generateDustSprite(),
    softGlowSprite: generateSoftGlowSprite(),
  };
  return cachedLibrary;
}
