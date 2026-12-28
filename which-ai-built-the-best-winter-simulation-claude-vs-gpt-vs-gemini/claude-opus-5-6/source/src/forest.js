// Conifer forest: needle sprays modelled and baked on the GPU, three spruce variants, two mesh LODs and lit impostors.
import * as THREE from 'three';
import { gpu, rt, rng, Pass, clamp, smooth } from './gpu.js';
import { U, WORLD, SNOWW, worldMaterial, NOISE } from './common.js';
import { depthMaterial } from './shadows.js';
import { heightAt, normalAt, forestAt, lakeAt, lakeDist, pathMask, splat, SITES, FIRE } from './terrain-bake.js';

// ---- needle spray atlas: two branch tips built from real needle geometry, rendered top-down --------------------
function bakeSpray() {
  const R = rng(77), P = [], N = [], C = [], I = []; const quad = (a, b, w, col, n) => { const d = b.clone().sub(a).normalize(), s = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 0, 1)).normalize().multiplyScalar(w), k = P.length / 3; for (const [p, m] of [[a, 1], [a, -1], [b, .35], [b, -.35]]) { const v = p.clone().addScaledVector(s, m); P.push(v.x, v.y, v.z); const nn = n.clone().addScaledVector(s.clone().normalize(), m * .55).normalize(); N.push(nn.x, nn.y, nn.z); C.push(...col); } I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); };
  const twig = (a, dir, len, r, ox, dens) => { const b = a.clone().addScaledVector(dir, len); b.z -= len * .1; quad(a, b, r, [.35, 1, 0], new THREE.Vector3(0, 0, 1)); const n = Math.floor(len * dens); for (let i = 0; i < n; i++) { const t = i / n, p = a.clone().lerp(b, t), side = i & 1 ? 1 : -1, ang = side * (.55 + R() * .5) * (1 - t * .45), roll = (R() - .3) * 1.1, L = (.036 + R() * .016) * (1 - t * t * .4); const d = new THREE.Vector3(dir.x * Math.cos(ang) - dir.y * Math.sin(ang), dir.x * Math.sin(ang) + dir.y * Math.cos(ang), roll).normalize(); const sh = .55 + R() * .45; quad(p, p.clone().addScaledVector(d, L), .0034, [sh, 0, t], new THREE.Vector3(d.x * .3, d.y * .3, 1).normalize()); } };
  for (let v = 0; v < 2; v++) { const ox = v * 1 + .5, base = new THREE.Vector3(ox, .01, 0), up = new THREE.Vector3((v ? .03 : -.02), 1, 0).normalize(); twig(base, up, .95, .009, ox, 210); const n = v ? 11 : 10; for (let i = 0; i < n; i++) { const t = .05 + i / n * .86; for (const s of [-1, 1]) { const a = s * (1.0 - t * .35 + (R() - .5) * .22), L = (.44 * Math.pow(1 - t, .62) + .06) * (.8 + R() * .3); const st = base.clone().addScaledVector(up, t * .95); st.z = (R() - .5) * .05; const d = new THREE.Vector3(Math.sin(a), Math.cos(a), 0); twig(st, d, L, .0055, ox, 200); if (L > .22) for (let k = 0; k < 3; k++) { const tt = .25 + k * .22, aa = a + (k & 1 ? 1 : -1) * .75; twig(st.clone().addScaledVector(d, L * tt), new THREE.Vector3(Math.sin(aa), Math.cos(aa), 0), L * .34 * (1.1 - tt), .004, ox, 190); } } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  const t = new THREE.WebGLRenderTarget(2048, 1024, { count: 2, samples: 8, depthBuffer: true, type: THREE.UnsignedByteType, colorSpace: THREE.NoColorSpace }); 
  const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: `precision highp float; in vec3 position,normal,color; out vec3 n,c; void main(){ n=normal; c=color; gl_Position=vec4(position.x-1.,position.y*2.-1.,-position.z*.8,1.); }`, fragmentShader: `precision highp float; in vec3 n,c; layout(location=0) out vec4 a; layout(location=1) out vec4 b; void main(){ a=vec4(c.r,c.g,c.b,1.); b=vec4(normalize(n)*.5+.5,1.); }` });
  const s = new THREE.Scene(); const me = new THREE.Mesh(g, m); me.frustumCulled = false; s.add(me); const cc = new THREE.Color(); gpu.r.getClearColor(cc); gpu.r.setRenderTarget(t); gpu.r.setClearColor(0x000000, 0); gpu.r.clear(); gpu.r.render(s, new THREE.Camera()); 
  // dilate colour under transparent texels and store a blurred coverage used as the clump shape for lying snow
  const mk = (frag, k) => { const o = rt(2048, 1024, { type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 }); new Pass(frag, { a: { value: t.textures[0] }, b: { value: t.textures[1] } }).render(o); return o.texture; };
  const spray = mk(`uniform sampler2D a,b; void main(){ vec4 c=texture(a,vUv); float w=0.,al=0.; vec3 s=vec3(0); for(int y=-6;y<=6;y++)for(int x=-6;x<=6;x++){ vec2 d=vec2(x,y); vec4 q=texture(a,vUv+d*vec2(1./2048.,1./1024.)*1.15); float g=exp(-dot(d,d)*.07); s+=q.rgb*g*q.a; w+=g*q.a; al+=q.a*g; } al/=42.; vec3 m=w>.001?s/w:vec3(.6,0,0); vec3 k=mix(m,c.rgb/max(c.a,.001),step(.02,c.a)); o=vec4(k.r,k.g,smoothstep(.30,.80,al),c.a); }`);
  const nrm = mk(`uniform sampler2D a,b; void main(){ vec4 c=texture(b,vUv); o=vec4(mix(vec3(.5,.5,1.),c.rgb/max(c.a,.001),step(.02,c.a)),1.); }`);
  gpu.r.setClearColor(cc, 1); return { spray, nrm };
}

