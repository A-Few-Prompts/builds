// Heightfield synthesis: GPU ridged noise with slope-following erosion gullies, then CPU carving of paths, pads and the lake.
import * as THREE from 'three';
import { Pass, rt, gpu, rng, smooth, lerp, clamp } from './gpu.js';
import { NOISE, WORLD, HRES, SNOWW, SNOWRES, U } from './common.js';

const FRAG = NOISE + /* glsl */`
vec3 nd(vec2 p){ vec2 i=floor(p),f=fract(p); vec2 w=f*f*f*(f*(f*6.-15.)+10.), dw=30.*f*f*(f*(f-2.)+1.);
  float a=h21(i),b=h21(i+vec2(1,0)),c=h21(i+vec2(0,1)),d=h21(i+vec2(1,1)); float k1=b-a,k2=c-a,k4=a-b-c+d;
  return vec3(a+k1*w.x+k2*w.y+k4*w.x*w.y, dw*vec2(k1+k4*w.y,k2+k4*w.x)); }
vec3 gully(vec2 p, vec2 dir){ vec2 ip=floor(p),fp=fract(p); vec3 va=vec3(0); float wt=0.;
  for(int i=-2;i<=1;i++)for(int j=-2;j<=1;j++){ vec2 o=vec2(i,j); vec2 h=h22(ip-o)*.5; vec2 pp=fp+o-h; float w=exp(-dot(pp,pp)*2.); wt+=w; float m=dot(pp,dir)*6.2831; va+=vec3(cos(m),-sin(m)*dir)*w; }
  return va/wt; }
void main(){
  vec2 p=(vUv-.5)*${WORLD}.; float r=length(p);
  // rolling valley floor
  float h=6.+ (fbm(p/310.+3.1,4)-.5)*34. + (fbm(p/70.+9.7,3)-.5)*5.;
  // ring of mountains, opened toward the south (+z) so the low winter sun reaches the valley
  float ang=atan(p.x,p.y); float open=exp(-pow((ang-.25)/.42,2.));
  float warp=(fbm(p/520.+41.,3)-.5)*520.;
  float m=smoothstep(330.,1750.,r+warp-open*620.);
  float foot=smoothstep(170.,620.,r+warp*.7-open*260.);
  vec2 q=p/1080.+vec2(7.3,2.9); vec3 n=vec3(0); float a=.5,f=1.; mat2 rot=mat2(1.);
  for(int i=0;i<4;i++){ vec3 t=nd(q*f+float(i)*13.7); n+=a*vec3(t.x,t.yz*f); a*=.46; f*=2.03; }
  float ridge=1.-abs(n.x*2.-.95); ridge=pow(sat(ridge),1.6); vec2 dr=n.yz*-sign(n.x*2.-.95)*2.;
  float mh=ridge*.62+n.x*.42;
  vec2 dir=dr.yx*vec2(1,-1)*.62; vec3 e=vec3(0); a=.5; f=1.;
  for(int i=0;i<6;i++){ e+=gully(q*5.2*f+3.7, dir+e.zy*vec2(1,-1)*1.15)*a*vec3(1,f,f); a*=.5; f*=2.; }
  mh+=e.x*.085*smoothstep(.05,.45,mh);
  h+=foot*(fbm(p/190.+77.,4))*46. + pow(m,1.25)*mh*980.;
  // hills inside the opening keep the horizon closed
  h+=open*smoothstep(1300.,2500.,r)*fbm(p/420.+5.,4)*260.;
  h-=smoothstep(2250.,2560.,r)*220.;
  // frozen lake and a small tarn
  vec2 lp=(p-vec2(-70.,-120.))*vec2(1.,1.42); float ld=length(lp)-128.-(fbm(p/62.+21.,3)-.5)*86.;
  vec2 tp=p-vec2(222.,148.); float td=length(tp)-34.-(fbm(p/28.+5.,2)-.5)*24.;
  float d=min(ld,td*1.4);
  float shore=smoothstep(-10.,95.,d); h=mix(mix(.0,max(h,2.2),shore), h, smoothstep(60.,150.,d));
  h=mix(h, -1.4, smoothstep(4.,-14.,d));
  h=max(h,d>14.?1.2*smoothstep(14.,40.,d):-2.);
  float lake=smoothstep(.35,-.1,h)*step(d,20.);
  h=mix(h,0.,lake); h=max(h,0.);
  o=vec4(h,lake,fbm(p/145.+63.,4),d);
}`;

export const terrain = { H: null, lake: null, forest: null, res: HRES, tex: null };
const T = WORLD / HRES;

