// Procedural High-Resolution PBR Texture & Animated Canvas Material Generator
// 100% original procedural textures with albedo, roughness, and bump maps.

import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Seeded deterministic PRNG for consistent architectural textures
function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function configureTex(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createMaterialLibrary() {
  const rand = mulberry32(4207);

  // 1. European Warm Oak Hardwood Planks (Albedo + Bump)
  const oakAlbedo = makeCanvas(512, 512);
  const oakBump = makeCanvas(512, 512);
  {
    const ctx = oakAlbedo.getContext('2d');
    const bctx = oakBump.getContext('2d');
    const planks = 8;
    const ph = 512 / planks;
    for (let i = 0; i < planks; i++) {
      const y = i * ph;
      const tone = 165 + Math.floor(rand() * 28);
      const r = tone;
      const g = Math.floor(tone * 0.75);
      const b = Math.floor(tone * 0.52);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(0, y, 512, ph);
      bctx.fillStyle = '#a8a8a8';
      bctx.fillRect(0, y, 512, ph);

      // Wood grain streaks
      for (let s = 0; s < 42; s++) {
        const sy = y + rand() * ph;
        const alpha = 0.05 + rand() * 0.11;
        ctx.strokeStyle = rand() > 0.4 ? `rgba(72,42,20,${alpha})` : `rgba(235,205,165,${alpha * 0.8})`;
        ctx.lineWidth = 0.8 + rand() * 1.8;
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.bezierCurveTo(170, sy + (rand() - 0.5) * 6, 340, sy + (rand() - 0.5) * 6, 512, sy);
        ctx.stroke();

        bctx.strokeStyle = `rgba(120,120,120,${alpha * 1.2})`;
        bctx.beginPath();
        bctx.moveTo(0, sy);
        bctx.lineTo(512, sy);
        bctx.stroke();
      }

      // Plank seams (horizontal + staggered vertical joint)
      ctx.fillStyle = 'rgba(42,26,14,0.65)';
      ctx.fillRect(0, y, 512, 1.5);
      bctx.fillStyle = '#303030';
      bctx.fillRect(0, y, 512, 2);

      const jointX = Math.floor(((i * 197 + 90) % 440) + 36);
      ctx.fillRect(jointX, y, 1.5, ph);
      bctx.fillRect(jointX, y, 2, ph);
    }
  }
  const oakMap = configureTex(oakAlbedo, 3.2, 3.2, true);
  const oakBumpMap = configureTex(oakBump, 3.2, 3.2, false);

  // 2. Honed Travertine Limestone Cladding (Exterior & Hearth)
  const travAlbedo = makeCanvas(512, 512);
  const travBump = makeCanvas(512, 512);
  {
    const ctx = travAlbedo.getContext('2d');
    const bctx = travBump.getContext('2d');
    ctx.fillStyle = '#ddd4c4';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#b4b4b4';
    bctx.fillRect(0, 0, 512, 512);

    // Subtle sedimentary bands
    for (let i = 0; i < 240; i++) {
      const y = rand() * 512;
      const h = 1 + rand() * 5;
      const shade = rand() > 0.5 ? 'rgba(176,162,140,0.16)' : 'rgba(248,243,234,0.22)';
      ctx.fillStyle = shade;
      ctx.fillRect(0, y, 512, h);
      bctx.fillStyle = rand() > 0.5 ? 'rgba(95,95,95,0.18)' : 'rgba(205,205,205,0.16)';
      bctx.fillRect(0, y, 512, h);
    }
    // Large architectural ashlar stone block joints
    const rows = 4;
    const rh = 512 / rows;
    ctx.fillStyle = 'rgba(105,96,82,0.42)';
    bctx.fillStyle = '#404040';
    for (let r = 0; r < rows; r++) {
      ctx.fillRect(0, r * rh, 512, 2);
      bctx.fillRect(0, r * rh, 512, 3);
      const offset = (r % 2) * 128;
      ctx.fillRect(offset, r * rh, 2, rh);
      ctx.fillRect(offset + 256, r * rh, 2, rh);
      bctx.fillRect(offset, r * rh, 3, rh);
      bctx.fillRect(offset + 256, r * rh, 3, rh);
    }
  }
  const travMap = configureTex(travAlbedo, 2.5, 1.5, true);
  const travBumpMap = configureTex(travBump, 2.5, 1.5, false);

  // 3. Vertical Ribbed Cedar Cladding (Modern Wood Slats)
  const cedarAlbedo = makeCanvas(512, 512);
  const cedarBump = makeCanvas(512, 512);
  {
    const ctx = cedarAlbedo.getContext('2d');
    const bctx = cedarBump.getContext('2d');
    const slats = 16;
    const sw = 512 / slats;
    for (let i = 0; i < slats; i++) {
      const x = i * sw;
      const base = 128 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${base + 24},${Math.floor(base * 0.72)},${Math.floor(base * 0.44)})`;
      ctx.fillRect(x + 3, 0, sw - 6, 512);
      ctx.fillStyle = '#241811';
      ctx.fillRect(x, 0, 3.5, 512);
      ctx.fillRect(x + sw - 3, 0, 3, 512);

      // Subtle vertical wood grain
      for (let g = 0; g < 10; g++) {
        ctx.fillStyle = `rgba(60,32,14,${0.06 + rand() * 0.08})`;
        ctx.fillRect(x + 4 + rand() * (sw - 8), 0, 1.4, 512);
      }

      bctx.fillStyle = '#181818';
      bctx.fillRect(x, 0, 4, 512);
      bctx.fillStyle = '#e8e8e8';
      bctx.fillRect(x + 4, 0, sw - 7, 512);
    }
  }
  const cedarMap = configureTex(cedarAlbedo, 2.2, 1.0, true);
  const cedarBumpMap = configureTex(cedarBump, 2.2, 1.0, false);

  // 4. Calacatta Carrara Marble (Kitchen Island & Spa Bathroom)
  const marbleAlbedo = makeCanvas(512, 512);
  {
    const ctx = marbleAlbedo.getContext('2d');
    ctx.fillStyle = '#f2f0ec';
    ctx.fillRect(0, 0, 512, 512);
    // Soft mineral clouds
    for (let i = 0; i < 45; i++) {
      const grad = ctx.createRadialGradient(rand() * 512, rand() * 512, 6, rand() * 512, rand() * 512, 70 + rand() * 90);
      grad.addColorStop(0, 'rgba(182,178,170,0.14)');
      grad.addColorStop(1, 'rgba(242,240,236,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
    }
    // Organic marble veins
    for (let v = 0; v < 18; v++) {
      let x = rand() * 512;
      let y = 0;
      ctx.strokeStyle = v % 3 === 0 ? 'rgba(135,126,112,0.38)' : 'rgba(165,162,158,0.28)';
      ctx.lineWidth = 0.7 + rand() * 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      while (y < 512) {
        x += (rand() - 0.42) * 34;
        y += 18 + rand() * 24;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  const marbleMap = configureTex(marbleAlbedo, 1.5, 1.5, true);

  // 5. Architectural Stone Patio Pavers
  const paverAlbedo = makeCanvas(512, 512);
  const paverBump = makeCanvas(512, 512);
  {
    const ctx = paverAlbedo.getContext('2d');
    const bctx = paverBump.getContext('2d');
    ctx.fillStyle = '#c8c0b2';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#c4c4c4';
    bctx.fillRect(0, 0, 512, 512);
    const grid = 4;
    const cell = 512 / grid;
    for (let gy = 0; gy < grid; gy++) {
      for (let gx = 0; gx < grid; gx++) {
        const d = Math.floor((rand() - 0.5) * 18);
        ctx.fillStyle = `rgb(${202 + d},${194 + d},${181 + d})`;
        ctx.fillRect(gx * cell + 3, gy * cell + 3, cell - 6, cell - 6);
        for (let n = 0; n < 30; n++) {
          ctx.fillStyle = `rgba(95,88,78,${0.05 + rand() * 0.06})`;
          ctx.fillRect(gx * cell + 4 + rand() * (cell - 8), gy * cell + 4 + rand() * (cell - 8), 3, 2);
        }
        bctx.fillStyle = '#383838';
        bctx.fillRect(gx * cell, gy * cell, cell, 3);
        bctx.fillRect(gx * cell, gy * cell, 3, cell);
      }
    }
  }
  const paverMap = configureTex(paverAlbedo, 4.5, 3.2, true);
  const paverBumpMap = configureTex(paverBump, 4.5, 3.2, false);

  // 6. Manicured Lawn Grass
  const grassAlbedo = makeCanvas(512, 512);
  {
    const ctx = grassAlbedo.getContext('2d');
    ctx.fillStyle = '#3c5a37';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6500; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const g = 78 + Math.floor(rand() * 44);
      ctx.fillStyle = `rgba(${Math.floor(g * 0.62)},${g},${Math.floor(g * 0.52)},0.45)`;
      ctx.fillRect(x, y, 2, 4 + rand() * 4);
    }
  }
  const grassMap = configureTex(grassAlbedo, 10, 10, true);

  // 7. Rooftop Solar Panel Silicon Grid
  const solarAlbedo = makeCanvas(512, 512);
  {
    const ctx = solarAlbedo.getContext('2d');
    ctx.fillStyle = '#0d1b2f';
    ctx.fillRect(0, 0, 512, 512);
    const cols = 6;
    const rows = 10;
    const cw = 512 / cols;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const g = ctx.createLinearGradient(c * cw, r * rh, (c + 1) * cw, (r + 1) * rh);
        g.addColorStop(0, '#102544');
        g.addColorStop(1, '#183761');
        ctx.fillStyle = g;
        ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
        // Fine silver busbars
        ctx.fillStyle = 'rgba(180,205,235,0.28)';
        ctx.fillRect(c * cw + cw * 0.33, r * rh + 2, 1, rh - 4);
        ctx.fillRect(c * cw + cw * 0.66, r * rh + 2, 1, rh - 4);
      }
    }
    ctx.strokeStyle = '#9aa7b8';
    ctx.lineWidth = 5;
    ctx.strokeRect(2, 2, 508, 508);
  }
  const solarMap = configureTex(solarAlbedo, 1, 1, true);

  // 8. Woven Boucle Rug Texture
  const rugAlbedo = makeCanvas(256, 256);
  {
    const ctx = rugAlbedo.getContext('2d');
    ctx.fillStyle = '#d6cfc4';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      for (let x = 0; x < 256; x += 4) {
        const v = 195 + Math.floor((rand() - 0.5) * 30);
        ctx.fillStyle = `rgb(${v},${v - 5},${v - 14})`;
        ctx.fillRect(x, y, 3, 3);
      }
    }
    ctx.strokeStyle = 'rgba(95,84,70,0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 16, 224, 224);
  }
  const rugMap = configureTex(rugAlbedo, 1, 1, true);

  // 9. Procedural Modern Framed Artworks (3 unique minimalist canvases)
  function makeArtCanvas(seed, palette) {
    const c = makeCanvas(256, 320);
    const ctx = c.getContext('2d');
    const r = mulberry32(seed);
    ctx.fillStyle = palette[0];
    ctx.fillRect(0, 0, 256, 320);
    // Warm architectural composition
    ctx.fillStyle = palette[1];
    ctx.beginPath();
    ctx.arc(128 + (r() - 0.5) * 60, 145 + (r() - 0.5) * 50, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette[2];
    ctx.fillRect(28, 195, 200, 88);
    ctx.strokeStyle = palette[3];
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(42, 64);
    ctx.quadraticCurveTo(148, 148, 210, 260);
    ctx.stroke();
    return configureTex(c, 1, 1, true);
  }
  const art1Map = makeArtCanvas(101, ['#ece6dc', '#c68352', '#263440', '#181818']);
  const art2Map = makeArtCanvas(202, ['#e9e5df', '#587872', '#c8a675', '#21262c']);
  const art3Map = makeArtCanvas(303, ['#20262e', '#d6a96c', '#3c4c5c', '#f0e9df']);

  // 10. Dynamic Animated OLED TV Canvas (Living + Master)
  const tvCanvas = makeCanvas(512, 288);
  const tvTex = new THREE.CanvasTexture(tvCanvas);
  tvTex.colorSpace = THREE.SRGBColorSpace;

  // 11. Dynamic Animated Office Monitor Canvas
  const monCanvas = makeCanvas(512, 256);
  const monTex = new THREE.CanvasTexture(monCanvas);
  monTex.colorSpace = THREE.SRGBColorSpace;

  // 12. Pool Tile Floor
  const poolTile = makeCanvas(256, 256);
  {
    const ctx = poolTile.getContext('2d');
    ctx.fillStyle = '#0e4c64';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) {
      for (let x = 0; x < 256; x += 16) {
        const d = Math.floor((rand() - 0.5) * 18);
        ctx.fillStyle = `rgb(${16 + d},${86 + d},${112 + d})`;
        ctx.fillRect(x + 1, y + 1, 14, 14);
      }
    }
  }
  const poolTileMap = configureTex(poolTile, 5, 3, true);

  // Reusable PBR Materials
  const materials = {
    oakFloor: new THREE.MeshStandardMaterial({ map: oakMap, bumpMap: oakBumpMap, bumpScale: 0.012, roughness: 0.48, metalness: 0.04 }),
    marbleFloor: new THREE.MeshStandardMaterial({ map: marbleMap, roughness: 0.2, metalness: 0.06 }),
    marbleCounter: new THREE.MeshStandardMaterial({ map: marbleMap, roughness: 0.14, metalness: 0.08 }),
    garageFloor: new THREE.MeshStandardMaterial({ color: 0x4b4f56, roughness: 0.62, metalness: 0.12 }),
    travertine: new THREE.MeshStandardMaterial({ map: travMap, bumpMap: travBumpMap, bumpScale: 0.02, roughness: 0.72, metalness: 0.02 }),
    cedarSlat: new THREE.MeshStandardMaterial({ map: cedarMap, bumpMap: cedarBumpMap, bumpScale: 0.04, roughness: 0.66, metalness: 0.03 }),
    stuccoWhite: new THREE.MeshStandardMaterial({ color: 0xeee9e0, roughness: 0.82, metalness: 0.02 }),
    interiorWall: new THREE.MeshStandardMaterial({ color: 0xf0ece4, roughness: 0.86, metalness: 0.01 }),
    accentCharcoal: new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.62, metalness: 0.18 }),
    darkBronze: new THREE.MeshStandardMaterial({ color: 0x22201e, roughness: 0.34, metalness: 0.78 }),
    brushedBrass: new THREE.MeshStandardMaterial({ color: 0xc9a36a, roughness: 0.28, metalness: 0.85 }),
    brushedSteel: new THREE.MeshStandardMaterial({ color: 0xbec5cc, roughness: 0.24, metalness: 0.88 }),
    walnutWood: new THREE.MeshStandardMaterial({ color: 0x5c3e2b, roughness: 0.52, metalness: 0.05 }),
    warmOakWood: new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.5, metalness: 0.04 }),
    boucleCream: new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.92, metalness: 0.0 }),
    linenSage: new THREE.MeshStandardMaterial({ color: 0x8a9a8b, roughness: 0.9, metalness: 0.0 }),
    linenSlate: new THREE.MeshStandardMaterial({ color: 0x4a5562, roughness: 0.88, metalness: 0.0 }),
    cognacLeather: new THREE.MeshStandardMaterial({ color: 0x8f5230, roughness: 0.46, metalness: 0.08 }),
    blackLeather: new THREE.MeshStandardMaterial({ color: 0x232529, roughness: 0.42, metalness: 0.1 }),
    ceramicWhite: new THREE.MeshStandardMaterial({ color: 0xf7f6f2, roughness: 0.16, metalness: 0.04 }),
    rug: new THREE.MeshStandardMaterial({ map: rugMap, roughness: 0.95, metalness: 0.0 }),
    paver: new THREE.MeshStandardMaterial({ map: paverMap, bumpMap: paverBumpMap, bumpScale: 0.025, roughness: 0.78, metalness: 0.03 }),
    driveway: new THREE.MeshStandardMaterial({ color: 0x353940, roughness: 0.84, metalness: 0.06 }),
    grass: new THREE.MeshStandardMaterial({ map: grassMap, roughness: 0.96, metalness: 0.0 }),
    roofGravel: new THREE.MeshStandardMaterial({ color: 0x3f434a, roughness: 0.88, metalness: 0.06 }),
    solarPanel: new THREE.MeshStandardMaterial({ map: solarMap, roughness: 0.18, metalness: 0.65 }),
    poolTile: new THREE.MeshStandardMaterial({ map: poolTileMap, roughness: 0.25, metalness: 0.08 }),
    foliageDeep: new THREE.MeshStandardMaterial({ color: 0x2c4b31, roughness: 0.85, metalness: 0.0 }),
    foliageOlive: new THREE.MeshStandardMaterial({ color: 0x4d6b47, roughness: 0.86, metalness: 0.0 }),
    bark: new THREE.MeshStandardMaterial({ color: 0x4e3c2d, roughness: 0.92, metalness: 0.0 }),
    evPaint: new THREE.MeshStandardMaterial({ color: 0xd9dee5, roughness: 0.16, metalness: 0.82 }),
    evGlass: new THREE.MeshPhysicalMaterial({ color: 0x111722, roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.88 }),
    architecturalGlass: new THREE.MeshPhysicalMaterial({
      color: 0xd8ecf4,
      roughness: 0.06,
      metalness: 0.08,
      transmission: 0.0,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    railingGlass: new THREE.MeshPhysicalMaterial({
      color: 0xcbe4ef,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    blindMaterial: new THREE.MeshStandardMaterial({ color: 0xd8d1c5, roughness: 0.78, metalness: 0.05, side: THREE.DoubleSide }),
    art1: new THREE.MeshStandardMaterial({ map: art1Map, roughness: 0.6 }),
    art2: new THREE.MeshStandardMaterial({ map: art2Map, roughness: 0.6 }),
    art3: new THREE.MeshStandardMaterial({ map: art3Map, roughness: 0.6 }),
    tvScreenOn: new THREE.MeshBasicMaterial({ map: tvTex }),
    tvScreenOff: new THREE.MeshStandardMaterial({ color: 0x0b0d11, roughness: 0.12, metalness: 0.45 }),
    monScreenOn: new THREE.MeshBasicMaterial({ map: monTex }),
    monScreenOff: new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.15, metalness: 0.4 }),
  };

  function updateDynamicScreens(elapsed, state) {
    // 1. Living OLED TV — cinematic ambient wave / architecture landscape
    if (state.appliances.livingTv.on || state.appliances.masterTv.on) {
      const ctx = tvCanvas.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 512, 288);
      const shift = Math.sin(elapsed * 0.35) * 0.5 + 0.5;
      g.addColorStop(0, '#091526');
      g.addColorStop(0.55, `rgb(${Math.round(28 + shift * 45)}, ${Math.round(52 + shift * 30)}, ${Math.round(84 + shift * 25)})`);
      g.addColorStop(1, '#c9884f');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 288);

      // Stylized mountain & sun horizon animation
      ctx.fillStyle = 'rgba(255, 214, 152, 0.85)';
      ctx.beginPath();
      ctx.arc(256 + Math.sin(elapsed * 0.25) * 40, 145, 36, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0d1b2a';
      ctx.beginPath();
      ctx.moveTo(0, 288);
      ctx.lineTo(0, 200);
      ctx.lineTo(130, 145);
      ctx.lineTo(240, 198);
      ctx.lineTo(365, 130);
      ctx.lineTo(512, 195);
      ctx.lineTo(512, 288);
      ctx.closePath();
      ctx.fill();

      // Subtle Cinema HUD bar
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      ctx.fillRect(20, 240, 472, 28);
      ctx.fillStyle = '#e8c48d';
      ctx.fillRect(28, 252, 160 + ((elapsed * 14) % 260), 4);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '600 11px sans-serif';
      ctx.fillText('AURA CINEMA · 4K DOLBY VISION', 28, 249);
      tvTex.needsUpdate = true;
    }

    // 2. Executive Study Dual Workstation Monitor
    if (state.appliances.workstation.on) {
      const ctx = monCanvas.getContext('2d');
      ctx.fillStyle = '#0c1118';
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = '#151d28';
      ctx.fillRect(14, 14, 232, 228);
      ctx.fillRect(260, 14, 238, 108);
      ctx.fillRect(260, 134, 238, 108);
      // Code/telemetry bars
      for (let i = 0; i < 11; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#5ec2d6' : i % 3 === 1 ? '#d6a96c' : '#58697e';
        const w = 40 + ((i * 47 + Math.floor(elapsed * 8)) % 150);
        ctx.fillRect(26, 28 + i * 18, w, 6);
      }
      // Animated sine chart
      ctx.strokeStyle = '#5ec2d6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x < 210; x += 6) {
        const y = 70 + Math.sin(x * 0.05 + elapsed * 2.0) * 24;
        if (x === 0) ctx.moveTo(274 + x, y);
        else ctx.lineTo(274 + x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = '#d6a96c';
      ctx.beginPath();
      for (let x = 0; x < 210; x += 6) {
        const y = 188 + Math.cos(x * 0.045 - elapsed * 1.4) * 22;
        if (x === 0) ctx.moveTo(274 + x, y);
        else ctx.lineTo(274 + x, y);
      }
      ctx.stroke();
      monTex.needsUpdate = true;
    }
  }

  return { materials, updateDynamicScreens };
}
