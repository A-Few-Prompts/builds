import * as T from 'three';
import { bake, target, Pass } from './gpu.js';
import { NOISE, HEIGHT } from './glsl.js';
import { WORLD, FAR, MID, CRATERS } from './config.js';

const SHAPE = /* glsl */`
uniform vec4 uCr[${CRATERS.length}]; uniform float uKind[${CRATERS.length}];
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
// Raised rim, parabolic bowl, ejecta falling with the cube of distance.
float bowl(float r,float dr,float rim){ float in_=(r*r-1.)*dr+rim; float out_=rim*pow(max(r,.6),-3.2); return smin(in_,out_,.10*dr+.004); }
float hero(vec2 p){ float h=0.;
  for(int i=0;i<${CRATERS.length};i++){ vec4 c=uCr[i]; vec2 d=p-c.xy; float l=length(d); if(l>c.z*4.) continue;
    float a=atan(d.y,d.x); float wob=1.+.055*gn(vec2(cos(a),sin(a))*1.7+float(i)*3.1,0)+.03*gn(p/(c.z*.22)+float(i),0)+.012*gn(p/(c.z*.06),0);
    float r=l/(c.z*wob); float f;
    if(uKind[i]<.5) f=bowl(r,c.w,c.w*.20);
    else { float ramp=uKind[i]>1.5?smoothstep(.80,.975,dot(d/max(l,1.),vec2(-.26,.966)))*(1.-smoothstep(1.35,1.6,r)):0.;           // rare crater: a slump on the south side breaks the rim
      float fl=.44; float w=smoothstep(fl,1.02,r); w=w*w*(3.-2.*w)*.35+w*.65; float wall=mix(-c.w,c.w*.17,w);
      float ter=sin(r*26.+2.*gn(p/60.,0))*.010*c.w*4.*smoothstep(fl,.6,r)*(1.-smoothstep(.85,1.,r))*(1.-ramp);
      f=smin(wall+ter,c.w*.17*pow(max(r,.6),-3.),.035); f=mix(f,mix(-c.w,c.w*.07,clamp((r-.34)/1.01,0.,1.)),ramp);
      if(uKind[i]<1.5) f+=.30*c.w*exp(-pow(l/(c.z*.15),2.))*(1.+.5*gn(p/28.,0))*step(r,1.); }
    h+=f*c.z; }
  return h; }
float cells(vec2 p,float size,float prob,float seed,float maxD){ float h=0.; vec2 q=p/size; ivec2 b=ivec2(floor(q));
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 c=b+ivec2(x,y); vec4 k=h42(c+ivec2(int(seed)*131,int(seed)*57)); if(k.w>prob) continue;
    vec2 o=vec2(c)+.25+.5*k.xy; float R=(.14+.24*k.z*k.z)*size; float l=length(p-o*size); if(l>R*2.6) continue;
    float age=fract(k.w*97.3/prob); float dr=mix(maxD,.07,age); h+=bowl(l/R*(1.+.07*gn(p/(R*.6)+k.xy*9.,0)),dr,dr*.18)*R*(1.-smoothstep(R*1.8,R*2.6,l)); }
  return h; }
float lowF(vec2 p){ float d=length(p); float h=fbm(p/1100.+3.7,4,0)*64.;
  vec2 w=p+90.*vec2(gn(p/420.,0),gn(p/420.+9.,0));
  float rm=smoothstep(.42,.72,ridged(w*vec2(.55,1.)/720.+vec2(5.3,1.9),3)); float band=smoothstep(520.,250.,abs(p.y+40.+140.*gn(vec2(p.x/600.,3.),0)));
  float gap=exp(-pow((p.x-70.-70.*sin(p.y/190.))/120.,2.));                        // a saddle, so the ridge has one honest pass
  h+=rm*band*52.*(1.-.92*gap);
  float mt=smoothstep(1750.,3300.,d+260.*gn(p/800.,0)); float az=dot(p/max(d,1.),vec2(.94,.34)); float lo=mix(1.,.30,smoothstep(.35,.85,az));
  float rg=ridged(p/2600.+7.7,6); h+=mt*lo*(140.+rg*760.);
  float mf=smoothstep(4200.,9500.,d); h+=mf*lo*pow(ridged(p/7200.+2.1,6),1.4)*min(3600.,d*.24);
  h-=smoothstep(6000.,16384.,d)*d*.004; return h; }
`;
export const heroUniforms = () => ({ uCr: { value: CRATERS.map(c => new T.Vector4(c[0], c[1], c[2], c[3])) }, uKind: { value: CRATERS.map(c => c[4]) } });

