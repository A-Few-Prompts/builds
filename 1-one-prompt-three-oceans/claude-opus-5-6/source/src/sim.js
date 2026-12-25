// GPU passes that turn the wave components into textures, plus the local wake/ripple grid.
import * as THREE from 'three';
import { CASCADES } from './wavefield.js';
const VS = `out vec2 vUv; in vec3 position; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
const HEAD = `precision highp float; precision highp int; precision highp sampler2D; in vec2 vUv;\n`;
const quadScene = new THREE.Scene(), cam = new THREE.Camera(), tri = new THREE.BufferGeometry();
tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const quad = new THREE.Mesh(tri); quad.frustumCulled = false; quadScene.add(quad);
export function pass(fs, uniforms, extra = {}) { return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: HEAD + fs, uniforms, depthTest: false, depthWrite: false, ...extra }); }
export function draw(r, m, target) { quad.material = m; r.setRenderTarget(target); r.render(quadScene, cam); }
export const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, ...o });

export class SeaGPU {
  constructor(r, sea, N = 256) {
    this.sea = sea; const wrap = { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: Math.min(8, r.capabilities.getMaxAnisotropy()) };
    this.casc = CASCADES.map((c, i) => ({
      t: [0, 1].map(() => rt(N, N, { count: 2, ...wrap })), i: 0,
      m: pass(`layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; uniform vec4 W[${c.n}]; uniform float L,lam,thr,dt,life; uniform sampler2D prev;
      void main(){ vec2 p=vUv*L; vec3 D=vec3(0); vec2 S=vec2(0); float xx=0.,zz=0.,xz=0.;
        for(int i=0;i<${c.n};i++){ vec4 w=W[i]; float k=length(w.xy),f=dot(w.xy,p)-w.w,s=sin(f),c=cos(f),A=w.z; vec2 u=w.xy/k; D+=vec3(-u.x*A*lam*s,A*c,-u.y*A*lam*s); S-=w.xy*A*s; float q=A*lam*c*k; xx-=q*u.x*u.x; zz-=q*u.y*u.y; xz-=q*u.x*u.y; }
        float J=(1.+xx)*(1.+zz)-xz*xz, nf=smoothstep(thr,thr+.13,1.-J), old=texture(prev,vUv).z*exp(-dt/life);
        o0=vec4(D,J); o1=vec4(S.x/max(.35,1.+xx),S.y/max(.35,1.+zz),max(old,nf),dot(S,S)); }`,
        { W: { value: sea.c[i].data }, L: { value: c.L }, lam: { value: 1 }, thr: { value: 1 }, dt: { value: 0 }, life: { value: [5.5, 2.6, 1][i] }, prev: { value: null } }),
    }));
    for (const c of this.casc) c.m.uniforms.W.value = [...Array(c.m.uniforms.W.value.length / 4)].map(() => new THREE.Vector4());
    this.caus = rt(256, 256, wrap);
    this.causM = pass(`out vec4 o; uniform sampler2D S; void main(){ float e=1./256.,m=11.3*2.*e; vec2 a=texture(S,vUv+vec2(e,0)).xy-texture(S,vUv-vec2(e,0)).xy,b=texture(S,vUv+vec2(0,e)).xy-texture(S,vUv-vec2(0,e)).xy;
      float xx=a.x/m,zz=b.y/m,xz=.5*(a.y+b.x)/m; vec3 h=vec3(.35,.9,2.2); vec3 d=(1.-h*xx)*(1.-h*zz)-h*h*xz*xz; o=vec4(min(1./(abs(d)+.16),5.)*.95,1.); }`, { S: { value: null } });
    // Wake grid: a damped wave equation that scrolls with the boat. x = height, y = previous height, z = foam.
    this.RN = 320; this.RS = 112; this.rip = [0, 1].map(() => rt(this.RN, this.RN)); this.ri = 0; this.rc = new THREE.Vector2(); this.dist = [...Array(40)].map(() => new THREE.Vector4()); this.distF = new Float32Array(40); this.dn = 0; this.racc = 0;
    this.ripM = pass(`out vec4 o; uniform sampler2D P; uniform vec2 shift,C; uniform vec4 D[40]; uniform float F[40]; uniform int n; uniform float dt,c2;
      void main(){ vec2 e=vec2(1./${this.RN}.,0.),u=vUv+shift; vec4 a=texture(P,u); float l=texture(P,u+e.xy).x,r=texture(P,u-e.xy).x,t=texture(P,u+e.yx).x,b=texture(P,u-e.yx).x;
        float fb=.25*(texture(P,u+e.xy).z+texture(P,u-e.xy).z+texture(P,u+e.yx).z+texture(P,u-e.yx).z);
        if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1)))){ o=vec4(0); return; }
        float h=a.x+(a.x-a.y)*.988+c2*(l+r+t+b-4.*a.x), f=mix(a.z,fb,.025)*exp(-dt/6.5); vec2 p=C+(vUv-.5)*${this.RS}.;
        for(int i=0;i<n;i++){ vec4 d=D[i]; vec2 q=p-d.xy; float g=exp(-dot(q,q)/(d.z*d.z)); h+=d.w*g*dt; f=max(f,F[i]*g*1.3); }
        vec2 k=smoothstep(vec2(0),vec2(.08),min(vUv,1.-vUv)); float z=k.x*k.y; o=vec4(clamp(h*.9985,-.45,.45)*mix(.96,1.,z),a.x*mix(.96,1.,z),min(f,1.)*mix(.9,1.,z),1.); }`,
      { P: { value: null }, shift: { value: new THREE.Vector2() }, C: { value: this.rc }, D: { value: this.dist }, F: { value: this.distF }, n: { value: 0 }, dt: { value: 1 / 60 }, c2: { value: (4.2 / 60 / (this.RS / this.RN)) ** 2 } });
    this.foam = rt(512, 512, { ...wrap, type: THREE.UnsignedByteType });
    draw(r, pass(`out vec4 o; vec2 h2(vec2 p,float n){ p=mod(p,n); p=fract(p*vec2(.1031,.1030)+n*.013); p+=dot(p,p.yx+33.33); return fract((p.xx+p.yx)*p.xy*17.3); }
      vec2 wor(vec2 p,float n){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){ vec2 g=vec2(x,y),q=g+h2(i+g,n)-f; float d=length(q); if(d<a){b=a;a=d;}else if(d<b)b=d; } return vec2(a,b); }
      float vn(vec2 p,float n){ vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q); return mix(mix(h2(i,n).x,h2(i+vec2(1,0),n).x,q.x),mix(h2(i+vec2(0,1),n).x,h2(i+vec2(1,1),n).x,q.x),q.y); }
      void main(){ vec2 u=vUv; float n=0.,a=.5; for(float s=4.;s<200.;s*=2.){ n+=a*vn(u*s,s); a*=.55; }
        vec2 q=u+.035*(vec2(vn(u*8.,8.),vn(u*8.+3.,8.))-.5)+.012*(vec2(vn(u*32.,32.),vn(u*32.+5.,32.))-.5);
        vec2 w1=wor(q*9.,9.),w2=wor(q*23.,23.),w3=wor(q*61.,61.); float lace=max(1.-smoothstep(0.,.24,w1.y-w1.x),max(.85*(1.-smoothstep(0.,.3,w2.y-w2.x)),.55*(1.-smoothstep(0.,.35,w3.y-w3.x))));
        o=vec4(clamp(.55*lace+.5*n,0.,1.),1.-smoothstep(.0,.5,w3.x),n,1.); }`, {}), this.foam);
    r.setRenderTarget(null);
  }
  disturb(x, z, r, push, foam) { if (this.dn < 40) { this.dist[this.dn].set(x, z, r, push); this.distF[this.dn++] = foam; } }
  update(r, dt, cx, cz) {
    this.casc.forEach((c, i) => {
      const s = this.sea.c[i], u = c.m.uniforms, d = s.data; for (let k = 0; k < s.n; k++) u.W.value[k].fromArray(d, k * 4);
      u.lam.value = s.lam; u.thr.value = Math.min(.9, s.jz * s.lam * s.rmsSlope * 1.02 + .02); u.dt.value = dt; u.prev.value = c.t[c.i].textures[1]; c.i ^= 1; draw(r, c.m, c.t[c.i]);
    });
    this.causM.uniforms.S.value = this.casc[2].t[this.casc[2].i].textures[1]; draw(r, this.causM, this.caus);
    this.racc = Math.min(this.racc + dt, 3 / 60); const tx = this.RS / this.RN; let any = false;
    while (this.racc >= 1 / 60 - 1e-6) {
      const nx = Math.round(cx / tx) * tx, nz = Math.round(cz / tx) * tx, u = this.ripM.uniforms; u.shift.value.set((nx - this.rc.x) / this.RS, (nz - this.rc.y) / this.RS); this.rc.set(nx, nz);
      u.n.value = this.dn; u.P.value = this.rip[this.ri].texture; this.ri ^= 1; draw(r, this.ripM, this.rip[this.ri]); this.racc -= 1 / 60; any = true;
    }
    if (any) this.dn = 0; r.setRenderTarget(null);
  }
  bind(u) { this.casc.forEach((c, i) => { u['uDisp' + i].value = c.t[c.i].textures[0]; u['uSlope' + i].value = c.t[c.i].textures[1]; }); u.uCaus.value = this.caus.texture; u.uFoam.value = this.foam.texture; u.uRip.value = this.rip[this.ri].texture; u.uRipC.value.copy(this.rc); }
}
