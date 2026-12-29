// Shared GLSL: noise, bicubic height lookup, and the sun/shadow model used by every lit surface.
export const NOISE = /* glsl */`
uint uh(uint x){ x^=x>>16u; x*=0x7feb352du; x^=x>>15u; x*=0x846ca68bu; x^=x>>16u; return x; }
uint uh2(ivec2 p){ return uh(uint(p.x)+uh(uint(p.y)*0x9e3779b9u+77u)); }
float h21(ivec2 p){ return float(uh2(p)>>8u)/16777216.0; }
vec2 h22(ivec2 p){ uint h=uh2(p); return vec2(float(h>>8u),float(uh(h)>>8u))/16777216.0; }
vec4 h42(ivec2 p){ uint a=uh2(p),b=uh(a),c=uh(b),d=uh(c); return vec4(float(a>>8u),float(b>>8u),float(c>>8u),float(d>>8u))/16777216.0; }
ivec2 wrapI(ivec2 p,int w){ int m=max(w,1); return w>0 ? ((p%m)+m)%m : p; }
float gc(ivec2 c,vec2 d){ uint h=uh2(c); vec2 g=vec2(float(h&0xffffu),float(h>>16u))/32767.5-1.; return dot(g,d); }
float gn(vec2 p,int w){ vec2 f=fract(p); ivec2 i=ivec2(floor(p)); vec2 u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(gc(wrapI(i,w),f),gc(wrapI(i+ivec2(1,0),w),f-vec2(1.,0.)),u.x),mix(gc(wrapI(i+ivec2(0,1),w),f-vec2(0.,1.)),gc(wrapI(i+1,w),f-1.),u.x),u.y)*1.75; }
float fbm(vec2 p,int oct,int w){ float s=0.,a=.5; for(int i=0;i<oct;i++){ s+=a*gn(p+float(i)*float(w==0?17:0),w); p*=2.; w*=2; a*=.5; } return s; }
float ridged(vec2 p,int oct){ float s=0.,a=.5,pr=1.; for(int i=0;i<oct;i++){ float n=1.-abs(gn(p+float(i)*13.7,0)); n*=n; s+=a*n*pr; pr=n; p=mat2(.8,.6,-.6,.8)*p*2.03; a*=.5; } return s; }
float hc(ivec3 i){ return h21(ivec2(i.x+i.z*57,i.y+i.z*113)); }
float vn3(vec3 p){ vec3 f=fract(p),u=f*f*(3.-2.*f); ivec3 i=ivec3(floor(p));
  return mix(mix(mix(hc(i),hc(i+ivec3(1,0,0)),u.x),mix(hc(i+ivec3(0,1,0)),hc(i+ivec3(1,1,0)),u.x),u.y),mix(mix(hc(i+ivec3(0,0,1)),hc(i+ivec3(1,0,1)),u.x),mix(hc(i+ivec3(0,1,1)),hc(i+1),u.x),u.y),u.z); }
float fbm3(vec3 p,int oct){ float s=0.,a=.5; for(int i=0;i<oct;i++){ s+=a*vn3(p); p=p*2.03+11.3; a*=.5; } return s; }
`;

export const HEIGHT = /* glsl */`
uniform highp sampler2D tHeight, tFar, tMid;
float cub(highp sampler2D t,vec2 uv){ ivec2 sz=textureSize(t,0); vec2 p=uv*vec2(sz)-.5; vec2 f=fract(p); ivec2 i=ivec2(floor(p));
  vec2 f2=f*f,f3=f2*f; vec2 w0=(1.-f)*(1.-f)*(1.-f)/6., w1=(3.*f3-6.*f2+4.)/6., w2=(-3.*f3+3.*f2+3.*f+1.)/6., w3=f3/6.;
  vec4 wx=vec4(w0.x,w1.x,w2.x,w3.x); ivec2 m=sz-1; ivec4 X=clamp(ivec4(i.x-1,i.x,i.x+1,i.x+2),0,m.x),Y=clamp(ivec4(i.y-1,i.y,i.y+1,i.y+2),0,m.y);
  #define RW(row) dot(vec4(texelFetch(t,ivec2(X.x,row),0).r,texelFetch(t,ivec2(X.y,row),0).r,texelFetch(t,ivec2(X.z,row),0).r,texelFetch(t,ivec2(X.w,row),0).r),wx)
  return RW(Y.x)*w0.y+RW(Y.y)*w1.y+RW(Y.z)*w2.y+RW(Y.w)*w3.y; }
const float WORLD=4096., FARW=32768., MIDW=64.;
float edgeMask(vec2 p){ vec2 a=abs(p); return 1.-smoothstep(1900.,2030.,max(a.x,a.y)); }
vec2 rot2(vec2 p){ return vec2(.8*p.x-.6*p.y,.6*p.x+.8*p.y); }
float padMask(vec2 p){ return smoothstep(70.,150.,length(p-vec2(0.,1130.))); }
`;

