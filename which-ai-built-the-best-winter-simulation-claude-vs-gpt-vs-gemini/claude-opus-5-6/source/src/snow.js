// Persistent snowpack. Three coupled layers:
//  1. a 768 m snowpack field (depth, canopy load, crust, airborne transport) stepped on the GPU
//  2. two toroidal deformation windows (2 cm and 8 cm texels) that follow the player
//  3. a CPU spatial hash of every imprint, replayed when a window scrolls back over it
import * as THREE from 'three';
import { Pass, PingPong, rt, gpu, clamp, lerp } from './gpu.js';
import { NOISE, FIELDS, U, SNOWW, SNOWRES, WORLD } from './common.js';
import { heightAt } from './terrain-bake.js';

const FU = {}; for (const k of ['tH', 'tSite', 'tSnow', 'tDef0', 'tDef1', 'tNoise', 'uSnowFar', 'uDef0', 'uDef1', 'uWind', 'uWindOff', 'uGust', 'uGustV', 'uTime']) FU[k] = U[k];

// ---- snowpack step --------------------------------------------------------
const PACK = NOISE + FIELDS + /* glsl */`
uniform sampler2D tPrev; uniform float uDt,uRate,uMelt,uT,uAdd,uInit,uSunUp; uniform vec3 uSun; uniform vec4 uBreath;
float surf(vec2 p){ return terrFast(p).r + textureLod(tSite,p/${SNOWW}.+.5,0.).g*8. + textureLod(tPrev,p/${SNOWW}.+.5,0.).r; }
void main(){
  vec2 p=(vUv-.5)*${SNOWW}.; vec4 s=textureLod(tPrev,vUv,0.); vec4 st=textureLod(tSite,vUv,0.); vec4 T=terr(p);
  vec2 e=vec2(2.5,0); vec2 g=vec2(terrFast(p+e).r-terrFast(p-e).r, terrFast(p+e.yx).r-terrFast(p-e.yx).r)/5.; float slope=length(g);
  float hold=slopeHold(slope); float lake=smoothstep(.4,.6,T.g); float swept=smoothstep(.60,.44,textureLod(tNoise,p*.0105+.13,0.).r*.7+textureLod(tNoise,p*.041,0.).r*.3)*lake; // wind-polished ice
  if(uInit>0.){ float b=uInit; s=vec4(b*hold*(1.-.42*st.b)*(1.-.45*st.r)*mix(1.,.5,lake)*(1.-swept)*(.8+.4*textureLod(tNoise,p*.006,0.).r), min(b*1.3,.75), .15+.5*st.r+.15*lake, 0.); }
  vec2 w=uWind.xy; float V=uWind.z*(1.+uWind.w*(gustField(p)*1.6-.4)); vec2 lg=localGust(p); vec2 wv=w*V+lg; V=length(wv); vec2 wd=V>.01?wv/V:w;
  // Winstral-style maximum upwind slope: positive = sheltered in a lee, negative = exposed crest
  float h0=surf(p), sx=-1.; float dist=1.2; for(int i=0;i<9;i++){ sx=max(sx,(surf(p-wd*dist)-h0)/dist); dist*=1.55; }
  float ahead=(surf(p+wd*3.)-h0)/3.; float shelter=smoothstep(.03,.55,sx); float expo=sat(.35-sx*2.2+ahead*.8);
  float canopy=st.b; V*=(1.-.72*canopy)*(1.-.75*shelter);
  // snowfall: canopy intercepts, steep ground sheds, wind redistributes
  float cold=smoothstep(1.8,-.4,uT); float fall=uRate*cold; float d=s.r;
  float acc=fall*(1.-.55*canopy)*hold*(1.-.35*st.r)*mix(1.,.6,lake)*(1.-.80*swept)*(1.-.3*expo*smoothstep(4.,16.,V));
  // saltation threshold rises with crust and warmth (dry about 5-7 m/s near the surface)
  float ut=4.6+5.*s.b+4.*smoothstep(-3.,1.,uT); float q=max(V*V-ut*ut,0.); float avail=smoothstep(.015,.14,d);
  float ero=q*2.2e-5*avail*(.35+expo)*mix(1.,1.5,lake)*(1.+3.*swept)*(1.-.6*st.r);
  // suspended load is advected downwind and drops where the flow slows
  float c=textureLod(tPrev,vUv-wd*min(V*uDt,24.)/${SNOWW}.,0.).a; float dep=c*(1.-.9*swept)*(.10+1.5*shelter+.5*smoothstep(7.,2.,V)+.35*canopy);
  float cN=max(c+(ero-dep)*uDt,0.); cN=min(cN,.12);
  // melt: degree-hour term, direct sun, camp-fire and chimney heat
  vec3 n=normalize(vec3(-g.x,1.,-g.y)); float sun=uSunUp*sat(dot(n,uSun))*(1.-.7*canopy);
  float melt=uMelt*(max(uT,0.)*.00042+smoothstep(-4.,4.,uT)*sun*.0005)+st.a*st.a*.02;
  d+=(acc-ero+min(dep,c/max(uDt,.001)))*uDt - melt*uDt + uAdd*hold*(1.-.42*canopy)*(1.-.45*st.r)*mix(1.,.55,lake)*(1.-swept);
  float cap=2.4*hold; d=min(d,mix(d,cap,sat(uDt*.2))); 
  // slope relaxation keeps drifts at a plausible angle of repose
  float tx=${SNOWW}./${SNOWRES}.; vec2 t1=vec2(1./${SNOWRES}.,0); float nb=0.; 
  for(int k=0;k<4;k++){ vec2 o=k==0?t1:k==1?-t1:k==2?t1.yx:-t1.yx; float dn=textureLod(tPrev,vUv+o,0.).r; float df=dn-s.r; nb+=sign(df)*max(abs(df)-.62*tx,0.); }
  d+=nb*.18; 
  float crust=s.b; float baseC=.12+.5*st.r+.12*lake; crust+=(q*.0006*(1.-crust)+smoothstep(-.5,1.5,uT)*.02-acc*26.*(crust-.04)+(baseC-crust)*.0015)*uDt;
  // snow load on branches, roofs and rocks: builds with snowfall, sheds with gusts and thaw
  float load=s.g; load+=(fall*1.25*(1.-load*.72))*uDt; float shed=smoothstep(9.,24.,V+length(lg)*1.6)*(.012+.05*load)+smoothstep(0.,4.,uT)*uMelt*.02+uSunUp*smoothstep(-6.,2.,uT)*uMelt*.0012; load-=shed*uDt*step(.0,load); load+=uAdd*.7;
  o=vec4(clamp(d,0.,2.6),clamp(load,0.,1.),sat(crust),cN);
}`;

