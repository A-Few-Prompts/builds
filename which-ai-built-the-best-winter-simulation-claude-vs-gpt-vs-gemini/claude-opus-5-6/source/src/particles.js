// GPU particle systems: persistent-state snowfall + saltation, and a pooled powder/smoke/ember/breath emitter.
import * as THREE from 'three';
import { Pass, rt, gpu } from './gpu.js';
import { NOISE, FIELDS, LIGHT, U } from './common.js';

const VS = 'precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;\n';
const CURL = /* glsl */`vec3 turb(vec3 p,float t){ vec2 a=textureLod(tNoise,p.xz*.021+vec2(t*.013,p.y*.017),0.).rg, b=textureLod(tNoise,p.zy*.027+vec2(-t*.017,p.x*.011),0.).rg, c=textureLod(tNoise,p.xz*.094+vec2(p.y*.05,t*.05),0.).rg; return vec3(a.r-.5,(b.r-.5)*.7,a.g-.5)*2.4+vec3(c.r-.5,b.g-.5,c.g-.5)*1.3; }`;
const FALLSIM = NOISE + FIELDS + CURL + /* glsl */`
layout(location=0) out vec4 oP; layout(location=1) out vec4 oV; uniform sampler2D tP,tV; uniform float uDt,uSalt,uSeed; uniform vec3 uC,uBox; uniform float uInit;
void main(){ vec2 id=gl_FragCoord.xy; vec4 P=textureLod(tP,vUv,0.),V=textureLod(tV,vUv,0.); vec3 r=h23(id); bool salt=vUv.y>uSalt; vec3 box=salt?vec3(uBox.x*1.25,1.,uBox.z*1.25):uBox; vec3 lo=uC-box*.5;
  if(uInit>.5){ P=vec4(lo+r*box,r.x); V=vec4(0,-1,0,0); if(salt) P.y=r.y; }
  vec2 w=windAt(P.xz);
  if(!salt){ vec3 T=turb(P.xyz,uTime); float sp=length(w); vec3 tg=vec3(w.x,-(.75+.9*r.z),w.y)*vec3(1.05,1.,1.05)+T*(.35+sp*.16); V.xyz+=(tg-V.xyz)*(1.-exp(-uDt*(2.2+r.y*2.))); P.xyz+=V.xyz*uDt; float g=terrFast(P.xz).r+max(snowG(P.xz).r,0.); if(P.y<g) { P.y+=box.y*(.55+.45*h21(id+uSeed)); P.xz+=(h22(id+uSeed*3.)-.5)*9.; } }
  else { // saltating grains hop within the first metre above the pack; y stores height above the surface
    float sp=length(w); vec3 T=turb(vec3(P.x,0.,P.z)*2.3,uTime*2.); vec2 tg=w*(.55+.5*r.x)*(.45+.55*sat(P.y*2.))+T.xz*(.3+sp*.10); V.xz+=(tg-V.xz)*(1.-exp(-uDt*5.)); V.y+=(-3.2*uDt*(1.+r.z))+T.y*sp*.12*uDt*8.; P.xz+=V.xz*uDt; P.y+=V.y*uDt; if(P.y<0.){ P.y=0.; float k=h21(id+uSeed); V.y=(.35+k*k*2.4)*sat(sp/11.); } P.y=min(P.y,3.); }
  P.x=lo.x+mod(P.x-lo.x,box.x); P.z=lo.z+mod(P.z-lo.z,box.z); if(!salt) P.y=lo.y+mod(P.y-lo.y,box.y); oP=P; oV=V; }`;
