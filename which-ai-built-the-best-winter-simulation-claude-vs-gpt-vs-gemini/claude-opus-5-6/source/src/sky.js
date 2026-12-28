// Physically based atmosphere (transmittance / multiple scattering / sky-view tables), raymarched cloud dome,
// terrain and cloud shadow maps, hemispheric ambient, stars, moon and aurora.
import * as THREE from 'three';
import { Pass, rt, gpu, PingPong, clamp, smooth } from './gpu.js';
import { NOISE, U, WORLD, worldMaterial } from './common.js';

const ATM = /* glsl */`
const float Rg=6360., Rt=6460.; const vec3 bR=vec3(5.802e-3,13.558e-3,33.1e-3), bO=vec3(.650e-3,1.881e-3,.085e-3); uniform float uMie;
void medium(float h, out vec3 sR, out float sM, out vec3 ext){ float dR=exp(-h/8.), dM=exp(-h/1.2)*uMie, dO=max(0.,1.-abs(h-25.)/15.); sR=bR*dR; sM=3.996e-3*dM; ext=sR+4.44e-3*dM+bO*dO; }
float raySph(float r,float mu,float R){ float d=r*r*(mu*mu-1.)+R*R; return d<0.?-1.:-r*mu+sqrt(d); }
bool hitG(float r,float mu){ return mu<0.&&r*r*(mu*mu-1.)+Rg*Rg>=0.; }
vec2 trUV(float r,float mu){ float H=sqrt(Rt*Rt-Rg*Rg), rho=sqrt(max(0.,r*r-Rg*Rg)); float d=max(0.,-r*mu+sqrt(max(0.,r*r*(mu*mu-1.)+Rt*Rt))); float a=Rt-r,b=rho+H; return vec2((d-a)/(b-a),rho/H); }
float phR(float c){ return 3./(16.*PI)*(1.+c*c); }
float phM(float c){ float g=.8; return 3./(8.*PI)*(1.-g*g)*(1.+c*c)/((2.+g*g)*pow(1.+g*g-2.*g*c,1.5)); }
`;
const TRANS = NOISE + ATM + `void main(){ float H=sqrt(Rt*Rt-Rg*Rg), rho=H*vUv.y, r=sqrt(rho*rho+Rg*Rg); float a=Rt-r,b=rho+H,d=a+vUv.x*(b-a); float mu=d==0.?1.:clamp((H*H-rho*rho-d*d)/(2.*r*d),-1.,1.);
 vec3 t=vec3(0); float dt=d/40.; for(int i=0;i<40;i++){ float s=(float(i)+.5)*dt; float h=sqrt(r*r+s*s+2.*r*mu*s)-Rg; vec3 a1; float b1; vec3 e; medium(max(h,0.),a1,b1,e); t+=e*dt; } o=vec4(exp(-t),1.); }`;
const MULTI = NOISE + ATM + `uniform sampler2D tTrans; void main(){ float mu=vUv.x*2.-1., r=Rg+.01+vUv.y*(Rt-Rg-.02); vec3 L=vec3(0),F=vec3(0); vec3 sd=vec3(sqrt(1.-mu*mu),mu,0.);
 for(int i=0;i<64;i++){ float a=(float(i)+.5)/64.; float ct=1.-2.*a, ph=float(i)*2.39996; float st=sqrt(1.-ct*ct); vec3 d=vec3(st*cos(ph),ct,st*sin(ph)); bool g=hitG(r,d.y); float tm=g?(-r*d.y-sqrt(max(0.,r*r*(d.y*d.y-1.)+Rg*Rg))):raySph(r,d.y,Rt); float dt=tm/20.; vec3 T=vec3(1);
  for(int k=0;k<20;k++){ float s=(float(k)+.5)*dt; vec3 p=vec3(0,r,0)+d*s; float pr=length(p), h=pr-Rg; vec3 sR; float sM; vec3 e; medium(max(h,0.),sR,sM,e); vec3 st1=exp(-e*dt); float ms=dot(p,sd)/pr; vec3 sun=hitG(pr,ms)?vec3(0):texture(tTrans,trUV(pr,ms)).rgb; vec3 sc=sR+sM; vec3 I=(sc-sc*st1)/max(e,1e-7); L+=T*I*sun/(4.*PI); F+=T*I; T*=st1; }
  if(g){ vec3 p=vec3(0,r,0)+d*tm; vec3 n=normalize(p); float c=max(dot(n,sd),0.); L+=T*texture(tTrans,trUV(Rg+.01,c)).rgb*c*.6/PI; } }
 L*=4.*PI/64.; F/=64.; o=vec4(L/(1.-F),1.); }`;