// ---- deformation window step ----------------------------------------------
const DEFSTEP = NOISE + FIELDS + /* glsl */`
uniform sampler2D tPrev; uniform vec4 uW, uOld; uniform float uDt,uFill,uSeed,uMeltK,uDith; uniform vec4 uBr, uBr2; // brush: xy pos, z radius, w strength ; mode
void main(){
  vec2 c=vUv*uW.z; vec2 p=c+floor((uW.xy-c)/uW.z+.5)*uW.z; // world position of this toroidal texel
  vec2 od=abs(p-uOld.xy); if(max(od.x,od.y)>uOld.z*.5||uOld.w<.5){ o=vec4(0); return; }
  vec4 s=textureLod(tPrev,vUv,0.); float t=1./uW.w, tx=uW.z*t;
  vec4 a=textureLod(tPrev,vUv+vec2(t,0),0.),b=textureLod(tPrev,vUv-vec2(t,0),0.),d=textureLod(tPrev,vUv+vec2(0,t),0.),e=textureLod(tPrev,vUv-vec2(0,t),0.);
  float loose=1.-.8*sat(-s.g);
  // loose walls slump past the angle of repose, packed walls stand
  float lim=mix(3.4,1.15,loose)*tx; float dr=0.; vec4 nr=vec4(a.r,b.r,d.r,e.r)-s.r; vec4 ex=sign(nr)*max(abs(nr)-lim,0.); dr=dot(ex,vec4(1.));
  float k=uFill*uDt; float wsm=.12*sat(uFill*28.*uDt);
  float r=s.r+dr*.10*sat(uDt*2.5*loose); r+=(a.r+b.r+d.r+e.r-4.*s.r)*wsm*.25;
  float exp1=exp(-k); r*=exp1; float A=s.a*exp(-k*1.5)*exp(-uMeltK*uDt); A+=(a.a+b.a+d.a+e.a-4.*s.a)*(.02*sat(uDt*2.)+wsm*.25);
  float G=s.g*exp(-k*1.7); float B=s.b*exp(-k*2.);
  if(uBr.w>0.){ float q=length(p-uBr.xy)/uBr.z; float f=exp(-q*q*2.6)*step(q,1.6); float am=uBr.w*f; float n=.75+.5*textureLod(tNoise,p*1.7,0.).g; int m=int(uBr2.x);
    if(m==0){ float da=min(A,am*n); A-=da; r-=(am*n-da); G=min(G,-.25*f); }
    else if(m==1){ float fr=min(-r,am*n); r+=fr; A+=(am*n-fr); G*=1.-.3*f; }
    else if(m==2){ float av=(a.r+b.r+d.r+e.r)*.25, aa=(a.a+b.a+d.a+e.a)*.25; r=mix(r,av,sat(f*1.5)); A=mix(A,aa,sat(f*1.5)); r*=1.-am*1.2; A*=1.-am*1.2; }
    else if(m==3){ r-=am*.55*n; G=min(G,-sat(f*1.4)); } }
  float dith=(h21(gl_FragCoord.xy+uSeed)-.5)*.00035*uDith; if(abs(r)>.0006) r+=dith; if(A>.0006) A+=dith;
  o=vec4(clamp(r,-2.6,0.),clamp(G,-1.,0.),clamp(B,-1.,0.),clamp(A,0.,1.4));
}`;

