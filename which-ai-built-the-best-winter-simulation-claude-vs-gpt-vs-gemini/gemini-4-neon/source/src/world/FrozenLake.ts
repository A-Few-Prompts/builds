import * as THREE from 'three';
import { LAKE_CENTER, LAKE_LEVEL, LAKE_RX, LAKE_RZ, SNOW_DOMAIN } from './Terrain';

export interface FrozenLakeUniforms {
  uTime: { value: number };
  uSnowMap: { value: THREE.Texture | null };
  uReflectionMap: { value: THREE.Texture | null };
  uUseReflection: { value: number };
  uReflectionMatrix: { value: THREE.Matrix4 };
  uSunDir: { value: THREE.Vector3 };
  uSunColor: { value: THREE.Color };
  uSkyZenith: { value: THREE.Color };
  uSkyHorizon: { value: THREE.Color };
  uFogColor: { value: THREE.Color };
  uFogDensity: { value: number };
  uTemperature: { value: number };
  uSnowDomain: { value: number };
  uAmbientColor: { value: THREE.Color };
}

export class FrozenLake {
  public readonly mesh: THREE.Mesh;
  public readonly uniforms: FrozenLakeUniforms;

  private reflectionRT: THREE.WebGLRenderTarget;
  private readonly virtualCamera = new THREE.PerspectiveCamera();
  private readonly textureMatrix = new THREE.Matrix4();
  private readonly clipPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -LAKE_LEVEL);
  private reflectionEnabled = true;

  constructor(reflectionSize = 512) {
    this.reflectionRT = new THREE.WebGLRenderTarget(reflectionSize, reflectionSize, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
    });

    this.uniforms = {
      uTime: { value: 0 },
      uSnowMap: { value: null },
      uReflectionMap: { value: this.reflectionRT.texture },
      uUseReflection: { value: 1 },
      uReflectionMatrix: { value: this.textureMatrix },
      uSunDir: { value: new THREE.Vector3(0.4, 0.5, 0.6).normalize() },
      uSunColor: { value: new THREE.Color(0xfff3de) },
      uSkyZenith: { value: new THREE.Color(0x28568e) },
      uSkyHorizon: { value: new THREE.Color(0xbcd3e6) },
      uFogColor: { value: new THREE.Color(0xc5d8e8) },
      uFogDensity: { value: 0.0045 },
      uTemperature: { value: -6.0 },
      uSnowDomain: { value: SNOW_DOMAIN },
      uAmbientColor: { value: new THREE.Color(0x6e8fb5) },
    };

    const geo = new THREE.PlaneGeometry(LAKE_RX * 2.55, LAKE_RZ * 2.55, 72, 72);
    geo.rotateX(-Math.PI / 2);

    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms as unknown as Record<string, THREE.IUniform>,
      transparent: true,
      depthWrite: true,
      vertexShader: /* glsl */ `
        uniform mat4 uReflectionMatrix;
        uniform sampler2D uSnowMap;
        uniform float uSnowDomain;
        varying vec3 vWorldPos;
        varying vec4 vReflCoord;
        varying vec2 vSnowUv;

        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vec2 snowUv = (worldPos.xz + uSnowDomain * 0.5) / uSnowDomain;
          vSnowUv = snowUv;
          vec4 snowData = texture2D(uSnowMap, clamp(snowUv, 0.001, 0.999));
          // Slight subtle heave where snow piles on top of frozen lake
          float driftOnIce = max(0.0, snowData.r - snowData.g * 0.55) * 0.32;
          worldPos.y += driftOnIce;
          vWorldPos = worldPos.xyz;
          vReflCoord = uReflectionMatrix * worldPos;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform sampler2D uSnowMap;
        uniform sampler2D uReflectionMap;
        uniform float uUseReflection;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uSkyZenith;
        uniform vec3 uSkyHorizon;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        uniform float uTemperature;
        uniform vec3 uAmbientColor;

        varying vec3 vWorldPos;
        varying vec4 vReflCoord;
        varying vec2 vSnowUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        vec2 hash22(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.xx + p3.yz) * p3.zy);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        // Voronoi edge distance for deep subsurface ice fracture cracks
        float voronoiCrack(vec2 p) {
          vec2 n = floor(p);
          vec2 f = fract(p);
          float md = 8.0;
          float md2 = 8.0;
          for (int j = -1; j <= 1; j++) {
            for (int i = -1; i <= 1; i++) {
              vec2 g = vec2(float(i), float(j));
              vec2 o = hash22(n + g);
              vec2 r = g + o - f;
              float d = dot(r, r);
              if (d < md) {
                md2 = md;
                md = d;
              } else if (d < md2) {
                md2 = d;
              }
            }
          }
          float edge = sqrt(md2) - sqrt(md);
          return 1.0 - smoothstep(0.0, 0.065, edge);
        }

        void main() {
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec2 p = vWorldPos.xz;

          // Parallax-offset internal ice fracture networks & trapped methane bubbles
          vec2 parallax1 = -V.xz / max(0.35, V.y) * 0.22;
          vec2 parallax2 = -V.xz / max(0.35, V.y) * 0.55;

          float crackTop = voronoiCrack(p * 0.24 + vec2(noise(p * 0.6) * 0.18));
          float crackDeep = voronoiCrack((p + parallax1) * 0.18 + 3.7) * 0.72;
          float crackMicro = voronoiCrack((p + parallax2) * 0.65 - 1.9) * 0.45;
          float cracks = clamp(crackTop * 0.85 + crackDeep * 0.6 + crackMicro * 0.35, 0.0, 1.0);

          // Trapped white frozen air bubbles at two ice depths
          float b1 = smoothstep(0.86, 0.97, noise((p + parallax1 * 0.7) * 2.8));
          float b2 = smoothstep(0.88, 0.98, noise((p + parallax2 * 1.1) * 4.4 + 11.2));
          float bubbles = clamp(b1 * 0.55 + b2 * 0.4, 0.0, 1.0);

          // Micro ice surface normal perturbation
          float nx = (noise(p * 1.6 + vec2(0.08, 0.0)) - noise(p * 1.6 - vec2(0.08, 0.0))) * 0.16;
          float nz = (noise(p * 1.6 + vec2(0.0, 0.08)) - noise(p * 1.6 - vec2(0.0, 0.08))) * 0.16;
          vec3 N = normalize(vec3(nx + crackTop * 0.06, 1.0, nz + crackTop * 0.06));

          // Deep glacial teal-indigo water visible beneath clear black ice
          float frostPattern = noise(p * 0.16) * 0.6 + noise(p * 0.45) * 0.4;
          vec3 deepWater = vec3(0.035, 0.095, 0.155);
          vec3 shallowIce = vec3(0.19, 0.34, 0.45);
          vec3 iceBase = mix(deepWater, shallowIce, clamp(frostPattern * 0.62 + bubbles * 0.45, 0.0, 1.0));
          iceBase = mix(iceBase, vec3(0.68, 0.83, 0.94), cracks * 0.65);

          // Wet thaw sheen when temperature > 0
          float meltSheen = smoothstep(-0.5, 4.0, uTemperature);

          // Fresnel reflection (planar RenderTarget + analytical sky fallback)
          float NdotV = clamp(dot(N, V), 0.0, 1.0);
          float fresnel = mix(0.14 + meltSheen * 0.14, 0.92, pow(1.0 - NdotV, 4.2));

          vec3 R = reflect(-V, N);
          vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, clamp(pow(max(R.y, 0.0), 0.55), 0.0, 1.0));
          vec3 reflColor = skyRefl;
          if (uUseReflection > 0.5) {
            vec2 projUv = vReflCoord.xy / max(0.0001, vReflCoord.w);
            projUv += N.xz * 0.025;
            if (projUv.x > 0.005 && projUv.x < 0.995 && projUv.y > 0.005 && projUv.y < 0.995) {
              vec3 planar = texture2D(uReflectionMap, projUv).rgb;
              reflColor = mix(skyRefl, planar, 0.82);
            }
          }

          // Crisp sun/moon specular glint across frozen ice
          vec3 H = normalize(uSunDir + V);
          float specPower = mix(96.0, 260.0, 0.55 + meltSheen * 0.45);
          float spec = pow(max(dot(N, H), 0.0), specPower) * (0.9 + meltSheen * 0.6);
          float NdotL = max(dot(N, uSunDir), 0.0);

          vec3 iceLit = iceBase * (uAmbientColor * 0.65 + uSunColor * NdotL * 0.72);
          vec3 finalIce = mix(iceLit, reflColor, fresnel) + uSunColor * spec;

          // Blend wind-swept snow drifts & footprints right on top of the frozen lake!
          vec4 snowData = texture2D(uSnowMap, clamp(vSnowUv, 0.001, 0.999));
          float snowDepth = max(0.0, snowData.r - snowData.g * 0.52);
          float snowPatch = smoothstep(0.06, 0.34, snowDepth + (frostPattern - 0.5) * 0.09);

          // Snow normal from 2048x2048 snow map gradient for crisp footprints across the frozen lake!
          float texel = 1.0 / 2048.0;
          float sL = texture2D(uSnowMap, vSnowUv - vec2(texel, 0.0)).r - texture2D(uSnowMap, vSnowUv - vec2(texel, 0.0)).g * 0.62;
          float sR = texture2D(uSnowMap, vSnowUv + vec2(texel, 0.0)).r - texture2D(uSnowMap, vSnowUv + vec2(texel, 0.0)).g * 0.62;
          float sD = texture2D(uSnowMap, vSnowUv - vec2(0.0, texel)).r - texture2D(uSnowMap, vSnowUv - vec2(0.0, texel)).g * 0.62;
          float sU = texture2D(uSnowMap, vSnowUv + vec2(0.0, texel)).r - texture2D(uSnowMap, vSnowUv + vec2(0.0, texel)).g * 0.62;
          vec3 snowN = normalize(vec3((sL - sR) * 7.2, 1.0, (sD - sU) * 7.2));

          float snowNdotL = max(dot(snowN, uSunDir), 0.0);
          float snowAO = 1.0 - snowData.g * 0.42;
          vec3 snowColor = vec3(0.92, 0.955, 0.995) * (uAmbientColor * 0.75 + uSunColor * snowNdotL * 0.95) * snowAO;
          // Crisp pinpoint diamond-dust ice crystals on lake snow (no square blocks!)
          vec2 sp = p * 54.0;
          vec2 sid = floor(sp);
          vec2 sf = fract(sp);
          float sDot = smoothstep(0.18, 0.03, length(sf - (0.2 + 0.6 * hash22(sid + 4.2))));
          float spark = sDot * pow(hash21(sid + floor(V.xz * 4.0)), 14.0) * (1.0 - meltSheen * 0.85) * (0.35 + snowNdotL * 1.1);
          snowColor += uSunColor * min(spark * 1.4, 1.1);

          vec3 col = mix(finalIce, snowColor, snowPatch * 0.92);

          // Distance + height volumetric fog
          float dist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 1.55));
          col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

          gl_FragColor = vec4(col, 0.97);
        }
      `,
    });

    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.set(LAKE_CENTER.x, LAKE_LEVEL, LAKE_CENTER.y);
    this.mesh.name = 'FrozenAlpineLake';
    this.mesh.receiveShadow = true;
    this.mesh.renderOrder = 2;
  }

  public setReflectionQuality(enabled: boolean, size: number): void {
    this.reflectionEnabled = enabled;
    this.uniforms.uUseReflection.value = enabled ? 1 : 0;
    if (enabled && this.reflectionRT.width !== size) {
      this.reflectionRT.setSize(size, size);
    }
  }

  public renderReflection(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    mainCamera: THREE.PerspectiveCamera
  ): void {
    if (!this.reflectionEnabled) return;
    if (mainCamera.position.y <= LAKE_LEVEL + 0.05) return;

    this.mesh.visible = false;

    // Mirror mainCamera vertically across y = LAKE_LEVEL
    this.virtualCamera.copy(mainCamera);
    const camPos = mainCamera.position.clone();
    camPos.y = 2 * LAKE_LEVEL - camPos.y;
    this.virtualCamera.position.copy(camPos);

    const lookDir = new THREE.Vector3(0, 0, -1).applyQuaternion(mainCamera.quaternion);
    lookDir.y = -lookDir.y;
    const upDir = new THREE.Vector3(0, 1, 0).applyQuaternion(mainCamera.quaternion);
    upDir.y = -upDir.y;
    this.virtualCamera.up.copy(upDir);
    this.virtualCamera.lookAt(camPos.clone().add(lookDir));
    this.virtualCamera.updateMatrixWorld();
    this.virtualCamera.updateProjectionMatrix();

    this.textureMatrix.set(
      0.5, 0.0, 0.0, 0.5,
      0.0, 0.5, 0.0, 0.5,
      0.0, 0.0, 0.5, 0.5,
      0.0, 0.0, 0.0, 1.0
    );
    this.textureMatrix.multiply(this.virtualCamera.projectionMatrix);
    this.textureMatrix.multiply(this.virtualCamera.matrixWorldInverse);

    const prevTarget = renderer.getRenderTarget();
    const prevShadowAuto = renderer.shadowMap.autoUpdate;
    const prevClip = renderer.clippingPlanes;

    renderer.shadowMap.autoUpdate = false;
    renderer.clippingPlanes = [this.clipPlane];
    renderer.setRenderTarget(this.reflectionRT);
    renderer.clear();
    renderer.render(scene, this.virtualCamera);

    renderer.setRenderTarget(prevTarget);
    renderer.clippingPlanes = prevClip;
    renderer.shadowMap.autoUpdate = prevShadowAuto;
    this.mesh.visible = true;
  }

  public dispose(): void {
    this.reflectionRT.dispose();
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
