import { BAY, FLOOR_H, BASE_Y } from './structuralSolver.js';

/**
 * Helper factories that place modular building elements strictly on the
 * architectural metric grid so all columns, beams, walls, floor slabs, stairs,
 * curtain-wall windows, roofs, and foundations align with millimeter precision.
 */
function fnd(gx, gz, material = 'concrete') {
  return { type: 'foundation', x: gx * BAY, y: BASE_Y * 0.5, z: gz * BAY, rotY: 0, material };
}

function col(gx, gy, gz, material = 'concrete') {
  return {
    type: 'column',
    x: gx * BAY,
    y: BASE_Y + (gy + 0.5) * FLOOR_H,
    z: gz * BAY,
    rotY: 0,
    material,
  };
}

function beamX(gx, gyTop, gz, material = 'steel') {
  // Beam along X from gx to gx+1 at top of story gyTop-1 (datum gyTop)
  return {
    type: 'beam',
    x: (gx + 0.5) * BAY,
    y: BASE_Y + gyTop * FLOOR_H - 0.16,
    z: gz * BAY,
    rotY: 0,
    material,
  };
}

function beamZ(gx, gyTop, gz, material = 'steel') {
  return {
    type: 'beam',
    x: gx * BAY,
    y: BASE_Y + gyTop * FLOOR_H - 0.16,
    z: (gz + 0.5) * BAY,
    rotY: Math.PI * 0.5,
    material,
  };
}

function wallX(gx, gy, gz, material = 'concrete') {
  return {
    type: 'wall',
    x: (gx + 0.5) * BAY,
    y: BASE_Y + (gy + 0.5) * FLOOR_H,
    z: gz * BAY,
    rotY: 0,
    material,
  };
}

function wallZ(gx, gy, gz, material = 'concrete') {
  return {
    type: 'wall',
    x: gx * BAY,
    y: BASE_Y + (gy + 0.5) * FLOOR_H,
    z: (gz + 0.5) * BAY,
    rotY: Math.PI * 0.5,
    material,
  };
}

function winX(gx, gy, gz) {
  return {
    type: 'window',
    x: (gx + 0.5) * BAY,
    y: BASE_Y + (gy + 0.5) * FLOOR_H,
    z: gz * BAY,
    rotY: 0,
    material: 'glass',
  };
}

function winZ(gx, gy, gz) {
  return {
    type: 'window',
    x: gx * BAY,
    y: BASE_Y + (gy + 0.5) * FLOOR_H,
    z: (gz + 0.5) * BAY,
    rotY: Math.PI * 0.5,
    material: 'glass',
  };
}

function slab(gx, gyLevel, gz, material = 'concrete') {
  return {
    type: 'floor',
    x: (gx + 0.5) * BAY,
    y: BASE_Y + gyLevel * FLOOR_H,
    z: (gz + 0.5) * BAY,
    rotY: 0,
    material,
  };
}

function stair(gx, gy, gz, rotY = 0, material = 'concrete') {
  return {
    type: 'stair',
    x: (gx + 0.5) * BAY,
    y: BASE_Y + (gy + 0.5) * FLOOR_H,
    z: (gz + 0.5) * BAY,
    rotY,
    material,
  };
}

function roof(gx, gyLevel, gz, material = 'steel', variant = 'flat') {
  const yOff = variant === 'pitched' ? 0.56 : 0.24;
  return {
    type: 'roof',
    variant,
    x: (gx + 0.5) * BAY,
    y: BASE_Y + gyLevel * FLOOR_H + yOff,
    z: (gz + 0.5) * BAY,
    rotY: 0,
    material,
  };
}

function hvac(gx, gyLevel, gz) {
  return {
    type: 'hvac',
    x: (gx + 0.5) * BAY,
    y: BASE_Y + gyLevel * FLOOR_H + 1.02,
    z: (gz + 0.5) * BAY,
    rotY: 0,
    material: 'steel',
  };
}

/**
 * PRESET 1: 5-Story Mixed-Use Urban Tower (Hero Building)
 * - 3x2 bay footprint (12m x 8m), 5 stories (17.5m tall)
 * - Concrete foundations & lower-story RC columns + upper steel H-columns
 * - Rear precast concrete shear core + timber accent partitions
 * - Full wide-flange steel I-beam frame + ribbed concrete & timber floor decks
 * - Open multi-story interior staircase clearly visible through curtain glass
 * - Architectural glass curtain walls on front & sides
 * - Steel-truss parapet roof + twin mechanical HVAC rooftop chillers
 */