function spruce(seed, H, whorls, segs, dens, lod) {
  const R = rng(seed), P = [], N = [], UV = [], A = [], I = []; // A: flex, ao, kind(0 needles,1 bark), phase
  const v = (p, n, u, w, fl, ao, k, ph) => { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); UV.push(u, w); A.push(fl, ao, k, ph); return P.length / 3 - 1; };
  const rad = lod ? 5 : 9, tr = H * .0135 + .05, rows = lod ? 3 : 8; for (let j = 0; j <= rows; j++) for (let i = 0; i <= rad; i++) { const t = j / rows, a = i / rad * 6.2832, r = tr * (1 - t * .96) * (1 + (j ? 0 : .45)); v(new THREE.Vector3(Math.cos(a) * r, t * H * .98 - .6 * (j ? 0 : 1), Math.sin(a) * r), new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), i / rad, t * H, 0, .55, 1, 0); if (j && i) { const k = P.length / 3 - 1, n = rad + 1; I.push(k, k - 1, k - n, k - 1, k - n - 1, k - n); } }
  const Rm = H * (.17 + R() * .035); let ang = R() * 6;
  for (let w = 0; w < whorls; w++) {
    const t = Math.pow(w / (whorls - 1), .92), y = H * (.055 + .925 * t), env = Math.pow(1 - t, .82) * (.82 + .18 * Math.sin(w * 2.4 + seed)) + .025, n = Math.max(3, Math.round((lod ? 4.6 : dens) * (.62 + .5 * (1 - t)))); ang += 2.4;
    for (let b = 0; b < n; b++) {
      const a = ang + b / n * 6.2832 + (R() - .5) * .5, L = Rm * env * (.72 + R() * .5) + .12, dead = !lod && t < .07 && R() < .5; if (dead) continue;
      const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), droop = -.42 * (1 - t) + .55 * t * t + (R() - .5) * .16, wd = L * (lod ? .78 : .60) + .1, side = new THREE.Vector3(-dir.z, 0, dir.x), ph = R(), vr = R() < .5 ? 0 : .5, y0 = y + (R() - .5) * H / whorls * .7;
      const cards = 2;
      for (let c = 0; c < cards; c++) {
        const roll = c ? (R() < .5 ? -1 : 1) * (.75 + R() * .3) : (R() - .5) * .5, sd = side.clone().multiplyScalar(Math.cos(roll)).add(new THREE.Vector3(0, Math.sin(roll), 0)); let prev = null;
        for (let s = 0; s <= segs; s++) {
          const f = s / segs, dy = droop * L * f + .30 * L * f * f * (1 - t * .7), ctr = new THREE.Vector3(dir.x * L * f, y0 + dy, dir.z * L * f), sag = -.10 * wd; const row = [];
          for (const q of lod ? [-1, 1] : [-1, 0, 1]) { const p = ctr.clone().addScaledVector(sd, q * wd * .5); if (q) p.y += sag * (c ? .3 : 1); const nn = dir.clone().multiplyScalar(.55 + .3 * f).add(new THREE.Vector3(0, .62 + .3 * t, 0)).addScaledVector(side, q * .35).normalize(); row.push(v(p, nn, vr + .25 + q * .235, f * .97 + .015, f * L, clamp(.22 + .78 * Math.pow(f, .8), 0, 1) * (.72 + .28 * t), 0, ph)); }
          if (prev) for (let k = 0; k < row.length - 1; k++) I.push(prev[k], prev[k + 1], row[k], prev[k + 1], row[k + 1], row[k]); prev = row;
        }
      }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setAttribute('aT', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); return g;
}

