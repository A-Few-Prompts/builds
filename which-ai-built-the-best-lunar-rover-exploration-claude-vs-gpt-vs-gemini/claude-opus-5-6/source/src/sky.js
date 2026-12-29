import * as T from 'three';
import { bake } from './gpu.js';
import { NOISE } from './glsl.js';
import LAND from './land.json';

const SKY = NOISE + /* glsl */`
uniform vec3 uSunDir,uEarthDir; uniform sampler2D tEarth,tCloud; uniform float uER,uTime,uSunSize,uSkyGain;
vec3 earth(vec3 d,out float cover){ cover=0.; float c=dot(d,uEarthDir); if(c<cos(uER*1.25)) return vec3(0.);
  vec3 rt=normalize(cross(vec3(0.,1.,0.),uEarthDir)),up=cross(uEarthDir,rt); vec2 q=vec2(dot(d,rt),dot(d,up))/sin(uER); float r2=dot(q,q),r=sqrt(r2); float aa=max(fwidth(r),.002);
  vec3 n=normalize(q.x*rt+q.y*up-uEarthDir*sqrt(max(0.,1.-r2))); if(r>1.) n=normalize(q.x*rt+q.y*up);
  float mu0=dot(n,uSunDir); vec3 col=vec3(0.); float z=sqrt(max(0.,1.-r2));
  { float t=.41; vec3 e=vec3(dot(n,rt),dot(n,up),-dot(n,uEarthDir)); e.xy=mat2(cos(t),sin(t),-sin(t),cos(t))*e.xy; e.yz=mat2(cos(.22),-sin(.22),sin(.22),cos(.22))*e.yz; float lon=atan(e.x,e.z)+.55+uTime*.0012; float lat=asin(clamp(e.y,-1.,1.)); vec2 uv=vec2(fract(lon/6.2831853+.5),lat/3.1415926+.5);
    vec4 s=textureLod(tEarth,uv,0.); float cl=textureLod(tCloud,uv+vec2(uTime*.00004,0.),0.).r; float lit=smoothstep(-.06,.25,mu0)*max(mu0+.05,0.);
    vec3 surf=s.rgb*lit; vec3 h=normalize(uSunDir-uEarthDir); surf+=(1.-s.a)*pow(max(dot(n,h),0.),60.)*.9*vec3(1.,.93,.8);
    float sh=textureLod(tCloud,uv-vec2(.004,.002),0.).r; surf*=1.-.35*sh; vec3 clc=vec3(.80,.82,.85)*lit; col=mix(surf,clc,cl);
    vec3 scat=vec3(.18,.40,1.)*pow(1.-z,2.2)*.75+vec3(.05,.11,.26)*.55; col+=scat*smoothstep(-.18,.35,mu0)*max(mu0+.15,0.); col+=vec3(.9,.35,.12)*exp(-pow((mu0-.0)/.07,2.))*.05; }
  float disc=1.-smoothstep(1.-aa,1.+aa,r); float halo=exp(-max(r-1.,0.)*42.)*step(1.-aa,r)*smoothstep(-.25,.3,mu0); cover=disc; return col*disc*3.6+vec3(.16,.38,1.)*halo*(1.-disc)*1.5; }
vec3 sky(vec3 d,bool sunOn){ vec3 g=normalize(vec3(.35,.62,.70)); float b=dot(d,g); vec3 col=vec3(0.);
  float band=exp(-b*b*16.); float n=fbm3(d*5.+3.,5),n2=fbm3(d*13.+9.,4); float dust=smoothstep(.42,.70,fbm3(d*8.+21.,5)+.22*exp(-b*b*160.)); col+=(vec3(.018,.019,.026)*band*(.35+n*1.2)+vec3(.022,.017,.013)*exp(-b*b*60.)*n2)*(1.-.85*dust)*uSkyGain;
  float cv; vec3 e=earth(d,cv); col=mix(col,vec3(0.),cv)+e;
  if(sunOn){ float a=acos(clamp(dot(d,uSunDir),-1.,1.)); col+=vec3(1.,.96,.9)*(1.-smoothstep(uSunSize*.94,uSunSize*1.06,a))*900.; col+=vec3(1.,.93,.84)*(.9*exp(-a*46.)+.10*exp(-a*9.)); }
  return col; }`;

