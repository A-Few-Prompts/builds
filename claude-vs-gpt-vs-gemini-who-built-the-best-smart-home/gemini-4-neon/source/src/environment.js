// Atmospheric Sky Dome GLSL Shader, Dynamic Water & Fire Shaders, and Day-Night Lighting Controller

import * as THREE from 'three';

export function createSkyDome() {
  const skyGeo = new THREE.SphereGeometry(140, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#132238') },
      uMidColor: { value: new THREE.Color('#3b4e68') },
      uHorizonColor: { value: new THREE.Color('#e39c67') },
      uSunDir: { value: new THREE.Vector3(0.5, 0.2, 0.8).normalize() },
      uSunColor: { value: new THREE.Color('#ffd39e') },
      uNightFactor: { value: 0.25 },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uNightFactor;
      uniform float uTime;
      varying vec3 vWorldPos;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);

        // Smooth 3-stop atmospheric sky gradient
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
        col = mix(col, uTopColor, smoothstep(0.2, 0.78, h));

        // Warm horizon atmospheric scatter around sun
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        float sunHalo = pow(sunDot, 10.0) * 0.42 * (1.0 - uNightFactor * 0.85);
        float sunDisc = smoothstep(0.9972, 0.9993, sunDot) * (1.0 - uNightFactor * 0.92);
        col += uSunColor * sunHalo;
        col += vec3(1.0, 0.96, 0.88) * sunDisc * 1.4;

        // Subtle moon glow at night (opposite sun)
        vec3 moonDir = normalize(vec3(-uSunDir.x, max(0.28, -uSunDir.y + 0.35), -uSunDir.z));
        float moonDot = max(dot(dir, moonDir), 0.0);
        col += vec3(0.55, 0.68, 0.88) * pow(moonDot, 45.0) * 0.35 * uNightFactor;
        col += vec3(0.88, 0.92, 1.0) * smoothstep(0.9984, 0.9994, moonDot) * 0.95 * uNightFactor;

        // Crisp procedural starfield at night above horizon
        if (uNightFactor > 0.05 && h > 0.06) {
          vec3 grid = floor(dir * 165.0);
          float s = hash(grid);
          if (s > 0.9945) {
            float twinkle = 0.65 + 0.35 * sin(uTime * 2.2 + s * 400.0);
            float starAlpha = smoothstep(0.06, 0.35, h) * uNightFactor * twinkle;
            col += vec3(0.86, 0.91, 1.0) * starAlpha * 1.1;
          }
        }

        // Below horizon subtle dark earth blend
        if (dir.y < 0.0) {
          col = mix(uHorizonColor * 0.42, vec3(0.05, 0.07, 0.09), smoothstep(0.0, -0.22, dir.y));
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(skyGeo, skyMat);
  mesh.renderOrder = -10;
  return { mesh, material: skyMat };
}

export function createPoolWaterMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color('#137a94') },
      uGlowColor: { value: new THREE.Color('#2de2e6') },
      uGlowIntensity: { value: 0.7 },
      uSunDir: { value: new THREE.Vector3(0.4, 0.5, 0.7).normalize() },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float w1 = sin(pos.x * 2.4 + uTime * 2.0) * 0.014;
        float w2 = cos(pos.y * 3.1 - uTime * 1.6) * 0.012;
        pos.z += w1 + w2;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uBaseColor;
      uniform vec3 uGlowColor;
      uniform float uGlowIntensity;
      uniform vec3 uSunDir;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vUv * 11.0;
        float r1 = sin(p.x + uTime * 1.7 + sin(p.y * 1.3 - uTime));
        float r2 = cos(p.y * 1.4 - uTime * 1.4 + cos(p.x * 1.1 + uTime * 0.8));
        float caustic = smoothstep(0.42, 0.98, (r1 * r2) * 0.5 + 0.5);

        vec3 col = mix(uBaseColor * 0.65, uBaseColor * 1.15, caustic * 0.6);
        // Underwater LED glow distribution along pool interior
        float ledDist = smoothstep(0.55, 0.0, abs(vUv.y - 0.5)) * 0.7 + 0.3;
        col += uGlowColor * uGlowIntensity * (0.38 + caustic * 0.55) * ledDist;

        // Subtle Fresnel / sky specular shimmer
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 n = normalize(vec3(r1 * 0.08, 1.0, r2 * 0.08));
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);
        vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(n, halfVec), 0.0), 48.0) * 0.55;
        col += vec3(0.85, 0.94, 1.0) * (fresnel * 0.35 + spec);

        gl_FragColor = vec4(col, 0.84);
      }
    `,
  });
}

export function createFireMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uActive: { value: 1.0 },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float sway = sin(uTime * 6.5 + pos.x * 8.0 + uv.y * 4.0) * 0.04 * uv.y;
        pos.x += sway;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uActive;
      varying vec2 vUv;
      void main() {
        if (uActive < 0.01) discard;
        float x = vUv.x;
        float y = vUv.y;
        float wave = sin(x * 16.0 + uTime * 5.2) * 0.14 + cos(x * 26.0 - uTime * 7.8) * 0.08;
        float edge = sin(x * 3.14159);
        float flameHeight = (0.58 + wave) * smoothstep(0.0, 0.18, edge);
        float shape = smoothstep(flameHeight + 0.18, flameHeight - 0.25, y);
        float core = smoothstep(flameHeight * 0.62, 0.0, y);

        vec3 outer = vec3(1.0, 0.28, 0.04);
        vec3 mid = vec3(1.0, 0.66, 0.12);
        vec3 inner = vec3(1.0, 0.94, 0.72);
        vec3 col = mix(outer, mid, smoothstep(0.1, 0.7, shape));
        col = mix(col, inner, core * 0.8);

        float alpha = shape * smoothstep(0.0, 0.12, y) * edge * uActive;
        gl_FragColor = vec4(col * 1.35, alpha);
      }
    `,
  });
}