const WINDV = /* glsl */`
in vec4 aI, aJ; in vec4 aT; uniform vec2 uFade; out vec3 vP,vN; out vec2 vU; out vec4 vT; out float vLoad; flat out float vHue; out float vFade;
void place(float H, bool shadow){
  float sc=aI.w, c=cos(aJ.x), s=sin(aJ.x); vec3 l=position*sc; float load=snowG(aI.xz).g; vLoad=load;
  float hy=sat(position.y/H); float fl=aT.x*sc;
  l.y-=load*fl*(.10+.10*(1.-hy))*(1.-aT.z); // snow-laden boughs hang lower
  vec3 w=vec3(l.x*c+l.z*s,l.y,-l.x*s+l.z*c); vec2 wv=windAt(aI.xz); float V=length(wv); vec2 wd=V>.01?wv/V:vec2(0);
  float ph=aJ.w*6.28; float sway=(.55+.45*sin(uTime*(1.1+.5*aJ.w)+ph))*V*V*.00042+V*.0011; w.xz+=wd*sway*hy*hy*H*sc*(1.-.35*load);
  float fq=uTime*(3.2+aT.w*3.)+aT.w*40.+ph; float am=fl*V*.0075*(1.-.55*load); w+=vec3(wd.x*sin(fq),.8*sin(fq*1.31+1.),wd.y*sin(fq))*am; w.xz+=wd*fl*V*.006*(1.-.5*load);
  vP=aI.xyz+w; vN=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c); vU=uv; vT=aT; vHue=aJ.z;
}`;
const TVERT = WINDV + `uniform float uTH; uniform vec3 uCam; void main(){ place(uTH,false); float d=distance(uCam.xz,aI.xz); vFade=uFade.x<0.?1.-smoothstep(-uFade.x,-uFade.y,d):smoothstep(uFade.x,uFade.y,d)*(1.-smoothstep(uFade2,uFade2+14.,d)); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`.replace('uniform vec3 uCam;', 'uniform vec3 uCam; uniform float uFade2;');
const TFRAG = /* glsl */`
in vec3 vP,vN; in vec2 vU; in vec4 vT; in float vLoad,vFade; flat in float vHue; uniform sampler2D tSpray,tSprayN;
void main(){ if(vP.y<uClipY) discard; float r=ign(gl_FragCoord.xy); if(vFade<.999&&r>vFade) discard;
  vec3 V=uCam-vP; float dist=length(V); V/=dist; vec3 n=normalize(vN); Surf s; s.key=1.; s.emi=vec3(0); s.f0=.03; s.sss=.0; float a=1.;
  if(vT.z>.5){ float b=texture(tNoise,vec2(vU.x*.9,vU.y*.18)).g, b2=texture(tNoise,vec2(vU.x*2.5,vU.y*.5)).b; s.alb=mix(vec3(.05,.036,.028),vec3(.17,.125,.095),b)*(.55+.6*b2); vec2 wd=uWind.xy; float pl=smoothstep(.35,.85,dot(n.xz,-wd)*.6+.4+ (b-.5))*sat(vLoad*1.6-.35)*.5*smoothstep(.35,.6,b2); s.alb=mix(s.alb,snowAlbedo(0.,uWet),pl); s.rough=.9; s.ao=.55; s.sss=pl; }
  else { vec4 t=texture(tSpray,vU); vec3 tn=texture(tSprayN,vU).xyz*2.-1.; float up=gl_FrontFacing?1.:-1.;
    float sn=texture(tNoise,vP.xz*.55+vT.w).r+ .35*(texture(tNoise,vU*2.+vT.w).g-.5)+(dist<40.?.42*(texture(tNoise,vU*vec2(11.,6.)+vT.w).g-.5):0.); float cov=smoothstep(1.06-vLoad*1.05,1.34-vLoad*.98,sn*.66+.40*vT.y+.24*n.y); 
    vec2 q0=dFdx(vU)*vec2(2048.,1024.),q1=dFdy(vU)*vec2(2048.,1024.); float ml=max(.5*log2(max(dot(q0,q0),dot(q1,q1))),0.); float lod=1.+min(ml*.36,1.7); a=max(t.a*lod,t.b*cov*.84); a=(a-.42)/max(fwidth(a),.0008)+.5; if(a<.35) discard; a=sat(a);
    vec3 g=mix(vec3(.012,.030,.018),vec3(.044,.078,.040),t.r)*mix(vec3(.8,.95,1.1),vec3(1.25,1.08,.72),vHue); g=mix(g,vec3(.075,.05,.035),t.g); g*=1.+.5*vT.y*vT.y;
    float sm=cov*smoothstep(.05,.50,t.b+.25*t.a*smoothstep(20.,70.,dist))*(gl_FrontFacing?1.:.35); s.alb=mix(g,snowAlbedo(0.,uWet),sm); n=normalize(n+vec3(tn.x,0.,tn.y)*.55*(1.-.6*sm)); if(dist<45.&&sm>.02){ vec2 e=vec2(3./2048.,3./1024.); vec2 gb=vec2(texture(tSpray,vU+vec2(e.x,0.)).b-texture(tSpray,vU-vec2(e.x,0.)).b,texture(tSpray,vU+vec2(0.,e.y)).b-texture(tSpray,vU-vec2(0.,e.y)).b); n=normalize(n-vec3(gb.x,0.,gb.y)*2.6*sm*(1.-smoothstep(20.,45.,dist))); } s.rough=mix(.62,.7,sm); s.sss=.45+.55*sm; s.ao=vT.y*mix(1.,mix(.55,1.,smoothstep(.15,.85,t.b)),sm); }
  s.n=n; vec3 c=shade(s,vP,V,r*6.283); 
  float th=pow(sat(dot(-V,uKeyDir)),5.)*(1.-vT.z)*vT.y; if(th>.01) c+=uKeyCol*th*.028*vec3(.7,.9,.5)*terrainSun(vP)*cloudSun(vP);
  oCol=vec4(c,a); }`;
