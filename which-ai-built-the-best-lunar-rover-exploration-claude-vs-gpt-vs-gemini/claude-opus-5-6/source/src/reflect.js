import * as T from 'three';
import { target } from './gpu.js';
// True planar mirrors for the photovoltaic deck, the solar field and the observation windows.
export class Mirrors {
  constructor(r, scale) { this.used = new Set(); this.none = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.none.needsUpdate = true; this.r = r; this.scale = scale; this.cam = new T.PerspectiveCamera(); this.t = [0, 1].map(() => target(4, 4, { depth: true, mips: true })); this.bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); }
  resize(w, h) { this.t.forEach((t, i) => t.setSize(Math.max(4, w * this.scale * (i ? .8 : 1) | 0), Math.max(4, h * this.scale * (i ? .8 : 1) | 0))); }
  render(i, plane, point, normal, scene, cam, hide, before) {
    const view = V.copy(point).sub(E.setFromMatrixPosition(cam.matrixWorld)); if (view.dot(normal) > -.02) { plane.uReflOn.value = 0; return false; }
    const c = this.cam; c.projectionMatrix.copy(cam.projectionMatrix); view.reflect(normal).negate().add(point); c.position.copy(view); R.extractRotation(cam.matrixWorld); L.set(0, 0, -1).applyMatrix4(R).add(E); const t = V2.copy(point).sub(L).reflect(normal).negate().add(point); c.up.set(0, 1, 0).applyMatrix4(R).reflect(normal); c.near = cam.near; c.far = cam.far; c.lookAt(t); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    plane.uRM.value.copy(this.bias).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // oblique near plane removes everything behind the mirror
    PL.setFromNormalAndCoplanarPoint(normal, point).applyMatrix4(c.matrixWorldInverse); const q4 = V4.set(PL.normal.x, PL.normal.y, PL.normal.z, PL.constant), e = c.projectionMatrix.elements, q = Q4.set((Math.sign(q4.x) + e[8]) / e[0], (Math.sign(q4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); q4.multiplyScalar(2 / q4.dot(q)); e[2] = q4.x; e[6] = q4.y; e[10] = q4.z + 1 - .003; e[14] = q4.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    hide.forEach(o => { o.visible = false; }); plane.uReflOn.value = 0; this.used.add(plane); for (const p of this.used) if (p.tRefl.value === this.t[i].texture) { p.tRefl.value = this.none; p.uReflOn.value = 0; } const old = this.r.getRenderTarget(); before?.(c); this.r.setRenderTarget(this.t[i]); this.r.clear(); this.r.render(scene, c); this.r.setRenderTarget(old); hide.forEach(o => { o.visible = true; }); plane.tRefl.value = this.t[i].texture; plane.uReflOn.value = 1; return true;
  }
}
const V = new T.Vector3(), V2 = new T.Vector3(), E = new T.Vector3(), L = new T.Vector3(), R = new T.Matrix4(), PL = new T.Plane(), V4 = new T.Vector4(), Q4 = new T.Vector4();
