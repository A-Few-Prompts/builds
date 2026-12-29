import * as THREE from 'three';

/**
 * Injects physically inspired Subsurface Scattering (SSS) into a MeshStandardMaterial
 * for translucent protective equipment covers, inflatable habitat domes, polycarbonate
 * shrouds, and glowing crystalline mineral samples.
 */
export function applySubsurfaceScattering(
  material: THREE.MeshStandardMaterial,
  options: {
    sssColor?: THREE.ColorRepresentation;
    thickness?: number;
    power?: number;
    distortion?: number;
    ambient?: number;
    sunDirUniform: { value: THREE.Vector3 };
  }
): void {
  const sssColor = new THREE.Color(options.sssColor ?? 0xffc882);
  const thickness = options.thickness ?? 0.65;
  const power = options.power ?? 2.8;
  const distortion = options.distortion ?? 0.42;
  const ambient = options.ambient ?? 0.14;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = options.sunDirUniform;
    shader.uniforms.uSssColor = { value: sssColor };
    shader.uniforms.uSssParams = {
      value: new THREE.Vector4(thickness, power, distortion, ambient),
    };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vSssWorldPos;
         varying vec3 vSssWorldNormal;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vec4 sssWp = vec4(transformed, 1.0);
         #ifdef USE_INSTANCING
           sssWp = instanceMatrix * sssWp;
         #endif
         sssWp = modelMatrix * sssWp;
         vSssWorldPos = sssWp.xyz;
         vSssWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform vec3 uSunDir;
         uniform vec3 uSssColor;
         uniform vec4 uSssParams;
         varying vec3 vSssWorldPos;
         varying vec3 vSssWorldNormal;`
      )
      .replace(
        '#include <dithering_fragment>',
        `{
           vec3 N = normalize(vSssWorldNormal);
           vec3 V = normalize(cameraPosition - vSssWorldPos);
           vec3 L = normalize(uSunDir);
           // Backlit transmission + wrap scattering through translucent shell
           vec3 H = normalize(L + N * uSssParams.z);
           float backScatter = pow(clamp(dot(V, -H), 0.0, 1.0), uSssParams.y);
           float wrap = clamp((dot(N, L) + 0.55) / 1.55, 0.0, 1.0);
           float fresnel = pow(1.0 - abs(dot(N, V)), 2.2);
           float sssAmount = (backScatter * 1.15 + wrap * 0.28 + fresnel * 0.18 + uSssParams.w) * uSssParams.x;
           gl_FragColor.rgb += uSssColor * sssAmount * 0.72;
         }
         #include <dithering_fragment>`
      );
  };
  material.customProgramCacheKey = () =>
    `sss_${sssColor.getHexString()}_${thickness.toFixed(2)}_${power.toFixed(1)}`;
}

/**
 * Creates a localized volumetric light-scattering cone material (soft edge Fresnel +
 * axial attenuation + subtle animated dust-mote shimmer) used inside pressurized research
 * habitat modules and for rover headlights cutting through kicked-up airborne regolith dust.
 */
export function createVolumetricBeamMaterial(options: {
  color: THREE.ColorRepresentation;
  opacity: number;
  timeUniform: { value: number };
  intensityUniform?: { value: number };
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(options.color) },
      uOpacity: { value: options.opacity },
      uTime: options.timeUniform,
      uIntensity: options.intensityUniform ?? { value: 1.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 V = normalize(vViewPos);
        vec3 N = normalize(vNormalView);
        // Soft cylindrical falloff so cone edges never look polygonal
        float edgeFade = pow(abs(dot(N, V)), 1.65);
        // Fade cleanly near emitter tip and far end (vUv.y: 1 at apex, 0 at wide base)
        float lengthFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        // Subtle drifting airborne scatter streaks
        float shimmer = 0.86 + 0.14 * sin(vUv.y * 18.0 - uTime * 1.4 + vUv.x * 12.56);
        float alpha = edgeFade * lengthFade * shimmer * uOpacity * uIntensity;
        gl_FragColor = vec4(uColor * (0.9 + 0.3 * vUv.y), alpha);
      }
    `,
  });
}