const LIT = NOISE + FIELDS + LIGHT;
const FALLV = VS + LIT + /* glsl */`
in vec3 position; uniform mat4 viewMatrix2,proj2; uniform sampler2D tP,tV; uniform ivec2 uSz; uniform float uAmt,uSalt,uShut,uTransport,uPx; uniform vec3 uCamV,uC,uBox; out vec2 vQ; out vec4 vC; out float vZ; out float vNear;
void main(){ int id=gl_InstanceID; ivec2 t=ivec2(id%uSz.x,id/uSz.x); vec4 P=texelFetch(tP,t,0),V=texelFetch(tV,t,0); float fy=(float(t.y)+.5)/float(uSz.y); bool salt=fy>uSalt; float rnd=h21(vec2(t)+3.); vec3 p=P.xyz; float al=1.; float sz=.0055+.0075*pow(h21(vec2(t)+7.),2.);
  if(salt){ vec4 G=snowG(p.xz); float g=terrFast(p.xz).r; vec4 TT=terr(p.xz); g=TT.r+max(snowDepthRaw(p.xz,G,defAt(p.xz),1.),0.); vec2 w=windAt(p.xz); float s=length(w); al=smoothstep(4.8+4.*G.b,11.5,s)*smoothstep(.01,.08,G.r)*(1.-smoothstep(-1.5,1.5,uTemp)); al*=sat(1.2-P.y*.45); p.y=g+P.y*.55+.01; sz*=.62; }
  else { al=step(fy/uSalt+rnd*.02,uAmt)*sat(uAmt*20.); }
  vec3 cc=p-uCam; float d=length(cc); vec3 e=abs(p-uC)/(uBox*.5); al*=1.-smoothstep(.8,1.,max(e.x,e.z)); al*=smoothstep(.25,.7,d);
  if(al<=.003){ gl_Position=vec4(2,2,2,1); return; }
  vec4 a=proj2*viewMatrix2*vec4(p,1.), b=proj2*viewMatrix2*vec4(p-(V.xyz-uCamV)*uShut,1.); vec2 sa=a.xy/a.w, sb=b.w>.05?b.xy/b.w:sa; vec2 as=vec2(proj2[1][1]/proj2[0][0],1.); vec2 dl=(sa-sb)*as; float L=length(dl); vec2 dir=L>1e-5?dl/L:vec2(0,1); L=min(L,.075); float R=max(sz*proj2[1][1]/a.w,uPx*.62); float cov=pow(min(1.,sz*proj2[1][1]/a.w/(uPx*.62)),1.4); al*=max(cov,.30)*pow(R/(R+L*.45),.55); 
  vec2 q=position.xy; vec2 o=dir*(q.y*R+(q.y>0.?0.:-L))+vec2(-dir.y,dir.x)*q.x*R; gl_Position=vec4((sa+o/as)*a.w,a.zw); vQ=q; vZ=a.w; vNear=smoothstep(3.,1.,d);
  vec3 Vd=-cc/d; float c=dot(-Vd,uKeyDir); float sh=terrainSun(p)*cloudSun(p); if(sh>.01) sh*=csm(p,vec3(0,1,0),rnd*6.); vec3 col=ambient(vec3(0,1,0))*1.05/PI+ambient(-Vd)*.45/PI+uKeyCol*sh*(.16+.55*pow(max(c,0.),6.)); 
  for(int i=0;i<8;i++){ vec4 lp=uLP[i]; if(lp.w<=0.) continue; vec3 dd=lp.xyz-p; float r2=dot(dd,dd); float w=sat(1.-r2/(lp.w*lp.w)); col+=uLC[i].rgb*w*w/(r2+.4)*.35; }
  float flash=pow(h21(vec2(t)+floor(uTime*9.+rnd*9.)),60.); col+=uKeyCol*sh*flash*2.; vC=vec4(col,al*.95); }`;
const FALLF = `precision highp float; in vec2 vQ; in vec4 vC; in float vZ,vNear; uniform sampler2D tDepth; uniform vec2 uRes2; uniform vec2 uNF; layout(location=0) out vec4 o; void main(){ float r=length(vQ); float a=smoothstep(1.,.25,r); float an=atan(vQ.y,vQ.x); a*=mix(1.,smoothstep(1.,.55,r/(.62+.38*abs(cos(an*3.)))),vNear*.8); float z=texture(tDepth,gl_FragCoord.xy/uRes2).r; float ze=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)); if(ze<vZ) discard; a*=vC.a; o=vec4(vC.rgb*a,a); }`;