// Smoothly interpolates sky palette, sun/moon position, fog & ambient lights for any 0..24 hour
export function updateDayNightEnvironment(timeOfDay, skyMat, sunLight, hemiLight, ambientLight, scene, waterMat) {
  const t = ((timeOfDay % 24) + 24) % 24;

  // Sun angle: rises at 6:00, zenith at 12:30, sets at 19:00
  const sunAngle = ((t - 6.0) / 13.0) * Math.PI;
  const sunElev = Math.sin(sunAngle); // -1..+1
  const sunAzim = Math.cos(sunAngle);

  const isDay = t >= 5.5 && t <= 19.8;
  const elevClamped = isDay ? Math.max(-0.08, sunElev) : -0.35;

  const sunDir = new THREE.Vector3(
    -sunAzim * 26,
    Math.max(4.5, elevClamped * 28 + 3.0),
    16 + (1 - Math.abs(sunAzim)) * 6
  );

  // Keyframe atmospheric palettes (Hour -> top, mid, horizon, sunColor, sunInt, hemiSky, hemiGnd, hemiInt, fogColor, nightFactor)
  const stops = [
    { h: 0.0,  top: '#070d1d', mid: '#12203a', hor: '#223352', sun: '#8cb4e6', sInt: 0.34, hSky: '#24385c', hGnd: '#121620', hInt: 0.42, fog: '#142034', night: 1.0 },
    { h: 5.2,  top: '#0c162d', mid: '#21304f', hor: '#474c66', sun: '#a8bce3', sInt: 0.38, hSky: '#324262', hGnd: '#181c26', hInt: 0.45, fog: '#202b40', night: 0.85 },
    { h: 6.4,  top: '#244575', mid: '#8b6e82', hor: '#f4a16a', sun: '#ffb878', sInt: 1.45, hSky: '#dba68d', hGnd: '#4a403a', hInt: 0.68, fog: '#8f7470', night: 0.18 },
    { h: 8.5,  top: '#2c71ba', mid: '#70abdf', hor: '#cde3f3', sun: '#fff3da', sInt: 2.45, hSky: '#b0d4f5', hGnd: '#625e54', hInt: 0.88, fog: '#bad2e5', night: 0.0 },
    { h: 12.5, top: '#2269bd', mid: '#63a5e0', hor: '#d4e8f7', sun: '#fffaf0', sInt: 2.80, hSky: '#cbe5ff', hGnd: '#6f6b60', hInt: 0.96, fog: '#cbe0f0', night: 0.0 },
    { h: 16.5, top: '#2763ae', mid: '#74a0cc', hor: '#e4cfa9', sun: '#ffe6b8', sInt: 2.30, hSky: '#c2d5e5', hGnd: '#62574a', hInt: 0.85, fog: '#bdc0c6', night: 0.0 },
    { h: 18.2, top: '#172e54', mid: '#5c5577', hor: '#ee9456', sun: '#ffb06a', sInt: 1.65, hSky: '#a88992', hGnd: '#3f3531', hInt: 0.66, fog: '#5b5060', night: 0.18 },
    { h: 19.3, top: '#0e1932', mid: '#2c3254', hor: '#7d535c', sun: '#d48768', sInt: 0.64, hSky: '#434668', hGnd: '#201e26', hInt: 0.48, fog: '#2b2d42', night: 0.68 },
    { h: 20.6, top: '#070e1f', mid: '#13213c', hor: '#243554', sun: '#8cb4e6', sInt: 0.36, hSky: '#263a60', hGnd: '#131722', hInt: 0.44, fog: '#162238', night: 1.0 },
    { h: 24.0, top: '#070d1d', mid: '#12203a', hor: '#223352', sun: '#8cb4e6', sInt: 0.34, hSky: '#24385c', hGnd: '#121620', hInt: 0.42, fog: '#142034', night: 1.0 },
  ];

  let a = stops[0];
  let b = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (t >= stops[i].h && t <= stops[i + 1].h) {
      a = stops[i];
      b = stops[i + 1];
      break;
    }
  }
  const f = a.h === b.h ? 0 : (t - a.h) / (b.h - a.h);
  const smooth = f * f * (3 - 2 * f);

  const lerpCol = (c1, c2) => new THREE.Color(c1).lerp(new THREE.Color(c2), smooth);
  const lerpNum = (n1, n2) => n1 + (n2 - n1) * smooth;

  skyMat.uniforms.uTopColor.value.copy(lerpCol(a.top, b.top));
  skyMat.uniforms.uMidColor.value.copy(lerpCol(a.mid, b.mid));
  skyMat.uniforms.uHorizonColor.value.copy(lerpCol(a.hor, b.hor));
  skyMat.uniforms.uSunColor.value.copy(lerpCol(a.sun, b.sun));
  skyMat.uniforms.uNightFactor.value = lerpNum(a.night, b.night);

  const skySunDir = new THREE.Vector3(-sunAzim * 0.85, Math.max(-0.08, sunElev), -0.45).normalize();
  skyMat.uniforms.uSunDir.value.copy(skySunDir);

  if (skyMat.uniforms.uNightFactor.value > 0.78) {
    // Moonlight direction from upper-left rear for dramatic crisp shadows at night
    sunLight.position.set(-16, 22, -14);
  } else {
    sunLight.position.copy(sunDir);
  }
  sunLight.color.copy(lerpCol(a.sun, b.sun));
  sunLight.intensity = lerpNum(a.sInt, b.sInt);

  hemiLight.color.copy(lerpCol(a.hSky, b.hSky));
  hemiLight.groundColor.copy(lerpCol(a.hGnd, b.hGnd));
  hemiLight.intensity = lerpNum(a.hInt, b.hInt);

  ambientLight.intensity = lerpNum(0.18, 0.28) * (1 - skyMat.uniforms.uNightFactor.value * 0.35);

  const fogCol = lerpCol(a.fog, b.fog);
  if (scene.fog) scene.fog.color.copy(fogCol);
  scene.background = fogCol;

  if (waterMat) {
    waterMat.uniforms.uSunDir.value.copy(skySunDir);
  }

  return {
    nightFactor: skyMat.uniforms.uNightFactor.value,
    sunElev,
  };
}