function buildUrbanTower() {
  const list = [];
  const xCols = [-1.5, -0.5, 0.5, 1.5]; // 3 bays: -1.5..-0.5, -0.5..0.5, 0.5..1.5
  const zCols = [-1, 0, 1];             // 2 bays: -1..0, 0..1
  const xBays = [-1.5, -0.5, 0.5];
  const zBays = [-1, 0];
  const stories = 5;

  // Foundations
  for (const gx of xCols) {
    for (const gz of zCols) {
      list.push(fnd(gx, gz, 'concrete'));
    }
  }

  for (let s = 0; s < stories; s++) {
    // Ground & 2nd floor heavy RC columns; upper 3 stories exposed structural steel H-columns
    const colMat = s < 2 ? 'concrete' : 'steel';
    for (const gx of xCols) {
      for (const gz of zCols) {
        list.push(col(gx, s, gz, colMat));
      }
    }

    // Steel I-beam frame grid at top of each story
    for (const bx of xBays) {
      for (const gz of zCols) {
        list.push(beamX(bx, s + 1, gz, 'steel'));
      }
    }
    for (const gx of xCols) {
      for (const bz of zBays) {
        list.push(beamZ(gx, s + 1, bz, 'steel'));
      }
    }

    // Rear structural concrete shear wall core (z = -1, center & right bays) + side concrete shear bay
    list.push(wallX(-0.5, s, -1, 'concrete'));
    list.push(wallX(0.5, s, -1, 'concrete'));
    if (s < 3) {
      list.push(wallZ(-1.5, s, -1, 'concrete'));
    } else {
      list.push(winZ(-1.5, s, -1));
    }

    // Interior timber acoustic shear partition on alternating floors
    if (s >= 1 && s <= 3) {
      list.push(wallZ(0.5, s, -1, 'wood'));
    }

    // Rear left & full front/right panoramic glass curtain wall
    list.push(winX(-1.5, s, -1));
    // Front facade (z = +1): open double-height lobby entrance on ground center bay, glass everywhere else!
    if (s > 0) {
      list.push(winX(-0.5, s, 1));
    }
    list.push(winX(-1.5, s, 1));
    list.push(winX(0.5, s, 1));

    // Side curtain glass
    list.push(winZ(-1.5, s, 0));
    list.push(winZ(1.5, s, 0));
    list.push(winZ(1.5, s, -1));

    // Floor slabs at top of story s (floors 1..4; story 4 top gets roof panels!)
    if (s < stories - 1) {
      for (const bx of xBays) {
        for (const bz of zBays) {
          // Leave stair atrium opening at right-front bay (bx = 0.5, bz = 0) so stairs climb cleanly through!
          if (bx === 0.5 && bz === 0) continue;
          // Warm timber mezzanine slab on floor 3 & 4 left bay to showcase wood slab physics!
          const slabMat = (s >= 2 && bx === -1.5 && bz === 0) ? 'wood' : 'concrete';
          list.push(slab(bx, s + 1, bz, slabMat));
        }
      }
    }

    // Continuous switchback architectural staircase in bay (bx = 0.5, bz = 0)
    list.push(stair(0.5, s, 0, s % 2 === 0 ? 0 : Math.PI, s < 2 ? 'concrete' : 'steel'));
  }

  // Roof deck panels across top level (gy = 5)
  for (const bx of xBays) {
    for (const bz of zBays) {
      list.push(roof(bx, stories, bz, 'steel', 'flat'));
    }
  }

  // Rooftop mechanical HVAC chillers (realistic top heavy dead load)
  list.push(hvac(-0.5, stories, -1));
  list.push(hvac(0.5, stories, -1));

  return list;
}

/**
 * PRESET 2: 3-Story Mass-Timber & Concrete Loft
 * - Concrete spread footings & concrete ground podium core
 * - Heavy glulam timber columns, beams, framed timber walls, and timber joist floors
 * - Panoramic curtain glass facade + exposed interior timber staircase
 * - Dramatic architectural pitched gable truss roof!
 */
