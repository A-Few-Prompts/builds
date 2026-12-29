import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { lit } from './lighting.js';
import roverB from '../assets/rover.glb'; import outB from '../assets/outpost.glb'; import wreckB from '../assets/wrecks.glb';
import roverA from '../assets/rover_ao.webp'; import outA from '../assets/outpost_ao.webp'; import wreckA from '../assets/wrecks_ao.webp';

// name: colour, metal, rough multiplier, texture set, metres per tile, normal strength
const SPEC = {
  paint_white: [0xd9d6cf, 0, 1, 'panel', 1.5, .8], paint_orange: [0xd8480c, 0, .95, 'panel', 1.1, .4], paint_grey: [0x55585b, 0, 1.05, 'mech', .7, .5],
  metal_dark: [0x2a2b2e, .75, .95, 'mech', .55, .7], metal_bright: [0xc2c3c5, 1, 1, 'brushed', .8, .5], foil_gold: [0xe39a33, 1, 1.05, 'foil', .55, .9], foil_silver: [0xc9cbd0, 1, 1.0, 'foil', .5, .9],
  rubber: [0x141414, 0, 1, 'rubber', .5, 1], mesh_ti: [0x8d8981, 1, 1.3, 'brushed', .4, .4], solar: [0xffffff, .25, .8, 'solar', 1.28, .6], glass: [0x0a0e12, 0, .06, null], visor: [0xd9952c, 1, .11, null],
  suit: [0xd4d1c8, 0, 1, 'fabric', .55, 1], lamp: [0xffffff, 0, .5, null], glow_red: [0x5a0a06, 0, .4, null], glow_amber: [0x6a3604, 0, .4, null], screen: [0x050a0c, 0, .2, null], cover: [0xb9a27a, 0, .95, 'fabric', 1.3, .9],
  membrane: [0xcfccc0, 0, .8, 'fabric', 2.2, .5], plant: [0x2f6a1c, 0, .7, null], interior: [0xb9b8b2, 0, .9, 'panel', 1.4, .35], crystal: [0x9fc4d4, 0, .22, null], ore: [0x3b3734, 0, 1, 'rock', 1.6, 1], concrete: [0x6d6a66, 0, 1, 'mech', 1.7, .5],
  cable: [0x1b1b1c, 0, .8, 'fabric', .3, .5], decal: [0xffffff, 0, .6, null],
};
export class Models {
  constructor(shared, tex) { this.s = shared; this.tex = tex; this.mats = {}; this.all = []; this.planes = {}; }
  mat(name, asset, ao) {
    const key = asset + name; if (this.mats[key]) return this.mats[key]; const [c, metal, rough, set, , ns] = SPEC[name] ?? SPEC.paint_grey, x = this.tex;
    const p = { color: c, metalness: metal, roughness: rough, aoMap: ao, aoMapIntensity: 1 }; if (ao) ao.channel = 1;
    if (set) { p.normalMap = x[set]; p.normalScale = new T.Vector2(ns, ns); p.roughnessMap = x[set + 'R']; }
    if (name === 'solar') p.map = x.solarC;
    if (name === 'lamp') { p.emissive = 0xfff1d8; p.emissiveIntensity = asset === 'rover' ? .2 : 7; } if (name === 'glow_red') { p.emissive = 0xff1a08; p.emissiveIntensity = 3; } if (name === 'glow_amber') { p.emissive = 0xff8a18; p.emissiveIntensity = 3.5; }
    if (name === 'screen') { p.emissive = 0x58c7d8; p.emissiveIntensity = .9; p.emissiveMap = this.screenTex(); }
    const o = { sharp: asset === 'rover', dust: asset === 'rover' ? 1 : asset === 'wrecks' ? 1 : .35 };
    if (['lamp', 'glow_red', 'glow_amber', 'screen', 'crystal', 'plant', 'interior'].includes(name)) o.dust = 0; if (asset === 'wrecks') o.extra = { uDustCoat: { value: .42 } }; else if (asset === 'outpost') o.extra = { uDustCoat: { value: .12 } };
    if (name === 'cover') { p.side = T.DoubleSide; o.sss = new T.Color(.30, .19, .085); o.sssDepth = .10; } if (name === 'suit') { o.sss = new T.Color(.05, .045, .04); o.sssDepth = .08; }
    if (name === 'membrane') { Object.assign(p, { side: T.DoubleSide, transparent: true, opacity: .80, depthWrite: true, emissive: 0xffc27a, emissiveIntensity: .20 }); o.sss = new T.Color(.34, .27, .17); o.sssDepth = .35; }
    if (name === 'plant') { p.side = T.DoubleSide; p.emissive = 0x1f5a10; p.emissiveIntensity = .5; }
    if (name === 'crystal') { o.sss = new T.Color(.12, .16, .18); o.sssDepth = .3; p.envMapIntensity = 1.6; }
    if (name === 'interior') { p.emissive = 0xffe2b8; p.emissiveIntensity = .045; }
    let M = T.MeshStandardMaterial; if (name === 'glass' && asset === 'outpost') { Object.assign(p, { transparent: true, opacity: .34, depthWrite: false }); }
    if (name === 'visor' || name === 'solar') { M = T.MeshPhysicalMaterial; p.clearcoat = .0; }
    if ((name === 'solar' && asset !== 'wrecks') || (name === 'glass' && asset === 'outpost')) { const k = asset === 'rover' ? 'deck' : name === 'solar' ? 'field' : 'window'; o.reflect = this.planes[k] = { tRefl: { value: null }, uRM: { value: new T.Matrix4() }, uReflOn: { value: 0 } }; }
    const m = lit(new M(p), this.s, o); m.name = name; m.userData.set = name; this.mats[key] = m; this.all.push(m); return m;
  }
  screenTex() { if (this.scr) return this.scr; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.globalAlpha = .22; g.strokeRect(8, 8 + i * 40, 240, 34); g.globalAlpha = .9; g.beginPath(); for (let x = 0; x < 150; x += 4) g.lineTo(14 + x, 25 + i * 40 + Math.sin(x * .13 + i * 2) * 8 * Math.sin(x * .03 + i)); g.stroke(); for (let k = 0; k < 4; k++) g.fillRect(178, 14 + i * 40 + k * 6, 20 + ((i * 37 + k * 53) % 44), 2.5); } this.scr = new T.CanvasTexture(c); this.scr.wrapS = this.scr.wrapT = T.RepeatWrapping; this.scr.repeat.set(1, 1); return this.scr; }
  async load(kind) {
    const [bin, aoB] = { rover: [roverB, roverA], outpost: [outB, outA], wrecks: [wreckB, wreckA] }[kind];
    const img = await createImageBitmap(new Blob([aoB], { type: 'image/webp' }), { imageOrientation: 'none' }); const ao = new T.Texture(img); ao.flipY = false; ao.generateMipmaps = true; ao.minFilter = T.LinearMipmapLinearFilter; ao.anisotropy = 4; ao.needsUpdate = true;
    const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); const g = await l.parseAsync(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength), '');
    const nodes = {}; g.scene.traverse(o => { if (o.name) nodes[o.name] = o; if (!o.isMesh) return; const n = o.material.name, sp = SPEC[n], tile = sp?.[4]; let uv = o.geometry.attributes.uv; if (uv) { const f = new T.Float32BufferAttribute(new Float32Array(uv.count * 2), 2); for (let i = 0; i < uv.count; i++) f.setXY(i, uv.getX(i), uv.getY(i)); o.geometry.setAttribute('uv', f); uv = f; } if (tile && uv) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile); if (uv && n === 'screen') for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.9, uv.getY(i) * 1.9);
      o.material = this.mat(n, kind, ao); if (!(n === 'glass' && kind === 'outpost')) o.layers.enable(1); o.frustumCulled = true; });
    g.scene.updateMatrixWorld(true); return { scene: g.scene, nodes };
  }
}
