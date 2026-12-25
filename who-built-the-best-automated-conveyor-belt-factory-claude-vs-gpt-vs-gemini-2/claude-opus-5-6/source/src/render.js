import * as THREE from 'three';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { K, CONCRETE, STEEL, WOOD, GLASS, BRICK } from './building.js';
import ASSETS from 'virtual:assets';
const V3 = THREE.Vector3, C = THREE.Color;

// ---------- assets ----------
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const G = {};
function loadMeshes() {
  const buf = b64(ASSETS.mesh).buffer;
  for (const [k, m] of Object.entries(ASSETS.meta)) {
    const g = new THREE.BufferGeometry(), q = new Int16Array(buf, m.p, m.n * 3), p = new Float32Array(m.n * 3); for (let i = 0; i < p.length; i++) p[i] = q[i] / 32767 * m.s;
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, m.nr, m.n * 3), 3, true));
    const c = new Uint8Array(buf, m.c, m.n * 3), cf = new Float32Array(m.n * 3); for (let i = 0; i < cf.length; i++) cf[i] = Math.pow(c[i] / 255, 2.2); g.setAttribute('color', new THREE.BufferAttribute(cf, 3));
    g.setAttribute('mr', new THREE.BufferAttribute(new Uint8Array(buf, m.m, m.n * 2), 2, true)); g.setIndex(new THREE.BufferAttribute(m.w === 2 ? new Uint16Array(buf, m.ix, m.i) : new Uint32Array(buf, m.ix, m.i), 1)); G[k] = g;
  }
  G.box = new THREE.BoxGeometry(1, 1, 1);
  // reinforcement: centre lines; thickness is applied in the shader so it never scales with the member
  const P = [], N = [], I = []; const rod = (y, z, s) => { const o = P.length / 3; for (let i = 0; i <= 6; i++) { const x = i / 6 - 0.5; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; P.push(x, y + (i === 0 || i === 6 ? s * 0.12 : 0), z + (i === 0 || i === 6 ? s * 0.05 : 0)); N.push(0, Math.cos(a), Math.sin(a)); } if (i < 6) for (let k = 0; k < 4; k++) { const a = o + i * 4 + k, b = o + i * 4 + (k + 1) % 4; I.push(a, b, a + 4, b, b + 4, a + 4); } } };
  [[-0.3, -0.4, 1], [0.3, -0.2, -1], [-0.3, 0.05, -0.6], [0.3, 0.22, 0.9], [-0.3, 0.4, -1]].forEach(r => rod(...r)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); G.rebar = g;
}
const T = {};
async function loadTextures(aniso) {
  await Promise.all(Object.entries(ASSETS.tex).map(async ([k, d]) => { const im = new Image(); im.src = 'data:image/webp;base64,' + d; await im.decode(); const t = new THREE.Texture(im); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (k.endsWith('_a')) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; T[k] = t; }));
}

// ---------- element materials ----------
export const U = { uStress: { value: 0 }, uMode: { value: 0 }, uTime: { value: 0 }, uGhost: { value: 0 }, uDust: { value: 0 }, uCrack: { value: null } };
const RAMP = `vec3 ramp(float t){ t=clamp(t,0.,1.15); vec3 a=vec3(.02,.09,.30),b=vec3(.0,.42,.52),c=vec3(.16,.62,.22),d=vec3(.95,.72,.05),e=vec3(.95,.20,.02),f=vec3(1.,.02,.10);
 return t<.2?mix(a,b,t/.2):t<.45?mix(b,c,(t-.2)/.25):t<.7?mix(c,d,(t-.45)/.25):t<.92?mix(d,e,(t-.7)/.22):mix(e,f,clamp((t-.92)/.12,0.,1.)); }`;
