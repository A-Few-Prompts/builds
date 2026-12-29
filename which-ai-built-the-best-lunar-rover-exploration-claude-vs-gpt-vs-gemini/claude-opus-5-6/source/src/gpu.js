import * as T from 'three';
// Full-screen passes, used for baking maps at load time and for post-processing.
const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const geo = new T.BufferGeometry();
geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
export const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
export class Pass {
  constructor(fs, uniforms = {}, opts = {}) {
    this.mat = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'precision highp float; precision highp int; varying vec2 vUv;\n' + fs, uniforms, depthTest: false, depthWrite: false, blending: T.NoBlending, toneMapped: false, ...opts });
    this.u = this.mat.uniforms;
    this.mesh = new T.Mesh(geo, this.mat); this.mesh.frustumCulled = false;
    this.scene = new T.Scene(); this.scene.matrixWorldAutoUpdate = false; this.scene.add(this.mesh);
  }
  render(r, target) { const p = r.getRenderTarget(); r.setRenderTarget(target); r.render(this.scene, cam); r.setRenderTarget(p); }
}
export function target(w, h, o = {}) {
  const t = new T.WebGLRenderTarget(w, h, { type: o.type ?? T.HalfFloatType, format: o.format ?? T.RGBAFormat, minFilter: o.min ?? (o.mips ? T.LinearMipmapLinearFilter : T.LinearFilter), magFilter: o.mag ?? T.LinearFilter,
    wrapS: o.wrap ?? T.ClampToEdgeWrapping, wrapT: o.wrap ?? T.ClampToEdgeWrapping, generateMipmaps: !!o.mips, depthBuffer: !!o.depth, samples: o.samples ?? 0, colorSpace: T.NoColorSpace });
  if (o.aniso) t.texture.anisotropy = o.aniso;
  return t;
}
export function bake(r, fs, uniforms, w, h, o) { const t = target(w, h, o), p = new Pass(fs, uniforms); p.render(r, t); p.mat.dispose(); return t; }
