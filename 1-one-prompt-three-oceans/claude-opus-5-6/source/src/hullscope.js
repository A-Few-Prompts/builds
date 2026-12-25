// Babylon.js inset: the live buoyancy solution. Each arrow is the lift on one hull cell this frame.
import { Engine } from '@babylonjs/core/Engines/engine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera.js';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight.js';
import { Vector3, Quaternion, Matrix } from '@babylonjs/core/Maths/math.vector.js';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js';
import { CreateRibbon } from '@babylonjs/core/Meshes/Builders/ribbonBuilder.js';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder.js';
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer.js';
import '@babylonjs/core/Meshes/thinInstanceMesh.js';
import { section, width, HALF_L } from './hull.js';
export class HullScope {
  constructor(canvas) {
    const E = this.e = new Engine(canvas, true, { alpha: true, preserveDrawingBuffer: true }); const S = this.s = new Scene(E); S.useRightHandedSystem = true; S.clearColor = new Color4(0, 0, 0, 0);
    this.cam = new ArcRotateCamera('c', .5, 1.2, 9.6, new Vector3(0, .1, 0), S); this.cam.fov = .62; new HemisphericLight('h', new Vector3(.3, 1, .2), S).intensity = 1.05;
    const mt = (n, c, a = 1, em = 0) => { const m = new StandardMaterial(n, S); m.diffuseColor = Color3.FromHexString(c); m.emissiveColor = m.diffuseColor.scale(em); m.specularColor = Color3.Black(); m.alpha = a; m.backFaceCulling = false; return m; };
    const rows = []; for (let i = 0; i <= 26; i++) { const t = Math.min(i / 26, .99), s = section(t), r = []; for (let q = -9; q <= 9; q++) { const y = s.k + (s.g - s.k) * (Math.abs(q) / 9) ** 1.5; r.push(new Vector3(Math.sign(q) * width(t, y), y, -HALF_L + 2 * HALF_L * t)); } rows.push(r); }
    this.hull = CreateRibbon('hull', { pathArray: rows }, S); this.hull.material = mt('hull', '#efe8d6', .3, .25); this.hull.rotationQuaternion = new Quaternion(); const wire = this.hull.clone('wire'); wire.material = mt('wire', '#efe8d6', .16, .6); wire.material.wireframe = true; this.wire = wire; wire.rotationQuaternion = new Quaternion();
    this.G = 17; const g = []; for (let j = 0; j < this.G; j++) { const r = []; for (let i = 0; i < this.G; i++) r.push(new Vector3((i / 16 - .5) * 9.5, 0, (j / 16 - .5) * 9.5)); g.push(r); } this.sea = CreateRibbon('sea', { pathArray: g, updatable: true }, S); this.sea.material = mt('sea', '#3fb4c0', .5, .45);
    this.arrow = CreateCylinder('a', { height: 1, diameterTop: 0, diameterBottom: .15, tessellation: 7 }, S); this.arrow.bakeTransformIntoVertices(Matrix.Translation(0, .5, 0)); this.arrow.material = mt('lift', '#7fe0c3', 1, .55);
    this.wt = CreateCylinder('w', { height: 1, diameterTop: .3, diameterBottom: 0, tessellation: 12 }, S); this.wt.material = mt('weight', '#e2561b', 1, .5); this.th = CreateBox('t', { size: 1 }, S); this.th.material = mt('thrust', '#e8b414', 1, .5); this.th.rotationQuaternion = new Quaternion(); this.buf = null; this.o = {};
  }
  draw(b, sea) {
    const q = b.quat, p = b.pos, off = new Vector3(0, -b.cg.y, -b.cg.z), Q = new Quaternion(q.x, q.y, q.z, q.w), o = off.applyRotationQuaternion(Q); for (const h of [this.hull, this.wire]) { h.rotationQuaternion.copyFrom(Q); h.position.copyFrom(o); }
    const base = p.y, P = this.sea.getVerticesData(VertexBuffer.PositionKind); for (let k = 0; k < P.length; k += 3) P[k + 1] = sea.sample(p.x + P[k], p.z + P[k + 2], this.o, 2).h - base; this.sea.updateVerticesData(VertexBuffer.PositionKind, P);
    // Sum the vertical stack of cells so that each arrow is one patch of hull.
    const cols = new Map(); for (const c of b.cells) if (c.hull && c.N > 0) { const k = c.z.toFixed(2) + Math.sign(Math.round(c.x * 20)); const e = cols.get(k) || { x: 0, y: 9, z: c.z, N: 0, w: 0 }; e.x += c.x * c.N; e.N += c.N; e.y = Math.min(e.y, c.y); cols.set(k, e); }
    const M = new Float32Array(Math.max(1, cols.size) * 16); let i = 0; for (const c of cols.values()) { const a = new Vector3(c.x / c.N, c.y - .12, c.z).applyRotationQuaternion(Q), L = c.N / b.mass * 1.9 + .02; Matrix.Compose(new Vector3(1, L, 1), Quaternion.Identity(), new Vector3(a.x, a.y - L, a.z)).copyToArray(M, i++ * 16); }
    this.arrow.thinInstanceSetBuffer('matrix', M, 16, false); this.arrow.thinInstanceRefreshBoundingInfo?.();
    this.wt.scaling.set(1, 1.5, 1); this.wt.position.set(0, .75 + .1, 0); const T = b.thrust / 9000, tp = new Vector3(0, -.5 - b.cg.y, -3.9 - b.cg.z - Math.abs(T) * .7).applyRotationQuaternion(Q); this.th.position.copyFrom(tp); this.th.rotationQuaternion.copyFrom(Q); this.th.scaling.set(.1, .1, Math.abs(T) * 1.4 + .001);
    this.cam.alpha = Math.PI / 2 - Math.atan2(b.fwd.x, b.fwd.z) - 2.25; this.s.render(); this.arrows = i;
  }
}
