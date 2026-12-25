// Procedural surfaces. Every texture is generated on the GPU at start-up; nothing is loaded.
import * as THREE from 'three';

const NOISE = /* glsl */`
float h1(vec2 p, float n){ p = mod(p, n); return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 h2(vec2 p, float n){ return vec2(h1(p, n), h1(p + 37.0, n + 0.0)); }
float vn(vec2 p, float n){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h1(i,n),h1(i+vec2(1,0),n),f.x),mix(h1(i+vec2(0,1),n),h1(i+vec2(1,1),n),f.x),f.y); }
float fbm(vec2 p, float n){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*vn(p,n); p*=2.; n*=2.; a*=.5; } return s; }
vec3 vor(vec2 p, float n){ vec2 i=floor(p), f=fract(p); float a=9., b=9., id=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), o=h2(i+g,n)*.85+.07; float d=length(g+o-f); if(d<a){ b=a; a=d; id=h1(i+g+11.,n);} else if(d<b) b=d; } return vec3(a,b,id); }`;
const HEIGHTS = {
  gravel: `float s=0.; vec3 a=vor(u*14.,14.), b=vor(u*34.+.3,34.), c=vor(u*80.,80.); float m=smoothstep(.46,.62,fbm(u*5.,5.)); 
    float A=(1.-smoothstep(.0,.42,a.x))*step(.62,a.z), B=(1.-smoothstep(0.,.45,b.x))*step(.45,b.z), C=1.-smoothstep(0.,.6,c.x);
    s=fbm(u*8.,8.)*.35+C*.12*m+max(A*.55*(.6+.4*a.z),B*.34*m)+vn(u*200.,200.)*.05; r=.92-.18*A; return s;`,
  rock: `vec2 q=u+(vec2(fbm(u*4.,4.),fbm(u*4.+9.,4.))-.5)*.3; float f=fbm(q*5.,5.), g=1.-abs(2.*fbm(q*6.+3.,6.)-1.), k=abs(fbm(q*3.+7.,3.)-.5), k2=abs(fbm(q*7.+1.,7.)-.47); float crack=smoothstep(0.,.012,k)*mix(.75,1.,smoothstep(0.,.012,k2));
    float ch=vor(q*18.,18.).z; float s=f*.72+pow(g,4.)*.22+ch*.05+vn(u*150.,150.)*.07; s*=mix(.72,1.,crack); r=.76+.2*f; return s;`,
  cliff: `vec2 w=vec2(fbm(u*3.,3.),fbm(u*3.+5.,3.))-.5; vec2 q=u+w*vec2(.12,.07); float beds=fbm(vec2(q.x*2.,q.y*18.),36.), v=abs(fbm(vec2(q.x*16.,q.y*3.)+3.,16.)-.5), f=fbm(q*9.,9.); float led=smoothstep(.42,.5,beds)*.5+smoothstep(.55,.6,beds)*.3;
    float s=.2+led*.45+f*.38+vn(u*130.,130.)*.05; s*=mix(.7,1.,smoothstep(0.,.03,v)); r=.8+.15*f; return s;`,
  concrete: `float f=fbm(u*6.,6.), n=vn(u*220.,220.), p=vor(u*30.,30.).x, pit=1.-smoothstep(.02,.13,p); float c=abs(fbm(u*3.+5.,3.)-.5); float hair=1.-smoothstep(0.,.006,c); r=.82+.12*f-.1*n; return .6+f*.14+n*.05-pit*.26*step(.72,vn(u*30.+4.,30.))-hair*.16;`,
  timber: `vec2 q=vec2(u.x*22.,u.y*2.)+vec2(fbm(u*vec2(3.,2.),6.)*2.4,0.); float g=vn(vec2(q.x,q.y),22.), f=vn(vec2(u.x*150.,u.y*5.),150.), k=vn(vec2(u.x*46.,u.y*3.),46.); float cr=smoothstep(.76,.9,k); r=.8+.12*f; return .55+g*.22+f*.16-cr*.45;`,
  metal: `float s=0.; s=fbm(u*9.,9.)*.35; float a=vn(vec2(u.x*6.+u.y*3.,u.y*240.),240.), b=vn(vec2(u.x*260.,u.y*8.+u.x*4.),260.); s+=.25*smoothstep(.82,1.,a)+.25*smoothstep(.85,1.,b)+vn(u*160.,160.)*.12; r=.45+fbm(u*7.+3.,7.)*.6; return s;`,
};
export function bakeTextures(renderer) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), out = {}, vs = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const strength = { gravel: 6, rock: 7, cliff: 9, concrete: 2.2, timber: 3, metal: 0.9 };
  for (const k in HEIGHTS) {
    const S = k === 'gravel' || k === 'rock' || k === 'cliff' ? 1024 : 512, a = new THREE.WebGLRenderTarget(S, S, { type: THREE.FloatType, format: THREE.RGBAFormat, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    const b = new THREE.WebGLRenderTarget(S, S, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 8, depthBuffer: false });
    quad.material = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: `precision highp float; varying vec2 vU; ${NOISE} float H(vec2 u, out float r){ ${HEIGHTS[k]} } void main(){ float r; float h=H(vU,r); gl_FragColor=vec4(h,r,0.,1.); }` });
    renderer.setRenderTarget(a); renderer.render(quad, cam); quad.material.dispose();
    quad.material = new THREE.ShaderMaterial({ uniforms: { t: { value: a.texture }, e: { value: 1 / S } }, vertexShader: vs, fragmentShader: `varying vec2 vU; uniform sampler2D t; uniform float e; void main(){ vec4 c=texture2D(t,vU); float x=texture2D(t,vU-vec2(e,0.)).r-texture2D(t,vU+vec2(e,0.)).r, y=texture2D(t,vU-vec2(0.,e)).r-texture2D(t,vU+vec2(0.,e)).r; vec2 n=clamp(vec2(x,y)*${strength[k].toFixed(1)},-1.,1.); gl_FragColor=vec4(n*.5+.5,clamp(c.r,0.,1.),clamp(c.g,0.,1.)); }` });
    renderer.setRenderTarget(b); renderer.render(quad, cam); quad.material.dispose(); a.dispose(); out[k] = b.texture;
  }
  renderer.setRenderTarget(null); return out;
}

