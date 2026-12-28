// Stabilised cascaded shadow maps rendered from twin depth meshes.
import * as THREE from 'three';
import { gpu } from './gpu.js';
import { U, NOISE, FIELDS } from './common.js';

export class Shadows {
  constructor() {
    this.scenes = [0, 1, 2].map(() => { const s = new THREE.Scene(); s.matrixWorldAutoUpdate = false; return s; }); this.R = [9, 46, 260]; this.size = 2048; this.t = 0;
    this.make(2048); this.cams = this.R.map(() => new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)); this.bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); this.force = 3;
  }
  make(size) { this.maps?.forEach(m => { m.depthTexture.dispose(); m.dispose(); }); this.size = size; this.maps = [0, 1, 2].map(i => { const d = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; const t = new THREE.WebGLRenderTarget(size, size, { depthTexture: d, type: THREE.UnsignedByteType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); U['tSh' + i].value = d; return t; }); this.force = 3; }
  /** Twin shares geometry and the live world matrix of its source. */
  add(src, mat, cascades = [0, 1, 2]) {
    const tw = [];
    for (const c of cascades) { let m; if (src.isSkinnedMesh) { m = new THREE.SkinnedMesh(src.geometry, mat); m.bindMode = src.bindMode; m.skeleton = src.skeleton; m.bindMatrix = src.bindMatrix; m.bindMatrixInverse = src.bindMatrixInverse; } else m = new THREE.Mesh(src.geometry, mat); m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.matrixWorld = src.matrixWorld; m.frustumCulled = false; m.userData.src = src; this.scenes[c].add(m); tw.push(m); }
    return tw;
  }
  render(focus, frame) {
    const L = U.uKeyDir.value, up = Math.abs(L.y) > .98 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), T = U.uShT.value;
    for (let i = 0; i < 3; i++) {
      if (i === 2 && this.force <= 0 && frame % 4 !== 0) continue; if (i === 1 && this.force <= 0 && frame % 2 !== 0) continue;
      const R = this.R[i], c = this.cams[i], D = i === 2 ? 700 : 160, px = 2 * R / this.size; T.setComponent(i, px);
      c.position.set(0, 0, 0); c.up.copy(up); c.lookAt(-L.x, -L.y, -L.z); c.updateMatrixWorld(); const inv = c.matrixWorld.clone().invert(), f = focus.clone().applyMatrix4(inv); f.x = Math.round(f.x / px) * px; f.y = Math.round(f.y / px) * px; f.applyMatrix4(c.matrixWorld);
      c.position.copy(f).addScaledVector(L, D); c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = D * 2; c.updateProjectionMatrix(); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
      U.uShM.value[i].copy(this.bias).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
      const s = this.scenes[i]; for (const m of s.children) m.visible = m.userData.src.userData.shadowVisible ?? m.userData.src.visible;
      gpu.r.setRenderTarget(this.maps[i]); gpu.r.clear(true, true, false); gpu.r.render(s, c);
    }
    this.force--;
  }
}
export function depthMaterial({ vert, frag = '', uniforms = {}, ...rest }) {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: NOISE + FIELDS + vert, fragmentShader: NOISE + `layout(location=0) out highp vec4 oCol; ${frag || 'void main(){ oCol=vec4(1.); }'}`, side: THREE.DoubleSide, colorWrite: true, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2, ...rest });
  m.uniforms = { ...U, ...uniforms }; return m;
}
