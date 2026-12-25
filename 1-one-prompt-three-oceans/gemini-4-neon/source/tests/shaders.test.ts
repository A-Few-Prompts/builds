import { describe, it, expect } from 'vitest';
import {
  OCEAN_VERTEX_SHADER,
  OCEAN_FRAGMENT_SHADER,
  createOceanMaterial,
} from '../src/shaders/oceanShader';
import {
  TERRAIN_VERTEX_SHADER,
  TERRAIN_FRAGMENT_SHADER,
  createTerrainMaterial,
} from '../src/shaders/terrainShader';
import {
  SKY_VERTEX_SHADER,
  SKY_FRAGMENT_SHADER,
  createSkyMaterial,
} from '../src/shaders/skyShader';
import {
  GODRAY_VERTEX_SHADER,
  GODRAY_FRAGMENT_SHADER,
} from '../src/shaders/underwaterEffects';

function assertBalancedDelimiters(src: string, label: string): void {
  let braces = 0;
  let parens = 0;
  for (const ch of src) {
    if (ch === '{') braces++;
    if (ch === '}') braces--;
    if (ch === '(') parens++;
    if (ch === ')') parens--;
    expect(braces, `${label}: unexpected closing brace`).toBeGreaterThanOrEqual(0);
    expect(parens, `${label}: unexpected closing paren`).toBeGreaterThanOrEqual(0);
  }
  expect(braces, `${label}: unbalanced curly braces`).toBe(0);
  expect(parens, `${label}: unbalanced parentheses`).toBe(0);
  expect(src).toContain('void main()');
  expect(src).not.toContain('undefined');
  expect(src).not.toContain('NaN');
}

function extractUniformNames(src: string): string[] {
  const names: string[] = [];
  const regex = /^\s*uniform\s+\w+\s+(\w+)(?:\[[^\]]+\])?\s*;/gm;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(src)) !== null) {
    names.push(match[1]);
  }
  return names;
}

describe('GLSL Shader Contracts & Optical Features', () => {
  it('verifies syntax structure and balanced delimiters across all shaders', () => {
    assertBalancedDelimiters(OCEAN_VERTEX_SHADER, 'OCEAN_VERTEX_SHADER');
    assertBalancedDelimiters(OCEAN_FRAGMENT_SHADER, 'OCEAN_FRAGMENT_SHADER');
    assertBalancedDelimiters(TERRAIN_VERTEX_SHADER, 'TERRAIN_VERTEX_SHADER');
    assertBalancedDelimiters(TERRAIN_FRAGMENT_SHADER, 'TERRAIN_FRAGMENT_SHADER');
    assertBalancedDelimiters(SKY_VERTEX_SHADER, 'SKY_VERTEX_SHADER');
    assertBalancedDelimiters(SKY_FRAGMENT_SHADER, 'SKY_FRAGMENT_SHADER');
    assertBalancedDelimiters(GODRAY_VERTEX_SHADER, 'GODRAY_VERTEX_SHADER');
    assertBalancedDelimiters(GODRAY_FRAGMENT_SHADER, 'GODRAY_FRAGMENT_SHADER');
  });

  it('verifies every GLSL uniform is bound in its corresponding Three.js ShaderMaterial', () => {
    const oceanMat = createOceanMaterial();
    const oceanUniforms = new Set([
      ...extractUniformNames(OCEAN_VERTEX_SHADER),
      ...extractUniformNames(OCEAN_FRAGMENT_SHADER),
    ]);
    for (const u of oceanUniforms) {
      expect(oceanMat.uniforms, `Ocean uniform ${u} missing`).toHaveProperty(u);
    }

    const terrainMat = createTerrainMaterial();
    const terrainUniforms = new Set([
      ...extractUniformNames(TERRAIN_VERTEX_SHADER),
      ...extractUniformNames(TERRAIN_FRAGMENT_SHADER),
    ]);
    for (const u of terrainUniforms) {
      expect(terrainMat.uniforms, `Terrain uniform ${u} missing`).toHaveProperty(u);
    }

    const skyMat = createSkyMaterial();
    const skyUniforms = new Set([
      ...extractUniformNames(SKY_VERTEX_SHADER),
      ...extractUniformNames(SKY_FRAGMENT_SHADER),
    ]);
    for (const u of skyUniforms) {
      expect(skyMat.uniforms, `Sky uniform ${u} missing`).toHaveProperty(u);
    }
  });

  it('implements reflections, refraction, Beer-Lambert absorption, Snell window, foam, and caustics', () => {
    // Ocean optical features
    expect(OCEAN_FRAGMENT_SHADER).toContain('uReflectionTex');
    expect(OCEAN_FRAGMENT_SHADER).toContain('uRefractionTex');
    expect(OCEAN_FRAGMENT_SHADER).toContain('uRefractionDepthTex');
    expect(OCEAN_FRAGMENT_SHADER).toContain('fresnel');
    expect(OCEAN_FRAGMENT_SHADER).toContain('transmittance');
    expect(OCEAN_FRAGMENT_SHADER).toContain('!gl_FrontFacing'); // Underwater Snell's window & TIR
    expect(OCEAN_FRAGMENT_SHADER).toContain('shorelineFoam');
    expect(OCEAN_FRAGMENT_SHADER).toContain('crestFoam');
    expect(OCEAN_FRAGMENT_SHADER).toContain('wakeFoam');

    // Terrain caustics & wet shoreline
    expect(TERRAIN_FRAGMENT_SHADER).toContain('computeCaustics');
    expect(TERRAIN_FRAGMENT_SHADER).toContain('wetness');
    expect(TERRAIN_FRAGMENT_SHADER).toContain('uClipPlane');
  });
});
