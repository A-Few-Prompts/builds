import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { pass, draw, rt } from './sim.js';
const FN = /* glsl */`${NOISE}
uniform vec3 uSun,uSunCol,uZen,uHor; uniform float uCover,uDark,uFlash; uniform vec2 uDrift;
float cloud(vec2 p,int o){ return smoothstep(1.-uCover,1.-uCover+.42,fbm(p,o)*1.18); }
vec3 sky(vec3 d,bool disc,int oct){
  float y=max(d.y,0.),mu=max(dot(d,uSun),0.); vec3 c=mix(uHor,uZen,1.-exp(-y*3.6));
  float haze=exp(-y*7.); c+=uSunCol*(.03*pow(mu,4.)+.02*haze*pow(mu,2.)+.05*pow(mu,40.)*(1.+2.*haze))*(1.-.93*uDark);
  float gate=0.;
  if(d.y>.004){
    vec2 p=d.xz/(d.y+.09)*.85+uDrift; float n=cloud(p,oct); vec2 L=uSun.xz/(uSun.y+.25)*.11;
    float t=cloud(p+L,3)*.6+cloud(p+L*2.4,2)*.4, lit=exp(-t*1.9), edge=exp(-n*2.2);
    vec3 amb=mix(uHor*1.02,uZen+uHor*.25,.45), cc=amb*mix(.92,.5,n*(.45+.55*uDark))+uSunCol*(.21*lit+.42*pow(mu,10.)*edge)*(1.-.95*uDark);
    cc*=mix(1.,.62+.5*fbm(p*1.7+4.,4),uDark); cc+=uFlash*vec3(.8,.9,1.2)*smoothstep(.2,.8,fbm(p*.8+uFlash*3.,3))*1.6;
    float hi=smoothstep(.45,.95,fbm(d.xz/(d.y+.25)*vec2(.9,2.6)+uDrift*.4+9.,4)*1.15)*.35*(1.-uDark); c=mix(c,amb+uSunCol*.17,hi*smoothstep(.03,.3,d.y));
    gate=n*smoothstep(.0,.13,d.y); c=mix(c,cc,gate*.96);
  }
  if(disc) c+=uSunCol*(60.*smoothstep(.99994,.99998,dot(d,uSun))+.8*pow(mu,900.))*(1.-gate)*(1.-uDark);
  if(d.y<0.) c=mix(c,uHor*vec3(.22,.3,.34),smoothstep(0.,-.12,d.y));
  return c; }`;
export class Sky {
  constructor(r, U) {
    this.U = U; this.u = { uSun: U.uSun, uSunCol: U.uSunCol, uFlash: U.uFlash, uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uCover: { value: .4 }, uDark: { value: 0 }, uDrift: { value: new THREE.Vector2() } };
    this.map = rt(1024, 512, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping }); this.map.texture.mapping = THREE.EquirectangularReflectionMapping;
    this.m = pass(`out vec4 o;${FN} void main(){ float a=(vUv.x-.5)*6.2831853,b=(vUv.y-.5)*3.14159265; o=vec4(sky(vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b)),false,5),1.); }`, this.u);
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: this.u, vertexShader: `varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.); gl_Position=p.xyww; }`, fragmentShader: `varying vec3 d;${FN} void main(){ gl_FragColor=vec4(sky(normalize(d),true,6),1.); }` }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -10; this.pm = new THREE.PMREMGenerator(r); this.n = 0; this.envT = -9; this.key = '';
  }
  update(r, scene, sea, elev, azim, storm, time, dt) {
    const e = Math.max(elev, 1.5) * Math.PI / 180, a = azim * Math.PI / 180, u = this.u; u.uSun.value.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    const s = Math.sin(e), warm = Math.exp(-s * 5.5), C = (r, g, b) => new THREE.Color(r, g, b), d = THREE.MathUtils.smoothstep(storm, .12, .95);
    u.uSunCol.value.setRGB(5.4 * (1 - .12 * warm), 5.0 * (1 - .5 * warm), 4.5 * (1 - .82 * warm)).multiplyScalar((.35 + .65 * Math.min(1, s * 3.2)) * (1 - .9 * d));
    const day = .35 + .65 * Math.min(1, s * 2.6);
    u.uZen.value.copy(C(.075, .2, .47)).multiplyScalar(day).lerp(C(.12, .17, .36), warm * .55).lerp(C(.085, .1, .115).multiplyScalar(.5 + .5 * day), d);
    u.uHor.value.copy(C(.5, .67, .82)).multiplyScalar(day).lerp(C(1.05, .47, .2), warm * .9).lerp(C(.24, .275, .29).multiplyScalar(.45 + .55 * day), d);
    u.uCover.value = .47 + .42 * d; u.uDark.value = d; u.uDrift.value.x -= sea.wx * dt * (.004 + sea.U * .0006); u.uDrift.value.y -= sea.wz * dt * (.004 + sea.U * .0006);
    if (this.n++ % 3 === 0 || u.uFlash.value > .02) { draw(r, this.m, this.map); r.setRenderTarget(null); }
    const key = [elev, azim, storm.toFixed(2)].join(); if (this.n === 1 || time - this.envT > 6 || (key !== this.key && time - this.envT > .35)) { this.envT = time; this.key = key; const old = this.env; this.env = this.pm.fromEquirectangular(this.map.texture, old); scene.environment = this.env.texture; r.setRenderTarget(null); }
  }
}
