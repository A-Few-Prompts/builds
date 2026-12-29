import * as T from 'three';
import { NOISE, HEIGHT, LIGHT } from './glsl.js';

const VS = HEIGHT + /* glsl */`
uniform vec2 uCenter; uniform float uCell,uHalf; uniform vec3 uEye; varying vec3 vP; varying float vD;
float fullH(vec2 p){ float e=edgeMask(p); float h=e<.999?cub(tFar,p/FARW+.5):0.; if(e>.001){ h=mix(h,cub(tHeight,p/WORLD+.5),e);
  float k=padMask(p)*(1.-smoothstep(.45,1.9,uCell))*e; if(k>.001) h+=k*(textureLod(tMid,p/MIDW,0.).r*0.+cubT(p)); } return h; }
void main(){ vec2 g=position.xy; vec2 p=uCenter+g*uCell; float d=max(abs(p.x-uEye.x),abs(p.y-uEye.z))/(uCell*uHalf); float a=clamp((d-.7)/.22,0.,1.);
  p-=mod(g,2.)*uCell*a; float h=fullH(p); vP=vec3(p.x,h,p.y); vec4 v=viewMatrix*vec4(vP,1.); vD=-v.z; gl_Position=projectionMatrix*v; }`
  .replace('float fullH', `float bil(vec2 p){ vec2 q=p/MIDW*1024.-.5; vec2 f=fract(q); ivec2 i=ivec2(floor(q)); return mix(mix(texelFetch(tMid,i&1023,0).r,texelFetch(tMid,(i+ivec2(1,0))&1023,0).r,f.x),mix(texelFetch(tMid,(i+ivec2(0,1))&1023,0).r,texelFetch(tMid,(i+1)&1023,0).r,f.x),f.y); }
float cubT(vec2 p){ return bil(p)+.7*bil(rot2(p)*.37); }
float fullH`).replace('textureLod(tMid,p/MIDW,0.).r*0.+', '');

