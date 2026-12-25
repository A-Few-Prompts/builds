import * as THREE from 'three';

function createCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export interface ProceduralTextureSet {
  teakDeck: THREE.CanvasTexture;
  crateWood: THREE.CanvasTexture;
  barrelStaves: THREE.CanvasTexture;
  lighthouseStripes: THREE.CanvasTexture;
  lifeRing: THREE.CanvasTexture;
}

export function createProceduralTextures(): ProceduralTextureSet {
  const teakDeck = createCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9c6b3e';
    ctx.fillRect(0, 0, w, h);
    const planks = 12;
    const pw = w / planks;
    for (let i = 0; i < planks; i++) {
      const shade = ((i * 37) % 19) - 9;
      ctx.fillStyle = `rgb(${156 + shade}, ${106 + Math.round(shade * 0.7)}, ${62 + Math.round(shade * 0.5)})`;
      ctx.fillRect(i * pw + 1, 0, pw - 2, h);
      // Subtle wood grain streaks
      ctx.fillStyle = 'rgba(72, 42, 18, 0.14)';
      for (let g = 0; g < 6; g++) {
        ctx.fillRect(i * pw + 2 + g * 3, 0, 1, h);
      }
      // Dark caulk line
      ctx.fillStyle = '#2a1c12';
      ctx.fillRect(i * pw, 0, 2, h);
    }
  });
  teakDeck.repeat.set(1.5, 2.5);

  const crateWood = createCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#a67b4d';
    ctx.fillRect(0, 0, w, h);
    const slats = 6;
    const sh = h / slats;
    for (let i = 0; i < slats; i++) {
      const shade = ((i * 29) % 21) - 10;
      ctx.fillStyle = `rgb(${164 + shade}, ${122 + shade}, ${76 + Math.round(shade * 0.7)})`;
      ctx.fillRect(0, i * sh + 2, w, sh - 3);
      ctx.fillStyle = 'rgba(55, 36, 18, 0.45)';
      ctx.fillRect(0, i * sh, w, 2);
    }
    // Outer frame border & diagonal brace
    ctx.strokeStyle = '#6f4c29';
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, w - 22, h - 22);
    ctx.beginPath();
    ctx.moveTo(18, 18);
    ctx.lineTo(w - 18, h - 18);
    ctx.lineWidth = 18;
    ctx.stroke();
    // Stencil mark
    ctx.fillStyle = 'rgba(40, 32, 24, 0.5)';
    ctx.fillRect(w * 0.62, h * 0.18, 42, 14);
  });

  const barrelStaves = createCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7c4f2b';
    ctx.fillRect(0, 0, w, h);
    const staves = 14;
    const sw = w / staves;
    for (let i = 0; i < staves; i++) {
      const shade = ((i * 23) % 17) - 8;
      ctx.fillStyle = `rgb(${124 + shade}, ${78 + shade}, ${44 + Math.round(shade * 0.6)})`;
      ctx.fillRect(i * sw + 1, 0, sw - 2, h);
      ctx.fillStyle = '#3b2413';
      ctx.fillRect(i * sw, 0, 2, h);
    }
    // Dark iron hoops
    ctx.fillStyle = '#2d3238';
    ctx.fillRect(0, h * 0.14, w, 16);
    ctx.fillRect(0, h * 0.78, w, 16);
    ctx.fillStyle = '#535c66';
    ctx.fillRect(0, h * 0.14 + 3, w, 4);
    ctx.fillRect(0, h * 0.78 + 3, w, 4);
  });

  const lighthouseStripes = createCanvasTexture(256, 256, (ctx, w, h) => {
    const bands = 6;
    const bh = h / bands;
    for (let i = 0; i < bands; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#ebe7df' : '#b8322a';
      ctx.fillRect(0, i * bh, w, bh);
    }
    // Subtle weathering noise
    ctx.fillStyle = 'rgba(20, 20, 20, 0.06)';
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 2);
    }
  });

  const lifeRing = createCanvasTexture(256, 64, (ctx, w, h) => {
    ctx.fillStyle = '#eb5826';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f2f5f7';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect((i * w) / 4 + 10, 0, 22, h);
    }
  });

  return { teakDeck, crateWood, barrelStaves, lighthouseStripes, lifeRing };
}
