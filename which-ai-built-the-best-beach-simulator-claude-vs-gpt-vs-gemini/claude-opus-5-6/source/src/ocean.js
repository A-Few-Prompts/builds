import * as THREE from 'three';import {U,SIM,TILE,GLSL_COMMON,GLSL_WATER,pass,run,rt,Ping,rng,V2,V4,clamp,sstep} from './core.js';
const G=9.81,F32={type:THREE.FloatType};
export class Ocean{
 constructor(r){this.r=r;this.t=0;this.cas=[];const R=rng(5);
  // --- spectral cascades: 40 waves each, integer wave vectors so every tile repeats seamlessly
  const band=[[7,42],[1.9,9],[.22,2.3]];this.N=40;
  for(let c=0;c<3;c++){const L=TILE[c],w=[];let guard=0;while(w.length<this.N&&guard++<9999){const lam=band[c][0]*Math.pow(band[c][1]/band[c][0],R()),th=R()*Math.PI*2;const m=Math.round(Math.cos(th)*L/lam),n=Math.round(Math.sin(th)*L/lam);
    if(!m&&!n)continue;if(w.some(q=>q.m===m&&q.n===n))continue;const kx=m*2*Math.PI/L,kz=n*2*Math.PI/L,k=Math.hypot(kx,kz);w.push({m,n,kx,kz,k,om:Math.sqrt(G*k+7.4e-5*k*k*k),ph:R()*6.283,j:.6+.8*R()});}
   const o={count:2,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,anisotropy:8};
   const T=rt(256,256,o);T.textures.forEach(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8});
   const u={w:{value:w.map(()=>V4())},L:{value:L}};
   const m=pass(`layout(location=0) out vec4 a;layout(location=1) out vec4 b;uniform vec4 w[${this.N}];uniform float L;void main(){vec2 p=vUv*L;vec3 d=vec3(0);vec2 s=vec2(0);
    for(int i=0;i<${this.N};i++){vec4 q=w[i];float f=dot(q.xy,p)-q.w,S=sin(f),C=cos(f);d.y+=q.z*S;d.xz+=normalize(q.xy)*q.z*C;s+=q.xy*q.z*C;}a=vec4(d,1.);b=vec4(s,s*s);}`,u);
   this.cas.push({w,T,u,m});U['tWD'+c].value=T.textures[0];U['tWS'+c].value=T.textures[1];}
  // --- caustics: refract a dense light mesh through cascade 2 and accumulate its area ratio
  this.cau=rt(512,512,{wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,anisotropy:4});U.tCaustic.value=this.cau.texture;
  const n=220,pg=new THREE.PlaneGeometry(1.36,1.36,n,n);this.cScene=new THREE.Scene();this.cCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const cm=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{tWS2:U.tWS2,f:{value:1}},depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,side:THREE.DoubleSide,
   vertexShader:`uniform sampler2D tWS2;uniform float f;out vec2 a,b;void main(){vec2 p=position.xy+.5;a=p*${TILE[2].toFixed(1)};vec2 s=textureLod(tWS2,p,.6).xy;b=a-s*f;gl_Position=vec4(b/${TILE[2].toFixed(1)}*2.-1.,0.,1.);}`,
   fragmentShader:`precision highp float;in vec2 a,b;out vec4 o;void main(){vec2 x=dFdx(a),y=dFdy(a);float A=abs(x.x*y.y-x.y*y.x);x=dFdx(b);y=dFdy(b);float B=abs(x.x*y.y-x.y*y.x);float i=min(A/max(B,1e-9),14.);o=vec4(i,i,i,1.);}`});
  this.cMat=cm;const q=new THREE.Mesh(pg,cm);q.frustumCulled=false;this.cScene.add(q);
  // --- shallow water state: (depth, u on +x face, w on +z face, -), foam: (fresh, lace, wet, film)
  this.S=new Ping(SIM.NX,SIM.NZ,F32);this.F=new Ping(SIM.NX,SIM.NZ);
  const C=GLSL_COMMON+GLSL_WATER+`out vec4 o;const float DX=${SIM.DX};const ivec2 N=ivec2(${SIM.NX},${SIM.NZ});uniform sampler2D tS;uniform float dt;
   vec4 S(ivec2 p){return texelFetch(tS,clamp(p,ivec2(0),N-1),0);}float B(ivec2 p){return texelFetch(tBed,clamp(p,ivec2(0),N-1),0).r;}`;
  const u=()=>({...U,tS:{value:null},dt:{value:.016}});
  this.mInit=pass(C+`void main(){float b=B(ivec2(gl_FragCoord.xy)),H=uTide-b;vec2 w=vec2(${SIM.X0}.,${SIM.Z0}.)+gl_FragCoord.xy*DX;float s=swell(w).x*smoothstep(.6,2.6,H);o=vec4(max(0.,H+s),normalize(uSwell[0].xy)*s*sqrt(9.81/max(H,1.)),0.);}`,u());
  this.mV=pass(C+`void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 c=S(p),r=S(p+ivec2(1,0)),t=S(p+ivec2(0,1)),l=S(p-ivec2(1,0)),b=S(p-ivec2(0,1)),rb=S(p+ivec2(1,-1)),lt=S(p+ivec2(-1,1));
   float bc=B(p),br=B(p+ivec2(1,0)),bt=B(p+ivec2(0,1)),ec=c.x+bc,er=r.x+br,et=t.x+bt;const float e=.0015;
   vec2 vu=vec2(c.y,.25*(c.z+r.z+b.z+rb.z)),vw=vec2(.25*(c.y+l.y+t.y+lt.y),c.z);
   float un=textureLod(tS,(gl_FragCoord.xy-vu*dt/DX)/vec2(N),0.).y,wn=textureLod(tS,(gl_FragCoord.xy-vw*dt/DX)/vec2(N),0.).z;
   un-=9.81*dt/DX*(er-ec);wn-=9.81*dt/DX*(et-ec);
   float hu=max(ec,er)-max(bc,br),hw=max(ec,et)-max(bc,bt);
   un/=1.+dt*.011*length(vu)/max(hu,.012)+dt*.02;wn/=1.+dt*.011*length(vw)/max(hw,.012)+dt*.02;
   if(hu<e||(c.x<=e&&ec>er)||(r.x<=e&&er>ec))un=0.;if(hw<e||(t.x<=e&&et>ec)||(c.x<=e&&ec>et))wn=0.;
   float m=.42*DX/dt;un=clamp(un,-m,m);wn=clamp(wn,-m,m);if(p.x>=N.x-1||p.x<1)un=0.;if(p.y>=N.y-1)wn=0.;o=vec4(c.x,un,wn,0.);}`,u());
  this.uH={...u(),imp:{value:[V4(),V4(),V4(),V4()]},impV:{value:[V4(),V4(),V4(),V4()]}};
  this.mH=pass(C+`uniform vec4 imp[4],impV[4];void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 c=S(p),r=S(p+ivec2(1,0)),t=S(p+ivec2(0,1)),l=S(p-ivec2(1,0)),b=S(p-ivec2(0,1));
   float FR=c.y*(c.y>0.?c.x:r.x),FL=l.y*(l.y>0.?l.x:c.x),FT=c.z*(c.z>0.?c.x:t.x),FB=b.z*(b.z>0.?b.x:c.x);if(p.x==0)FL=0.;if(p.y==0)FB=0.;
   float h=max(0.,c.x-dt/DX*(FR-FL+FT-FB)),B0=B(p);vec2 w=vec2(${SIM.X0}.,${SIM.Z0}.)+gl_FragCoord.xy*DX;vec2 v=c.yz;
   // offshore generation and absorption zone
   float k=1.-smoothstep(${SIM.Z0}.,${SIM.Z0+17}.,w.y);if(k>0.&&B0<uTide-1.){vec3 s=swell(w);float H=uTide-B0,cw=sqrt(9.81/H);float a=clamp(k*k*dt*9.,0.,1.);h=mix(h,max(0.,H+s.x),a);
     vec2 dir=normalize(uSwell[0].xy);v=mix(v,dir*s.x*cw,a);}
   if(h<.02&&B0>uTide-.3)h=max(0.,h-dt*.0016);
   for(int i=0;i<4;i++){vec2 d=w-imp[i].xy;float g=exp(-dot(d,d)/(imp[i].z*imp[i].z));if(h>.03){h=max(.01,h+imp[i].w*g*(1.-dot(d,d)/(imp[i].z*imp[i].z)));v+=impV[i].xy*g;}}
   o=vec4(h,v,0.);}`,this.uH);
  this.uF={...u(),tF:{value:null}};
  this.mF=pass(C+`uniform sampler2D tF;void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 c=S(p),l=S(p-ivec2(1,0)),b=S(p-ivec2(0,1)),r=S(p+ivec2(1,0)),t=S(p+ivec2(0,1));vec2 v=.5*vec2(c.y+l.y,c.z+b.z);float h=c.x;
   vec4 f=textureLod(tF,(gl_FragCoord.xy-v*dt/DX)/vec2(N),0.),fs=texelFetch(tF,p,0);
   float div=(c.y-l.y+c.z-b.z)/DX,sp=length(v);float B0=B(p);
   vec2 g=vec2(r.x+B(p+ivec2(1,0))-l.x-B(p-ivec2(1,0)),t.x+B(p+ivec2(0,1))-b.x-B(p-ivec2(0,1)))/(2.*DX);
   float st=max(0.,-dot(g,v)/max(sp,.05));
   float wet=step(.004,h);
   float pr=smoothstep(.75,2.4,-div)*smoothstep(.02,.12,h)+smoothstep(.2,.48,st)*smoothstep(.7,1.6,sp)*smoothstep(.03,.15,h);
   pr=clamp(pr,0.,1.)*(1.-smoothstep(${SIM.Z0+16}.,${SIM.Z0+8}.,${SIM.Z0}.+gl_FragCoord.y*DX));
   float fr=max(f.x*exp(-dt*(1.5+.5*uRain)),pr);
   float la=f.y*exp(-dt*mix(.30,.17,1.-smoothstep(.02,.3,h)));la=min(1.,la+dt*fr*(1.-la)*1.25);
   // leading edge of the swash keeps a thin line of bubbles
   float edge=wet*(1.-smoothstep(.01,.05,h))*step(uTide-.6,B0);la=max(la,edge*smoothstep(.1,.5,sp)*.62);
   if(h<.004){fr=0.;la=fs.y*exp(-dt*.55);}
   float w=wet>.5?1.:fs.z*exp(-dt/38.),film=wet>.5?1.:fs.w*exp(-dt/7.);w=max(w,uWet*.85);film=max(film,uWet*.35);
   o=vec4(fr,la,w,film);}`,this.uF);
  // --- fine ripple field that follows the viewer (pointer, footsteps, rain)
  this.R=new Ping(512,512,{type:THREE.HalfFloatType});this.drops=Array.from({length:12},()=>V4());
  this.uR={...U,tR:{value:null},off:{value:V2()},drop:{value:this.drops},dt:{value:.016},seed:{value:0}};
  this.mR=pass(GLSL_COMMON+`uniform vec4 uRipWin;out vec4 o;uniform sampler2D tR;uniform vec2 off;uniform vec4 drop[12];uniform float dt,seed;
   void main(){vec2 u=vUv+off,e=vec2(1./512.,0.);vec4 c=textureLod(tR,u,0.);float s=textureLod(tR,u+e,0.).x+textureLod(tR,u-e,0.).x+textureLod(tR,u+e.yx,0.).x+textureLod(tR,u-e.yx,0.).x;
    float d2=textureLod(tR,u+e.xx,0.).x+textureLod(tR,u-e.xx,0.).x+textureLod(tR,u+vec2(e.x,-e.x),0.).x+textureLod(tR,u+vec2(-e.x,e.x),0.).x;
    float lap=(4.*s+d2)/6.-10./3.*c.x;float v=c.y+lap*.32;v*=.988;float h=(c.x+v)*.9985;
    vec2 w=uRipWin.xy+(vUv-.5)*uRipWin.z;for(int i=0;i<12;i++){if(drop[i].w==0.)continue;vec2 d=w-drop[i].xy;float q=dot(d,d)/(drop[i].z*drop[i].z);if(q<9.)h+=drop[i].w*(1.-q)*exp(-q);}
    if(uRain>.02){vec2 cell=floor(vUv*128.);float r=h21(cell+floor(seed*60.)*7.31);if(r<uRain*.0035){vec2 d=(fract(vUv*128.)-.5)*4.;h-=.010*exp(-dot(d,d)*1.4);}}
    vec2 ed=min(vUv,1.-vUv);float m=smoothstep(0.,.04,min(ed.x,ed.y));if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1)))){h=0.;v=0.;}
    o=vec4(h*m,v*m,0.,1.);}`,this.uR);
  this.dq=[];this.iq=[];this.acc=0;
  this.setWaves({period:7.5,wave:.85,wind:4.5},.001);run(r,this.mInit,this.S.a);U.tSim.value=this.S.tex;U.tFoam.value=this.F.tex;U.tRip.value=this.R.tex;
 }
 drop(x,z,rad,amp){if(this.dq.length<40)this.dq.push([x,z,rad,amp]);}
 impulse(x,z,rad,amp,vx=0,vz=0){if(this.iq.length<8)this.iq.push([x,z,rad,amp,vx,vz]);}
 setWaves(P,dt){// swell + wind sea from the current environment
  const H=5.0,c=Math.sqrt(G*H),T0=P.period,rel=[1,.88,1.17,.71,1.36],am=[.42,.27,.24,.12,.16],an=[.02,-.13,.12,.24,-.2];
  for(let i=0;i<5;i++){const T=T0*rel[i],k=2*Math.PI/(T*c);U.uSwell.value[i].set(Math.sin(an[i])*k,Math.cos(an[i])*k,am[i]*P.wave*.62,0);U.uSwellPh.value[i]=(U.uSwellPh.value[i]+2*Math.PI/T*dt)%(Math.PI*2);}
  const wd=U.uWindDir.value,mss=.0022+.0042*Math.min(P.wind,22),share=[.16,.34,.5];
  this.cas.forEach((C,c)=>{let s=0;for(const w of C.w){const q=(w.kx*wd.x+w.kz*wd.y)/w.k;w.a=w.j*Math.pow(w.k,-1.25)*(.12+Math.pow(Math.max(0,.5+.5*q),2.2));s+=.5*w.a*w.a*w.k*w.k;}
   const n=Math.sqrt(mss*share[c]/s);C.w.forEach((w,i)=>{w.ph=(w.ph+w.om*dt)%(Math.PI*2);C.u.w.value[i].set(w.kx,w.kz,w.a*n,w.ph);});});
 }
 step(P,dt,center){const r=this.r;this.setWaves(P,dt);
  for(const C of this.cas)run(r,C.m,C.T);
  this.cMat.uniforms.f.value=1.9;r.setRenderTarget(this.cau);const ac=r.autoClear;r.getClearColor(cc);const ca=r.getClearAlpha();r.setClearColor(0,1);r.autoClear=true;r.render(this.cScene,this.cCam);r.setClearColor(cc,ca);r.autoClear=ac;
  const n=clamp(Math.ceil(dt*60-.05),1,3),h=Math.min(dt/n,1/55);
  for(let i=0;i<n;i++){
   const V=this.uH;for(let q=0;q<4;q++){const e=this.iq.shift();if(e){V.imp.value[q].set(e[0],e[1],e[2],e[3]);V.impV.value[q].set(e[4],e[5],0,0)}else{V.imp.value[q].set(0,0,1,0);V.impV.value[q].set(0,0,0,0)}}
   this.mV.uniforms.tS.value=this.S.tex;this.mV.uniforms.dt.value=h;run(r,this.mV,this.S.b);this.S.swap();
   V.tS.value=this.S.tex;V.dt.value=h;run(r,this.mH,this.S.b);this.S.swap();
   this.uF.tS.value=this.S.tex;this.uF.tF.value=this.F.tex;this.uF.dt.value=h;run(r,this.mF,this.F.b);this.F.swap();}
  U.tSim.value=this.S.tex;U.tFoam.value=this.F.tex;
  // ripple window scrolls in whole texels
  const w=U.uRipWin.value,px=w.z/512,nx=Math.round(center.x/px)*px,nz=Math.round(center.z/px)*px;this.uR.off.value.set((nx-w.x)/w.z,(nz-w.y)/w.z);w.x=nx;w.y=nz;
  this.acc=Math.min(this.acc+dt,.05);while(this.acc>1/75){this.acc-=1/60;for(let i=0;i<12;i++){const e=this.dq.shift();if(e)this.drops[i].set(...e);else this.drops[i].set(0,0,1,0)}
   this.uR.tR.value=this.R.tex;this.uR.seed.value=Math.random();run(r,this.mR,this.R.b);this.R.swap();this.uR.off.value.set(0,0);}
  if(this.uR.off.value.lengthSq()>0){this.uR.tR.value=this.R.tex;for(const d of this.drops)d.set(0,0,1,0);run(r,this.mR,this.R.b);this.R.swap();}
  U.tRip.value=this.R.tex;
 }
}
const cc=new THREE.Color();
export function waterMaterial(inner,post){
 return new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,transparent:false,polygonOffset:inner,polygonOffsetFactor:-1,polygonOffsetUnits:-6,defines:inner?{INNER:1}:{},
 uniforms:{...U,tCol:post.uCol,tDep:post.uDep,uInvP:post.uInvP,uProj:post.uProj,uView:post.uView,uNF:post.uNF},
 vertexShader:GLSL_COMMON+GLSL_WATER+/*glsl*/`
 out vec3 vP;out float vBed;out vec2 vG;
 void main(){vec3 p=position;vG=p.xz;vBed=p.y;float d=distance(cameraPosition.xz,p.xz);float y,att=1.;vec2 lean=vec2(0);
  float an=uTide+swell(p.xz).x*exp(-max(0.,d-1500.)/2500.);
 #ifdef INNER
  vec2 u=simUV(p.xz);vec4 s=textureLod(tSim,u,0.);vec2 bd=textureLod(tBed,u,0.).rg;float h=s.x;float eta=h+bd.r;
  if(bd.r>bd.g+.05){float a=0.,n=0.;for(int i=0;i<8;i++){float t=float(i)*.785398;vec2 q=u+vec2(cos(t),sin(t))*(i%2==0?4.:8.)/vec2(${SIM.NX}.,${SIM.NZ}.);vec2 b2=textureLod(tBed,q,0.).rg;if(b2.r<b2.g+.05){a+=max(textureLod(tSim,q,0.).x+b2.r,b2.g);n+=1.;}}eta=n>0.?a/n:uTide-.05;eta=max(eta,vBed+.003);h=max(0.,eta-vBed);s.yz*=0.;}
  else if(h<.004)eta=vBed+.003;
  y=eta;float off=smoothstep(${SIM.Z0+14}.,${SIM.Z0+3}.,p.z);y=mix(y,an,off);att=mix(smoothstep(.25,2.6,h),1.,off);
  // lean steep fronts forward so breaking crests pitch over
  vec2 px=1./vec2(${SIM.NX}.,${SIM.NZ}.);vec2 v=s.yz;float sp=length(v);if(sp>.5&&h>.12){vec2 q=v/sp;float ah=.5*(textureLod(tSim,u+q*px*3.5,0.).x+textureLod(tBed,u+q*px*3.5,0.).r+textureLod(tSim,u+q*px*6.5,0.).x+textureLod(tBed,u+q*px*6.5,0.).r);float dr=max(0.,eta-ah);lean=q*dr*smoothstep(.12,.55,dr)*.8*(1.-off);}
 #else
  y=an;
 #endif
  float f0=att*exp(-d/900.),f1=att*exp(-d/60.);
  vec3 D=textureLod(tWD0,p.xz/${TILE[0]}.,max(0.,log2(d/160.))).xyz*f0+textureLod(tWD1,p.xz/${TILE[1]},max(0.,log2(d/25.))).xyz*f1;
  p.y=y+D.y;p.xz+=D.xz*.9+lean;
  vec2 rw=(position.xz-uRipWin.xy)/uRipWin.z+.5;if(rw.x>0.&&rw.y>0.&&rw.x<1.&&rw.y<1.)p.y+=textureLod(tRip,rw,1.).x*.7*step(.01,att);
  vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:'precision highp float;\n'+GLSL_COMMON+GLSL_WATER+/*glsl*/`
 in vec3 vP;in float vBed;in vec2 vG;out vec4 o;uniform sampler2D tCol,tDep;uniform mat4 uInvP,uProj,uView;uniform vec2 uNF;
 float linD(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
 vec3 vpos(vec2 u,float z){vec4 q=uInvP*vec4(u*2.-1.,z*2.-1.,1.);return q.xyz/q.w;}
 float foamTex(vec2 p,float c,float lod){vec3 n=texture(tNoise,p*.21).rgb;float a=n.b;float b=texture(tNoise,p*.67+.3).b;float f=a*.6+b*.4;f=f*.8+n.r*.2;float w=.16+lod*.05;return smoothstep(1.-c-w,1.-c+w,f);}
 vec2 rings(vec2 p){vec2 s=vec2(0);for(int i=0;i<2;i++){vec2 q=p*(i==0?2.6:4.1)+float(i)*17.;vec2 c=floor(q),f=fract(q)-.5;float T=uTime*1.4+h21(c)*7.;vec2 j=(h22(c+floor(T)*3.7)-.5)*.5;f-=j;float l=length(f),t=fract(T);float w=sin((l-t*.5)*46.)*exp(-pow((l-t*.5)*14.,2.))*(1.-t);s+=f/max(l,.01)*w;}return s;}
 void main(){
  vec3 V=cameraPosition-vP;float dist=length(V);V/=dist;vec2 wp=vG;float h=4.,wetF=0.,film=0.;vec2 vel=vec2(0),gs;float fr=0.,la=0.;float att=1.;float bedY=-30.;
  vec3 sw=swell(wp);
 #ifdef INNER
  vec2 u=simUV(wp),px=1./vec2(${SIM.NX}.,${SIM.NZ}.);vec4 s=texture(tSim,u);vec4 F=texture(tFoam,u);vec2 bd=texture(tBed,u).rg;
  float grain=(texture(tNoise,wp*.33).r-.5);
  h=s.x;vel=s.yz;fr=F.x;la=F.y;film=F.w;wetF=F.z;
  vec4 e;for(int i=0;i<4;i++){vec2 q=(i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1))*1.2;float H=textureLod(tSim,u+q*px,0.).x,B=textureLod(tBed,u+q*px,0.).r;e[i]=(H<.004&&B>h+bd.r)?h+bd.r:H+B;}
  gs=vec2(e.x-e.y,e.z-e.w)/(2.4*${SIM.DX});gs=clamp(gs,-1.3,1.3);
  float off=smoothstep(${SIM.Z0+14}.,${SIM.Z0+3}.,wp.y);gs=mix(gs,sw.yz,off);h=mix(h,uTide-vBed,off);att=mix(smoothstep(.0,1.3,h),1.,off);
  if(bd.r>bd.g+.05&&off<.5)h=max(h,vP.y-vBed-.004);
  float hp=h+grain*.018*(1.-smoothstep(.02,.12,h));
  float cover=smoothstep(.003,.014,hp);
  if(cover<.01&&film<.03)discard;
 #else
  gs=sw.yz*exp(-dist/3000.);float cover=1.;
 #endif
  vec4 a0=texture(tWS0,wp/${TILE[0]}.),a1=texture(tWS1,wp/${TILE[1]}),a2=texture(tWS2,wp/${TILE[2]}),a3=texture(tWS1,wp.yx/${(TILE[1]*3.37).toFixed(2)}+.31);
  // break up tiling with slow gust patches (cat's paws)
  float gust=texture(tNoise,wp*.0023-uWindDir*uTime*.004).r;float gu=mix(.55,1.45,smoothstep(.3,.7,gust));
  float fd=exp(-dist/2200.);
  vec2 sl=(a0.xy*1.1+a1.xy*gu+a3.xy*.5+a2.xy*gu*.9)*att;
  vec4 mm=vec4(a0.zw-a0.xy*a0.xy,0.,0.)+vec4(a1.zw-a1.xy*a1.xy+a2.zw-a2.xy*a2.xy,0.,0.)*gu;float var=max(0.,(mm.x+mm.y)*.5)*att*att;
  vec2 rw=(wp-uRipWin.xy)/uRipWin.z+.5;vec2 rs=vec2(0);if(all(greaterThan(rw,vec2(0)))&&all(lessThan(rw,vec2(1)))){vec2 E=vec2(1./512.,0);float k=uRipWin.z/512.*2.;rs=vec2(texture(tRip,rw+E).x-texture(tRip,rw-E).x,texture(tRip,rw+E.yx).x-texture(tRip,rw-E.yx).x)/k;}
  if(uRain>.02)rs+=rings(wp)*uRain*.35*exp(-dist/22.);
  vec2 thin=(texture(tNoise,wp*.9+vel*.0).rg-.5)*.03;
  vec2 S=gs+sl*fd+rs*cover+thin*(1.-att);
  // choppy turbulence inside breakers
  S+=(vec2(texture(tNoise,wp*.8-vel*uTime*.0).r,texture(tNoise,wp*.8+.5).r)-.5)*fr*1.1;
  vec3 N=normalize(vec3(-S.x,1.,-S.y));
  bool under=!gl_FrontFacing&&cameraPosition.y<vP.y;if(dot(N,V)<0.&&!under)N=normalize(N+V*(.02-dot(N,V)));
  vec3 vN=normalize(mix(N,vec3(0,1,0),smoothstep(100.,2500.,dist)*.55));
  float cs=cloudShadow(vP);vec3 sun=uSunCol*cs;vec3 amb=uSkyE;
  vec2 suv=gl_FragCoord.xy/uRes;float dW=gl_FragCoord.z;
  vec3 L=uSunDir;
  if(under){vec3 I=-V,Nn=-N;vec3 T=refract(I,Nn,1.33);vec3 c;vec3 wc=vec3(.03,.30,.34)*(amb+sun*.35)*(.30+.55*smoothstep(.0,.45,length(S))+.5*max(0.,S.x*L.x+S.y*L.z));if(dot(T,T)<.01)c=wc;else{float f=pow(1.-max(dot(-I,Nn),0.),4.);c=mix(skyLod(T,1.).rgb+sun*pow(max(dot(T,L),0.),350.)*6.,wc,f);}o=vec4(mix(c,wc,1.-exp(-dist*.05)),1.);return;}
  // --- refraction through the opaque scene
  float z0=texture(tDep,suv).r;vec3 P0=vpos(suv,z0);vec3 PW=(uView*vec4(vP,1.)).xyz;float path0=max(0.,length(P0)-length(PW));
  vec2 ro=N.xz*vec2(1,-1)*0.+(uView*vec4(N-vec3(0,1,0),0.)).xy*clamp(path0*.12,0.,.09)/(1.+dist*.05);
  vec2 ru=clamp(suv+ro,vec2(.001),vec2(.999));float z1=texture(tDep,ru).r;if(z1<dW){ru=suv;z1=z0;}
  vec3 P1=vpos(ru,z1);float path=max(0.,length(P1)-length(PW));if(z1>.99999)path=60.;
  vec3 bg=texture(tCol,ru).rgb;
  float turb=1.+fr*5.+la*1.2;
  float cl=1./max(uClarity,.08);
  vec3 ab=vec3(.40,.052,.036)*mix(1.,cl,.55)+vec3(.012,.014,.02)*(cl-1.)*4.;
  float sand=smoothstep(3.5,.2,h)*(cl-.6)*.10+fr*1.8;
  vec3 sc=vec3(.0050,.0185,.0275)*(1.+cl*.6)+vec3(.30,.26,.19)*sand*.35;
  float mu=max(.25,abs(refract(-L,vec3(0,1,0),.75).y));
  vec3 ext=ab+sc;vec3 Tr=exp(-ext*path*1.12);
  vec3 lit=sun*.095*(1.+1.5*pow(max(0.,dot(-V,L)),3.))+amb*.30;
  vec3 ins=lit*sc/ext*(1.-Tr)*vec3(1.,1.02,1.06)*1.75;
  vec3 body=bg*Tr+ins;
  // --- light transmitted through thin wave crests
  float cr=clamp((vP.y-uTide)*.9,0.,1.4);float back=pow(clamp(dot(-V,normalize(L*vec3(1,.35,1)-N*.45)),0.,1.),3.);
  float face=clamp(1.-abs(N.y),0.,1.);
  body+=(sun*back*.17+(sun*.018+amb*.05)*face*1.1)*vec3(.03,.50,.45)*cr*(1.-fr*.7);
  // --- reflection: sky map plus screen space hits
  float rough=sqrt(clamp(var*1.6+.00012+dist*2e-6,0.,.09));
  float nv=max(dot(vN,V),.0);float Fz=.02+.98*pow(1.-nv,5.);Fz=mix(Fz,.02+.98*pow(1.-max(nv,.0),5.)/(1.+18.*rough),step(20.,dist)*.65);
  vec3 R=reflect(-V,vN);R.y=abs(R.y)+rough*.35;R=normalize(R);
  vec3 rf=skyLod(R,1.+rough*16.).rgb;
  {vec3 vr=normalize((uView*vec4(reflect(-V,normalize(mix(vN,vec3(0,1,0),.35))),0.)).xyz);if(vr.z<.6&&dist<260.){float st=.25+dist*.022;vec3 q=PW;q+=vr*st*h21(gl_FragCoord.xy+fract(uTime)*60.);for(int i=0;i<18;i++){q+=vr*st;st*=1.22;vec4 c=uProj*vec4(q,1.);if(c.w<=0.)break;vec2 t=c.xy/c.w*.5+.5;if(t.x<0.||t.x>1.||t.y>1.||t.y<0.)break;float zz=linD(textureLod(tDep,t,0.).r),dz=-q.z-zz;if(dz>0.&&dz<st*1.6+.4&&zz<1500.){float ed=smoothstep(0.,.1,min(min(t.x,1.-t.x),1.-t.y));rf=mix(rf,textureLod(tCol,t,0.).rgb,ed*(1.-uRain*.5));break;}}}}
  // --- sun glitter with filtered slope variance
  vec3 Hh=normalize(V+L);float nh=max(dot(vN,Hh),0.),a2r=max(var*2.+.0016+dist*1.4e-6,.0011);float t2=(1.-nh*nh)/max(nh*nh,1e-4);float Dg=exp(-t2/a2r)/(3.14159*a2r*nh*nh*nh*nh+1e-5);
  float fh=.02+.98*pow(1.-max(dot(V,Hh),0.),5.);vec3 spec=sun*min(Dg*fh/(4.*max(nv,.09)),60.);
  float cov2=mix(1.,1.,1.);
  vec3 col=mix(body,rf,Fz)+spec*cover;
  // --- foam: advected coverage broken into lace, bubbles and aerated breaker crests
  float wc=0.;
 #ifndef INNER
  {float hh=textureLod(tWD0,wp/${TILE[0]}.,0.).y*3.+sw.x;float n=textureLod(tNoise,wp*.011+uWindDir*uTime*.01,0.).r;wc=smoothstep(9.,20.,uWind)*smoothstep(.56,.75,n+hh*.05+a0.x*.4);}
 #else
  {float n=textureLod(tNoise,wp*.011+uWindDir*uTime*.01,0.).r;wc=smoothstep(9.,20.,uWind)*smoothstep(.58,.75,n+a0.x*.4)*att;}
 #endif
  float ph=fract(uTime*.35),ph2=fract(uTime*.35+.5);float lod=clamp(dist/60.,0.,3.);
  float c0=clamp(la*.60+fr*.34+wc*.55,0.,1.);float fo=0.;
  if(c0>.01){float A=foamTex(wp-vel*(ph-.5)*1.6,c0,lod),B=foamTex(wp-vel*(ph2-.5)*1.6+.37,c0,lod);fo=mix(A,B,abs(ph*2.-1.));}
  vec2 bp=wp-vel*(ph-.5)*.5;float bub=texture(tNoise,bp*1.9).a;float ch=texture(tNoise,bp*vec2(.55,.8)).r*.55+texture(tNoise,bp*2.1+.2).r*.45;fo*=mix(.72,1.,bub);fo=max(fo,smoothstep(.80-fr*.60,.97-fr*.46,ch+.12)*smoothstep(.10,.5,fr));fo=clamp(fo,0.,1.)*cover;
  // sub-surface aeration under the lace
  col=mix(col,col*.82+(sun*.12+amb*.3)*vec3(.34,.62,.6)*.55,clamp(la*.55+fr*.4,0.,.6)*cover);
  vec2 be=vec2(.006,0.);float b1=texture(tNoise,bp*.8).r,b2=texture(tNoise,bp*.8+be).r,b3=texture(tNoise,bp*.8+be.yx).r;vec3 fN=normalize(N*vec3(.8,1.,.8)+vec3(b1-b2,0.,b1-b3)*9.*(.35+fr)+vec3((bub-.5)*.35,0.,(texture(tNoise,bp*1.9+.4).a-.5)*.35));float nl=max(dot(fN,L),0.)*.85+.22*max(L.y,0.)+.12*pow(max(dot(-V,L),0.),2.);
  vec3 fc=vec3(.90,.92,.93)*(sun*nl*.3183+amb*.95)*mix(1.,.62+.6*ch,smoothstep(.1,.6,fr));col=mix(col,fc,fo*.93);
 #ifdef INNER
  // --- wet sand: a mirror film left behind by the backwash
  if(cover<.99){vec2 sg=vec2(texture(tNoise,wp*1.3).r-.5,texture(tNoise,wp*1.3+.5).r-.5);vec3 n2=normalize(vec3(-gs.x*.0,1.,-0.)+vec3(dFdx(0.),0.,0.)+vec3(sg.x,0.,sg.y)*.05);
   float nv2=max(dot(n2,V),0.);float F2=.02+.98*pow(1.-nv2,5.);vec3 r2=reflect(-V,n2);r2.y=abs(r2.y);vec3 sk=skyLod(r2,2.2).rgb;
   vec3 fcol=mix(texture(tCol,suv).rgb,mix(sk,rf,.35),F2*film*.85);float n3=max(dot(n2,Hh),0.);fcol+=sun*fh*film*.8*pow(n3,900.)*18.;col=mix(fcol,col,cover);}
 #endif
  col=atmos(col,vP,cameraPosition);o=vec4(col,1.);}`});
}
