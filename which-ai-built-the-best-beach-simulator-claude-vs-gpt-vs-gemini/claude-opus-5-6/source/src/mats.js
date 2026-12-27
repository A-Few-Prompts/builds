import * as THREE from 'three';import {U,SIM,TILE,GLSL_COMMON,GLSL_WATER} from './core.js';
const WIND=/*glsl*/`
 vec3 windDisp(vec3 w,vec2 a,float ph){float s=uWind/10.;float g=textureLod(tNoise,(w.xz-uWindDir*uTime*(3.+uWind*.6))*.006,2.).r;g=smoothstep(.28,.72,g);
  float sway=(.25+.75*g)*s*(.75+.25*s)+.10*s*sin(uTime*1.35+ph)+.05*s*sin(uTime*2.9+ph*1.7);vec3 d=vec3(uWindDir.x,0.,uWindDir.y)*sway*a.x;d.y-=a.x*sway*sway*.12;
  float f=a.y*(.25+s)*.055*(.4+g);d+=f*vec3(sin(uTime*6.1+w.x*3.1+ph),sin(uTime*7.7+w.z*3.7+w.x*2.),cos(uTime*5.3+w.y*4.3+ph));return d;}`;
// Adds wind, cloud shadows, translucency, rain wetness and aerial perspective to a standard material.
export function enhance(m,o={}){
 const wind=!!o.wind;
 const vs=s=>{s=s.replace('#include <common>','#include <common>\nvarying vec3 vWPos;'+(o.depth?'':'varying vec3 vWN;')+(wind?GLSL_COMMON+WIND+'attribute vec2 aW;':'')+(o.vpars||''));
  if(o.vhook)s=s.replace('#include <begin_vertex>','#include <begin_vertex>\n'+o.vhook);
  s=s.replace('#include <project_vertex>',`vec4 wp4=vec4(transformed,1.);float iph=0.;
   #ifdef USE_INSTANCING
   wp4=instanceMatrix*wp4;iph=instanceMatrix[3].x*3.7+instanceMatrix[3].z*2.3;
   #endif
   wp4=modelMatrix*wp4;${wind?'wp4.xyz+=windDisp(wp4.xyz,aW,iph);':''}vWPos=wp4.xyz;vec4 mvPosition=viewMatrix*wp4;gl_Position=projectionMatrix*mvPosition;`);
  s=s.replace('#include <worldpos_vertex>','vec4 worldPosition=wp4;');return s;};
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,o.uniforms||{});sh.vertexShader=vs(sh.vertexShader);
  if(o.depth)return;
  let f=sh.fragmentShader;
  f=f.replace('#include <common>','#include <common>\nvarying vec3 vWPos;'+GLSL_COMMON+(o.water?GLSL_WATER:'')+(o.pars||''));
  if(o.color)f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+o.color);
  if(o.leaf)f=f.replace('#include <alphamap_fragment>',`#include <alphamap_fragment>\n#ifdef USE_ALPHAMAP\n{vec2 tx=vAlphaMapUv*1024.;float l=max(0.,.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))));diffuseColor.a*=1.+l*${(o.boost??.22).toFixed(2)};}\n#endif\n`);
  f=f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(o.rough||`{float wt=uWet*${(o.wet??.8).toFixed(2)};roughnessFactor=mix(roughnessFactor,.22,wt);diffuseColor.rgb*=1.-wt*.42;}`));
  if(o.normal)f=f.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+o.normal);
  let L=THREE.ShaderChunk.lights_fragment_begin.replace('getSunLightInfo( sunLight, directLight );','getSunLightInfo( sunLight, directLight );directLight.color*=cloudShadow(vWPos);'+(o.sun||''));
  if(o.leaf)L=L.replace(/(getSunShadow\([^;]*;\s*#endif)/,`$1\n{float bk=max(0.,dot(-geometryNormal,directLight.direction));float vs=pow(max(0.,dot(-geometryViewDir,directLight.direction)),3.);reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*vec3(1.05,1.25,.38)*(bk*.30+vs*.22)*${(o.leaf).toFixed(2)};}`);
  f=f.replace('#include <lights_fragment_begin>',L);
  if(o.ao)f=f.replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+o.ao);
  f=f.replace('#include <opaque_fragment>',(o.out||'')+'outgoingLight=atmos(outgoingLight,vWPos,cameraPosition);\n#include <opaque_fragment>');
  sh.fragmentShader=f;};
 m.customProgramCacheKey=()=>(o.key||'e')+(wind?1:0)+(o.leaf||0)+(o.boost||'')+(o.depth?'d':'')+(o.wet??'');
 return m;}