export const SUN = new THREE.Vector3(-0.62, 0.43, 0.52).normalize();
const SKY_GLSL = /* glsl */`
vec3 hazeColor(vec3 d){ float s = max(dot(normalize(vec3(d.x, 0.06, d.z)), normalize(vec3(${SUN.x.toFixed(3)}, 0.1, ${SUN.z.toFixed(3)}))), 0.); return mix(vec3(.36,.46,.55), vec3(1.10,.83,.57), pow(s, 2.6) * .85 + .1 * s); }`;
// Aerial perspective: haze takes its colour from the sky behind it and thins with height.
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vFogW;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n vFogW = transpose(mat3(viewMatrix)) * mvPosition.xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG\n uniform vec3 fogColor; varying vec3 vFogW; uniform float fogDensity;\n ${SKY_GLSL}\n#endif`;
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG\n { float D = length(vFogW); vec3 dir = vFogW / max(D, 1e-3); float hh = max(cameraPosition.y + vFogW.y * .6, 0.); float f = 1. - exp(-D * fogDensity * exp(-hh * .028) - D * D * fogDensity * fogDensity * .5); gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeColor(dir), f); }\n#endif`;

export function skyMaterial() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { env: { value: 0 } }, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float env; ${NOISE} ${SKY_GLSL}
    void main(){ vec3 d = normalize(vD); vec3 S = vec3(${SUN.x},${SUN.y},${SUN.z}); float h = max(d.y, 0.), s = max(dot(d, S), 0.);
      vec3 zen = vec3(.075,.18,.34), mid = vec3(.26,.43,.60); vec3 c = mix(hazeColor(d), mix(mid, zen, smoothstep(.12,.75,h)), 1. - exp(-h * 5.2));
      vec2 q = d.xz / (h + .16); float w = fbm(q * 1.15 + vec2(fbm(q * .7 + 3., 512.) * 1.6, 0.), 512.), wisps = smoothstep(.47,.80,w) * smoothstep(.03,.22,h);
      float k = fbm(q * vec2(3.2,1.1) + 9., 512.); vec3 cloud = mix(vec3(.62,.66,.70), vec3(1.55,1.28,1.0), .35 + .65 * pow(s, 1.5)); c = mix(c, cloud, wisps * (.35 + .5 * k));
      c += vec3(1.,.72,.42) * (pow(s, 7.) * .16 + pow(s, 90.) * .7); c += vec3(1.,.82,.6) * smoothstep(.99955,.9998,s) * 60. * (1. - env);
      if (d.y < 0.) c = mix(c, vec3(.17,.155,.135) * (1. + .6 * hazeColor(d)), env * smoothstep(0., -.06, d.y)); gl_FragColor = vec4(c, 1.); }` });
}

const TRI = /* glsl */`
void triS(sampler2D t, vec3 p, vec3 n, out vec3 o, out vec2 hr){ vec3 w = pow(abs(n), vec3(5.)); w /= w.x + w.y + w.z + 1e-5; vec4 a = texture2D(t, p.zy), b = texture2D(t, p.xz), c = texture2D(t, p.xy);
  o = vec3(0., a.y*2.-1., a.x*2.-1.) * w.x + vec3(b.x*2.-1., 0., b.y*2.-1.) * w.y + vec3(c.x*2.-1., c.y*2.-1., 0.) * w.z; hr = a.zw * w.x + b.zw * w.y + c.zw * w.z; }`;
let csm = null; export const setCSM = c => { csm = c; };
export const clock = { value: 0 };
function patch(mat, key, fn) {
  if (csm) csm.setupMaterial(mat); const f = mat.onBeforeCompile;
  mat.onBeforeCompile = (s, r) => { f.call(mat, s, r); s.uniforms.uTime = clock; fn(s); }; mat.customProgramCacheKey = () => key; return mat;
}
const vWorld = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying vec3 vSeed;').replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 q = vec4(transformed, 1.); vec3 n = objectNormal; vSeed = vec3(0.);
  #ifdef USE_INSTANCING
    q = instanceMatrix * q; mat3 im = mat3(instanceMatrix); n = im * (n / vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]))); vSeed = instanceMatrix[3].xyz;
  #endif
  vWP = (modelMatrix * q).xyz; vWN = normalize(mat3(modelMatrix) * n); }`); };

