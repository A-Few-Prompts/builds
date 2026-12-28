// Small GPGPU helpers shared by every simulation and post pass.
import * as THREE from 'three';

export const gpu = { r: null };
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const triGeo = new THREE.BufferGeometry();
triGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));

export const FS_VERT = `in vec3 position; out vec2 vUv; void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy, 1., 1.); }`;
const HEAD = `precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D; precision highp sampler2DShadow;\n`;

/** Fullscreen shader pass. Uniform objects are kept by reference so passes can share them. */
export class Pass {
  constructor(frag, uniforms = {}, opts = {}) {
    this.mat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: HEAD + FS_VERT,
      fragmentShader: HEAD + (opts.outs ? '' : 'layout(location=0) out vec4 o;\n') + 'in vec2 vUv;\n' + frag,
      depthTest: false, depthWrite: false, blending: THREE.NoBlending, ...opts.mat,
    });
    this.mat.uniforms = uniforms;
    if (opts.defines) this.mat.defines = opts.defines;
    this.u = uniforms;
    this.mesh = new THREE.Mesh(triGeo, this.mat);
    this.mesh.frustumCulled = false;
    this.scene = new THREE.Scene();
    this.scene.matrixWorldAutoUpdate = false;
    this.scene.add(this.mesh);
  }
  render(target = null, layer = 0) {
    gpu.r.setRenderTarget(target, layer);
    gpu.r.render(this.scene, cam);
  }
}

export function rt(w, h, o = {}) {
  const t = new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    depthBuffer: false, generateMipmaps: false, colorSpace: THREE.NoColorSpace, ...o,
  });
  return t;
}
export class PingPong {
  constructor(w, h, o) { this.a = rt(w, h, o); this.b = rt(w, h, o); }
  get read() { return this.a; }
  get write() { return this.b; }
  swap() { const t = this.a; this.a = this.b; this.b = t; }
}
export function clearRT(t, r = 0, g = 0, b = 0, a = 0) {
  const old = new THREE.Color(), oa = gpu.r.getClearAlpha(); gpu.r.getClearColor(old);
  gpu.r.setRenderTarget(t); gpu.r.setClearColor(new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace), a); gpu.r.clear(true, true, false);
  gpu.r.setClearColor(old, oa);
}
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