// ---- imprints -------------------------------------------------------------
const STAMPV = /* glsl */`precision highp float; precision highp int;
in vec3 position; in vec4 aA, aB; uniform vec4 uW; uniform vec4 uTile; out vec2 vL; out vec2 vW; flat out vec4 vA,vB;
void main(){ float c=cos(aA.w),s=sin(aA.w); vec2 l=position.xy*aB.x; vec2 w=vec2(l.x*c+l.y*s,-l.x*s+l.y*c)+aA.xy; vL=l; vW=w; vA=aA; vB=aB;
  vec2 q=(w-(floor(aA.xy/uW.z)+uTile.xy)*uW.z)/uW.z; gl_Position=vec4(q*2.-1.,0.,1.); }`;
const STAMPF = /* glsl */`precision highp float; precision highp int; precision highp sampler2D;
in vec2 vL; in vec2 vW; flat in vec4 vA,vB; uniform vec4 uW,uOld; uniform sampler2D tNoise; layout(location=0) out vec4 o;
float ell(vec2 p,vec2 r){ float k=length(p/r); return (k-1.)*min(r.x,r.y); }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
void main(){
  vec2 rel=abs(vW-uW.xy); if(max(rel.x,rel.y)>uW.z*.5) discard;
  int kind=int(vB.y+.5); float dep=vA.z, side=vB.z, f=vB.w; 
  if(kind>=8){ kind-=8; vec2 od=abs(vW-uOld.xy); if(max(od.x,od.y)<uOld.z*.5-uW.z/uW.w) discard; }
  float n=texture(tNoise,vW*1.3).g, n2=texture(tNoise,vW*5.7+.3).g; float carve=0.,comp=0.,rim=0.,B=0.;
  if(kind==0){ // boot: heel and forefoot lobes, instep waist, lugs, slumped collar, pushed-up rim
    vec2 p=vec2(vL.x*side,vL.y); float sd=smin(ell(p-vec2(.004,-.088),vec2(.039,.052)),ell(p-vec2(-.006+p.y*.05,.052),vec2(.052,.098)),.05);
    float w=.012+dep*.16; float in0=1.-smoothstep(-.006,w*(.7+.6*n),sd); float sole=1.-smoothstep(-.012,.004,sd);
    float lug=sole*smoothstep(.25,.75,.5+.5*sin(vL.y*190.+cos(p.x*60.)*.9))*smoothstep(.006,.0,abs(abs(p.x)-.03)-.02)*.009;
    float toe=smoothstep(-.1,.15,vL.y)*.018*min(dep*6.,1.); carve=-(dep+toe-lug)*in0; comp=-in0;
    float rr=sd-w-.022-dep*.05; rim=exp(-rr*rr/(.0011+dep*dep*.02))*(.012+dep*.21)*(.35+1.3*n)*(.8+.6*n2)*(1.+.8*smoothstep(-.05,.3,vL.y)); rim*=smoothstep(-.02,.05,sd);
  } else if(kind==1){ // furrow left by a shin or a dragged boot
    float L=vB.x*.72; vec2 p=vec2(vL.x,vL.y-clamp(vL.y,-L*.6,L*.6)); float d=length(p); float w=.055+dep*.22; float q=d/w; carve=-dep*exp(-q*q*1.4)*(.85+.3*n); comp=-.35*exp(-q*q);
    float rr=(d-w*1.75)/(w*.7); rim=dep*.16*exp(-rr*rr)*(.3+1.4*n);
  } else if(kind==2){ // broad press or crater (landing, rolling, falling snow clumps)
    float R=vB.x*.5; float q=length(vL)/R*(.86+.3*n); carve=-dep*smoothstep(1.,.35,q); comp=-.7*smoothstep(1.,.5,q); float rr=(q-1.18)/.26; rim=dep*.38*exp(-rr*rr)*(.3+1.4*n2);
  } else if(kind==3){ float R=vB.x*.62; float q=length(vL)/R; rim=dep*exp(-q*q*2.6)*step(q,1.5); }
  o=vec4(carve*f,comp*f,B,rim*f);
}`;