export const rampCSS = 'linear-gradient(90deg,#26559a,#00adbd 20%,#6fcf80 45%,#f9dc3f 70%,#f97c27 90%,#ff2659)';
const VDECL = `attribute vec4 iA; attribute vec4 iB; varying vec4 vA; varying vec4 vB; varying vec3 vLP; varying vec3 vUP; varying vec3 vLN; varying vec3 vSc; varying vec3 vWP; varying mat3 vL2V;\n`;
const BEND = `vec3 isc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
#ifdef BEND
 { float b=iB.y, x=transformed.x, sg=iB.z>.5?1.:-1.; transformed.y+=b*.20*isc.x/isc.y*(x*x*2.-.25)*sg; float tw=b*1.1*x*sg; float c=cos(tw),s=sin(tw); vec2 yz=vec2(transformed.y*isc.y,transformed.z*isc.z); yz=vec2(yz.x*c-yz.y*s,yz.x*s+yz.y*c); transformed.y=yz.x/isc.y; transformed.z=yz.y/isc.z; }
#endif
#ifdef ROD
 { float e=step(.45,abs(position.x)); transformed.x+=sign(position.x)*e*(.10+.16*fract(position.z*7.3+iB.z*9.))/isc.x; transformed+=normal*.011/isc; }
#endif
`;
function patch(m, o, depth) {
  m.defines = { ...(m.defines || {}), ...(o.bend ? { BEND: 1 } : {}), ...(o.rod ? { ROD: 1 } : {}), ...(o.tri ? { TRI: 1 } : {}), ...(o.box ? { EDGE: 1 } : {}), ...(o.vc ? { VC: 1 } : {}), ...(o.glass ? { GLASSY: 1 } : {}) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { tA: { value: o.a ? T[o.a] : null }, tN: { value: o.n ? T[o.n] : null }, uTile: { value: o.tile || 0.25 }, uTint: { value: new C(...(o.tint || [1, 1, 1])) }, uNk: { value: o.nk ?? 1 }, uMR: { value: new THREE.Vector2(o.metal || 0, o.rough ?? 1) } });
    s.vertexShader = (depth ? 'attribute vec4 iB;\n' : VDECL + (o.vc ? 'attribute vec2 mr; varying vec2 vMR;\n' : '')) + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${BEND}\n` + (depth ? '' : `
      vA=iA; vB=iB; vSc=isc; vUP=transformed; vLP=transformed*isc+vec3(iB.z*7.31,iB.z*3.77,iB.z*5.13); vLN=normalize(normal/isc);
      mat3 rot=mat3(instanceMatrix[0].xyz/isc.x,instanceMatrix[1].xyz/isc.y,instanceMatrix[2].xyz/isc.z); vL2V=mat3(viewMatrix)*mat3(modelMatrix)*rot; vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      ${o.vc ? 'vMR=mr;' : ''}`));
    if (depth) return;
    s.fragmentShader = `uniform sampler2D tA,tN,uCrack; uniform float uStress,uMode,uTile,uNk,uTime,uGhost,uDust; uniform vec3 uTint; uniform vec2 uMR; varying vec4 vA,vB; varying vec3 vLP,vUP,vLN,vSc,vWP; varying mat3 vL2V;\n${o.vc ? 'varying vec2 vMR;\n' : ''}${RAMP}
      vec3 gW; vec4 gN; float gCr; vec4 tri(sampler2D t, vec3 p, vec3 w){ vec4 c=vec4(0.); if(w.x>.01)c+=texture2D(t,p.zy)*w.x; if(w.y>.01)c+=texture2D(t,p.xz)*w.y; if(w.z>.01)c+=texture2D(t,p.xy)*w.z; return c; }\n` + s.fragmentShader
      .replace('#include <map_fragment>', `
        gW=pow(abs(normalize(vLN)),vec3(8.)); gW/=gW.x+gW.y+gW.z; gN=vec4(.5,.5,1.,1.); gCr=0.;
        #ifdef TRI
          vec3 tp=vLP*uTile; diffuseColor.rgb=tri(tA,tp,gW).rgb*uTint; gN=tri(tN,tp,gW);
          #ifdef EDGE
            vec3 ed=(.5-abs(vUP))*vSc; float e1=min(min(max(ed.x,ed.y),max(ed.y,ed.z)),max(ed.x,ed.z)); float ew=smoothstep(.035,.0,e1); diffuseColor.rgb*=1.+ew*.22; 
          #endif
          vec4 ck=tri(uCrack,vLP*.42,gW); gCr=clamp(ck.r*smoothstep(.08,.35,vB.x)+ck.g*smoothstep(.4,.9,vB.x),0.,1.); diffuseColor.rgb*=1.-gCr*.82; 
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.6+.8*ck.b),.35);
          float up=max(0.,(inverse(mat3(viewMatrix))*(vL2V*vLN)).y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.345,.32),clamp(vB.x*(.18+.5*up*ck.b),0.,.6));
        #endif
        #ifdef GLASSY
          diffuseColor.a=mix(.4,.55,smoothstep(.1,.5,vB.x)); vec4 gk=texture2D(uCrack,vUP.xy*1.3+vB.z); float gc=clamp((gk.r+gk.g)*smoothstep(.02,.2,vB.x)*1.5,0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8),gc); diffuseColor.a=max(diffuseColor.a,gc);
        #endif
        if(uMode>.5&&uMode<1.5){ diffuseColor.rgb=mix(diffuseColor.rgb*.25,vec3(.05),uStress); }`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness;\n#ifdef TRI\n roughnessFactor=clamp(gN.b*uMR.y,.05,1.);\n#endif\n#ifdef VC\n roughnessFactor=vMR.y;\n#endif\n`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor=metalness;\n#ifdef TRI\n metalnessFactor=uMR.x;\n#endif\n#ifdef VC\n metalnessFactor=vMR.x;\n#endif\n`)
      .replace('#include <normal_fragment_maps>', `
        #ifdef TRI
         { vec3 p=vLP*uTile; vec2 a=(texture2D(tN,p.zy).rg*2.-1.)*gW.x, b=(texture2D(tN,p.xz).rg*2.-1.)*gW.y, c=(texture2D(tN,p.xy).rg*2.-1.)*gW.z;
           vec3 nl=normalize(vLN)+uNk*(vec3(0.,a.y,a.x)+vec3(b.x,0.,b.y)+vec3(c.x,c.y,0.)); normal=normalize(vL2V*nl)*faceDirection; }
        #endif`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if(uMode>.5&&uMode<1.5){ float ut=vA.x+dot(vA.yzw,clamp(vUP*2.,-1.,1.)); vec3 sc3=ramp(max(ut,0.)); float detached=step(.5,vB.w); sc3=mix(sc3,vec3(.10,.10,.11),detached);
          float pulse=smoothstep(.9,1.,ut)*(1.-detached)*(.5+.5*sin(uTime*9.)); totalEmissiveRadiance+=sc3*(.55+pulse*.7)*uStress; }
        if(vB.w>1.5) totalEmissiveRadiance+=vec3(1.,.32,.04)*(.22+.14*sin(uTime*6.));`);
  };
  m.customProgramCacheKey = () => JSON.stringify(m.defines) + (depth ? 'd' : ''); return m;
}
function mats() {
  const std = (o, p = {}) => patch(new THREE.MeshStandardMaterial({ envMapIntensity: 1, ...p }), o);
  return {
    conc: std({ tri: 1, box: 1, a: 'conc_a', n: 'conc_n', tile: 0.25, tint: [0.92, 0.92, 0.92], nk: 0.9 }),
    concC: std({ tri: 1, a: 'conc_a', n: 'conc_n', tile: 0.6, tint: [1.0, 0.98, 0.94], nk: 2.2 }),
    brick: std({ tri: 1, box: 1, a: 'brick_a', n: 'brick_n', tile: 0.5, nk: 1 }), brickC: std({ tri: 1, a: 'brick_a', n: 'brick_n', tile: 0.5, nk: 1.5 }),
    wood: std({ tri: 1, a: 'wood_a', n: 'wood_n', tile: 0.5, nk: 0.8, tint: [0.92, 0.95, 0.97], bend: 0 }), woodP: std({ tri: 1, box: 1, a: 'wood_a', n: 'wood_n', tile: 0.5, nk: 0.9, tint: [0.86, 0.9, 0.92] }),
    steel: std({ tri: 1, a: 'steel_a', n: 'steel_n', tile: 0.4, tint: [0.20, 0.235, 0.25], metal: 0.4, rough: 0.95, bend: 1 }),
    rebar: std({ rod: 1 }, { color: 0x5a3322, metalness: 0.6, roughness: 0.7 }),
    vc: std({ vc: 1 }, { vertexColors: true }),
    glass: std({ glass: 1 }, { color: 0x9fb6bd, metalness: 0.92, roughness: 0.05, transparent: true, depthWrite: false, envMapIntensity: 1.5 }),
    dN: patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), {}, true), dB: patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), { bend: 1 }, true), dR: patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), { rod: 1 }, true),
  };
}

export class Bucket {
  constructor(scene, geo, mat, cap, o = {}) { const g = geo.clone(); this.a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); this.a.usage = this.b.usage = THREE.DynamicDrawUsage; g.setAttribute('iA', this.a); g.setAttribute('iB', this.b);
    this.m = new THREE.InstancedMesh(g, mat, cap); this.m.instanceMatrix.usage = THREE.DynamicDrawUsage; this.m.frustumCulled = false; this.m.castShadow = o.cast !== false; this.m.receiveShadow = true; if (o.depth) this.m.customDepthMaterial = o.depth; this.m.renderOrder = o.order || 0; this.cap = cap; this.n = 0; scene.add(this.m); }
  flush() { const m = this.m; m.count = this.n; m.visible = this.n > 0; for (const a of [m.instanceMatrix, this.a, this.b]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); a.needsUpdate = true; } }
}

// ---------- sky ----------
const SKYF = `varying vec3 vD; uniform vec3 uSun,uSunC,uZen,uHor,uGnd; uniform float uCl,uT,uDisc,uStars;
 float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
 float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
 void main(){ vec3 d=normalize(vD); float y=d.y; float mu=max(dot(d,uSun),0.); vec3 c=mix(uHor,uZen,pow(clamp(y,0.,1.),.52)); c+=uSunC*(.22*pow(mu,5.)*(1.-.6*clamp(y*2.,0.,1.))+.35*pow(mu,48.)+.6*pow(mu,420.)); 
  if(y>0.){ vec2 u=d.xz/(y+.16)*1.25+uT*.004; float f=fb(u*1.3+fb(u*.8)*.9); float cl=smoothstep(1.-uCl,1.25-uCl*.7,f+.12)*smoothstep(.02,.22,y); float lt=fb(u*1.3+uSun.xz*.35); vec3 cc=mix(uHor*1.15+uSunC*.14,uSunC*.55+uHor*.6,clamp((f-lt)*2.2+.45+.5*pow(mu,3.),0.,1.)); c=mix(c,cc,cl*.82);
   c+=uStars*step(.9975,h(floor(d.xz/(y+.3)*260.)))*(1.-cl)*.8*h(floor(d.xz/(y+.3)*260.)+3.); c+=uSunC*uDisc*smoothstep(.99965,.9999,mu)*(1.-cl*.9)*40.; }
  else c=mix(uHor,uGnd,clamp(-y*6.,0.,1.)); gl_FragColor=vec4(c,1.); }`;
export const TIMES = {
  golden: { name: 'Golden hour', dir: [-0.52, 0.42, 0.74], sun: [1.0, 0.70, 0.44], I: 5.6, zen: [0.13, 0.24, 0.45], hor: [0.80, 0.62, 0.47], gnd: [0.17, 0.155, 0.14], fog: [0.62, 0.52, 0.44], fd: 0.0034, exp: 1.02, env: 0.8, cl: 0.52, stars: 0, win: 0.35 },
  noon: { name: 'Midday', dir: [-0.42, 0.8, 0.45], sun: [1.0, 0.94, 0.83], I: 6.0, zen: [0.10, 0.26, 0.62], hor: [0.56, 0.70, 0.86], gnd: [0.2, 0.2, 0.19], fog: [0.56, 0.67, 0.79], fd: 0.0024, exp: 0.80, env: 0.55, cl: 0.45, stars: 0, win: 0 },
  overcast: { name: 'Overcast', dir: [-0.3, 0.85, 0.4], sun: [0.9, 0.95, 1.0], I: 1.5, zen: [0.36, 0.41, 0.47], hor: [0.62, 0.66, 0.70], gnd: [0.2, 0.2, 0.2], fog: [0.56, 0.60, 0.64], fd: 0.0065, exp: 0.95, env: 1.05, cl: 0.95, stars: 0, win: 0.2 },
  night: { name: 'Night shift', dir: [-0.5, 0.55, -0.35], sun: [0.45, 0.62, 1.0], I: 0.75, zen: [0.006, 0.011, 0.028], hor: [0.035, 0.045, 0.075], gnd: [0.01, 0.01, 0.014], fog: [0.028, 0.036, 0.058], fd: 0.0055, exp: 1.25, env: 1.1, cl: 0.35, stars: 1, win: 1.5, flood: 1 },
};

const QUADV = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
export class View {
  async init(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = false;
    loadMeshes(); await loadTextures(Math.min(8, r.capabilities.getMaxAnisotropy())); U.uCrack.value = T.crack;
    this.scene = new THREE.Scene(); this.fx = new THREE.Scene(); this.over = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(42, 1, 0.15, 900); this.cam.position.set(27, 13, 33);
    const s = this.sun = new THREE.DirectionalLight(0xffffff, 4); s.castShadow = true; s.shadow.mapSize.set(4096, 4096); const c = s.shadow.camera; c.left = -34; c.right = 34; c.top = 34; c.bottom = -30; c.near = 10; c.far = 170; s.shadow.bias = -0.0004; s.shadow.normalBias = 0.035; s.shadow.radius = 2.2; this.scene.add(s, s.target); s.target.position.set(0, 8, 0);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 0.25); this.scene.add(this.hemi); this.scene.fog = new THREE.FogExp2(0xffffff, 0.004);
    this.flood = [[-24, 13, 22], [24, 13, 20], [21, 13, -20]].map(p => { const l = new THREE.SpotLight(0xffe2b8, 0, 90, 0.75, 0.6, 1.4); l.position.set(...p); l.target.position.set(0, 7, 0); this.scene.add(l, l.target); return l; });
    this.flash = new THREE.PointLight(0xffa050, 0, 60, 1.6); this.scene.add(this.flash);
    this.skyU = { uSun: { value: new V3() }, uSunC: { value: new C() }, uZen: { value: new C() }, uHor: { value: new C() }, uGnd: { value: new C() }, uCl: { value: 0.5 }, uT: { value: 0 }, uDisc: { value: 1 }, uStars: { value: 0 } };
    const sm = new THREE.ShaderMaterial({ uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }', fragmentShader: SKYF });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), sm); this.sky.frustumCulled = false; this.sky.renderOrder = -10; this.scene.add(this.sky);
    this.M = mats(); this.buckets = {}; this.pm = new THREE.PMREMGenerator(r); this.world(); this.post(); this.setTime('golden'); this.ps = 1; this.shadowDirty = true;
  }
  bucket(geo, mat, cap = 1600) { const k = geo + '|' + mat; return this.buckets[k] || (this.buckets[k] = new Bucket(this.scene, G[geo], this.M[mat], cap, { depth: mat === 'steel' ? this.M.dB : mat === 'rebar' ? this.M.dR : this.M.dN, cast: mat !== 'glass', order: mat === 'glass' ? 5 : 0 })); }
  setTime(k) {
    const t = this.tod = TIMES[k]; this.todKey = k; const u = this.skyU; u.uSun.value.set(...t.dir).normalize(); u.uSunC.value.setRGB(...t.sun).multiplyScalar(k === 'night' ? 0.12 : k === 'overcast' ? 0.25 : 1); u.uZen.value.setRGB(...t.zen); u.uHor.value.setRGB(...t.hor); u.uGnd.value.setRGB(...t.gnd); u.uCl.value = t.cl; u.uStars.value = t.stars;
    this.sun.color.setRGB(...t.sun); this.sun.intensity = t.I; this.sun.position.copy(u.uSun.value).multiplyScalar(85).add(this.sun.target.position); this.scene.fog.color.setRGB(...t.fog); this.scene.fog.density = t.fd; this.hemi.color.setRGB(...t.zen).lerp(new C(...t.hor), 0.5); this.hemi.groundColor.setRGB(...t.gnd); this.hemi.intensity = 0.35;
    this.flood.forEach(l => l.intensity = t.flood ? 900 : 0); this.cityU.uWin.value = t.win; this.lampU.value = t.flood ? 6 : 0; this.finalU.uExp.value = t.exp;
    u.uDisc.value = 0; const sc = new THREE.Scene(), q = this.sky; sc.add(q); if (this.env) this.env.dispose(); this.env = this.pm.fromScene(sc, 0.02, 0.1, 100); this.scene.add(q); this.scene.environment = this.env.texture; this.scene.environmentIntensity = t.env; u.uDisc.value = 1; this.shadowDirty = true;
  }
  world() {
    // ground: compacted lot, pavement, road, all in one shader
    const gm = new THREE.MeshStandardMaterial({ roughness: 1 }); gm.onBeforeCompile = s => { Object.assign(s.uniforms, { tA: { value: T.asph_a }, tN: { value: T.asph_n }, tC: { value: T.conc_a }, tCN: { value: T.conc_n }, uDust: U.uDust, uCrack: U.uCrack });
      s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = `varying vec3 vW; uniform sampler2D tA,tN,tC,tCN,uCrack; uniform float uDust; float gR; vec2 gNn; float bx(vec2 p,vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); }\n` + s.fragmentShader.replace('#include <map_fragment>', `
        vec2 w=vW.xz; vec3 a1=texture2D(tA,w*.25).rgb, a2=texture2D(tA,w*.043+.3).rgb; vec4 big=texture2D(uCrack,w*.019); vec3 n1=texture2D(tN,w*.25).rgb; 
        float lot=bx(w-vec2(0.,-1.),vec2(26.,19.)); float walk=smoothstep(.05,-.05,lot-3.2); float road=smoothstep(-.05,.05,lot-3.2)*smoothstep(.05,-.05,lot-14.);
        vec3 dirt=mix(vec3(.225,.18,.135),vec3(.30,.255,.205),big.b*1.3)*(a1/.045)*mix(.75,1.15,texture2D(uCrack,w*.11).b); vec3 asph=a1*(a2/.05)*.95;
        vec3 pave=texture2D(tC,w*.33).rgb*.62; vec2 pj=abs(fract(w/1.5)-.5); pave*=1.-.45*smoothstep(.488,.497,max(pj.x,pj.y));
        float edge=max(abs(w.x),abs(w.y+1.)+7.); float along=abs(w.x)-26.>abs(w.y+1.)-19.?w.y:w.x; float cl=abs(lot-8.6); float dash=smoothstep(.075,.055,cl)*step(fract(along/6.),.5); float solid=smoothstep(.07,.05,abs(lot-3.75))+smoothstep(.07,.05,abs(lot-13.45)); asph=mix(asph,vec3(.62)*(.6+a1.r*5.),clamp(dash+solid,0.,1.)*smoothstep(.2,.5,big.b+.25)*.8);
        float tr=smoothstep(.32,.0,abs(abs(lot-6.1)-.85))+smoothstep(.32,0.,abs(abs(lot-11.1)-.85)); asph*=1.-.16*tr;
        vec3 far=mix(vec3(.07,.085,.045),vec3(.13,.12,.085),big.b)*(a1/.045); vec3 c=mix(dirt,pave,smoothstep(-.03,.03,lot)); c=mix(c,asph,road); c=mix(c,mix(pave,far,smoothstep(16.5,17.,lot)),smoothstep(13.95,14.05,lot));
        c*=1.-.6*smoothstep(.12,.0,abs(lot-3.2)); c*=1.-.55*smoothstep(.12,.0,abs(lot-14.)); 
        float dd=uDust*smoothstep(27.,4.,length(w*vec2(.8,1.)))*(.45+.55*big.b*1.6); c=mix(c,vec3(.36,.34,.31),clamp(dd,0.,.72)); diffuseColor.rgb=c; gR=mix(.95,.8,road); gNn=(n1.rg*2.-1.)*mix(1.4,.7,road);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;').replace('#include <normal_fragment_maps>', 'normal=normalize(mat3(viewMatrix)*normalize(vec3(gNn.x,1.,gNn.y)));'); };
    const g = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 1, 1).rotateX(-Math.PI / 2), gm); g.receiveShadow = true; this.scene.add(g);
    // distant city
    this.cityU = { uWin: { value: 0 } }; const bm = new THREE.MeshStandardMaterial({ roughness: 0.75 }), rng = mul(5), N = 150, city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), bm, N); bm.onBeforeCompile = s => { Object.assign(s.uniforms, this.cityU); s.vertexShader = 'varying vec3 vS; flat varying vec3 vN2; flat varying float vR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 q=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vS=position*q; vN2=normal; vR=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.071);');
      s.fragmentShader = 'varying vec3 vS; flat varying vec3 vN2; flat varying float vR; uniform float uWin; float gl; vec2 gid; float hh(vec2 p){ p=mod(floor(p+.5),289.); return fract(sin(dot(p,vec2(12.9898,78.233)))*4375.85); }\n' + s.fragmentShader.replace('#include <map_fragment>', `vec2 u=vec2(abs(vN2.x)>.5?vS.z:vS.x,vS.y); vec2 sz=mix(vec2(2.6,3.4),vec2(1.7,3.2),step(.5,vR)); vec2 f=fract(u/sz); gid=floor(u/sz)+floor(vR*57.); float side=step(abs(vN2.y),.5); vec2 lo=mix(vec2(.22,.28),vec2(.06,.2),step(.5,vR)); float aa=fwidth(u.x)/sz.x+fwidth(u.y)/sz.y; vec2 e=smoothstep(lo-aa,lo+aa,f)*smoothstep(lo-aa,lo+aa,1.-f); gl=e.x*e.y*side*(1.-smoothstep(.35,1.1,aa)); vec3 wc=mix(vec3(.34,.26,.21),vec3(.42,.42,.43),fract(vR*7.)); wc=mix(wc,vec3(.23,.15,.12),step(.78,fract(vR*13.))); diffuseColor.rgb=mix(wc,vec3(.045,.06,.075),gl);`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.88,.12,gl);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gl*.35;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gl*uWin*step(.62,hh(gid))*mix(vec3(1.,.62,.3),vec3(.8,.85,1.),step(.8,hh(gid+9.)))*.75;'); };
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(); let n = 0; for (let i = 0; i < 4000 && n < N; i++) { const a = rng() * 6.283, d = 74 + Math.pow(rng(), 1.2) * 230, x = Math.round(Math.cos(a) * d / 17) * 17, z = Math.round(Math.sin(a) * d / 17) * 17; if (Math.abs(x) < 70 && Math.abs(z + 1) < 62 || Math.hypot(x, z) < 112 && z > -20) continue; const k = x + '_' + z; if ((this._c ||= {})[k]) continue; this._c[k] = 1; const w = 10 + rng() * 5.5, h = (8 + rng() * 17) * (d > 130 ? 1 + rng() * 2 : 1); city.setMatrixAt(n++, m.compose(new V3(x + rng() * 1.5, 0, z + rng() * 1.5), q, new V3(w, h, 10 + rng() * 5.5))); } city.count = n; city.frustumCulled = false; this.scene.add(city);
    // street furniture and site dressing
    this.lampU = { value: 0 }; const vm = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }); vm.onBeforeCompile = s => { s.uniforms.uLamp = this.lampU; s.vertexShader = 'attribute vec2 mr; varying vec2 vMR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMR=mr;'); s.fragmentShader = 'varying vec2 vMR; uniform float uLamp;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vMR.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMR.x;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=step(.6,vColor.r)*step(vColor.b,.72)*step(.55,vColor.b)*vec3(1.,.8,.5)*uLamp;'); }; this.propM = vm;
    const put = (name, list, cast = true) => { const im = new THREE.InstancedMesh(G[name], vm, list.length); list.forEach((p, i) => im.setMatrixAt(i, m.compose(new V3(p[0], p[1], p[2]), q.setFromAxisAngle(new V3(0, 1, 0), p[3] || 0), new V3().setScalar(1).multiply(Array.isArray(p[4]) ? new V3(...p[4]) : new V3(p[4] || 1, p[4] || 1, p[4] || 1))))); im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; this.scene.add(im); };
    const tA = [], tB = [], lamps = []; for (let i = -5; i <= 5; i++) { if (Math.abs(i) > 2) (i % 2 ? tA : tB).push([i * 8.6 + 2, 0, 19.6, i * 1.3, 0.85 + rng() * 0.3]); (i % 2 ? tA : tB).push([i * 8.6 - 1, 0, -36, i * 2.1, 0.9 + rng() * 0.4]); if (i % 2) lamps.push([i * 9 - 2, 0, 20.4, -Math.PI / 2]); } for (let i = -2; i <= 2; i++) { tA.push([-44, 0, i * 9, i, 1.1], [44, 0, i * 8 + 2, i * 2, 1]); tB.push([-47, 0, i * 9 + 4, i * 3, 1.2], [28, 0, i * 7.5 - 2, i, 0.8]); }
    put('treeA', tA); put('treeB', tB); put('lamp', lamps); const cs = [4.5, 1.45, 1.82]; put('car', [[-17, 0.725, 22.8, 0, cs], [9, 0.725, 30.6, Math.PI, cs], [31, 0.725, 6, Math.PI / 2, cs]]); put('carb', [[-9, 0.725, 22.7, 0.03, cs], [22, 0.725, 22.9, 0, cs], [-31, 0.725, -8, -Math.PI / 2, cs]]);
    const ho = []; for (let i = 0; i < 13; i++) ho.push([-24 + i * 4, 0, -19.7, Math.PI, 1]); for (let i = 0; i < 9; i++) ho.push([-25.8, 0, -17.6 + i * 4, -Math.PI / 2, 1], [25.8, 0, -17.6 + i * 4, Math.PI / 2, 1]); put('hoard', ho); const ba = [], co = []; for (let i = -10; i <= 10; i++) if (Math.abs(i) > 2) ba.push([i * 2.25, 0, 17.8, 0, 1]); for (let i = -2; i <= 2; i++) co.push([i * 1.1, 0, 17.8 + (i % 2) * 0.2, 0, 1]); put('barrier', ba); put('cone', co); put('crane', [[-33, 0, -27, -0.75, 1]]); put('container', [[-20.5, 1.3, -14, 0.06, [6.06, 2.6, 2.44]], [-20.2, 3.9, -14.1, 0.02, [6.06, 2.6, 2.44]]]);
  }
  post() {
    const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o }); this.A = rt({ samples: 4, depthBuffer: true }); this.A.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.B = rt({ depthBuffer: false }); this.C = rt({ depthBuffer: false }); this.O = rt({ depthBuffer: false }); this.O2 = rt({ depthBuffer: false });
    this.quad = new FullScreenQuad(); const c = { tD: { value: this.A.depthTexture }, uPI: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uRes: { value: new THREE.Vector2() } }; this.pu = c;
    const VP = 'uniform sampler2D tD; uniform mat4 uPI,uP; uniform vec2 uRes; varying vec2 vUv; vec3 vp(vec2 u){ float d=texture2D(tD,u).r; vec4 p=uPI*vec4(vec3(u,d)*2.-1.,1.); return p.xyz/p.w; }\n';
    this.aoM = new THREE.ShaderMaterial({ uniforms: { ...c, uR: { value: 1.5 } }, vertexShader: QUADV, fragmentShader: VP + `uniform float uR; void main(){ float d0=texture2D(tD,vUv).r; if(d0>.99999){ gl_FragColor=vec4(1.); return; } vec3 p=vp(vUv); vec2 e=1./uRes; vec3 l=p-vp(vUv-vec2(e.x,0.)),r=vp(vUv+vec2(e.x,0.))-p,b=p-vp(vUv-vec2(0.,e.y)),t=vp(vUv+vec2(0.,e.y))-p; vec3 dx=abs(l.z)<abs(r.z)?l:r,dy=abs(b.z)<abs(t.z)?b:t; vec3 n=normalize(cross(dx,dy));
      float rn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); float o=0.,w=0.; float pr=clamp(uR*uP[1][1]/-p.z*.5,.004,.22); for(int i=0;i<14;i++){ float f=(float(i)+rn)/14.; float a=(float(i)*2.39996+rn*6.283); vec2 u=vUv+vec2(cos(a)*uRes.y/uRes.x,sin(a))*pr*f; vec3 v=vp(u)-p; float dd=dot(v,v); float nd=max(dot(v,n)-.02-.0012*-p.z,0.); o+=nd/(sqrt(dd)+.05)*smoothstep(uR*uR*1.6,0.,dd); w+=1.; } gl_FragColor=vec4(vec3(clamp(1.-o/w*2.6,0.,1.)),1.); }` });
    this.blM = new THREE.ShaderMaterial({ uniforms: { ...c, tO: { value: null }, uDir: { value: new THREE.Vector2() } }, vertexShader: QUADV, fragmentShader: `uniform sampler2D tD,tO; uniform vec2 uRes,uDir; uniform mat4 uP; varying vec2 vUv; float lz(vec2 u){ float d=texture2D(tD,u).r*2.-1.; return uP[3][2]/(d+uP[2][2]); } void main(){ float z=lz(vUv),s=0.,w=0.; for(int i=-3;i<=3;i++){ vec2 u=vUv+uDir*float(i)*1.3/uRes; float k=exp(-float(i*i)*.12)*step(abs(lz(u)-z),.06*z+.05)+1e-4; s+=texture2D(tO,u).r*k; w+=k; } gl_FragColor=vec4(vec3(s/w),1.); }` });
    this.cpM = new THREE.ShaderMaterial({ uniforms: { tC: { value: null }, tO: { value: null }, uAO: { value: 1 } }, vertexShader: QUADV, fragmentShader: 'uniform sampler2D tC,tO; uniform float uAO; varying vec2 vUv; void main(){ vec4 c=texture2D(tC,vUv); float o=mix(1.,texture2D(tO,vUv).r,uAO); gl_FragColor=vec4(min(c.rgb,vec3(60.))*mix(vec3(o),vec3(1.),vec3(.06,.03,0.)*o),1.); }' });
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.32, 0.55, 1.05);
    this.finalU = { tC: { value: null }, uExp: { value: 1 }, uT: { value: 0 }, uAb: { value: 0 }, uAsp: { value: 1 }, uFade: { value: 0 }, uBars: { value: 0 } };
    this.fiM = new THREE.ShaderMaterial({ uniforms: this.finalU, vertexShader: QUADV, fragmentShader: `uniform sampler2D tC; uniform float uExp,uT,uAb,uAsp,uFade,uBars; varying vec2 vUv; vec3 aces(vec3 v){ mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); v=a*v; vec3 x=v*(v+.0245786)-.000090537,y=v*(.983729*v+.432951)+.238081; return clamp(b*(x/y),0.,1.); }
      void main(){ vec2 d=vUv-.5; float r2=dot(d*vec2(uAsp,1.),d*vec2(uAsp,1.)); vec2 o=d*(.0005+min(uAb,1.)*.0011)*r2*3.; vec3 c=vec3(texture2D(tC,vUv+o).r,texture2D(tC,vUv).g,texture2D(tC,vUv-o).b); c=aces(c*uExp*1.25); c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.06); c=pow(c,vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.18); c*=1.-.34*smoothstep(.12,1.05,r2); float g=fract(sin(dot(gl_FragCoord.xy+fract(uT)*91.,vec2(12.9898,78.233)))*43758.5453); c+=(g-.5)*.022; c*=1.-uFade; c*=step(uBars*.11,vUv.y)*step(uBars*.11,1.-vUv.y); gl_FragColor=vec4(c,1.); }` });
  }
  resize(w, h, dpr) { this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); const W = Math.max(8, Math.round(w * dpr)), H = Math.max(8, Math.round(h * dpr)); for (const t of [this.A, this.B, this.C]) t.setSize(W, H); this.O.setSize(W >> 1, H >> 1); this.O2.setSize(W >> 1, H >> 1); this.bloom.setSize(W, H); this.pu.uRes.value.set(W >> 1, H >> 1); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.finalU.uAsp.value = w / h; this.W = W; this.H = H; }
  pass(m, t) { this.quad.material = m; this.r.setRenderTarget(t); this.quad.render(this.r); }
  render(time, o) {
    const r = this.r; r.info.reset(); U.uTime.value = time; this.skyU.uT.value = time; this.finalU.uT.value = time; this.cam.updateMatrixWorld(); if (this.shadowDirty) { r.shadowMap.needsUpdate = true; this.shadowDirty = false; }
    r.setRenderTarget(this.A); r.render(this.scene, this.cam); this.tris = r.info.render.triangles;
    this.pu.uP.value.copy(this.cam.projectionMatrix); this.pu.uPI.value.copy(this.cam.projectionMatrixInverse);
    if (o.ao) { this.pass(this.aoM, this.O); this.blM.uniforms.tO.value = this.O.texture; this.blM.uniforms.uDir.value.set(1, 0); this.pass(this.blM, this.O2); this.blM.uniforms.tO.value = this.O2.texture; this.blM.uniforms.uDir.value.set(0, 1); this.pass(this.blM, this.O); }
    this.cpM.uniforms.tC.value = this.A.texture; this.cpM.uniforms.tO.value = this.O.texture; this.cpM.uniforms.uAO.value = o.ao ? 0.95 : 0; this.pass(this.cpM, this.B);
    r.autoClear = false; r.setRenderTarget(this.B); r.render(this.fx, this.cam); r.render(this.over, this.cam); r.autoClear = true;
    if (o.bloom) this.bloom.render(r, this.C, this.B, 0, false);
    this.finalU.tC.value = this.B.texture; this.pass(this.fiM, null); this.calls = r.info.render.calls;
  }
}
export function mul(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- element drawing ----------
const pick = (k, mat, e, f) => { // (kind, material, id, flags) -> list of [geometry, material]
  const loose = (f & 6) === 6;
  switch (k) {
    case K.BLOCK: return loose ? [['chunk' + e % 7, 'concC'], ['rebar', 'rebar']] : [['box', 'conc']]; case K.BRICK: return loose ? [['chunk' + e % 7, 'brickC']] : [['box', 'brick']];
    case K.IBEAM: return [['ibeam', 'steel']]; case K.HCOL: return [['hcol', 'steel']]; case K.BRACE: return [['timber', 'steel']];
    case K.TIMBER: return [[loose && e % 2 ? 'splint' + e % 4 : 'timber', 'wood']]; case K.WPANEL: return [[loose ? 'chunk' + e % 7 : 'box', 'woodP']];
    case K.WINDOW: return f & 1 ? [['frame', 'vc']] : [['frame', 'vc'], ['pane', 'glass']]; case K.STAIR: return [['stair', 'vc']]; case K.ROOF: return [['roofp', 'vc']];
    case K.CHUNK: return mat === BRICK ? [['chunk' + e % 7, 'brickC']] : e % 3 === 0 ? [['chunk' + e % 7, 'concC'], ['rebar', 'rebar']] : [['chunk' + e % 7, 'concC']]; case K.SPLINTER: return [['splint' + e % 4, 'wood']];
    case K.BALL: return [['ball', 'vc']]; case K.CONTAINER: return [['container', 'vc']]; case K.CAR: return [['car', 'vc']]; case K.DESK: return [['desk', 'vc']]; case K.SHELF: return [['shelf', 'vc']]; case K.SAFE: return [['safe', 'vc']];
  } return [['box', 'conc']];
};
const cache = new Map();
export function drawElements(view, tab, A, B, t, S, sel) { // tab: static element table; A,B snapshots (stride S) blended by t
  const n = Math.min(A.length, B.length) / S | 0, bk = view.buckets; for (const k in bk) bk[k].n = 0;
  for (let e = 0; e < n; e++) {
    const o = e * S; if (A[o + 13] < 0 || B[o + 13] < 0) continue; const f = B[o + 13] | 0, kd = tab.kind[e], key = kd * 65536 + tab.mat[e] * 4096 + (e % 28) * 16 + (f & 7); let L = cache.get(key); if (!L) { L = pick(kd, tab.mat[e], e, f).map(([g, m]) => view.bucket(g, m, g === 'box' || m === 'vc' || m === 'glass' ? 2400 : 1500)); cache.set(key, L); }
    const x = A[o] + (B[o] - A[o]) * t, y = A[o + 1] + (B[o + 1] - A[o + 1]) * t, z = A[o + 2] + (B[o + 2] - A[o + 2]) * t; let s = A[o + 3] * B[o + 3] + A[o + 4] * B[o + 4] + A[o + 5] * B[o + 5] + A[o + 6] * B[o + 6] < 0 ? -t : t; const it = 1 - t;
    let qx = A[o + 3] * it + B[o + 3] * s, qy = A[o + 4] * it + B[o + 4] * s, qz = A[o + 5] * it + B[o + 5] * s, qw = A[o + 6] * it + B[o + 6] * s; const l = 1 / Math.sqrt(qx * qx + qy * qy + qz * qz + qw * qw); qx *= l; qy *= l; qz *= l; qw *= l;
    const sx = tab.h[3 * e] * 2, sy = tab.h[3 * e + 1] * 2, sz = tab.h[3 * e + 2] * 2, x2 = qx + qx, y2 = qy + qy, z2 = qz + qz, xx = qx * x2, xy = qx * y2, xz = qx * z2, yy = qy * y2, yz = qy * z2, zz = qz * z2, wx = qw * x2, wy = qw * y2, wz = qw * z2;
    const hi = sel && sel.has(e) ? 2 : (f & 4) ? 1 : 0, seed = ((tab.mem[e] + 1) * 0.6180339) % 1;
    for (let q = 0; q < L.length; q++) { const b = L[q]; if (b.n >= b.cap) continue; const i = b.n++, m = b.m.instanceMatrix.array, w = i * 16, a = b.a.array, c = b.b.array, v = i * 4;
      m[w] = (1 - yy - zz) * sx; m[w + 1] = (xy + wz) * sx; m[w + 2] = (xz - wy) * sx; m[w + 3] = 0; m[w + 4] = (xy - wz) * sy; m[w + 5] = (1 - xx - zz) * sy; m[w + 6] = (yz + wx) * sy; m[w + 7] = 0; m[w + 8] = (xz + wy) * sz; m[w + 9] = (yz - wx) * sz; m[w + 10] = (1 - xx - yy) * sz; m[w + 11] = 0; m[w + 12] = x; m[w + 13] = y; m[w + 14] = z; m[w + 15] = 1;
      a[v] = B[o + 7]; a[v + 1] = B[o + 8]; a[v + 2] = B[o + 9]; a[v + 3] = B[o + 10]; c[v] = B[o + 11]; c[v + 1] = B[o + 12]; c[v + 2] = seed; c[v + 3] = hi; }
  }
  for (const k in bk) bk[k].flush(); view.shadowDirty = true;
}
export { T };
