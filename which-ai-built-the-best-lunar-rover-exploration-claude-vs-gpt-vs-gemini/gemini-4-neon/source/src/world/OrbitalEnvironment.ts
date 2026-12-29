import * as THREE from 'three';
import { createRng } from '../math/noise';
import { ProceduralTextureLibrary } from '../textures/ProceduralTextures';

/**
 * Creates the orbital space environment:
 * - Procedural HDRI-style PMREM environment map (intense Sun + cool Earthshine + lunar bounce + space black)
 * - Prominent photorealistic Earth rising above the lunar horizon (day/night terminator, oceans, clouds, city lights, Rayleigh limb halo)
 * - Deep black spectral starfield + visible Sun disc & diffraction corona
 * - Physically accurate solar directional light with texel-snapped high-res soft-penumbra shadows
 */
export class OrbitalEnvironment {
  public readonly skyGroup = new THREE.Group();
  public readonly sunLight: THREE.DirectionalLight;
  public readonly earthLight: THREE.DirectionalLight;
  public readonly bounceLight: THREE.HemisphereLight;
  public readonly sunDir = new THREE.Vector3(0.91, 0.32, 0.25).normalize();
  public readonly sunDirUniform = { value: this.sunDir.clone() };
  public readonly earthDir = new THREE.Vector3(0.16, 0.34, -0.925).normalize();

  private earthGroup = new THREE.Group();
  private earthSurfaceMat!: THREE.ShaderMaterial;
  private earthCloudMesh!: THREE.Mesh;
  private earthCloudMat!: THREE.ShaderMaterial;
  private earthHaloMat!: THREE.ShaderMaterial;
  private sunSpriteGroup = new THREE.Group();

