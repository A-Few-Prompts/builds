import * as THREE from 'three';

/**
 * Engineering material specifications for Concrete, Steel, Wood, and Glass.
 * Densities are real-world kg/m^3; structural capacities are calibrated to
 * metric building bay scales (4.0m bay, 3.4m story height) so a 5-story
 * building operates realistically at ~35-55% utilization and undergoes true
 * progressive collapse when critical load paths are removed or impacted.
 */
export const MATERIAL_SPECS = {
  concrete: {
    id: 'concrete',
    name: 'Reinforced Concrete',
    shortName: 'Concrete',
    density: 2400,           // kg/m^3
    youngsGPa: 32,
    stiffness: 1.0,
    compressiveCap: 1.0,     // Strong in compression
    tensileCap: 0.22,        // Weak in pure tension / unbraced cantilever
    bendingCap: 0.42,        // Reinforced bars give moderate bending resistance
    shearCap: 0.58,
    ductility: 0.08,         // Brittle crush with brief warning
    yieldDelay: 0.10,        // Seconds at >100% stress before brittle crush
    restitution: 0.14,
    friction: 0.75,
    dustColor: 0xc9c2b6,
    sparkFactor: 0.05,
    colorHex: '#b8b3aa',
  },
  steel: {
    id: 'steel',
    name: 'Structural Steel (A992)',
    shortName: 'Steel',
    density: 7850,           // kg/m^3 (hollow I-sections use effective fill factor)
    youngsGPa: 200,
    stiffness: 2.35,
    compressiveCap: 1.65,
    tensileCap: 1.80,        // Exceptional tensile & cantilever strength
    bendingCap: 1.75,
    shearCap: 1.45,
    ductility: 0.42,         // Noticeably yields/bends before snapping
    yieldDelay: 0.28,        // Visibly bends & throws sparks before snapping
    restitution: 0.30,
    friction: 0.42,
    dustColor: 0x5c646d,
    sparkFactor: 1.0,
    colorHex: '#3f4c59',
  },
  wood: {
    id: 'wood',
    name: 'Glulam Heavy Timber',
    shortName: 'Wood',
    density: 680,            // kg/m^3
    youngsGPa: 12,
    stiffness: 0.58,
    compressiveCap: 0.55,
    tensileCap: 0.52,
    bendingCap: 0.62,        // Good strength-to-weight bending
    shearCap: 0.45,
    ductility: 0.16,         // Creaks, bends slightly, then splinters
    yieldDelay: 0.16,
    restitution: 0.24,
    friction: 0.58,
    dustColor: 0xb58d5e,
    sparkFactor: 0.0,
    colorHex: '#a57548',
  },
  glass: {
    id: 'glass',
    name: 'Tempered Curtain Glass',
    shortName: 'Glass',
    density: 2500,           // kg/m^3
    youngsGPa: 70,
    stiffness: 0.12,         // Non-load-bearing; low stiffness relative to frame
    compressiveCap: 0.12,
    tensileCap: 0.06,
    bendingCap: 0.07,
    shearCap: 0.05,          // Ultra-sensitive to inter-story frame racking!
    ductility: 0.01,         // Instant brittle explosive shatter
    yieldDelay: 0.02,
    restitution: 0.08,
    friction: 0.28,
    dustColor: 0xdff5ff,
    sparkFactor: 0.0,
    colorHex: '#7cc4db',
  },
};

/**
 * Engineering stress color ramp (0.0 -> 1.15+ utilization):
 * 0.00: Deep cool blue   (#1d5fa7)
 * 0.25: Teal / cyan      (#18b3c4)
 * 0.48: Safe emerald     (#2ec96d)
 * 0.72: Warning amber    (#f5b727)
 * 0.92: Critical crimson (#ef3b2d)
 * 1.05+: Failure magenta (#ff248c)
 */
const STRESS_STOPS = [
  { t: 0.00, r: 0.11, g: 0.37, b: 0.65 },
  { t: 0.25, r: 0.09, g: 0.70, b: 0.77 },
  { t: 0.48, r: 0.18, g: 0.79, b: 0.43 },
  { t: 0.72, r: 0.96, g: 0.72, b: 0.15 },
  { t: 0.92, r: 0.94, g: 0.23, b: 0.18 },
  { t: 1.08, r: 1.00, g: 0.12, b: 0.56 },
];

