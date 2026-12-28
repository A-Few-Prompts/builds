import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { clamp } from '../utils/noise';

const CinematicGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uExposure: { value: 1.04 },
    uWarmth: { value: 0.0 },
    uNightTint: { value: 0.0 },
    uFrostVignette: { value: 0.0 },
    uTime: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uExposure;
    uniform float uWarmth;
    uniform float uNightTint;
    uniform float uFrostVignette;
    uniform float uTime;
    varying vec2 vUv;

    vec3 acesFilm(vec3 x) {
      float a = 2.51;
      float b = 0.03;
      float c = 2.43;
      float d = 0.59;
      float e = 0.14;
      return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
    }

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    void main() {
      vec3 col = texture2D(tDiffuse, vUv).rgb * uExposure;

      // Subtle atmospheric color grade: crisp arctic blue shadows, warm golden alpenglow highlights
      vec3 gradeTint = mix(vec3(0.97, 1.0, 1.04), vec3(1.07, 0.99, 0.92), uWarmth);
      gradeTint = mix(gradeTint, vec3(0.86, 0.93, 1.08), uNightTint * 0.55);
      col *= gradeTint;

      // Filmic ACES tonemap preserving bright sparkling snow highlights without washing out
      col = acesFilm(col);

      // Gentle cinematic vignette
      vec2 centered = vUv - 0.5;
      float rad = dot(centered, centered);
      float vig = 1.0 - rad * (0.42 + uNightTint * 0.22);
      col *= clamp(vig, 0.55, 1.0);

      // Subtle crystalline cold-wind frost edge shimmer during freezing blizzards
      if (uFrostVignette > 0.01) {
        float edge = smoothstep(0.18, 0.52, rad);
        float crystal = 0.72 + 0.28 * hash(floor(vUv * 180.0));
        col = mix(col, vec3(0.82, 0.91, 0.99) * crystal, edge * uFrostVignette * 0.36);
      }

      // Linear -> sRGB display encoding
      col = pow(col, vec3(1.0 / 2.2));
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export class CinematicPostProcessing {
  private readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;
  private readonly gradePass: ShaderPass;
  private enabled = true;

  constructor(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    width: number,
    height: number
  ) {
    const rt = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      samples: renderer.capabilities.isWebGL2 ? 4 : 0,
    });
    this.composer = new EffectComposer(renderer, rt);

    const renderPass = new RenderPass(scene, camera);
    this.composer.addPass(renderPass);

    // Threshold tuned above 0.92 so only sparkling ice glints, sun/moon glow & cabin windows bloom!
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.34, 0.52, 0.92);
    this.composer.addPass(this.bloomPass);

    this.gradePass = new ShaderPass(CinematicGradeShader);
    this.composer.addPass(this.gradePass);
  }

  public setQuality(bloomEnabled: boolean, width: number, height: number, pixelRatio: number): void {
    this.enabled = bloomEnabled;
    this.bloomPass.enabled = bloomEnabled;
    this.composer.setPixelRatio(pixelRatio);
    this.composer.setSize(width, height);
    this.bloomPass.setSize(width, height);
  }

  public resize(width: number, height: number, pixelRatio: number): void {
    this.composer.setPixelRatio(pixelRatio);
    this.composer.setSize(width, height);
    this.bloomPass.setSize(width, height);
  }

  public render(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    time: number,
    sunsetFactor: number,
    nightFactor: number,
    temperature: number,
    effectiveWindSpeed: number,
    snowfallIntensity: number
  ): void {
    if (!this.enabled) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.render(scene, camera);
      return;
    }

    renderer.toneMapping = THREE.NoToneMapping;
    this.bloomPass.strength = 0.28 + nightFactor * 0.24 + sunsetFactor * 0.14;
    this.gradePass.uniforms.uTime.value = time;
    this.gradePass.uniforms.uWarmth.value = clamp(sunsetFactor * 0.85, 0, 1);
    this.gradePass.uniforms.uNightTint.value = clamp(nightFactor, 0, 1);
    this.gradePass.uniforms.uExposure.value = 1.05 + nightFactor * 0.14;
    const coldWind =
      clamp((-temperature - 10) / 15, 0, 1) * clamp((effectiveWindSpeed - 12) / 16, 0, 1) * (0.4 + snowfallIntensity * 0.6);
    this.gradePass.uniforms.uFrostVignette.value = clamp(coldWind, 0, 1);

    this.composer.render();
  }

  public dispose(): void {
    this.composer.dispose();
  }
}