const SKYV = NOISE + ATM + `uniform sampler2D tTrans,tMulti; uniform vec3 uSunDir,uMoonDir; uniform float uSunE,uMoonE;
 vec3 march(vec3 d, vec3 sd){ float r=Rg+.35; bool g=hitG(r,d.y); float tm=g?(-r*d.y-sqrt(max(0.,r*r*(d.y*d.y-1.)+Rg*Rg))):raySph(r,d.y,Rt); vec3 L=vec3(0),T=vec3(1); float c=dot(d,sd); float pr0=phR(c),pm0=phM(c); float t0=0.;
  for(int k=0;k<32;k++){ float f=(float(k)+1.)/32.; float t1=tm*f*f; float dt=t1-t0; vec3 p=vec3(0,r,0)+d*(t0+dt*.5); t0=t1; float pr=length(p); vec3 sR; float sM; vec3 e; medium(max(pr-Rg,0.),sR,sM,e); float ms=dot(p,sd)/pr; vec3 sun=hitG(pr,ms)?vec3(0):texture(tTrans,trUV(pr,ms)).rgb; vec3 mlt=texture(tMulti,vec2(ms*.5+.5,(pr-Rg)/(Rt-Rg))).rgb; vec3 S=sun*(sR*pr0+sM*pm0)+mlt*(sR+sM); vec3 a=exp(-e*dt); L+=T*(S-S*a)/max(e,1e-7); T*=a; }
  return L; }
 void main(){ float az=(vUv.x-.5)*2.*PI, v=vUv.y*2.-1.; float el=sign(v)*v*v*PI*.5; vec3 d=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az)); vec3 L=march(d,uSunDir)*uSunE; if(uMoonDir.y>-.1) L+=march(d,uMoonDir)*uMoonE; L+=vec3(.00045,.0006,.0011); o=vec4(L,1.); }`;
const N3 = NOISE + `uniform float uZ; vec3 h33(vec3 p,float n){ p=mod(p,n); return vec3(h31(p),h31(p+vec3(91.,7.,33.)),h31(p+vec3(13.,57.,71.))); }
 float wor(vec3 p,float n){ p*=n; vec3 i=floor(p),f=fract(p); float d=9.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(x,y,z); vec3 q=g+h33(i+g,n)-f; d=min(d,dot(q,q)); } return 1.-sat(sqrt(d)); }
 float vl(vec3 p,float n){ p*=n; vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float s=0.; for(int k=0;k<8;k++){ vec3 g=vec3(k&1,(k>>1)&1,(k>>2)&1); vec3 w=mix(1.-f,f,g); s+=h31(mod(i+g,n)+n)*w.x*w.y*w.z; } return s; }
 void main(){ vec3 p=vec3(vUv,uZ); float v=0.,a=.5; float n=4.; for(int i=0;i<5;i++){ v+=a*vl(p,n); n*=2.; a*=.5; } float w1=wor(p,4.)*.625+wor(p,8.)*.25+wor(p,16.)*.125, w2=wor(p,8.)*.625+wor(p,16.)*.25+wor(p,32.)*.125; float pw=sat((v-(1.-w1)*.55)/(1.-(1.-w1)*.55)); o=vec4(sat(pw*1.35),w1,w2,v); }`;

