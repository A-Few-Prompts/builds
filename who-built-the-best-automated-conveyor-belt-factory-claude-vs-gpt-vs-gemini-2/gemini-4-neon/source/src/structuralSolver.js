import * as THREE from 'three';
import { MATERIAL_SPECS } from './materials.js';

export const BAY = 4.0;
export const FLOOR_H = 3.4;
export const BASE_Y = 0.5;

/**
 * Component geometric metadata, realistic material-specific fill factors
 * (accounting for hollow I-beams, steel trusses, open-riser stairs, glazing),
 * and calibrated ultimate structural capacities (kN / kN·m).
 */
export const COMPONENT_DEFS = {
  foundation: {
    label: 'Foundation Footing',
    halfExtents: [0.75, 0.25, 0.75],
    fillByMat: { concrete: 0.72, steel: 0.25, wood: 0.72, glass: 0.5 },
    baseAxialKN: 2800,
    baseShearKN: 950,
    baseMomentKNm: 580,
    isGrounded: true,
    loadBearing: true,
    defaultMat: 'concrete',
  },
  column: {
    label: 'Support Column',
    halfExtents: [0.27, 1.70, 0.27],
    fillByMat: { concrete: 0.82, steel: 0.11, wood: 0.72, glass: 0.35 },
    baseAxialKN: 640,
    baseShearKN: 220,
    baseMomentKNm: 165,
    isGrounded: false,
    loadBearing: true,
    defaultMat: 'concrete',
  },
  wall: {
    label: 'Load-Bearing Wall',
    halfExtents: [1.76, 1.50, 0.17],
    fillByMat: { concrete: 0.72, steel: 0.12, wood: 0.45, glass: 0.15 },
    baseAxialKN: 960,
    baseShearKN: 480,
    baseMomentKNm: 340,
    isGrounded: false,
    loadBearing: true,
    defaultMat: 'concrete',
  },
  beam: {
    label: 'Structural Beam',
    halfExtents: [1.98, 0.21, 0.15],
    fillByMat: { concrete: 0.80, steel: 0.09, wood: 0.76, glass: 0.20 },
    baseAxialKN: 380,
    baseShearKN: 185,
    baseMomentKNm: 56,
    isGrounded: false,
    loadBearing: true,
    defaultMat: 'steel',
  },
  floor: {
    label: 'Floor Slab',
    halfExtents: [1.96, 0.15, 1.96],
    fillByMat: { concrete: 0.62, steel: 0.08, wood: 0.52, glass: 0.18 },
    baseAxialKN: 460,
    baseShearKN: 215,
    baseMomentKNm: 145,
    isGrounded: false,
    loadBearing: true,
    defaultMat: 'concrete',
  },
  stair: {
    label: 'Staircase Flight',
    halfExtents: [1.72, 1.68, 0.80],
    fillByMat: { concrete: 0.055, steel: 0.014, wood: 0.045, glass: 0.02 },
    baseAxialKN: 280,
    baseShearKN: 165,
    baseMomentKNm: 120,
    isGrounded: false,
    loadBearing: false,
    defaultMat: 'concrete',
  },
  window: {
    label: 'Curtain Window',
    halfExtents: [1.74, 1.48, 0.10],
    fillByMat: { concrete: 0.12, steel: 0.05, wood: 0.10, glass: 0.065 },
    baseAxialKN: 95,
    baseShearKN: 65,
    baseMomentKNm: 40,
    isGrounded: false,
    loadBearing: false,
    defaultMat: 'glass',
  },
  roof: {
    label: 'Roof Structure',
    halfExtents: [2.02, 0.28, 2.02],
    fillByMat: { concrete: 0.45, steel: 0.042, wood: 0.24, glass: 0.10 },
    baseAxialKN: 380,
    baseShearKN: 240,
    baseMomentKNm: 185,
    isGrounded: false,
    loadBearing: true,
    defaultMat: 'steel',
  },
  hvac: {
    label: 'Rooftop HVAC Unit',
    halfExtents: [1.15, 0.60, 0.78],
    fillByMat: { concrete: 0.25, steel: 0.085, wood: 0.20, glass: 0.10 },
    baseAxialKN: 260,
    baseShearKN: 150,
    baseMomentKNm: 95,
    isGrounded: false,
    loadBearing: false,
    defaultMat: 'steel',
  },
};

/**
 * Compute world-space structural connection anchor ports for a component.
 * Two intact elements connect automatically whenever any pair of anchor ports
 * falls within connection tolerance, working identically for presets and
 * user-constructed custom buildings.
 */
