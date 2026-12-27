import * as THREE from 'three';
import { buildSurfaces, artTexture } from './textures.js';
export const MAXCUT = 64, MAXGLOW = 128, LCOLS = 64;
/* Uniforms shared by every material in the scene */
const i3d = () => { const t = new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1); t.needsUpdate = true; return t; };
export const U = {
  uCut: { value: new Float32Array(MAXCUT).fill(999) },
  uGlow: { value: Array.from({ length: MAXGLOW }, () => new THREE.Vector3()) },
  uVP: { value: new THREE.Matrix4() }, uPoche: { value: new THREE.Color('#1d2524') },
  uRoomMap: { value: null }, uLight: { value: null },
  uVisA: { value: i3d() }, uVisB: { value: i3d() }, uIndA: { value: i3d() }, uIndB: { value: i3d() }, uSkyV: { value: i3d() },
  uVolMin: { value: new THREE.Vector3() }, uVolSize: { value: new THREE.Vector3(1, 1, 1) },
  uSkyAmb: { value: new THREE.Color(1, 1, 1) }, uInGain: { value: 1 }, uTime: { value: 0 }, uFocus: { value: 0 }, uNearFade: { value: 0 }, uPlan: { value: 0 }, uPlanCol: { value: new THREE.Color('#d7dcd7') },
};
const VPARS = `
attribute vec2 aIdx; uniform float uCut[${MAXCUT}]; uniform vec3 uGlow[${MAXGLOW}]; uniform float uTime;
varying vec3 vWP; varying vec3 vWN; varying float vCutY; varying vec3 vGlowC;`;
const VMAIN = `
vec4 hwp = vec4(transformed,1.0); vec3 hwn = objectNormal;
#ifdef USE_INSTANCING
 hwp = instanceMatrix*hwp; hwn = mat3(instanceMatrix)*hwn;
#endif
hwp = modelMatrix*hwp; vWP = hwp.xyz; vWN = normalize(mat3(modelMatrix)*hwn);
vCutY = uCut[int(aIdx.x+.5)]; vGlowC = uGlow[int(aIdx.y+.5)];
if(vCutY < -50.0) gl_Position = vec4(2.0,2.0,2.0,1.0);`;
const FPARS = `
varying vec3 vWP; varying vec3 vWN; varying float vCutY; varying vec3 vGlowC;
uniform highp sampler2D uRoomMap; uniform highp sampler2D uLight;
uniform highp sampler3D uVisA; uniform highp sampler3D uVisB; uniform highp sampler3D uIndA; uniform highp sampler3D uIndB; uniform highp sampler3D uSkyV;
uniform vec3 uVolMin; uniform vec3 uVolSize; uniform vec3 uSkyAmb; uniform float uInGain; uniform float uFocus; uniform float uNearFade; uniform float uPlan; uniform vec3 uPlanCol;
int hRoomAt(vec3 p){
  if(p.y<-.12||p.y>6.25) return 0;
  ivec2 c=ivec2(floor((p.x+10.0)*10.0),floor((p.z+6.0)*10.0));
  if(c.x<0||c.y<0||c.x>=220||c.y>=120) return 0; if(p.y>3.05) c.y+=120;
  return int(texelFetch(uRoomMap,c,0).r*255.0+.5);
}
int hRoom=0; vec3 hSpec=vec3(0.0);
vec3 houseLight(vec3 N, vec3 Vd, float rough, out vec3 spec, out float sky){
  vec3 p=vWP; vec3 uvw=(p+N*.13-uVolMin)/uVolSize; vec3 d=vec3(0.0); spec=vec3(0.0); sky=1.0;
  vec4 va=vec4(1.0),vb=vec4(1.0),ia=vec4(0.0),ib=vec4(0.0); int n=16;
  if(hRoom>0){ n=8; va=texture(uVisA,uvw); vb=texture(uVisB,uvw); ia=texture(uIndA,uvw); ib=texture(uIndB,uvw); ia*=ia; ib*=ib; sky=texture(uSkyV,uvw).r; sky*=sky; }
  float a=max(rough*rough,.03), a2=a*a;
  for(int i=0;i<16;i++){ if(i>=n) break;
    vec4 c=texelFetch(uLight,ivec2(i*3+2,hRoom),0); if(c.r+c.g+c.b<1e-4) continue;
    vec4 A=texelFetch(uLight,ivec2(i*3,hRoom),0), B=texelFetch(uLight,ivec2(i*3+1,hRoom),0);
    vec3 ab=B.xyz-A.xyz; float t=clamp(dot(p-A.xyz,ab)/max(dot(ab,ab),1e-4),0.0,1.0);
    vec3 L=A.xyz+ab*t-p; float d2=dot(L,L); if(hRoom==0 && d2>c.a*c.a) continue; L*=inversesqrt(max(d2,1e-5));
    float dw=1.0; if(A.w>.01) dw=mix(1.0,smoothstep(-.05,.85,L.y),A.w); else if(A.w<-.01) dw=mix(1.0,smoothstep(-.05,.85,-L.y),-A.w);
    float vis = hRoom>0 ? (i<4?va[i]:vb[i-4]) : 1.0; float ind = hRoom>0 ? (i<4?ia[i]:ib[i-4]) : 0.0;
    float win = hRoom>0 ? 1.0 : pow(clamp(1.0-d2/(c.a*c.a),0.0,1.0),2.0);
    float at=dw*vis*win/(d2+B.w); float nl=clamp((dot(N,L)+.12)/1.12,0.0,1.0);
    d+=c.rgb*(nl*at+ind);
    vec3 H=normalize(L+Vd); float nh=max(dot(N,H),0.0), k=nh*nh*(a2-1.0)+1.0; spec+=c.rgb*at*min(a2/(3.14159*k*k),24.0)*nl*.25;
  }
  return d;
}`;
const FCUT = 'if(vWP.y>vCutY) discard;';
const FFADE = `if(uNearFade>0.0){ float dd=distance(vWP,cameraPosition); float f=smoothstep(uNearFade-3.0,uNearFade+1.0,dd); float n=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); if(n>f) discard; }`;
const FLIGHT = `
#include <lights_fragment_maps>
{ vec3 gN=normalize(vWN)*(gl_FrontFacing?1.0:-1.0); hRoom=hRoomAt(vWP+gN*.1); vec3 wN=inverseTransformDirection(normal,viewMatrix); vec3 wV=normalize(cameraPosition-vWP);
  float hSky; vec3 hd=houseLight(wN,wV,material.roughness,hSpec,hSky);
  if(hRoom>0){ vec4 rm=texelFetch(uLight,ivec2(48,hRoom),0); vec3 sb=texelFetch(uLight,ivec2(49,hRoom),0).rgb; float s=hSky*rm.x*uInGain; iblIrradiance=uSkyAmb*s+sb*(.55+.45*hSky); radiance*=clamp(s*1.6,0.0,1.0); }
  irradiance+=hd*3.14159;
}`;
const FEND = `
#include <opaque_fragment>
{ vec4 ov=texelFetch(uLight,ivec2(50,hRoom),0); float dim=texelFetch(uLight,ivec2(48,hRoom),0).y; float lm=dot(gl_FragColor.rgb,vec3(.3,.6,.1));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,ov.rgb*(lm*.9+.12),ov.a); if(uFocus>0.0) gl_FragColor.rgb=mix(vec3(lm),gl_FragColor.rgb,mix(1.0,dim*.35+.65,uFocus))*mix(1.0,dim,uFocus); PLANFX }`;
const PLAN = `if(uPlan>0.0&&hRoom==0){ gl_FragColor.rgb=mix(gl_FragColor.rgb,uPlanCol*(.75+.5*lm),uPlan); }`;
export function wire(m, { cap = false, ext = false, glass = false, fade = false, wind = 0, vert = '', frag = '' } = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + VPARS)
      .replace('#include <project_vertex>', (wind ? `{ vec4 ip=vec4(0.0,0.0,0.0,1.0);
#ifdef USE_INSTANCING
 ip=instanceMatrix*ip;
#endif
 float ph=ip.x*.7+ip.z*.9; float w=${wind.toFixed(3)}*max(transformed.y,0.0); transformed.x+=w*(sin(uTime*1.1+ph+transformed.y*.5)+.5*sin(uTime*2.7+ph*2.0+transformed.x*2.0)); transformed.z+=w*.7*sin(uTime*1.4+ph*1.3+transformed.z); }` : '') + vert + '\n#include <project_vertex>' + VMAIN);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + FPARS)
      .replace('void main() {', 'void main() {' + FCUT + (fade ? FFADE : ''))
      .replace('#include <lights_fragment_maps>', FLIGHT)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular+=hSpec*material.specularColor;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vGlowC;' + frag)
      .replace('#include <opaque_fragment>', FEND.replace('PLANFX', PLAN + (glass ? 'gl_FragColor.a=.09+.85*pow(1.0-abs(dot(normal,normalize(vViewPosition))),4.0);' : '')));
  };
  m.customProgramCacheKey = () => ['h', ext, glass, fade, wind, vert.length, frag.length].join('|');
  return m;
}
/* name: [surface, metres per tile, roughness, metalness, normal scale, options] */
const DEF = {
  oakFloor: ['oakFloor', 2.0, .9, 0, .5, { world: 1 }], deck: ['deck', 1.1, 1, 0, .9, { world: 1 }], boards: ['boards', 1.9, 1, 0, 1, { cap: 1, world: 1 }],
  limewash: ['limewash', 2.6, 1, 0, .5, { cap: 1, world: 1 }], paint: ['paint', 1.2, 1, 0, .25, { cap: 1, world: 1 }], slabcore: ['paint', 1.2, 1, 0, .2, { cap: 1, world: 1 }],
  concrete: ['concrete', 2.4, 1, 0, .6, { world: 1 }], paving: ['slab', 1.6, 1.25, 0, .8, { world: 1 }], stone: ['slab', 2.4, .75, 0, .5, { world: 1 }], tile: ['tile', 1.0, 1, 0, .8, { world: 1 }],
  marble: ['marble', 1.8, 1, 0, 0, {}], wood: ['grain', .9, 1.05, 0, .35, { grain: 1 }], fabric: ['weave', .3, 1, 0, .7, {}], boucle: ['boucle', .8, 1, 0, 1, {}], rug: ['rug', 1.6, 1, 0, 1, {}],
  metal: ['metal', .5, 1, 1, .15, { grain: 1 }], gravel: ['gravel', 2.2, 1, 0, 1.2, { world: 1 }], grass: ['grass', 3.4, 1, 0, 1, { world: 1 }],
};
export async function makeMaterials(tick) {
  const M = {};
  const names = [...new Set(Object.values(DEF).map(d => d[0]))]; const surf = await buildSurfaces(names, tick);
  for (const [k, [s, size, ro, me, ns, o]] of Object.entries(DEF)) {
    const m = new THREE.MeshStandardMaterial({ ...surf[s], roughness: ro, metalness: me, vertexColors: true }); m.normalScale.set(ns, ns); if (!ns) m.normalMap = null;
    m.userData = { size, ...o }; m.name = k; M[k] = wire(m, { cap: !!o.cap });
  }
  const plain = (k, p, w = {}, ud = {}) => { const m = new (p.clearcoat ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ vertexColors: true, ...p }); m.name = k; m.userData = { size: 1, ...ud }; M[k] = wire(m, w); return m; };
  plain('matte', { roughness: .78 }); plain('satin', { roughness: .42 }); plain('gloss', { roughness: .13 }); plain('ceramic', { roughness: .09 }); plain('chrome', { roughness: .12, metalness: 1 });
  plain('frame', { roughness: .5, metalness: .35 }); plain('lacquer', { roughness: .22, metalness: .45, clearcoat: 1, clearcoatRoughness: .05 });
  plain('glass', { roughness: .03, metalness: 1, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide }, { glass: true }); plain('smoke', { roughness: .05, transparent: true, opacity: .55, depthWrite: false });
  plain('linen', { roughness: .95, transparent: false }, {}, {}); plain('leaf', { roughness: .62, side: THREE.DoubleSide }, { wind: .006 });
  for (let k = 0; k < 4; k++) { const m = new THREE.MeshStandardMaterial({ map: artTexture(k), roughness: .8, vertexColors: true }); m.userData = { keepUV: true, size: 1 }; m.name = 'art' + k; M['art' + k] = wire(m); }
  return M;
}