const CLOUD = /* glsl */`
uniform highp sampler3D tN3; uniform vec2 uCOff; uniform float uCloud;
const float CB=1.15, CT=3.1;
float cdens(vec3 p, bool hq){ // p in km, y altitude
  float h=(p.y-CB)/(CT-CB); if(h<0.||h>1.) return 0.; vec2 q=p.xz+uCOff; float w=textureLod(tNoise,q*.021,0.).r*.65+textureLod(tNoise,q*.057+.3,0.).r*.35; float cov=uCloud*1.32-.14+(w-.5)*mix(1.5,.35,smoothstep(.55,1.,uCloud)); if(cov<=0.) return 0.;
  float prof=smoothstep(0.,.09,h)*smoothstep(1.,mix(.25,.62,sat(cov)),h); vec4 n=textureLod(tN3,vec3(q.x,p.y*1.25,q.y)*.21,0.); float b=n.r*.75+n.g*.25; float d=sat((b*prof-(1.-sat(cov))*.72)/(.28+.72*sat(cov))); 
  if(hq&&d>0.){ vec4 e=textureLod(tN3,vec3(q.x+p.y*.3,p.y,q.y)*1.15,0.); float er=mix(e.b,1.-e.b,smoothstep(.15,.0,h)); d=sat((d-er*.26*(1.-d))/(1.-er*.26)); }
  return d*smoothstep(0.,.25,cov+.1); }
vec3 domeDir(vec2 uv){ vec2 t=uv*2.-1.; vec2 p=vec2(t.x+t.y,t.x-t.y)*.5; return normalize(vec3(p.x,1.-abs(p.x)-abs(p.y),p.y)); }
`;
export const DOMEUV = /* glsl */`vec2 domeUV(vec3 d){ vec2 p=d.xz/(abs(d.x)+max(d.y,0.)+abs(d.z)); return vec2(p.x+p.y,p.x-p.y)*.5+.5; }`;
const DOME = NOISE + `uniform sampler2D tNoise,tTrans,tSky,tPrevC; uniform vec3 uSunDir,uMoonDir; uniform float uSunE,uMoonE,uPhase,uBlend,uSeed; uniform sampler2D tAmb; uniform int uStride;\n` + ATM + CLOUD + /* glsl */`
vec2 skyUV(vec3 d){ float l=asin(clamp(d.y,-1.,1.))/(PI*.5); return vec2(atan(d.z,d.x)/(2.*PI)+.5, .5+.5*sign(l)*sqrt(abs(l))); }
float lit(vec3 p, vec3 L){ float t=0.,s=.06; vec3 q=p; float st=.07; for(int i=0;i<5;i++){ q+=L*st; t+=cdens(q,i<2)*st; st*=1.7; } return t; }
float hg(float c,float g){ return (1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*c,1.5)); }
void main(){ vec3 uAmbT=textureLod(tAmb,vec2(.5,.97),0.).rgb,uAmbB=textureLod(tAmb,vec2(.5),0.).rgb; ivec2 px=ivec2(gl_FragCoord.xy); int ph=(px.x%uStride)+(px.y%uStride)*uStride; int N=uStride*uStride; 
  if(((ph*7+3)%N)!=int(uPhase)) { o=texelFetch(tPrevC,px,0); return; }
  vec3 d=domeDir(vUv); if(d.y<.012){ o=vec4(0,0,0,1); return; }
  float r=Rg+.0, a0=raySph(r,d.y,Rg+CB), a1=raySph(r,d.y,Rg+CT); float len=min(a1-a0,14.); int ST=d.y>.25?44:56; float dt=len/float(ST); float t=a0+dt*fract(ign(gl_FragCoord.xy)+uSeed);
  bool day=uSunDir.y>-.08; vec3 Ld=day?uSunDir:uMoonDir; float E=day?uSunE:uMoonE; float c=dot(d,Ld); float pf=mix(hg(c,.72),hg(c,-.22),.38)+.35*hg(c,.93)*.3; vec3 sunC=E*texture(tTrans,trUV(Rg+2.2,Ld.y)).rgb*(hitG(Rg+2.2,Ld.y)?0.:1.);
  vec3 S=vec3(0); float T=1.; float tw=0.,ts=0.;
  for(int i=0;i<ST;i++){ vec3 p=vec3(d.x*t, sqrt(r*r+t*t+2.*r*d.y*t)-Rg, d.z*t); float dn=cdens(p,true);
    if(dn>.004){ float ex=dn*26.; float tau=lit(p,Ld)*26.; float hh=(p.y-CB)/(CT-CB); 
      // three attenuated octaves approximate multiple scattering inside the cloud
      float s0=exp(-tau)*pf, s1=exp(-tau*.35)*.5*mix(.08,pf,.4), s2=exp(-tau*.11)*.26*.08; float pw=1.-.6*exp(-ex*.35); vec3 src=sunC*(s0+s1*1.6+s2*2.2)*4.6*pw+mix(uAmbB*.7,uAmbT,sat(hh*.8+.2))/PI*1.15*(.55+.45*hh);
      float a=exp(-ex*dt); S+=T*src*(1.-a); tw+=T*(1.-a)*t; ts+=T*(1.-a); T*=a; if(T<.01) break; }
    t+=dt; }
  float dist=ts>0.?tw/ts:a0; // aerial perspective pulls distant cloud into the sky colour
  float ap=1.-exp(-dist*mix(.012,.028,sat(uMie*.12))); vec3 sk=textureLod(tSky,skyUV(normalize(vec3(d.x,max(d.y,.02),d.z))),0.).rgb; S=mix(S,sk*(1.-T),sat(ap)); float hz=smoothstep(.012,.09,d.y); T=mix(mix(1.,T,.75),T,hz); S*=mix(.75,1.,hz);
  vec4 n=vec4(S,T); o=mix(texelFetch(tPrevC,px,0),n,uBlend); }`;
