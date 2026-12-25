import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { WEATHER_PRESETS, OceanParams } from '../src/sim/OceanParams';
import { computeWaveComponents, sampleOceanSurface } from '../src/sim/WaveModel';
import { FloatingBody, BuoyancyWorld } from '../src/sim/BuoyancyPhysics';
import { BoatController, createBoatBody } from '../src/sim/BoatController';
import { sampleTerrainHeight } from '../src/sim/TerrainField';

function makeTestCrate(pos: THREE.Vector3): FloatingBody {
  const size = 1.2;
  const h = size * 0.42;
  return new FloatingBody({
    id: 'test-crate',
    mass: 320,
    displacedVolume: 1.0,
    dimensions: new THREE.Vector3(size, size, size),
    collisionRadius: 0.75,
    bottomOffset: 0.55,
    linearDrag: new THREE.Vector3(240, 420, 240),
    quadraticDrag: new THREE.Vector3(160, 220, 160),
    angularDrag: new THREE.Vector3(180, 160, 180),
    windage: 0,
    rightingTorque: 260,
    samplePoints: [
      { localPos: new THREE.Vector3(-h, -h, -h), radius: 0.4, volumeWeight: 1 },
      { localPos: new THREE.Vector3(h, -h, -h), radius: 0.4, volumeWeight: 1 },
      { localPos: new THREE.Vector3(-h, -h, h), radius: 0.4, volumeWeight: 1 },
      { localPos: new THREE.Vector3(h, -h, h), radius: 0.4, volumeWeight: 1 },
    ],
    initialPosition: pos,
  });
}

