import * as THREE from 'three';
export class Spray {
  constructor(U, n = 3000) {
    this.n = n; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.d = new Float32Array(n * 4); this.i = 0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('d', new THREE.BufferAttribute(this.d, 4)); this.g = g;
    this.pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: `attribute vec4 d; uniform vec2 uRes; varying float a,s; void main(){ a=d.x>0.?d.x/d.y:0.; s=d.w; vec4 p=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=min(d.z*(1.+(1.-a)*2.2)*projectionMatrix[1][1]*uRes.y*.5/max(-p.z,.3),220.); if(d.x<=0.) gl_Position=vec4(2,2,2,1); }`,
      fragmentShader: `uniform sampler2D uFoam; uniform vec3 uSunCol,uHorC; uniform float uStorm; varying float a,s; void main(){ vec2 c=gl_PointCoord-.5; float r=length(c)*2.; float n=texture2D(uFoam,gl_PointCoord*.33+s).r; float k=(1.-smoothstep(.25,1.,r))*smoothstep(.18,.62,n+.25*(1.-r)); gl_FragColor=vec4(uSunCol*(1.-.9*uStorm)*.24+uHorC*.62,k*smoothstep(0.,.35,a)*.45); }` })); this.pts.frustumCulled = false; this.pts.renderOrder = 5;
  }
  emit(x, y, z, vx, vy, vz, size, life) { const i = this.i = (this.i + 1) % this.n, j = i * 3, k = i * 4; this.p[j] = x; this.p[j + 1] = y; this.p[j + 2] = z; this.v[j] = vx; this.v[j + 1] = vy; this.v[j + 2] = vz; this.d[k] = this.d[k + 1] = life; this.d[k + 2] = size; this.d[k + 3] = Math.random(); }
  update(dt, wx, wz) { const D = Math.exp(-dt * 1.1); for (let i = 0; i < this.n; i++) { const k = i * 4, j = i * 3; if (this.d[k] <= 0) continue; this.d[k] -= dt; this.v[j] = wx + (this.v[j] - wx) * D; this.v[j + 2] = wz + (this.v[j + 2] - wz) * D; this.v[j + 1] = this.v[j + 1] * D - 8.2 * dt; for (let q = 0; q < 3; q++) this.p[j + q] += this.v[j + q] * dt; } this.g.attributes.position.needsUpdate = this.g.attributes.d.needsUpdate = true; }
}
export function makeRain(U, n = 7000) {
  const p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; p.set(a, i * 6); p.set(a, i * 6 + 3); e[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: `attribute float e; uniform float uTime,uRain,uWindS; uniform vec2 uWind; varying float a; void main(){ vec3 B=vec3(34.,20.,34.),v=vec3(uWind.x*uWindS*.55,-11.,uWind.y*uWindS*.55); vec3 p=position*B+v*uTime*(1.+.25*fract(position.x*37.)); p=mod(p-cameraPosition,B)-B*.5+cameraPosition; p-=v*e*.028; a=step(fract(position.z*91.),uRain)*(1.-e*.8)*.24; vec4 q=viewMatrix*vec4(p,1.); a*=smoothstep(.6,2.5,-q.z)*step(0.,p.y+1.); gl_Position=projectionMatrix*q; }`,
    fragmentShader: `uniform vec3 uHorC; varying float a; void main(){ gl_FragColor=vec4(uHorC*1.5+.05,a); }` })); m.frustumCulled = false; m.renderOrder = 6; return m;
}