const CMD = 24;
const PSIM = NOISE + FIELDS + CURL + /* glsl */`
layout(location=0) out vec4 oP; layout(location=1) out vec4 oV; uniform sampler2D tP,tV; uniform float uDt,uSeed; uniform vec4 uA[${CMD}],uB[${CMD}],uK[${CMD}]; uniform int uNC; uniform ivec2 uSz;
// V.w packs type + life fraction seed ; P.w = age (0..1), <0 or >=1 dead
void main(){ ivec2 px=ivec2(gl_FragCoord.xy); float id=float(px.y*uSz.x+px.x); vec4 P=texelFetch(tP,px,0),V=texelFetch(tV,px,0); 
  for(int i=0;i<uNC;i++){ float st=uK[i].x,n=uK[i].y; float rel=mod(id-st,float(uSz.x*uSz.y)); if(rel<n){ vec3 r=h23(vec2(id,uSeed)),q=h23(vec2(uSeed+3.,id)); float a=r.x*6.283,z=r.y*2.-1.; vec3 d=vec3(cos(a)*sqrt(1.-z*z),z,sin(a)*sqrt(1.-z*z)); P=vec4(uA[i].xyz+d*uA[i].w*pow(r.z,.4),.0001); V=vec4(uB[i].xyz*(.45+.8*q.x)+vec3(d.x,abs(d.y)*.8,d.z)*uB[i].w*(.3+.9*q.y),uK[i].z+min(uK[i].w*(.6+.7*q.z)/20.,.98)); } }
  if(P.w>0.&&P.w<1.){ float ty=floor(V.w), life=fract(V.w)*20.; P.w+=uDt/life; vec2 w=windAt(P.xz); vec3 T=turb(P.xyz*1.6,uTime*1.4); float g=terrFast(P.xz).r+max(snowG(P.xz).r,0.); float ab=sat((P.y-g)*1.2+.25); vec3 air=vec3(w.x,0.,w.y)*ab;
    if(ty<.5){ V.xyz+=((air*.8-V.xyz)*vec3(1.6,.55,1.6)+vec3(0,-6.2,0))*uDt; if(P.y<g+.005){ P.y=g+.005; V.xyz*=.2; P.w+=uDt*2.; } }
    else if(ty<1.5){ V.xyz+=((air*.75+T*.45+vec3(0,-.34,0))-V.xyz)*(1.-exp(-uDt*3.2)); P.y=max(P.y,g+.03); }
    else if(ty<2.5){ V.xyz+=((air*.7+T*(.3+.05*length(w))+vec3(0,1.25*(1.-P.w)+.15,0))-V.xyz)*(1.-exp(-uDt*1.5)); }
    else if(ty<3.5){ V.xyz+=((air*.8+T*1.5+vec3(0,1.6,0))-V.xyz)*(1.-exp(-uDt*1.8)); }
    else if(ty<4.5){ V.xyz+=((air*.8+T*.15+vec3(0,.16,0))-V.xyz)*(1.-exp(-uDt*2.6)); }
    else { V.xyz+=((vec3(w.x,0.,w.y)*.85+T*(.4+.05*length(w))+vec3(0,-.25,0))-V.xyz)*(1.-exp(-uDt*2.4)); P.y=max(P.y,g+.05); }
    P.xyz+=V.xyz*uDt; }
  oP=P; oV=V; }`;