function buildTimberLoft() {
  const list = [];
  const xCols = [-1.5, -0.5, 0.5, 1.5];
  const zCols = [-1, 0, 1];
  const xBays = [-1.5, -0.5, 0.5];
  const zBays = [-1, 0];
  const stories = 3;

  for (const gx of xCols) {
    for (const gz of zCols) {
      list.push(fnd(gx, gz, 'concrete'));
    }
  }

  for (let s = 0; s < stories; s++) {
    const colMat = s === 0 ? 'concrete' : 'wood';
    const beamMat = s === 0 ? 'steel' : 'wood';

    for (const gx of xCols) {
      for (const gz of zCols) {
        list.push(col(gx, s, gz, colMat));
      }
    }

    for (const bx of xBays) {
      for (const gz of zCols) {
        list.push(beamX(bx, s + 1, gz, beamMat));
      }
    }
    for (const gx of xCols) {
      for (const bz of zBays) {
        list.push(beamZ(gx, s + 1, bz, beamMat));
      }
    }

    // Concrete shear core on ground floor rear, timber shear walls above
    list.push(wallX(-0.5, s, -1, s === 0 ? 'concrete' : 'wood'));
    list.push(wallZ(-1.5, s, -1, s === 0 ? 'concrete' : 'wood'));
    list.push(wallZ(1.5, s, -1, 'wood'));

    // Expansive glass curtain walls on front & sides
    list.push(winX(-1.5, s, -1));
    list.push(winX(0.5, s, -1));
    list.push(winX(-1.5, s, 1));
    if (s > 0) list.push(winX(-0.5, s, 1));
    list.push(winX(0.5, s, 1));
    list.push(winZ(-1.5, s, 0));
    list.push(winZ(1.5, s, 0));

    // Concrete podium transfer slab on floor 1, heavy timber joist floor decks above
    if (s < stories - 1) {
      for (const bx of xBays) {
        for (const bz of zBays) {
          if (bx === -0.5 && bz === 0) continue; // Central stair atrium
          list.push(slab(bx, s + 1, bz, s === 0 ? 'concrete' : 'wood'));
        }
      }
    }

    list.push(stair(-0.5, s, 0, s % 2 === 0 ? 0 : Math.PI, 'wood'));
  }

  // Architectural pitched truss roof modules!
  for (const bx of xBays) {
    for (const bz of zBays) {
      list.push(roof(bx, stories, bz, 'wood', 'pitched'));
    }
  }

  return list;
}

/**
 * PRESET 3: Twin-Tower Cantilevered Skybridge (5 Stories)
 * - Two 1x2 bay towers flanking an open 4m central sky-atrium chasm
 * - Connected across Floors 3, 4, and 5 by a suspended steel-frame & glass skybridge!
 * - Incredible demonstration of horizontal load transfer & asymmetric torsional collapse!
 */
function buildSkybridge() {
  const list = [];
  const leftCols = [-2, -1];
  const rightCols = [1, 2];
  const zCols = [-1, 0, 1];
  const zBays = [-1, 0];
  const stories = 5;

  // Foundations under both twin towers ONLY (center chasm is completely open!)
  for (const gx of [...leftCols, ...rightCols]) {
    for (const gz of zCols) {
      list.push(fnd(gx, gz, 'concrete'));
    }
  }

  for (let s = 0; s < stories; s++) {
    const colMat = s < 2 ? 'concrete' : 'steel';

    // Twin tower columns
    for (const gx of [...leftCols, ...rightCols]) {
      for (const gz of zCols) {
        list.push(col(gx, s, gz, colMat));
      }
    }

    // Tower beams
    for (const gz of zCols) {
      list.push(beamX(-2, s + 1, gz, 'steel'));
      list.push(beamX(1, s + 1, gz, 'steel'));
    }
    for (const gx of [...leftCols, ...rightCols]) {
      for (const bz of zBays) {
        list.push(beamZ(gx, s + 1, bz, 'steel'));
      }
    }

    // Outer shear walls anchoring each tower
    list.push(wallZ(-2, s, -1, 'concrete'));
    list.push(wallZ(2, s, -1, 'concrete'));
    list.push(wallX(-2, s, -1, 'concrete'));
    list.push(wallX(1, s, -1, 'concrete'));

    // Glass facade
    list.push(winX(-2, s, 1));
    list.push(winX(1, s, 1));
    list.push(winZ(-2, s, 0));
    list.push(winZ(2, s, 0));

    // Tower slabs
    if (s < stories - 1) {
      list.push(slab(-2, s + 1, -1, 'concrete'));
      list.push(slab(1, s + 1, -1, 'concrete'));
      // Front bays have stairs on left tower, slabs on right tower
      list.push(slab(1, s + 1, 0, 'concrete'));
      if (s % 2 === 1) list.push(slab(-2, s + 1, 0, 'concrete'));
    }
    list.push(stair(-2, s, 0, s % 2 === 0 ? 0 : Math.PI, 'steel'));

    // SKYBRIDGE spanning across chasm (gx = -1..+1 -> two center bays: -1..0 and 0..+1? No: left inner is -1, right inner is +1 -> 2 bays! Wait: let's make chasm 1 bay from -0.5 to +0.5!)
  }

  // Wait: let's re-index columns cleanly so central chasm is exactly 1 full structural BAY (4m):
  // Left tower x in [-1.5, -0.5], Chasm x in [-0.5, +0.5], Right tower x in [+0.5, +1.5]!
  // Let's rebuild cleanly below so beam spans match BAY = 4.0m identically!
  return buildSkybridgeExact();
}