// --- sun visibility: terrain shadow height field + three object cascades with a physical penumbra
export const LIGHT = /* glsl */`
uniform highp sampler2D tSunS, tSunF;
uniform highp sampler2D tC0, tC1, tC2;
uniform mat4 uC[3]; uniform vec4 uCS[3];      // size in metres, texel, depth range, enabled
uniform vec3 uSunDir, uSunCol, uEarthDir, uEarthCol, uBounce;
uniform float uSunTan;                         // angular radius of the sun
uniform float uTime;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float terrainVis(vec3 p){
  vec2 a=abs(p.xz); float m=max(a.x,a.y); vec2 s;
  s=m<2040.?textureLod(tSunS,p.xz/4096.+.5,0.).rg:textureLod(tSunF,p.xz/32768.+.5,0.).rg;
  float pen=max(s.y*uSunTan*1.2,m<2040.?.07:12.); return max(smoothstep(-pen,pen,p.y-s.x),step(16000.,m));
}
const vec2 PD[16]=vec2[16](vec2(-.94,-.4),vec2(.94,-.77),vec2(-.09,-.93),vec2(.34,.29),vec2(-.91,.46),vec2(-.81,-.88),vec2(-.38,.28),vec2(.97,.76),vec2(.44,-.98),vec2(.54,-.47),vec2(-.26,-.42),vec2(.79,.19),vec2(-.24,1.),vec2(-.81,.91),vec2(.2,.79),vec2(.14,-.14));
float cmpS(highp sampler2D t,vec2 uv,float z){ vec2 sz=vec2(textureSize(t,0)); vec2 p=uv*sz-.5; vec2 f=fract(p); ivec2 i=ivec2(floor(p));
  vec4 d=vec4(texelFetch(t,i,0).r,texelFetch(t,i+ivec2(1,0),0).r,texelFetch(t,i+ivec2(0,1),0).r,texelFetch(t,i+ivec2(1,1),0).r);
  vec4 s=step(vec4(z),d); return mix(mix(s.x,s.y,f.x),mix(s.z,s.w,f.x),f.y); }
float pcss(highp sampler2D t,mat4 M,vec4 S,vec3 p,float rnd,int taps){
  float res=1.; vec3 c=(M*vec4(p,1.)).xyz*.5+.5; if(all(greaterThan(c.xy,vec2(.004)))&&all(lessThan(c.xy,vec2(.996)))&&c.z<1.){
  float ca=cos(rnd*6.283),sa=sin(rnd*6.283); mat2 R=mat2(ca,sa,-sa,ca);
  float search=.16/S.x; float bs=0.,bn=0.;                       // blocker search over 16 cm
  search=max(search,1.5*S.y);
  for(int i=0;i<8;i++){ float d=textureLod(t,c.xy+R*PD[i*2]*search,0.).r; if(d<c.z){ bs+=d; bn+=1.; } }
  float dc=textureLod(t,c.xy,0.).r; if(dc<c.z){ bs+=dc; bn+=1.; }
  if(bn<.5) res=cmpS(t,c.xy,c.z); else {
  float dist=(c.z-bs/bn)*S.z;                                     // metres to the occluder
  float r=clamp(dist*uSunTan/S.x,.75*S.y,24.*S.y); float s=0.;
  for(int i=0;i<taps;i++) s+=cmpS(t,c.xy+R*PD[i]*r,c.z);
  res=s/float(taps); } }
  return res;
}
float objectVis(vec3 p,vec3 n,float rnd){
  float v=1.; vec3 q=p+n*.012+uSunDir*.012;
  vec3 c0=(uC[0]*vec4(q,1.)).xyz; vec3 c1=(uC[1]*vec4(q,1.)).xyz;
  if(uCS[0].w>.5&&max(abs(c0.x),abs(c0.y))<.98) v=pcss(tC0,uC[0],uCS[0],q,rnd,16);
  else if(uCS[1].w>.5&&max(abs(c1.x),abs(c1.y))<.98) v=pcss(tC1,uC[1],uCS[1],q+n*uCS[1].y*uCS[1].x*1.5,rnd,10);
  if(uCS[2].w>.5&&max(abs(c1.x),abs(c1.y))>.9) v=min(v,pcss(tC2,uC[2],uCS[2],q+n*uCS[2].y*uCS[2].x*2.+uSunDir*.25,rnd,6));
  return v;
}
float sunVis(vec3 p,vec3 n,float rnd){ float t=terrainVis(p+n*.02); if(t>.004) t*=objectVis(p,n,rnd); return t; }
float cheapVis(vec3 p){ float t=terrainVis(p); vec3 c=(uC[0]*vec4(p,1.)).xyz; if(uCS[0].w>.5&&max(abs(c.x),abs(c.y))<.98) t*=step(c.z*.5+.5,textureLod(tC0,c.xy*.5+.5,0.).r); else { c=(uC[1]*vec4(p,1.)).xyz; if(uCS[1].w>.5&&max(abs(c.x),abs(c.y))<.98) t*=step(c.z*.5+.5,textureLod(tC1,c.xy*.5+.5,0.).r); } return t; }
// rover headlamps, shared by terrain, props and dust
uniform vec3 uLampP[2], uLampD[2], uLampC;
vec3 lamps(vec3 p,vec3 n){ vec3 s=vec3(0.); for(int i=0;i<2;i++){ vec3 d=uLampP[i]-p; float l2=dot(d,d); vec3 u=d*inversesqrt(l2); float c=dot(-u,uLampD[i]);
  s+=smoothstep(.72,.97,c)*(.25+.75*smoothstep(.93,.995,c))*max(0.,dot(n,u))/(1.+l2*.03); } return s*uLampC; }
vec3 lampsV(vec3 p){ vec3 s=vec3(0.); for(int i=0;i<2;i++){ vec3 d=uLampP[i]-p; float l2=dot(d,d); vec3 u=d*inversesqrt(l2); s+=smoothstep(.80,.96,dot(-u,uLampD[i]))*.2/(1.+l2*.035); } return s*uLampC; }
`;