const PV = VS + LIT + /* glsl */`
in vec3 position; uniform mat4 viewMatrix2,proj2; uniform sampler2D tP,tV; uniform ivec2 uSz; uniform float uPx; out vec2 vQ; out vec4 vC; out float vZ; flat out vec3 vR; flat out float vTy; out float vS;
void main(){ int id=gl_InstanceID; ivec2 t=ivec2(id%uSz.x,id/uSz.x); vec4 P=texelFetch(tP,t,0); if(P.w<=0.||P.w>=1.){ gl_Position=vec4(2,2,2,1); return; } vec4 V=texelFetch(tV,t,0); float ty=floor(V.w),a=P.w; vec3 r=h23(vec2(t)+11.); vec3 p=P.xyz; float sz,al;
  if(ty<.5){ sz=.0035+.0075*r.x*r.x; al=1.-a*a; } else if(ty<1.5){ sz=(.07+.42*sqrt(a))*(.5+.9*r.x); al=.34*pow(1.-a,1.7)*smoothstep(0.,.05,a); } else if(ty<2.5){ sz=(.16+1.9*pow(a,.7))*(.6+.7*r.x); al=.22*pow(1.-a,1.5)*smoothstep(0.,.05,a); } else if(ty<3.5){ sz=.008+.008*r.x; al=1.-a; } else if(ty<4.5){ sz=(.03+.34*sqrt(a))*(.6+.8*r.x); al=.055*(1.-a)*(1.-a)*smoothstep(0.,.10,a); } else { sz=(.35+1.5*sqrt(a))*(.5+.9*r.x); al=.13*(1.-a)*smoothstep(0.,.15,a); }
  vec3 cc=p-uCam; float d=length(cc); vec4 c=proj2*viewMatrix2*vec4(p,1.); float R=max(sz*proj2[1][1]/c.w,uPx*.6); al*=min(1.,sz*proj2[1][1]/c.w/(uPx*.6)); if(ty>.5&&ty<2.5||ty>3.5) al*=smoothstep(.2,1.3,d); vec2 as=vec2(proj2[1][1]/proj2[0][0],1.); float an=r.y*6.28+a*(r.z-.5)*2.; vec2 q=position.xy; vec2 o=mat2(cos(an),sin(an),-sin(an),cos(an))*q*R; gl_Position=vec4(c.xy+o/as*c.w,c.zw); vQ=q; vZ=c.w; vR=r; vTy=ty; vS=sz;
  vec3 Vd=-cc/d; float m=dot(-Vd,uKeyDir); float sh=terrainSun(p)*cloudSun(p); if(sh>.01) sh*=csm(p,vec3(0,1,0),r.x*6.); vec3 L=ambient(vec3(0,1,0))*.6/PI+ambient(-Vd)*.3/PI+uKeyCol*sh*(.14+.30*pow(max(m,0.),5.)); for(int i=0;i<8;i++){ vec4 lp=uLP[i]; if(lp.w<=0.) continue; vec3 dd=lp.xyz-p; float r2=dot(dd,dd); float w=sat(1.-r2/(lp.w*lp.w)); L+=uLC[i].rgb*w*w/(r2+1.2)*(ty>1.5&&ty<2.5?.035:.11); }
  if(ty>1.5&&ty<2.5) L*=vec3(.62,.63,.66); if(ty>2.5&&ty<3.5) L=vec3(1.,.33,.06)*14.*(1.-a)*(.5+.5*sin(uTime*20.+r.x*50.)); vC=vec4(L,al); }`;
const PF = `precision highp float; in vec2 vQ; in vec4 vC; in float vZ,vS; flat in vec3 vR; flat in float vTy; uniform sampler2D tDepth,tNoise; uniform vec2 uRes2,uNF; layout(location=0) out vec4 o; void main(){ float r=length(vQ); if(r>1.) discard; float a=smoothstep(1.,.2,r); if(vTy>.5&&(vTy<2.5||vTy>3.5)){ float n=texture(tNoise,vQ*.13+vR.xy).r,m=texture(tNoise,vQ*.4+vR.yz).r; a=smoothstep(1.,.0,r)*smoothstep(.32,.72,n*.7+m*.4+.18*(1.-r)); } float z=texture(tDepth,gl_FragCoord.xy/uRes2).r; float ze=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)); a*=vTy<.5?step(vZ,ze+.01):clamp((ze-vZ)/(vS*.7+.01),0.,1.); a*=vC.a; if(a<.002) discard; o=vec4(vC.rgb*a,vTy>2.5&&vTy<3.5?0.:a); }`;

const quad = n => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; return g; };
const pick = (...k) => Object.fromEntries(k.map(x => [x, U[x]])); const ALL = Object.keys(U).filter(k => !['tRefl', 'tClouds', 'tTrans'].includes(k)); const FU = pick('tH', 'tSite', 'tSnow', 'tDef0', 'tDef1', 'tNoise', 'uSnowFar', 'uDef0', 'uDef1', 'uWind', 'uWindOff', 'uGust', 'uGustV', 'uTime');
const mrt = (w, h) => rt(w, h, { count: 2, type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });

export class Particles {
  constructor(depth) {
    this.view = { value: new THREE.Matrix4() }; this.proj = { value: new THREE.Matrix4() }; this.res = { value: new THREE.Vector2(1, 1) }; this.nf = { value: new THREE.Vector2(.1, 9000) }; this.px = { value: .002 }; this.depth = { value: null };
    this.C = { value: new THREE.Vector3() }; this.box = { value: new THREE.Vector3(46, 26, 46) }; this.camV = { value: new THREE.Vector3() }; this.amt = { value: 0 }; this.shut = { value: .02 }; this.salt = { value: .72 }; this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; this.cam = new THREE.Camera();
    const blend = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide };
    const shared = { ...pick(...ALL), viewMatrix2: this.view, proj2: this.proj, uRes2: this.res, uNF: this.nf, uPx: this.px, tDepth: this.depth };
    this.fU = { ...shared, tP: { value: null }, tV: { value: null }, uSz: { value: new THREE.Vector2() }, uAmt: this.amt, uSalt: this.salt, uShut: this.shut, uCamV: this.camV, uC: this.C, uBox: this.box };
    this.fall = new THREE.Mesh(quad(1), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FALLV, fragmentShader: FALLF, uniforms: this.fU, ...blend })); this.fall.frustumCulled = false;
    this.fs = new Pass(FALLSIM, { ...FU, tP: { value: null }, tV: { value: null }, uDt: { value: 0 }, uSalt: this.salt, uSeed: { value: 0 }, uC: this.C, uBox: this.box, uInit: { value: 1 } }, { outs: true });
    this.PW = 256; this.PH = 128; this.head = 0; this.pa = mrt(256, 128); this.pb = mrt(256, 128); this.cmd = []; const arr = () => ({ value: Array.from({ length: CMD }, () => new THREE.Vector4()) });
    this.ps = new Pass(PSIM, { ...FU, tP: { value: null }, tV: { value: null }, uDt: { value: 0 }, uSeed: { value: 0 }, uA: arr(), uB: arr(), uK: arr(), uNC: { value: 0 }, uSz: { value: new THREE.Vector2(256, 128) } }, { outs: true });
    this.pU = { ...shared, tP: { value: null }, tV: { value: null }, uSz: { value: new THREE.Vector2(256, 128) } }; this.pool = new THREE.Mesh(quad(256 * 128), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: PV, fragmentShader: PF, uniforms: this.pU, ...blend })); this.pool.frustumCulled = false; this.pool.renderOrder = 1; this.scene.add(this.pool, this.fall); this.fall.renderOrder = 2; this.setCount(512, 384);
  }
  setCount(w, h) { if (this.fw === w && this.fh === h) return; this.fw = w; this.fh = h; this.fa?.dispose(); this.fb?.dispose(); this.fa = mrt(w, h); this.fb = mrt(w, h); this.fU.uSz.value.set(w, h); this.fall.geometry.instanceCount = w * h; this.fs.u.uInit.value = 1; }
  /** type 0 grains, 1 powder, 2 smoke, 3 ember, 4 breath, 5 blowing snow */
  emit(type, n, p, rad, v, spread, life) { if (this.cmd.length >= CMD) return; this.cmd.push([type, n, p.x, p.y, p.z, rad, v.x, v.y, v.z, spread, life, this.head]); this.head = (this.head + n) % (this.PW * this.PH); }
  update(dt, cam, vel, fwd) {
    const S = this.fs.u; this.C.value.set(cam.x + fwd.x * 13, cam.y + 5, cam.z + fwd.z * 13); this.camV.value.copy(vel); S.tP.value = this.fa.textures[0]; S.tV.value = this.fa.textures[1]; S.uDt.value = Math.min(dt, .06); S.uSeed.value = Math.random() * 500; this.fs.render(this.fb); S.uInit.value = 0; [this.fa, this.fb] = [this.fb, this.fa]; this.fU.tP.value = this.fa.textures[0]; this.fU.tV.value = this.fa.textures[1];
    const Q = this.ps.u, c = this.cmd; c.forEach((k, i) => { Q.uA.value[i].set(k[2], k[3], k[4], k[5]); Q.uB.value[i].set(k[6], k[7], k[8], k[9]); Q.uK.value[i].set(k[11], k[1], k[0], k[10]); }); Q.uNC.value = c.length; this.cmd = []; Q.uDt.value = Math.min(dt, .06); Q.uSeed.value = Math.floor(Math.random() * 5000); Q.tP.value = this.pa.textures[0]; Q.tV.value = this.pa.textures[1]; this.ps.render(this.pb); [this.pa, this.pb] = [this.pb, this.pa]; this.pU.tP.value = this.pa.textures[0]; this.pU.tV.value = this.pa.textures[1];
  }
  render(target, camera, depth, h) { this.view.value.copy(camera.matrixWorldInverse); this.proj.value.copy(camera.projectionMatrix); this.res.value.set(target.width, target.height); this.nf.value.set(camera.near, camera.far); this.px.value = 2 / target.height; this.depth.value = depth; gpu.r.setRenderTarget(target); const a = gpu.r.autoClear; gpu.r.autoClear = false; gpu.r.render(this.scene, this.cam); gpu.r.autoClear = a; }
}
