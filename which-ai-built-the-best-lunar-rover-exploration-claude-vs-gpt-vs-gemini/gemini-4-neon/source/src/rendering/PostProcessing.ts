import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

/**
 * Custom HDR cinematic post-processing pipeline for photorealistic lunar rendering:
 * 1. HDR HalfFloat Scene Render
 * 2. Speed-dependent Motion Blur with Rover Foreground Mask (keeps the rover 100% razor-sharp!)
 * 3. Subtle Unreal Bloom (intense solar highlights, Earth limb, headlights, laser, beacons)
 * 4. Fitted ACES Filmic Tone Mapping + realistic lunar contrast + Vignette + Cinematic Film Grain
 */
export class LunarPostProcessing {
  public readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;
  private readonly motionBlurPass: ShaderPass;
  private readonly finalPass: ShaderPass;

  // Half-resolution silhouette mask render target protecting the rover from motion blur
  private readonly roverMaskTarget: THREE.WebGLRenderTarget;
  private readonly roverMaskMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  private readonly blackColor = new THREE.Color(0x000000);

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    private readonly camera: THREE.PerspectiveCamera,
    private readonly roverRoot: THREE.Object3D
  ) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const pr = Math.min(window.devicePixelRatio, 2);

    const hdrTarget = new THREE.WebGLRenderTarget(Math.floor(w * pr), Math.floor(h * pr), {
      type: THREE.HalfFloatType,
      samples: 2,
    });

    this.roverMaskTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor((w * pr) / 2)),
      Math.max(1, Math.floor((h * pr) / 2)),
      { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }
    );

    this.composer = new EffectComposer(renderer, hdrTarget);

    // 1. Main scene pass
    const renderPass = new RenderPass(scene, camera);
    this.composer.addPass(renderPass);

    // 2. Speed-dependent Motion Blur pass that keeps the rover crisp and unblurred
    this.motionBlurPass = new ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
        tRoverMask: { value: this.roverMaskTarget.texture },
        uBlurAmount: { value: 0.0 },
        uCenter: { value: new THREE.Vector2(0.5, 0.5) },
        uLateralShift: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform sampler2D tRoverMask;
        uniform float uBlurAmount;
        uniform vec2 uCenter;
        uniform float uLateralShift;
        varying vec2 vUv;

        void main() {
          vec4 base = texture2D(tDiffuse, vUv);
          if (uBlurAmount < 0.002) {
            gl_FragColor = base;
            return;
          }

          // Sample dilated rover mask so rover edges stay razor-sharp without background smear bleed
          vec2 px = vec2(0.004, 0.007);
          float m0 = texture2D(tRoverMask, vUv).r;
          float m1 = texture2D(tRoverMask, vUv + vec2(px.x, 0.0)).r;
          float m2 = texture2D(tRoverMask, vUv - vec2(px.x, 0.0)).r;
          float m3 = texture2D(tRoverMask, vUv + vec2(0.0, px.y)).r;
          float m4 = texture2D(tRoverMask, vUv - vec2(0.0, px.y)).r;
          float roverProtect = max(m0, max(max(m1, m2), max(m3, m4)));

          if (roverProtect > 0.45) {
            gl_FragColor = base;
            return;
          }

          // Velocity-aligned radial + yaw streak vector away from vanishing point
          vec2 dir = (vUv - uCenter) + vec2(uLateralShift * 0.25, 0.0);
          float edgeWeight = smoothstep(0.10, 0.78, length(vUv - uCenter));
          vec2 stepVec = dir * uBlurAmount * (0.28 + 0.72 * edgeWeight) * 0.042;

          vec4 acc = base;
          float weightSum = 1.0;
          const int SAMPLES = 8;
          for (int i = 1; i <= SAMPLES; i++) {
            float fi = float(i) / float(SAMPLES);
            vec2 suv = clamp(vUv - stepVec * fi, vec2(0.001), vec2(0.999));
            // Never pull bright rover pixels into adjacent blurred ground pixels
            float sampleIsRover = texture2D(tRoverMask, suv).r;
            float w = (1.0 - fi * 0.65) * (1.0 - sampleIsRover);
            acc += texture2D(tDiffuse, suv) * w;
            weightSum += w;
          }

          vec4 blurred = acc / weightSum;
          gl_FragColor = mix(blurred, base, smoothstep(0.05, 0.45, roverProtect));
        }
      `,
    });
    this.composer.addPass(this.motionBlurPass);

    // 3. Subtle HDR-only Bloom (high threshold 1.75 catches Sun, beacons, headlights & laser without blowing out rover panels!)
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.24, 0.42, 1.75);
    this.composer.addPass(this.bloomPass);

    // 4. Fitted ACES Filmic Tone Mapping + Lunar Contrast + Vignette + Film Grain
    this.finalPass = new ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
        uExposure: { value: 1.08 },
        uGrainStrength: { value: 0.25 },
        uVignette: { value: 0.34 },
        uTime: { value: 0.0 },
        uImpactShake: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float uExposure;
        uniform float uGrainStrength;
        uniform float uVignette;
        uniform float uTime;
        uniform float uImpactShake;
        varying vec2 vUv;

        // Fitted ACES Filmic Tone Mapping (Narkowicz 2015)
        vec3 ACESFilm(vec3 x) {
          float a = 2.51;
          float b = 0.03;
          float c = 2.43;
          float d = 0.59;
          float e = 0.14;
          return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
        }

        float hash12(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }

        void main() {
          // Subtle radial lens chromatic dispersion on screen edges + impact boost
          vec2 fromCenter = vUv - 0.5;
          float r2 = dot(fromCenter, fromCenter);
          float ca = (0.0012 + uImpactShake * 0.0065) * r2;
          vec3 hdr;
          hdr.r = texture2D(tDiffuse, vUv + fromCenter * ca).r;
          hdr.g = texture2D(tDiffuse, vUv).g;
          hdr.b = texture2D(tDiffuse, vUv - fromCenter * ca).b;

          // Apply exposure & ACES Filmic Tone Mapping
          vec3 col = ACESFilm(max(hdr, vec3(0.0)) * uExposure);

          // Authentic high-contrast lunar grading: keep vacuum shadows deep pure black
          col = pow(col, vec3(1.03));
          // Slight sRGB encoding since EffectComposer outputs directly to screen
          col = pow(col, vec3(1.0 / 2.2));

          // Subtle cinematic optical vignette
          float vig = 1.0 - smoothstep(0.32, 0.96, length(fromCenter) * 1.28) * uVignette;
          col *= vig;

          // Subtle animated photographic 35mm film grain (stronger in midtones, quiet in pure vacuum black)
          float luma = dot(col, vec3(0.299, 0.587, 0.114));
          float grain = (hash12(gl_FragCoord.xy + fract(uTime * 17.3) * 100.0) - 0.5) * 0.075 * uGrainStrength;
          col += grain * smoothstep(0.015, 0.22, luma);

          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
      `,
    });
    this.composer.addPass(this.finalPass);
  }

  public resize(width: number, height: number): void {
    const pr = Math.min(window.devicePixelRatio, 2);
    this.composer.setPixelRatio(pr);
    this.composer.setSize(width, height);
    this.bloomPass.setSize(width, height);
    this.roverMaskTarget.setSize(
      Math.max(1, Math.floor((width * pr) / 2)),
      Math.max(1, Math.floor((height * pr) / 2))
    );
  }

  public render(params: {
    time: number;
    roverSpeedMs: number;
    lateralTurnRate: number;
    motionBlurSetting: number;
    bloomStrength: number;
    exposure: number;
    filmGrain: number;
    impactShake: number;
    roverScreenCenter: THREE.Vector2;
    keepRoverSharp: boolean;
  }): void {
    const speedFactor = THREE.MathUtils.clamp((params.roverSpeedMs - 3.5) / 18.0, 0, 1);
    const blurAmt = speedFactor * params.motionBlurSetting;

    this.motionBlurPass.uniforms.uBlurAmount.value = blurAmt;
    this.motionBlurPass.uniforms.uCenter.value.copy(params.roverScreenCenter);
    this.motionBlurPass.uniforms.uLateralShift.value = THREE.MathUtils.clamp(
      params.lateralTurnRate * 0.4,
      -1,
      1
    );

    // Render lightweight rover silhouette mask only when motion blur is active & rover is visible
    if (blurAmt >= 0.002 && params.keepRoverSharp) {
      const savedVis: boolean[] = [];
      for (let i = 0; i < this.scene.children.length; i++) {
        const ch = this.scene.children[i];
        savedVis.push(ch.visible);
        ch.visible = ch === this.roverRoot;
      }
      const prevOverride = this.scene.overrideMaterial;
      const prevBg = this.scene.background;
      this.scene.overrideMaterial = this.roverMaskMat;
      this.scene.background = this.blackColor;

      this.renderer.setRenderTarget(this.roverMaskTarget);
      this.renderer.clear();
      this.renderer.render(this.scene, this.camera);
      this.renderer.setRenderTarget(null);

      this.scene.overrideMaterial = prevOverride;
      this.scene.background = prevBg;
      for (let i = 0; i < this.scene.children.length; i++) {
        this.scene.children[i].visible = savedVis[i];
      }
    } else if (blurAmt >= 0.002 && !params.keepRoverSharp) {
      // Clear mask to black in cockpit mode so full windshield view blurs smoothly
      this.renderer.setRenderTarget(this.roverMaskTarget);
      this.renderer.setClearColor(0x000000, 1);
      this.renderer.clear();
      this.renderer.setRenderTarget(null);
    }

    this.bloomPass.strength = params.bloomStrength;
    this.finalPass.uniforms.uExposure.value = params.exposure;
    this.finalPass.uniforms.uGrainStrength.value = params.filmGrain;
    this.finalPass.uniforms.uTime.value = params.time;
    this.finalPass.uniforms.uImpactShake.value = params.impactShake;

    this.composer.render();
  }
}