export function evaluateStressColor(ratio, outColor) {
  const c = Math.max(0, Math.min(1.15, ratio));
  for (let i = 0; i < STRESS_STOPS.length - 1; i++) {
    const a = STRESS_STOPS[i];
    const b = STRESS_STOPS[i + 1];
    if (c <= b.t || i === STRESS_STOPS.length - 2) {
      const f = Math.max(0, Math.min(1, (c - a.t) / (b.t - a.t)));
      outColor.setRGB(
        a.r + (b.r - a.r) * f,
        a.g + (b.g - a.g) * f,
        a.b + (b.b - a.b) * f
      );
      return outColor;
    }
  }
  return outColor;
}

// Deterministic pseudo-random helper for crisp repeatable procedural PBR textures
function mulberry32(seed) {
  let a = seed | 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function heightCanvasToNormalTexture(heightCanvas, strength = 2.0, repeat = 1) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const hCtx = heightCanvas.getContext('2d');
  const src = hCtx.getImageData(0, 0, w, h).data;

  const nCanvas = makeCanvas(w, h);
  const nCtx = nCanvas.getContext('2d');
  const dst = nCtx.createImageData(w, h);
  const d = dst.data;

  const sample = (x, y) => {
    const xx = (x + w) % w;
    const yy = (y + h) % h;
    return src[(yy * w + xx) * 4] / 255.0;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dy = (bl + 2 * b + br) - (tl + 2 * t + tr);
      let nx = -dx * strength;
      let ny = -dy * strength;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;

      const idx = (y * w + x) * 4;
      d[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  nCtx.putImageData(dst, 0, 0);
  const tex = new THREE.CanvasTexture(nCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

function createConcreteTextures() {
  const size = 512;
  const rng = mulberry32(101);
  const diff = makeCanvas(size, size);
  const dCtx = diff.getContext('2d');
  const hCan = makeCanvas(size, size);
  const hCtx = hCan.getContext('2d');
  const rCan = makeCanvas(size, size);
  const rCtx = rCan.getContext('2d');

  // Base warm architectural concrete tone
  dCtx.fillStyle = '#c4bfb5';
  dCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#d4d4d4';
  rCtx.fillRect(0, 0, size, size);

  // Subtle poured-concrete blotches & water streaks
  for (let i = 0; i < 240; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 16 + rng() * 68;
    const shade = rng() > 0.5 ? 16 : -18;
    const g = dCtx.createRadialGradient(x, y, 2, x, y, rad);
    const v = 190 + shade;
    g.addColorStop(0, `rgba(${v},${v - 3},${v - 9},0.09)`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    dCtx.fillStyle = g;
    dCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    const hv = 128 + shade;
    const hg = hCtx.createRadialGradient(x, y, 2, x, y, rad);
    hg.addColorStop(0, `rgba(${hv},${hv},${hv},0.12)`);
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    hCtx.fillStyle = hg;
    hCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // Fine mineral aggregate speckle
  for (let i = 0; i < 6500; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const s = 1 + rng() * 2.2;
    const dv = Math.floor(145 + rng() * 85);
    dCtx.fillStyle = `rgba(${dv},${dv - 4},${dv - 9},0.22)`;
    dCtx.fillRect(x, y, s, s);

    const hv = Math.floor(95 + rng() * 75);
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.25)`;
    hCtx.fillRect(x, y, s, s);
  }

  // Architectural formwork panel seams & tie-rod pockets
  dCtx.strokeStyle = 'rgba(72,68,62,0.28)';
  dCtx.lineWidth = 2;
  hCtx.strokeStyle = 'rgba(40,40,40,0.65)';
  hCtx.lineWidth = 2;
  for (let y = 128; y < size; y += 128) {
    dCtx.beginPath(); dCtx.moveTo(0, y); dCtx.lineTo(size, y); dCtx.stroke();
    hCtx.beginPath(); hCtx.moveTo(0, y); hCtx.lineTo(size, y); hCtx.stroke();
  }
  for (let x = 256; x < size; x += 256) {
    dCtx.beginPath(); dCtx.moveTo(x, 0); dCtx.lineTo(x, size); dCtx.stroke();
    hCtx.beginPath(); hCtx.moveTo(x, 0); hCtx.lineTo(x, size); hCtx.stroke();
  }

  // Conical form tie holes
  for (let gy = 64; gy < size; gy += 128) {
    for (let gx = 64; gx < size; gx += 128) {
      dCtx.fillStyle = 'rgba(65,62,58,0.45)';
      dCtx.beginPath(); dCtx.arc(gx, gy, 4.5, 0, Math.PI * 2); dCtx.fill();
      hCtx.fillStyle = 'rgba(20,20,20,0.85)';
      hCtx.beginPath(); hCtx.arc(gx, gy, 5, 0, Math.PI * 2); hCtx.fill();
    }
  }

  // Roughness micro-variation
  for (let i = 0; i < 1600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rv = Math.floor(175 + rng() * 65);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.25)`;
    rCtx.fillRect(x, y, 4 + rng() * 14, 4 + rng() * 14);
  }

  const map = new THREE.CanvasTexture(diff);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(rCan);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  const normalMap = heightCanvasToNormalTexture(hCan, 2.2, 1);

  return { map, normalMap, roughnessMap };
}

function createSteelTextures() {
  const size = 512;
  const rng = mulberry32(202);
  const diff = makeCanvas(size, size);
  const dCtx = diff.getContext('2d');
  const hCan = makeCanvas(size, size);
  const hCtx = hCan.getContext('2d');
  const rCan = makeCanvas(size, size);
  const rCtx = rCan.getContext('2d');

  // Industrial architectural structural steel charcoal-slate finish
  dCtx.fillStyle = '#3b4856';
  dCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#747474';
  rCtx.fillRect(0, 0, size, size);

  // Subtle rolled mill-scale & directional brushed streaks
  for (let i = 0; i < 1400; i++) {
    const y = rng() * size;
    const x = rng() * size;
    const len = 30 + rng() * 180;
    const delta = Math.floor((rng() - 0.5) * 28);
    dCtx.fillStyle = `rgba(${59 + delta},${72 + delta},${86 + delta},0.18)`;
    dCtx.fillRect(x, y, len, 1.5 + rng() * 2);

    const hv = 128 + delta * 1.4;
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.22)`;
    hCtx.fillRect(x, y, len, 1.5);

    const rv = 95 + delta * 2;
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.22)`;
    rCtx.fillRect(x, y, len, 2);
  }

  // Subtle warm patina & bolt rivet plate seams
  for (let i = 0; i < 65; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 12 + rng() * 35;
    const g = dCtx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, 'rgba(95,72,54,0.08)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    dCtx.fillStyle = g;
    dCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  const map = new THREE.CanvasTexture(diff);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(rCan);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  const normalMap = heightCanvasToNormalTexture(hCan, 1.5, 1);
  return { map, normalMap, roughnessMap };
}

function createWoodTextures() {
  const size = 512;
  const rng = mulberry32(303);
  const diff = makeCanvas(size, size);
  const dCtx = diff.getContext('2d');
  const hCan = makeCanvas(size, size);
  const hCtx = hCan.getContext('2d');
  const rCan = makeCanvas(size, size);
  const rCtx = rCan.getContext('2d');

  // Laminated glulam architectural Douglas fir / warm cedar
  const bands = 8;
  const bandH = size / bands;
  for (let b = 0; b < bands; b++) {
    const shade = (rng() - 0.5) * 20;
    const r = Math.round(176 + shade);
    const g = Math.round(122 + shade * 0.78);
    const bl = Math.round(72 + shade * 0.52);
    dCtx.fillStyle = `rgb(${r},${g},${bl})`;
    dCtx.fillRect(0, b * bandH, size, bandH);

    // Lamination glue seam
    dCtx.fillStyle = 'rgba(72,42,20,0.34)';
    dCtx.fillRect(0, b * bandH, size, 2);
    hCtx.fillStyle = '#505050';
    hCtx.fillRect(0, b * bandH, size, 2);
  }

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#a8a8a8';
  rCtx.fillRect(0, 0, size, size);

  // Organic wavy wood grain fibers
  for (let i = 0; i < 420; i++) {
    const baseY = rng() * size;
    const amp = 1.5 + rng() * 5.0;
    const freq = (1 + Math.floor(rng() * 3)) * ((Math.PI * 2) / size);
    const phase = rng() * Math.PI * 2;
    const dark = rng() > 0.35;
    dCtx.strokeStyle = dark ? 'rgba(98,58,28,0.18)' : 'rgba(218,166,112,0.16)';
    dCtx.lineWidth = 1 + rng() * 2.2;
    dCtx.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const y = baseY + Math.sin(x * freq + phase) * amp;
      if (x === 0) dCtx.moveTo(x, y);
      else dCtx.lineTo(x, y);
    }
    dCtx.stroke();

    hCtx.strokeStyle = dark ? 'rgba(105,105,105,0.22)' : 'rgba(155,155,155,0.22)';
    hCtx.lineWidth = 1.5;
    hCtx.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const y = baseY + Math.sin(x * freq + phase) * amp;
      if (x === 0) hCtx.moveTo(x, y);
      else hCtx.lineTo(x, y);
    }
    hCtx.stroke();
  }

  // Subtle wood knots
  for (let i = 0; i < 10; i++) {
    const kx = rng() * size;
    const ky = rng() * size;
    const rx = 10 + rng() * 16;
    const ry = 4 + rng() * 6;
    dCtx.fillStyle = 'rgba(84,48,22,0.38)';
    dCtx.beginPath();
    dCtx.ellipse(kx, ky, rx, ry, 0, 0, Math.PI * 2);
    dCtx.fill();
  }

  const map = new THREE.CanvasTexture(diff);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(rCan);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  const normalMap = heightCanvasToNormalTexture(hCan, 1.8, 1);
  return { map, normalMap, roughnessMap };
}

export function createGroundTextures() {
  const size = 1024;
  const rng = mulberry32(404);
  const diff = makeCanvas(size, size);
  const dCtx = diff.getContext('2d');
  const hCan = makeCanvas(size, size);
  const hCtx = hCan.getContext('2d');

  // Architectural engineering test pad asphalt/concrete tone
  dCtx.fillStyle = '#5e6268';
  dCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  // Subtle weathered concrete slabs
  const cell = 128;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const d = Math.floor((rng() - 0.5) * 14);
      dCtx.fillStyle = `rgb(${94 + d},${98 + d},${104 + d})`;
      dCtx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
    }
  }

  // Fine pavement aggregate
  for (let i = 0; i < 12000; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const v = Math.floor(70 + rng() * 55);
    dCtx.fillStyle = `rgba(${v},${v},${v + 3},0.22)`;
    dCtx.fillRect(x, y, 2, 2);
    const hv = Math.floor(105 + rng() * 48);
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.25)`;
    hCtx.fillRect(x, y, 2, 2);
  }

  // Expansion joint grid lines (aligned to 4m bay spacing when tiled!)
  dCtx.strokeStyle = 'rgba(35,38,42,0.55)';
  dCtx.lineWidth = 3;
  hCtx.strokeStyle = 'rgba(30,30,30,0.8)';
  hCtx.lineWidth = 3;
  for (let p = 0; p < size; p += cell) {
    dCtx.beginPath(); dCtx.moveTo(p, 0); dCtx.lineTo(p, size); dCtx.stroke();
    dCtx.beginPath(); dCtx.moveTo(0, p); dCtx.lineTo(size, p); dCtx.stroke();
    hCtx.beginPath(); hCtx.moveTo(p, 0); hCtx.lineTo(p, size); hCtx.stroke();
    hCtx.beginPath(); hCtx.moveTo(0, p); hCtx.lineTo(size, p); hCtx.stroke();
  }

  // Crisp subtle white architectural metric crosshair ticks at intersections
  dCtx.strokeStyle = 'rgba(215,222,232,0.22)';
  dCtx.lineWidth = 2;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      dCtx.beginPath(); dCtx.moveTo(x - 10, y); dCtx.lineTo(x + 10, y); dCtx.stroke();
      dCtx.beginPath(); dCtx.moveTo(x, y - 10); dCtx.lineTo(x, y + 10); dCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(diff);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 6);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const normalMap = heightCanvasToNormalTexture(hCan, 1.8, 6);
  return { map, normalMap };
}

/**
 * Generates shared base PBR textures & material factories.
 * Individual building components clone lightweight PBR materials or swap color/emissive
 * cleanly for stress heatmap & damage cracking feedback.
 */
export function createMaterialLibrary() {
  const concreteTex = createConcreteTextures();
  const steelTex = createSteelTextures();
  const woodTex = createWoodTextures();

  const makeBase = (matId, extra = {}) => {
    switch (matId) {
      case 'concrete':
        return new THREE.MeshStandardMaterial({
          map: concreteTex.map,
          normalMap: concreteTex.normalMap,
          normalScale: new THREE.Vector2(0.85, 0.85),
          roughnessMap: concreteTex.roughnessMap,
          roughness: 0.88,
          metalness: 0.04,
          color: new THREE.Color(0xe6e2da),
          ...extra,
        });
      case 'steel':
        return new THREE.MeshStandardMaterial({
          map: steelTex.map,
          normalMap: steelTex.normalMap,
          normalScale: new THREE.Vector2(0.55, 0.55),
          roughnessMap: steelTex.roughnessMap,
          roughness: 0.36,
          metalness: 0.82,
          color: new THREE.Color(0x9fb2c4),
          ...extra,
        });
      case 'wood':
        return new THREE.MeshStandardMaterial({
          map: woodTex.map,
          normalMap: woodTex.normalMap,
          normalScale: new THREE.Vector2(0.65, 0.65),
          roughnessMap: woodTex.roughnessMap,
          roughness: 0.72,
          metalness: 0.04,
          color: new THREE.Color(0xe8c49a),
          ...extra,
        });
      case 'glass':
        return new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(0x88cde0),
          roughness: 0.08,
          metalness: 0.12,
          reflectivity: 0.95,
          transparent: true,
          opacity: 0.44,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          side: THREE.DoubleSide,
          depthWrite: false,
          ...extra,
        });
      case 'mullion':
        return new THREE.MeshStandardMaterial({
          color: new THREE.Color(0x283038),
          roughness: 0.34,
          metalness: 0.84,
          ...extra,
        });
      case 'hvac':
        return new THREE.MeshStandardMaterial({
          map: steelTex.map,
          roughness: 0.52,
          metalness: 0.45,
          color: new THREE.Color(0xc8d0d6),
          ...extra,
        });
      case 'wrecking':
        return new THREE.MeshStandardMaterial({
          map: steelTex.map,
          normalMap: steelTex.normalMap,
          roughness: 0.42,
          metalness: 0.88,
          color: new THREE.Color(0x3a3f46),
          ...extra,
        });
      case 'rebar':
        return new THREE.MeshStandardMaterial({
          color: new THREE.Color(0x5c4338),
          roughness: 0.65,
          metalness: 0.75,
          ...extra,
        });
      default:
        return new THREE.MeshStandardMaterial({ color: 0xcccccc, ...extra });
    }
  };

  return {
    textures: { concrete: concreteTex, steel: steelTex, wood: woodTex },
    shared: {
      concrete: makeBase('concrete'),
      steel: makeBase('steel'),
      wood: makeBase('wood'),
      glass: makeBase('glass'),
      mullion: makeBase('mullion'),
      hvac: makeBase('hvac'),
      wrecking: makeBase('wrecking'),
      rebar: makeBase('rebar'),
      // Debris shared materials (zero per-shard material allocation!)
      debrisConcrete: makeBase('concrete', { color: new THREE.Color(0xd1cbc1) }),
      debrisSteel: makeBase('steel', { color: new THREE.Color(0x7c8e9e) }),
      debrisWood: makeBase('wood', { color: new THREE.Color(0xdca974) }),
      debrisGlass: new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xbceeff),
        roughness: 0.06,
        metalness: 0.15,
        transparent: true,
        opacity: 0.62,
        clearcoat: 1.0,
        side: THREE.DoubleSide,
      }),
    },
    createComponentMaterial(matId) {
      return makeBase(matId);
    },
  };
}
