import * as T from 'three';
import { LIGHT } from './glsl.js';
import { sunShadow, shadowTargets } from './terrain-gen.js';

const D = Math.PI / 180;
export const dirFrom = (az, el, out = new T.Vector3()) => out.set(Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D), -Math.cos(az * D) * Math.cos(el * D));

export class Lighting {
  constructor(renderer, scene, q) {
    this.r = renderer; this.scene = scene;
    [this.tS, this.tF] = shadowTargets();
    const blank = new T.DataTexture(new Float32Array([1, 1, 1, 1]), 1, 1, T.RGBAFormat, T.FloatType); blank.needsUpdate = true;
    this.half = [12, 72, 460]; const sizes = [q.near, q.mid, q.far]; this.depth = 1400;
    this.casc = this.half.map((h, i) => {
      const s = sizes[i], t = new T.WebGLRenderTarget(s, s, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, format: T.RedFormat, type: T.UnsignedByteType, generateMipmaps: false });
      t.depthTexture = new T.DepthTexture(s, s, T.FloatType); t.depthTexture.minFilter = t.depthTexture.magFilter = T.NearestFilter;
      const c = new T.OrthographicCamera(-h, h, h, -h, 0, [120, 420, 1800][i]); c.layers.set(1); c.matrixAutoUpdate = false;
      return { t, c, h, s, range: c.far, at: new T.Vector3(1e9, 0, 0), age: 99 };
    });
    this.u = {
      tSunS: { value: this.tS.texture }, tSunF: { value: this.tF.texture }, tC0: { value: this.casc[0].t.depthTexture }, tC1: { value: this.casc[1].t.depthTexture }, tC2: { value: this.casc[2].t.depthTexture },
      uC: { value: [new T.Matrix4(), new T.Matrix4(), new T.Matrix4()] }, uCS: { value: this.casc.map(c => new T.Vector4(c.h * 2, 1 / c.s, c.range, 1)) },
      uSunDir: { value: new T.Vector3(0, 1, 0) }, uSunCol: { value: new T.Color(1, .975, .94).multiplyScalar(12.5) }, uEarthDir: { value: new T.Vector3() }, uEarthCol: { value: new T.Color(.42, .60, 1).multiplyScalar(.10) },
      uBounce: { value: new T.Color(1, .95, .88).multiplyScalar(.42) }, uSunTan: { value: Math.tan(.2666 * D) }, uTime: { value: 0 },
      uLampP: { value: [new T.Vector3(), new T.Vector3()] }, uLampD: { value: [new T.Vector3(0, 0, -1), new T.Vector3(0, 0, -1)] }, uLampC: { value: new T.Color(0, 0, 0) },
      uEye: { value: new T.Vector3() }, uRover: { value: new T.Matrix4() }, uRoverOn: { value: new T.Vector4() }, uPool: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 0, 0)) }, uPoolC: { value: new T.Color(1, .82, .58).multiplyScalar(26) },
      uDustCoat: { value: 0 },
    };
    this.sun = new T.DirectionalLight(0xffffff, 1); this.earth = new T.DirectionalLight(0xffffff, 1);
    this.sun.color.copy(this.u.uSunCol.value).multiplyScalar(.68); this.earth.color.copy(this.u.uEarthCol.value).multiplyScalar(2.6);
    scene.add(this.sun, this.sun.target, this.earth, this.earth.target);
    this.depthMat = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
  }
  setSun(maps, az, el, eaz, eel) {
    dirFrom(az, el, this.u.uSunDir.value); dirFrom(eaz, eel, this.u.uEarthDir.value);
    this.sun.position.copy(this.u.uSunDir.value); this.earth.position.copy(this.u.uEarthDir.value);
    this.sun.updateMatrixWorld(); this.earth.updateMatrixWorld();
    sunShadow(this.r, maps, this.u.uSunDir.value, this.tS, this.tF);
    this.casc.forEach(c => { c.age = 999; c.at.set(1e9, 0, 0); });
  }
  enable(on) { this.on = on; this.u.uCS.value.forEach(v => { v.w = on ? 1 : 0; }); }
  renderShadows(near, mid) {
    const r = this.r, dir = this.u.uSunDir.value, old = r.getRenderTarget(), bg = this.scene.background;
    if (this.on === false) return;
    const X = new T.Vector3(0, 1, 0).cross(dir).normalize(), Y = dir.clone().cross(X);
    this.casc.forEach((c, i) => {
      const f = i ? mid : near; c.age++;
      const moved = c.at.distanceTo(f); if (i === 1 && moved < 5 && c.age < 5) return; if (i === 2 && moved < 45 && c.age < 900) return;
      c.at.copy(f); c.age = 0; const tx = 2 * c.h / c.s, a = Math.round(f.dot(X) / tx) * tx, b = Math.round(f.dot(Y) / tx) * tx, d = f.dot(dir);
      const p = X.clone().multiplyScalar(a).addScaledVector(Y, b).addScaledVector(dir, d + c.range * .5);
      c.c.matrix.makeBasis(X, Y, dir).setPosition(p); c.c.matrixWorld.copy(c.c.matrix); c.c.matrixWorldInverse.copy(c.c.matrix).invert(); c.c.matrixWorldAutoUpdate = false;
      this.u.uC.value[i].multiplyMatrices(c.c.projectionMatrix, c.c.matrixWorldInverse);
      this.scene.overrideMaterial = this.depthMat; this.scene.background = null; r.setRenderTarget(c.t); r.clear(false, true, false); r.render(this.scene, c.c); this.scene.overrideMaterial = null;
    });
    this.scene.background = bg; r.setRenderTarget(old);
  }
}