export async function generate(renderer, progress) {
  const U = heroUniforms(), F = T.FloatType, R = T.RedFormat;
  const step = async (n, t) => { progress(n, t); await new Promise(q => setTimeout(q, 0)); };
  await step(.05, 'Raising the highlands');
  const far = bake(renderer, NOISE + SHAPE + `void main(){ vec2 p=(vUv-.5)*${FAR}.; gl_FragColor=vec4(lowF(p)+hero(p)*step(length(p),2500.)*.0,0.,0.,1.); }`, U, 2048, 2048, { type: F, format: R, min: T.NearestFilter, mag: T.NearestFilter });
  await step(.12, 'Excavating impact craters');
  // The relief is summed over several small passes; one big shader takes the driver far too long to compile.
  const FO = { type: F, format: R, min: T.NearestFilter, mag: T.NearestFilter }; let cur = target(WORLD, WORLD, FO), alt = target(WORLD, WORLD, FO); const Uz = { ...U, tPrev: { value: null }, uL: { value: new T.Vector4() }, uSd: { value: 0 }, uPad: { value: 0 } };
  const H0 = NOISE + SHAPE + `uniform highp sampler2D tPrev; uniform vec4 uL; uniform float uSd,uPad; void main(){ vec2 p=(vUv-.5)*${WORLD}.; float h=texelFetch(tPrev,ivec2(gl_FragCoord.xy),0).r; float m=1.-smoothstep(1700.,2030.,max(abs(p.x),abs(p.y))); { vec2 a=p-vec2(180.,-1330.),b=vec2(-130.,480.); m*=mix(.08,1.,smoothstep(45.,110.,length(a-b*clamp(dot(a,b)/dot(b,b),0.,1.)))); } `;
  const run = (P, first) => { P.u.tPrev.value = first ? null : cur.texture; P.render(renderer, alt); [cur, alt] = [alt, cur]; };
  const low = new Pass(NOISE + SHAPE + `void main(){ gl_FragColor=vec4(lowF((vUv-.5)*${WORLD}.),0.,0.,1.); }`, U); low.render(renderer, cur);
  const pH = new Pass(H0 + 'gl_FragColor=vec4(h+hero(p),0.,0.,1.); }', Uz), pC = new Pass(H0 + 'gl_FragColor=vec4(h+m*cells(p,uL.x,uL.y,uSd,uL.z),0.,0.,1.); }', Uz);
  const pF = new Pass(H0 + 'h+=m*(fbm(p/62.,4,0)*2.6+fbm(p/11.,3,0)*.18); h+=m*smoothstep(.50,.80,ridged(p/210.+1.3,4))*3.4*smoothstep(-60.,-420.,p.y); gl_FragColor=vec4(h,0.,0.,1.); }', Uz), pP = new Pass(H0 + 'float k=smoothstep(86.,210.,length(p-vec2(0.,1130.))); k=k*k*(3.-2.*k); gl_FragColor=vec4(mix(uPad+.04*gn(p/23.,0),h,k),0.,0.,1.); }', Uz);
  run(pH); await step(.16, 'Excavating impact craters');
  for (const [i, c] of [[300, .45, .24], [130, .55, .26], [58, .6, .28], [27, .55, .21], [13, .42, .16]].entries()) { Uz.uL.value.set(c[0], c[1], c[2], 0); Uz.uSd.value = i + 1; run(pC); }
  run(pF); const pb = readR(renderer, cur, WORLD / 2, WORLD / 2 + 1130, 1, 1); const pad = pb[0] + 1.5; Uz.uPad.value = pad; run(pP); const height = cur; alt.dispose(); [low, pH, pC, pF, pP].forEach(q => q.mat.dispose());
  await step(.24, 'Sieving regolith');
  // Tiling map of decimetre relief: metre-scale craters, clods and ripples. x = height (m)
  const midFS = NOISE + `
  float bowl(float r,float dr,float rim){ float a=(r*r-1.)*dr+rim,b=rim*pow(max(r,.6),-3.2); float k=.12*dr; float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
  float layer(vec2 p,int n,float prob,int seed,float dm){ float cs=${MID}./float(n); vec2 q=p/cs; ivec2 b=ivec2(floor(q)); float h=0.;
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 c=b+ivec2(x,y); vec4 k=h42(wrapI(c,n)+seed*97); if(k.w>prob) continue; vec2 o=(vec2(c)+.2+.6*k.xy)*cs; float R=(.12+.26*k.z*k.z)*cs; float l=length(p-o); if(l>R*2.5) continue; float dr=mix(dm,.06,fract(k.w*77./prob)); h+=bowl(l/R,dr,dr*.2)*R*(1.-smoothstep(R*1.7,R*2.5,l)); }
    return h; }
  float H(vec2 p){ return layer(p,9,.55,1,.24)+layer(p,20,.55,2,.26)+layer(p,48,.5,3,.26)+layer(p,120,.45,4,.24)+fbm(p/${MID}.*16.,5,16)*.16+fbm(p/${MID}.*96.,3,96)*.022; }`;
  const mid = bake(renderer, midFS + `void main(){ gl_FragColor=vec4(H(vUv*${MID}.)*.62,0.,0.,1.); }`, {}, 1024, 1024, { type: F, format: R, min: T.NearestFilter, mag: T.NearestFilter, wrap: T.RepeatWrapping });
  const midN = bake(renderer, `uniform highp sampler2D tM; float h(ivec2 o){ return texelFetch(tM,(ivec2(gl_FragCoord.xy)+o)&1023,0).r; } void main(){ float e=${MID}./1024.; float l=h(ivec2(-1,0)),r=h(ivec2(1,0)),d=h(ivec2(0,-1)),u=h(ivec2(0,1)),c=h(ivec2(0)); gl_FragColor=vec4((r-l)/(2.*e),(u-d)/(2.*e),(l+r+d+u-4.*c)/e,c); }`, { tM: { value: mid.texture } }, 1024, 1024, { mips: true, wrap: T.RepeatWrapping, aniso: 8 });
  await step(.34, 'Measuring slopes');
  const hu = { tHeight: { value: height.texture }, tFar: { value: far.texture }, tMid: { value: mid.texture } };
  const grad = bake(renderer, HEIGHT + `void main(){ float e=.5/4096.; gl_FragColor=vec4(cub(tHeight,vUv+vec2(e,0.))-cub(tHeight,vUv-vec2(e,0.)),cub(tHeight,vUv+vec2(0.,e))-cub(tHeight,vUv-vec2(0.,e)),0.,1.); }`, hu, WORLD, WORLD, { format: T.RGFormat, mips: true, aniso: 8 });
  const gradF = bake(renderer, HEIGHT + `void main(){ float e=1./2048.; float m=${FAR}./1024.; gl_FragColor=vec4((cub(tFar,vUv+vec2(e,0.))-cub(tFar,vUv-vec2(e,0.)))/m,(cub(tFar,vUv+vec2(0.,e))-cub(tFar,vUv-vec2(0.,e)))/m,0.,1.); }`, hu, 2048, 2048, { format: T.RGFormat, mips: true, aniso: 8 });
  // x = ambient visibility, y = soil softness, z = albedo variation, w = exposed rock
  const soil = bake(renderer, NOISE + HEIGHT + `
  void main(){ vec2 p=(vUv-.5)*${WORLD}.; float h=cub(tHeight,vUv); float occ=0.; float rnd=h21(ivec2(gl_FragCoord.xy))*.4;
    for(int i=0;i<12;i++){ float a=(float(i)+rnd)*.5236; vec2 d=vec2(cos(a),sin(a)); float mx=0.; float s=3.; for(int k=0;k<11;k++){ float hh=texture2D(tHeight,vUv+d*s/${WORLD}.).r; mx=max(mx,(hh-h)/s); s*=1.55; } float an=atan(mx); occ+=sin(an)*sin(an); }
    float ao=1.-occ/12.; float e=1./4096.; vec2 g=vec2(texture2D(tHeight,vUv+vec2(e,0.)).r-texture2D(tHeight,vUv-vec2(e,0.)).r,texture2D(tHeight,vUv+vec2(0.,e)).r-texture2D(tHeight,vUv-vec2(0.,e)).r)*.5; float sl=length(g);
    float lap=0.; for(int i=0;i<6;i++){ float a=float(i)*1.0472; lap+=texture2D(tHeight,vUv+vec2(cos(a),sin(a))*22./${WORLD}.).r-h; } lap/=6.;
    float soft=clamp(.38+fbm(p/170.,4,0)*.9+lap*.10-sl*.45,0.,1.); float rock=smoothstep(.42,.72,sl+.22*fbm(p/19.,3,0));
    float alb=.5+.55*fbm(p/340.+4.,4,0)+.22*fbm(p/23.,3,0)+clamp(-lap*.05,-.12,.2)+rock*.1; gl_FragColor=vec4(ao,soft,clamp(alb,0.,1.),rock); }`, hu, 2048, 2048, { type: T.UnsignedByteType, mips: true, aniso: 8 });
  await step(.46, 'Reading heights back for the physics');
  const field = new Float32Array(WORLD * WORLD), rows = 256, buf = new Float32Array(WORLD * rows * 4);
  const gl = renderer.getContext();
  for (let y = 0; y < WORLD; y += rows) {
    readR(renderer, height, 0, y, WORLD, rows, buf);
    for (let i = 0, o = y * WORLD, n = WORLD * rows; i < n; i++) field[o + i] = buf[i * 4];
    if (y % 1024 === 0) await step(.46 + .2 * y / WORLD, 'Reading heights back for the physics');
  }
  if (gl.getError()) console.warn('height readback reported a GL error');
  const mb = readR(renderer, mid, 0, 0, 1024, 1024);
  const midF = new Float32Array(1024 * 1024); for (let i = 0; i < midF.length; i++) midF[i] = mb[i * 4];
  const sb = new Uint8Array(2048 * 2048 * 4); renderer.readRenderTargetPixels(soil, 0, 0, 2048, 2048, sb);
  return { far, height, mid, midN, grad, gradF, soil, field, midF, soilF: sb, pad };
}