export function computeAnchorPorts(el) {
  const { x, y, z } = el.restPos;
  const rotZ = Math.abs(Math.sin(el.rotY)) > 0.5;
  const ports = [];
  const halfBay = BAY * 0.5;
  const halfFloor = FLOOR_H * 0.5;

  switch (el.type) {
    case 'foundation':
      ports.push({ pos: new THREE.Vector3(x, y + 0.25, z), role: 'top' });
      break;

    case 'column':
      ports.push({ pos: new THREE.Vector3(x, y - halfFloor, z), role: 'bottom' });
      ports.push({ pos: new THREE.Vector3(x, y + halfFloor, z), role: 'top' });
      break;

    case 'beam': {
      const dx = rotZ ? 0 : halfBay;
      const dz = rotZ ? halfBay : 0;
      ports.push({ pos: new THREE.Vector3(x - dx, y, z - dz), role: 'end' });
      ports.push({ pos: new THREE.Vector3(x + dx, y, z + dz), role: 'end' });
      ports.push({ pos: new THREE.Vector3(x, y, z), role: 'mid' });
      break;
    }

    case 'wall': {
      const dx = rotZ ? 0 : halfBay;
      const dz = rotZ ? halfBay : 0;
      const yb = y - halfFloor;
      const yt = y + halfFloor;
      ports.push({ pos: new THREE.Vector3(x - dx, yb, z - dz), role: 'bottom' });
      ports.push({ pos: new THREE.Vector3(x, yb, z), role: 'bottom' });
      ports.push({ pos: new THREE.Vector3(x + dx, yb, z + dz), role: 'bottom' });
      ports.push({ pos: new THREE.Vector3(x - dx, yt, z - dz), role: 'top' });
      ports.push({ pos: new THREE.Vector3(x, yt, z), role: 'top' });
      ports.push({ pos: new THREE.Vector3(x + dx, yt, z + dz), role: 'top' });
      break;
    }

    case 'window': {
      const dx = rotZ ? 0 : halfBay;
      const dz = rotZ ? halfBay : 0;
      const yb = y - halfFloor;
      const yt = y + halfFloor;
      ports.push({ pos: new THREE.Vector3(x - dx, yb, z - dz), role: 'frame' });
      ports.push({ pos: new THREE.Vector3(x, yb, z), role: 'frame' });
      ports.push({ pos: new THREE.Vector3(x + dx, yb, z + dz), role: 'frame' });
      ports.push({ pos: new THREE.Vector3(x - dx, yt, z - dz), role: 'frame' });
      ports.push({ pos: new THREE.Vector3(x, yt, z), role: 'frame' });
      ports.push({ pos: new THREE.Vector3(x + dx, yt, z + dz), role: 'frame' });
      break;
    }

    case 'floor':
    case 'roof': {
      const yPort =
        el.type === 'roof'
          ? el.variant === 'pitched'
            ? y - 0.56
            : y - 0.24
          : y;
      for (const sx of [-halfBay, halfBay]) {
        for (const sz of [-halfBay, halfBay]) {
          ports.push({ pos: new THREE.Vector3(x + sx, yPort, z + sz), role: 'corner' });
        }
      }
      ports.push({ pos: new THREE.Vector3(x - halfBay, yPort, z), role: 'edge' });
      ports.push({ pos: new THREE.Vector3(x + halfBay, yPort, z), role: 'edge' });
      ports.push({ pos: new THREE.Vector3(x, yPort, z - halfBay), role: 'edge' });
      ports.push({ pos: new THREE.Vector3(x, yPort, z + halfBay), role: 'edge' });
      ports.push({ pos: new THREE.Vector3(x, yPort, z), role: 'center' });
      if (el.type === 'roof') {
        ports.push({ pos: new THREE.Vector3(x, y + 0.14, z), role: 'top' });
      }
      break;
    }

    case 'stair': {
      const cosR = Math.cos(el.rotY);
      const sinR = Math.sin(el.rotY);
      const lx = -1.92;
      const ux = 1.92;
      ports.push({
        pos: new THREE.Vector3(x + lx * cosR, y - halfFloor, z - lx * sinR),
        role: 'bottom',
      });
      ports.push({
        pos: new THREE.Vector3(x + ux * cosR, y + halfFloor, z - ux * sinR),
        role: 'top',
      });
      ports.push({ pos: new THREE.Vector3(x, y - halfFloor, z), role: 'bottom' });
      ports.push({ pos: new THREE.Vector3(x, y + halfFloor, z), role: 'top' });
      ports.push({ pos: new THREE.Vector3(x, y + halfFloor, z - halfBay), role: 'top' });
      ports.push({ pos: new THREE.Vector3(x, y + halfFloor, z + halfBay), role: 'top' });
      break;
    }

    case 'hvac':
      ports.push({ pos: new THREE.Vector3(x, y - 0.64, z), role: 'bottom' });
      break;
  }

  return ports;
}

