import * as THREE from 'three';
import { COMMON_GLSL } from './shaders/common.js';
import { computeSunState } from './config.js';

/**
 * Physically-inspired Atmospheric Sky Dome with Raymarched Volumetric 3D Clouds,
 * Sun disc & Mie scattering, night starfield + moon, distant tropical horizon islands,
 * and dynamic directional + hemisphere lighting rig.
 */
export class AtmosphericSkySystem {
  constructor(scene, sharedUniforms) {
    this.scene = scene;
    this.sharedUniforms = sharedUniforms;

    // 1. Volumetric Sky Dome ShaderMesh
    const skyGeo = new THREE.SphereGeometry(1550, 48, 32);
    this.skyMaterial = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: sharedUniforms.uTime,
        uSunDir: sharedUniforms.uSunDir,
        uCloudOffset: sharedUniforms.uCloudOffset,
        uCloudCoverage: sharedUniforms.uCloudCoverage,
        uStormIntensity: sharedUniforms.uStormIntensity,
        uLightningFlash: sharedUniforms.uLightningFlash,
        uLightningPos: sharedUniforms.uLightningPos,
      },
      vertexShader: /* glsl */`
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */`
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec2 uCloudOffset;
        uniform float uCloudCoverage;
        uniform float uStormIntensity;
        uniform float uLightningFlash;
        uniform vec3 uLightningPos;

        varying vec3 vWorldDir;

        ${COMMON_GLSL}

        // 3D volumetric cloud density at altitude y in [220 .. 540]
        float sampleVolCloud(vec3 p, vec2 offset, float coverage) {
          float hFrac = clamp((p.y - 210.0) / 330.0, 0.0, 1.0);
          // Flat cumulus base, billowy rounded tops
          float verticalProfile = smoothstep(0.0, 0.22, hFrac) * smoothstep(1.0, 0.35, hFrac);
          if (verticalProfile <= 0.001) return 0.0;

          vec2 uv = p.xz * 0.0022 + offset;
          float macro = b_fbm4(uv + vec2(hFrac * 0.14, -hFrac * 0.09));
          float billow = b_vnoise(uv * 3.8 - offset * 0.45 + vec2(hFrac * 1.9, hFrac * 1.3));
          float shape = macro * 0.82 + billow * 0.24;

          float thresh = mix(0.84, 0.27, clamp(coverage, 0.0, 1.0));
          float d = smoothstep(thresh - 0.09, thresh + 0.20, shape) * verticalProfile;
          return clamp(d, 0.0, 1.0);
        }

