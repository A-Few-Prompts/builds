// Shared uniforms and the GLSL library every world shader is built from.
import * as THREE from 'three';

export const WORLD = 5120;      // metres covered by the terrain height map
export const HRES = 2048;
export const SNOWW = 768;       // metres covered by the simulated snowpack
export const SNOWRES = 1024;
const V2 = (x = 0, y = 0) => new THREE.Vector2(x, y), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V4 = (x = 0, y = 0, z = 0, w = 0) => new THREE.Vector4(x, y, z, w);
const u = v => ({ value: v });

export const NL = 8, NG = 6;
export const U = {
  uTime: u(0), uCam: u(V3()), uSunDir: u(V3(0, 1, 0)), uMoonDir: u(V3(0, -1, 0)), uSunE: u(12), uMoonE: u(0.05),
  uKeyDir: u(V3(0, 1, 0)), uKeyCol: u(V3(1, 1, 1)), uNight: u(0),
  tH: u(null), tSite: u(null), tSnow: u(null), uSnowFar: u(V4(.5, .5, .2, 0)),
  tDef0: u(null), tDef1: u(null), uDef0: u(V4(0, 0, 40.96, 2048)), uDef1: u(V4(0, 0, 163.84, 2048)),
  tNoise: u(null), tAmb: u(null), tSky: u(null), tTrans: u(null), tClouds: u(null), tTShadow: u(null), tCShadow: u(null),
  tSh0: u(null), tSh1: u(null), tSh2: u(null), uShM: u([new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()]), uShT: u(V3(1, 1, 1)), uShOn: u(1),
  uWind: u(V4(1, 0, 3, .4)), // dir.xy, speed m/s, gustiness
  uWindOff: u(V2()), uGust: u(Array.from({ length: NG }, () => V4())), uGustV: u(Array.from({ length: NG }, () => V4())),
  uTemp: u(-6), uSnowfall: u(0), uWet: u(0), uFog: u(.2), uCloud: u(.3), uTransport: u(0),
  uLP: u(Array.from({ length: NL }, () => V4())), uLC: u(Array.from({ length: NL }, () => V4())),
  uClipY: u(-1e5), uReflPass: u(0), tRefl: u(null), uRes: u(V2(1, 1)), uLamp: u(0), uIcicle: u(.6), uAurora: u(0),
};

export const NOISE = /* glsl */`
#define PI 3.14159265359
#define sat(x) clamp(x,0.,1.)
float h21(vec2 p){ uvec2 q=uvec2(ivec2(floor(p))); q*=uvec2(1597334677u,3812015801u); uint n=(q.x^q.y)*1597334677u; n^=n>>15; n*=2246822519u; n^=n>>13; return float(n)/4294967295.; }
vec2 h22(vec2 p){ return vec2(h21(p), h21(p+vec2(127.,311.))); }
vec3 h23(vec2 p){ return vec3(h21(p), h21(p+vec2(127.,311.)), h21(p+vec2(-71.,53.))); }
float h31(vec3 p){ return h21(p.xy+vec2(p.z*37.,p.z*-17.)); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p,int n){ float a=.5,s=0.; for(int i=0;i<n;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+17.3; a*=.5; } return s; }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
`;

