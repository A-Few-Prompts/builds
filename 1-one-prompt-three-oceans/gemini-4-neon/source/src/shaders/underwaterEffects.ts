import * as THREE from 'three';

export const GODRAY_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vDepth = -worldPos.y;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const GODRAY_FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
uniform float uOpacity;
uniform float uStormIntensity;

varying vec2 vUv;
varying float vDepth;

void main() {
  float edgeX = sin(vUv.x * 3.14159265);
  edgeX = pow(max(edgeX, 0.0), 1.8);

  // Shimmering caustic curtains moving with wave crests
  float bands =
    0.55 * sin(vUv.x * 19.0 + uTime * 0.95) +
    0.45 * sin(vUv.x * 31.0 - uTime * 1.35 + vUv.y * 2.5);
  bands = smoothstep(-0.2, 0.95, bands);

  float vertFade = smoothstep(0.0, 0.16, vUv.y) * pow(1.0 - vUv.y, 1.35);
  float alpha = edgeX * vertFade * (0.35 + 0.65 * bands) * uOpacity * (1.0 - uStormIntensity * 0.78);

  vec3 col = mix(vec3(0.32, 0.88, 0.95), vec3(0.68, 0.98, 1.0), vUv.y);
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.45));
}
`;

export interface UnderwaterEffectsRig {
  group: THREE.Group;
  godRayMaterial: THREE.ShaderMaterial;
  particles: THREE.Points;
  rain: THREE.LineSegments;
  update: (
    camera: THREE.Camera,
    time: number,
    dt: number,
    underwaterFactor: number,
    sunDir: THREE.Vector3,
    stormIntensity: number,
    windDir: THREE.Vector2,
    windSpeed: number,
  ) => void;
}

export function createUnderwaterAndWeatherEffects(): UnderwaterEffectsRig {
  const group = new THREE.Group();

  // 1. Volumetric underwater sunlit god rays
  const godRayMaterial = new THREE.ShaderMaterial({
    vertexShader: GODRAY_VERTEX_SHADER,
    fragmentShader: GODRAY_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uStormIntensity: { value: 0.2 },
    },
  });

  const godRayGroup = new THREE.Group();
  const rayGeo = new THREE.PlaneGeometry(14, 24, 1, 1);
  for (let i = 0; i < 10; i++) {
    const mesh = new THREE.Mesh(rayGeo, godRayMaterial);
    const angle = (i / 10) * Math.PI * 2;
    const radius = 6 + (i % 3) * 8;
    mesh.position.set(Math.cos(angle) * radius, -11, Math.sin(angle) * radius);
    mesh.rotation.y = angle + (i % 2 === 0 ? 0.4 : -0.4);
    godRayGroup.add(mesh);
  }
  group.add(godRayGroup);

  // 2. Underwater marine snow & rising bubble particles
  const particleCount = 650;
  const pPositions = new Float32Array(particleCount * 3);
  const pSpeeds = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3 + 0] = (Math.random() - 0.5) * 44;
    pPositions[i * 3 + 1] = -Math.random() * 20;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 44;
    pSpeeds[i] = 0.25 + Math.random() * 0.9;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xbef7ff,
    size: 0.14,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  // 3. Storm rain streaks (visible in gale/storm above water)
  const rainCount = 900;
  const rainPositions = new Float32Array(rainCount * 2 * 3);
  const rainSeeds = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainSeeds[i * 3 + 0] = (Math.random() - 0.5) * 76;
    rainSeeds[i * 3 + 1] = Math.random() * 34;
    rainSeeds[i * 3 + 2] = (Math.random() - 0.5) * 76;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xc8e4f6,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  group.add(rain);

  const update = (
    camera: THREE.Camera,
    time: number,
    dt: number,
    underwaterFactor: number,
    sunDir: THREE.Vector3,
    stormIntensity: number,
    windDir: THREE.Vector2,
    windSpeed: number,
  ): void => {
    const camPos = camera.position;

    // God rays follow camera XZ & tilt slightly toward refracted sun angle
    godRayGroup.visible = underwaterFactor > 0.02;
    godRayMaterial.uniforms.uTime.value = time;
    godRayMaterial.uniforms.uStormIntensity.value = stormIntensity;
    godRayMaterial.uniforms.uOpacity.value = underwaterFactor * 0.54;
    if (godRayGroup.visible) {
      godRayGroup.position.set(camPos.x, 0, camPos.z);
      godRayGroup.rotation.z = -sunDir.x * 0.24;
      godRayGroup.rotation.x = sunDir.z * 0.24;
    }

    // Underwater bubbles & marine snow drift upward around camera
    particles.visible = underwaterFactor > 0.02;
    pMat.opacity = underwaterFactor * 0.55;
    if (particles.visible) {
      const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let x = posAttr.getX(i);
        let y = posAttr.getY(i) + pSpeeds[i] * dt;
        let z = posAttr.getZ(i);
        x += Math.sin(time * 1.4 + i) * 0.12 * dt;
        if (y > -0.3) y = -20;
        if (x - camPos.x > 22) x -= 44;
        if (x - camPos.x < -22) x += 44;
        if (z - camPos.z > 22) z -= 44;
        if (z - camPos.z < -22) z += 44;
        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;
    }

    // Storm rain above water
    const rainStrength = Math.max(0, (stormIntensity - 0.36) / 0.64) * (1.0 - underwaterFactor);
    rain.visible = rainStrength > 0.01;
    rainMat.opacity = rainStrength * 0.36;
    if (rain.visible) {
      const posAttr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
      const fallSpeed = 28 + stormIntensity * 14;
      const slantX = windDir.x * (windSpeed * 0.14);
      const slantZ = windDir.y * (windSpeed * 0.14);
      for (let i = 0; i < rainCount; i++) {
        const bx = rainSeeds[i * 3 + 0];
        let by = rainSeeds[i * 3 + 1] - fallSpeed * dt;
        const bz = rainSeeds[i * 3 + 2];
        if (by < -1) by += 34;
        rainSeeds[i * 3 + 1] = by;

        const wx = camPos.x + bx;
        const wy = Math.max(0, camPos.y - 6) + by;
        const wz = camPos.z + bz;

        const idx = i * 2;
        posAttr.setXYZ(idx, wx, wy, wz);
        posAttr.setXYZ(idx + 1, wx + slantX * 0.35, wy - 1.35, wz + slantZ * 0.35);
      }
      posAttr.needsUpdate = true;
    }
  };

  return { group, godRayMaterial, particles, rain, update };
}