export function createStructuralElement(spec, nextId) {
  const def = COMPONENT_DEFS[spec.type];
  const matSpec = MATERIAL_SPECS[spec.material || def.defaultMat];
  const rotY = spec.rotY || 0;

  const rotZ = Math.abs(Math.sin(rotY)) > 0.5;
  const hx = rotZ ? def.halfExtents[2] : def.halfExtents[0];
  const hy = def.halfExtents[1];
  const hz = rotZ ? def.halfExtents[0] : def.halfExtents[2];

  const fillFactor = (def.fillByMat && def.fillByMat[matSpec.id]) || 0.5;
  const vol =
    2 * def.halfExtents[0] * (2 * def.halfExtents[1]) * (2 * def.halfExtents[2]) * fillFactor;
  const mass = Math.max(120, Math.round(vol * matSpec.density));

  const restPos = new THREE.Vector3(spec.x, spec.y, spec.z);
  const el = {
    id: nextId,
    type: spec.type,
    variant: spec.variant || 'default',
    material: matSpec.id,
    rotY,
    restPos,
    pos: restPos.clone(),
    quat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY),
    localHalfExtents: new THREE.Vector3(...def.halfExtents),
    worldHalfExtents: new THREE.Vector3(hx, hy, hz),
    mass,
    volume: vol,
    state: 'intact', // 'intact' | 'falling' | 'fractured' | 'removed'
    integrity: 1.0,
    overstressTimer: 0,
    dynamicLoadKN: 0,
    dynamicLateralForce: new THREE.Vector3(),
    grounded: def.isGrounded,
    supportCost: def.isGrounded ? 0 : Infinity,
    carriedLoadKN: 0,
    axialForceKN: 0,
    shearForceKN: 0,
    bendingMomentKNm: 0,
    stressRatio: 0,
    smoothStress: 0,
    failureMode: 'INTACT',
    deflection: new THREE.Vector3(),
    smoothDeflection: new THREE.Vector3(),
    _cantileverSpan: 0,
    lastSupportDir: new THREE.Vector3(0, -1, 0),
    ports: [],
    joints: [],
    mesh: null,
    windowFrameMesh: null,
    chargeMesh: null,
    hasCharge: false,
    spec: { ...spec, material: matSpec.id, rotY },
  };
  el.ports = computeAnchorPorts(el);
  return el;
}

/**
 * Genuine 3D Structural Dependency & Load-Transfer Solver.
 *
 * Calculates:
 *  1. Primary load-bearing support connectivity graph & disconnected island detection
 *  2. Gravity & dynamic load transfer weighted by member stiffness & geometry
 *  3. Geometric cantilever / overhang detection (true loss-of-support bending amplification)
 *  4. Seismic lateral story-shear accumulation & P-Delta column moments
 *  5. Coupled 3D elastic-plastic stiffness relaxation (real nodal deflections)
 *  6. Material-specific failure criteria (compression buckle, cantilever bending snap,
 *     shear failure, and differential bay racking shatter for curtain glass)
 *  7. Ductility-aware progressive failure progression with realistic yield lag
 */
export class StructuralSolver {
  constructor() {
    this.elements = [];
    this.joints = [];
    this.gravity = 9.81;
    this.materialStrength = 1.0;
    this.seismicAccel = 0.0;
    this.seismicDir = new THREE.Vector3(1, 0, 0);
    this.lastSolveMs = 0;
    this.peakStress = 0;
    this.totalMassKg = 0;
    this.stabilityIndex = 1.0;
    this.topologyDirty = true;
    this.loadPaths = [];
  }

  setElements(elements) {
    this.elements = elements;
    this.rebuildConnectivity();
  }

  addElement(el) {
    this.elements.push(el);
    this.connectElement(el);
    this.topologyDirty = true;
  }

  rebuildConnectivity() {
    this.joints = [];
    for (const el of this.elements) {
      el.joints = [];
    }
    const n = this.elements.length;
    for (let i = 0; i < n; i++) {
      const a = this.elements[i];
      if (a.state !== 'intact') continue;
      for (let j = i + 1; j < n; j++) {
        const b = this.elements[j];
        if (b.state !== 'intact') continue;
        this._tryCreateJoint(a, b);
      }
    }
    this.topologyDirty = true;
  }

  connectElement(newEl) {
    newEl.joints = [];
    for (const other of this.elements) {
      if (other === newEl || other.state !== 'intact') continue;
      this._tryCreateJoint(newEl, other);
    }
  }

  _tryCreateJoint(a, b) {
    const maxDist = 5.2;
    if (a.restPos.distanceToSquared(b.restPos) > maxDist * maxDist) return;

    const aBearing = COMPONENT_DEFS[a.type].loadBearing;
    const bBearing = COMPONENT_DEFS[b.type].loadBearing;
    // Non-load-bearing elements (windows, stairs, HVAC) only connect to load-bearing frame members
    if (!aBearing && !bBearing) return;
    if (a.type === 'foundation' && b.type === 'foundation') return;

    const tolSq = 0.52 * 0.52;
    let bestDistSq = Infinity;
    let contactPos = null;
    let matchedCount = 0;

    for (const pa of a.ports) {
      for (const pb of b.ports) {
        const dSq = pa.pos.distanceToSquared(pb.pos);
        if (dSq <= tolSq) {
          matchedCount++;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            contactPos = pa.pos.clone().lerp(pb.pos, 0.5);
          }
        }
      }
    }

