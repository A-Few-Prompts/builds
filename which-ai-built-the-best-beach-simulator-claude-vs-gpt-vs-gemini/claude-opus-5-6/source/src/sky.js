import * as THREE from 'three';import {U,GLSL_COMMON,pass,run,rt,Ping,V2,V3,V4,clamp,sstep,mix} from './core.js';
const SUN=20,Re=6360e3,Ra=6460e3,bR=[5.802e-6,13.558e-6,33.1e-6],bO=[.65e-6,1.881e-6,.085e-6];
export function sunTrans(el,alt,haze){// optical depth towards the sun, same model as the shader
 const s=Math.sin(el),c=Math.cos(el),r=Re+alt;const b=r*s,disc=b*b-(r*r-Ra*Ra);if(s<0&&r*r*c*c<Re*Re)return[0,0,0];const L=-b+Math.sqrt(disc),n=40;let R=0,M=0,O=0;
 for(let i=0;i<n;i++){const t=L*Math.pow((i+.5)/n,2),d=L*(Math.pow((i+1)/n,2)-Math.pow(i/n,2)),h=Math.max(0,Math.hypot(c*t,r+s*t)-Re);R+=Math.exp(-h/8e3)*d;M+=Math.exp(-h/1.2e3)*d;O+=Math.max(0,1-Math.abs(h-25e3)/15e3)*d;}
 return[0,1,2].map(i=>Math.exp(-(bR[i]*R+8.4e-6*haze*M+bO[i]*O)));}
const ATM=`const vec3 BR=vec3(5.802e-6,13.558e-6,33.1e-6),BO=vec3(.65e-6,1.881e-6,.085e-6);const float RE=6360e3,RA=6460e3;uniform float uHz;
 float sph(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,q=b*b-c;return q<0.?-1.:-b+sqrt(q);}
 vec3 dens(float h){return vec3(exp(-h/8e3),exp(-h/1.2e3),max(0.,1.-abs(h-25e3)/15e3));}
 vec3 tr(vec3 od){return exp(-(BR*od.x+8.4e-6*uHz*od.y+BO*od.z));}`;
const CLOUD=`uniform sampler3D tShape;uniform float uCov,uDens,uBase,uThick;uniform vec3 uCO;
 float rm(float v,float a,float b,float c,float d){return c+(v-a)/(b-a)*(d-c);}
 float cloudD(vec3 p,float alt,bool det){float h=(alt-uBase)/uThick;if(h<=0.||h>=1.)return 0.;vec3 q=p+uCO;
  float w=textureLod(tShape,vec3(q.x/23000.,.31,q.z/23000.),0.).r*.65+textureLod(tShape,vec3(q.z/9000.+.4,.77,q.x/9000.),0.).r*.35;
  float cov=clamp(uCov*1.42-.34+(w-.60)*1.9*(1.-uCov*.8),0.,1.);if(cov<.02)return 0.;
  vec4 s=textureLod(tShape,vec3(q.x,alt*1.25+uCO.y,q.z)/5600.,0.);float f=s.g*.625+s.b*.25+s.a*.125;float b=clamp(rm(s.r,f-1.,1.,0.,1.),0.,1.);
  float top=mix(.32,1.,cov*cov);float g=smoothstep(0.,.10,h)*smoothstep(top,top*.35,h);
  float d=clamp(rm(b*g,1.-cov,1.,0.,1.),0.,1.)*cov;if(det&&d>0.){vec4 e=textureLod(tShape,vec3(q.x,alt+uCO.y*2.,q.z)/1150.,0.);float x=e.g*.6+e.b*.28+e.a*.12;d=clamp(rm(d,mix(x,1.-x,clamp(h*6.,0.,1.))*.36,1.,0.,1.),0.,1.);}
  return d*uDens;}`;