// B-spline bicubic (4 bilinear taps). The CPU sampler in terrain.js uses the identical kernel.
export const FIELDS = /* glsl */`
uniform sampler2D tH, tSite, tSnow, tDef0, tDef1, tNoise;
uniform vec4 uSnowFar, uDef0, uDef1, uWind; uniform vec2 uWindOff; uniform vec4 uGust[${NG}], uGustV[${NG}];
uniform float uTime;
vec4 texBS(sampler2D t, vec2 uv, float res){
  vec2 p=uv*res-.5, i=floor(p), f=p-i, f2=f*f, f3=f2*f;
  vec2 w0=(1.-f)*(1.-f)*(1.-f)/6., w1=(4.-6.*f2+3.*f3)/6., w2=(1.+3.*f+3.*f2-3.*f3)/6., w3=f3/6.;
  vec2 g0=w0+w1, g1=w2+w3, h0=(i-.5+w1/g0)/res, h1=(i+1.5+w3/g1)/res;
  return g0.y*(g0.x*textureLod(t,vec2(h0.x,h0.y),0.)+g1.x*textureLod(t,vec2(h1.x,h0.y),0.))
       + g1.y*(g0.x*textureLod(t,vec2(h0.x,h1.y),0.)+g1.x*textureLod(t,vec2(h1.x,h1.y),0.));
}
vec4 terr(vec2 p){ return texBS(tH, p/${WORLD}.+.5, ${HRES}.); }
vec4 terrFast(vec2 p){ return textureLod(tH, p/${WORLD}.+.5, 0.); }
float slopeHold(float s){ return 1.-smoothstep(.75,1.5,s); } // how much snow a slope (rise/run) can hold
vec4 snowG(vec2 p){
  vec2 d=abs(p); float e=1.-smoothstep(${SNOWW / 2 - 60}.,${SNOWW / 2 - 8}.,max(d.x,d.y));
  if(e<=0.) return uSnowFar;
  return mix(uSnowFar, texBS(tSnow, p/${SNOWW}.+.5, ${SNOWRES}.), e);
}
vec4 defAt(vec2 p){
  vec2 a=abs(p-uDef1.xy)/uDef1.z, b=abs(p-uDef0.xy)/uDef0.z;
  float i1=1.-smoothstep(.43,.485,max(a.x,a.y)), i0=1.-smoothstep(.43,.485,max(b.x,b.y));
  vec4 r=vec4(0);
  if(i1>0.&&i0<1.) r=textureLod(tDef1,p/uDef1.z,0.)*i1;
  if(i0>0.) r=mix(r,textureLod(tDef0,p/uDef0.z,0.),i0);
  return r;
}
// carved channel is negative, raised rim positive; a rim only partly fills an existing hole
float defH(vec4 d){ return d.r + d.a*mix(1.,.35,smoothstep(.0,.08,-d.r)); }
float ripple(vec2 p, float hard){ // wind-aligned sastrugi, metres
  vec2 w=uWind.xy; vec2 q=vec2(dot(p,w), dot(p,vec2(-w.y,w.x)));
  float a=textureLod(tNoise,q*vec2(.045,.016),0.).r, b=textureLod(tNoise,q*vec2(.013,.007)+.37,0.).r;
  return ((a-.5)*.09+(b-.5)*.22)*hard;
}
// total snow thickness in metres, before clamping to the ground
float snowDepthRaw(vec2 p, vec4 g, vec4 d, float amp){ return g.r + ripple(p, amp)*smoothstep(.05,.4,g.r) + defH(d); }
float gustField(vec2 p){ // travelling gust fronts, 0..1
  float n=textureLod(tNoise,(p-uWindOff)*.0021,0.).r, m=textureLod(tNoise,(p-uWindOff*1.35)*.0074+.31,0.).r;
  return smoothstep(.42,.78,n*.65+m*.35);
}
vec2 localGust(vec2 p){ vec2 s=vec2(0); for(int i=0;i<${NG};i++){ vec4 g=uGust[i]; if(g.w<=0.) continue; vec2 d=p-g.xy; s+=uGustV[i].xy*g.w*exp(-dot(d,d)/(g.z*g.z)); } return s; }
vec2 windAt(vec2 p){ return uWind.xy*uWind.z*(1.+uWind.w*(gustField(p)*2.2-.6)) + localGust(p); }
`;

