import * as THREE from 'three';
export const SIM={X0:-192,Z0:-100,W:384,D:128,NX:1536,NZ:512,DX:.25};
export const V2=(x=0,y=0)=>new THREE.Vector2(x,y),V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),V4=(x=0,y=0,z=0,w=0)=>new THREE.Vector4(x,y,z,w);
// One uniform table shared by reference between every shader in the scene.
export const U={
 uTime:{value:0},uDt:{value:.016},uRes:{value:V2(1,1)},uSunDir:{value:V3(0,1,0)},uSunCol:{value:V3(1,1,1)},uSunCloud:{value:V3(1,1,1)},uSkyE:{value:V3(1,1,1)},
 uTide:{value:0},uWindDir:{value:V2(0,1)},uWind:{value:4},uClarity:{value:1},uRain:{value:0},uWet:{value:0},uHaze:{value:1/14000},uStorm:{value:0},uFlash:{value:V4(0,0,0,0)},
 uSwell:{value:[V4(),V4(),V4(),V4(),V4()]},uSwellPh:{value:[0,0,0,0,0]},
 tSky:{value:null},tCloudSh:{value:null},tNoise:{value:null},tSim:{value:null},tFoam:{value:null},tBed:{value:null},
 tWD0:{value:null},tWD1:{value:null},tWD2:{value:null},tWS0:{value:null},tWS1:{value:null},tWS2:{value:null},tCaustic:{value:null},
 tRip:{value:null},uRipWin:{value:V4(0,0,24,0)},tSand:{value:null},uSandWin:{value:V4(0,0,48,0)},uNight:{value:0},uPlayer:{value:V4()},uSparkle:{value:1},
};
export const TILE=[79,19.3,5.1];
export const GLSL_COMMON=/*glsl*/`
#define PI_ 3.14159265
uniform float uTime,uDt,uTide,uWind,uClarity,uRain,uWet,uHaze,uStorm,uNight;
uniform vec3 uSunDir,uSunCol,uSkyE,uSunCloud;uniform vec2 uWindDir,uRes;uniform vec4 uFlash;
uniform sampler2D tSky,tCloudSh,tNoise;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec2 skyUV(vec3 d){return vec2(atan(d.z,d.x)/6.2831853+.5,sqrt(asin(clamp(d.y,0.,1.))/1.5707963));}
vec4 skyLod(vec3 d,float l){vec4 s=textureLod(tSky,skyUV(d),l);
 if(uFlash.w>.01){vec2 f=normalize(uFlash.xz+1e-3),q=normalize(d.xz+1e-4);float a=acos(clamp(dot(f,q),-1.,1.)),e=d.y-.22;float lm=dot(s.rgb,vec3(.33));s.rgb+=vec3(.74,.82,1.)*uFlash.w*(1.-s.a)*(.16+1.15*exp(-a*a*3.2-e*e*7.))*(.35+lm*1.1);}return s;}
float cloudShadow(vec3 p){float e=max(uSunDir.y,.12);vec2 q=p.xz+uSunDir.xz*(p.y/e);return textureLod(tCloudSh,q/6000.+.5,0.).r;}
vec3 atmos(vec3 c,vec3 wp,vec3 cam){vec3 v=wp-cam;float d=length(v);v/=max(d,1e-3);float f=1.-exp(-d*uHaze-pow(d*uHaze*.55,2.));
 vec3 fc=skyLod(normalize(vec3(v.x,max(v.y,0.)*.6+.025,v.z)),4.5).rgb;return mix(c,fc,f);}
`;
export const GLSL_WATER=/*glsl*/`
uniform sampler2D tSim,tFoam,tBed,tWD0,tWD1,tWD2,tWS0,tWS1,tWS2,tCaustic,tRip;uniform vec4 uRipWin;
uniform vec4 uSwell[5];uniform float uSwellPh[5];
vec2 simUV(vec2 p){return (p-vec2(${SIM.X0.toFixed(1)},${SIM.Z0.toFixed(1)}))/vec2(${SIM.W.toFixed(1)},${SIM.D.toFixed(1)});}
// long swell shared by the open ocean and the simulation's offshore boundary (x: height, yz: gradient)
vec3 swell(vec2 p){vec3 r=vec3(0);for(int i=0;i<5;i++){vec4 s=uSwell[i];float a=dot(s.xy,p)-uSwellPh[i];float k=length(s.xy);
 float sn=sin(a),cs=cos(a);r.x+=s.z*(sn-.22*cos(2.*a));r.yz+=s.xy*s.z*(cs+.44*sin(2.*a));}return r;}
`;
// fullscreen passes ---------------------------------------------------------
const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const tri=new THREE.BufferGeometry();
tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const mesh=new THREE.Mesh(tri);mesh.frustumCulled=false;const scn=new THREE.Scene();scn.add(mesh);scn.matrixWorldAutoUpdate=false;
export function pass(frag,uniforms={},opt={}){return new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,...opt,uniforms,
 vertexShader:'out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:'precision highp float;precision highp int;precision highp sampler3D;in vec2 vUv;\n'+frag});}
export function run(r,mat,target,layer){mesh.material=mat;r.setRenderTarget(target,layer);r.render(scn,cam);}
export function rt(w,h,o={}){const t=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:false,...o});return t;}
export class Ping{constructor(w,h,o){this.a=rt(w,h,o);this.b=rt(w,h,o);}swap(){const t=this.a;this.a=this.b;this.b=t;}get tex(){return this.a.texture;}}
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;

// Tileable utility noise: R perlin fbm, G grain, B foam lace, A bubbles
export function makeNoise(r){
 const t=rt(1024,1024,{type:THREE.UnsignedByteType,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,anisotropy:8});
 const m=pass(/*glsl*/`out vec4 o;
 vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
 float pn(vec2 p,float n){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  #define G(a) dot(normalize(h2(mod(i+a,n)+n*3.1)-.5),f-a)
  return mix(mix(G(vec2(0,0)),G(vec2(1,0)),u.x),mix(G(vec2(0,1)),G(vec2(1,1)),u.x),u.y);}
 vec2 wo(vec2 p,float n){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 c=g+h2(mod(i+g,n)+n*1.7)*.9-f;float d=length(c);if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b);}
 void main(){vec2 u=vUv;float f=0.,a=.5,n=6.;for(int i=0;i<7;i++){f+=a*pn(u*n,n);a*=.52;n*=2.;}
  vec2 w=u+.022*vec2(pn(u*9.,9.),pn(u*9.+4.5,9.))+.008*vec2(pn(u*31.,31.),pn(u*31.+7.5,31.));
  vec2 A=wo(w*13.,13.),B=wo(w*29.,29.),C=wo(w*61.,61.);
  float l=1.-smoothstep(.0,.42,(A.y-A.x));l=max(l,(1.-smoothstep(0.,.45,B.y-B.x))*.8);l=l*.72+.28*(1.-smoothstep(0.,.5,C.y-C.x));
  float g=h2(floor(u*1024.)).x*.5+h2(floor(u*512.)+99.).x*.5;
  vec2 D=wo(u*127.,127.);
  o=vec4(clamp(f*1.05+.5,0.,1.),g,clamp(l,0.,1.),clamp(D.x,0.,1.));}`);
 run(r,m,t);r.setRenderTarget(null);m.dispose();U.tNoise.value=t.texture;
}