/** Obstacles and rock: world-space triplanar detail on a standard material. */
export function solidMaterial(T, kind) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: kind === 'steel' ? 0.85 : 0, envMapIntensity: 1 });
  const cfg = { concrete: ['concrete', 'vec3(.42)', 'mix(vec3(.150,.156,.162), vec3(.395,.392,.380), hr.x)', 0.7], rock: ['rock', 'vec3(.55)', 'mix(vec3(.060,.067,.075), vec3(.37,.375,.375), pow(hr.x, 1.3)*1.25)', 1.1], stone: ['rock', 'vec3(.8)', 'mix(vec3(.075,.085,.092), vec3(.35,.36,.355), pow(hr.x,1.2)*1.1)', 0.9],
    timberY: ['timber', 'vec3(1.1,.55,1.1)', 'mix(vec3(.085,.062,.045), vec3(.36,.29,.215), hr.x)', 0.9], timberX: ['timber', 'vec3(.55,1.1,1.1)', 'mix(vec3(.085,.06,.04), vec3(.42,.315,.215), hr.x)', 0.9], steel: ['metal', 'vec3(1.4)', 'mix(vec3(.20,.17,.14), vec3(.42,.39,.35), hr.x)', 0.5] }[kind];
  return patch(m, 'solid-' + kind, s => {
    s.uniforms.tT = { value: T[cfg[0]] }; s.uniforms.tN = { value: T.cliff }; vWorld(s);
    const tx = kind === 'timberX', ty = kind === 'timberY';
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying vec3 vSeed; uniform sampler2D tT, tN; vec3 gO; vec2 gH; ${TRI}
      float hsh(vec3 p){ return fract(sin(dot(floor(p*7.),vec3(12.9,78.2,37.7)))*43758.5); }`)
      .replace('#include <map_fragment>', `vec3 wn = normalize(vWN); vec3 sd = vec3(hsh(vSeed), hsh(vSeed.zxy + 3.), hsh(vSeed.yzx + 5.)) * ${kind === 'concrete' || kind === 'steel' ? '0.' : '7.'}; vec3 P = vWP * ${cfg[1]} + sd; vec2 hr;
      ${tx ? 'P = P.yxz; vec3 tn = wn.yxz;' : 'vec3 tn = wn;'} triS(tT, P, tn, gO, hr); ${tx ? 'gO = gO.yxz;' : ''} 
      ${kind === 'rock' ? 'vec3 o2; vec2 h2r; triS(tT, vWP * .17 + sd, wn, o2, h2r); gO = gO * .75 + o2 * .7; hr.x = hr.x * .6 + h2r.x * .45;' : ''}
      gH = hr; vec3 base = ${cfg[2]};
      ${kind === 'concrete' ? 'vec3 o2; vec2 h2r; triS(tN, vWP.xzy * .06 + 3., wn.xzy, o2, h2r); base *= .70 + .75 * smoothstep(.2,.75,h2r.x); float side = 1. - abs(wn.y); base = mix(base, base * vec3(.62,.60,.56), side * smoothstep(.5,.75,texture2D(tT, vec2(vWP.x + vWP.z, vWP.y * .06) * .35).z)); base = mix(base, vec3(.215,.19,.155), .5 * side * smoothstep(.45, .0, vWP.y));' : ''}
      ${kind === 'rock' ? 'float moss = smoothstep(.35,.9,wn.y) * smoothstep(.42,.62,h2r.x) ; base = mix(base, vec3(.27,.235,.13) * (.6 + hr.x), moss * .45); base = mix(base, base * vec3(1.28,1.05,.82), hsh(vSeed.zyx) * .8);' : ''}
      ${kind === 'stone' ? 'float wet = smoothstep(.06, -.12, vWP.y); base *= mix(1., .42, wet); gH.y = mix(gH.y, .28, wet);' : ''}
      ${ty ? 'if (wn.y > .7) { vec2 e = vWP.xz - vSeed.xz + (sd.xz - 3.5) * .09; float rr = length(e) + .02 * hr.x; float ring = .5 + .5 * sin(rr * 150. + sd.x * 9.); base = mix(vec3(.15,.115,.082), vec3(.42,.345,.255), .3 + .16 * ring + hr.x * .4); base *= .82 + .18 * smoothstep(.29,.25, max(abs(vWP.x - vSeed.x), abs(vWP.z - vSeed.z))); gO *= .35; }' : ''}
      diffuseColor.rgb *= base;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = clamp(gH.y ${kind === 'steel' ? '* .75 + .1' : ''}, .05, 1.);`)
      .replace('#include <normal_fragment_maps>', `normal = normalize(mat3(viewMatrix) * normalize(wn + gO * ${cfg[3].toFixed(2)}));`);
  });
}

export function groundMaterial(T) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1 });
  return patch(m, 'ground', s => {
    s.uniforms.tG = { value: T.gravel }; s.uniforms.tR = { value: T.rock }; s.uniforms.tK = { value: T.cliff }; vWorld(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPath; varying float vPath;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPath = aPath;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying vec3 vSeed; varying float vPath; uniform sampler2D tG, tR, tK; vec3 gO; float gR; ${TRI}`)
      .replace('#include <map_fragment>', `vec3 wn = normalize(vWN); vec2 p = vWP.xz; float dist = length(vWP - cameraPosition);
      vec4 a = texture2D(tG, p * .42), b = texture2D(tR, mat2(.8,.6,-.6,.8) * p * .19 + .37), mac = texture2D(tR, p * .021), mac2 = texture2D(tG, p * .05 + .2); float bl = smoothstep(.35,.65,mac.z);
      vec4 fn = texture2D(tG, mat2(.6,.8,-.8,.6) * p * 1.35); float near = 1. - smoothstep(5., 17., dist); vec3 rO; vec2 rH; triS(tR, vWP * .24, wn, rO, rH); vec3 rO2; vec2 rH2; triS(tK, vWP * vec3(.05,.075,.05) + 2., wn, rO2, rH2);
      float h = mix(a.z, b.z, .3 + .25 * bl); h = mix(h, h * .45 + fn.z * .8, near); vec3 soil = mix(vec3(.062,.056,.051), vec3(.315,.285,.250), smoothstep(.12,.95,h)); soil = mix(soil, soil * vec3(.80,.86,.92), smoothstep(.35,.7,mac.z)); soil *= .72 + .6 * mac2.z;
      vec3 track = mix(vec3(.17,.148,.122), vec3(.375,.33,.275), b.z * .5 + .3 * a.z + .5 * fn.z * near - .08 * near); float tr = vPath * smoothstep(.1,.6, vPath + .5 * h - .15); soil = mix(soil, track, tr * .8);
      vec3 rock = mix(vec3(.060,.068,.078), vec3(.375,.375,.37), pow(rH.x * .4 + rH2.x * .75, 1.35)); rock = mix(rock, rock * vec3(1.25,1.02,.8), smoothstep(.35,.75,mac.z) * .7);
      float sl = smoothstep(.10,.30, 1. - wn.y + (h - .5) * .10); float mossy = smoothstep(.48,.66, mac2.z * .5 + mac.z * .55) * (1. - sl) * (1. - tr); soil = mix(soil, vec3(.165,.165,.085) * (.6 + h), mossy * .55);
      float e = length((p - vec2(-14.,22.)) / vec2(5.4,3.6)); float wet = (1. - smoothstep(.9, 1.28, e + .12 * h)); vec3 c = mix(soil, rock, sl); c *= mix(1., .42, wet);
      gO = mix(vec3(a.x*2.-1.,0.,a.y*2.-1.) * (1. - .55 * tr) + .55 * vec3(b.x*2.-1.,0.,b.y*2.-1.) + 1.5 * near * vec3(fn.x*2.-1.,0.,fn.y*2.-1.), rO + rO2 * 1.3, sl) * mix(1.05, .45, wet); gO *= 1. - .5 * smoothstep(25., 90., dist); gR = mix(mix(.95, .82, sl), .34, wet * .85); diffuseColor.rgb *= c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gR;').replace('#include <normal_fragment_maps>', 'normal = normalize(mat3(viewMatrix) * normalize(wn + gO));');
  });
}

/** One material for the whole creature. Vertex attributes carry paint, metalness, roughness, coat, glow and dirt. */
export function creatureMaterial(T, muscle = false) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.3 });
  return patch(m, 'creature' + muscle, s => {
    s.uniforms.tM = { value: T.metal }; s.uniforms.tC = { value: T.concrete };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aPBR; attribute float aDirt; varying vec4 vPBR; varying float vDirt; varying vec3 vOP; varying vec3 vON; varying mat3 vOM; varying float vWy;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      vPBR = aPBR; vDirt = aDirt; vOP = position; vON = objectNormal; mat3 om = mat3(modelViewMatrix); vWy = 0.;
      #ifdef USE_INSTANCING
        om = om * mat3(instanceMatrix); vOP += vec3(0., 0., fract(instanceMatrix[3].w * 1.7)); 
      #endif
      vOM = om;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vPBR; varying float vDirt; varying vec3 vOP; varying vec3 vON; varying mat3 vOM; varying float vWy; uniform sampler2D tM, tC; uniform float uTime; vec3 gO; vec2 gH; float gD; ${TRI}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 on = normalize(vON); triS(tM, vOP * 2.3, on, gO, gH); vec3 o2; vec2 h2; triS(tC, vOP * 1.15 + .31, on, o2, h2); float paint = (1. - vPBR.x) * step(vPBR.w, .01);
      ${muscle ? `float an = atan(vOP.x, vOP.y), z = vOP.z * 90.; float A = sin(an * 7. + z), B = sin(an * 7. - z); float br = max(A, B); diffuseColor.rgb *= .45 + .75 * smoothstep(-.1, 1., br); gO = on * 0. + vec3(cos(an), -sin(an), 0.) * (A > B ? cos(an * 7. + z) : cos(an * 7. - z)) * .5; gD = 0.;` : `
      float chip = smoothstep(.715, .75, h2.x + gH.x * .03) * paint; float grime = clamp(vDirt * (.55 + 1.1 * (1. - h2.x)) + .25 * smoothstep(.1, -.9, on.y) * paint, 0., 1.);
      diffuseColor.rgb *= .92 + .14 * gH.x; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30,.255,.20), chip * .35); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.255,.215,.165), grime * .8); gD = grime;`}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mix(vPBR.y * (.72 + .56 * gH.y), .93, gD * .85), .04, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vPBR.x * (1. - gD * .8);')
      .replace('#include <normal_fragment_maps>', `normal = normalize(normal + normalize(vOM[0]) * gO.x * ${muscle ? '1.' : '.16'} + normalize(vOM[1]) * gO.y * ${muscle ? '1.' : '.16'} + normalize(vOM[2]) * gO.z * .16);`)
      .replace('#include <emissivemap_fragment>', `float pulse = .82 + .18 * sin(uTime * 2.1 + vOP.z * 9.); vec3 en = normalize(vON); vec2 hp = vec2(atan(en.y, abs(en.x)), en.z) * 7.; vec2 hs = vec2(1., 1.732), ha = mod(hp, hs) - hs * .5, hb = mod(hp + hs * .5, hs) - hs * .5; vec2 hg = dot(ha, ha) < dot(hb, hb) ? ha : hb; hg = abs(hg); float fac = smoothstep(.40, .47, max(hg.x, dot(hg, vec2(.5, .866)))); float fr = pow(1. - max(dot(normalize(normal), normalize(vViewPosition)), 0.), 2.); totalEmissiveRadiance += vPBR.w * vColor.rgb * pulse * mix(1., .25, fac) * (.32 + 1.1 * fr);`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat *= vPBR.z * (1. - gD);\n#endif');
  });
}

export function grassMaterial() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, vertexColors: true });
  return patch(m, 'grass', s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform vec3 uBody;').replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec3 o = instanceMatrix[3].xyz; float k = position.y * position.y * 5.; float w = sin(uTime * 1.7 + o.x * .6 + o.z * .4) + .5 * sin(uTime * 3.9 + o.x * 2.1); transformed.x += w * .035 * k; transformed.z += w * .02 * k; }`);
    s.uniforms.uBody = { value: new THREE.Vector3() }; s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(mix(normal, (viewMatrix * vec4(0.,1.,0.,0.)).xyz, .75)); nonPerturbedNormal = normal;'); });
}

