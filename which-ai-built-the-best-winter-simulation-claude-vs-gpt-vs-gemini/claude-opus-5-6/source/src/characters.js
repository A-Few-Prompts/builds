// Meshy characters: clip blending, two-bone leg IK, snow-aware locomotion, footprints, player control and NPC behaviour.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { clamp, lerp, damp, smooth, rng } from './gpu.js';
import { U, worldMaterial } from './common.js';
import { depthMaterial } from './shadows.js';
import { heightAt, normalAt, SITES, FIRE, pathCurves, lakeAt } from './terrain-bake.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const CV = /* glsl */`#include <common>
#include <skinning_pars_vertex>
out vec3 vP,vN; out vec2 vU; out float vH;
void main(){ vec3 objectNormal=normal; vec3 transformed=position;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*objectNormal); vU=uv; vH=position.y; gl_Position=projectionMatrix*viewMatrix*w; }`.replace('#include <common>', '');
const CF = /* glsl */`in vec3 vP,vN; in vec2 vU; in float vH; uniform sampler2D tC,tNm,tMR; uniform float uSnowOn,uLeg,uHt,uTint,uWetK; uniform vec3 uTintC;
vec3 pn(vec3 p,vec3 n,vec3 m){ vec3 q0=dFdx(p),q1=dFdy(p); vec2 s0=dFdx(vU),s1=dFdy(vU); vec3 q1p=cross(q1,n),q0p=cross(n,q0); vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y; float d=max(dot(T,T),dot(B,B)); float k=d==0.?0.:inversesqrt(d); return normalize(T*m.x*k+B*m.y*k+n*m.z); }
void main(){ if(vP.y<uClipY) discard; vec3 V=uCam-vP; float dist=length(V); V/=dist; vec3 n0=normalize(vN); vec3 c=texture(tC,vU).rgb; c=pow(c,vec3(2.2)); vec3 m=texture(tNm,vU).xyz*2.-1.; vec3 mr=texture(tMR,vU).rgb; vec3 n=pn(vP,n0,m); 
  if(uTint>.5){ float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)); float s=(mx-mn)/max(mx,.001); float jac=smoothstep(.35,.75,s)*smoothstep(.40,.46,vH/uHt)*(1.-smoothstep(.82,.85,vH/uHt)); c=mix(c,uTintC*dot(c,vec3(.45,.45,.35))*2.4,jac); }
  float nz=texture(tNoise,vU*9.).g, nz2=texture(tNoise,vU*31.).g; float h=vH/uHt; float up=smoothstep(.45-.35*uSnowOn,.95-.25*uSnowOn,n.y+(nz-.5)*.7)*uSnowOn; vec2 wd=uWind.xy; up=max(up,sat(dot(n.xz,-wd)*.9+(nz-.5)*.9)*uSnowOn*smoothstep(6.,16.,uWind.z)*.8); float leg=smoothstep(uLeg+.05,uLeg*.35,vH)*smoothstep(.02,.12,uLeg)*smoothstep(.30,.62,nz*.6+nz2*.4+.12); float sn=sat(max(up,leg*.58)); float skin=smoothstep(.86,.875,h)*step(c.b*1.15,c.r); sn*=1.-.75*skin;
  Surf s; s.key=1.; s.emi=vec3(0); s.alb=mix(c,snowAlbedo(.05,uWet),sn); s.rough=mix(clamp(mr.g*.95+.05,.3,1.),.7,sn); s.f0=mix(.035,.5,mr.b*(1.-sn)); s.n=normalize(mix(n,n0,sn*.5)); s.ao=.92; s.sss=mix(skin*.55,1.,sn); vec3 o=shade(s,vP,V,ign(gl_FragCoord.xy)*6.283); float rim=pow(1.-sat(dot(n0,V)),4.); o+=ambient(-V)*rim*.05*(1.-sn); oCol=vec4(o,1.); }`;
const CDV = `#include <skinning_pars_vertex>
void main(){ vec3 transformed=position; 
#include <skinbase_vertex>
#include <skinning_vertex>
gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(transformed,1.); }`;

const LIB = {}; let CLIPS = null;
function makeClip(name, src, hipScale, opts = {}) {
  const T = src.tracks.map(t => { const times = new Float32Array(t.t); if (t.p === 'rotation') return new THREE.QuaternionKeyframeTrack(t.n + '.quaternion', times, new Float32Array(t.v)); const v = Float32Array.from(t.v, x => x * hipScale); if (opts.clampY) for (let i = 1; i < v.length; i += 3) v[i] = Math.min(v[i], opts.clampY * hipScale); if (opts.noXZ) for (let i = 0; i < v.length; i += 3) { v[i] = v[0]; v[i + 2] = v[2]; } return new THREE.VectorKeyframeTrack(t.n + '.position', times, v); });
  return new THREE.AnimationClip(name, src.dur, T);
}
export async function loadCharacters(assets, progress) {
  CLIPS = JSON.parse(new TextDecoder().decode(assets.get('clips.json'))); const L = new GLTFLoader();
  for (const n of ['explorer', 'hiker', 'elder']) {
    const buf = assets.get(n + '.glb'), g = await L.parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), ''); let sk; g.scene.traverse(o => { if (o.isSkinnedMesh) sk = o; }); const m = sk.material; for (const t of [m.map, m.normalMap, m.metalnessMap]) { t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; }
    LIB[n] = { scene: g.scene, map: m.map, nrm: m.normalMap, mr: m.metalnessMap }; progress?.(n);
  }
}
const hipY = src => src.tracks.find(t => t.n === 'Hips' && t.p === 'translation');

export class Character {
  constructor(kind, world, opt = {}) {
    this.w = world; this.kind = kind; this.slot = opt.slot ?? 0; const lib = LIB[kind], root = this.root = new THREE.Group(), body = this.body = skClone(lib.scene); root.add(body); this.scale = opt.scale ?? 1; body.scale.setScalar(this.scale); world.scene.add(root);
    const B = this.B = {}; body.traverse(o => { if (o.isBone) B[o.name] = o; if (o.isSkinnedMesh) this.mesh = o; });
    root.updateMatrixWorld(true); const wp = b => b.getWorldPosition(V()); this.mesh.geometry.computeBoundingBox(); const bb = this.mesh.geometry.boundingBox; this.height = bb.max.y > 10 ? bb.max.y / 100 : bb.max.y; const unit = bb.max.y; 
    this.snowOn = 0; this.legSnow = 0; this.u = { tC: { value: lib.map }, tNm: { value: lib.nrm }, tMR: { value: lib.mr }, uSnowOn: { value: 0 }, uLeg: { value: 0 }, uHt: { value: unit }, uTint: { value: opt.tint ? 1 : 0 }, uTintC: { value: new THREE.Color(opt.tint || '#fff') } };
    this.mesh.material = worldMaterial({ vert: CV, frag: CF, uniforms: this.u }); this.mesh.frustumCulled = false; this.unit = unit; world.shadows.add(this.mesh, depthMaterial({ vert: CDV, side: THREE.FrontSide, polygonOffsetFactor: 1 }), [0, 1]);
    // foot geometry at rest
    this.ankle = Math.min(wp(B.LeftFoot).y, wp(B.RightFoot).y) - 0; this.legLen = wp(B.LeftUpLeg).distanceTo(wp(B.LeftLeg)) + wp(B.LeftLeg).distanceTo(wp(B.LeftFoot)); this.restHip = wp(B.Hips).y;
    const own = CLIPS[kind], sh = CLIPS.shared, ref = hipY(CLIPS.explorer.walk).v[1], hs = hipY(own.walk).v[1] / ref; this.mixer = new THREE.AnimationMixer(body); this.act = {}; const J = hipY(sh.jump); const base = J.v[1];
    const defs = { idle: makeClip('idle', sh.idle, hs), look: makeClip('look', sh.look, hs), wave: makeClip('wave', sh.wave, hs, { noXZ: true }), talk: makeClip('talk', sh.talk, hs), jump: makeClip('jump', sh.jump, hs, { clampY: base }), walk: makeClip('walk', own.walk, 1), run: makeClip('run', own.run, 1) };
    // recentre the wave clip, which was authored off axis
    { const t = defs.wave.tracks.find(q => q.name === 'Hips.position'), i = defs.idle.tracks.find(q => q.name === 'Hips.position'); if (t) for (let k = 0; k < t.values.length; k += 3) { t.values[k] = i.values[0]; t.values[k + 2] = i.values[2]; } }
    for (const k in defs) { const a = this.act[k] = this.mixer.clipAction(defs[k]); a.play(); a.paused = true; a.setEffectiveWeight(0); a.dur = defs[k].duration; a.w = 0; }
    // jump window: take-off and touch-down from the authored hip arc
    { let up = 0, dn = 0; const n = J.t.length; let pk = 0; for (let i = 0; i < n; i++) if (J.v[i * 3 + 1] > J.v[pk * 3 + 1]) pk = i; up = pk; while (up > 0 && J.v[up * 3 + 1] > base) up--; dn = pk; while (dn < n - 1 && J.v[dn * 3 + 1] > base) dn++; this.jumpT = [J.t[up], J.t[dn], J.t[n - 1]]; }
    this.gait = {}; for (const k of ['walk', 'run', 'idle']) this.gait[k] = this.measure(k);
    this.pos = V(opt.x || 0, 0, opt.z || 0); this.pos.y = heightAt(this.pos.x, this.pos.z) + .4; this.vel = V(); this.yaw = opt.yaw || 0; this.phase = Math.random(); this.speed = 0; this.vy = 0; this.air = false; this.airT = 0; this.sink = 0; this.pel = 0; this.gesture = null; this.gT = 0; this.feet = ['Left', 'Right'].map((s, i) => ({ s, side: i ? 1 : -1, down: true, last: V(), drag: V(), off: 0, lift: 0, n: V(0, 1, 0), first: true })); this.breathT = Math.random() * 3; this.lean = V(); this.headYaw = 0; this.landK = 0; this.idleT = Math.random() * 10; this.visible = true; this.stepCount = 0;
  }
  measure(k) { // authored stance speed and left-foot contact phase, so blended strides never skate
    for (const a in this.act) this.act[a].setEffectiveWeight(a === k ? 1 : 0); const a = this.act[k], N = 48, P = []; for (let i = 0; i < N; i++) { a.time = i / N * a.dur; this.mixer.update(0); this.root.updateMatrixWorld(true); P.push(this.B.LeftFoot.getWorldPosition(V())); } const fwd = this.B.LeftToeBase.getWorldPosition(V()).sub(this.B.LeftFoot.getWorldPosition(V())); let mn = 1e9; for (const p of P) mn = Math.min(mn, p.y); let s = [], fz = -1e9, ph = 0; for (let i = 0; i < N; i++) { const p = P[i], q = P[(i + 1) % N]; if (p.y < mn + .035) s.push((p.z - q.z) / (a.dur / N)); if (p.z > fz) { fz = p.z; ph = i / N; } } s.sort((x, y) => x - y); const v = Math.abs(s[Math.floor(s.length * .5)] || 1.2); return { speed: v, ph, stride: v * a.dur, minY: mn }; }
  aim(bn, cn, x, y, z, k) { const b = this.B[bn], c = this.B[cn]; if (!b || !c) return; const a = b.getWorldPosition(V()), d = c.getWorldPosition(V()).sub(a).normalize(), cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), t = V(x * cy + z * sy, y, -x * sy + z * cy).normalize(), q = new THREE.Quaternion().setFromUnitVectors(d, t), pq = b.parent.getWorldQuaternion(new THREE.Quaternion()); q.slerp(new THREE.Quaternion(), 1 - k); b.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq)); b.updateMatrixWorld(true); }
  setW(k, w) { const a = this.act[k]; a.w = w; a.setEffectiveWeight(w); }
  play(k, dur) { this.gesture = k; this.gT = 0; this.gDur = dur ?? this.act[k].dur; }
  surface(x, z) { // compacted support height at a point using the shared probe for this character
    const H = heightAt(x, z), d = this.w.props.deck(x, z); return { H, deck: d }; }
  update(dt, want, opt = {}) { // want: desired horizontal velocity
    const w = this.w, P = this.pos, near = opt.near !== false, pr = w.snow.probe(this.slot, P.x, P.z); const U0 = Math.max(pr.depth - pr.def, 0), crust = clamp(pr.crust, 0, 1); this.U0 = U0;
    const cap = this.height * .30, sinkT = Math.min(U0 * .80 * (1 - .72 * crust), cap); this.sink = damp(this.sink, sinkT, 7, dt); const H = heightAt(P.x, P.z); let ground = H + Math.max(U0 - this.sink, 0); if (-pr.def > this.sink) ground = Math.max(H, H + U0 + pr.def * .9);
    const dk = w.props.deck(P.x, P.z); this.onDeck = dk > -1e5 && P.y > dk - .5; if (this.onDeck) ground = Math.max(ground, dk);
    const sinkV = this.onDeck ? 0 : this.sink; this.sinkV = sinkV; const drag = 1 - .52 * smooth(.08, .5, sinkV); const nrm = normalAt(P.x, P.z, .8); const wl = Math.hypot(want.x, want.z); let sx = want.x * drag, sz = want.z * drag; if (wl > .01 && !this.onDeck) { const up = -(nrm.x * want.x + nrm.z * want.z) / wl / Math.max(nrm.y, .2); const k = clamp(1 - up * .75, .25, 1.12); sx *= k; sz *= k; if (nrm.y < .66 && up > 0) { sx *= .05; sz *= .05; } } const wv = U.uWind.value; const wk = clamp((wv.z - 9) * .018, 0, .3); if (wl > .1) { const hd = (want.x * wv.x + want.z * wv.y) / wl; sx *= 1 + hd * wk; sz *= 1 + hd * wk; }
    const icy = lakeAt(P.x, P.z) > .5 && U0 < .05 && !this.onDeck; const resp = this.air ? 1.2 : icy ? 1.9 : 8; this.vel.x = damp(this.vel.x, sx, resp, dt); this.vel.z = damp(this.vel.z, sz, resp, dt); P.x += this.vel.x * dt; P.z += this.vel.z * dt; { const ox = P.x, oz = P.z; w.collide(P, .3, this); const bx = P.x - ox, bz = P.z - oz, bl = Math.hypot(bx, bz); if (bl > 1e-5 && dt > 0) { const nx = bx / bl, nz = bz / bl, into = this.vel.x * nx + this.vel.z * nz; if (into < 0) { this.vel.x -= nx * into; this.vel.z -= nz * into; } } }
    const sp = this.speed = Math.hypot(this.vel.x, this.vel.z); 
    if (opt.jump && !this.air) { this.air = true; this.airT = 0; this.vy = 4.3 - 1.5 * smooth(.1, .5, sinkV); this.airDur = 2 * this.vy / 9.81; this.y0 = P.y; w.particles.emit(1, 60, V(P.x, P.y + sinkV * .6 + .05, P.z), .25, V(this.vel.x * .3, 1.1, this.vel.z * .3), .9, 1.1); this.gesture = null; }
    if (this.air) { this.airT += dt; this.vy -= 9.81 * dt; P.y += this.vy * dt; if (this.vy < 0 && P.y <= ground) { const imp = -this.vy; this.air = false; P.y = ground; this.vy = 0; this.landK = 1; if (!this.onDeck && U0 > .03) { const d = Math.min(U0 * .85, .16 + this.sink); w.snow.imprint(P.x, P.z, d * .8, Math.random() * 6, 2, .75, 1, 1); w.particles.emit(1, 80, V(P.x, P.y + sinkV + .05, P.z), .38, V(this.vel.x * .25, 1.0 + imp * .12, this.vel.z * .25), 1.7, 1.5); w.particles.emit(0, 260, V(P.x, P.y + sinkV + .05, P.z), .34, V(this.vel.x * .3, 1.6, this.vel.z * .3), 2.1, 1.1); } for (const f of this.feet) { f.down = false; f.landed = true; } this.onStep?.(this, 1, 1.5); } }
    else P.y = damp(P.y, ground, P.y < ground ? 14 : 11, dt); this.landK = damp(this.landK, 0, 4.5, dt);
    if (opt.yaw !== undefined) { let d = opt.yaw - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * (1 - Math.exp(-(opt.turn ?? 9) * dt)); this.turnV = d; }
    this.root.position.copy(P); this.root.rotation.y = this.yaw; this.root.visible = this.visible;
    if (opt.skip) return;
    // clip blending ------------------------------------------------------
    const G = this.gait, wS = G.walk.speed * this.scale, rS = G.run.speed * this.scale, run = smooth(wS * 1.25, rS * .8, sp), mv = smooth(.05, .45, sp); let g = 0; if (this.gesture) { this.gT += dt; g = smooth(0, .35, this.gT) * smooth(0, .4, this.gDur - this.gT) * (1 - mv); if (this.gT > this.gDur) this.gesture = null; }
    const stride = lerp(G.walk.stride, G.run.stride, run) * this.scale * (1 - .16 * smooth(.1, .5, sinkV)); this.phase = (this.phase + sp / stride * dt) % 1; const j = this.air ? 1 : this.landK * .9; const L = (this._w ||= { j: 0 }); L.j = damp(L.j, j, this.air ? 16 : 9, dt);
    const A = this.act, gk = 1 - L.j; this.setW('walk', mv * (1 - run) * gk); this.setW('run', mv * run * gk); this.setW('idle', (1 - mv) * (1 - g) * gk); this.setW('jump', L.j); for (const k of ['look', 'wave', 'talk']) this.setW(k, this.gesture === k ? (1 - mv) * g * gk : 0);
    A.walk.time = ((this.phase + G.walk.ph) % 1) * A.walk.dur; A.run.time = ((this.phase + G.run.ph) % 1) * A.run.dur; this.idleT += dt; A.idle.time = this.idleT % A.idle.dur; if (this.gesture) A[this.gesture].time = Math.min(this.gT, A[this.gesture].dur - .02) % A[this.gesture].dur; const [t0, t1, t2] = this.jumpT; if (this.air) A.jump.time = lerp(t0, t1, clamp(this.airT / this.airDur, 0, 1)); else A.jump.time = Math.min(A.jump.time + dt * 1.2, t2 - .02);
    this.mixer.update(0);
    // body lean into slope, wind and acceleration
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), wf = (wv.x * sy + wv.y * cy) * -clamp((wv.z - 7) * .008, 0, .13) , ws = (wv.x * cy - wv.y * sy) * clamp((wv.z - 5) * .009, 0, .16); const sf = -(nrm.x * sy + nrm.z * cy) * .35 * mv; this.lean.x = damp(this.lean.x, wf + sf + .07 * run + .12 * smooth(.2, .5, sinkV) * mv, 3, dt); this.lean.z = damp(this.lean.z, ws, 3, dt); const lq = new THREE.Quaternion().setFromEuler(new THREE.Euler(this.lean.x * .6, 0, this.lean.z * .6)); this.B.Spine.quaternion.premultiply(lq); this.B.Spine01.quaternion.premultiply(lq);
    if (this.lookAt) { const dx = this.lookAt.x - P.x, dz = this.lookAt.z - P.z; let a = Math.atan2(dx, dz) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); this.headYaw = damp(this.headYaw, Math.abs(a) < 1.7 ? clamp(a, -1.05, 1.05) : 0, 4, dt); } else this.headYaw = damp(this.headYaw, opt.head ?? 0, 5, dt); if (Math.abs(this.headYaw) > .01) { const q = new THREE.Quaternion().setFromAxisAngle(UP, this.headYaw * .5); this.B.neck.quaternion.premultiply(q); this.B.Head.quaternion.premultiply(q); }
    this.root.updateMatrixWorld(true);
    { const k = A.idle.w * .8; if (k > .02 && near) { const br = Math.sin(this.idleT * 1.3) * .012; for (const [s, d] of [['Left', 1], ['Right', -1]]) { this.aim(s + 'Arm', s + 'ForeArm', d * .17 + br, -1, -.02, k); this.aim(s + 'ForeArm', s + 'Hand', d * .05, -1, .30, k); } } }
    if (near) this.solveFeet(dt, ground, sinkV, U0, mv); 
    // clinging snow and breath
    const cold = U.uTemp.value; const S = w.env; this.snowOn = clamp(this.snowOn + (S.snow * S.snow * .030 * (cold < 1 ? 1 : 0) - .0035 * (1 + run * 3) - Math.max(cold, 0) * .03 - (this.landK > .8 ? .5 : 0)) * dt * S.speed, 0, .95); this.u.uSnowOn.value = this.snowOn; this.legSnow = damp(this.legSnow, sinkV > .05 ? sinkV + .07 : 0, sinkV > .05 ? 2.5 : .01 + Math.max(cold, 0) * .12 * S.speed, dt); this.u.uLeg.value = this.legSnow * this.unit / this.height;
    this.breathT -= dt * (1 + run * 1.1); if (this.breathT < 0 && cold < 3 && near) { this.breathT = 3.1; const hp = this.B.Head.getWorldPosition(V()), f = V(sy, 0, cy); hp.addScaledVector(f, .15); hp.y += .05; w.particles.emit(4, Math.round(16 + clamp(-cold, 0, 20) * .9), hp, .02, V(f.x * .75 + this.vel.x * .8, -.05, f.z * .75 + this.vel.z * .8), .12, 1.7); }
  }
  solveFeet(dt, ground, sink, U0, mv) {
    const w = this.w, P = this.pos, ank = this.ankle * this.scale; const T = []; let low = 0; const G = this.gait, rr = this.act.run.w, ww = this.act.walk.w, ii = Math.max(.001, 1 - rr - ww), lift0 = (G.walk.minY * ww + G.run.minY * rr + G.idle.minY * ii) / (ww + rr + ii) * this.scale - ank;
    for (const f of this.feet) {
      const b = this.B[f.s + 'Foot'], toe = this.B[f.s + 'ToeBase'], p = b.getWorldPosition(V()), t = toe.getWorldPosition(V()); f.p = p; const fy = p.y - P.y, dir = t.clone().sub(p); dir.y = 0; dir.normalize(); f.dir = dir; const c = p.clone().addScaledVector(dir, .07); const H = heightAt(c.x, c.z), dk = w.props.deck(c.x, c.z), onD = dk > -1e5 && P.y > dk - .5; let g = onD ? dk : H + Math.max(U0 - sink, 0); f.g = g; f.onD = onD; const raise = fy - ank - lift0; const sw = smooth(.018, .11, raise); const off = this.air ? 0 : clamp(g - P.y, -.38, .38) - lift0; f.off = damp(f.off, off, 16, dt); f.lift = sw * sink * .78 * mv; T.push(f); const need = f.off * (1 - sw * .6); if (need < low) low = need; f.sw = sw; f.raise = raise; f.c = c;
    }
    this.pel = damp(this.pel, clamp(low, -.30, 0) + (this.air ? 0 : this.act.idle.w * .062 + (this.act.look.w + this.act.talk.w) * .05), 10, dt); this.B.Hips.getWorldPosition(this._h ||= V()); const hp = this.B.Hips; const wPos = hp.getWorldPosition(V()); wPos.y += this.pel; hp.parent.worldToLocal(wPos); hp.position.copy(wPos); hp.updateMatrixWorld(true);
    for (const f of T) {
      const tgt = f.p.clone(); tgt.y += f.off + f.lift; if (!this.air) tgt.y = Math.max(tgt.y, f.g + ank * .92); this.ik(f, tgt); 
      // plant sole on the slope
      if (!this.air) { const n = f.onD ? UP : normalAt(f.c.x, f.c.z, .35); f.n.lerp(n, 1 - Math.exp(-12 * dt)).normalize(); const k = 1 - f.sw; if (k > .05) { const b = this.B[f.s + 'Foot'], q = new THREE.Quaternion().setFromUnitVectors(UP, f.n), wq = b.getWorldQuaternion(new THREE.Quaternion()), pq = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); const tq = pq.multiply(q.multiply(wq)); b.quaternion.slerp(tq, k * .85); b.updateMatrixWorld(true); } }
      if (this.air) { f.down = false; continue; }
      const contact = f.raise < .028 && (f.sw < .1), c = f.c, moving = mv > .15;
      if (contact && !f.down) { f.down = true; const yaw = Math.atan2(f.dir.x, f.dir.z), run = smooth(1.8, 3.4, this.speed); this.stepCount++; if (!f.onD && U0 > .006) { const d = Math.min(U0 * .97, Math.max(sink, .012) + .012 + run * .02); w.snow.imprint(c.x, c.z, d, yaw, 0, .36 + d * .5, f.side, 1); f.last.copy(c); if (sink > .05) { const fw = V(this.vel.x, 0, this.vel.z), K = 1 + run * 1.3; w.particles.emit(0, Math.round((18 + sink * 190) * K), V(c.x + f.dir.x * .1, P.y + sink * .9, c.z + f.dir.z * .1), .09, V(fw.x * .55, .65 + sink * 1.6 + run * .6, fw.z * .55), .75 + run * .6, .8); if (U.uTemp.value < 0) w.particles.emit(1, Math.round((6 + sink * 46) * K), V(c.x, P.y + sink, c.z), .10, V(fw.x * .4, .28 + run * .4, fw.z * .4), .35, .95); } } if (moving || f.landed) this.onStep?.(this, sink, .55 + run * .5, f.onD); f.landed = false; f.drag.copy(c); }
      else if (!contact && f.raise > .05) { f.down = false; // the shin ploughs a shallow furrow when the pack is deeper than the stride can clear
        if (sink > .13 && moving && !f.onD) { const dx = c.x - f.drag.x, dz = c.z - f.drag.z, L = Math.hypot(dx, dz); if (L > .15) { const d = clamp((sink - .11) * .62, 0, .3); w.snow.imprint((c.x + f.drag.x) / 2, (c.z + f.drag.z) / 2, d, Math.atan2(dx, dz), 1, .28 + d * .5, 1, .9); f.drag.copy(c); if (Math.random() < .5) w.particles.emit(0, Math.round(10 + sink * 60), V(c.x, P.y + sink, c.z), .08, V(this.vel.x * .7, .6, this.vel.z * .7), .5, .7); } } }
    }
  }
  ik(f, t) {
    const a = this.B[f.s + 'UpLeg'], b = this.B[f.s + 'Leg'], c = this.B[f.s + 'Foot'], A = a.getWorldPosition(V()), B = b.getWorldPosition(V()), C = c.getWorldPosition(V()), fq = c.getWorldQuaternion(new THREE.Quaternion()), lab = A.distanceTo(B), lcb = C.distanceTo(B), lat = clamp(A.distanceTo(t), .05, (lab + lcb) * .998); const n = v => v.normalize(), ac = n(C.clone().sub(A)), ab = n(B.clone().sub(A)), ba = n(A.clone().sub(B)), bc = n(C.clone().sub(B)), at = n(t.clone().sub(A)), acs = x => Math.acos(clamp(x, -1, 1)); const o0 = acs(ac.dot(ab)), k0 = acs(ba.dot(bc)), h0 = acs(ac.dot(at)), o1 = acs((lcb * lcb - lab * lab - lat * lat) / (-2 * lab * lat)), k1 = acs((lat * lat - lab * lab - lcb * lcb) / (-2 * lab * lcb));
    const fw = V(Math.sin(this.yaw), .0, Math.cos(this.yaw)); let ax0 = new THREE.Vector3().crossVectors(ac, ab.clone().multiplyScalar(.6).addScaledVector(fw, .25)); if (ax0.lengthSq() < 1e-8) ax0.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); ax0.normalize(); const ax1 = new THREE.Vector3().crossVectors(ac, at); const wq = o => o.getWorldQuaternion(new THREE.Quaternion()); const aq = wq(a).invert(), bq = wq(b).invert(); const r0 = new THREE.Quaternion().setFromAxisAngle(ax0.clone().applyQuaternion(aq), o1 - o0), r1 = new THREE.Quaternion().setFromAxisAngle(ax0.clone().applyQuaternion(bq), k1 - k0); let r2 = new THREE.Quaternion(); if (ax1.lengthSq() > 1e-10) r2.setFromAxisAngle(ax1.normalize().applyQuaternion(aq), h0); a.quaternion.multiply(r2).multiply(r0); b.quaternion.multiply(r1); a.updateMatrixWorld(true); c.quaternion.copy(wq(b).invert().multiply(fq)); c.updateMatrixWorld(true);
  }
}

// ---- walkway graph for NPCs -------------------------------------------------
export class NavGraph {
  constructor() { this.n = []; this.e = []; for (const c of pathCurves) { const N = Math.ceil(c.getLength() / 4), P = c.getSpacedPoints(N); let pv = -1; for (const p of P) { let i = this.n.findIndex(q => Math.hypot(q.x - p.x, q.z - p.z) < 1.8); if (i < 0) { i = this.n.length; this.n.push({ x: p.x, z: p.z }); this.e.push([]); } if (pv >= 0 && pv !== i) { const d = Math.hypot(this.n[pv].x - p.x, this.n[pv].z - p.z); this.e[pv].push([i, d]); this.e[i].push([pv, d]); } pv = i; } } }
  near(x, z) { let b = 0, d = 1e9; this.n.forEach((q, i) => { const e = (q.x - x) ** 2 + (q.z - z) ** 2; if (e < d) { d = e; b = i; } }); return b; }
  path(x0, z0, x1, z1) { const s = this.near(x0, z0), g = this.near(x1, z1), D = new Float64Array(this.n.length).fill(1e18), P = new Int32Array(this.n.length).fill(-1), Q = new Set([s]); D[s] = 0; while (Q.size) { let u = -1, m = 1e19; for (const i of Q) if (D[i] < m) { m = D[i]; u = i; } Q.delete(u); if (u === g) break; for (const [v, d] of this.e[u]) if (m + d < D[v]) { D[v] = m + d; P[v] = u; Q.add(v); } } const r = []; for (let i = g; i >= 0; i = P[i]) r.unshift({ x: this.n[i].x, z: this.n[i].z }); r.push({ x: x1, z: z1 }); return r; }
}
export class NPC {
  constructor(ch, nav, seed, home) { this.c = ch; this.nav = nav; this.R = rng(seed); this.home = home; this.route = null; this.dwell = 2 + this.R() * 6; this.side = (this.R() - .5) * 1.5; this.greet = 0; this.pace = .88 + this.R() * .22; this.stuck = 0; this.state = 'idle'; this.offT = 0; }
  choose(env) { const R = this.R, c = this.c.pos; const bad = env.snow > .72 && env.wind > 13 || env.temp < -24; if (bad || env.hour > 22.5 || env.hour < 5.5) { const s = SITES[this.home]; if (Math.hypot(c.x - s.porchPt[0], c.z - s.porchPt[1]) < 2.2) { this.dwell = 12; return; } this.route = this.nav.path(c.x, c.z, ...s.door); this.route.push({ x: s.door[0] * .5 + s.porchPt[0] * .5, z: s.door[1] * .5 + s.porchPt[1] * .5 }, { x: s.porchPt[0], z: s.porchPt[1] }); this.state = 'shelter'; return; }
    const r = R(); if (r < .32) { const a = [.5, 2.3, 4.3][Math.floor(R() * 3)] + (R() - .5) * .5; this.route = this.nav.path(c.x, c.z, FIRE.x + Math.cos(a) * 1.75, FIRE.z + Math.sin(a) * 1.75); this.state = 'fire'; this.face = FIRE; } else if (r < .46) { const j = this.w().props.jetty; this.route = this.nav.path(c.x, c.z, j.x - j.dx * 7, j.z - j.dz * 7); this.route.push({ x: j.x, z: j.z }); this.state = 'jetty'; this.face = { x: j.x + j.dx * 40, z: j.z + j.dz * 40 }; } else if (r < .72) { const s = SITES[Math.floor(R() * SITES.length)]; this.route = this.nav.path(c.x, c.z, ...s.door); this.state = 'visit'; this.face = s; } else { const a = R() * 6.28, d = 14 + R() * 26; const x = clamp(c.x + Math.cos(a) * d, -230, 200), z = clamp(c.z + Math.sin(a) * d, -230, 200); this.route = [{ x, z }]; this.state = 'roam'; this.face = null; } }
  w() { return this.c.w; }
  update(dt, player, env, all, frame) {
    const c = this.c, P = c.pos, dp = Math.hypot(player.x - P.x, player.z - P.z), camd = c.root.position.distanceTo(U.uCam.value); let want = V(), yaw = c.yaw; this.greet -= dt;
    if (this.route) { const t = this.route[0]; let dx = t.x - P.x, dz = t.z - P.z, L = Math.hypot(dx, dz); const last = this.route.length === 1; if (L < (last ? .45 : 1.5)) { this.route.shift(); if (!this.route.length) { this.route = null; this.dwell = 9 + this.R() * 22; const r = this.R(); if (this.state !== 'shelter') c.play(r < .5 ? 'look' : this.state === 'fire' ? 'talk' : 'look'); } } else { dx /= L; dz /= L; if (!last && this.state !== 'shelter') { dx += -dz * this.side * .12; dz += dx * this.side * .12; }
        for (const o of all) { if (o === c) continue; const ex = P.x - o.pos.x, ez = P.z - o.pos.z, e = Math.hypot(ex, ez); if (e < 1.5 && e > .01) { const k = (1.5 - e) * 1.1; dx += ex / e * k - ez / e * k * .8; dz += ez / e * k + ex / e * k * .8; } } const av = this.w().avoid(P, dx, dz, c.r || .4); dx += av.x; dz += av.z; const m = Math.hypot(dx, dz) || 1; const hurry = env.snow > .7 && env.wind > 12 ? 1.35 : 1, v = c.gait.walk.speed * c.scale * this.pace * hurry * (last && L < 1.2 ? .65 : 1); want.set(dx / m * v, 0, dz / m * v); yaw = Math.atan2(want.x, want.z); if (c.speed < .22) this.stuck += dt; else this.stuck = Math.max(0, this.stuck - dt * 2); if (this.stuck > 2.6) { this.stuck = 0; if (this.route.length > 2) this.route.shift(); else { this.route = null; this.dwell = 1.5; } } } }
    else { this.dwell -= dt; if (this.dwell < 0) this.choose(env); else { if (this.face && c.speed < .3) yaw = Math.atan2(this.face.x - P.x, this.face.z - P.z); if (!c.gesture && this.R() < dt * .10) c.play(this.state === 'fire' && this.R() < .6 ? 'talk' : 'look'); } }
    c.lookAt = dp < 7 ? player : null; if (dp < 5.5 && this.greet < 0 && !this.route) { this.greet = 45; c.play('wave'); this.dwell = Math.max(this.dwell, 6); this.face = { x: player.x, z: player.z }; }
    const far = camd > 90; c.update(dt, want, { yaw, turn: 5.5, near: camd < 70, skip: camd > 260 || (far && frame % 2) });
  }
}
