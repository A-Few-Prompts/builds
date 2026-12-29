import * as T from 'three';
import { target } from './gpu.js';
// Every metre driven is kept as a ribbon segment. Two top-down maps around the rover are redrawn from them,
// so tracks stay for the whole game and can be found again on the way home.
const CAP = 150000, NEAR = 40, FARR = 640, NEW = 256;
const VS = /* glsl */`attribute vec4 iA,iB,iP; uniform vec4 uWin; uniform float uWide; varying vec2 vC; varying vec4 vP;
void main(){ float t=position.y; vec4 e=mix(iA,iB,t); vec2 n=vec2(-e.w,e.z); float s=position.x; vec2 p=e.xy+n*s*uWide; vC=vec2(s,mix(iP.y,iP.z,t)); vP=iP; gl_Position=vec4((p-uWin.xy)/uWin.z*2.,0.,1.); }`;
const FS = /* glsl */`varying vec2 vC; varying vec4 vP; uniform float uFar;
void main(){ float v=abs(vC.x)*uW.x; float d=vP.x, slip=vP.w;                     // metres from the centre line
  float inside=1.-smoothstep(.125,.165,v);
  if(uFar>.5){ gl_FragColor=vec4(d*.6,0.,(1.-smoothstep(.10,.30,v))*.75,0.); return; }
  float berm=exp(-pow((v-.195)/.030,2.))*(.35+d*.65);
  float ph=vC.y*11.9+v*7.0; float bar=smoothstep(.12,.30,abs(fract(ph)-.5)); float tread=mix(bar,.35+.3*sin(vC.y*60.),smoothstep(.25,.85,slip));
  float mid=1.-smoothstep(.004,.014,v);
  gl_FragColor=vec4(d*inside,berm,max(inside,.8*exp(-pow((v-.19)/.06,2.))),inside*max(tread,mid*.6)*(.35+.65*d)); }`.replace('uniform float uFar;', 'uniform float uFar; const vec2 uW=vec2(.29);');
export class Tracks {
  constructor(renderer, size) {
    this.r = renderer; this.n = 0; this.total = 0; this.fresh = 0;
    this.a = new Float32Array(CAP * 12);
    const mk = (arr, count, dyn) => {
      const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const b = new T.InstancedInterleavedBuffer(arr, 12); b.setUsage(dyn); g.setAttribute('iA', new T.InterleavedBufferAttribute(b, 4, 0)); g.setAttribute('iB', new T.InterleavedBufferAttribute(b, 4, 4)); g.setAttribute('iP', new T.InterleavedBufferAttribute(b, 4, 8)); g.instanceCount = count; return [g, b];
    };
    [this.gAll, this.bAll] = mk(this.a, 0, T.DynamicDrawUsage); this.na = new Float32Array(NEW * 12); [this.gNew, this.bNew] = mk(this.na, 0, T.StreamDrawUsage);
    this.near = target(size, size, { mips: false }); this.far = target(2048, 2048, { type: T.UnsignedByteType, mips: true, aniso: 4 });
    this.win = { value: new T.Vector4(0, 0, NEAR, 1 / size) }; this.winF = { value: new T.Vector4(0, 0, FARR, 1 / 2048) };
    const mat = (w, f) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { uWin: w, uWide: { value: .29 }, uFar: { value: f } }, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendEquationAlpha: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, toneMapped: false });
    this.mN = mat(this.win, 0); this.mF = mat(this.winF, 1);
    this.mesh = new T.Mesh(this.gAll, this.mN); this.mesh.frustumCulled = false; this.scene = new T.Scene(); this.scene.add(this.mesh); this.cam = new T.Camera();
    this.sets = [{ t: this.near, w: this.win, m: this.mN, size: NEAR, snap: 4, move: 5 }, { t: this.far, w: this.winF, m: this.mF, size: FARR, snap: 40, move: 80 }];
    this.sets.forEach(s => { s.dirty = true; });
  }
  uniforms() { return { tTrack: { value: this.near.texture }, tTrackF: { value: this.far.texture }, uTrk: this.win, uTrkF: this.winF }; }
  reset() { this.n = this.total = this.fresh = 0; this.sets.forEach(s => { s.dirty = true; }); }
  add(x0, z0, dx0, dz0, x1, z1, dx1, dz1, depth, u0, u1, slip) {
    const v = [x0, z0, dx0, dz0, x1, z1, dx1, dz1, depth, u0, u1, slip], i = this.total % CAP;
    this.a.set(v, i * 12); this.bAll.addUpdateRange(i * 12, 12); this.up = true;
    if (this.fresh < NEW) this.na.set(v, this.fresh++ * 12);
    this.total++; this.n = Math.min(this.total, CAP);
  }
  update(x, z) {
    const r = this.r, old = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false;
    if (this.up) { this.bAll.needsUpdate = true; this.gAll.instanceCount = this.n; }
    if (this.fresh) { this.bNew.needsUpdate = true; this.gNew.instanceCount = this.fresh; }
    for (const s of this.sets) {
      const w = s.w.value; if (Math.abs(x - w.x) > s.move || Math.abs(z - w.y) > s.move) { w.x = Math.round(x / s.snap) * s.snap; w.y = Math.round(z / s.snap) * s.snap; s.dirty = true; }
      if (!s.dirty && !this.fresh) continue;
      r.setRenderTarget(s.t); this.mesh.material = s.m;
      if (s.dirty) { r.setClearColor(0, 0); r.clear(true, false, false); this.mesh.geometry = this.gAll; } else this.mesh.geometry = this.gNew;
      if (this.mesh.geometry.instanceCount) r.render(this.scene, this.cam);
      s.dirty = false;
    }
    this.fresh = 0; if (this.up) { this.up = false; }
    r.setRenderTarget(old); r.autoClear = ac;
  }
}