const PROBEN = 64;
const PROBE = NOISE + FIELDS + /* glsl */`uniform sampler2D tPos; void main(){ vec2 p=texelFetch(tPos,ivec2(gl_FragCoord.xy),0).xy; vec4 g=snowG(p), d=defAt(p); float dep=max(snowDepthRaw(p,g,d,1.),0.); o=vec4(dep, g.b, defH(d), g.a); }`;

export class Snow {
  constructor() {
    const F = { type: THREE.FloatType }; // slow refill is far below half-float precision, so the windows are 32-bit wherever they can be blended
    const fb = !!gpu.r.getContext().getExtension('EXT_float_blend');
    this.pack = new PingPong(SNOWRES, SNOWRES, F);
    this.uP = { ...FU, tPrev: { value: null }, uDt: { value: 0 }, uRate: { value: 0 }, uMelt: { value: 1 }, uT: { value: -5 }, uAdd: { value: 0 }, uInit: { value: 0 }, uSun: U.uSunDir, uSunUp: { value: 0 }, uBreath: { value: new THREE.Vector4() } };
    this.packPass = new Pass(PACK, this.uP);
    this.win = [U.uDef0, U.uDef1].map((u, i) => ({
      pp: new PingPong(u.value.w, u.value.w, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, type: fb ? THREE.FloatType : THREE.HalfFloatType }), u, tex: i ? U.tDef1 : U.tDef0, old: new THREE.Vector4(0, 0, u.value.z, 0), snap: i ? 16 : 4, acc: 0,
    }));
    this.uD = { ...FU, tPrev: { value: null }, uW: { value: null }, uOld: { value: null }, uDt: { value: 0 }, uFill: { value: 0 }, uSeed: { value: 0 }, uDith: { value: 0 }, uMeltK: { value: 0 }, uBr: { value: new THREE.Vector4() }, uBr2: { value: new THREE.Vector4() } };
    this.uD.uDith.value = fb ? 0 : 1; this.defPass = new Pass(DEFSTEP, this.uD);
    // instanced imprint quads, min/max blended so order never matters
    this.MAX = 2048; this.bufA = new Float32Array(this.MAX * 4); this.bufB = new Float32Array(this.MAX * 4);
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setAttribute('aA', this.atA = new THREE.InstancedBufferAttribute(this.bufA, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aB', this.atB = new THREE.InstancedBufferAttribute(this.bufB, 4).setUsage(THREE.DynamicDrawUsage));
    this.uS = { uW: { value: null }, uOld: { value: null }, tNoise: U.tNoise, uTile: { value: new THREE.Vector4() } };
    const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: STAMPV, fragmentShader: STAMPF, uniforms: this.uS, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendEquationAlpha: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    this.sMesh = new THREE.Mesh(g, m); this.sMesh.frustumCulled = false; this.sScene = new THREE.Scene(); this.sScene.add(this.sMesh); this.cam = new THREE.Camera();
    this.hash = new Map(); this.count = 0; this.order = []; this.queue = []; this.clock = 0; this.CELL = 8; this.LIMIT = 60000;
    this.posData = new Float32Array(PROBEN * 4); this.posTex = new THREE.DataTexture(this.posData, PROBEN, 1, THREE.RGBAFormat, THREE.FloatType);
    this.probeRT = rt(PROBEN, 1, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.probePass = new Pass(PROBE, { ...FU, tPos: { value: this.posTex } }); this.probeOut = new Float32Array(PROBEN * 4).fill(.5); this.probeBusy = false; this.nProbe = 0;
    this.brush = null; this.tick = 0; this.far = U.uSnowFar.value; this.base = .55; this.pendingAdd = 0;
    // small average read-back drives the panel's depth read-out
    this.avgRT = rt(1, 1, { type: THREE.FloatType }); this.avgPass = new Pass(NOISE + `uniform sampler2D tPrev,tSite; void main(){ vec3 s=vec3(0); float n=0.; for(int i=0;i<256;i++){ vec2 q=h22(vec2(i,7))*.55+.22; float w=1.-textureLod(tSite,q,0.).r; s+=textureLod(tPrev,q,0.).rgb*w; n+=w; } o=vec4(s/n,1.); }`, { tPrev: this.uP.tPrev, tSite: U.tSite });
    this.avg = [.5, .5, .2]; this.avgOut = new Float32Array(4); this.avgBusy = false; this.avgT = 0;
  }
  setPack() { U.tSnow.value = this.pack.read.texture; }
  init(depth) {
    this.base = depth; this.far.set(depth, Math.min(depth * 1.3, .75), .2, 0); this.uP.uInit.value = depth; this._pack(0); this.uP.uInit.value = 0;
    // spin up wind so drifts already sit in the lee of cabins, trees and ridges
    const w = U.uWind.value, sv = w.clone(); const T = this.uP.uT.value; this.uP.uT.value = -8; this.uP.uRate.value = .0006;
    for (let i = 0; i < 150; i++) { w.z = 10; w.w = .3; this._pack(.55); }
    this.uP.uRate.value = 0; this.uP.uT.value = T; w.copy(sv);
  }
  reset(depth) { this.hash.clear(); this.order.length = 0; this.count = 0; this.queue.length = 0; for (const w of this.win) w.old.w = 0; this.init(depth); }
  _pack(dt) { this.uP.tPrev.value = this.pack.read.texture; U.tSnow.value = this.pack.read.texture; this.uP.uDt.value = dt; this.packPass.render(this.pack.write); this.pack.swap(); this.setPack(); }
  /** kind: 0 boot, 1 furrow, 2 press/crater, 3 mound. size = half extent of the quad in metres. */
  imprint(x, z, depth, yaw, kind, size, side = 1, strength = 1) {
    if (depth < .004) return;
    const s = { x, z, d: depth, yaw, k: kind, r: size, side, f: strength, t: this.clock };
    this.queue.push(s); const key = Math.floor(x / this.CELL) + ',' + Math.floor(z / this.CELL); let c = this.hash.get(key); if (!c) this.hash.set(key, c = []); c.push(s); this.order.push(key); this.count++;
    if (this.count > this.LIMIT) { const k = this.order.shift(), cc = this.hash.get(k); if (cc) { cc.shift(); if (!cc.length) this.hash.delete(k); } this.count--; }
  }
  query(cx, cz, half, fn) { const C = this.CELL; for (let j = Math.floor((cz - half) / C); j <= Math.floor((cz + half) / C); j++) for (let i = Math.floor((cx - half) / C); i <= Math.floor((cx + half) / C); i++) { const c = this.hash.get(i + ',' + j); if (c) for (const s of c) fn(s); } }
  _draw(w, list, replay) {
    for (let o = 0; o < list.length; o += this.MAX) {
      const n = Math.min(this.MAX, list.length - o);
      for (let i = 0; i < n; i++) { const s = list[o + i], f = s.f * (replay ? Math.exp(-(this.clock - s.t)) : 1); this.bufA.set([s.x, s.z, s.d, s.yaw], i * 4); this.bufB.set([s.r, s.k + (replay ? 8 : 0), s.side, f], i * 4); }
      this.atA.needsUpdate = this.atB.needsUpdate = true; this.sMesh.geometry.instanceCount = n;
      gpu.r.setRenderTarget(w.pp.read); const ac = gpu.r.autoClear; gpu.r.autoClear = false; const half = w.u.value.z / 2;
      for (let ty = -1; ty <= 1; ty++) for (let tx = -1; tx <= 1; tx++) { // imprints crossing the toroidal seam draw in both tiles
        if (tx || ty) { let need = false; for (let i = 0; i < n && !need; i++) { const s = list[o + i], fx = s.x / (half * 2) - Math.floor(s.x / (half * 2)), fz = s.z / (half * 2) - Math.floor(s.z / (half * 2)), m = s.r * 1.5 / (half * 2); if ((tx < 0 ? fx < m : tx > 0 ? fx > 1 - m : true) && (ty < 0 ? fz < m : ty > 0 ? fz > 1 - m : true)) need = true; } if (!need) continue; }
        this.uS.uTile.value.set(tx, ty, 0, 0); this.sMesh.material.uniformsNeedUpdate = true; gpu.r.render(this.sScene, this.cam);
      }
      gpu.r.autoClear = ac;
    }
  }
  update(dt, focus, env) {
    // dt is simulated seconds
    const P = this.uP; P.uRate.value = env.rate; P.uMelt.value = env.melt; P.uT.value = env.temp; P.uSunUp.value = env.sun; this.tick += dt;
    const fallCold = env.rate * clamp((1.8 - env.temp) / 2.2, 0, 1), V = U.uWind.value.z;
    if (this.tick > .1 || this.pendingAdd) { let left = Math.min(this.tick, 6); const n = Math.min(4, Math.ceil(left / .8)); for (let i = 0; i < n; i++) { P.uAdd.value = i ? 0 : this.pendingAdd; this._pack(left / n); }
      const f = this.far, d = left; f.x = clamp(f.x + (fallCold - env.melt * (Math.max(env.temp, 0) * .00042 + env.sun * .00012 * clamp((env.temp + 4) / 8, 0, 1))) * d + this.pendingAdd, 0, 2.4); f.y = clamp(f.y + (fallCold * 1.25 * (1 - f.y * .72) - (clamp((V - 9) / 15, 0, 1) * (.012 + .05 * f.y) + clamp(env.temp / 4, 0, 1) * env.melt * .02)) * d + this.pendingAdd * .7, 0, 1); f.z = clamp(f.z + (clamp((env.temp + .5) / 2, 0, 1) * .02 - fallCold * 26 * (f.z - .04)) * d, 0, 1); f.w = 0; this.pendingAdd = 0; this.tick = 0; }
    const fill = fallCold * 5.5 * (1 + V * .09) + clamp((V - 6) / 14, 0, 1) * .010 * clamp((0 - env.temp) / 2 + .3, 0, 1) + Math.max(env.temp, 0) * env.melt * .0012 + .00004; this.fill = fill; this.clock += fill * dt;
    const D = this.uD; D.uFill.value = fill; D.uMeltK.value = Math.max(env.temp, 0) * env.melt * .002;
    this.win.forEach((w, i) => {
      w.acc += dt; const c = w.u.value, nx = Math.round(focus.x / w.snap) * w.snap, nz = Math.round(focus.z / w.snap) * w.snap, moved = nx !== c.x || nz !== c.y || w.old.w < .5, br = this.brush && this.brush.w > 0;
      if (moved || br || w.acc > (i ? .12 : .03)) {
        const old = D.uOld.value = w.old.clone(); c.x = nx; c.y = nz; D.uW.value = c; D.uDt.value = Math.min(w.acc, 4); D.uSeed.value = Math.random() * 999; D.tPrev.value = w.pp.read.texture;
        if (br) { D.uBr.value.copy(this.brush); D.uBr2.value.x = this.brushMode; } else D.uBr.value.w = 0;
        this.defPass.render(w.pp.write); w.pp.swap(); w.acc = 0;
        if (moved) { const L = []; this.query(nx, nz, c.z / 2 + 1, s => { if (this.clock - s.t < 5 && (old.w < .5 || Math.max(Math.abs(s.x - old.x), Math.abs(s.z - old.y)) > old.z / 2 - s.r * 1.5)) L.push(s); }); if (L.length) { this.uS.uW.value = c; this.uS.uOld.value = old.w < .5 ? new THREE.Vector4(1e9, 1e9, 1, 0) : old; this._draw(w, L, true); } }
        w.old.set(nx, nz, c.z, 1);
      }
      if (this.queue.length) { this.uS.uW.value = c; this.uS.uOld.value = w.old; this._draw(w, this.queue, false); }
      w.tex.value = w.pp.read.texture;
    });
    this.queue.length = 0; if (this.brush) this.brush.w = 0;
    // asynchronous depth probes for feet, props and the cursor
    if (!this.probeBusy && this.nProbe) { this.posTex.needsUpdate = true; this.probePass.render(this.probeRT); this.probeBusy = true; gpu.r.readRenderTargetPixelsAsync(this.probeRT, 0, 0, PROBEN, 1, this.probeOut).then(() => { this.probeBusy = false; }, () => { this.probeBusy = false; }); }
    this.avgT += dt; if (!this.avgBusy && (this.avgT += 1) > 20) { this.avgT = 0; this.uP.tPrev.value = this.pack.read.texture; this.avgPass.render(this.avgRT); this.avgBusy = true; gpu.r.readRenderTargetPixelsAsync(this.avgRT, 0, 0, 1, 1, this.avgOut).then(() => { this.avg = [...this.avgOut]; this.avgBusy = false; }, () => { this.avgBusy = false; }); }
  }
  /** Register probe slot i at x,z; returns last known {depth, crust, def, transport}. */
  probe(i, x, z) { this.posData[i * 4] = x; this.posData[i * 4 + 1] = z; this.nProbe = Math.max(this.nProbe, i + 1); const o = this.probeOut, k = i * 4; return { depth: o[k], crust: o[k + 1], def: o[k + 2], tr: o[k + 3] }; }
}
