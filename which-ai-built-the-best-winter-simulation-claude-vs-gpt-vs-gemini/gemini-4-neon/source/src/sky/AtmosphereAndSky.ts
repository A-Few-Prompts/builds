import * as THREE from 'three';
import { clamp, lerp, smoothstep } from '../utils/noise';

export interface AtmosphereState {
  sunDir: THREE.Vector3;
  moonDir: THREE.Vector3;
  activeLightDir: THREE.Vector3;
  activeLightColor: THREE.Color;
  skyZenith: THREE.Color;
  skyHorizon: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  ambientColor: THREE.Color;
  dayFactor: number;
  nightFactor: number;
  sunsetFactor: number;
}

export class AtmosphereAndSky {
  public readonly skyMesh: THREE.Mesh;
  public readonly mainLight: THREE.DirectionalLight;
  public readonly fillLight: THREE.DirectionalLight;
  public readonly hemiLight: THREE.HemisphereLight;
  public readonly fog: THREE.FogExp2;
  public readonly state: AtmosphereState;

  private readonly uniforms: Record<string, THREE.IUniform>;
  private readonly cloudOffset = new THREE.Vector2();

  constructor(scene: THREE.Scene, shadowMapSize = 2048) {
    this.state = {
      sunDir: new THREE.Vector3(0.4, 0.5, 0.6).normalize(),
      moonDir: new THREE.Vector3(-0.4, 0.45, -0.6).normalize(),
      activeLightDir: new THREE.Vector3(0.4, 0.5, 0.6).normalize(),
      activeLightColor: new THREE.Color(0xfff4e2),
      skyZenith: new THREE.Color(0x1f4f8e),
      skyHorizon: new THREE.Color(0xc4d9ec),
      fogColor: new THREE.Color(0xc2d5e7),
      fogDensity: 0.0042,
      ambientColor: new THREE.Color(0x7d9fc4),
      dayFactor: 1,
      nightFactor: 0,
      sunsetFactor: 0,
    };

    this.uniforms = {
      uTime: { value: 0 },
      uSunDir: { value: this.state.sunDir.clone() },
      uMoonDir: { value: this.state.moonDir.clone() },
      uSkyZenith: { value: this.state.skyZenith.clone() },
      uSkyHorizon: { value: this.state.skyHorizon.clone() },
      uSunColor: { value: new THREE.Color(0xfff1d6) },
      uCloudCoverage: { value: 0.42 },
      uCloudOffset: { value: this.cloudOffset },
      uCloudSteps: { value: 20 },
      uNightFactor: { value: 0 },
      uFogColor: { value: this.state.fogColor.clone() },
      uFogAmount: { value: 0.35 },
      uTemperature: { value: -6.0 },
    };

    const skyGeo = new THREE.SphereGeometry(1450, 48, 32);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: this.uniforms,
      vertexShader: /* glsl */ `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec3 uMoonDir;
        uniform vec3 uSkyZenith;
        uniform vec3 uSkyHorizon;
        uniform vec3 uSunColor;
        uniform float uCloudCoverage;
        uniform vec2 uCloudOffset;
        uniform float uCloudSteps;
        uniform float uNightFactor;
        uniform vec3 uFogColor;
        uniform float uFogAmount;
        uniform float uTemperature;

        varying vec3 vWorldDir;

        float hash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }

        float hash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        float noise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        float fbmCloud(vec2 p) {
          float s = 0.0;
          float a = 0.5;
          mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 5; i++) {
            s += a * noise2(p);
            p = rot * p * 2.05 + vec2(1.7, 9.2);
            a *= 0.5;
          }
          return s;
        }

        void main() {
          vec3 dir = normalize(vWorldDir);
          float y = clamp(dir.y, 0.0, 1.0);

          // Rayleigh + Mie alpine atmospheric scattering gradient
          float horizonBand = pow(1.0 - y, 3.2);
          vec3 sky = mix(uSkyZenith, uSkyHorizon, pow(1.0 - y, 1.65));

          // Solar Mie forward-scattering glow & golden alpine sunset belt
          float sunDot = dot(dir, normalize(uSunDir));
          float sunElev = uSunDir.y;
          float sunsetWarmth = smoothstep(-0.14, 0.08, sunElev) * (1.0 - smoothstep(0.08, 0.42, sunElev));
          float mie = pow(max(sunDot, 0.0), 8.0) * 0.35 + pow(max(sunDot, 0.0), 64.0) * 0.65;
          vec3 sunGlowTint = mix(uSunColor, vec3(1.0, 0.52, 0.24), sunsetWarmth * 0.72);
          float sunVis = smoothstep(-0.10, 0.04, sunElev) * (1.0 - uCloudCoverage * 0.72);
          sky += sunGlowTint * mie * sunVis;
          sky += vec3(0.95, 0.46, 0.25) * horizonBand * sunsetWarmth * 0.42 * (0.4 + 0.6 * max(sunDot, 0.0));

          // Crisp solar disc
          float sunDisc = smoothstep(0.99935, 0.99972, sunDot) * smoothstep(-0.02, 0.05, sunElev) * (1.0 - uCloudCoverage * 0.88);
          sky += vec3(3.2, 2.8, 2.2) * sunDisc;

          // Procedural Moon with subtle maria shading & lunar halo
          float moonDot = dot(dir, normalize(uMoonDir));
          float moonVis = smoothstep(-0.08, 0.08, uMoonDir.y) * (1.0 - uCloudCoverage * 0.75);
          float moonHalo = pow(max(moonDot, 0.0), 20.0) * 0.28 + pow(max(moonDot, 0.0), 160.0) * 0.45;
          sky += vec3(0.55, 0.72, 0.96) * moonHalo * moonVis * (0.35 + uNightFactor * 0.65);

          float moonDisc = smoothstep(0.99905, 0.99938, moonDot) * moonVis;
          if (moonDisc > 0.001) {
            float crater = fbmCloud(dir.xz * 75.0 + dir.y * 40.0);
            vec3 moonSurf = mix(vec3(0.72, 0.78, 0.86), vec3(0.98, 0.99, 1.0), smoothstep(0.35, 0.65, crater));
            sky = mix(sky, moonSurf * 2.1, moonDisc);
          }

          // Procedural Twinkling Starfield + Subtle Arctic Aurora Borealis on clear freezing nights!
          float starVis = uNightFactor * smoothstep(0.02, 0.24, dir.y) * (1.0 - uCloudCoverage * 0.92);
          if (starVis > 0.01) {
            vec3 starGrid = floor(dir * 290.0);
            float rnd = hash31(starGrid);
            if (rnd > 0.992) {
              vec3 cellCenter = normalize(starGrid + 0.5);
              float d = length(dir - cellCenter) * 290.0;
              float twinkle = 0.65 + 0.35 * sin(uTime * (2.5 + fract(rnd * 91.7) * 5.0) + rnd * 62.0);
              float mag = smoothstep(0.992, 0.9998, rnd);
              float starPt = smoothstep(0.45, 0.05, d) * (0.4 + mag * 1.8) * twinkle;
              vec3 starTint = mix(vec3(0.78, 0.88, 1.0), vec3(1.0, 0.91, 0.78), fract(rnd * 37.3));
              sky += starTint * starPt * starVis * 1.4;
            }

            // Subtle high-latitude winter Aurora Borealis curtains when temperature < -8 C
            float coldAurora = smoothstep(-6.0, -16.0, uTemperature) * starVis;
            if (coldAurora > 0.01) {
              vec2 ap = dir.xz / max(0.18, dir.y + 0.12);
              float wave = sin(ap.x * 1.8 + uTime * 0.14 + fbmCloud(ap * 0.45 + uTime * 0.03) * 3.2);
              float ribbon = exp(-pow(ap.y * 0.85 + 0.55 + wave * 0.35, 2.0) * 6.5);
              float streaks = 0.55 + 0.45 * noise2(vec2(ap.x * 6.0 + uTime * 0.25, ap.y * 1.2));
              float vertFade = smoothstep(0.08, 0.35, dir.y) * (1.0 - smoothstep(0.55, 0.88, dir.y));
              vec3 auroraCol = mix(vec3(0.12, 0.85, 0.55), vec3(0.32, 0.42, 0.92), clamp((dir.y - 0.18) * 2.4, 0.0, 1.0));
              sky += auroraCol * ribbon * streaks * vertFade * coldAurora * 0.48;
            }
          }

          // --- Raymarched Volumetric 3D Cloud Layer ---
          if (dir.y > 0.015 && uCloudCoverage > 0.02) {
            int steps = int(clamp(uCloudSteps, 8.0, 28.0));
            vec3 lightDir = normalize(mix(uSunDir, uMoonDir, uNightFactor));
            vec3 lightTint = mix(uSunColor, vec3(0.48, 0.62, 0.85), uNightFactor);
            float forwardScatter = pow(max(dot(dir, lightDir), 0.0), 6.0);

            float transmittance = 1.0;
            vec3 cloudLight = vec3(0.0);
            float layerBase = 240.0;
            float layerThick = 155.0;
            float stepH = layerThick / float(steps);
            float coverageThresh = mix(0.76, 0.22, clamp(uCloudCoverage, 0.0, 1.0));

            for (int i = 0; i < 28; i++) {
              if (i >= steps || transmittance < 0.04) break;
              float fi = (float(i) + 0.5) / float(steps);
              float h = layerBase + fi * layerThick;
              vec2 proj = (dir.xz / max(0.08, dir.y)) * (h * 0.0022) + uCloudOffset;
              float n = fbmCloud(proj * 1.45 + vec2(fi * 0.32, -fi * 0.21));
              float heightProfile = smoothstep(0.0, 0.22, fi) * (1.0 - smoothstep(0.58, 1.0, fi));
              float dens = smoothstep(coverageThresh, coverageThresh + 0.36, n) * heightProfile * (0.45 + uCloudCoverage * 0.95);

              if (dens > 0.005) {
                // Cheap directional self-shadow sample toward sun/moon
                vec2 lProj = proj + lightDir.xz * 0.18;
                float lSample = smoothstep(coverageThresh, coverageThresh + 0.36, fbmCloud(lProj * 1.45));
                float beer = exp(-lSample * (1.5 + uCloudCoverage * 1.6));
                float silverLining = 0.28 + forwardScatter * 1.15 * exp(-dens * 1.4);

                vec3 shadowCol = mix(uSkyHorizon * 0.58, vec3(0.07, 0.10, 0.16), uNightFactor);
                vec3 litCol = mix(shadowCol, lightTint * (0.95 + silverLining * 0.55), clamp(beer * 0.85 + fi * 0.32, 0.0, 1.0));

                float alpha = 1.0 - exp(-dens * stepH * 0.016);
                cloudLight += transmittance * litCol * alpha;
                transmittance *= (1.0 - alpha);
              }
            }

            float horizonFade = smoothstep(0.015, 0.18, dir.y);
            sky = mix(sky, cloudLight + sky * transmittance, horizonFade);
          }

          // Blend seamlessly into lower horizon atmospheric volumetric mist
          float mistBand = smoothstep(0.24 + uFogAmount * 0.38, -0.02, dir.y);
          sky = mix(sky, uFogColor, mistBand * (0.68 + uFogAmount * 0.32));

          gl_FragColor = vec4(sky, 1.0);
        }
      `,
    });

    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.skyMesh.frustumCulled = false;
    this.skyMesh.renderOrder = -10;
    scene.add(this.skyMesh);

    // Primary dynamic directional light (Sun during day, Moon at night!)
    this.mainLight = new THREE.DirectionalLight(0xfff4e0, 2.4);
    this.mainLight.castShadow = true;
    this.mainLight.shadow.mapSize.set(shadowMapSize, shadowMapSize);
    this.mainLight.shadow.camera.near = 5;
    this.mainLight.shadow.camera.far = 260;
    const d = 68;
    this.mainLight.shadow.camera.left = -d;
    this.mainLight.shadow.camera.right = d;
    this.mainLight.shadow.camera.top = d;
    this.mainLight.shadow.camera.bottom = -d;
    this.mainLight.shadow.bias = -0.00055;
    this.mainLight.shadow.normalBias = 0.04;
    scene.add(this.mainLight);
    scene.add(this.mainLight.target);

    // Soft cool sky bounce fill light for realistic alpine snow shadows
    this.fillLight = new THREE.DirectionalLight(0x88b4e6, 0.45);
    this.fillLight.position.set(-40, 35, -30);
    scene.add(this.fillLight);

    this.hemiLight = new THREE.HemisphereLight(0xaad0f5, 0x3b4d63, 0.65);
    scene.add(this.hemiLight);

    this.fog = new THREE.FogExp2(0xc4d8e8, 0.0042);
    scene.fog = this.fog;
  }

  public setShadowQuality(size: number, cloudSteps: number): void {
    this.uniforms.uCloudSteps.value = cloudSteps;
    if (this.mainLight.shadow.mapSize.x !== size) {
      this.mainLight.shadow.mapSize.set(size, size);
      if (this.mainLight.shadow.map) {
        this.mainLight.shadow.map.dispose();
        this.mainLight.shadow.map = null;
      }
    }
  }

  public update(
    dt: number,
    time: number,
    timeOfDay: number,
    cloudCoverage: number,
    volumetricFog: number,
    snowfallIntensity: number,
    temperature: number,
    windDirX: number,
    windDirZ: number,
    windSpeed: number,
    focusPos: THREE.Vector3,
    cameraPos: THREE.Vector3
  ): void {
    // Keep sky centered on camera
    this.skyMesh.position.copy(cameraPos);

    // Solar orbital geometry (sunrise ~06:30, solar noon 12:30, sunset ~18:30, winter low alpine arc)
    const sunAngle = ((timeOfDay - 6.5) / 24.0) * Math.PI * 2.0;
    const sunY = Math.sin(sunAngle) * 0.74;
    const sunX = Math.cos(sunAngle) * 0.85;
    const sunZ = 0.44 + Math.cos(sunAngle) * 0.25;
    this.state.sunDir.set(sunX, sunY, sunZ).normalize();

    // Moon orbits opposite with slight winter tilt
    this.state.moonDir.set(-sunX * 0.9, -sunY * 0.92 + 0.12, -sunZ * 0.85 + 0.25).normalize();

    const dayFactor = smoothstep(-0.08, 0.16, this.state.sunDir.y);
    const nightFactor = 1.0 - dayFactor;
    const sunsetFactor =
      smoothstep(-0.14, 0.06, this.state.sunDir.y) * (1.0 - smoothstep(0.06, 0.34, this.state.sunDir.y));

    this.state.dayFactor = dayFactor;
    this.state.nightFactor = nightFactor;
    this.state.sunsetFactor = sunsetFactor;

    // Sky palette: deep arctic midnight -> violet-rose alpine alpenglow -> clear cobalt winter noon
    const zenithNight = new THREE.Color(0x040916);
    const zenithDawn = new THREE.Color(0x233863);
    const zenithDay = new THREE.Color(0x1e5599);
    const zenithOvercast = new THREE.Color(0x5b6c7e);

    const horizonNight = new THREE.Color(0x0e1a2e);
    const horizonDawn = new THREE.Color(0xe38d66);
    const horizonDay = new THREE.Color(0xc7ddf0);
    const horizonOvercast = new THREE.Color(0x9eabba);

    const skyZ = zenithNight.clone().lerp(zenithDay, dayFactor).lerp(zenithDawn, sunsetFactor * 0.72);
    const skyH = horizonNight.clone().lerp(horizonDay, dayFactor).lerp(horizonDawn, sunsetFactor * 0.78);

    // Overcast & blizzard clouds desaturate and flatten sky smoothly
    const stormDamp = clamp(cloudCoverage * 0.82 + snowfallIntensity * 0.35, 0, 1);
    const overcastZ = zenithOvercast.clone().multiplyScalar(lerp(0.18, 1.0, dayFactor));
    const overcastH = horizonOvercast.clone().multiplyScalar(lerp(0.20, 1.05, dayFactor));
    this.state.skyZenith.copy(skyZ).lerp(overcastZ, stormDamp * 0.85);
    this.state.skyHorizon.copy(skyH).lerp(overcastH, stormDamp * 0.85);

    // Sun vs Moon active directional light
    const sunColorNoon = new THREE.Color(0xfff6e8);
    const sunColorGolden = new THREE.Color(0xff9b52);
    const sunCol = sunColorNoon.clone().lerp(sunColorGolden, sunsetFactor * 0.85);
    const moonCol = new THREE.Color(0x7aa4e6);

    const useMoon = this.state.sunDir.y < 0.02;
    this.state.activeLightDir.copy(useMoon ? this.state.moonDir : this.state.sunDir);
    if (this.state.activeLightDir.y < 0.12) {
      this.state.activeLightDir.y = 0.12;
      this.state.activeLightDir.normalize();
    }

    const cloudAtten = 1.0 - cloudCoverage * 0.68 - snowfallIntensity * 0.22;
    const sunIntensity = Math.max(0, smoothstep(-0.02, 0.25, this.state.sunDir.y)) * 2.85 * Math.max(0.22, cloudAtten);
    const moonIntensity = Math.max(0, smoothstep(-0.02, 0.22, this.state.moonDir.y)) * 0.72 * Math.max(0.28, cloudAtten);

    if (useMoon) {
      this.state.activeLightColor.copy(moonCol);
      this.mainLight.color.copy(moonCol);
      this.mainLight.intensity = moonIntensity;
    } else {
      this.state.activeLightColor.copy(sunCol);
      this.mainLight.color.copy(sunCol);
      this.mainLight.intensity = sunIntensity;
    }

    // Keep shadow frustum anchored tightly around player/camera focus for razor-sharp footprints & cabin shadows!
    const snapX = Math.round(focusPos.x * 0.5) * 2.0;
    const snapZ = Math.round(focusPos.z * 0.5) * 2.0;
    this.mainLight.target.position.set(snapX, focusPos.y, snapZ);
    this.mainLight.position
      .copy(this.state.activeLightDir)
      .multiplyScalar(110)
      .add(this.mainLight.target.position);

    // Hemisphere & sky-bounce fill light (keeps snow luminous & blue-tinted in shadows, never dark flat gray!)
    const hemiSky = this.state.skyHorizon.clone().lerp(new THREE.Color(0xdbe8f8), 0.35 * dayFactor);
    const hemiGround = new THREE.Color(0x2c3c52).lerp(new THREE.Color(0x7c97b8), dayFactor);
    this.hemiLight.color.copy(hemiSky);
    this.hemiLight.groundColor.copy(hemiGround);
    this.hemiLight.intensity = lerp(0.32, 0.92, dayFactor) * (1.0 - stormDamp * 0.18);

    this.fillLight.color.copy(this.state.skyZenith).lerp(new THREE.Color(0x9dc0ea), 0.55);
    this.fillLight.intensity = lerp(0.16, 0.52, dayFactor);
    this.fillLight.position.set(-this.state.activeLightDir.x * 60, 40, -this.state.activeLightDir.z * 60);

    this.state.ambientColor.copy(hemiSky).multiplyScalar(this.hemiLight.intensity * 1.05);

    // Interconnected Volumetric Fog (driven by volumetricFog slider + live snowfall whiteout density!)
    const whiteoutBoost = snowfallIntensity * snowfallIntensity * 0.016;
    const baseFog = 0.0014 + volumetricFog * 0.011 + whiteoutBoost;
    this.state.fogDensity = baseFog;
    this.state.fogColor.copy(this.state.skyHorizon).lerp(
      new THREE.Color(0xdde6ef).multiplyScalar(lerp(0.16, 0.96, dayFactor)),
      clamp(snowfallIntensity * 0.6 + volumetricFog * 0.35, 0, 0.9)
    );
    this.fog.color.copy(this.state.fogColor);
    this.fog.density = this.state.fogDensity;

    // Drift volumetric clouds smoothly with wind speed & direction
    const cloudDrift = (0.003 + windSpeed * 0.0016) * dt;
    this.cloudOffset.x -= windDirX * cloudDrift;
    this.cloudOffset.y -= windDirZ * cloudDrift;

    // Update sky dome shader uniforms
    this.uniforms.uTime.value = time;
    (this.uniforms.uSunDir.value as THREE.Vector3).copy(this.state.sunDir);
    (this.uniforms.uMoonDir.value as THREE.Vector3).copy(this.state.moonDir);
    (this.uniforms.uSkyZenith.value as THREE.Color).copy(this.state.skyZenith);
    (this.uniforms.uSkyHorizon.value as THREE.Color).copy(this.state.skyHorizon);
    (this.uniforms.uSunColor.value as THREE.Color).copy(sunCol);
    this.uniforms.uCloudCoverage.value = cloudCoverage;
    this.uniforms.uNightFactor.value = nightFactor;
    (this.uniforms.uFogColor.value as THREE.Color).copy(this.state.fogColor);
    this.uniforms.uFogAmount.value = clamp(volumetricFog * 0.75 + snowfallIntensity * 0.45, 0, 1);
    this.uniforms.uTemperature.value = temperature;
  }
}