export function waterMaterial(T) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0x0c1716, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.74, ior: 1.33, envMapIntensity: 1.9 });
  return patch(m, 'water', s => { s.uniforms.tG = { value: T.concrete }; s.uniforms.uRip = m.userData.rip = { value: [...Array(6)].map(() => new THREE.Vector4(0, 0, -99, 0)) }; vWorld(s);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying vec3 vSeed; uniform sampler2D tG; uniform float uTime; uniform vec4 uRip[6];')
      .replace('#include <normal_fragment_maps>', `{ vec2 p = vWP.xz; vec2 n = vec2(sin(p.x*3.1+uTime*.9+sin(p.y*2.3)) + sin(p.x*7.+p.y*4.-uTime*1.6)*.5, sin(p.y*3.7-uTime*.8+sin(p.x*1.9)) + sin(p.y*8.3-p.x*3.+uTime*1.4)*.5) * .010; for (int i=0;i<6;i++){ float t = uTime - uRip[i].z; vec2 d = p - uRip[i].xy; float r = length(d); n += d / max(r,.05) * sin((r - t*.7)*26.) * exp(-abs(r - t*.7)*7.) * exp(-t*1.6) * .22 * step(0.,t); } normal = normalize(mat3(viewMatrix) * normalize(vec3(n.x, 1., n.y))); }`); });
}
export { patch };