// Single-channel float targets are read as RGBA, the one float format WebGL 2 guarantees. Stride is 4.
function readR(r, t, x, y, w, h, out = new Float32Array(w * h * 4)) { const gl = r.getContext(), old = r.getRenderTarget(); r.setRenderTarget(t); gl.readPixels(x, y, w, h, gl.RGBA, gl.FLOAT, out); r.setRenderTarget(old); return out; }

// CPU copy of the same surface the vertex shader draws.
export class Ground {
  constructor(g) { this.f = g.field; this.m = g.midF; this.s = g.soilF; this.pad = g.pad; }
  base(x, z) {
    const N = WORLD, u = Math.min(N - 3, Math.max(2, x + N / 2 - .5)), v = Math.min(N - 3, Math.max(2, z + N / 2 - .5));
    const i = u | 0, j = v | 0, a = u - i, b = v - j, f = this.f;
    const a2 = a * a, a3 = a2 * a, b2 = b * b, b3 = b2 * b, A = 1 - a, B = 1 - b;
    const x0 = A * A * A / 6, x1 = (3 * a3 - 6 * a2 + 4) / 6, x2 = (-3 * a3 + 3 * a2 + 3 * a + 1) / 6, x3 = a3 / 6;
    const y0 = B * B * B / 6, y1 = (3 * b3 - 6 * b2 + 4) / 6, y2 = (-3 * b3 + 3 * b2 + 3 * b + 1) / 6, y3 = b3 / 6;
    const k = (j - 1) * N + i - 1, r = o => f[o] * x0 + f[o + 1] * x1 + f[o + 2] * x2 + f[o + 3] * x3;
    return r(k) * y0 + r(k + N) * y1 + r(k + 2 * N) * y2 + r(k + 3 * N) * y3;
  }
  tile(x, z) {
    const u = (x / MID * 1024 - .5), v = (z / MID * 1024 - .5), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, m = this.m, M = 1023;
    const p = (j & M) * 1024, q = ((j + 1) & M) * 1024, i0 = i & M, i1 = (i + 1) & M;
    return (m[p + i0] * (1 - a) + m[p + i1] * a) * (1 - b) + (m[q + i0] * (1 - a) + m[q + i1] * a) * b;
  }
  mask(x, z) { const d = Math.hypot(x, z - 1130), t = Math.min(1, Math.max(0, (d - 70) / 80)); return t * t * (3 - 2 * t); }
  height(x, z) { const k = this.mask(x, z); return this.base(x, z) + (k > 0 ? k * (this.tile(x, z) + .7 * this.tile((.8 * x - .6 * z) * .37, (.6 * x + .8 * z) * .37)) : 0); }
  normal(x, z, e = .3, out = new T.Vector3()) { return out.set(this.height(x - e, z) - this.height(x + e, z), 2 * e, this.height(x, z - e) - this.height(x, z + e)).normalize(); }
  slope(x, z, e = 2) { const a = (this.base(x + e, z) - this.base(x - e, z)) / (2 * e), b = (this.base(x, z + e) - this.base(x, z - e)) / (2 * e); return Math.atan(Math.hypot(a, b)); }
  soil(x, z, c) { const i = Math.min(2047, Math.max(0, (x / WORLD + .5) * 2048 | 0)), j = Math.min(2047, Math.max(0, (z / WORLD + .5) * 2048 | 0)); return this.s[(j * 2048 + i) * 4 + c] / 255; }
}

