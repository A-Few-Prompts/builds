// Camera-centred geometry clipmap with geomorphing; every vertex is displaced by the live snowpack.
import * as THREE from 'three';
import { worldMaterial, U, WORLD } from './common.js';

function clipGeometry(N, levels) {
  const pos = [], idx = [];
  for (let l = 0; l < levels; l++) {
    const base = pos.length / 3, n = N + 1; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) pos.push(i - N / 2, l, j - N / 2);
    const h = l ? N / 4 - 1 : -1;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i - N / 2, z = j - N / 2; if (x >= -h && x + 1 <= h && z >= -h && z + 1 <= h) continue; const a = base + j * n + i; if ((i + j) & 1) idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); else idx.push(a, a + n, a + n + 1, a, a + n + 1, a + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1)); return g;
}
const VERT = /* glsl */`
uniform vec2 uFocus; uniform float uS0,uHalf; out vec3 vP; out float vDepth; out float vBase;
void main(){ float l=position.y, s=uS0*exp2(l); vec2 c=floor(uFocus/(2.*s)+.5)*2.*s; vec2 g=position.xz;
  float m=smoothstep(uHalf*.72,uHalf*.94,max(abs(g.x),abs(g.y))); g-=fract(g*.5)*2.*m; vec2 p=c+g*s;
  vec4 G=snowG(p); vec4 D=defAt(p); vec4 T=terr(p); vec2 e=vec2(3.,0); float sl=s>1.5?length(vec2(terrFast(p+e).r-terrFast(p-e).r,terrFast(p+e.yx).r-terrFast(p-e.yx).r))/6.:0.;
  float d=max(snowDepthRaw(p,G,D,1.),0.); if(s>1.5) d*=slopeHold(sl);
  vBase=T.r; vDepth=d; vP=vec3(p.x,T.r+d,p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const FRAG = /* glsl */`
