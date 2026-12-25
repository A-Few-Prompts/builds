import * as THREE from 'three';
import { createGroundTextures } from './materials.js';

/**
 * Builds the cinematic golden-hour architectural test-site environment:
 *  - Custom procedural GLSL atmospheric sky dome with crisp sun disc & horizon scattering
 *  - Matching PMREM environment map for realistic steel & curtain-glass reflections
 *  - Sun directional shadow rig + sky/ground hemisphere fill + subtle rim backlight
 *  - Concrete structural engineering testing apron with metric grid & safety hazard border
 *  - Distant atmospheric architectural city silhouette ring for realistic spatial scale
 */
export function buildEnvironment(scene, renderer) {
  const sunDir = new THREE.Vector3(0.62, 0.56, 0.55).normalize();

  // 1. Procedural GLSL Sky Dome
  const skyGeo = new THREE.SphereGeometry(220, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      uSunDir: { value: sunDir },
      uZenith: { value: new THREE.Color(0x1f4e82) },
      uMidSky: { value: new THREE.Color(0x6398c4) },
      uHorizon: { value: new THREE.Color(0xdfd6c7) },
      uGround: { value: new THREE.Color(0x4b4e54) },
      uSunColor: { value: new THREE.Color(0xfff1d6) },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      uniform vec3 uZenith;
      uniform vec3 uMidSky;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      uniform vec3 uSunColor;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float h = d.y;
        vec3 col;
        if (h >= 0.0) {
          float t1 = pow(clamp(h, 0.0, 1.0), 0.45);
          float t2 = pow(clamp(h, 0.0, 1.0), 1.35);
          col = mix(uHorizon, uMidSky, t1);
          col = mix(col, uZenith, t2);

          // Subtle wispy architectural high-altitude clouds
          vec2 uv = d.xz / (h + 0.28) * 1.4;
          float c = noise(uv) * 0.6 + noise(uv * 2.3 + 4.1) * 0.4;
          float cloudMask = smoothstep(0.56, 0.84, c) * smoothstep(0.04, 0.28, h) * (1.0 - smoothstep(0.55, 0.95, h));
          col = mix(col, vec3(0.98, 0.96, 0.93), cloudMask * 0.34);
        } else {
          col = mix(uHorizon * 0.85, uGround, clamp(-h * 3.5, 0.0, 1.0));
        }

        // Solar glow & crisp sun disc
        float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunDot, 12.0) * 0.24;
        col += uSunColor * pow(sunDot, 180.0) * 1.1;
        col += vec3(1.0, 0.97, 0.9) * smoothstep(0.9988, 0.9996, sunDot) * 2.2;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // Subtle atmospheric distance fog blending test site horizon cleanly
  scene.fog = new THREE.FogExp2(0xc9d0d6, 0.0056);

  // 2. Procedural PMREM Environment Map from our sky dome so steel & glass catch real reflections!
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const envSky = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), skyMat);
  envScene.add(envSky);
  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.85;
  pmrem.dispose();

  // 3. Cinematic Architectural Lighting Rig
  const sunLight = new THREE.DirectionalLight(0xfff2dc, 2.85);
  sunLight.position.copy(sunDir).multiplyScalar(42);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 6;
  sunLight.shadow.camera.far = 110;
  const d = 26;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.032;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0x9bc4e8, 0x695f54, 0.88);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xa3c8ef, 0.65);
  rimLight.position.set(-28, 18, -24);
  scene.add(rimLight);

  // 4. Concrete Engineering Test Site Ground Plaza
  const { map: groundMap, normalMap: groundNormal } = createGroundTextures();
  const groundGeo = new THREE.PlaneGeometry(192, 192);
  groundGeo.rotateX(-Math.PI / 2);
  const groundMat = new THREE.MeshStandardMaterial({
    map: groundMap,
    normalMap: groundNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.90,
    metalness: 0.05,
    color: 0xcbd0d4,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.receiveShadow = true;
  ground.name = 'ground_plane';
  scene.add(ground);

  // Subtle recessed architectural testing pad border + yellow/charcoal safety hazard framing
  const padGroup = new THREE.Group();
  const padW = 26;
  const padD = 20;
  const stripeCanvas = document.createElement('canvas');
  stripeCanvas.width = 256;
  stripeCanvas.height = 32;
  const sctx = stripeCanvas.getContext('2d');
  sctx.fillStyle = '#25292e';
  sctx.fillRect(0, 0, 256, 32);
  sctx.fillStyle = '#d49a2a';
  for (let x = -32; x < 288; x += 32) {
    sctx.beginPath();
    sctx.moveTo(x, 0);
    sctx.lineTo(x + 16, 0);
    sctx.lineTo(x + 32, 32);
    sctx.lineTo(x + 16, 32);
    sctx.closePath();
    sctx.fill();
  }
  const stripeTex = new THREE.CanvasTexture(stripeCanvas);
  stripeTex.wrapS = stripeTex.wrapT = THREE.RepeatWrapping;
  stripeTex.repeat.set(8, 1);
  stripeTex.colorSpace = THREE.SRGBColorSpace;

  const stripMat = new THREE.MeshStandardMaterial({
    map: stripeTex,
    roughness: 0.78,
    metalness: 0.1,
  });

  const makeStrip = (w, h, x, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, h), stripMat);
    m.position.set(x, 0.015, z);
    m.receiveShadow = true;
    padGroup.add(m);
  };
  makeStrip(padW, 0.36, 0, -padD * 0.5);
  makeStrip(padW, 0.36, 0, padD * 0.5);
  makeStrip(0.36, padD, -padW * 0.5, 0);
  makeStrip(0.36, padD, padW * 0.5, 0);

  // Corner steel safety bollards around testing perimeter
  const bollardGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.95, 10);
  const bollardMat = new THREE.MeshStandardMaterial({
    color: 0xd99b26,
    roughness: 0.42,
    metalness: 0.55,
  });
  const bollardCapGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.14, 10);
  const bollardCapMat = new THREE.MeshStandardMaterial({
    color: 0x22262b,
    roughness: 0.5,
    metalness: 0.7,
  });

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (const offset of [0, 3.2]) {
        const bx = sx * (padW * 0.5 + 0.55);
        const bz = sz * (padD * 0.5 + 0.55 - offset);
        const b = new THREE.Mesh(bollardGeo, bollardMat);
        b.position.set(bx, 0.475, bz);
        b.castShadow = true;
        b.receiveShadow = true;
        padGroup.add(b);

        const cap = new THREE.Mesh(bollardCapGeo, bollardCapMat);
        cap.position.set(bx, 0.88, bz);
        padGroup.add(cap);
      }
    }
  }
  scene.add(padGroup);

  // 5. Distant Architectural Skyline Ring (atmospheric spatial depth, low draw cost!)
  const cityMat = new THREE.MeshStandardMaterial({
    color: 0x8996a4,
    roughness: 0.92,
    metalness: 0.08,
  });
  const cityCount = 46;
  const cityInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cityMat, cityCount);
  const dummy = new THREE.Object3D();
  let seed = 777;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < cityCount; i++) {
    const angle = (i / cityCount) * Math.PI * 2 + (rand() - 0.5) * 0.12;
    const radius = 64 + rand() * 32;
    const w = 7 + rand() * 14;
    const d2 = 7 + rand() * 14;
    const h = 10 + rand() * 34;
    dummy.position.set(Math.cos(angle) * radius, h * 0.5 - 0.1, Math.sin(angle) * radius);
    dummy.rotation.y = rand() * Math.PI;
    dummy.scale.set(w, h, d2);
    dummy.updateMatrix();
    cityInst.setMatrixAt(i, dummy.matrix);
  }
  cityInst.instanceMatrix.needsUpdate = true;
  scene.add(cityInst);

  return { sunLight, hemiLight, ground, skyDome };
}