function buildSkybridgeExact() {
  const list = [];
  const leftCols = [-1.5, -0.5];
  const rightCols = [0.5, 1.5];
  const zCols = [-1, 0, 1];
  const zBays = [-1, 0];
  const stories = 5;

  for (const gx of [...leftCols, ...rightCols]) {
    for (const gz of zCols) {
      list.push(fnd(gx, gz, 'concrete'));
    }
  }

  for (let s = 0; s < stories; s++) {
    const colMat = s < 2 ? 'concrete' : 'steel';

    for (const gx of [...leftCols, ...rightCols]) {
      for (const gz of zCols) {
        list.push(col(gx, s, gz, colMat));
      }
    }

    // Left & right tower beams
    for (const gz of zCols) {
      list.push(beamX(-1.5, s + 1, gz, 'steel'));
      list.push(beamX(0.5, s + 1, gz, 'steel'));
    }
    for (const gx of [...leftCols, ...rightCols]) {
      for (const bz of zBays) {
        list.push(beamZ(gx, s + 1, bz, 'steel'));
      }
    }

    // Outer concrete shear core walls
    list.push(wallZ(-1.5, s, -1, 'concrete'));
    list.push(wallZ(1.5, s, -1, 'concrete'));
    list.push(wallX(-1.5, s, -1, 'concrete'));
    list.push(wallX(0.5, s, -1, 'concrete'));

    // Curtain glass on tower exteriors & atrium faces
    list.push(winX(-1.5, s, 1));
    list.push(winX(0.5, s, 1));
    list.push(winZ(-1.5, s, 0));
    list.push(winZ(1.5, s, 0));
    if (s < 2) {
      list.push(winZ(-0.5, s, 0));
      list.push(winZ(0.5, s, 0));
    }

    // Tower slabs
    if (s < stories - 1) {
      list.push(slab(-1.5, s + 1, -1, 'concrete'));
      list.push(slab(0.5, s + 1, -1, 'concrete'));
      list.push(slab(0.5, s + 1, 0, 'concrete'));
    }
    list.push(stair(-1.5, s, 0, s % 2 === 0 ? 0 : Math.PI, 'steel'));

    // SUSPENDED SKYBRIDGE spanning central chasm (bx = -0.5) on Stories 3, 4, 5 (s = 2, 3, 4)!
    if (s >= 2) {
      // Heavy steel transfer girders bridging between the two towers!
      for (const gz of zCols) {
        list.push(beamX(-0.5, s, gz, 'steel'));
        if (s === stories - 1) {
          list.push(beamX(-0.5, s + 1, gz, 'steel'));
        }
      }
      // Skybridge floor deck slabs
      list.push(slab(-0.5, s, -1, 'concrete'));
      list.push(slab(-0.5, s, 0, 'wood'));
      // Panoramic glass skybridge walls
      list.push(winX(-0.5, s, 1));
      list.push(winX(-0.5, s, -1));
    }
  }

  // Roofs across both towers AND across the skybridge!
  for (const bx of [-1.5, -0.5, 0.5]) {
    for (const bz of zBays) {
      list.push(roof(bx, stories, bz, 'steel', 'flat'));
    }
  }
  list.push(hvac(-1.5, stories, -1));
  list.push(hvac(0.5, stories, -1));

  return list;
}

/**
 * PRESET 4: Open Engineering Build Pad
 * Ready for custom user construction with 4x3 anchored concrete footings!
 */
function buildEmptyPad() {
  const list = [];
  for (const gx of [-1.5, -0.5, 0.5, 1.5]) {
    for (const gz of [-1, 0, 1]) {
      list.push(fnd(gx, gz, 'concrete'));
    }
  }
  return list;
}

export const BUILDING_PRESETS = {
  tower: {
    id: 'tower',
    name: '5-Story Mixed-Use Tower',
    subtitle: 'RC podium, steel upper frame, shear core, curtain glass & rooftop HVAC',
    cameraPos: [20, 15, 22],
    cameraTarget: [0, 8.2, 0],
    build: buildUrbanTower,
  },
  loft: {
    id: 'loft',
    name: 'Timber-Concrete Loft',
    subtitle: 'Heavy glulam timber frame on concrete podium with pitched gable trusses',
    cameraPos: [18, 12, 19],
    cameraTarget: [0, 5.5, 0],
    build: buildTimberLoft,
  },
  skybridge: {
    id: 'skybridge',
    name: 'Twin-Tower Skybridge',
    subtitle: 'Two 5-story towers linked by a 3-level suspended steel & glass bridge',
    cameraPos: [22, 15, 23],
    cameraTarget: [0, 8.5, 0],
    build: buildSkybridge,
  },
  sandbox: {
    id: 'sandbox',
    name: 'Open Build Pad',
    subtitle: 'Pre-anchored concrete foundation grid for custom structural construction',
    cameraPos: [16, 11, 17],
    cameraTarget: [0, 3.0, 0],
    build: buildEmptyPad,
  },
};