describe('BuoyancyPhysics & BoatController', () => {
  it('settles a dropped floating crate to stable Archimedes equilibrium in calm water', () => {
    const flatWater: OceanParams = {
      ...WEATHER_PRESETS.calm,
      windSpeed: 0,
      waveHeight: 0.05,
      stormIntensity: 0,
    };
    const waves = computeWaveComponents(flatWater);
    const world = new BuoyancyWorld();
    const crate = world.addBody(makeTestCrate(new THREE.Vector3(10, 4.0, 10)));

    let t = 0;
    for (let i = 0; i < 420; i++) {
      world.step(1 / 60, t, waves, flatWater);
      t += 1 / 60;
    }

    // Crate should float near the waterline (not sunk, not launched into sky)
    expect(crate.position.y).toBeGreaterThan(-0.4);
    expect(crate.position.y).toBeLessThan(0.95);
    expect(Math.abs(crate.velocity.y)).toBeLessThan(0.25);
    expect(crate.submergedFraction).toBeGreaterThan(0.15);
    expect(crate.submergedFraction).toBeLessThan(0.85);
  });

  it('self-rights a heeled boat back toward upright attitude via hydrostatic righting torque', () => {
    const calm = WEATHER_PRESETS.calm;
    const waves = computeWaveComponents(calm);
    const world = new BuoyancyWorld();
    const boat = world.addBody(createBoatBody(new THREE.Vector3(10, 0.2, 12), 0));

    // Apply a dramatic 42-degree roll tilt
    boat.quaternion.setFromEuler(new THREE.Euler(0, 0, THREE.MathUtils.degToRad(42)));

    let t = 0;
    for (let i = 0; i < 300; i++) {
      world.step(1 / 60, t, waves, calm);
      t += 1 / 60;
    }

    const upWorld = new THREE.Vector3(0, 1, 0).applyQuaternion(boat.quaternion);
    expect(upWorld.y).toBeGreaterThan(0.94); // within ~20 deg of vertical
  });

  it('makes floating objects heave and pitch in response to passing storm swells', () => {
    const gale = WEATHER_PRESETS.gale;
    const waves = computeWaveComponents(gale);
    const world = new BuoyancyWorld();
    const crate = world.addBody(makeTestCrate(new THREE.Vector3(14, 0.2, 14)));

    let minY = Infinity;
    let maxY = -Infinity;
    let maxTilt = 0;
    let t = 0;
    for (let i = 0; i < 480; i++) {
      world.step(1 / 60, t, waves, gale);
      t += 1 / 60;
      if (i > 90) {
        minY = Math.min(minY, crate.position.y);
        maxY = Math.max(maxY, crate.position.y);
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(crate.quaternion);
        maxTilt = Math.max(maxTilt, Math.acos(THREE.MathUtils.clamp(up.y, -1, 1)));
      }
    }

    expect(maxY - minY).toBeGreaterThan(0.45);
    expect(maxTilt).toBeGreaterThan(0.05);

    // Confirm crate remains close to the local ocean surface
    const surf = sampleOceanSurface(crate.position.x, crate.position.z, t, waves, gale.waterDepth);
    expect(Math.abs(crate.position.y - surf.height)).toBeLessThan(1.6);
  });

  it('accelerates, steers, and brakes the interactive boat predictably', () => {
    const calm = { ...WEATHER_PRESETS.calm, windSpeed: 1, waveHeight: 0.1, stormIntensity: 0 };
    const waves = computeWaveComponents(calm);
    const world = new BuoyancyWorld();
    const boat = world.addBody(createBoatBody(new THREE.Vector3(15, 0.2, 18), 0));
    const ctrl = new BoatController(boat);

    // Let boat settle first
    let t = 0;
    for (let i = 0; i < 60; i++) {
      world.step(1 / 60, t, waves, calm);
      t += 1 / 60;
    }

    const startZ = boat.position.z;
    // Apply full forward throttle for 3 seconds (boat faces -Z at yaw=0)
    for (let i = 0; i < 180; i++) {
      ctrl.applyControls({ throttle: 1, steer: 0, boost: false, brake: false }, 1 / 60);
      world.step(1 / 60, t, waves, calm);
      t += 1 / 60;
    }
    const telAfterAccel = ctrl.getTelemetry();
    expect(boat.position.z).toBeLessThan(startZ - 6.0);
    expect(telAfterAccel.speedKnots).toBeGreaterThan(6.0);

    // Apply starboard turn (+steer) for 2 seconds -> heading increases clockwise from 0 deg
    const headingBeforeTurn = telAfterAccel.headingDeg;
    for (let i = 0; i < 120; i++) {
      ctrl.applyControls({ throttle: 0.7, steer: 1, boost: false, brake: false }, 1 / 60);
      world.step(1 / 60, t, waves, calm);
      t += 1 / 60;
    }
    const headingAfterTurn = ctrl.getTelemetry().headingDeg;
    const deltaHdg = ((headingAfterTurn - headingBeforeTurn + 540) % 360) - 180;
    expect(deltaHdg).toBeGreaterThan(20);

    // Apply sea brake -> speed decreases markedly
    const speedBeforeBrake = ctrl.getTelemetry().speedMs;
    for (let i = 0; i < 120; i++) {
      ctrl.applyControls({ throttle: 0, steer: 0, boost: false, brake: true }, 1 / 60);
      world.step(1 / 60, t, waves, calm);
      t += 1 / 60;
    }
    expect(ctrl.getTelemetry().speedMs).toBeLessThan(speedBeforeBrake * 0.35);
  });

  it('prevents the boat from tunneling beneath island terrain and resolves body collisions', () => {
    const calm = WEATHER_PRESETS.calm;
    const waves = computeWaveComponents(calm);
    const world = new BuoyancyWorld();

    // Place boat right near the sloping island beach and drive toward the island peak (-50, -52)
    const boat = world.addBody(createBoatBody(new THREE.Vector3(-28, 0.4, -30), 0.78));
    const ctrl = new BoatController(boat);
    const crate = world.addBody(makeTestCrate(new THREE.Vector3(-26, 0.3, -28)));

    let t = 0;
    for (let i = 0; i < 240; i++) {
      ctrl.applyControls({ throttle: 1, steer: 0, boost: false, brake: false }, 1 / 60);
      world.step(1 / 60, t, waves, calm);
      t += 1 / 60;
      const bed = sampleTerrainHeight(boat.position.x, boat.position.z, calm.waterDepth);
      expect(boat.position.y).toBeGreaterThanOrEqual(bed - 0.1);
    }

    // Also verify collision separation between boat and crate placed overlapping
    boat.position.set(10, 0.2, 10);
    crate.position.set(10.5, 0.2, 10);
    boat.velocity.set(4, 0, 0);
    crate.velocity.set(0, 0, 0);
    world.step(1 / 60, t, waves, calm);
    const horizDist = Math.hypot(crate.position.x - boat.position.x, crate.position.z - boat.position.z);
    expect(horizDist).toBeGreaterThan(2.5);
    expect(crate.velocity.x).toBeGreaterThan(0.5);
  });
});
