import * as THREE from 'three';
import { rng } from '../util.js';
import { genSurface, recipes } from './texgen.js';
export { fbm } from './texgen.js';
const wrap = ({ size, col, nor, rgh }) => { const mk = (data, srgb) => { const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }; return { map: mk(col, true), normalMap: mk(nor), roughnessMap: mk(rgh) }; };
/* Generate surfaces across a few workers; fall back to the main thread if workers are blocked */
export async function buildSurfaces(names, tick) {
  const out = {}, todo = names.slice().sort((a, b) => recipes[b][0] - recipes[a][0]); let done = 0; const fin = (n, d) => { out[n] = wrap(d); tick?.(++done / names.length); };
  const src = typeof __TEXWORKER__ === 'string' ? __TEXWORKER__ : ''; const local = async () => { while (todo.length) { const n = todo.shift(); fin(n, genSurface(n)); await new Promise(r => setTimeout(r)); } };
  if (!src || typeof Worker === 'undefined') { await local(); return out; }
  try { const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), k = Math.max(2, Math.min(6, (navigator.hardwareConcurrency || 4) - 1)); await Promise.all(Array.from({ length: k }, () => new Promise((res, rej) => { const w = new Worker(url); let cur = null; const next = () => { cur = todo.shift(); if (!cur) { w.terminate(); res(); } else w.postMessage(cur); }; w.onmessage = (e) => { fin(cur, e.data); next(); }; w.onerror = (e) => { if (cur) todo.push(cur); w.terminate(); rej(e); }; next(); }))); URL.revokeObjectURL(url); } catch { } await local(); return out;
}
export function leafTexture(kind = 0) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = rng(9 + kind);
  if (kind === 1) { /* needles */
    x.lineCap = 'round'; for (let i = 0; i < 12; i++) { const y = 14 + i * 19, w = 116 - i * 2; for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 26; j++) { const px = 128 + k * (j / 26) * w, py = y + (j / 26) * 34 + (r() - .5) * 8; const l = 62 + r() * 90; x.strokeStyle = `rgb(${l * .72},${l},${l * .62})`; x.lineWidth = 2.6; x.beginPath(); x.moveTo(px, py - 5); x.lineTo(px + k * 9, py + 13); x.stroke(); } }
  } else for (let i = 0; i < 330; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 114, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d, s = 5.5 + r() * 5.5, l = 120 + r() * 120; x.save(); x.translate(px, py); x.rotate(r() * 6.28); x.fillStyle = `rgb(${l * .86},${l},${l * .6})`;
    x.beginPath(); x.moveTo(0, -s * 1.5); x.bezierCurveTo(s, -s * .6, s * .8, s * .8, 0, s * 1.3); x.bezierCurveTo(-s * .8, s * .8, -s, -s * .6, 0, -s * 1.5); x.fill(); x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/* Original abstract artworks for the walls */
export function artTexture(k) {
  const W = 512, H = k === 1 ? 384 : 640, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(40 + k * 7);
  const pal = [['#e7dfcf', '#c4573a', '#26403f', '#d9a441', '#8fa79a'], ['#dfe3de', '#31556b', '#a9bcc0', '#e4b363', '#20302f'], ['#ece6da', '#495e3f', '#b7a27c', '#a4492f', '#1f2826'], ['#25332f', '#d8cdb4', '#c98a4b', '#6f8f86', '#e9e3d3']][k % 4];
  x.fillStyle = pal[0]; x.fillRect(0, 0, W, H);
  if (k % 4 === 0) { [[256, 230, 150, 1], [180, 400, 120, 2], [350, 430, 100, 3]].forEach(([a, b, s, i]) => { x.fillStyle = pal[i]; x.beginPath(); x.ellipse(a, b, s, s * 1.15, .3 * i, 0, 7); x.fill(); }); x.fillStyle = pal[4]; x.fillRect(60, 520, 392, 26); }
  if (k % 4 === 1) for (let i = 0; i < 7; i++) { x.fillStyle = pal[1 + i % 4]; x.globalAlpha = .85; x.beginPath(); const y = 90 + i * 44; x.moveTo(0, y); for (let a = 0; a <= W; a += 16) x.lineTo(a, y + Math.sin(a * .011 + i * 1.4) * 26 + Math.sin(a * .031 + i) * 8); x.lineTo(W, H); x.lineTo(0, H); x.fill(); }
  if (k % 4 === 2) for (let i = 0; i < 26; i++) { x.fillStyle = pal[1 + (r() * 4 | 0)]; x.globalAlpha = .9; const w = 40 + r() * 120, h = 30 + r() * 90; x.fillRect(30 + r() * (W - 60 - w), 40 + r() * (H - 80 - h), w, h); }
  if (k % 4 === 3) { x.lineWidth = 9; for (let i = 0; i < 13; i++) { x.strokeStyle = pal[1 + i % 4]; x.beginPath(); x.arc(256, 420, 36 + i * 25, Math.PI, 0); x.stroke(); } }
  x.globalAlpha = .07; for (let i = 0; i < 5000; i++) { x.fillStyle = r() > .5 ? '#fff' : '#000'; x.fillRect(r() * W, r() * H, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