// Same B-spline kernel as the shader so feet and vertices agree.
function bspline(arr, x, z, res, size) {
  const px = (x / size + .5) * res - .5, pz = (z / size + .5) * res - .5, ix = Math.floor(px), iz = Math.floor(pz), fx = px - ix, fz = pz - iz;
  const w = f => { const g = 1 - f; return [g * g * g / 6, (4 - 6 * f * f + 3 * f * f * f) / 6, (1 + 3 * f + 3 * f * f - 3 * f * f * f) / 6, f * f * f / 6]; };
  const wx = w(fx), wz = w(fz); let s = 0;
  for (let j = 0; j < 4; j++) { const zz = clamp(iz - 1 + j, 0, res - 1) * res; let r = 0; for (let i = 0; i < 4; i++) r += wx[i] * arr[zz + clamp(ix - 1 + i, 0, res - 1)]; s += r * wz[j]; }
  return s;
}
export const heightAt = (x, z) => bspline(terrain.H, x, z, HRES, WORLD);
export function normalAt(x, z, e = 1.2) { const v = new THREE.Vector3(heightAt(x - e, z) - heightAt(x + e, z), 2 * e, heightAt(x, z - e) - heightAt(x, z + e)); return v.normalize(); }
const near = (a, x, z) => a[clamp(Math.floor((z / WORLD + .5) * HRES), 0, HRES - 1) * HRES + clamp(Math.floor((x / WORLD + .5) * HRES), 0, HRES - 1)];
export const lakeAt = (x, z) => near(terrain.lake, x, z);
export const forestAt = (x, z) => near(terrain.forest, x, z);
export const lakeDist = (x, z) => near(terrain.ld, x, z);

// ---- layout ---------------------------------------------------------------
export const SITES = [ // x, z, yaw (door direction), size
  { x: 38, z: 22, yaw: -2.35, w: 8.4, d: 6.6, name: 'Lodge' },
  { x: 92, z: -52, yaw: -1.75, w: 7.0, d: 5.8, name: 'Ranger hut' },
  { x: -96, z: 34, yaw: 2.85, w: 6.6, d: 5.6, name: 'Fisher cabin' },
  { x: -212, z: -128, yaw: 1.45, w: 7.2, d: 6.0, name: 'West cabin' },
  { x: 150, z: 118, yaw: .6, w: 6.4, d: 5.4, name: 'Tarn cabin' },
];
export const FIRE = { x: 9, z: 4 };
export const PATHS = [
  [[30, 13], [20, 8], [9, 9], [-6, 14], [-28, 22], [-58, 25], [-84, 24], [-93, 26]],
  [[30, 13], [46, 2], [62, -14], [76, -36], [84, -50]],
  [[9, 9], [4, 0], [-4, -10], [-12, -20]],
  [[30, 13], [40, 40], [66, 62], [98, 78], [126, 100], [146, 126]],
  [[-93, 26], [-128, 14], [-164, -18], [-186, -62], [-198, -100], [-204, -127]],
  [[84, -50], [104, -88], [96, -136], [62, -190], [10, -232], [-60, -240], [-132, -226], [-184, -186], [-204, -127]],
  [[40, 40], [18, 74], [-20, 104], [-34, 150], [6, 196], [70, 210], [120, 180], [146, 126]],
];
export const site = { data: null, tex: null };
export let pathCurves = [];

