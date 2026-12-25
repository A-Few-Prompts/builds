import { CASCADES } from './wavefield.js';
import { BEACH } from './terrain-shape.js';
const f = x => { const s = String(x); return /[.e]/.test(s) ? s : s + '.'; };
export const MAP = 640;                                  // metres covered by the terrain map
export const NOISE = /* glsl */`
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h22(vec2 p){ float n=h21(p); return vec2(n,h21(p+n+17.)); }
float vn(vec2 p){ vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q); return mix(mix(h21(i),h21(i+vec2(1,0)),q.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),q.x),q.y); }
float fbm(vec2 p,int o){ float a=.5,s=0.; for(int i=0;i<o;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }`;
// Everything needed to evaluate the sea surface. Mirrors WaveField.sample() in wavefield.js.
export const SEA = /* glsl */`
uniform sampler2D uDisp0,uDisp1,uDisp2,uSlope0,uSlope1,uSlope2,uTerr;
uniform vec2 uTerrC; uniform vec4 uShore; /* phase, period, Hb, runup */ uniform vec2 uWind; uniform float uDepth,uHs;
const vec3 LEN=vec3(${CASCADES.map(c => f(c.L)).join(',')});
const float TAU=6.28318531, BEACH=${f(BEACH)};
vec4 terr(vec2 p){ return textureLod(uTerr,clamp((p-uTerrC)/${f(MAP)}+.5,.001,.999),0.); }
float seaDepth(float s){ return s<=0.?0.:uDepth*(1.-exp(-BEACH*s/uDepth)); }
vec3 att(float d){ return 1.-exp(-max(d,0.)/vec3(.45*uHs+.8,.7,.22)); }
vec3 shoreWave(vec2 p,float s,vec2 g){            /* height, breaking crest, swash */
  if(s>98.) return vec3(0);
  float sp=max(s,0.),dS=BEACH*sp, off=.55*sin(p.x*.045+1.3)+.6*sin(p.y*.052+p.x*.017);
  float ex=.45+.55*smoothstep(-.6,.7,-dot(g,uWind)), st=.78+.22*sin(p.x*.031+p.y*.023+uShore.x*.9);
  float T=2./(BEACH*3.13209)*(sqrt(dS+.3)-.5477226), th=TAU*(uShore.x+T/uShore.y)+off;
  float b=.8*exp(-dS/1.6), sh=pow(.5+.5*cos(th+b*(cos(th)-1.)),1.5+2.5*exp(-dS/2.));
  float A=min(uShore.z*ex*st,.62*dS)*(1.-smoothstep(35.,95.,s));
  float sw=uShore.w*ex*st*exp(-sp/9.)*(.5+.5*cos(TAU*uShore.x+off-.9));
  float ph=fract(th/TAU);                         /* 0 at the crest, grows behind it */
  float brk=smoothstep(.45,1.05,uShore.z*ex*st*1.15/(dS+.12))*exp(-ph*4.2)*smoothstep(-1.,5.,s)*smoothstep(.12,.45,uShore.z);
  return vec3(A*(sh-.3)+sw-(s<-14.?min(4.,(-14.-s)*.25):0.), brk, sw);
}`;
export const SKYMAP = /* glsl */`
uniform sampler2D uSky;
vec2 skyUV(vec3 d){ return vec2(atan(d.z,d.x)*.15915494+.5, asin(clamp(d.y,-1.,1.))*.31830989+.5); }
vec3 skyTex(vec3 d,float lod){ return textureLod(uSky,skyUV(normalize(d)),lod).rgb; }`;
export const OPTICS = /* glsl */`
uniform vec3 uSun,uSunCol,uAbsorb,uScatter; uniform sampler2D uCaus; uniform float uTime,uFlash;
vec3 sunRef(){ return normalize(vec3(uSun.x*.75,sqrt(max(.08,1.-dot(uSun.xz,uSun.xz)*.5625)),uSun.z*.75)); }
float caustic(vec3 p,float lvl){
  float d=max(lvl-p.y,0.); vec3 L=sunRef(); vec2 q=p.xz+L.xz/L.y*d; vec3 w=vec3(1.-smoothstep(.5,3.,d),0.,smoothstep(3.,10.,d)); w.y=1.-w.x-w.z;
  float a=dot(texture(uCaus,q/11.3).rgb,w), b=dot(texture(uCaus,(mat2(.8,.6,-.6,.8)*q)/17.9+.37).rgb,w);
  return mix(1.,min(a,b)*1.5+a*b*.25, smoothstep(0.,.5,d)*exp(-d/16.));
}`;