// Adds the shared sun, lamp, dust and scattering model to a standard material.
export function lit(mat, shared, o = {}) {
  const mask = { value: o.sharp ? 0 : 1 }, ex = { uMask: mask, uSSS: { value: new T.Color(o.sss ?? 0) }, uSSSd: { value: o.sssDepth ?? .2 }, uCoat: { value: o.dust ?? 0 }, ...(o.reflect ?? {}), ...(o.extra ?? {}) };
  mat.userData.ex = ex; mat.toneMapped = false;
  mat.defines = { ...(mat.defines ?? {}), ...(o.sss !== undefined ? { SSS: 1 } : {}), ...(o.reflect ? { PLANAR: 1 } : {}), ...(o.triplanar ? { TRIROCK: 1 } : {}), ...(o.dust ? { DUSTY: 1 } : {}) };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared, ex);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying vec3 vOP; varying float vSeed;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 wp=vec4(transformed,1.); vec3 on=objectNormal; vSeed=0.; vOP=transformed;
      #ifdef USE_INSTANCING
        wp=instanceMatrix*wp; mat3 im=mat3(instanceMatrix); on=im*(on/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]))); vSeed=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.71); vOP=transformed*length(im[0]);
      #endif
      vWP=(modelMatrix*wp).xyz; vWN=mat3(modelMatrix)*on; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; varying vec3 vWN; varying vec3 vOP; varying float vSeed; uniform float uMask,uSSSd,uCoat,uDustCoat; uniform vec3 uSSS;
      ${LIGHT}
      float dh3(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
      float dn3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(dh3(i),dh3(i+vec3(1,0,0)),f.x),mix(dh3(i+vec3(0,1,0)),dh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh3(i+vec3(0,0,1)),dh3(i+vec3(1,0,1)),f.x),mix(dh3(i+vec3(0,1,1)),dh3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float gVis; float gShade; float gDust;
      #ifdef PLANAR
        uniform sampler2D tRefl; uniform mat4 uRM; uniform float uReflOn;
      #endif
      #ifdef TRIROCK
        uniform sampler2D tRock,tRockR,tReg;
      #endif`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      gDust=0.;
      #ifdef DUSTY
        { float n=dn3(vOP*5.)*.6+dn3(vOP*19.)*.4; float up=normalize(vWN).y; gDust=clamp(uCoat*(.10+uDustCoat*(.55+.5*up+.6*smoothstep(1.4,.2,vOP.y)))*smoothstep(.15,.85,n+uDustCoat*.35),0.,.92); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.155,.148,.138),gDust); }
      #endif
      #ifdef TRIROCK
        vec3 triW=abs(normalize(vWN)); triW=pow(triW,vec3(4.)); triW/=triW.x+triW.y+triW.z; vec3 rp=vOP*.42+vSeed*7.3;
        vec4 rk=texture2D(tRock,rp.zy)*triW.x+texture2D(tRock,rp.xz)*triW.y+texture2D(tRock,rp.xy)*triW.z; float up2=smoothstep(.45,.92,normalize(vWN).y+(rk.a-.5)*.7);
        diffuseColor.rgb*=mix(.62,1.25,rk.a)*(.75+.5*vSeed); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.125,.119,.111),up2*.85);
      #endif`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,gDust); metalnessFactor*=1.-gDust;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      #ifdef TRIROCK
        { vec3 wn=normalize(vWN); vec3 nx=texture2D(tRock,rp.zy).xyz*2.-1.,ny=texture2D(tRock,rp.xz).xyz*2.-1.,nz=texture2D(tRock,rp.xy).xyz*2.-1.; vec3 b=vec3(0.,nx.y,nx.x)*triW.x+vec3(ny.x,0.,ny.y)*triW.y+vec3(nz.x,nz.y,0.)*triW.z; wn=normalize(wn+b*mix(1.15,.35,up2)); normal=normalize((viewMatrix*vec4(wn,0.)).xyz); }
      #endif
      vec3 wN=normalize((vec4(normal,0.)*viewMatrix).xyz); float gRnd=ign(gl_FragCoord.xy); gShade=mix(.13,1.,terrainVis(vWP)); gVis=sunVis(vWP,normalize(vWN)*(gl_FrontFacing?1.:-1.),gRnd);`)
      .replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n#if UNROLLED_LOOP_INDEX == 0\n directLight.color *= gVis;\n#endif\n') + `
      reflectedLight.directDiffuse+=material.diffuseColor*lamps(vWP,wN)*.5;
      #ifdef SSS
        { vec3 V2=normalize(cameraPosition-vWP); float th=sunVis(vWP+uSunDir*uSSSd,uSunDir,gRnd); float bk=pow(saturate(dot(V2,-normalize(uSunDir+wN*.35))),3.); float wr=saturate((.55-dot(wN,uSunDir))*.55); reflectedLight.directDiffuse+=uSSS*uSunCol*th*(bk*.55+wr*.16+.03); }
      #endif`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      #if defined(USE_ENVMAP) && defined(STANDARD)
        radiance*=gShade; irradiance*=gShade;
      #endif
      #ifdef PLANAR
        if(uReflOn>.5){ vec4 rc=uRM*vec4(vWP,1.); vec2 ruv=rc.xy/rc.w+(wN-normalize(vWN)).xz*.05; radiance=mix(radiance,textureLod(tRefl,ruv,roughnessFactor*5.).rgb,1.-gDust); }
      #endif`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb=min(gl_FragColor.rgb,vec3(60.));\n#ifdef OPAQUE\ngl_FragColor.a=uMask;\n#endif');
  };
  mat.customProgramCacheKey = () => 'lit' + Object.keys(mat.defines).join();
  if (mat.transparent) { mat.blending = T.CustomBlending; mat.blendSrc = T.SrcAlphaFactor; mat.blendDst = T.OneMinusSrcAlphaFactor; mat.blendSrcAlpha = T.ZeroFactor; mat.blendDstAlpha = T.OneFactor; }
  return mat;
}