export class Sky {
  constructor(r, shared, count = 5200) {
    this.r = r; const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 1024); g.fillStyle = '#fff';
    for (const poly of LAND) { g.beginPath(); for (const ring of poly) { for (let i = 0; i < ring.length; i += 2) { const x = (ring[i] / 10 + 180) / 360 * 2048, y = (90 - ring[i + 1] / 10) / 180 * 1024; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); } g.fill('evenodd'); }
    const land = new T.CanvasTexture(c); land.colorSpace = T.NoColorSpace; const W = { mips: true, type: T.UnsignedByteType, wrap: T.RepeatWrapping, aniso: 8 };
    this.earthT = bake(r, NOISE + `uniform sampler2D tL; vec3 S(vec2 u){ float a=(u.x-.5)*6.2831853,b=(u.y-.5)*3.1415926; return vec3(cos(b)*sin(a),sin(b),cos(b)*cos(a)); }
      void main(){ vec3 s=S(vUv); vec2 j=vec2(fbm3(s*22.,3)-.45,fbm3(s*22.+7.,3)-.45)*.006; float l=smoothstep(.35,.65,texture2D(tL,vUv+j).r); float lat=(vUv.y-.5)*180.; float al=abs(lat); float n=fbm3(s*7.,5),m=fbm3(s*24.+4.,4);
        float dry=exp(-pow((al-23.)/11.,2.))*smoothstep(.30,.55,n+.12); float lon=(vUv.x-.5)*360.; if(lat>8.&&lat<36.&&lon>-18.&&lon<72.) dry=max(dry,smoothstep(8.,17.,lat)*.95); if(lat<-17.&&lat>-34.&&lon>114.&&lon<146.) dry=max(dry,.85);
        vec3 veg=mix(vec3(.035,.085,.025),vec3(.10,.12,.045),smoothstep(12.,50.,al)*.8+m*.3); vec3 col=mix(veg,vec3(.44,.31,.17)*(.8+.4*m),dry); col=mix(col,vec3(.22,.20,.16),smoothstep(50.,66.,al)*.7); float ice=smoothstep(66.,76.,al+8.*(n-.5)); if(lat>59.&&lon>-60.&&lon<-18.) ice=1.; col=mix(col,vec3(.80,.85,.90),ice);
        vec3 sea=mix(vec3(.006,.022,.065),vec3(.012,.055,.095),n*.8); sea=mix(sea,vec3(.75,.82,.88),smoothstep(73.,80.,al+9.*(m-.5))); gl_FragColor=vec4(mix(sea,col,l),l); }`, { tL: { value: land } }, 2048, 1024, W);
    this.cloudT = bake(r, NOISE + `vec3 S(vec2 u){ float a=(u.x-.5)*6.2831853,b=(u.y-.5)*3.1415926; return vec3(cos(b)*sin(a),sin(b),cos(b)*cos(a)); }
      void main(){ vec3 s=S(vUv); float lat=(vUv.y-.5)*3.1415926; vec3 q=s; for(int i=0;i<9;i++){ vec4 k=h42(ivec2(i*7+3,i*13+5)); float la=(i%2==0?1.:-1.)*(.65+.35*k.x),lo=k.y*6.283; vec3 c=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo)); float d=length(s-c); float w=exp(-d*d*28.)*(3.+2.*k.z)*(la>0.?1.:-1.); vec3 ax=c; float cs=cos(w),sn=sin(w); q=mix(q,q*cs+cross(ax,q)*sn+ax*dot(ax,q)*(1.-cs),step(d,.7)); }
        vec3 st=q*vec3(1.,2.1,1.); float w1=fbm3(st*4.+vec3(fbm3(st*3.,4)*2.5),6); float w2=fbm3(st*17.+5.,5); float b=.12*cos(lat*6.)+.10*smoothstep(.6,1.2,abs(lat))+.10*exp(-lat*lat*55.); float c=smoothstep(.46,.70,w1*.78+w2*.30+b*.9); gl_FragColor=vec4(c*(.65+.35*w2*1.6),0.,0.,1.); }`, {}, 2048, 1024, W);
    land.dispose();
    this.u = { uSunDir: shared.uSunDir, uEarthDir: shared.uEarthDir, uTime: shared.uTime, tEarth: { value: this.earthT.texture }, tCloud: { value: this.cloudT.texture }, uER: { value: 0 }, uSunSize: { value: .2666 * Math.PI / 180 }, uSkyGain: { value: 1 } };
    const box = new T.BoxGeometry(2, 2, 2), dv = 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.); gl_Position=p.xyww; }';
    this.group = new T.Group();
    this.dome = new T.Mesh(box, new T.ShaderMaterial({ side: T.DoubleSide, depthWrite: false, vertexShader: dv, uniforms: this.u, fragmentShader: SKY + 'varying vec3 vD; void main(){ gl_FragColor=vec4(sky(normalize(vD),true),1.); }', toneMapped: false })); this.dome.frustumCulled = false; this.dome.renderOrder = 900;
    // Star field: magnitudes follow a power law, colours follow a rough spectral-class mix
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 4); let s = 9; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const gal = new T.Vector3(.35, .62, .70).normalize(), v = new T.Vector3();
    const tint = [[.62, .74, 1], [.80, .88, 1], [1, 1, 1], [1, .94, .80], [1, .80, .58], [1, .66, .44]];
    for (let i = 0; i < count; i++) { do { v.set(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1); } while (v.lengthSq() > 1 || v.lengthSq() < .01); v.normalize(); if (R() < .45) v.addScaledVector(gal, -v.dot(gal) * (.7 + .3 * R())).normalize(); v.toArray(pos, i * 3); const m = Math.pow(R(), 7), t = tint[Math.min(5, R() * 6 | 0)]; col.set([t[0], t[1], t[2], .05 + m * 1.9], i * 4); }
    const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.BufferAttribute(pos, 3)); g2.setAttribute('aC', new T.BufferAttribute(col, 4));
    this.stars = new T.Points(g2, new T.ShaderMaterial({ depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { ...this.u, uPR: this.pr = { value: 1 } }, toneMapped: false,
      vertexShader: 'attribute vec4 aC; varying vec4 vC; uniform float uPR,uER; uniform vec3 uEarthDir; void main(){ vC=aC; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.); gl_Position=p.xyww; gl_PointSize=(1.5+min(aC.a,1.6)*1.5)*uPR; if(dot(position,uEarthDir)>cos(uER*1.02)) gl_Position=vec4(2.,2.,2.,1.); }',
      fragmentShader: 'varying vec4 vC; uniform float uSkyGain; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); gl_FragColor=vec4(vC.rgb*vC.a*exp(-d*3.2)*1.5*uSkyGain,1.); }' })); this.stars.frustumCulled = false; this.stars.renderOrder = 901;
    this.group.add(this.dome, this.stars);
    // Reflection environment: lit ground below, black sky, Earth and a softened sun above
    this.envScene = new T.Scene(); const em = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...this.u, uGround: { value: new T.Color() } }, vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', toneMapped: false,
      fragmentShader: SKY + 'varying vec3 vD; uniform vec3 uGround; void main(){ vec3 d=normalize(vD); vec3 c=sky(d,false); float a=acos(clamp(dot(d,uSunDir),-1.,1.)); c+=vec3(1.,.95,.88)*exp(-a*a*900.)*30.; float hz=.03+.05*fbm3(vec3(d.xz*4.,1.),3); vec3 gc=uGround*(.55+.75*max(0.,-dot(d,uSunDir))+.3*fbm3(d*9.,4)); c=mix(gc,c,smoothstep(hz-.012,hz+.012,d.y)); gl_FragColor=vec4(c,1.); }' });
    this.envM = em; this.envScene.add(new T.Mesh(new T.BoxGeometry(10, 10, 10), em)); this.pm = new T.PMREMGenerator(r);
  }
  environment() { this.env?.dispose(); this.envM.uniforms.uGround.value.setRGB(.62, .59, .54).multiplyScalar(Math.max(.12, Math.sin(Math.asin(this.u.uSunDir.value.y) * 1.6 + .12))); this.env = this.pm.fromScene(this.envScene, .02, .1, 100); return this.env.texture; }
  setEarth(mode) { this.u.uER.value = (mode === 'true' ? .95 : 4.6) * Math.PI / 180; }
}