export function bakeTerrain() {
  const t = rt(HRES, HRES, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const p = new Pass(FRAG); p.render(t);
  const buf = new Float32Array(HRES * HRES * 4); gpu.r.readRenderTargetPixels(t, 0, 0, HRES, HRES, buf); t.dispose(); p.mat.dispose();
  const n = HRES * HRES, H = new Float32Array(n), L = new Float32Array(n), F = new Float32Array(n), D = new Float32Array(n);
  for (let i = 0; i < n; i++) { H[i] = buf[i * 4]; L[i] = buf[i * 4 + 1]; F[i] = buf[i * 4 + 2]; D[i] = buf[i * 4 + 3]; }
  Object.assign(terrain, { H, lake: L, forest: F, ld: D });
  const toI = v => Math.round((v / WORLD + .5) * HRES - .5);
  const blend = (x, z, R, inner, h) => { const r = Math.ceil(R / T), cx = toI(x), cz = toI(z); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const k = (cz + j) * HRES + cx + i, wx = (cx + i + .5) * T - WORLD / 2, wz = (cz + j + .5) * T - WORLD / 2, d = Math.hypot(wx - x, wz - z), w = 1 - smooth(inner, R, d); if (w > 0 && L[k] < .5) H[k] = lerp(H[k], h, w); } };
  // level building pads and the camp fire
  for (const s of SITES) { s.y = Math.max(1.6, heightAt(s.x, s.z)); blend(s.x, s.z, 17, 8.5, s.y); }
  FIRE.y = Math.max(1.5, heightAt(FIRE.x, FIRE.z)); blend(FIRE.x, FIRE.z, 14, 6, FIRE.y);
  // paths: smooth the long profile, then cut a bench into cross slopes
  pathCurves = PATHS.map(pts => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'));
  for (const c of pathCurves) {
    const len = c.getLength(), N = Math.ceil(len / 2), P = c.getSpacedPoints(N), hs = P.map(q => heightAt(q.x, q.z));
    for (let k = 0; k < 24; k++) for (let i = 1; i < N; i++) hs[i] = (hs[i - 1] + 2 * hs[i] + hs[i + 1]) / 4;
    P.forEach((q, i) => { if (near(L, q.x, q.z) < .1) blend(q.x, q.z, 7, 2, Math.max(.3, hs[i])); });
  }
  const data = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { data[i * 4] = H[i]; data[i * 4 + 1] = L[i]; data[i * 4 + 2] = F[i]; data[i * 4 + 3] = D[i]; }
  const tex = new THREE.DataTexture(data, HRES, HRES, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true; terrain.tex = tex; U.tH.value = tex;
  // site map: path, obstacle height, canopy, heat
  site.data = new Float32Array(SNOWRES * SNOWRES * 4);
  for (const c of pathCurves) for (const q of c.getSpacedPoints(Math.ceil(c.getLength() / .4))) splat(q.x, q.z, 1.9, 0, 1, .55);
}
const ST = SNOWW / SNOWRES;
/** Stamp a soft disc into one channel of the site map (max blend). */
export function splat(x, z, R, ch, v, inner = 0) {
  const r = Math.ceil(R / ST) + 1, cx = Math.round((x / SNOWW + .5) * SNOWRES - .5), cz = Math.round((z / SNOWW + .5) * SNOWRES - .5);
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const X = cx + i, Z = cz + j; if (X < 0 || Z < 0 || X >= SNOWRES || Z >= SNOWRES) continue;
    const d = Math.hypot((X + .5) * ST - SNOWW / 2 - x, (Z + .5) * ST - SNOWW / 2 - z), w = v * (1 - smooth(R * inner, R, d)), k = (Z * SNOWRES + X) * 4 + ch;
    if (w > site.data[k]) site.data[k] = w;
  }
}
export function splatBox(x, z, yaw, w, d, ch, v, soft = .5) {
  const R = Math.hypot(w, d) / 2 + soft, r = Math.ceil(R / ST) + 1, cx = Math.round((x / SNOWW + .5) * SNOWRES - .5), cz = Math.round((z / SNOWW + .5) * SNOWRES - .5), c = Math.cos(yaw), s = Math.sin(yaw);
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const X = cx + i, Z = cz + j, dx = (X + .5) * ST - SNOWW / 2 - x, dz = (Z + .5) * ST - SNOWW / 2 - z, lx = Math.abs(dx * c - dz * s) - w / 2, lz = Math.abs(dx * s + dz * c) - d / 2, q = Math.max(lx, lz), m = v * (1 - smooth(-soft, soft, q)), k = (Z * SNOWRES + X) * 4 + ch;
    if (m > site.data[k]) site.data[k] = m;
  }
}
export function pathMask(x, z) { const X = Math.round((x / SNOWW + .5) * SNOWRES - .5), Z = Math.round((z / SNOWW + .5) * SNOWRES - .5); return X < 0 || Z < 0 || X >= SNOWRES || Z >= SNOWRES ? 0 : site.data[(Z * SNOWRES + X) * 4]; }
export function finishSite() {
  const t = new THREE.DataTexture(site.data, SNOWRES, SNOWRES, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; site.tex = t; U.tSite.value = t;
}
export function bakeNoise() {
  const frag = NOISE + /* glsl */`
  float tv(vec2 p,float n){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); 
    #define H(o) h21(mod(i+o,n)+n*7.)
    return mix(mix(H(vec2(0)),H(vec2(1,0)),f.x),mix(H(vec2(0,1)),H(vec2(1,1)),f.x),f.y); }
  float tf(vec2 u,float n,int k){ float a=.5,s=0.; for(int i=0;i<k;i++){ s+=a*tv(u*n,n); n*=2.; a*=.5; } return s; }
  float tw(vec2 u,float n){ vec2 p=u*n,i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 c=mod(i+g,n)+n*3.; float d=length(g+h22(c)-f); if(d<a){b=a;a=d;}else b=min(b,d);} return b-a; }
  void main(){ float f=tf(vUv,4.,7); f=sat((f-.5)*1.35+.5); float hi=tf(vUv,32.,5); float cr=min(tw(vUv+(tf(vUv,8.,4)-.5)*.05,7.),tw(vUv+.37+(tf(vUv,8.,3)-.5)*.06,13.)*1.6);
    o=vec4(f, hi, sat(cr*2.2), tv(vUv*256.,256.)); }`;
  const t = rt(1024, 1024, { type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 8 });
  new Pass(frag).render(t); U.tNoise.value = t.texture;
}
