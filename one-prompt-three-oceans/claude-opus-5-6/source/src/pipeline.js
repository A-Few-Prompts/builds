// Frame graph: reflection -> opaque + depth -> water and particles -> underwater, bloom, grade, FXAA.
import * as THREE from 'three';
import { NOISE, OPTICS } from './glsl.js';
import { pass, draw, rt } from './sim.js';
const depthTex = () => { const d = new THREE.DepthTexture(1, 1, THREE.FloatType); return d; };
export class Pipeline {
  constructor(r, U) {
    this.r = r; this.U = U; this.A = rt(1, 1, { depthBuffer: true, samples: 4, depthTexture: depthTex() }); this.B = rt(1, 1, { depthBuffer: true, depthTexture: depthTex() }); this.C = rt(1, 1); this.L = rt(1, 1, { type: THREE.UnsignedByteType });
    this.R = rt(1, 1, { depthBuffer: true, samples: 4 }); this.bl = [0, 1, 2, 3, 4].map(() => rt(1, 1)); this.vcam = new THREE.PerspectiveCamera(); this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.copy = pass(`out vec4 o; uniform sampler2D C,D; void main(){ o=texture(C,vUv); gl_FragDepth=texture(D,vUv).x; }`, { C: { value: this.A.texture }, D: { value: this.A.depthTexture } }, { depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth });
    this.under = pass(`out vec4 o; ${NOISE}${OPTICS} uniform sampler2D C,D; uniform mat4 uIVP; uniform vec3 cam; uniform vec4 uLvl; uniform float uStorm; uniform vec2 uRes;
      void main(){ vec4 q=uIVP*vec4(vUv*2.-1.,1.,1.); vec3 dir=normalize(q.xyz/q.w-cam); vec3 lp=cam+dir*.32; float wl=uLvl.x+dot(uLvl.yz,lp.xz-cam.xz)-lp.y;
        vec2 uv=vUv; float k=smoothstep(-.0015,.0015,wl); if(k>0.) uv+=k*.0022*vec2(sin(vUv.y*22.+uTime*1.7),cos(vUv.x*19.+uTime*1.3));
        vec3 c=texture(C,uv).rgb; if(k>0.){ float d=texture(D,uv).x; vec4 w=uIVP*vec4(uv*2.-1.,d*2.-1.,1.); float L=d>=1.?200.:length(w.xyz/w.w-cam);
          vec3 ab=uAbsorb*(.72+uStorm*1.6)+vec3(.006)+uStorm*vec3(.05,.06,.08); vec3 T=exp(-ab*L); float cd=max(uLvl.x-cam.y,0.); vec3 sc=uScatter*(1.75+1.5*max(dir.y,-.45)+.9*pow(max(dot(dir,sunRef()),0.),4.))*exp(-uAbsorb*cd*.22); vec3 u=c*T+sc*(1.-T);
          vec3 S=sunRef(); float g=0.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))+fract(uTime*7.13); j=fract(j); for(int i=0;i<22;i++){ float s=(float(i)+j)*.95; if(s>L) break; vec3 p=cam+dir*s; float dp=uLvl.x-p.y; if(dp<0.) break; float cc=caustic(vec3(p.x,-max(dp,2.5),p.z),0.); g+=max(cc-.75,0.)*exp(-s*.11-dp*.07); }
          u+=uSunCol*vec3(.35,.85,.8)*g*.0125*(1.-.95*uStorm)*(.45+1.6*pow(max(dot(dir,S),0.),3.));
          for(int m=0;m<2;m++){ float s=1.2+float(m)*1.8; vec3 p=cam+dir*s+vec3(uTime*.05,uTime*.03,0.); vec2 pq=vec2(atan(dir.x,dir.z)*s,p.y)*9.; vec2 f=fract(pq)-.5; float h=h21(floor(pq)+float(m)*7.); if(h>.9&&s<L) u+=uScatter*1.2*smoothstep(.06,.0,length(f-(h22(floor(pq))-.5)*.7)); }
          c=mix(c,u,k); }
        float men=exp(-pow(wl/.0045,2.)); c*=1.-.45*men; o=vec4(min(c,vec3(80.)),1.); }`, { C: { value: this.B.texture }, D: { value: this.B.depthTexture }, uIVP: U.uIVP, cam: { value: new THREE.Vector3() }, uLvl: { value: new THREE.Vector4(-99, 0, 0, 0) }, uStorm: U.uStorm, uRes: U.uRes, uSun: U.uSun, uSunCol: U.uSunCol, uAbsorb: U.uAbsorb, uScatter: U.uScatter, uCaus: U.uCaus, uTime: U.uTime, uFlash: U.uFlash });
    const BL = `vec3 s(vec2 u){return min(texture(T,u).rgb,vec3(12.));}`;
    this.down = pass(`out vec4 o; uniform sampler2D T; uniform vec2 e; uniform float th; ${BL} void main(){ vec3 c=.25*s(vUv)+.1875*(s(vUv+e)+s(vUv-e)+s(vUv+e*vec2(1,-1))+s(vUv+e*vec2(-1,1))); float l=max(c.r,max(c.g,c.b)); o=vec4(c*max(l-th,0.)/max(l,1e-3),1.); }`, { T: { value: null }, e: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.up = pass(`out vec4 o; uniform sampler2D T; uniform vec2 e; void main(){ vec3 c=vec3(0); for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++) c+=texture(T,vUv+e*vec2(x,y)).rgb*(x==0?2.:1.)*(y==0?2.:1.); o=vec4(c/16.*.85,1.); }`, { T: { value: null }, e: { value: new THREE.Vector2() } }, { blending: THREE.AdditiveBlending, transparent: true });
    this.grade = pass(`out vec4 o; uniform sampler2D C,G; uniform float ex; uniform vec2 px; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);} void main(){ vec3 c=texture(C,vUv).rgb+texture(G,vUv).rgb*.13; vec2 v=vUv-.5; c*=ex*(1.-dot(v,v)*.42);
      const mat3 m1=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),m2=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); vec3 a=m1*c; a=(a*(a+.0245786)-.000090537)/(a*(.983729*a+.432951)+.238081); c=clamp(m2*a,0.,1.); c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.09);
      c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); o=vec4(c+(h(gl_FragCoord.xy)-.5)/255.,dot(c,vec3(.299,.587,.114))); }`, { C: { value: this.C.texture }, G: { value: this.bl[0].texture }, ex: { value: 1 }, px: { value: new THREE.Vector2() } });
    this.fxaa = pass(`out vec4 o; uniform sampler2D T; uniform vec2 e; void main(){ vec4 m=texture(T,vUv); float a=texture(T,vUv+e*vec2(-1,-1)).a,b=texture(T,vUv+e*vec2(1,-1)).a,c=texture(T,vUv+e*vec2(-1,1)).a,d=texture(T,vUv+e).a; float lo=min(m.a,min(min(a,b),min(c,d))),hi=max(m.a,max(max(a,b),max(c,d)));
      if(hi-lo<max(.04,hi*.11)){ o=vec4(m.rgb,1.); return; } vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float r=max((a+b+c+d)*.03,.0078); g=clamp(g/(min(abs(g.x),abs(g.y))+r),-8.,8.)*e;
      vec3 A=.5*(texture(T,vUv+g*(1./3.-.5)).rgb+texture(T,vUv+g*(2./3.-.5)).rgb),B=A*.5+.25*(texture(T,vUv-g*.5).rgb+texture(T,vUv+g*.5).rgb); float l=dot(B,vec3(.299,.587,.114)); o=vec4(l<lo||l>hi?A:B,1.); }`, { T: { value: this.L.texture }, e: { value: new THREE.Vector2() } });
    U.uScene.value = this.A.texture; U.uSceneD.value = this.A.depthTexture; U.uRefl.value = this.R.texture;
  }
  size(w, h) { w |= 0; h |= 0; if (this.w === w && this.h === h) return; this.w = w; this.h = h; for (const t of [this.A, this.B, this.C, this.L]) t.setSize(w, h); this.R.setSize(w >> 1, h >> 1); this.bl.forEach((t, i) => t.setSize(Math.max(2, w >> i + 1), Math.max(2, h >> i + 1))); this.U.uRes.value.set(w, h); this.fxaa.uniforms.e.value.set(1 / w, 1 / h); }
  render(scene, fx, cam, level, planeY, hideInMirror, reflect = true) {
    const r = this.r, U = this.U; cam.updateMatrixWorld(); r.autoClear = false; r.setClearColor(0, 0);
    if (reflect) {
      const v = this.vcam, p = cam.position; v.copy(cam, false); v.position.set(p.x, 2 * planeY - p.y, p.z); const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), u = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion); f.y *= -1; u.y *= -1;
      v.up.copy(u); v.lookAt(f.add(v.position)); v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix); U.uReflM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
      this.plane.constant = -planeY + .12; r.clippingPlanes = [this.plane]; hideInMirror.forEach(o => o.visible = false); r.setRenderTarget(this.R); r.clear(); r.render(scene, v); hideInMirror.forEach(o => o.visible = true); r.clippingPlanes = [];
    } else { r.setRenderTarget(this.R); r.clear(); }
    r.shadowMap.autoUpdate = false; r.setRenderTarget(this.A); r.clear(); r.render(scene, cam); U.uIVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert();
    r.setRenderTarget(this.B); r.clear(); draw(r, this.copy, this.B); r.render(fx, cam);
    const u = this.under.uniforms; u.cam.value.copy(cam.position); u.uLvl.value.copy(level); draw(r, this.under, this.C);
    let src = this.C; const D = this.down.uniforms, P = this.up.uniforms; this.bl.forEach((t, i) => { D.T.value = src.texture; D.e.value.set(1 / src.width, 1 / src.height); D.th.value = i ? 0 : 1.5; draw(r, this.down, t); src = t; });
    for (let i = 4; i > 0; i--) { P.T.value = this.bl[i].texture; P.e.value.set(1 / this.bl[i].width, 1 / this.bl[i].height); draw(r, this.up, this.bl[i - 1]); }
    draw(r, this.grade, this.L); draw(r, this.fxaa, null);
  }
}