    if (matchedCount === 0) return;

    const matA = MATERIAL_SPECS[a.material];
    const matB = MATERIAL_SPECS[b.material];
    const dy = Math.abs(a.restPos.y - b.restPos.y);
    const horiz = Math.hypot(a.restPos.x - b.restPos.x, a.restPos.z - b.restPos.z);
    const isVerticalLink = dy > 0.35 && horiz < 2.2;
    const isSecondary = !aBearing || !bBearing;

    let stiffness = Math.min(matA.stiffness, matB.stiffness);
    if (isSecondary) {
      stiffness = 0.08; // Secondary cladding/stairs track frame motion without hijacking primary loads
    } else if (isVerticalLink) {
      stiffness *= 2.4;
    } else {
      stiffness *= 1.05;
    }
    stiffness *= 1.0 + Math.min(2, matchedCount - 1) * 0.25;

    const joint = {
      a,
      b,
      contactPos,
      isVerticalLink,
      isSecondary,
      stiffness,
      matchedCount,
      transferredKN: 0,
      utilization: 0,
      intact: true,
    };

    this.joints.push(joint);
    a.joints.push(joint);
    b.joints.push(joint);
  }

  applyImpactLoad(el, forceKN, directionVec, damageFactor = 0.0) {
    if (!el || el.state !== 'intact') return;
    el.dynamicLoadKN += Math.abs(forceKN);
    if (directionVec) {
      el.dynamicLateralForce.addScaledVector(directionVec, Math.abs(forceKN));
    }
    if (damageFactor > 0) {
      el.integrity = Math.max(0, el.integrity - damageFactor);
    }
  }

  solve(dt) {
    const t0 = performance.now();
    const g = this.gravity;
    const strengthMult = this.materialStrength;

    const intact = [];
    let totalMass = 0;

    for (const el of this.elements) {
      if (el.state === 'intact') {
        intact.push(el);
        totalMass += el.mass;
      }
    }
    this.totalMassKg = totalMass;

    if (intact.length === 0) {
      this.peakStress = 0;
      this.stabilityIndex = 0;
      this.loadPaths = [];
      this.lastSolveMs = performance.now() - t0;
      return { newlyDisconnected: [], newlyFractured: [] };
    }

    // =========================================================================
    // PHASE 1: Primary Support Grounding & Stiffness-Weighted Distance to Ground
    // =========================================================================
    const queue = [];
    for (const el of intact) {
      const isFnd = COMPONENT_DEFS[el.type].isGrounded;
      el.grounded = isFnd;
      el.supportCost = isFnd ? 0 : Infinity;
      el.carriedLoadKN = (el.mass * g) / 1000.0 + el.dynamicLoadKN;
      el.axialForceKN = 0;
      el.shearForceKN = 0;
      el.bendingMomentKNm = 0;
      el._cantileverSpan = 0;
      if (isFnd) queue.push(el);
    }

    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      // Non-load-bearing elements (windows, stairs, HVAC) NEVER propagate primary structural support!
      if (!COMPONENT_DEFS[cur.type].loadBearing) continue;

      const curCost = cur.supportCost;
      for (const j of cur.joints) {
        if (!j.intact) continue;
        const nb = j.a === cur ? j.b : j.a;
        if (nb.state !== 'intact') continue;

        const dy = nb.restPos.y - cur.restPos.y;
        const horiz = Math.hypot(nb.restPos.x - cur.restPos.x, nb.restPos.z - cur.restPos.z);

        // Real structural physics: primary vertical compression members (columns & shear walls)
        // must bear on support AT OR BELOW their base — they cannot hang suspended in midair from
        // the floor above! (Non-bearing windows/stairs can still frame to top headers.)
        if ((nb.type === 'column' || nb.type === 'wall') && dy < -0.45) {
          continue;
        }

        let stepCost;
        if (dy > 0.25 && horiz < 1.5) {
          // Direct vertical stacking (column on foundation/column, wall on wall)
          stepCost = 0.45;
        } else if (dy >= -0.35) {
          // Horizontal spanning (beam/slab supported by column/wall)
          stepCost = 1.0 + horiz * 0.45;
        } else {
          // Hanging attachment for secondary/suspended members (windows, stairs)
          stepCost = 2.2 + Math.abs(dy) * 0.7;
        }

        const invStiff = 1.0 / Math.max(0.25, j.stiffness);
        const nextCost = curCost + stepCost * (0.72 + 0.28 * invStiff);

        if (nextCost + 1e-4 < nb.supportCost) {
          nb.supportCost = nextCost;
          nb.grounded = true;
          queue.push(nb);
        }
      }
    }

    const newlyDisconnected = [];
    const groundedElements = [];
    for (const el of intact) {
      if (!el.grounded) {
        el.failureMode = 'UNSUPPORTED';
        el.stressRatio = 1.25;
        newlyDisconnected.push(el);
      } else {
        groundedElements.push(el);
      }
    }

    // =========================================================================
    // PHASE 2: Top-Down Gravity & Lateral Load Transfer + Geometric Cantilever Check
    // =========================================================================
    // Process non-load-bearing items first (so stairs/HVAC transfer their weight into slabs/beams),
    // then sort load-bearing elements strictly from top story down to foundations!
    groundedElements.sort((a, b) => {
      const aBear = COMPONENT_DEFS[a.type].loadBearing ? 1 : 0;
      const bBear = COMPONENT_DEFS[b.type].loadBearing ? 1 : 0;
      if (aBear !== bBear) return aBear - bBear; // non-bearing first
      if (Math.abs(b.restPos.y - a.restPos.y) > 0.25) return b.restPos.y - a.restPos.y;
      return b.supportCost - a.supportCost;
    });

    for (const j of this.joints) {
      j.transferredKN = 0;
      j.utilization = 0;
    }

    const lateralAccum = new Map();
    for (const el of groundedElements) {
      const latSeismic = (el.mass * this.seismicAccel) / 1000.0;
      const latDyn = el.dynamicLateralForce.length();
      lateralAccum.set(el.id, latSeismic + latDyn);
    }

    const loadPaths = [];

    for (const el of groundedElements) {
      if (COMPONENT_DEFS[el.type].isGrounded) {
        el.axialForceKN = el.carriedLoadKN;
        continue;
      }

      const supports = [];
      let totalWeight = 0;

      // Also track ALL connected load-bearing supports geometrically (unbiased by shear wall stiffness)
      // so a 4-corner supported slab is never misclassified as cantilevered just because one rear wall is extra stiff!
      let geomCx = 0, geomCz = 0, geomCount = 0;
      let minSupX = Infinity, maxSupX = -Infinity;
      let minSupZ = Infinity, maxSupZ = -Infinity;

      for (const j of el.joints) {
        if (!j.intact) continue;
        const nb = j.a === el ? j.b : j.a;
        if (nb.state !== 'intact' || !nb.grounded) continue;
        if (!COMPONENT_DEFS[nb.type].loadBearing) continue;

        // Track geometric support envelope across all connected same-or-lower bearing members
        if (nb.restPos.y <= el.restPos.y + 0.5 && nb.supportCost <= el.supportCost + 1.5) {
          const px = j.contactPos.x;
          const pz = j.contactPos.z;
          geomCx += px;
          geomCz += pz;
          geomCount++;
          if (px < minSupX) minSupX = px;
          if (px > maxSupX) maxSupX = px;
          if (pz < minSupZ) minSupZ = pz;
          if (pz > maxSupZ) maxSupZ = pz;
        }

        // Valid load sink must be closer to ground along the primary load path.
        // Columns/walls must transfer gravity DOWNWARD (never upward into ceilings above them).
        if ((el.type === 'column' || el.type === 'wall') && nb.restPos.y > el.restPos.y + 0.45) {
          continue;
        }
        if (nb.supportCost < el.supportCost - 0.02) {
          const dy = el.restPos.y - nb.restPos.y;
          const horiz = Math.hypot(el.restPos.x - nb.restPos.x, el.restPos.z - nb.restPos.z);
          const costDelta = el.supportCost - nb.supportCost;
          const dirBonus = dy > 0.35 && horiz < 1.8 ? 4.0 : (dy >= -0.25 ? 1.0 : 0.45);
          const w = j.stiffness * dirBonus * (0.4 + costDelta) / (0.6 + horiz * 0.35);
          supports.push({ joint: j, nb, weight: w, dy, horiz });
          totalWeight += w;
        }
      }

      if (supports.length === 0 || totalWeight <= 1e-6) {
        el.failureMode = 'UNSUPPORTED';
        el.stressRatio = 1.2;
        newlyDisconnected.push(el);
        continue;
      }

      const load = el.carriedLoadKN;
      const latLoad = lateralAccum.get(el.id) || 0;

      // Distribute vertical & lateral forces down into supporting neighbors
      for (const s of supports) {
        const frac = s.weight / totalWeight;
        const fKN = load * frac;
        const fLat = latLoad * frac;

        s.joint.transferredKN += fKN;
        s.nb.carriedLoadKN += fKN;
        lateralAccum.set(s.nb.id, (lateralAccum.get(s.nb.id) || 0) + fLat);

        // Vertical gravity load entering a vertical column/wall/foundation is AXIAL COMPRESSION,
        // whereas vertical gravity load entering a horizontal beam/slab is vertical shear!
        if (s.nb.type === 'column' || s.nb.type === 'wall' || s.nb.type === 'foundation') {
          s.nb.axialForceKN += fKN;
        } else {
          s.nb.shearForceKN += fKN;
        }

        if (fKN > 6.0) {
          loadPaths.push({ a: el.pos, b: s.nb.pos, loadKN: fKN, joint: s.joint });
        }
      }

      // Compute TRUE geometric eccentricity & cantilever overhang!
      // A well-supported beam (both ends) or slab (all 4 corners/edges) has geomEcc ~ 0.0-0.3m.
      // When a corner/end column is knocked out, geomEcc jumps to 1.0-2.0m -> REAL cantilever bending!
      let eccX = 0, eccZ = 0, geomEcc = 0;
      if (geomCount > 0) {
        geomCx /= geomCount;
        geomCz /= geomCount;
        eccX = el.restPos.x - geomCx;
        eccZ = el.restPos.z - geomCz;
        geomEcc = Math.hypot(eccX, eccZ);
      }

      // For beams, explicitly verify whether BOTH ends have real grounded supports
      // directly beneath them (columns/walls/foundations whose own supportCost is lower,
      // NOT cantilevered columns resting on top of the beam!).
      let beamCantilever = false;
      if (el.type === 'beam') {
        const rotZ = Math.abs(Math.sin(el.rotY)) > 0.5;
        let hasNegEnd = false;
        let hasPosEnd = false;
        for (const s of supports) {
          const isLowerVertical =
            (s.nb.type === 'column' || s.nb.type === 'wall' || s.nb.type === 'foundation') &&
            s.nb.restPos.y < el.restPos.y;
          const dAxis = rotZ
            ? s.joint.contactPos.z - el.restPos.z
            : s.joint.contactPos.x - el.restPos.x;
          if (isLowerVertical || s.nb.supportCost <= el.supportCost - 0.55) {
            if (dAxis < -0.75) hasNegEnd = true;
            if (dAxis > 0.75) hasPosEnd = true;
          }
        }
        beamCantilever = !(hasNegEnd && hasPosEnd);
        if (beamCantilever) {
          geomEcc = Math.max(geomEcc, 1.85);
        } else {
          geomEcc = Math.min(geomEcc, 0.20);
        }
      }

      // For floors & roofs, verify 2D support polygon span across X and Z!
      let slabCantilever = false;
      if (el.type === 'floor' || el.type === 'roof') {
        const spanX = maxSupX > minSupX ? maxSupX - minSupX : 0;
        const spanZ = maxSupZ > minSupZ ? maxSupZ - minSupZ : 0;
        // Count how many distinct quadrants around slab center have grounded vertical support!
        let qMask = 0;
        for (const s of supports) {
          const sx = s.nb.restPos.x - el.restPos.x;
          const sz = s.nb.restPos.z - el.restPos.z;
          const q = (sx >= 0 ? 1 : 0) | (sz >= 0 ? 2 : 0);
          qMask |= 1 << q;
        }
        const supportedQuads =
          ((qMask & 1) ? 1 : 0) +
          ((qMask & 2) ? 1 : 0) +
          ((qMask & 4) ? 1 : 0) +
          ((qMask & 8) ? 1 : 0);

        if (supportedQuads <= 2 || spanX < BAY * 0.55 || spanZ < BAY * 0.55) {
          slabCantilever = true;
          geomEcc = Math.max(geomEcc, supportedQuads <= 1 ? 1.9 : 1.25);
        } else if (supportedQuads === 3) {
          // 1 missing corner -> moderate corner cantilever!
          slabCantilever = false;
          geomEcc = Math.max(geomEcc, 0.65);
        } else {
          geomEcc = Math.min(geomEcc, 0.20);
        }
      }

      el._cantileverSpan = geomEcc;
      el.lastSupportDir.set(-eccX, -1.0, -eccZ).normalize();

      // Calculate internal member forces according to engineering structural behavior
      if (el.type === 'column' || el.type === 'wall') {
        el.axialForceKN = Math.max(el.axialForceKN, load);
        el.shearForceKN += latLoad;
        // Story-drift seismic moment + eccentric P-Delta buckling moment
        el.bendingMomentKNm += latLoad * (FLOOR_H * 0.58) + load * Math.max(0, geomEcc - 0.35) * 0.50;
      } else if (el.type === 'beam') {
        // Simple-span M = wL/8 (~0.115) vs Unbraced Cantilever M = wL/2 + tip overhang (~0.85)
        const spanFactor = beamCantilever ? 0.85 : 0.115;
        el.bendingMomentKNm += load * BAY * spanFactor;
        el.shearForceKN += load * (beamCantilever ? 1.0 : 0.50) + latLoad * 0.45;
        el.axialForceKN += latLoad * 0.4;
      } else if (el.type === 'floor' || el.type === 'roof') {
        // Two-way supported plate (0.095) vs missing-corner (0.34) vs full cantilever overhang (0.78)
        const plateFactor = slabCantilever ? 0.78 : (geomEcc > 0.55 ? 0.34 : 0.095);
        el.bendingMomentKNm += load * BAY * plateFactor;
        el.shearForceKN += load * (slabCantilever ? 0.85 : 0.32) + latLoad * 0.25;
      } else if (el.type === 'stair') {
        el.bendingMomentKNm += load * 0.42;
        el.shearForceKN += load * 0.5 + latLoad * 0.25;
      } else if (el.type === 'window') {
        el.shearForceKN += latLoad * 0.35;
      } else if (el.type === 'hvac') {
        el.axialForceKN = load;
        el.shearForceKN = latLoad;
      }

      // Cantilever overturning moment transfers back into surviving anchor columns/beams!
      if ((beamCantilever || slabCantilever) && geomEcc > 0.85) {
        const cantileverM = load * geomEcc * 0.82;
        for (const s of supports) {
          const frac = s.weight / totalWeight;
          s.nb.bendingMomentKNm += cantileverM * frac;
        }
      }
    }

    // =========================================================================
    // PHASE 3: Coupled 3D Stiffness Relaxation (Real Elastic-Plastic Deflections)
    // =========================================================================
    const relaxPasses = 16;
    const invStiffScale = 0.00011; // Realistic elastic mm-to-cm structural deflections
    for (const el of groundedElements) {
      if (COMPONENT_DEFS[el.type].isGrounded) {
        el.deflection.set(0, 0, 0);
      }
    }

    const latDirX = this.seismicDir.x * this.seismicAccel;
    const latDirZ = this.seismicDir.z * this.seismicAccel;

    for (let pass = 0; pass < relaxPasses; pass++) {
      for (let i = groundedElements.length - 1; i >= 0; i--) {
        const el = groundedElements[i];
        if (COMPONENT_DEFS[el.type].isGrounded) continue;

        let sumX = 0, sumY = 0, sumZ = 0, sumK = 0;
        for (const j of el.joints) {
          if (!j.intact) continue;
          const nb = j.a === el ? j.b : j.a;
          if (nb.state !== 'intact' || !nb.grounded) continue;
          if (!COMPONENT_DEFS[nb.type].loadBearing && COMPONENT_DEFS[el.type].loadBearing) continue;
          const k = j.stiffness;
          sumX += nb.deflection.x * k;
          sumY += nb.deflection.y * k;
          sumZ += nb.deflection.z * k;
          sumK += k;
        }

        if (sumK > 1e-5) {
          const fy = -el.carriedLoadKN * invStiffScale * (1.0 + el._cantileverSpan * 2.2);
          const fx = ((el.mass * latDirX) / 1000.0 + el.dynamicLateralForce.x) * invStiffScale * 3.0;
          const fz = ((el.mass * latDirZ) / 1000.0 + el.dynamicLateralForce.z) * invStiffScale * 3.0;

          el.deflection.x = Math.max(-0.45, Math.min(0.45, (sumX + fx) / sumK));
          el.deflection.y = Math.max(-0.45, Math.min(0.15, (sumY + fy) / sumK));
          el.deflection.z = Math.max(-0.45, Math.min(0.45, (sumZ + fz) / sumK));
        }
      }
    }

    // =========================================================================
    // PHASE 4: Material Stress Utilization, Glass Racking & Failure Detection
    // =========================================================================
    const newlyFractured = [];
    let peakStress = 0;

    for (const el of groundedElements) {
      const def = COMPONENT_DEFS[el.type];
      const mat = MATERIAL_SPECS[el.material];
      const effStrength = Math.max(0.08, strengthMult * Math.max(0.12, el.integrity));

      const capAxial = def.baseAxialKN * mat.compressiveCap * effStrength;
      const capShear = def.baseShearKN * mat.shearCap * effStrength;
      const capMoment = def.baseMomentKNm * mat.bendingCap * effStrength;

      let rAxial = el.axialForceKN / capAxial;
      let rShear = el.shearForceKN / capShear;
      let rMoment = el.bendingMomentKNm / capMoment;

      // Curtain-wall GLASS RACKING: sensitive specifically to DIFFERENTIAL settlement
      // between opposite sides of the window bay OR lateral inter-story shear drift!
      if (el.type === 'window') {
        const rotZ = Math.abs(Math.sin(el.rotY)) > 0.5;
        let leftY = 0, leftN = 0, rightY = 0, rightN = 0;
        let topX = 0, topZ = 0, topN = 0, botX = 0, botZ = 0, botN = 0;

        for (const j of el.joints) {
          if (!j.intact) continue;
          const nb = j.a === el ? j.b : j.a;
          if (nb.state !== 'intact') continue;
          const dHoriz = rotZ
            ? nb.restPos.z - el.restPos.z
            : nb.restPos.x - el.restPos.x;
          if (dHoriz < -0.5) { leftY += nb.deflection.y; leftN++; }
          else if (dHoriz > 0.5) { rightY += nb.deflection.y; rightN++; }

          if (nb.restPos.y > el.restPos.y + 0.3) {
            topX += nb.deflection.x; topZ += nb.deflection.z; topN++;
          } else if (nb.restPos.y < el.restPos.y - 0.3) {
            botX += nb.deflection.x; botZ += nb.deflection.z; botN++;
          }
        }
        const diffSettle =
          leftN > 0 && rightN > 0 ? Math.abs(leftY / leftN - rightY / rightN) : 0;
        const interStoryDrift =
          topN > 0 && botN > 0
            ? Math.hypot(topX / topN - botX / botN, topZ / topN - botZ / botN)
            : 0;
        const totalRacking = diffSettle * 1.4 + interStoryDrift * 1.8;
        // Tempered curtain glass shatters when frame distorts > ~2.6 cm differentially!
        rShear = Math.max(rShear, totalRacking / (0.026 * effStrength));
      }

      let combined;
      if (el.type === 'column' || el.type === 'wall') {
        combined = Math.hypot(rAxial, rMoment * 0.85) + rShear * 0.35;
      } else if (el.type === 'beam' || el.type === 'floor' || el.type === 'roof') {
        combined = Math.hypot(rMoment, rShear * 0.72) + rAxial * 0.20;
      } else {
        combined = Math.max(rAxial, rShear, rMoment);
      }

      if (el.integrity <= 0.02) {
        combined = Math.max(combined, 1.4);
      }

      el.stressRatio = combined;
      el.smoothStress += (combined - el.smoothStress) * Math.min(1, dt * 14);
      el.smoothDeflection.lerp(el.deflection, Math.min(1, dt * 12));

      if (el.integrity <= 0.02) {
        el.failureMode = 'IMPACT SHATTER';
      } else if (combined >= 1.0) {
        if (el.type === 'window') el.failureMode = 'RACKING SHATTER';
        else if (rMoment >= rAxial && rMoment >= rShear) el.failureMode = 'BENDING SNAP';
        else if (rShear >= rAxial) el.failureMode = 'SHEAR FAILURE';
        else el.failureMode = el.type === 'column' ? 'COMPRESSION BUCKLE' : 'CRUSHING';
      } else if (combined >= 0.80) {
        el.failureMode = mat.ductility > 0.25 ? 'YIELDING' : 'CRACKING';
      } else {
        el.failureMode = 'INTACT';
      }

      if (combined > peakStress) peakStress = combined;

      for (const j of el.joints) {
        if (j.intact) {
          j.utilization = Math.max(j.utilization, combined);
        }
      }

      if (combined >= 1.0 && !def.isGrounded) {
        const overloadBoost = 1.0 + Math.max(0, combined - 1.0) * 3.8;
        el.overstressTimer += dt * overloadBoost;
        el.integrity = Math.max(0, el.integrity - dt * 0.55 * overloadBoost);

        if (el.overstressTimer >= mat.yieldDelay || combined >= 1.85 || el.integrity <= 0.02) {
          newlyFractured.push(el);
        }
      } else if (combined >= 0.86 && !def.isGrounded) {
        el.overstressTimer = Math.max(0, el.overstressTimer - dt * 0.3);
      } else {
        el.overstressTimer = Math.max(0, el.overstressTimer - dt * 1.5);
      }

      el.dynamicLoadKN *= Math.exp(-dt * 9.5);
      if (el.dynamicLoadKN < 0.2) el.dynamicLoadKN = 0;
      el.dynamicLateralForce.multiplyScalar(Math.exp(-dt * 9.5));
    }

    for (const lp of loadPaths) {
      lp.stress = lp.joint ? lp.joint.utilization : 0.2;
    }
    this.loadPaths = loadPaths;
    this.peakStress = peakStress;

    const intactFraction = groundedElements.length / Math.max(1, this.elements.length);
    const stressSafety = Math.max(0, 1.0 - Math.max(0, peakStress - 0.55) * 1.45);
    this.stabilityIndex = Math.max(0, Math.min(1, intactFraction * (0.45 + 0.55 * stressSafety)));

    this.lastSolveMs = performance.now() - t0;
    return { newlyDisconnected, newlyFractured };
  }

  disconnectElement(el) {
    for (const j of el.joints) {
      j.intact = false;
    }
    this.topologyDirty = true;
  }
}