const CSH = NOISE + `uniform sampler2D tNoise; uniform vec3 uKeyDir;\n` + CLOUD + `void main(){ vec2 p=(vUv-.5)*12.; vec3 L=normalize(vec3(uKeyDir.x,max(uKeyDir.y,.16),uKeyDir.z)); float t=0.; for(int i=0;i<8;i++){ float y=CB+(CT-CB)*(float(i)+.5)/8.; vec3 q=vec3(p.x+L.x/L.y*y,y,p.y+L.z/L.y*y); t+=cdens(q,false)*(CT-CB)/8./L.y; } o=vec4(mix(exp(-max(t-.06,0.)*9.),1.,.015)); }`;
const TSH = NOISE + `uniform sampler2D tH; uniform vec3 uKeyDir; void main(){ vec2 p=(vUv-.5)*${WORLD}.; vec2 d=normalize(uKeyDir.xz+1e-5); float tn=max(uKeyDir.y,.004)/max(length(uKeyDir.xz),.02); float m=-1e4; float t=6.; for(int i=0;i<64;i++){ vec2 q=(p+d*t)/${WORLD}.+.5; if(any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(1)))) break; float h=textureLod(tH,q,0.).r-tn*t; m=max(m,h); t+=3.+t*.082; } o=vec4(m); }`;
const AMB = NOISE + DOMEUV + `uniform sampler2D tSky,tClouds; uniform vec3 uKeyCol,uKeyDir; uniform float uCS,uSnowA; 
 vec2 skyUV(vec3 d){ float l=asin(clamp(d.y,-1.,1.))/(PI*.5); return vec2(atan(d.z,d.x)/(2.*PI)+.5, .5+.5*sign(l)*sqrt(abs(l))); }
 vec3 L(vec3 d){ vec3 s=textureLod(tSky,skyUV(d),0.).rgb; vec4 c=textureLod(tClouds,domeUV(d),0.); return s*c.a+c.rgb*mix(1.,.55,sat(uCS*1.2-.2)); }
 vec3 fib(int i,int n){ float y=(float(i)+.5)/float(n); float a=float(i)*2.39996; float s=sqrt(1.-y*y); return vec3(cos(a)*s,y,sin(a)*s); }
 void main(){ float az=(vUv.x-.5)*2.*PI, el=(vUv.y-.5)*PI; vec3 n=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az)); vec3 E=vec3(0),up=vec3(0); for(int i=0;i<128;i++){ vec3 d=fib(i,128); vec3 l=min(L(d),vec3(60.)); E+=l*max(dot(n,d),0.); up+=l*d.y; } float k=2.*PI/128.; E*=k; up*=k; vec3 gr=uSnowA*(up+uKeyCol*max(uKeyDir.y,0.)*uCS)/PI; E+=gr*PI*(.5-.5*n.y); o=vec4(E,1.); }`;