export function depthMat(src,o){const d=new THREE.MeshDepthMaterial({...(src.alphaMap?{alphaMap:src.alphaMap,alphaTest:.45}:{}),side:THREE.DoubleSide});return enhance(d,{...o,depth:true,key:(o.key||'e')+'dep',leaf:0});}
const CAU=`float caustic(vec3 p,float dp){float cd=exp(-distance(p,cameraPosition)*.018);float l=clamp(dp*.5,0.,4.);vec2 q=p.xz+uSunDir.xz*dp*.75;float a=textureLod(tCaustic,q/${TILE[2]},l).r,b=textureLod(tCaustic,(q.yx*1.31+.37+uTime*.02)/${TILE[2]},l).r;return mix(1.,.42+.58*min(.55*a+.45*b+.25*(a*b-1.),4.5),smoothstep(.02,.45,dp)*exp(-dp*.12)*cd);}`;
// Light through water: attenuation plus caustics for anything submerged
const SUBSUN=`{vec2 su=simUV(vWPos.xz);float wy=uTide;if(all(greaterThan(su,vec2(0)))&&all(lessThan(su,vec2(1)))){vec4 sS=textureLod(tSim,su,0.);float bb=textureLod(tBed,su,0.).r;wy=sS.x>.01?sS.x+bb:-99.;}float dp=wy-vWPos.y;if(dp>0.&&uSunDir.y>0.)directLight.color*=caustic(vWPos,dp)*exp(-vec3(.40,.055,.04)*dp*1.2);}`;
export const submerged={water:true,pars:CAU,sun:SUBSUN};
export function sandMaterial(inner){
 const m=new THREE.MeshStandardMaterial({roughness:.95,metalness:0});
 return enhance(m,{key:'sand'+inner,water:true,uniforms:{},
 vpars:'attribute float aD;varying float vD;varying vec3 vNg;',vhook:'vD=aD;vNg=normal;',
 pars:CAU+/*glsl*/`varying float vD;varying vec3 vNg;uniform sampler2D tSand;uniform vec4 uSandWin;
  float gWet,gRock,gVeg,gImp,gAO,gDp,gFilm;vec3 gN;vec2 gSuv;bool gIn;
  vec2 sandAt(vec2 w){vec2 u=(w-uSandWin.xy)/uSandWin.z+.5;return texture(tSand,u).rg;}
  float sandH(vec2 w){vec2 s=sandAt(w);return s.g*(1.-smoothstep(.0,.012,s.r))-s.r;}
  float rockN(vec2 p){return texture(tNoise,p).r;}`,
 color:/*glsl*/`{
  vec2 p=vWPos.xz;float dist=length(cameraPosition-vWPos);vec3 Ng=normalize(vNg);
  gSuv=simUV(p);gIn=all(greaterThan(gSuv,vec2(.0)))&&all(lessThan(gSuv,vec2(1.)));
  float n1=texture(tNoise,p*.013).r,n2=texture(tNoise,p*.11+.3).r,n3=texture(tNoise,p*.9).r;vec2 gr=texture(tNoise,p*3.7).rg;float g2=texture(tNoise,p*1.3+.17).g;
  float wet=0.,film=0.,dp=0.;
  if(gIn){vec4 S=texture(tSim,gSuv),F=texture(tFoam,gSuv);vec2 B=texture(tBed,gSuv).rg;wet=F.z;film=F.w;dp=S.x>.01?max(0.,S.x+B.r-vWPos.y):0.;}
  else dp=max(0.,uTide-vWPos.y);
  float cap=smoothstep(.35,-.05,vWPos.y-uTide-.12+(n2-.5)*.25);// capillary damp band
  wet=max(max(wet,cap*.75),uWet*.9);if(dp>0.)wet=1.;
  gDp=dp;gWet=wet;gFilm=film;
  // rock on steep faces, litter and soil under the vegetation
  float slope=1.-Ng.y;gRock=smoothstep(.13,.25,slope+(n2-.5)*.16)*smoothstep(-6.,2.,vWPos.y+2.)*smoothstep(90.,125.,abs(p.x));
  gVeg=smoothstep(30.,41.,vD+(n2-.5)*16.+(n1-.5)*14.)*(1.-gRock);gVeg=max(gVeg,smoothstep(3.4,5.6,vWPos.y+(n2-.5)*2.5)*smoothstep(104.,128.,abs(p.x))*(1.-gRock));
  // golden quartz and coral sand with grain, drift tone and shell flecks
  vec3 s=mix(vec3(.60,.455,.285),vec3(.72,.585,.405),smoothstep(.25,.75,n1*.55+n2*.45));s*=.90+.2*n3;
  float gf=exp(-dist*.16);float grain=(gr.g-.5)*.62*gf+(g2-.5)*.22*exp(-dist*.05);s*=1.+grain;
  float fleck=smoothstep(.95,.98,texture(tNoise,p*2.3+.7).g)*gf*(1.-wet*.8);s=mix(s,vec3(.80,.72,.60),fleck*.35);float dk=smoothstep(.035,.0,texture(tNoise,p*2.9+.2).g)*gf;s*=1.-dk*.6;
  // wrack line: broken shell, weed and dark mineral streaks left by the last high tide
  float wl=exp(-pow((vD-15.5-(n1-.5)*7.-uTide*8.)/.8,2.))*smoothstep(.42,.62,texture(tNoise,p*.42).r)+.55*exp(-pow((vD-11.-(n1-.5)*9.-uTide*8.)/.45,2.))*smoothstep(.45,.65,texture(tNoise,p*.6+.4).r);wl*=1.-smoothstep(.0,.1,dp);
  s=mix(s,vec3(.17,.115,.065)*(.7+gr.g),wl*.72*smoothstep(.35,.6,n3+gr.g*.25));
  s=mix(s,s*vec3(.80,.74,.70),smoothstep(.5,.72,texture(tNoise,vec2(p.x*.05,p.y*.35)).r)*.35*(1.-gVeg));
  // footprints and drawn marks
  vec2 sw=abs(p-uSandWin.xy);gImp=0.;if(max(sw.x,sw.y)<uSandWin.z*.49){vec2 q=sandAt(p);gImp=q.r;s*=1.-smoothstep(.0,.03,q.r)*.20*(1.-wet)-0.;s*=1.+q.g*3.;}
  vec3 rock=mix(vec3(.10,.088,.078),vec3(.25,.215,.18),smoothstep(.3,.7,rockN(vec2(p.x*.05+vWPos.y*.03,vWPos.y*.32))*.6+rockN(p*.21)*.4));rock*=.6+.8*rockN(vec2(p.x+p.y,vWPos.y*3.)*.12);
  rock=mix(rock,vec3(.055,.06,.04),smoothstep(1.4,.2,vWPos.y-uTide)*.7);
  vec3 soil=mix(vec3(.085,.062,.035),vec3(.19,.145,.08),smoothstep(.3,.7,n3*.6+gr.g*.4));soil=mix(soil,vec3(.055,.085,.022),smoothstep(.42,.6,texture(tNoise,p*.31+.6).r)*.8);
  soil=mix(soil,mix(vec3(.022,.042,.010),vec3(.075,.115,.032),smoothstep(.3,.7,texture(tNoise,p*.045).r*.5+n3*.5)),smoothstep(60.,120.,vD));
  float dampK=mix(1.,.43,wet);s*=mix(vec3(1),vec3(.94,1.,1.04),wet)*dampK;
  vec3 c=mix(s,soil*mix(1.,.6,uWet),gVeg);c=mix(c,rock*mix(1.,.55,wet),gRock);
  if(dp>.05){float rp=texture(tNoise,p*.5).r;c=mix(c,c*vec3(1.35,1.42,1.36),smoothstep(.0,.8,dp)*.8*(1.-gRock));}
  diffuseColor.rgb=c;}`,
 rough:`roughnessFactor=mix(.96,mix(.55,.30,gFilm),gWet*(1.-gVeg*.6));roughnessFactor=mix(roughnessFactor,mix(.85,.35,gWet),gRock);`,
 normal:/*glsl*/`{vec2 p=vWPos.xz;float dist=length(cameraPosition-vWPos);vec3 Ng=normalize(vNg);vec2 g=-Ng.xz/max(Ng.y,.05);
  // wind ripples on dry sand, wave ripples under water, grain everywhere
  float dry=(1.-gWet)*(1.-gVeg)*(1.-gRock);float pt=smoothstep(.40,.62,texture(tNoise,p*.031+.2).r);
  vec2 wd=normalize(vec2(.35,1.));float w1=texture(tNoise,p*.07).r*9.+texture(tNoise,p*.31).r*2.6;float ph=dot(p,wd)*46.+w1*3.2;float rf=exp(-dist*.085);
  g+=wd*(cos(ph)+.35*cos(2.*ph+.8))*.16*dry*pt*rf;
  float uw=smoothstep(.12,.5,gDp);float ph2=dot(p,normalize(vec2(-.12,1.)))*24.+w1*2.4;g+=vec2(0.,1.)*cos(ph2)*.27*uw*exp(-dist*.03);
  vec2 e=vec2(.012,0.);float k=exp(-dist*.22);if(k>.02){float a=texture(tNoise,p*3.7).g;g+=vec2(texture(tNoise,(p+e)*3.7).g-a,texture(tNoise,(p+e.yx)*3.7).g-a)*1.15*k*mix(1.,.35,gWet);}
  float lum=texture(tNoise,p*.23+.1).r;g+=vec2(texture(tNoise,p*.23+.1+vec2(.004,0.)).r-lum,texture(tNoise,p*.23+.1+vec2(0.,.004)).r-lum)*1.9*mix(1.,.25,gWet)*(1.+gVeg*3.+gRock*7.);
  gAO=1.;vec2 sw=abs(p-uSandWin.xy);
  if(max(sw.x,sw.y)<uSandWin.z*.49&&dist<34.){float t=.016;float hx=sandH(p+vec2(t,0))-sandH(p-vec2(t,0)),hz=sandH(p+vec2(0,t))-sandH(p-vec2(0,t));float kk=exp(-dist*.05);g+=vec2(hx,hz)/(2.*t)*1.25*kk;
   float h0=sandH(p);gAO=1.-smoothstep(0.,.06,gImp)*.38;
   if(uSunDir.y>.02){float sh=0.;vec2 sd=uSunDir.xz/uSunDir.y;for(int i=1;i<=5;i++){float z=float(i)*.0085;sh=max(sh,sandH(p+sd*z)-h0-z);}gAO*=1.;gImp=smoothstep(.0,.006,sh);}else gImp=0.;}else gImp=0.;
  vec3 wn=normalize(vec3(-g.x,1.,-g.y));if(gRock>0.)wn=normalize(mix(wn,normalize(Ng+vec3(texture(tNoise,p*.4).r-.5,0.,texture(tNoise,p*.4+.5).r-.5)*1.6),gRock));gN=wn;normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`,
 sun:`if(gDp>0.&&uSunDir.y>0.)directLight.color*=caustic(vWPos,gDp)*exp(-vec3(.40,.055,.04)*gDp*1.2);directLight.color*=1.-gImp*.85;`,
 ao:`reflectedLight.indirectDiffuse*=gAO*exp(-vec3(.30,.05,.035)*gDp);reflectedLight.indirectSpecular*=mix(.25,1.,gWet)*gAO*step(gDp,.02);
  {float gl=texture(tNoise,vWPos.xz*3.7).g;vec3 sp=normalize(vec3(h21(floor(vWPos.xz*260.))-.5,.55,h21(floor(vWPos.xz*260.)+7.)-.5));vec3 hv=normalize(uSunDir+normalize(cameraPosition-vWPos));reflectedLight.directSpecular+=uSunCol*cloudShadow(vWPos)*pow(max(dot(sp,hv),0.),180.)*.14*exp(-length(cameraPosition-vWPos)*.45)*(1.-gWet)*(1.-gVeg)*(1.-gRock)*(1.-gImp);}`,
 });}