const FS = NOISE + LIGHT + /* glsl */`
varying vec3 vP; varying float vD; uniform vec3 uEye;
uniform sampler2D tGrad,tGradF,tMidN,tSoil,tReg,tRock,tTrack,tTrackF; uniform vec4 uTrk,uTrkF; uniform mat4 uRover; uniform vec4 uRoverOn; uniform vec4 uPool[6]; uniform vec3 uPoolC;
vec2 rot2(vec2 p){ return vec2(.8*p.x-.6*p.y,.6*p.x+.8*p.y); } vec2 rotT(vec2 g){ return vec2(.8*g.x+.6*g.y,-.6*g.x+.8*g.y); }
vec2 un(vec4 t){ vec3 n=t.xyz*2.-1.; return -n.xy/max(n.z,.2); }
void main(){
  vec2 p=vP.xz; vec3 Vv=uEye-vP; float dist=length(Vv); vec3 V=Vv/dist;
  vec2 a=abs(p); float e=1.-smoothstep(1900.,2030.,max(a.x,a.y));
  vec2 g=mix(texture2D(tGradF,p/32768.+.5).rg,texture2D(tGrad,p/4096.+.5).rg,e);
  vec4 soil=mix(vec4(1.,.4,.5,.25),texture2D(tSoil,p/4096.+.5),e); float pad=smoothstep(70.,150.,length(p-vec2(0.,1130.)));
  if(e<.99){ vec2 q=p/900.; float n0=gn(q*3.,0),n1=gn(q*11.,0); g+=(1.-e)*vec2(n0+.5*n1,gn(q*3.+9.,0)+.5*gn(q*11.+4.,0))*.35; }
  vec4 m1=texture2D(tMidN,p/64.); vec4 m2=texture2D(tMidN,rot2(p)*.37/64.);
  vec2 gm=(m1.xy+rotT(m2.xy)*.37*.7)*pad*e+m1.xy*(1.-pad)*.18; g+=gm; float slope=length(g);
  float rock=soil.w*smoothstep(.40,.75,slope)*e+(1.-e)*smoothstep(.55,.9,slope)*.7;
  // micro relief at three scales so the tiling never shows
  float n1=.5+.5*gn(p/7.3,0); vec4 r1=texture2D(tReg,p/1.7), r2=texture2D(tReg,rot2(p)/6.1), r3=texture2D(tReg,rot2(p.yx)/29.);
  float near=1.-smoothstep(25.,90.,dist);
  vec2 gd=(un(r1)*mix(.17,.10,n1)*near+un(r2)*.085+un(r3)*.07)*mix(.6,1.,soil.y);
  float cav=mix(.5,r1.a,near)*.4+r2.a*.35+r3.a*.25;
  if(rock>.01){ vec3 w=abs(normalize(vec3(-g.x,.8,-g.y))); vec4 k=texture2D(tRock,vP.zy/5.)*w.x+texture2D(tRock,vP.xy/5.)*w.z+texture2D(tRock,p/5.)*w.y; k/=w.x+w.y+w.z; vec4 kb=texture2D(tRock,p/31.); gd=mix(gd,un(k)*.55+un(kb)*.45,rock); cav=mix(cav,k.a*.6+kb.a*.4,rock); }
  // tyre tracks
  float dist_=0.,rut=0.; vec2 tq=(p-uTrk.xy)/uTrk.z; float wn=1.-smoothstep(.44,.495,max(abs(tq.x),abs(tq.y)));
  if(wn>0.){ vec2 uv=tq+.5; float ts=uTrk.w; vec4 c=texture2D(tTrack,uv);
    if(c.z>.002){ 
      #define TH(o) dot(texture2D(tTrack,uv+o),vec4(-.052,.026,0.,.019))
      vec2 tg=vec2(TH(vec2(ts,0.))-TH(vec2(-ts,0.)),TH(vec2(0.,ts))-TH(vec2(0.,-ts)))/(2.*ts*uTrk.z); gd=mix(gd,gd*.35+tg*1.15,c.z*wn); rut=c.x*wn; dist_=c.z*wn; cav=mix(cav,.36+c.w*.35,c.z*wn); } }
  vec2 tf=(p-uTrkF.xy)/uTrkF.z; if(wn<1.&&max(abs(tf.x),abs(tf.y))<.49) dist_=max(dist_,texture2D(tTrackF,tf+.5).z*(1.-wn));
  g+=gd; vec3 N=normalize(vec3(-g.x,1.,-g.y)); vec3 Ng=normalize(vec3(-(g-gd).x,1.,-(g-gd).y));
  // albedo: 8 to 16 percent, warmer in mature soil, brighter on fresh rock and ejecta
  float al=mix(.082,.165,soil.z)*(1.+.18*gn(p/3.1,0)*near)*mix(.80,1.16,cav); al=mix(al,.17*mix(.55,1.15,cav),rock); al*=1.-.27*dist_;
  vec3 alb=al*mix(vec3(1.05,1.0,.935),vec3(1.0,1.,.99),rock*.7+soil.z*.3);
  float rnd=ign(gl_FragCoord.xy); float vis=sunVis(vP,Ng,rnd);
  // Lommel-Seeliger with an opposition surge: the Moon does not shade like matte paint
  float m0=dot(N,uSunDir); float mu0=.5*(m0+sqrt(m0*m0+.0052)),mu=max(dot(N,V),.05); float cg=clamp(dot(uSunDir,V),-1.,1.); float ang=acos(cg);
  float B=1.+.85/(1.+tan(ang*.5)/.055); float ph=(.72+.28*cg*cg+.18*cg); float ls=2.*mu0/(mu0+mu); float gate=smoothstep(-.02,.10,dot(Ng,uSunDir));
  float refl=mix(mu0,ls*.62,.62)*B*ph*gate;
  vec3 col=alb*uSunCol*vis*refl;
  // shadow fill: sunlight bounced from nearby ground, then Earthlight
  float ao=soil.x*mix(1.,mix(.35,1.,smoothstep(.15,.6,cav)),.8); 
  if(uRoverOn.x>.5){ vec3 q=(uRover*vec4(vP,1.)).xyz; vec2 b=max(abs(q.xz)-vec2(.75,1.35),0.); float c=clamp(q.y+.75,0.,3.); ao*=1.-.72*exp(-dot(b,b)*2.6)*exp(-c*.6);
    for(int i=0;i<4;i++){ vec2 w=vec2(i%2==0?-.98:.98,i<2?-1.15:1.15); vec2 d=(q.xz-w)/vec2(.24,.40); ao*=1.-.6*exp(-dot(d,d)*1.4); } }
  col+=alb*(uBounce*(.55+.45*(1.-N.y)+.25)*ao+uEarthCol*max(dot(N,uEarthDir),0.)*ao);
  col+=alb*lamps(vP,N)*3.;
  for(int i=0;i<6;i++){ vec3 d=vec3(uPool[i].x,uPool[i].y-vP.y,uPool[i].z)-vec3(p.x,0.,p.y); float l2=dot(d,d); if(l2<900.) col+=alb*uPoolC*uPool[i].w*max(dot(N,d*inversesqrt(l2)),0.)/(1.+l2*.12); }
  gl_FragColor=vec4(min(col,vec3(40.)),1.); }`;