  private pmremGenerator: THREE.PMREMGenerator;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;
  private readonly shadowBoxSize = 68;
  private shadowTexelSize = 1;

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    textures: ProceduralTextureLibrary
  ) {
    this.pmremGenerator = new THREE.PMREMGenerator(renderer);
    this.pmremGenerator.compileEquirectangularShader();

    // Intense direct vacuum sunlight (slightly warm-white solar spectrum, calibrated for ACES)
    this.sunLight = new THREE.DirectionalLight(0xfff9f0, 3.55);
    this.sunLight.castShadow = true;
    const maxTex = renderer.capabilities.maxTextureSize || 2048;
    const shadowRes = maxTex >= 4096 ? 4096 : 2048;
    this.sunLight.shadow.mapSize.set(shadowRes, shadowRes);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 290;
    this.sunLight.shadow.camera.left = -this.shadowBoxSize;
    this.sunLight.shadow.camera.right = this.shadowBoxSize;
    this.sunLight.shadow.camera.top = this.shadowBoxSize;
    this.sunLight.shadow.camera.bottom = -this.shadowBoxSize;
    this.sunLight.shadow.bias = -0.00038;
    this.sunLight.shadow.normalBias = 0.032;
    // Subtle penumbra (~0.5° solar angular diameter) while keeping lunar shadow edges crisp
    this.sunLight.shadow.radius = 1.65;
    this.shadowTexelSize = (this.shadowBoxSize * 2) / shadowRes;

    scene.add(this.sunLight);
    scene.add(this.sunLight.target);

    // Subtle cool blue Earthshine fill light from Earth's direction
    this.earthLight = new THREE.DirectionalLight(0x6ba6ff, 0.24);
    this.earthLight.position.copy(this.earthDir).multiplyScalar(200);
    scene.add(this.earthLight);

    // Ultra-low lunar regolith diffuse bounce so deep black shadows stay dramatically stark
    this.bounceLight = new THREE.HemisphereLight(0x060a14, 0x1c1e24, 0.13);
    scene.add(this.bounceLight);

    this.buildStarfield();
    this.buildPhotorealisticEarth(textures);
    this.buildSolarDisc(textures);

    scene.add(this.skyGroup);
    this.setSunAngles(19, 108);
  }

  private buildStarfield(): void {
    const starCount = 4600;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const rng = createRng(19681224); // Apollo 8 Earthrise seed

    const spectralPalette = [
      new THREE.Color(0x9bbcff), // O/B blue-white
      new THREE.Color(0xcad8ff), // A white-blue
      new THREE.Color(0xf8f7ff), // F crisp white
      new THREE.Color(0xfff4d8), // G yellow-white
      new THREE.Color(0xffd2a1), // K warm orange
      new THREE.Color(0xffb580), // M subtle amber
    ];

    const skyRadius = 2100;
    for (let i = 0; i < starCount; i++) {
      // Uniform sphere distribution + subtle Milky Way galactic band bias for 30% of stars
      let dir: THREE.Vector3;
      if (i < starCount * 0.3) {
        const lon = rng() * Math.PI * 2;
        const lat = (rng() - 0.5) * 0.26 + (rng() - 0.5) * 0.16;
        dir = new THREE.Vector3(
          Math.cos(lat) * Math.cos(lon),
          Math.sin(lat),
          Math.cos(lat) * Math.sin(lon)
        );
        // Tilt galactic plane dramatically across the lunar sky
        dir.applyAxisAngle(new THREE.Vector3(0.4, 0.1, 0.9).normalize(), 0.95);
      } else {
        const u = rng() * 2 - 1;
        const theta = rng() * Math.PI * 2;
        const r = Math.sqrt(1 - u * u);
        dir = new THREE.Vector3(r * Math.cos(theta), u, r * Math.sin(theta));
      }

      positions[i * 3] = dir.x * skyRadius;
      positions[i * 3 + 1] = dir.y * skyRadius;
      positions[i * 3 + 2] = dir.z * skyRadius;

      const mag = Math.pow(rng(), 3.2);
      const col = spectralPalette[Math.floor(rng() * spectralPalette.length)];
      const brightness = 0.22 + mag * 1.15;
      colors[i * 3] = col.r * brightness;
      colors[i * 3 + 1] = col.g * brightness;
      colors[i * 3 + 2] = col.b * brightness;
      sizes[i] = 1.1 + mag * 3.1;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      },
      vertexShader: `
        attribute float aSize;
        varying vec3 vColor;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * uPixelRatio;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;
          float core = smoothstep(0.5, 0.05, d);
          gl_FragColor = vec4(vColor * (0.65 + 0.65 * core), core);
        }
      `,
    });

    const stars = new THREE.Points(geom, mat);
    stars.frustumCulled = false;
    stars.name = 'Starfield';
    this.skyGroup.add(stars);
  }

  private buildPhotorealisticEarth(textures: ProceduralTextureLibrary): void {
    // Positioned prominently above the North-Northeast lunar horizon dead ahead at launch!
    const earthDist = 1720;
    const earthRadius = 212; // Iconic Apollo telephoto Earthrise scale above crater rim

    this.earthGroup.position.copy(this.earthDir).multiplyScalar(earthDist);
    // Tilt Earth axis realistically (~23.4°) and face sunlit Africa/Europe/Atlantic toward Moon
    this.earthGroup.rotation.set(0.14, 1.55, -0.32);

    // 1. Earth Surface Sphere (day albedo + ocean specular glint + terminator + night city lights)
    this.earthSurfaceMat = new THREE.ShaderMaterial({
      uniforms: {
        uDayMap: { value: textures.earth.dayMap },
        uNightMap: { value: textures.earth.nightMap },
        uRoughMap: { value: textures.earth.roughnessMap },
        uSunDir: this.sunDirUniform,
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uDayMap;
        uniform sampler2D uNightMap;
        uniform sampler2D uRoughMap;
        uniform vec3 uSunDir;
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 L = normalize(uSunDir);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float ndl = dot(N, L);

          vec3 dayCol = texture2D(uDayMap, vUv).rgb;
          vec3 nightCol = texture2D(uNightMap, vUv).rgb;
          float rough = texture2D(uRoughMap, vUv).r;

          // Smooth planetary terminator with slight atmospheric twilight warmth
          float lit = smoothstep(-0.12, 0.22, ndl);
          float diffuse = max(ndl, 0.0);

          // Ocean specular sun glint
          vec3 H = normalize(L + V);
          float oceanMask = 1.0 - smoothstep(0.25, 0.6, rough);
          float spec = pow(max(dot(N, H), 0.0), 42.0) * oceanMask * lit * 0.85;

          // Subtle Rayleigh atmospheric blue veil across sunlit limb
          float rim = pow(1.0 - max(dot(N, V), 0.0), 2.8);
          vec3 atmoTint = vec3(0.26, 0.56, 1.0) * rim * (0.15 + 0.95 * lit);
          vec3 twilight = vec3(0.85, 0.34, 0.16) * exp(-pow((ndl + 0.02) / 0.12, 2.0)) * 0.24 * rim;

          // Night hemisphere shows faint golden coastal city clusters
          float nightMask = smoothstep(0.08, -0.22, ndl);
          vec3 col = dayCol * (diffuse * 1.48 + 0.015) + vec3(0.95, 0.98, 1.0) * spec;
          col += atmoTint * 0.65 + twilight;
          col += nightCol * nightMask * 0.95;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(earthRadius, 64, 48),
      this.earthSurfaceMat
    );
    earthMesh.name = 'PlanetEarth';
    this.earthGroup.add(earthMesh);

    // 2. Swirling Planetary Cloud Layer
    this.earthCloudMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uCloudMap: { value: textures.earth.cloudsMap },
        uSunDir: this.sunDirUniform,
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          vUv = uv;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uCloudMap;
        uniform vec3 uSunDir;
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          vec4 c = texture2D(uCloudMap, vUv);
          float ndl = dot(normalize(vWorldNormal), normalize(uSunDir));
          float lit = smoothstep(-0.14, 0.28, ndl);
          vec3 col = mix(vec3(0.02, 0.04, 0.08), vec3(1.18, 1.2, 1.24), lit);
          gl_FragColor = vec4(col, c.a * (0.12 + 0.88 * lit));
        }
      `,
    });
    this.earthCloudMesh = new THREE.Mesh(
      new THREE.SphereGeometry(earthRadius * 1.014, 56, 40),
      this.earthCloudMat
    );
    this.earthGroup.add(this.earthCloudMesh);

    // 3. Rayleigh Scattering Atmospheric Halo Outer Limb
    this.earthHaloMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        uSunDir: this.sunDirUniform,
      },
      vertexShader: `
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(uSunDir);
          float rim = pow(clamp(0.68 - dot(-N, V), 0.0, 1.0), 3.4);
          float sunSide = smoothstep(-0.25, 0.45, dot(N, L));
          vec3 glow = vec3(0.30, 0.64, 1.0) * rim * (0.06 + 1.35 * sunSide);
          gl_FragColor = vec4(glow, rim * (0.12 + 0.88 * sunSide));
        }
      `,
    });
    const haloMesh = new THREE.Mesh(
      new THREE.SphereGeometry(earthRadius * 1.095, 48, 36),
      this.earthHaloMat
    );
    this.earthGroup.add(haloMesh);

    this.skyGroup.add(this.earthGroup);
  }

  private buildSolarDisc(textures: ProceduralTextureLibrary): void {
    // Blinding high-HDR solar core + subtle optical diffraction corona
    const coreMat = new THREE.SpriteMaterial({
      map: textures.softGlowSprite,
      color: new THREE.Color(2.6, 2.45, 2.15),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const core = new THREE.Sprite(coreMat);
    core.scale.set(175, 175, 1);
    this.sunSpriteGroup.add(core);

    const coronaMat = new THREE.SpriteMaterial({
      map: textures.softGlowSprite,
      color: new THREE.Color(1.0, 0.92, 0.78),
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const corona = new THREE.Sprite(coronaMat);
    corona.scale.set(520, 520, 1);
    this.sunSpriteGroup.add(corona);

    this.skyGroup.add(this.sunSpriteGroup);
  }

  /**
   * Rebuilds an HDRI-style procedural PMREM environment map matching the current Sun
   * direction, Earthshine lobe, and lunar regolith ground bounce for authentic metallic,
   * glass, and solar panel reflections.
   */
  private rebuildOrbitalHDRI(): void {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x010205);

    // Intense HDR Sun emitter sphere
    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 16, 12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(18, 17, 15.2) })
    );
    sunOrb.position.copy(this.sunDir).multiplyScalar(32);
    envScene.add(sunOrb);

    // Bright sapphire Earthshine reflector sphere
    const earthOrb = new THREE.Mesh(
      new THREE.SphereGeometry(7.2, 16, 12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 1.75, 3.6) })
    );
    earthOrb.position.copy(this.earthDir).multiplyScalar(28);
    envScene.add(earthOrb);

    // Lower hemisphere lunar grey regolith bounce
    const lunarFloor = new THREE.Mesh(
      new THREE.SphereGeometry(40, 24, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(0.32, 0.32, 0.34),
        side: THREE.BackSide,
      })
    );
    envScene.add(lunarFloor);

    const nextEnv = this.pmremGenerator.fromScene(envScene, 0.015);
    if (this.envRenderTarget) {
      this.envRenderTarget.dispose();
    }
    this.envRenderTarget = nextEnv;
    this.scene.environment = nextEnv.texture;
  }

  public setSunAngles(elevationDeg: number, azimuthDeg: number): void {
    const el = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(elevationDeg, 4, 75));
    const az = THREE.MathUtils.degToRad(azimuthDeg);
    this.sunDir.set(
      Math.cos(el) * Math.sin(az),
      Math.sin(el),
      -Math.cos(el) * Math.cos(az)
    ).normalize();
    this.sunDirUniform.value.copy(this.sunDir);
    this.sunSpriteGroup.position.copy(this.sunDir).multiplyScalar(1950);

    // Adjust solar intensity cleanly with elevation without blowing out metallic panels
    this.sunLight.intensity = 3.15 + Math.sin(el) * 1.1;
    this.rebuildOrbitalHDRI();
  }

  /**
   * Keeps the skybox centered on camera (infinite parallax for stars/Earth/Sun) and
   * snaps the directional shadow frustum to texel increments around the rover for shimmer-free
   * razor-sharp lunar shadows.
   */
  public update(cameraPos: THREE.Vector3, roverPos: THREE.Vector3, dt: number): void {
    this.skyGroup.position.copy(cameraPos);
    this.earthCloudMesh.rotation.y += dt * 0.0045;

    // Snap shadow target to shadow-texel grid around rover to eliminate edge crawl
    const snap = this.shadowTexelSize * 8;
    const tx = Math.round(roverPos.x / snap) * snap;
    const ty = Math.round(roverPos.y / snap) * snap;
    const tz = Math.round(roverPos.z / snap) * snap;

    this.sunLight.target.position.set(tx, ty, tz);
    this.sunLight.position.set(
      tx + this.sunDir.x * 135,
      ty + this.sunDir.y * 135,
      tz + this.sunDir.z * 135
    );
    this.sunLight.target.updateMatrixWorld();
  }
}