// Height of the shadow boundary above every texel, plus distance to the occluder for the penumbra.
export function sunShadow(renderer, maps, dir, near, far) {
  const mk = (size, W) => new Pass(HEIGHT + `uniform vec3 uDir; float H(vec2 p){ vec2 a=abs(p); return max(a.x,a.y)<2040.&&${W < 9000 ? 'true' : 'false'}?texture2D(tHeight,p/4096.+.5).r:texture2D(tFar,p/32768.+.5).r; }
  void main(){ vec2 p=(vUv-.5)*${W}.; vec2 d=normalize(uDir.xz); float t=uDir.y/length(uDir.xz); float best=-1e4,bd=0.; float s=${(W / size * 1.2).toFixed(2)};
    for(int i=0;i<190;i++){ float v=H(p+d*s)-s*t; if(v>best){ best=v; bd=s; } s+=${(W / size * .55).toFixed(2)}+s*.022; if(s>15000.) break; } gl_FragColor=vec4(best,bd,0.,1.); }`,
    { tHeight: { value: maps.height.texture }, tFar: { value: maps.far.texture }, tMid: { value: null }, uDir: { value: dir } });
  const a = mk(2048, WORLD), b = mk(1024, FAR); a.render(renderer, near); b.render(renderer, far); a.mat.dispose(); b.mat.dispose();
}
export const shadowTargets = () => [target(2048, 2048, { type: T.FloatType, format: T.RGFormat }), target(1024, 1024, { type: T.FloatType, format: T.RGFormat })];