        void main() {
          vec3 rd = normalize(vWorldDir);
          vec3 sunDir = normalize(uSunDir);

          vec3 col = b_evalSkyRadiance(rd, sunDir, uCloudCoverage, uStormIntensity, uLightningFlash);

          // Subtle twilight/night stars when sun is below horizon
          float nightFactor = 1.0 - smoothstep(-0.14, 0.04, sunDir.y);
          if (nightFactor > 0.02 && rd.y > 0.05) {
            vec2 starUV = rd.xz / (rd.y + 0.35) * 95.0;
            vec2 cell = floor(starUV);
            vec2 frac = fract(starUV) - 0.5;
            float rnd = b_hash12(cell);
            if (rnd > 0.965) {
              float twinkle = 0.65 + 0.35 * sin(uTime * 2.5 + rnd * 80.0);
              float star = smoothstep(0.16, 0.01, length(frac)) * twinkle;
              col += vec3(0.85, 0.92, 1.0) * star * nightFactor * (1.0 - uCloudCoverage * 0.85) * smoothstep(0.05, 0.25, rd.y);
            }
          }

          // Raymarched Volumetric Cloud Layer (14 steps with directional sun self-shadowing)
          if (rd.y > 0.018 && uCloudCoverage > 0.02) {
            float yMin = 210.0;
            float yMax = 540.0;
            float tStart = yMin / rd.y;
            float tEnd = min(yMax / rd.y, 4600.0);
            float horizonFade = smoothstep(0.018, 0.14, rd.y);

            const int STEPS = 28;
            float stepSize = (tEnd - tStart) / float(STEPS);
            // Smooth Interleaved Gradient Noise dither (zero grainy speckle!)
            float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
            float t = tStart + ign * stepSize * 0.75;

            float transmittance = 1.0;
            vec3 lightAccum = vec3(0.0);

            float dayFactor = smoothstep(-0.08, 0.24, sunDir.y);
            float golden = smoothstep(0.38, 0.04, max(sunDir.y, 0.0)) * dayFactor;
            float sunCos = dot(rd, sunDir);
            // Henyey-Greenstein dual-lobe Mie silver lining
            float hgForward = 0.25 / pow(1.0 + 0.49 - 1.4 * sunCos, 1.5);
            float hgBack = 0.18 / pow(1.0 + 0.16 + 0.8 * sunCos, 1.5);
            float phase = mix(hgBack, hgForward, 0.72);

            vec3 sunLightCol = mix(vec3(1.22, 1.15, 1.05), vec3(1.75, 0.58, 0.18), golden) * mix(0.06, 1.45, dayFactor);
            sunLightCol *= (1.0 - uStormIntensity * 0.80);
            vec3 ambCloudCol = mix(vec3(0.24, 0.36, 0.56), vec3(0.24, 0.14, 0.24), golden) * mix(0.04, 0.88, dayFactor);
            ambCloudCol = mix(ambCloudCol, vec3(0.055, 0.072, 0.105) * mix(0.12, 1.0, dayFactor), uStormIntensity * 0.88);

            for (int i = 0; i < STEPS; i++) {
              vec3 pos = rd * t;
              float dens = sampleVolCloud(pos, uCloudOffset, uCloudCoverage) * horizonFade;
              if (dens > 0.005) {
                // Short 2-tap sun self-shadow march for volumetric billowing depth
                float dSun1 = sampleVolCloud(pos + sunDir * 55.0, uCloudOffset, uCloudCoverage);
                float dSun2 = sampleVolCloud(pos + sunDir * 145.0, uCloudOffset, uCloudCoverage);
                float opticalDepthSun = (dSun1 * 0.65 + dSun2 * 1.15) * (1.25 + uStormIntensity * 1.4);
                float beer = exp(-opticalDepthSun * 1.6);
                float powder = 1.0 - exp(-dens * 2.2);
                float sunEnergy = mix(beer, beer * (0.5 + 0.9 * powder), 0.5);

                float hNorm = clamp((pos.y - yMin) / (yMax - yMin), 0.0, 1.0);
                vec3 scatter = ambCloudCol * mix(0.55, 1.15, hNorm)
                             + sunLightCol * sunEnergy * (0.45 + 0.85 * clamp(phase, 0.0, 2.2));

                // Internal thunderstorm sheet lightning glow inside cloud deck
                if (uLightningFlash > 0.01) {
                  float lDist = length(normalize(pos) - normalize(uLightningPos));
                  float lGlow = exp(-lDist * 3.8) * uLightningFlash;
                  scatter += vec3(0.72, 0.84, 1.0) * lGlow * 2.6;
                }

                float alpha = 1.0 - exp(-dens * stepSize * 0.016);
                lightAccum += transmittance * scatter * alpha;
                transmittance *= (1.0 - alpha);
                if (transmittance < 0.03) break;
              }
              t += stepSize;
            }

            // Blend volumetric clouds cleanly into distant horizon sky haze
            vec3 horizonHaze = b_evalSkyRadiance(normalize(vec3(rd.x, 0.04, rd.z)), sunDir, uCloudCoverage, uStormIntensity, uLightningFlash);
            float distFog = 1.0 - exp(-tStart * 0.00022);
            vec3 cloudFinal = mix(lightAccum + col * transmittance, mix(col, horizonHaze, 0.55), distFog * (1.0 - transmittance));
            col = cloudFinal;
          }

          // Distant hazy volcanic tropical islands on the far sea horizon (pure visual depth!)
          if (rd.z > 0.15 && rd.y > -0.005 && rd.y < 0.065) {
            float az = atan(rd.x, rd.z);
            float island1 = exp(-pow((az - 0.52) / 0.13, 2.0)) * (0.026 + 0.011 * b_vnoise(vec2(az * 24.0, 1.3)));
            float island2 = exp(-pow((az + 0.72) / 0.18, 2.0)) * (0.032 + 0.014 * b_vnoise(vec2(az * 19.0, 4.7)));
            float ridge = max(island1, island2);
            float silhouette = smoothstep(ridge + 0.0025, ridge - 0.0025, rd.y) * smoothstep(-0.002, 0.003, rd.y);
            vec3 hazeTint = b_evalSkyRadiance(normalize(vec3(rd.x, 0.04, rd.z)), sunDir, uCloudCoverage, uStormIntensity, uLightningFlash);
            vec3 islandCol = mix(vec3(0.12, 0.18, 0.22) * smoothstep(-0.08, 0.25, sunDir.y), hazeTint, 0.72);
            col = mix(col, islandCol, silhouette * 0.85);
          }

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });

    this.skyMesh = new THREE.Mesh(skyGeo, this.skyMaterial);
    this.skyMesh.frustumCulled = false;
    this.skyMesh.renderOrder = -10;
    scene.add(this.skyMesh);

    // 2. Dynamic Sun Directional Light with crisp 2048x2048 soft shadows across the cove
    this.sunLight = new THREE.DirectionalLight(0xfff5e4, 3.2);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 260;
    const d = 88;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.045;
    scene.add(this.sunLight);
    scene.add(this.sunLight.target);

    // 3. Tropical Sky / Warm Golden Sand Bounce Hemisphere Light
    this.hemiLight = new THREE.HemisphereLight(0x8ec8f5, 0xc8a472, 0.92);
    scene.add(this.hemiLight);

    // 4. Subtle Ocean Bounce / Fill Light from the sea side so palm undersides glow softly
    this.oceanBounce = new THREE.DirectionalLight(0x64d2de, 0.35);
    this.oceanBounce.position.set(0, 12, 85);
    scene.add(this.oceanBounce);
  }

  update(env, cameraPos, dt) {
    // Keep sky dome centered on camera so horizon is infinite
    this.skyMesh.position.copy(cameraPos);

    const sun = computeSunState(env.timeOfDay, env.sunAzimuth);
    this.sharedUniforms.uSunDir.value.set(sun.x, sun.y, sun.z).normalize();

    // Cloud drift along wind vector
    const windRad = (env.windDirection * Math.PI) / 180;
    const wx = Math.sin(windRad);
    const wz = Math.cos(windRad);
    this.sharedUniforms.uWindDir.value.set(wx, wz);
    this.sharedUniforms.uCloudOffset.value.x += wx * env.windSpeed * 0.00042 * dt;
    this.sharedUniforms.uCloudOffset.value.y += wz * env.windSpeed * 0.00042 * dt;

    // Compute dynamic sun & sky lighting colors
    const clearFactor = Math.max(0.14, 1.0 - env.cloudCoverage * 0.58 - env.stormIntensity * 0.42);
    const sunColor = new THREE.Color().setRGB(
      1.0,
      0.95 - sun.goldenFactor * 0.42,
      0.86 - sun.goldenFactor * 0.62
    );
    // Moonlight tint when sun sets below horizon
    const nightFactor = Math.max(0, Math.min(1, (-sun.y + 0.04) / 0.16));

    if (nightFactor > 0.6) {
      sunColor.setRGB(0.52, 0.66, 0.92);
      this.sunLight.position.set(-sun.x * 110, Math.max(-sun.y, 0.32) * 110, -sun.z * 110);
      this.sunLight.intensity = (0.45 * (1.0 - env.stormIntensity * 0.65)) + env.lightningFlash * 3.8;
    } else {
      this.sunLight.position.set(sun.x * 115, Math.max(sun.y, 0.12) * 115, sun.z * 115);
      const baseIntensity = 3.55 * sun.daylight * clearFactor;
      this.sunLight.intensity = baseIntensity + env.lightningFlash * 4.5;
    }
    this.sunLight.target.position.set(0, 0, -6);

    // Flash cool blue-white during lightning strikes
    if (env.lightningFlash > 0.05) {
      sunColor.lerp(new THREE.Color(0xb8d4ff), Math.min(1, env.lightningFlash * 0.85));
    }
    this.sunLight.color.copy(sunColor);
    this.sharedUniforms.uSunColor.value.copy(sunColor);

    // Hemisphere sky + sand bounce light
    const skyTint = new THREE.Color().setRGB(
      0.48 + sun.goldenFactor * 0.38 - env.stormIntensity * 0.25,
      0.72 - sun.goldenFactor * 0.16 - env.stormIntensity * 0.32,
      0.96 - sun.goldenFactor * 0.34 - env.stormIntensity * 0.42
    );
    const groundTint = new THREE.Color().setRGB(
      0.74 + sun.goldenFactor * 0.12 - env.stormIntensity * 0.42,
      0.60 - sun.goldenFactor * 0.14 - env.stormIntensity * 0.36,
      0.40 - sun.goldenFactor * 0.12 - env.stormIntensity * 0.22
    );
    const dayScale = Math.max(0.18, sun.daylight);
    this.hemiLight.color.copy(skyTint);
    this.hemiLight.groundColor.copy(groundTint);
    this.hemiLight.intensity = (1.18 - env.stormIntensity * 0.36) * dayScale + env.lightningFlash * 1.4;

    this.oceanBounce.intensity = 0.56 * sun.daylight * (1.0 - env.stormIntensity * 0.55);
    this.oceanBounce.color.setRGB(
      0.34 + sun.goldenFactor * 0.45,
      0.78 - sun.goldenFactor * 0.25,
      0.86 - sun.goldenFactor * 0.45
    );

    return sun;
  }
}
