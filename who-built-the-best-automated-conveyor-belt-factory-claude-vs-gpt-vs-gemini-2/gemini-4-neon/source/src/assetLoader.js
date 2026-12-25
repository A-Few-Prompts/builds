import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EMBEDDED_GLB_BASE64 } from './embeddedAssets.js';

/**
 * Decodes the Blender-authored modular building GLB embedded directly as base64
 * inside the self-contained bundle (zero external fetches or network calls).
 */
function base64ToArrayBuffer(b64) {
  const binStr = atob(b64);
  const len = binStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function loadModularGeometries() {
  const loader = new GLTFLoader();
  const buffer = base64ToArrayBuffer(EMBEDDED_GLB_BASE64);

  const gltf = await new Promise((resolve, reject) => {
    loader.parse(buffer, '', resolve, reject);
  });

  const geometries = {};
  gltf.scene.traverse((child) => {
    if (child.isMesh && child.geometry) {
      const geo = child.geometry.clone();
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      // Normalize mesh name (Blender GLTF sometimes appends numeric suffixes only on duplicates)
      const name = child.name;
      geometries[name] = geo;
    }
  });

  return geometries;
}

/**
 * Maps a structural element (type + material + variant) to its exact Blender GLB mesh key.
 */
export function getGeometryKeyForElement(type, material, variant = 'default') {
  switch (type) {
    case 'foundation':
      return 'foundation_footing';
    case 'column':
      if (material === 'steel') return 'column_steel';
      if (material === 'wood') return 'column_wood';
      return 'column_concrete';
    case 'beam':
      if (material === 'concrete') return 'beam_concrete';
      if (material === 'wood') return 'beam_wood';
      return 'beam_steel';
    case 'wall':
      if (material === 'wood') return 'wall_wood';
      return 'wall_concrete';
    case 'floor':
      if (material === 'wood') return 'floor_slab_wood';
      return 'floor_slab_concrete';
    case 'stair':
      return 'stair_flight';
    case 'window':
      return 'window_pane';
    case 'roof':
      return variant === 'pitched' ? 'roof_pitched' : 'roof_panel';
    case 'hvac':
      return 'rooftop_hvac';
    default:
      return 'column_concrete';
  }
}