export const LIGHT = /* glsl */`
uniform vec3 uCam, uKeyDir, uKeyCol; uniform sampler2D tAmb, tTShadow, tCShadow, tSky;
uniform sampler2DShadow tSh0, tSh1, tSh2; uniform mat4 uShM[3]; uniform vec3 uShT; uniform float uShOn;
uniform vec4 uLP[${NL}], uLC[${NL}]; uniform float uTemp, uWet, uNight, uReflPass, uClipY;
vec2 llUV(vec3 d){ return vec2(atan(d.z,d.x)/(2.*PI)+.5, asin(clamp(d.y,-1.,1.))/PI+.5); }
vec3 ambient(vec3 n){ return textureLod(tAmb, llUV(n), 0.).rgb; }
vec2 skyUV(vec3 d){ float l=asin(clamp(d.y,-1.,1.))/(PI*.5); return vec2(atan(d.z,d.x)/(2.*PI)+.5, .5+.5*sign(l)*sqrt(abs(l))); }
vec3 skyRad(vec3 d){ return textureLod(tSky, skyUV(d), 0.).rgb; }
float terrainSun(vec3 p){ vec2 uv=p.xz/${WORLD}.+.5; if(any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1)))) return 1.; float h=textureLod(tTShadow,uv,0.).r; return smoothstep(-2.5,4.5,p.y-h); }
float cloudSun(vec3 p){ return textureLod(tCShadow, (p.xz-uKeyDir.xz/max(uKeyDir.y,.12)*p.y*0.)/12000.+.5, 0.).r; }
float shTap(sampler2DShadow s, vec3 q, float r, float rot){
  float a=0.; float c=cos(rot), sn=sin(rot); mat2 m=mat2(c,sn,-sn,c);
  a+=texture(s,vec3(q.xy+m*vec2(-.33,-.94)*r,q.z)); a+=texture(s,vec3(q.xy+m*vec2(.94,-.25)*r,q.z));
  a+=texture(s,vec3(q.xy+m*vec2(-.81,.36)*r,q.z)); a+=texture(s,vec3(q.xy+m*vec2(.25,.75)*r,q.z));
  a+=texture(s,vec3(q.xy+m*vec2(.15,-.2)*r,q.z)); a+=texture(s,vec3(q.xy+m*vec2(-.3,-.15)*r,q.z));
  return a/6.;
}
float csm(vec3 p, vec3 n, float rot){
  if(uShOn<.5) return 1.;
  float k=1.-sat(dot(n,uKeyDir));
  vec3 q=(uShM[0]*vec4(p+n*uShT.x*(.8+1.6*k),1.)).xyz; vec2 e=abs(q.xy-.5); float m=max(e.x,e.y);
  if(m<.48) { float s=shTap(tSh0,q,1.6/2048.,rot); if(m<.42) return s; vec3 q1=(uShM[1]*vec4(p+n*uShT.y*(.8+1.6*k),1.)).xyz; return mix(s,shTap(tSh1,q1,1.4/2048.,rot),smoothstep(.42,.48,m)); }
  q=(uShM[1]*vec4(p+n*uShT.y*(.8+1.6*k),1.)).xyz; e=abs(q.xy-.5); m=max(e.x,e.y); if(m<.48) return shTap(tSh1,q,1.4/2048.,rot);
  q=(uShM[2]*vec4(p+n*uShT.z*(.8+1.6*k),1.)).xyz; e=abs(q.xy-.5); m=max(e.x,e.y); if(m<.49) return mix(shTap(tSh2,q,1.4/2048.,rot),1.,smoothstep(.4,.49,m));
  return 1.;
}
struct Surf{ vec3 alb; vec3 n; float rough; float f0; float ao; float sss; vec3 emi; float key; };
float ggx(float nh,float a){ a*=a; float d=nh*nh*(a-1.)+1.; return a/(PI*d*d); }
vec3 shade(Surf s, vec3 p, vec3 V, float rot){
  vec3 L=uKeyDir, H=normalize(L+V); float nl=dot(s.n,L), nv=max(dot(s.n,V),.04), nh=sat(dot(s.n,H)), vh=sat(dot(V,H));
  float sh=s.key; if(sh>0.) sh*=terrainSun(p)*cloudSun(p); if(sh>.002) sh*=csm(p,s.n,rot);
  // wrapped diffuse with a blue shift stands in for light diffusing through ice grains
  vec3 wrap=s.sss*vec3(.10,.17,.27); vec3 dif=max((nl+wrap)/((1.+wrap)*(1.+wrap)),0.);
  float a=max(s.rough*s.rough,.003), g=.5/mix(2.*sat(nl)*nv,sat(nl)+nv,a+.001); float F=s.f0+(1.-s.f0)*pow(1.-vh,5.);
  vec3 c=uKeyCol*sh*(s.alb*dif/PI + F*ggx(nh,a)*g*sat(nl));
  c+=ambient(s.n)*s.alb*s.ao/PI;
  vec3 R=reflect(-V,s.n); float Fr=s.f0+(max(1.-s.rough,s.f0)-s.f0)*pow(1.-nv,5.);
  c+=mix(ambient(R)/PI, skyRad(vec3(R.x,max(R.y,.02),R.z)), (1.-s.rough)*(1.-s.rough))*Fr*s.ao*.8;
  for(int i=0;i<${NL};i++){ vec4 lp=uLP[i]; if(lp.w<=0.) continue; vec3 d=lp.xyz-p; float r2=dot(d,d); float w=sat(1.-r2/(lp.w*lp.w)); if(w<=0.) continue; vec3 l=d*inversesqrt(r2);
    float nli=sat((dot(s.n,l)+.15*s.sss)/(1.+.15*s.sss)); vec3 h=normalize(l+V); c+=uLC[i].rgb*w*w/(r2+.35)*(s.alb*nli/PI+s.f0*ggx(sat(dot(s.n,h)),max(a,.02))*nli*.25); }
  return c+s.emi;
}
// Ice-crystal glints: world-anchored facets whose normals must line up with the half vector.
float glints(vec3 p, vec3 n, vec3 V, vec3 L, float dist){
  vec3 H=normalize(L+V); float s=0.; float lod=log2(max(dist*.55,1.)); float l0=floor(lod), fr=lod-l0;
  for(int k=0;k<2;k++){ float sz=.0030*exp2(l0+float(k)); vec2 g=p.xz/sz; vec2 id=floor(g); vec2 f=fract(g)-.5; vec3 r=h23(id+float(k)*19.);
    vec3 fn=normalize(n+(r-.5)*1.5); float d=pow(sat(dot(fn,H)),1100.); float dotm=smoothstep(.42,.05,length(f-(r.zx-.5)*.5)); s+=d*dotm*(.25+2.2*fract(r.x*17.)*fract(r.x*17.))*(k==0?1.-fr:fr); }
  return s;
}
vec3 snowAlbedo(float comp, float wet){ return mix(mix(vec3(.93,.95,.975),vec3(.80,.86,.93),comp*.75), vec3(.60,.67,.74), wet*.55); }
`;

export const lights = { list: [] };
export function worldMaterial({ vert, frag, uniforms = {}, defines = {}, ...rest }) {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: NOISE + FIELDS + vert, fragmentShader: NOISE + FIELDS + LIGHT + 'layout(location=0) out highp vec4 oCol;\n' + frag, defines, ...rest });
  m.uniforms = { ...U, ...uniforms };
  return m;
}