const PICK = `uniform sampler2D tA; void main(){ o=vec4(textureLod(tA,vec2(.5,vUv.x<.5?.97:.5),0.).rgb,1.); }`;

const SKYF = /* glsl */`
uniform sampler2D tClouds,tTrans; uniform vec3 uSunDir,uMoonDir; uniform float uSunE,uMoonE,uAurora,uStar; uniform vec4 uCel; in vec2 vN;
` + DOMEUV + ATM + /* glsl */`
vec3 starf(vec3 d){ // two cell layers on a cube projection, magnitude distributed like a real star count
  vec3 c=vec3(0); vec3 a=abs(d); vec2 uv; float f; if(a.x>a.y&&a.x>a.z){uv=d.yz/a.x;f=d.x>0.?0.:1.;}else if(a.y>a.z){uv=d.xz/a.y;f=d.y>0.?2.:3.;}else{uv=d.xy/a.z;f=d.z>0.?4.:5.;}
  for(int k=0;k<2;k++){ float n=k==0?85.:190.; vec2 g=uv*n+f*431.; vec2 id=floor(g); vec3 r=h23(id+float(k)*77.); vec2 q=fract(g)-.5-(r.xy-.5)*.7; float m=pow(r.z,k==0?30.:22.)*(k==0?1.:.28); float rr=length(q)/n; float w=fwidth(uv.x)*.75+.00035; float tw=.75+.25*sin(uTime*(3.+r.x*6.)+r.y*40.); float hue=h21(id+5.); c+=m*exp(-rr*rr/(w*w))*tw*mix(vec3(.7,.82,1.25),vec3(1.25,.92,.7),smoothstep(.55,1.,hue)); }
  float band=exp(-pow(dot(d,normalize(vec3(.42,.5,.76)))*3.4,2.)); vec2 mu=vec2(atan(d.z,d.x),d.y)*vec2(.35,.6); float mw=textureLod(tNoise,mu,0.).r*.7+textureLod(tNoise,mu*3.1,0.).r*.3; float dust=smoothstep(.45,.7,textureLod(tNoise,mu*1.7+.4,0.).r); c+=vec3(.55,.62,.85)*band*smoothstep(.3,.85,mw)*(1.-.75*dust)*.035; return c; }
vec3 aurora(vec3 d){ vec3 s=vec3(0); if(d.y<.06) return s; float j=ign(gl_FragCoord.xy); for(int i=0;i<26;i++){ float h=(float(i)+j)/26.; float al=1.+h*1.25; vec2 p=d.xz/(d.y+.12)*al*.16; vec2 w=vec2(textureLod(tNoise,p*.35+uTime*.0011,0.).r,textureLod(tNoise,p*.35+.5-uTime*.0009,0.).r)-.5; float n=textureLod(tNoise,p*vec2(.42,.9)+w*.55,0.).r; float c=pow(sat(1.-abs(n-.5)*13.),2.)*smoothstep(.42,.62,textureLod(tNoise,p*.22+.2,0.).r); float ray=.55+.9*textureLod(tNoise,(p+w*.3)*5.,0.).r; float e=exp(-h*3.2)*smoothstep(0.,.06,h); s+=c*ray*e*mix(vec3(.12,1.,.45),vec3(.55,.18,.85),smoothstep(.15,.75,h)); } return s*.018*smoothstep(.06,.3,d.y); }
void main(){ vec3 d=transpose(mat3(viewMatrix))*normalize(vec3(vN.x/projectionMatrix2.x,vN.y/projectionMatrix2.y,-1.)); if(uReflPass>.5) d.y=max(d.y,.003);
  vec3 L=skyRad(vec3(d.x,max(d.y,-.02),d.z)); vec4 cl=texture(tClouds,domeUV(normalize(vec3(d.x,max(d.y,0.),d.z)))); 
  float c=dot(d,uSunDir); vec3 disc=vec3(0); if(uSunDir.y>-.03){ float ca=cos(.0062); float e=smoothstep(ca-.0000045,ca+.000004,c); float mu=sat((c-ca)/(1.-ca)); disc+=e*min(uSunE*90.,1100.)*texture(tTrans,trUV(Rg+.3,d.y)).rgb*(.45+.55*sqrt(mu))*step(0.,d.y+.01); }
  float nt=uStar; if(nt>.001){ vec3 q=d; float cs=uCel.x,sn=uCel.y; q.yz=vec2(d.y*uCel.z-d.z*uCel.w,d.y*uCel.w+d.z*uCel.z); q.xy=mat2(cs,sn,-sn,cs)*q.xy; L+=starf(q)*nt*.34*texture(tTrans,trUV(Rg+.3,max(d.y,.0))).rgb; if(uAurora>.001) L+=aurora(d)*uAurora*nt; }
  float m=dot(d,uMoonDir); float ca=cos(.0125); if(m>ca&&uMoonDir.y>-.05){ vec3 t=normalize(cross(uMoonDir,vec3(0,1,0))),b=cross(t,uMoonDir); vec2 p=vec2(dot(d,t),dot(d,b))/.0125; float r2=dot(p,p); if(r2<1.){ vec3 mn=vec3(p,sqrt(1.-r2)); float mare=smoothstep(.38,.62,textureLod(tNoise,p*.13+.21,0.).r); float cr=textureLod(tNoise,p*.55+.6,0.).g; float ph=sat(dot(mn,normalize(vec3(.55,.18,.8)))*1.4+.06); L=mix(L,vec3(.92,.93,1.)*(1.-.5*mare)*(.65+.6*cr)*ph*uMoonE*9.*texture(tTrans,trUV(Rg+.3,max(d.y,.0))).rgb+L*.3,smoothstep(1.,.94,r2)); } }
  L+=disc; float ha=exp(-(1.-m)*900.)*uMoonE*.35; L+=vec3(.7,.8,1.)*ha*step(0.,uMoonDir.y);
  L=L*cl.a+cl.rgb; oCol=vec4(L,1.); }`;