const TDV = WINDV + `uniform float uTH; void main(){ place(uTH,true); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const TDF = `in vec2 vU; in vec4 vT; in float vLoad; uniform sampler2D tSpray; void main(){ if(vT.z<.5){ vec4 t=texture(tSpray,vU); if(max(t.a*1.3,t.b*vLoad)<.38) discard; } oCol=vec4(1.); }`;

// impostors ------------------------------------------------------------------
const VIEWS = 8;
const IMPV = /* glsl */`in vec4 aI,aJ; uniform vec2 uFade; uniform vec3 uCam; uniform vec4 uImp; out vec3 vP; out vec2 vU; flat out vec4 vV; flat out vec3 vR; out float vLoad,vFade; flat out float vHue; uniform vec3 uFwd; uniform float uShadowPass;
void main(){ vec3 c0=uShadowPass>.5?aI.xyz-uFwd*100.:uCam; vec2 d=c0.xz-aI.xz; float dist=length(d); vFade=uShadowPass>.5?1.:smoothstep(uFade.x,uFade.y,dist); d/=max(dist,.001); vec3 r=vec3(d.y,0,-d.x); float sc=aI.w; float v=aJ.y; float W=uImp[int(v)]*sc, H=uImp.w*sc;
  vec3 up=vec3(0,1,0); if(uShadowPass>.5) up=vec3(0,1,0); vec3 p=aI.xyz+r*(uv.x-.5)*W*2.+up*(uv.y*H*1.04-.25*sc); vec2 wv=windAt(aI.xz); float V=length(wv); p.xz+=wv*V*.00035*uv.y*uv.y*H*(.6+.4*sin(uTime*1.3+aJ.w*6.28));
  float an=atan(d.y,d.x)+aJ.x; float k=an/(6.28318)*${VIEWS}.; k=mod(k+${VIEWS * 4}.,${VIEWS}.); float k0=floor(k); vV=vec4(k0,mod(k0+1.,${VIEWS}.),fract(k),v); vU=uv; vP=p; vR=r; vLoad=dist<900.?snowG(aI.xz).g:uSnowFar.y; vHue=aJ.z; if(vFade<=0.) p=vec3(1e9); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const IMPF = /* glsl */`in vec3 vP; in vec2 vU; flat in vec4 vV; flat in vec3 vR; in float vLoad,vFade; flat in float vHue; uniform sampler2D tIA,tIB;
void main(){ if(vP.y<uClipY) discard; float r=ign(gl_FragCoord.xy); if(vFade<.999&&r>vFade) discard; float vw=r*.98+.01<vV.z?vV.y:vV.x; if(fwidth(vU.x)>.06) vw=vV.z>.5?vV.y:vV.x; vec2 u=vec2((vw+vU.x*.96+.02)/${VIEWS}.,(vV.w+vU.y*.98+.01)/3.); vec2 gx=dFdx(vU)*vec2(.12,.327),gy=dFdy(vU)*vec2(.12,.327); vec4 A=textureGrad(tIA,u,gx,gy), B=textureGrad(tIB,u,gx,gy); 
  float md=length(gx)*2048.; float a=max(A.a,A.b*sat(vLoad*1.2-.35)*.8)*(1.+min(max(log2(md+.001),0.)*.45,1.6)); a=(a-.42)/max(fwidth(a),.0008)+.5; if(a<.35) discard;
  vec3 ln=B.xyz*2.-1.; vec3 fw=vec3(-vR.z,0,vR.x); fw=normalize(uCam*vec3(1,0,1)-vP*vec3(1,0,1)); vec3 n=normalize(vR*ln.x+vec3(0,1,0)*ln.y+fw*max(ln.z,.05)+1e-4); vec3 V=uCam-vP; float dist=length(V); V/=dist;
  float ao=B.a; float sn=texture(tNoise,vP.xz*.35+vP.y*.13).r; float cov=smoothstep(1.06-vLoad*1.05,1.40-vLoad*.98,sn*.66+.40*ao+.24*n.y)*smoothstep(-.1,.35,ln.y+.1)*.82; vec3 g=mix(vec3(.012,.030,.018),vec3(.044,.078,.040),A.r)*mix(vec3(.8,.95,1.1),vec3(1.25,1.08,.72),vHue); g=mix(g,vec3(.075,.05,.035),A.g); g*=1.+.5*ao*ao;
  Surf s; s.key=1.; s.emi=vec3(0); s.f0=.03; s.alb=mix(g,snowAlbedo(0.,uWet),cov*.92); s.rough=.75; s.sss=.45+.5*cov; s.ao=ao; s.n=n; oCol=vec4(shade(s,vP,V,r*6.283),sat(a)); }`;
const IMPD = `in vec2 vU; flat in vec4 vV; in float vLoad; uniform sampler2D tIA; void main(){ vec2 u=vec2((vV.x+vU.x*.96+.02)/${VIEWS}.,(vV.w+vU.y*.98+.01)/3.); vec4 A=textureLod(tIA,u,1.); if(max(A.a,A.b*vLoad)<.4) discard; oCol=vec4(1.); }`;

function bakeImpostors(geos, H, spray) {
  const TW = 256, TH = 512, t = new THREE.WebGLRenderTarget(TW * VIEWS, TH * 3, { count: 2, samples: 4, depthBuffer: true, type: THREE.UnsignedByteType, colorSpace: THREE.NoColorSpace }); const widths = [];
  const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { tS: { value: spray.spray }, uA: { value: 0 }, uW: { value: 1 }, uH: { value: H }, uC: { value: new THREE.Vector4() } }, vertexShader: `precision highp float; in vec3 position,normal; in vec2 uv; in vec4 aT; uniform float uA,uW,uH; uniform vec4 uC; out vec3 n; out vec2 u; out vec4 t; void main(){ float c=cos(uA),s=sin(uA); vec3 p=vec3(position.x*c+position.z*s,position.y,-position.x*s+position.z*c); n=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c); u=uv; t=aT; vec2 q=vec2(p.x/uW*.5+.5,(p.y+.25)/(uH*1.04)); q.x=q.x; vec2 cell=(uC.xy+vec2((q.x-.02)/.96*.96+.02*0.+.0,q.y)); q=vec2((uC.x+q.x*.96+.02)/${VIEWS}.,(uC.y+q.y*.98+.01)/3.); gl_Position=vec4(q*2.-1.,-p.z*.02,1.); }`, fragmentShader: `precision highp float; in vec3 n; in vec2 u; in vec4 t; uniform sampler2D tS; layout(location=0) out vec4 a; layout(location=1) out vec4 b; void main(){ vec4 s=t.z>.5?vec4(.5,1.,0.,1.):texture(tS,u); if(max(s.a,s.b*.7)<.3) discard; a=vec4(s.r,s.g,1.,step(.3,s.a)); b=vec4(normalize(n)*.5+.5,t.y); }` });
  const s = new THREE.Scene(), cam = new THREE.Camera(); gpu.r.setRenderTarget(t); gpu.r.setClearColor(0, 0); gpu.r.clear(); const ac = gpu.r.autoClear; gpu.r.autoClear = false;
  geos.forEach((g, v) => { g.computeBoundingBox(); let w = 0; const p = g.attributes.position; for (let i = 0; i < p.count; i++) w = Math.max(w, Math.hypot(p.getX(i), p.getZ(i))); widths.push(w); const me = new THREE.Mesh(g, m); me.frustumCulled = false; s.add(me); m.uniforms.uW.value = w; for (let k = 0; k < VIEWS; k++) { m.uniforms.uA.value = k / VIEWS * Math.PI * 2 - Math.PI / 2; m.uniforms.uC.value.set(k, v, 0, 0); m.uniformsNeedUpdate = true; gpu.r.render(s, cam); } s.remove(me); });
  gpu.r.autoClear = ac;
  const mk = frag => { const o = rt(TW * VIEWS, TH * 3, { type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 }); new Pass(frag, { a: { value: t.textures[0] }, b: { value: t.textures[1] } }).render(o); return o.texture; };
  const D = `uniform sampler2D a,b; void main(){ vec2 px=vec2(1./${TW * VIEWS}.,1./${TH * 3}.); vec4 A=texture(a,vUv),B=texture(b,vUv); float k=A.b; if(k<.95){ vec4 sa=vec4(0),sb=vec4(0); float w=0.; for(int y=-5;y<=5;y++)for(int x=-5;x<=5;x++){ vec2 q=vUv+vec2(x,y)*px*2.; vec4 qa=texture(a,q); float g=qa.b*exp(-float(x*x+y*y)*.12)+1e-6; sa+=qa*g; sb+=texture(b,q)*g; w+=g; } if(w>1e-3){ sa/=w; sb/=w; A.rg=mix(sa.rg,A.rg/max(k,.01),k); B=mix(sb,B/max(k,.01),k);} else B=vec4(.5,.7,.8,.6); }`;
  return { a: mk(D + ` o=vec4(A.rg,A.b,A.a); }`), b: mk(D + ` o=B; }`), w: widths };
}