export class Sky{
 constructor(r,quality){this.r=r;this.frame=0;
  // tileable Perlin-Worley volume
  const n=quality>0?128:80,T=new THREE.WebGL3DRenderTarget(n,n,n,{type:THREE.UnsignedByteType,format:THREE.RGBAFormat,depthBuffer:false});T.texture.wrapS=T.texture.wrapT=T.texture.wrapR=THREE.RepeatWrapping;T.texture.minFilter=T.texture.magFilter=THREE.LinearFilter;
  const nz=pass(`out vec4 o;uniform float z;vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
   float w(vec3 p,float n){vec3 i=floor(p*n),f=fract(p*n);float d=1.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int k=-1;k<=1;k++){vec3 g=vec3(x,y,k);vec3 c=g+h3(mod(i+g,n)+n)-f;d=min(d,dot(c,c));}return 1.-min(1.,sqrt(d));}
   float gr(vec3 p,float n){vec3 i=floor(p*n),f=fract(p*n),u=f*f*f*(f*(f*6.-15.)+10.);float r=0.;for(int k=0;k<8;k++){vec3 c=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 g=h3(mod(i+c,n)+n*2.+7.)*2.-1.;vec3 q=mix(1.-u,u,c);r+=dot(g,f-c)*q.x*q.y*q.z;}return r;}
   void main(){vec3 p=vec3(vUv,z);float pn=0.,a=.55,f=4.;for(int i=0;i<5;i++){pn+=a*gr(p,f);a*=.5;f*=2.;}pn=clamp(pn*.95+.5,0.,1.);
    float a1=w(p,4.),a2=w(p,8.),a3=w(p,16.),a4=w(p,32.);float w1=a1*.625+a2*.25+a3*.125,w2=a2*.625+a3*.25+a4*.125,w3=a3*.7+a4*.3;
    float pw=clamp(w1+pn*(1.-w1)*1.0,0.,1.);o=vec4(mix(pn,pw,.72),w1,w2,w3);}`,{z:{value:0}});
  for(let i=0;i<n;i++){nz.uniforms.z.value=(i+.5)/n;run(r,nz,T,i);}r.setRenderTarget(null);nz.dispose();
  this.c={tShape:{value:T.texture},uCov:{value:.4},uDens:{value:1},uBase:{value:1300},uThick:{value:1900},uCO:{value:V3()},uHz:{value:1}};
  // atmosphere lookup in sky-map space
  this.atm=rt(256,160,{wrapS:THREE.RepeatWrapping});this.uL={value:V3(0,1,0)};this.uLI={value:SUN};this.uBoost={value:V3(1,1,1)};
  this.mA=pass(ATM+`out vec4 o;uniform vec3 uL,uBoost;uniform float uLI;void main(){float az=(vUv.x-.5)*6.2831853,el=vUv.y*vUv.y*1.5707963;vec3 d=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));
   vec3 O=vec3(0.,RE+8.,0.);float L=sph(O,d,RA);float mu=dot(d,uL),pR=.0596831*(1.+mu*mu),g=.78,pM=.1193662*(1.-g*g)/(2.+g*g)*(1.+mu*mu)/pow(1.+g*g-2.*g*mu,1.5);
   vec3 od=vec3(0),S=vec3(0),MS=vec3(0);const int N=32;for(int i=0;i<N;i++){float a=float(i)/float(N),b=float(i+1)/float(N);a*=a;b*=b;float t=L*(a+b)*.5,ds=L*(b-a);vec3 p=O+d*t;float h=length(p)-RE;vec3 q=dens(h)*ds;od+=q*.5;
     float b1=dot(p,uL),c1=dot(p,p)-RE*RE;float vis=(b1<0.&&b1*b1-c1>0.)?0.:1.;float l=sph(p,uL,RA);vec3 ol=vec3(0);for(int j=0;j<8;j++){float x=(float(j)+.5)/8.;x*=x;float y0=float(j)/8.,y1=float(j+1)/8.;ol+=dens(max(0.,length(p+uL*l*x)-RE))*l*(y1*y1-y0*y0);}
     vec3 Tl=tr(od+ol)*vis;S+=Tl*(BR*pR*q.x+3.996e-6*uHz*pM*q.y);
     float up=dot(normalize(p),uL);vec3 psi=vec3(.085,.09,.1)*smoothstep(-.16,.35,up);MS+=tr(od)*psi*(BR*q.x+3.996e-6*uHz*q.y);od+=q*.5;}
   o=vec4((S+MS)*uLI*uBoost,1.);}`,{uL:this.uL,uLI:this.uLI,uBoost:this.uBoost,uHz:this.c.uHz});
  // clouds + atmosphere panorama, refined a sixteenth of the pixels per frame
  const w=quality>0?3072:2048,h=quality>0?768:512;this.map=new Ping(w,h,{wrapS:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true});
  this.uM={...U,...this.c,tAtm:{value:this.atm.texture},tPrev:{value:null},uF:{value:0},uAll:{value:1},uCir:{value:.3},uRD:{value:0},uSz:{value:V2(w,h)}};
  this.mM=pass(GLSL_COMMON+ATM+CLOUD+`out vec4 o;uniform sampler2D tAtm,tPrev;uniform int uF;uniform float uAll,uCir,uRD;uniform vec2 uSz;
   float uGr;float hg(float m,float g){return .0795775*(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);}
   void main(){ivec2 ip=ivec2(gl_FragCoord.xy);const int B[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);vec4 pv=texelFetch(tPrev,ip,0);
    if(uAll<.5&&B[(ip.x&3)+4*(ip.y&3)]!=uF%16){o=pv;return;}
    float az=(vUv.x-.5)*6.2831853,el=vUv.y*vUv.y*1.5707963;vec3 d=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));vec3 atm=textureLod(tAtm,vUv,0.).rgb;
    vec3 O=vec3(0.,RE+20.,0.);float mu=dot(d,uSunDir);vec3 zen=textureLod(tAtm,vec2(.5,.93),0.).rgb;vec3 hor=textureLod(tAtm,vec2(vUv.x+.5,.25),0.).rgb;
    uGr=smoothstep(.45,.9,uCov);vec3 zenG=mix(zen,dot(zen,vec3(.25,.6,.15))*vec3(.96,1.,1.06),uGr*.88),horG=mix(hor,dot(hor,vec3(.25,.6,.15))*vec3(.97,1.,1.03),uGr*.88);atm=mix(atm,(dot(atm,vec3(.25,.6,.15))*.35+dot(zen,vec3(.33))*.42)*vec3(.95,1.,1.05)*mix(1.,.40,uStorm),uGr*.92);float t0=sph(O,d,RE+uBase),t1=sph(O,d,RE+uBase+uThick);float T=1.;vec3 C=vec3(0);float zd=0.,zw=0.;
    if(t0<90000.){float len=min(t1-t0,14000.);const int N=52;float st=len/float(N);float j=h21(gl_FragCoord.xy+float(uF%97)*5.588);float t=t0+st*j;
     for(int i=0;i<N;i++){vec3 p=O+d*t;float alt=length(p)-RE;float de=cloudD(p,alt,true);if(de>.002){float hh=(alt-uBase)/uThick;float tau=0.,sl=uThick*.045;vec3 q=p;for(int k=0;k<6;k++){q+=uSunDir*sl;tau+=cloudD(q,length(q)-RE,k<2)*sl;sl*=1.65;}
       tau*=.034;float dT=exp(-de*st*.034);vec3 E=vec3(0);float a=1.,b=1.,c=1.;for(int k=0;k<3;k++){E+=uSunCloud*a*exp(-tau*b)*mix(hg(mu,.72*c),hg(mu,-.22*c),.35);a*=.62;b*=.28;c*=.55;}
       E*=mix(1.,1.-exp(-de*70.),.35)*2.1;vec3 A=(zenG*mix(.42,1.05,hh)+horG*.22)*mix(1.,.34,uStorm);float lm=textureLod(tShape,vec3(p.x+uCO.x,uCO.y*2.,p.z+uCO.z)/vec3(6400.,9000.,6400.),0.).g*.6+textureLod(tShape,vec3(p.z+uCO.z,900.+uCO.y*3.,p.x+uCO.x)/2300.,0.).g*.4;lm=lm*.72+.28*textureLod(tShape,vec3(p.x+uCO.x,alt+uCO.y*4.,p.z+uCO.z)/950.,0.).g;A*=mix(1.,mix(.28,1.75,smoothstep(.40,.76,lm)),uGr);
       
       C+=T*(1.-dT)*(E+A);zd+=t*T*(1.-dT);zw+=T*(1.-dT);T*=dT;if(T<.012){T=0.;break;}}t+=st;}
     if(zw>0.){float f=1.-exp(-(zd/zw)/mix(38000.,9000.,uStorm));C=C*(1.-f)+atm*(1.-T)*f;}}
    // cirrus
    float tc=sph(O,d,RE+9000.);vec2 c=(O+d*tc).xz+uCO.xz*.6;float n=textureLod(tNoise,c/61000.,0.).r,n2=textureLod(tNoise,vec2(c.x*1.1+c.y*.4,c.y*.6-c.x*.3)/23000.+n*.35,0.).r;float ci=smoothstep(.42,.95,n*.55+n2*.62)*uCir*exp(-tc/160000.);
    vec3 cc=uSunCloud*(.10+.55*hg(mu,.6))+zen*.35;atm=mix(atm,cc+atm*.35,ci*.75);
    // rain shafts and haze gather on the horizon in bad weather
    vec3 col=atm*T+C;col=mix(col,(zenG*.5+horG*.3+uSunCloud*.010)*mix(1.,.42,uStorm),uRD*exp(-el*7.)*.9);T*=1.-uRD*exp(-el*7.)*.9;
    vec4 nw=vec4(max(col,0.),T);o=uAll>.5?nw:mix(pv,nw,.45);}`,this.uM);
  this.sh=rt(512,512);U.tCloudSh.value=this.sh.texture;
  this.mS=pass(GLSL_COMMON+CLOUD+`out vec4 o;void main(){vec2 g=(vUv-.5)*6000.;vec3 l=normalize(vec3(uSunDir.x,max(uSunDir.y,.12),uSunDir.z));float tau=0.;for(int i=0;i<10;i++){float al=uBase+uThick*(float(i)+.5)/10.;vec3 p=vec3(g.x,0.,g.y)+l*(al/l.y);p.y=al;tau+=cloudD(p,al,false);}
   tau*=uThick*.1/l.y*.034;float t=max(exp(-tau*.55),.0);o=vec4(mix(.015,1.,t));}`,{...U,...this.c});
  // average sky radiance (cosine weighted) for ambient terms and exposure
  this.avg=rt(1,1,{type:THREE.FloatType});this.mAvg=pass(GLSL_COMMON+`out vec4 o;void main(){vec3 s=vec3(0);for(int i=0;i<64;i++){float u=(float(i)+.5)/64.,a=float(i)*2.399963;float r=sqrt(u);s+=skyLod(vec3(r*cos(a),sqrt(1.-u),r*sin(a)),5.).rgb;}o=vec4(s/64.,cloudShadow(cameraPosition));}`,U);
  this.buf=new Float32Array(4);this.sky=V3(1,1,1);this.shade=1;
  // environment for image based lighting
  this.cube=new THREE.WebGLCubeRenderTarget(64,{type:THREE.HalfFloatType,generateMipmaps:false});this.cc=new THREE.CubeCamera(.1,10,this.cube);this.es=new THREE.Scene();
  this.es.add(new THREE.Mesh(new THREE.SphereGeometry(5,48,32),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.BackSide,uniforms:U,vertexShader:'out vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'precision highp float;'+GLSL_COMMON+`in vec3 d;out vec4 o;void main(){vec3 v=normalize(d);vec3 c=skyLod(v,4.).rgb;float cs=cloudShadow(vec3(0));vec3 E=uSunCol*cs*max(uSunDir.y,0.)*.3183+uSkyE;vec3 g=mix(vec3(.02,.09,.10),vec3(.36,.27,.17),smoothstep(-.25,.25,v.z))*E;c=mix(g,c,smoothstep(-.04,.02,v.y));o=vec4(min(c,vec3(40.)),1.);}`})));
  this.pm=new THREE.PMREMGenerator(r);this.env=null;
 }
 get flash(){return U.uFlash.value}
 update(P,dt,scene,light,full=false){const r=this.r;this.frame++;
  // solar position: latitude 15 N, declination 10, bay opening west-northwest
  const H=(P.time-12)*15*Math.PI/180,la=.262,de=.175;const el=Math.asin(Math.sin(la)*Math.sin(de)+Math.cos(la)*Math.cos(de)*Math.cos(H));
  let az=Math.atan2(-Math.cos(de)*Math.sin(H),Math.sin(de)*Math.cos(la)-Math.cos(de)*Math.sin(la)*Math.cos(H));az+=(P.sunAz+75)*Math.PI/180;
  const S=V3(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));this.sunEl=el;
  const night=sstep(-.06,-.17,el);const haze=1+P.rain*2.2+P.storm*1.2+P.cloud*.4;this.c.uHz.value=haze;
  let L=S,E=SUN;const Tg=sunTrans(Math.max(el,-.02),5,haze),Tc=sunTrans(Math.max(el,-.05),2600,haze);const lowf=sstep(-.035,.02,el);
  U.uNight.value=night;
  if(el<-.075){const ma=az+Math.PI*.82,me=.62;L=V3(Math.sin(ma)*Math.cos(me),Math.sin(me),-Math.cos(ma)*Math.cos(me));const k=.16*sstep(-.075,-.17,el);U.uSunCol.value.set(.62,.78,1).multiplyScalar(k);U.uSunCloud.value.set(.6,.75,1).multiplyScalar(k*1.1);}
  else{U.uSunCol.value.set(...Tg).multiplyScalar(E*lowf);U.uSunCloud.value.set(...Tc).multiplyScalar(E*sstep(-.075,.0,el));}
  U.uSunDir.value.copy(L);const useMoon=el<-.17;this.uL.value.copy(useMoon?L:S);this.uLI.value=useMoon?.055:mix(SUN,SUN,1);if(!useMoon&&night>0)this.uLI.value=SUN;
  this.uBoost.value.set(1,1,1);
  this.c.uCov.value=P.cloud;this.c.uDens.value=mix(.75,1.9,P.storm);this.c.uThick.value=mix(1700,3600,P.storm);this.c.uBase.value=mix(1350,750,P.storm*.8+P.rain*.3);this.uM.uCir.value=clamp(.30-P.storm*.3-P.rain*.2);this.uM.uRD.value=clamp(P.rain*.60+P.storm*.12);
  const wd=U.uWindDir.value,sp=4+P.wind*2.2;this.c.uCO.value.x-=wd.x*sp*dt;this.c.uCO.value.z-=wd.y*sp*dt;this.c.uCO.value.y+=dt*3;
  run(r,this.mA,this.atm);
  const M=this.uM;M.uAll.value=full?1:0;M.uF.value=this.frame;M.tPrev.value=this.map.tex;run(r,this.mM,this.map.b);this.map.swap();U.tSky.value=this.map.tex;
  run(r,this.mS,this.sh);
  if(this.frame%6===1||full){run(r,this.mAvg,this.avg);if(!this.busy){this.busy=true;r.readRenderTargetPixelsAsync(this.avg,0,0,1,1,this.buf).then(()=>{this.sky.set(this.buf[0],this.buf[1],this.buf[2]);this.shade=this.buf[3];this.got=true;this.busy=false}).catch(()=>this.busy=false);}}
  const k=1-Math.exp(-dt*3);U.uSkyE.value.lerp(this.sky,this.got&&!this.g2?(this.g2=1):k);
  if(this.frame%12===2||full){this.cc.update(r,this.es);this.env=this.pm.fromCubemap(this.cube.texture,this.env);scene.environment=this.env.texture;}
  // directional light
  light.position.copy(L).multiplyScalar(100);const c=U.uSunCol.value,m=Math.max(c.x,c.y,c.z,1e-4);light.color.setRGB(c.x/m,c.y/m,c.z/m);light.intensity=m;
 }
}
export function skyDome(){
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.BackSide,depthWrite:false,depthTest:true,uniforms:U,
  vertexShader:'out vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:'precision highp float;'+GLSL_COMMON+`in vec3 d;out vec4 o;void main(){vec3 v=normalize(d);vec4 s=skyLod(vec3(v.x,max(v.y,.0004),v.z),0.);vec3 c=s.rgb;float mu=dot(v,uSunDir);
   float disk=smoothstep(.999955,.999972,mu);float r=uNight>.5?.6:1.;c+=s.a*uSunCol*disk*(uNight>.5?18.:900.)*smoothstep(-.01,.004,v.y);
   if(uNight>.01){vec3 q=v*210.;vec3 i=floor(q);vec3 f=fract(q)-.5;float n=h21(i.xy+i.z*17.3);float st=step(.9935,n)*smoothstep(.32,.0,length(f))*(.6+.4*sin(uTime*(2.+n*5.)+n*90.));c+=s.a*st*uNight*.35*smoothstep(.02,.3,v.y)*vec3(.9,.95,1.);}
   o=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=1000;return m;}
