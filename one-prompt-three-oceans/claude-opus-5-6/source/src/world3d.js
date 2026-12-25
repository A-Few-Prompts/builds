// Terrain, vegetation, buildings and the GLB models.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import glb from './assets.glb?url';
import { NOISE, OPTICS, MAP } from './glsl.js';
import { ISLAND, shoreDist, shoreGrad, relief, groundFrom, groundHeight, fbm, vnoise } from './terrain-shape.js';

/** Adds underwater light loss and caustics to a standard material. */
export function submerge(mat, U, extra) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uSun: U.uSun, uSunCol: U.uSunCol, uAbsorb: U.uAbsorb, uScatter: U.uScatter, uCaus: U.uCaus, uTime: U.uTime, uFlash: U.uFlash, uStorm: U.uStorm, uWet: U.uWet });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wpp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wpp=instanceMatrix*wpp;
      #endif
      vWP=(modelMatrix*wpp).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; uniform float uStorm,uWet;${NOISE}${OPTICS}`)
      .replace('#include <opaque_fragment>', `{ float dw=max(-vWP.y,0.); outgoingLight*=exp(-uAbsorb*dw*.75); if(dw>0.) outgoingLight*=mix(1.,caustic(vWP,0.),(1.-.85*uStorm)*.85); outgoingLight+=diffuseColor.rgb*uFlash*.35; }\n#include <opaque_fragment>`);
    extra?.(s);
  };
  mat.customProgramCacheKey = () => 'sub' + (extra ? extra.name : ''); return mat;
}