export class Forest {
  constructor(scene, shadows) {
    const H = this.H = 14; const sp = bakeSpray(); this.spray = sp;
    const hi = [spruce(11, H, 34, 4, 7.4, 0), spruce(29, H, 30, 4, 6.4, 0), spruce(53, H, 38, 4, 6.0, 0)], lo = [spruce(11, H, 17, 2, 4, 1), spruce(29, H, 15, 2, 4, 1), spruce(53, H, 18, 2, 4, 1)];
    const imp = bakeImpostors(hi, H, sp); this.colliders = [];
    this.near = 46; this.mid = 120; this.f0 = { value: new THREE.Vector2(-this.near, -(this.near + 12)) }; this.f1 = { value: new THREE.Vector2(this.near, this.near + 12) }; this.f1b = { value: this.mid }; this.f2 = { value: new THREE.Vector2(this.mid, this.mid + 14) };
    const u = { tSpray: { value: sp.spray }, tSprayN: { value: sp.nrm }, uTH: { value: H }, uFade2: this.f1b };
    const m0 = worldMaterial({ vert: TVERT, frag: TFRAG, uniforms: { ...u, uFade: this.f0 }, side: THREE.DoubleSide, alphaToCoverage: true }), m1 = worldMaterial({ vert: TVERT, frag: TFRAG, uniforms: { ...u, uFade: this.f1 }, side: THREE.DoubleSide, alphaToCoverage: true });
    const dm = depthMaterial({ vert: TDV, frag: TDF, uniforms: { ...u, uFade: this.f0 } }); 
    const iu = { tIA: { value: imp.a }, tIB: { value: imp.b }, uImp: { value: new THREE.Vector4(imp.w[0], imp.w[1], imp.w[2], H) }, uFade: this.f2, uShadowPass: { value: 0 }, uFwd: { value: new THREE.Vector3() } };
    const mi = worldMaterial({ vert: IMPV, frag: IMPF, uniforms: iu, side: THREE.DoubleSide, alphaToCoverage: true }); const dmi = depthMaterial({ vert: IMPV, frag: IMPD, uniforms: { ...iu, uShadowPass: { value: 1 }, uFwd: { value: U.uKeyDir.value.clone() } } }); this.impShadow = dmi;
    this.place(); const CAP0 = 700, CAP1 = 3600;
    const mkInst = (g, cap) => { const ig = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) ig.setAttribute(k, g.attributes[k]); ig.setIndex(g.index); ig.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage)); ig.setAttribute('aJ', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage)); ig.instanceCount = 0; return ig; };
    this.lod = [hi.map(g => mkInst(g, CAP0)), lo.map(g => mkInst(g, CAP1))]; this.cap = [CAP0, CAP1]; this.meshes = [];
    this.lod.forEach((L, l) => L.forEach(g => { const me = new THREE.Mesh(g, l ? m1 : m0); me.frustumCulled = false; scene.add(me); this.meshes.push(me); shadows.add(me, dm, l ? [1] : [0, 1]); }));
    // distant trees: one static instanced draw per 256 m chunk
    this.chunks.forEach(c => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aI', new THREE.InstancedBufferAttribute(c.I, 4)); g.setAttribute('aJ', new THREE.InstancedBufferAttribute(c.J, 4)); g.instanceCount = c.n; g.boundingSphere = c.sphere; const me = new THREE.Mesh(g, mi); me.frustumCulled = true; c.mesh = me; scene.add(me); if (Math.hypot(c.cx, c.cz) < 900) { c.tw = shadows.add(me, dmi, [2]); } });
    this.last = new THREE.Vector3(1e9, 0, 0);
  }
  place() {
    const R = rng(4242), cells = this.cells = new Map(), ch = new Map(); this.total = 0; const CELL = 32;
    const ok = (x, z, near) => { const F = forestAt(x, z), r = Math.hypot(x, z); if (lakeAt(x, z) > .02 || lakeDist(x, z) < 9) return 0; const h = heightAt(x, z); if (h > 430) return 0; const n = normalAt(x, z, 4), sl = Math.sqrt(1 - n.y * n.y) / n.y; if (sl > .95) return 0; let d = smooth(.43, .56, F); d *= 1 - smooth(300, 430, h) * .97; d *= 1 - smooth(.6, .95, sl); if (r < 380) { if (pathMask(x, z) > .02) return 0; for (const s of SITES) { const q = Math.hypot(x - s.x, z - s.z); if (q < 11.5) return 0; if (q < 24) d *= .35; } if (Math.hypot(x - FIRE.x, z - FIRE.z) < 13) return 0; d = Math.max(d, .06); } return d; };
    const add = (x, z, sc, near) => {
      const y = heightAt(x, z) - .1, v = Math.floor(R() * 3), J = [R() * 6.283, v, R(), R()], I = [x, y, z, sc]; this.total++;
      if (Math.max(Math.abs(x), Math.abs(z)) < SNOWW / 2 - 4) { splat(x, z, 2.7 * sc, 2, .92, .25); splat(x, z, .8, 1, .16, .2); this.colliders.push({ x, z, r: .24 * sc + .1, tree: sc }); }
      const k = Math.floor(x / CELL) + ',' + Math.floor(z / CELL); let c = cells.get(k); if (!c) cells.set(k, c = { x: (Math.floor(x / CELL) + .5) * CELL, z: (Math.floor(z / CELL) + .5) * CELL, t: [] }); c.t.push([...I, ...J]);
      const q = Math.floor(x / 256) + ',' + Math.floor(z / 256); let e = ch.get(q); if (!e) ch.set(q, e = { a: [], b: [] }); e.a.push(...I); e.b.push(...J);
    };
    for (let z = -400; z < 400; z += 5.1) for (let x = -400; x < 400; x += 5.1) { const X = x + (R() - .5) * 4.6, Z = z + (R() - .5) * 4.6, d = ok(X, Z, 1); if (R() < d) add(X, Z, R() < .22 ? .28 + R() * .3 : .62 + Math.pow(R(), 1.5) * .85); }
    for (let z = -2100; z < 2100; z += 8.4) for (let x = -2100; x < 2100; x += 8.4) { if (Math.max(Math.abs(x), Math.abs(z)) < 402) continue; const X = x + (R() - .5) * 8, Z = z + (R() - .5) * 8, d = ok(X, Z, 0); if (R() < d * .95) add(X, Z, .7 + Math.pow(R(), 1.4) * .8); }
    this.chunks = [...ch.values()].map(e => { const I = new Float32Array(e.a), n = I.length / 4; let mx = 1e9, Mx = -1e9, mz = 1e9, Mz = -1e9, my = 1e9, My = -1e9; for (let i = 0; i < n; i++) { mx = Math.min(mx, I[i * 4]); Mx = Math.max(Mx, I[i * 4]); mz = Math.min(mz, I[i * 4 + 2]); Mz = Math.max(Mz, I[i * 4 + 2]); my = Math.min(my, I[i * 4 + 1]); My = Math.max(My, I[i * 4 + 1]); } const c = new THREE.Vector3((mx + Mx) / 2, (my + My) / 2 + 9, (mz + Mz) / 2); return { I, J: new Float32Array(e.b), n, cx: c.x, cz: c.z, sphere: new THREE.Sphere(c, Math.hypot(Mx - mx, My - my + 24, Mz - mz) / 2 + 8) }; });
  }
  setRange(near, mid) { this.near = near; this.mid = mid; this.f0.value.set(-near, -(near + 12)); this.f1.value.set(near, near + 12); this.f1b.value = mid; this.f2.value.set(mid, mid + 14); this.last.x = 1e9; }
  update(cam, frustum) {
    this.impShadow.uniforms.uFwd.value.copy(U.uKeyDir.value).multiplyScalar(-1);
    if (this.last.distanceToSquared(cam) < 4) return; this.last.copy(cam); const n = [[0, 0, 0], [0, 0, 0]], C = 32, R = this.mid + 30;
    for (let j = Math.floor((cam.z - R) / C); j <= Math.floor((cam.z + R) / C); j++) for (let i = Math.floor((cam.x - R) / C); i <= Math.floor((cam.x + R) / C); i++) { const c = this.cells.get(i + ',' + j); if (!c) continue; for (const t of c.t) { const d = Math.hypot(t[0] - cam.x, t[2] - cam.z); for (let l = 0; l < 2; l++) { if (l ? (d < this.near - 3 || d > this.mid + 17) : d > this.near + 15) continue; const v = t[5], k = n[l][v]; if (k >= this.cap[l]) continue; const g = this.lod[l][v], a = g.attributes.aI.array, b = g.attributes.aJ.array; a[k * 4] = t[0]; a[k * 4 + 1] = t[1]; a[k * 4 + 2] = t[2]; a[k * 4 + 3] = t[3]; b[k * 4] = t[4]; b[k * 4 + 1] = t[5]; b[k * 4 + 2] = t[6]; b[k * 4 + 3] = t[7]; n[l][v]++; } } }
    this.lod.forEach((L, l) => L.forEach((g, v) => { g.instanceCount = n[l][v]; g.attributes.aI.needsUpdate = g.attributes.aJ.needsUpdate = true; }));
  }
}
