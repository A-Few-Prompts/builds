import * as THREE from 'three';
import { clamp, lerp, damp, smooth, rng } from './mathx.js';
export { clamp, lerp, damp, smooth, rng };
/* Black-body approximation (Tanner Helland's curve fit), returned as sRGB 0..1 */
export function kelvin(k) {
  const t = k / 100; let r, g, b;
  if (t <= 66) { r = 255; g = 99.47 * Math.log(t) - 161.12; b = t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04; }
  else { r = 329.7 * Math.pow(t - 60, -0.1332); g = 288.12 * Math.pow(t - 60, -0.0755); b = 255; }
  return [r, g, b].map(v => clamp(v / 255));
}
/* Eyes adapt to warm light, so lamps are rendered a little less saturated than the raw curve */
/* Lamp colors as an eye adapted to about 3900 K sees them, so both ends of the range read clearly. */
const ADAPT = kelvin(3900).map((v) => v ** 0.58);
export function lampRGB(k) { const c = kelvin(k).map((v, i) => lerp(v, 1, 0.24) / ADAPT[i]), m = Math.max(...c); return c.map((v) => v / m); }
export function lampLinear(k, out = new THREE.Color()) { const c = lampRGB(k); return out.setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace); }
/* Interface swatches need more saturation than the light itself, most of all on the light panels. */
export function lampCSS(k) { const e = document.documentElement.dataset.theme === 'light' ? 2.3 : 1.35; return `rgb(${lampRGB(k).map(v => Math.round((v ** e) * 255)).join(' ')})`; }
export const nextFrame = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
export const fmtTime = (m) => { m = ((Math.floor(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