export class Terrain {
  constructor(shared, maps, tex, tracks, q) {
    const N = this.N = q.grid, pos = new Float32Array((N + 1) * (N + 1) * 3); let o = 0;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { pos[o++] = i - N / 2; pos[o++] = j - N / 2; pos[o++] = 0; }
    const attr = new T.BufferAttribute(pos, 3), id = (i, j) => j * (N + 1) + i;
    const ring = (ox, oz) => { const a = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (ox >= 0 && i >= N / 4 + ox && i < N * 3 / 4 + ox && j >= N / 4 + oz && j < N * 3 / 4 + oz) continue; const q0 = id(i, j), q1 = id(i + 1, j), q2 = id(i + 1, j + 1), q3 = id(i, j + 1); (i + j) & 1 ? a.push(q0, q3, q1, q1, q3, q2) : a.push(q0, q3, q2, q0, q2, q1); } const g = new T.BufferGeometry(); g.setAttribute('position', attr); g.setIndex(a); return g; };
    this.full = ring(-1, -1); this.rings = [ring(0, 0), ring(1, 0), ring(0, 1), ring(1, 1)];
    const U = { ...shared, ...tracks.uniforms(), tHeight: { value: maps.height.texture }, tFar: { value: maps.far.texture }, tMid: { value: maps.mid.texture }, tGrad: { value: maps.grad.texture }, tGradF: { value: maps.gradF.texture }, tMidN: { value: maps.midN.texture }, tSoil: { value: maps.soil.texture }, tReg: { value: tex.regolith }, tRock: { value: tex.rock } };
    this.group = new T.Group(); this.levels = []; let c = .125;
    for (let l = 0; c * N < 52000; l++, c *= 2) {
      const m = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { ...U, uCenter: { value: new T.Vector2() }, uCell: { value: c }, uHalf: { value: N / 2 } }, toneMapped: false });
      const k = new T.Mesh(l ? this.rings[0] : this.full, m); k.frustumCulled = false; k.renderOrder = l; this.group.add(k); this.levels.push({ k, c, u: m.uniforms });
    }
  }
  update(eye) {
    let ix = 0, iz = 0;
    this.levels.forEach((L, l) => {
      const s = L.c * 2, cx = Math.floor(eye.x / s) * s, cz = Math.floor(eye.z / s) * s; L.u.uCenter.value.set(cx, cz);
      if (l) L.k.geometry = this.rings[(ix - cx > L.c * .5 ? 1 : 0) + (iz - cz > L.c * .5 ? 2 : 0)]; ix = cx; iz = cz;
    });
  }
}
