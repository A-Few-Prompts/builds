import * as T from 'three';
import { bake, target, Pass } from './gpu.js';
import { NOISE } from './glsl.js';

// Every surface starts as a tileable height function. One pass writes the normal map, one writes occlusion/roughness.
const LIB = NOISE + /* glsl */`
vec3 voro(vec2 p,int n){ ivec2 b=ivec2(floor(p)); vec2 f=fract(p); float d1=9.,d2=9.,id=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 o=ivec2(x,y); ivec2 c=wrapI(b+o,n); vec2 q=vec2(o)+h22(c)-f; float d=dot(q,q); if(d<d1){ d2=d1; d1=d; id=h21(c+91); } else if(d<d2) d2=d; } return vec3(sqrt(d1),sqrt(d2),id); }
float line(float x,float w){ return 1.-smoothstep(0.,w,abs(x)); }
`;
const DEFS = {
  regolith: { s: 1.0, k: 34, h: `
    float peb(vec2 p,int n,float pr){ ivec2 b=ivec2(floor(p*float(n))); float h=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 c=b+ivec2(x,y); vec4 k=h42(wrapI(c,n)+n); if(k.w>pr) continue; vec2 d=p*float(n)-vec2(c)-.2-.6*k.xy; float r=.10+.30*k.z*k.z; d+=.05*vec2(gn(p*float(n)*4.,n*4),gn(p*float(n)*4.+3.,n*4)); float q=1.-dot(d,d)/(r*r); if(q>0.) h=max(h,sqrt(q)*r); } return h/float(n); }
    float H(vec2 p){ float h=fbm(p*8.,6,8)*.030+fbm(p*64.,3,64)*.006; vec3 v=voro(p*26.+.4*vec2(gn(p*12.,12),gn(p*12.+5.,12)),26); h+=smoothstep(.0,.5,v.y-v.x)*.0035*step(.45,v.z); h+=peb(p,14,.42)*.55+peb(p,34,.5)*.7+peb(p,80,.55)*.8; return h; }`,
    r: `return .93+.06*gn(p*40.,40);` },
  rock: { s: 1.0, k: 26, h: `
    float H(vec2 p){ vec2 q=p+.05*vec2(fbm(p*6.,4,6),fbm(p*6.+3.,4,6)); vec3 a=voro(q*5.,5),b=voro(q*13.,13); float h=fbm(p*5.,7,5)*.075; h+=(a.z-.5)*.05+(b.z-.5)*.016; h-=.030*(1.-smoothstep(0.,.07,a.y-a.x))+.010*(1.-smoothstep(0.,.09,b.y-b.x)); vec3 c=voro(p*40.,40); h-=.004*(1.-smoothstep(.0,.34,c.x))*step(.55,c.z); return h; }`,
    r: `return .80+.14*fbm(p*30.,3,30);` },
  panel: { s: 1.0, k: 11, h: `
    float H(vec2 p){ vec2 g=p*vec2(4.,3.); ivec2 c=ivec2(floor(g)); vec2 f=fract(g); vec2 e=min(f,1.-f)/vec2(4.,3.); float seam=min(e.x,e.y); float h=.004*smoothstep(0.,.0035,seam); vec2 r=fract(p*vec2(48.,36.))-.5; float near=step(seam,.016)*step(.009,seam); float rv=max(0.,1.-dot(r,r)*22.); h+=near*sqrt(rv)*.0016; h+=fbm(p*6.,3,6)*.0022; vec2 q=fract(g*1.)-.5; if(h21(wrapI(c,12)+5)>.6){ float hb=max(abs(q.x)-.26,abs(q.y)-.24); h-=.0022*smoothstep(.012,.0,abs(hb)); } return h; }`,
    r: `float s=0.; for(int i=0;i<3;i++){ vec2 q=mat2(.8,.6,-.6,.8)*p; s+=smoothstep(.62,.9,gn(vec2(p.x*float(6+i*4),p.y*float(90+i*40)),0))*.12; } return clamp(.46+.20*fbm(p*5.,5,5)+s,.2,.9);` },
  foil: { s: 1.0, k: 9, h: `
    float H(vec2 p){ float h=0.,a=.05; for(int i=0;i<4;i++){ int n=5<<i; vec2 q=p*float(n)+.7*vec2(gn(p*float(n)+2.,n),gn(p*float(n)+7.,n)); vec3 v=voro(q,n); h+=a*(v.y-v.x)*(.6+.8*v.z); a*=.42; } return h; }`,
    r: `return .20+.12*fbm(p*9.,4,9);` },
  fabric: { s: 1.0, k: 7, h: `
    float H(vec2 p){ float w=sin(p.x*6.2831853*170.)*sin(p.y*6.2831853*170.); float h=w*.0007+fbm(p*7.,5,7)*.030; float q=min(abs(fract(p.x*4.)-.5),abs(fract(p.y*4.)-.5)); h-=.003*(1.-smoothstep(0.,.012,q)); return h; }`,
    r: `return .84+.08*gn(p*24.,24);` },
  brushed: { s: 1.0, k: 3.5, h: `
    float H(vec2 p){ return gn(vec2(p.x*6.,p.y*360.),0)*.0016+gn(p*vec2(18.,700.),0)*.0007+fbm(p*4.,4,4)*.006-.004*smoothstep(.55,.8,gn(p*38.,38)); }`,
    r: `return clamp(.27+.16*fbm(p*7.,5,7)+.10*gn(vec2(p.x*5.,p.y*300.),0),.12,.7);` },
  mech: { s: 1.0, k: 9, h: `
    float H(vec2 p){ vec3 v=voro(p*70.,70); float h=v.x*.0022+fbm(p*16.,4,16)*.006; float b=abs(fract(p.y*9.)-.5); h+=.003*smoothstep(.30,.32,b)*step(.5,h21(ivec2(floor(p.y*9.),4))); vec2 g=fract(p*vec2(30.,30.))-.5; h+=.0015*step(.72,h21(ivec2(floor(p*5.))))*smoothstep(.25,.2,max(abs(g.x),abs(g.y))); return h; }`,
    r: `return clamp(.50+.22*fbm(p*11.,4,11),.25,.85);` },
  rubber: { s: 1.0, k: 8, h: `
    float H(vec2 p){ vec2 g=abs(fract(p*vec2(36.,36.))-.5); return .004*smoothstep(.36,.28,max(g.x,g.y))+.001*gn(p*150.,150); }`,
    r: `return .82+.12*fbm(p*12.,3,12);` },
  solar: { s: 1.0, k: 2, h: `
    float H(vec2 p){ vec2 g=fract(p*8.); vec2 e=min(g,1.-g); float c=min(e.x,e.y); return .004*smoothstep(.0,.03,c)+.0004*gn(p*30.,30); }`,
    r: `vec2 g=fract(p*8.); vec2 e=min(g,1.-g); return mix(.42,.11+.05*fbm(p*9.,4,9),smoothstep(.0,.03,min(e.x,e.y)));` },
};
export function buildTextures(r, size) {
  const out = {}, aniso = Math.min(8, r.capabilities.getMaxAnisotropy()), o = { type: T.UnsignedByteType, mips: true, wrap: T.RepeatWrapping, aniso }, U = { tH: { value: null }, uK: { value: 1 }, uS: { value: 1 } };
  const HD = 'uniform highp sampler2D tH; uniform float uK,uS; vec2 h(ivec2 o){ int n=int(uS); return texelFetch(tH,(ivec2(gl_FragCoord.xy)+o+n)&(n-1),0).rg; } ';
  const pN = new Pass(HD + 'void main(){ vec2 g=vec2(h(ivec2(1,0)).x-h(ivec2(-1,0)).x,h(ivec2(0,1)).x-h(ivec2(0,-1)).x)*.5*uS*uK*.1; vec3 n=normalize(vec3(-g,1.)); gl_FragColor=vec4(n*.5+.5,clamp(h(ivec2(0)).x*uK*.55+.5,0.,1.)); }', U);
  const pR = new Pass(HD + 'void main(){ vec2 c=h(ivec2(0)); float a=0.; for(int i=0;i<8;i++){ float t=float(i)*.785; a+=max(0.,h(ivec2(vec2(cos(t),sin(t))*6.*uS/1024.)).x-c.x); } gl_FragColor=vec4(clamp(1.-a*uK*1.6,.25,1.),c.y,0.,1.); }', U);
  for (const [n, d] of Object.entries(DEFS)) {   // each height function is evaluated once; normals and cavities come from that image
    const s = n === 'regolith' || n === 'rock' ? size * 2 : size, H = bake(r, LIB + d.h + `float Rg(vec2 p){ ${d.r} } void main(){ gl_FragColor=vec4(H(vUv),Rg(vUv),0.,1.); }`, {}, s, s, { type: T.FloatType, format: T.RGFormat, min: T.NearestFilter, mag: T.NearestFilter });
    U.tH.value = H.texture; U.uK.value = d.k; U.uS.value = s; const a = target(s, s, o), b = target(s, s, o); pN.render(r, a); pR.render(r, b); out[n] = a.texture; out[n + 'R'] = b.texture; H.dispose();
  }
  pN.mat.dispose(); pR.mat.dispose();
  // photovoltaic cells: silicon, silver fingers and bus bars
  out.solarC = bake(r, LIB + `void main(){ vec2 g=fract(vUv*8.); ivec2 c=ivec2(floor(vUv*8.)); vec2 e=min(g,1.-g); float cell=smoothstep(.018,.03,min(e.x,e.y))*smoothstep(.05,.065,e.x+e.y); float bus=line(abs(g.x-.5)-.18,.010); float fin=line(fract(g.y*24.)-.5,.12)*.22; vec3 si=mix(vec3(.004,.007,.028),vec3(.010,.018,.060),h21(c)); vec3 col=mix(vec3(.30,.31,.33),si,cell); col=mix(col,vec3(.42,.43,.45),max(bus,fin)*cell); gl_FragColor=vec4(col,1.); }`, {}, size, size, { type: T.UnsignedByteType, mips: true, wrap: T.RepeatWrapping, aniso }).texture;
  return out;
}