in vec3 vP; in float vDepth; in float vBase; uniform sampler2D tRefl; uniform vec2 uRes; uniform float uSnowfall,uTransport; uniform vec4 uCursor;
float cracks(vec2 p, float w){ float a=textureLod(tNoise,p*.021,0.).b; return smoothstep(w,0.,a); }
void main(){
  if(vP.y<uClipY) discard;
  vec2 p=vP.xz; vec3 Vv=uCam-vP; float dist=length(Vv); vec3 V=Vv/dist; float px=dist*.0011; float rot=ign(gl_FragCoord.xy)*6.283;
  vec4 G=snowG(p), D=defAt(p), T=terr(p);
  // geometric normal rebuilt per pixel from each layer at its own scale
  float e1=max(1.4,px*2.); vec2 gh=vec2(terr(p+vec2(e1,0)).r-T.r, terr(p+vec2(0,e1)).r-T.r)/e1;
  float slope=length(gh);
  float dsn=snowDepthRaw(p,G,D,0.);
  vec2 gs=vec2(0); float def=defH(D);
  if(dist<900.){ float e2=max(.4,px); gs=vec2(snowG(p+vec2(e2,0)).r-G.r,snowG(p+vec2(0,e2)).r-G.r)/e2; }
  bool inD=max(abs(p.x-uDef1.x),abs(p.y-uDef1.y))<uDef1.z*.49; vec2 gd=vec2(0);
  if(inD){ bool in0=max(abs(p.x-uDef0.x),abs(p.y-uDef0.y))<uDef0.z*.45; float e3=max(in0?uDef0.z/uDef0.w*1.2:uDef1.z/uDef1.w*1.2,px); gd=vec2(defH(defAt(p+vec2(e3,0)))-defH(defAt(p-vec2(e3,0))),defH(defAt(p+vec2(0,e3)))-defH(defAt(p-vec2(0,e3))))/(2.*e3); }
  float hard=smoothstep(.05,.4,G.r)*(1.-smoothstep(120.,420.,dist)); float e4=max(.12,px); vec2 gr=vec2(ripple(p+vec2(e4,0),1.)-ripple(p-vec2(e4,0),1.),ripple(p+vec2(0,e4),1.)-ripple(p-vec2(0,e4),1.))/(2.*e4)*hard*1.6;
  float depth=max(snowDepthRaw(p,G,D,1.),0.); if(dist>150.) depth*=mix(1.,slopeHold(slope),smoothstep(150.,300.,dist));
  // rock and high-country detail
  float nA=texture(tNoise,p*.011).r, nB=texture(tNoise,p*.067+.4).g, nC=texture(tNoise,p*.9).g, nD=texture(tNoise,p*4.3).a;
  float strata=texture(tNoise,vec2(dot(p,vec2(.7,.7))*.0035,vP.y*.022+nA*.35)).g;
  vec3 gn=normalize(vec3(-gh.x,1.,-gh.y)); vec3 tw=pow(abs(gn),vec3(3.)); tw/=tw.x+tw.y+tw.z; vec3 rq=vec3(vP.x,vP.y*.55,vP.z); 
  #define RK(q) (texture(tNoise,(q).zy).g*tw.x+texture(tNoise,(q).xz).g*tw.y+texture(tNoise,(q).xy).g*tw.z)
  #define RC(q) (texture(tNoise,(q).zy).b*tw.x+texture(tNoise,(q).xz).b*tw.y+texture(tNoise,(q).xy).b*tw.z)
  float rk0=RK(rq*.0065)*.6+RK(rq*.031)*.3, rkx=RK(rq*.0065+vec3(.006,0,0))*.6+RK(rq*.031+vec3(.012,0,0))*.3, rkz=RK(rq*.0065+vec3(0,0,.006))*.6+RK(rq*.031+vec3(0,0,.012))*.3, crk=RC(rq*.004)*.6+RC(rq*.017)*.4;
  float rs=smoothstep(.45,1.1,slope); vec2 gRock=vec2(rkx-rk0,rkz-rk0)*13.*rs;
  float lake=smoothstep(.45,.55,T.g);
  // snow cover
  float thr=.018+.05*(nB-.5)*2.+.018*(nC-.5)*2.*(1.-.6*lake); float cover=smoothstep(thr-.02-.012*lake,thr+.03+.03*lake,depth+.012);
  float steep=slopeHold(slope*(1.+.9*(strata-.5))+(nA-.5)*.5+(rk0-.42)*1.6-(.5-crk)*.25-.10); cover=min(cover,mix(1.,smoothstep(.12,.45,steep),smoothstep(60.,220.,dist)+smoothstep(.6,1.,slope)*(1.-lake)));
  cover=sat(cover); float comp=sat(max(G.b*.8,-D.g)); float wet=uWet;
  float micro=(1.-smoothstep(6.,38.,dist)); vec2 gm=(vec2(texture(tNoise,p*2.3+vec2(.0025,0)).g-texture(tNoise,p*2.3).g,texture(tNoise,p*2.3+vec2(0,.0025)).g-texture(tNoise,p*2.3).g)*1.8+vec2(nD-.5,texture(tNoise,p*4.3+.5).a-.5)*.16)*micro*(1.-.5*comp);
  vec2 g=gh+gs+gd+gr+gm+gRock*(1.-cover); vec3 n=normalize(vec3(-g.x,1.,-g.y));
  Surf s; s.key=1.; s.emi=vec3(0); s.f0=.03; s.ao=1.;
  // horizon self-shadowing inside footprints, furrows and sculpted snow
  if(inD&&dist<45.&&uKeyDir.y>.01){ float st=.022*(1.+dist*.12); vec2 ld=normalize(uKeyDir.xz+1e-5); float tn=uKeyDir.y/max(length(uKeyDir.xz),.02); float occ=0.; for(int i=1;i<=12;i++){ float t=st*float(i)*(1.+float(i)*.12)*(.7+.6*fract(rot)); float hh=defH(defAt(p+ld*t))-def-tn*t; occ=max(occ,hh/(t*.35+.012)); } s.key*=1.-smoothstep(.0,1.,occ)*.92*(1.-smoothstep(28.,45.,dist)); }
  if(inD){ float cav=max(-def,0.); s.ao*=1.-.42*smoothstep(.02,.45,cav)*smoothstep(.5,.0,abs(length(gd))*.25+.0)-.1*smoothstep(.1,1.2,length(gd)); }
  vec3 snowC=snowAlbedo(comp,wet); snowC*=.965+.06*(nA-.5)+.03*(nC-.5);
  // ground under the pack
  vec3 soil=mix(vec3(.085,.068,.048),vec3(.16,.135,.08),nB); vec3 straw=mix(vec3(.21,.17,.09),vec3(.12,.12,.06),nC); float gmk=smoothstep(.42,.6,nA+.25*(nC-.5)); vec3 grd=mix(soil,straw,gmk*(1.-smoothstep(.4,.8,slope)));
  vec4 st=textureLod(tSite,p/768.+.5,0.); if(max(abs(p.x),abs(p.y))<380.) { grd=mix(grd,vec3(.19,.155,.115)*(.7+.6*nC),st.r); grd=mix(grd,vec3(.018),smoothstep(.55,.95,st.a)); }
  vec3 rock=mix(vec3(.12,.12,.128),vec3(.30,.28,.26),strata*.55+rk0*.6)*(.35+1.25*rk0)*mix(.45,1.,smoothstep(.0,.35,crk)); grd=mix(grd,rock,smoothstep(.5,.95,slope+(nB-.5)*.3)); grd*=mix(1.,.45,uWet*.8);
  float forest=smoothstep(.46,.60,T.b)*smoothstep(560.,700.,dist)*0.; 
  s.alb=mix(grd,snowC,cover); s.rough=mix(.9,mix(.62,.38,max(comp*.7,wet)),cover); s.sss=cover; s.n=n; s.f0=mix(.03,.028,cover);
  vec3 col;
  float ice=lake*(1.-cover);
  col=shade(s,vP,V,rot);
  if(cover>.02&&dist<130.){ float gl=glints(vP,n,V,uKeyDir,dist); float sh=terrainSun(vP)*cloudSun(vP)*s.key*csm(vP,n,rot); col+=uKeyCol*gl*sh*cover*(1.-wet)*(1.-.6*comp)*3.2*(1.-smoothstep(60.,130.,dist));
    for(int i=0;i<${8};i++){ vec4 lp=uLP[i]; if(lp.w<=0.) continue; vec3 d=lp.xyz-vP; float r2=dot(d,d); if(r2<lp.w*lp.w*.5) col+=uLC[i].rgb/(r2+.5)*glints(vP,n,V,d*inversesqrt(r2),dist)*cover*.8; } }
  if(ice>.003){ // clear black ice with parallax fracture sheets, trapped bubbles and planar reflections
    vec2 rv=-V.xz/max(V.y,.08)*.72; float f1=cracks(p,.13),f2=cracks(p+rv*.07,.2)*.6,f3=cracks(p*1.3+rv*.22+5.,.3)*.35; float fr=sat(f1*.8+f2+f3); 
    vec2 bq=(p+rv*.12)*7.; float bub=smoothstep(.32,.1,length(fract(bq)-.5-(h22(floor(bq))-.5)*.5))*step(.84,h21(floor(bq)+9.))*smoothstep(.5,.75,textureLod(tNoise,p*.03,0.).r);
    vec2 wob=(vec2(texture(tNoise,p*.12).r,texture(tNoise,p*.12+.5).r)-.5)*.05+(vec2(nC,nD)-.5)*.012; vec3 ni=normalize(vec3(wob.x+f1*.05,1.,wob.y));
    vec3 body=mix(vec3(.010,.030,.038),vec3(.03,.085,.10),texture(tNoise,p*.018+rv*.004).r); Surf q=s; q.n=ni; q.alb=mix(body,vec3(.42,.55,.62),sat(fr*.75+bub*.6)); q.alb=mix(q.alb,vec3(.6,.68,.74),.10*smoothstep(.45,.8,nB)); q.rough=1.; q.f0=0.; q.sss=.15; q.ao=.8;
    vec3 ic=shade(q,vP,V,rot); float F=.025+.975*pow(1.-max(dot(ni,V),0.),5.); { vec3 H=normalize(uKeyDir+V); float sh=terrainSun(vP)*cloudSun(vP); if(sh>.01) sh*=csm(vP,ni,rot); ic+=uKeyCol*sh*ggx(sat(dot(ni,H)),.03+.2*fr)*.02*sat(dot(ni,uKeyDir)); } 
    if(uReflPass<.5){ vec2 sc=gl_FragCoord.xy/uRes; vec2 off=wob*vec2(1.,1.6)*min(1.,6./dist+.25); vec3 r=vec3(0); float bl=(.0012+.004*nB)*(1.+8./dist); for(int i=0;i<5;i++){ vec2 o2=vec2(cos(float(i)*2.51+rot),sin(float(i)*2.51+rot))*bl*sqrt(float(i)*.25); r+=texture(tRefl,clamp(vec2(sc.x,1.-sc.y)+off+o2,.001,.999)).rgb; } ic=mix(ic,r/5.,F*(1.-.35*fr)); }
    col=mix(col,ic,ice); }
  // spindrift streaming over the surface
  float tr=(G.a*9.+uTransport)*smoothstep(.01,.1,depth); if(tr>.01&&uReflPass<.5){ vec2 w=uWind.xy; vec2 q=vec2(dot(p-uWindOff*1.9,w),dot(p,vec2(-w.y,w.x))); float sn=texture(tNoise,q*vec2(.03,.17)+.05*texture(tNoise,p*.02).r).r; sn*=texture(tNoise,q*vec2(.011,.06)*.9).r*2.; float a=smoothstep(.5,.85,sn)*sat(tr)*.62*(1.-smoothstep(150.,500.,dist)); vec3 air=(ambient(vec3(0,1,0))*.9+uKeyCol*terrainSun(vP)*cloudSun(vP)*.45)/PI; col=mix(col,air,a); }
  if(uCursor.w>0.){ float r=abs(length(p-uCursor.xy)-uCursor.z); float w=max(.012,px*1.6); col=mix(col,vec3(1.,.72,.38)*(.25+dot(col,vec3(.4))),smoothstep(w*1.6,w*.5,r)*.85*uCursor.w); }
  oCol=vec4(col,1.);
}`;

export class Terrain {
  constructor(N = 192) {
    this.focus = new THREE.Vector2(); this.uS0 = { value: .04 }; this.uHalf = { value: N / 2 }; this.cursor = { value: new THREE.Vector4(0, 0, .5, 0) };
    this.mat = worldMaterial({ vert: VERT, frag: FRAG, uniforms: { uFocus: { value: this.focus }, uS0: this.uS0, uHalf: this.uHalf, uCursor: this.cursor } });
    this.mesh = new THREE.Mesh(clipGeometry(N, 11), this.mat); this.mesh.frustumCulled = false; this.N = N;
  }
  setDetail(N) { if (N === this.N) return; this.N = N; this.uHalf.value = N / 2; this.mesh.geometry.dispose(); this.mesh.geometry = clipGeometry(N, 11); }
  update(x, z, alt) { this.focus.set(x, z); const base = .04 * 192 / this.N; this.uS0.value = base * Math.pow(2, Math.max(0, Math.floor(Math.log2(Math.max(alt, 1) / 7)))); }
}