export class Sky {
  constructor() {
    const mie = this.uMie = { value: 1 };
    this.tr = rt(256, 64, {}); this.tr2 = new Pass(TRANS, { uMie: mie }); U.tTrans.value = this.tr.texture;
    this.mu = rt(32, 32, {}); this.mu2 = new Pass(MULTI, { uMie: mie, tTrans: U.tTrans });
    this.sv = rt(320, 180, { wrapS: THREE.RepeatWrapping }); this.sv2 = new Pass(SKYV, { uMie: mie, tTrans: U.tTrans, tMulti: { value: this.mu.texture }, uSunDir: U.uSunDir, uMoonDir: U.uMoonDir, uSunE: U.uSunE, uMoonE: U.uMoonE }); U.tSky.value = this.sv.texture;
    const n3 = new THREE.WebGL3DRenderTarget(128, 128, 128, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); n3.texture.wrapS = n3.texture.wrapT = n3.texture.wrapR = THREE.RepeatWrapping;
    const np = new Pass(N3, { uZ: { value: 0 } }); for (let z = 0; z < 128; z++) { np.u.uZ.value = (z + .5) / 128; np.render(n3, z); } this.tN3 = { value: n3.texture };
    this.cOff = { value: new THREE.Vector2(3, 5) }; const cu = { tN3: this.tN3, uCOff: this.cOff, uCloud: U.uCloud, tNoise: U.tNoise };
    this.dome = null; this.ambT = { value: new THREE.Vector3(1, 1, 1) }; this.ambB = { value: new THREE.Vector3(1, 1, 1) };
    this.dm = new Pass(DOME, { ...cu, uMie: mie, tTrans: U.tTrans, tSky: U.tSky, tPrevC: { value: null }, uSunDir: U.uSunDir, uMoonDir: U.uMoonDir, uSunE: U.uSunE, uMoonE: U.uMoonE, uPhase: { value: 0 }, uBlend: { value: 1 }, uSeed: { value: 0 }, tAmb: U.tAmb, uStride: { value: 4 } });
    this.setDome(2048); this.phase = 0;
    this.cs = rt(512, 512, { type: THREE.HalfFloatType }); this.cs2 = new Pass(CSH, { ...cu, uKeyDir: U.uKeyDir }); U.tCShadow.value = this.cs.texture;
    this.ts = rt(1024, 1024, { type: THREE.FloatType }); this.ts2 = new Pass(TSH, { tH: U.tH, uKeyDir: U.uKeyDir }); U.tTShadow.value = this.ts.texture;
    this.am = rt(32, 16, { wrapS: THREE.RepeatWrapping }); this.am2 = new Pass(AMB, { tSky: U.tSky, tClouds: U.tClouds, uKeyCol: U.uKeyCol, uKeyDir: U.uKeyDir, uCS: { value: 1 }, uSnowA: { value: .8 } }); U.tAmb.value = this.am.texture;
    this.pk = rt(2, 1, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.pk2 = new Pass(PICK, { tA: U.tAmb }); this.pkOut = new Float32Array(8); this.pkBusy = false;
    this.star = { value: 0 }; this.cel = { value: new THREE.Vector4(1, 0, .67, .74) };
    this.mat = worldMaterial({ vert: `out vec2 vN; void main(){ vN=position.xy; gl_Position=vec4(position.xy,1.,1.); }`, frag: SKYF.replace(/projectionMatrix2/g, 'uProj').replace('in vec2 vN;', 'in vec2 vN; uniform vec2 uProj;'), uniforms: { uMie: mie, uStar: this.star, uCel: this.cel, uProj: { value: new THREE.Vector2(1, 1) } }, depthWrite: false, depthFunc: THREE.LessEqualDepth });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1000;
    this.mesh.onBeforeRender = (r, s, cam) => { this.mat.uniforms.uProj.value.set(cam.projectionMatrix.elements[0], cam.projectionMatrix.elements[5]); this.mat.uniformsNeedUpdate = true; };
    this.lastMie = -1; this.lastKey = new THREE.Vector3(); this.first = true;
  }
  setDome(n) { if (this.dome && this.dome.a.width === n) return; this.dome?.a.dispose(); this.dome?.b.dispose(); this.dome = new PingPong(n, n); this.first = true; }
  /** direct transmittance through the atmosphere, integrated on the CPU for light colour */
  trans(mu, mie) { const Rg = 6360, r = Rg + .3, Rt = 6460; const D = Math.sqrt(Math.max(0, r * r * (mu * mu - 1) + Rt * Rt)) - r * mu, n = 48, t = [0, 0, 0]; let s0 = 0; for (let i = 0; i < n; i++) { const f = (i + 1) / n, s1 = D * f * f, dt = s1 - s0, s = s0 + dt / 2; s0 = s1; const h = Math.max(0, Math.sqrt(r * r + s * s + 2 * r * mu * s) - Rg), R = Math.exp(-h / 8), M = Math.exp(-h / 1.2) * mie * 4.44e-3, O = Math.max(0, 1 - Math.abs(h - 25) / 15); t[0] += (5.802e-3 * R + M + .65e-3 * O) * dt; t[1] += (13.558e-3 * R + M + 1.881e-3 * O) * dt; t[2] += (33.1e-3 * R + M + .085e-3 * O) * dt; } return t.map(x => Math.exp(-x)); }
  setTime(hour, env) {
    if (this.lastHour !== undefined) { const d = Math.abs(((hour - this.lastHour + 36) % 24) - 12); if (d > .15) this.jump = true; } this.lastHour = hour;
    const lat = 47 * Math.PI / 180; const at = (H, dec, v) => { const sd = Math.sin(dec), cd = Math.cos(dec), sl = Math.sin(lat), cl = Math.cos(lat); return v.set(-cd * Math.sin(H), sl * sd + cl * cd * Math.cos(H), sl * cd * Math.cos(H) - cl * sd).normalize(); };
    const H = (hour - 12) / 12 * Math.PI, S = U.uSunDir.value, M = U.uMoonDir.value; at(H, -13 * Math.PI / 180, S); at(H + Math.PI + .35, 9 * Math.PI / 180, M);
    const mie = this.uMie.value = 1 + env.haze * 7;
    const st = this.trans(Math.max(S.y, -.02), mie), mt = this.trans(Math.max(M.y, .0), mie), sf = smooth(-.018, .03, S.y), mf = smooth(-.01, .12, M.y) * (1 - smooth(-.13, -.045, S.y)); const E = U.uSunE.value, Em = U.uMoonE.value; const K = U.uKeyCol.value;
    if (S.y > -.018 || mf <= 0) { U.uKeyDir.value.copy(S); if (S.y < .012) { U.uKeyDir.value.y = .012; U.uKeyDir.value.normalize(); } K.set(st[0] * E * sf, st[1] * E * sf, st[2] * E * sf).multiplyScalar(1.7); } else { U.uKeyDir.value.copy(M); K.set(mt[0] * Em * mf * .85, mt[1] * Em * mf * .95, mt[2] * Em * mf * 1.15); }
    U.uNight.value = 1 - smooth(-.12, .05, S.y); this.star.value = 1 - smooth(-.21, -.07, S.y); this.cel.value.set(Math.cos(H), Math.sin(H), Math.cos(lat), Math.sin(lat)); this.dayness = smooth(-.05, .15, S.y);
  }
  update(dt, frame, wind) {
    // cloud drift: winds aloft are faster than at the surface
    const v = (7 + wind.z * 1.4) * .001 * dt * 2.5; this.cOff.value.x -= wind.x * v; this.cOff.value.y -= wind.y * v;
    if (Math.abs(this.uMie.value - this.lastMie) > .02) { this.tr2.render(this.tr); this.mu2.render(this.mu); this.lastMie = this.uMie.value; }
    this.sv2.render(this.sv);
    const n = this.first ? 48 : this.jump ? 16 : (this.fast ? 2 : 1), snap = this.first || this.jump; if (snap) this.am2.render(this.am); for (let i = 0; i < n; i++) { const D = this.dm.u; D.tPrevC.value = this.dome.read.texture; D.uPhase.value = this.phase % 16; D.uSeed.value = (Math.floor(this.phase / 16) * .618) % 1; D.uBlend.value = snap ? 1 : this.fast ? .8 : .45; this.dm.render(this.dome.write); this.dome.swap(); this.phase++; U.tClouds.value = this.dome.read.texture; if (snap && i % 16 === 15) this.am2.render(this.am); }
    if (this.first || frame % 3 === 0) this.cs2.render(this.cs);
    if (this.first || (frame % 4 === 1 && this.lastKey.distanceToSquared(U.uKeyDir.value) > 1e-7)) { this.ts2.render(this.ts); this.lastKey.copy(U.uKeyDir.value); }
    this.am2.u.uCS.value = clamp(1.05 - U.uCloud.value, .06, 1); this.am2.render(this.am);
    if (false) { this.pk2.render(this.pk); this.pkBusy = true; gpu.r.readRenderTargetPixelsAsync(this.pk, 0, 0, 2, 1, this.pkOut).then(() => { this.pkBusy = false; const p = this.pkOut; this.ambT.value.set(p[0], p[1], p[2]); this.ambB.value.set(p[4], p[5], p[6]); }, () => { this.pkBusy = false; }); }
    this.first = this.jump = false;
  }
}