export function terrainMap() {
  const N = 512, a = new Float32Array(N * N * 4), g = [0, 0];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ISLAND.x + ((i + .5) / N - .5) * MAP, z = ISLAND.z + ((j + .5) / N - .5) * MAP, o = (j * N + i) * 4; shoreGrad(x, z, g); a[o] = shoreDist(x, z); a[o + 1] = 0; a[o + 2] = g[0]; a[o + 3] = g[1]; }
  const h = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) h[i] = THREE.DataUtils.toHalfFloat(a[i]);
  const t = new THREE.DataTexture(h, N, N, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export class Terrain {
  constructor(U) {
    const N = 320, P = (N + 1) ** 2, pos = new Float32Array(P * 3); this.s = new Float32Array(P); this.n = new Float32Array(P);
    const warp = q => { const a = Math.abs(q); return Math.sign(q) * (a * 170 + Math.max(0, a - .72) ** 3 * 160000); };
    for (let j = 0, k = 0; j <= N; j++) for (let i = 0; i <= N; i++, k++) { const x = ISLAND.x + warp(i / N * 2 - 1), z = ISLAND.z + warp(j / N * 2 - 1); pos[k * 3] = x; pos[k * 3 + 2] = z; this.s[k] = shoreDist(x, z); this.n[k] = relief(x, z); }
    const idx = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; idx.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = submerge(new THREE.MeshStandardMaterial({ roughness: .95 }), U, function terrain(s) {
      s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `{
        float h=vWP.y, sl=1.-normalize(vNormal2).y; vec2 p=vWP.xz; float n=fbm(p*.11,4),n2=fbm(p*1.7,4),gr=vn(p*31.);
        vec3 sand=mix(vec3(.70,.57,.39),vec3(.82,.71,.52),n2)*(.80+.34*gr)*(.92+.16*vn(p*9.)), grass=mix(vec3(.085,.15,.035),vec3(.24,.27,.075),n2*.8+n*.3)*(.75+.5*vn(p*6.)), rock=mix(vec3(.17,.15,.13),vec3(.36,.33,.28),fbm(p*.9+h,4));
        float g=smoothstep(1.5,3.1,h+(n-.5)*3.4+(n2-.5)*1.2), r=smoothstep(.16,.3,sl+(n2-.5)*.12)*smoothstep(1.2,3.,h);
        vec3 c=mix(mix(sand,grass,g),rock,r); float bed=smoothstep(-.4,-3.,h); float weed=smoothstep(.52,.66,fbm(p*.055+3.,4))*smoothstep(-2.2,-5.,h); c=mix(c,vec3(.60,.53,.38)*(.8+.4*n2),bed); c=mix(c,vec3(.06,.10,.05)*(.6+n2),weed*.85);
        float wet=1.-smoothstep(uWet*.55,uWet*1.15+.12,h+(n2-.5)*.12); c*=mix(1.,.52,wet*(1.-bed*.6)); c*=mix(1.,.72,uStorm*step(0.,h)); vWetK=wet*step(-.3,h); diffuseColor.rgb=c; }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.95,.32,max(vWetK,uStorm*.35));')
        .replace('#include <normal_fragment_maps>', `{ vec2 p=vWP.xz; float e=.05,am=smoothstep(.6,-.6,vWP.y)*.028; float k=(vWP.x*.6+vWP.z*.8)*5.2+fbm(p*.5,3)*9.; vec2 g2=vec2(.6,.8)*cos(k)*5.2*am+ (vec2(vn(p*3.+vec2(e,0)),vn(p*3.+vec2(0,e)))-vn(p*3.))*1.3+(vec2(vn(p*17.+vec2(.3,0)),vn(p*17.+vec2(0,.3)))-vn(p*17.))*.35; float fd=1./(1.+length(vViewPosition)*.05); normal=normalize(normal-(viewMatrix*vec4(g2.x,0.,g2.y,0.)).xyz*fd); }`)
        .replace('varying vec3 vWP;', 'varying vec3 vWP; varying vec3 vNormal2; float vWetK=0.;');
      s.vertexShader = s.vertexShader.replace('varying vec3 vWP;', 'varying vec3 vWP; varying vec3 vNormal2;').replace('vWP=(modelMatrix', 'vNormal2=normal; vWP=(modelMatrix');
    });
    this.mesh = new THREE.Mesh(g, m); this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.set(18);
  }
  set(depth) { if (this.depth === depth) return; this.depth = depth; const p = this.g.attributes.position; for (let k = 0; k < this.s.length; k++) p.array[k * 3 + 1] = groundFrom(this.s[k], this.n[k], depth); p.needsUpdate = true; this.g.computeVertexNormals(); }
}

export async function loadModels(U) {
  const loader = new GLTFLoader(); let g;
  if (glb.startsWith('data:')) { const b = atob(glb.slice(glb.indexOf(',') + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); g = await loader.parseAsync(a.buffer, ''); } else g = await loader.loadAsync(glb);
  const M = {}, seen = new Set();
  g.scene.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; const m = o.material; if (!seen.has(m)) { seen.add(m); if (/frond/.test(m.name)) { m.side = THREE.DoubleSide; } if (m.transparent) m.depthWrite = false; m.envMapIntensity = .9; submerge(m, U); } } });
  for (const c of [...g.scene.children]) { M[c.name] = c; c.removeFromParent(); c.position.set(0, 0, 0); } return M;
}
function scatter(node, mats, shadow = true) {
  const G = new THREE.Group(); node.updateMatrixWorld(true);
  node.traverse(o => { if (!o.isMesh) return; const im = new THREE.InstancedMesh(o.geometry, o.material, mats.length); mats.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; G.add(im); }); return G;
}
export function dress(scene, M, world, depthRef) {
  let sd = 5; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, X = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const mat = (x, y, z, s, ry, rx = 0, rz = 0, sy = s) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(s, sy, s)).clone();
  const gh = (x, z) => groundHeight(x, z, 18), palms = [[], []], bush = [], rocks = [[], [], []];
  const spots = []; for (let i = 0; i < 9000 && (palms[0].length + palms[1].length < 95 || bush.length < 230); i++) {
    const x = ISLAND.x + (R() - .5) * 230, z = ISLAND.z + (R() - .5) * 230, s = shoreDist(x, z), h = gh(x, z); if (s > -17) continue; if (Math.hypot(x - LH[0], z - LH[1]) < 9) continue; if (Math.abs(x - HUT[0]) < 6 && z - HUT[1] < 5 && z - HUT[1] > -30) continue;
    const dens = vnoise(x * .06 + 9, z * .06); if (s < -20 && dens > .42 && palms[0].length + palms[1].length < 95 && !spots.some(p => Math.hypot(p[0] - x, p[1] - z) < 3.4) && h < 12) { spots.push([x, z]); palms[R() > .5 ? 1 : 0].push(mat(x, h - .15, z, .8 + R() * .5, R() * 6.28)); }
    else if (dens > .3 && bush.length < 230) bush.push(mat(x, h - .05, z, .6 + R() * 1.1, R() * 6.28));
  }
  const rock = (x, z, s, sink = .35) => { const y = gh(x, z) - s * sink * .5; rocks[Math.floor(R() * 3)].push(mat(x, y, z, s, R() * 6.28, R() * .5, R() * .5, s * (.75 + R() * .4))); if (shoreDist(x, z) > -4 && s > .8) world.colliders.push({ x, y, z, r: s * .95 }); };
  for (let c = 0; c < 9; c++) { const a = [.35, .8, 2.6, 3.3, 3.9, 5.3, 5.75, 1.6, 2.1][c]; let r = 30; while (shoreDist(ISLAND.x + Math.cos(a) * r, ISLAND.z + Math.sin(a) * r) < (c % 3 ? 2 : 9)) r += 1; for (let k = 0; k < 9; k++) rock(ISLAND.x + Math.cos(a) * r + (R() - .5) * 15, ISLAND.z + Math.sin(a) * r + (R() - .5) * 15, .5 + R() ** 2 * 3.1); }
  for (let k = 0; k < 40; k++) { const a = R() * 6.28, r = 110 + R() * 90, x = ISLAND.x + Math.cos(a) * r, z = ISLAND.z + Math.sin(a) * r; rocks[k % 3].push(mat(x, gh(x, z) - .1, z, .3 + R() * 1.3, R() * 6)); }
  scene.add(scatter(M.Palm0, palms[0]), scatter(M.Palm1, palms[1]), scatter(M.Bush, bush), scatter(M.Rock0, rocks[0]), scatter(M.Rock1, rocks[1]), scatter(M.Rock2, rocks[2]));
  const lh = M.Lighthouse; lh.position.set(LH[0], gh(...LH) + .2, LH[1]); lh.rotation.y = Math.PI; scene.add(lh);
  const hut = M.Hut; hut.position.set(HUT[0], gh(...HUT) + .15, HUT[1]); hut.rotation.y = Math.PI + .3; scene.add(hut);
  let z = 178; while (shoreDist(JX, z) < -9) z -= .5; M.Jetty.position.set(JX, 1.75, z); M.Jetty.rotation.y = Math.PI; scene.add(M.Jetty); world.colliders.push({ x: JX, z, y: 0, x2: JX, z2: z - 26, r: 1.25 });
  return { lighthouse: lh, jetty: M.Jetty };
}
const LH = [58, 150], HUT = [-14, 122], JX = 22;
