import * as THREE from 'three';
import { TerrainSystem } from '../world/Terrain';
import { SnowSimulation } from '../snow/SnowSimulation';
import { SnowParticleSystems } from '../particles/SnowParticles';
import { WeatherSystem } from '../weather/WeatherSystem';
import { AudioManager } from '../audio/AudioManager';
import { SnowTerrainUniforms } from '../shaders/SnowTerrainMaterial';
import {
  MouseTool,
  SimulationParams,
  STAMP_MODE_DIG,
  STAMP_MODE_GUST_SCOUR,
  STAMP_MODE_PILE,
  STAMP_MODE_SMOOTH,
} from '../types';
import { clamp } from '../utils/noise';

const TOOL_COLORS: Record<MouseTool, number> = {
  navigate: 0x63d7ff,
  pile: 0x7ef3ff,
  dig: 0xff9f59,
  smooth: 0xa2f5b4,
  gust: 0xb79cff,
};

export class SnowManipulator {
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly hitPoint = new THREE.Vector3();
  private readonly lastDragWorld = new THREE.Vector3();
  private hasHit = false;
  private isDragging = false;
  private gustCooldown = 0;

  private readonly terrain: TerrainSystem;
  private readonly snowSim: SnowSimulation;
  private readonly particles: SnowParticleSystems;
  private readonly weather: WeatherSystem;
  private readonly audio: AudioManager;
  private readonly terrainUniforms: SnowTerrainUniforms;

  constructor(
    domElement: HTMLElement,
    camera: THREE.PerspectiveCamera,
    terrain: TerrainSystem,
    snowSim: SnowSimulation,
    particles: SnowParticleSystems,
    weather: WeatherSystem,
    audio: AudioManager,
    terrainUniforms: SnowTerrainUniforms,
    getParams: () => SimulationParams
  ) {
    this.terrain = terrain;
    this.snowSim = snowSim;
    this.particles = particles;
    this.weather = weather;
    this.audio = audio;
    this.terrainUniforms = terrainUniforms;

    const updateRay = (e: PointerEvent) => {
      const rect = domElement.getBoundingClientRect();
      this.ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.ndc, camera);
      this.hasHit = this.raycastTerrainAnalytical(this.raycaster.ray, this.hitPoint);
    };

    domElement.addEventListener('pointermove', (e) => {
      const params = getParams();
      if (params.mouseTool === 'navigate') {
        this.terrainUniforms.uBrushActive.value = 0;
        return;
      }
      updateRay(e);
      if (this.hasHit) {
        this.terrainUniforms.uBrushPos.value.copy(this.hitPoint);
        this.terrainUniforms.uBrushRadius.value = params.brushRadius;
        this.terrainUniforms.uBrushColor.value.setHex(TOOL_COLORS[params.mouseTool]);
        this.terrainUniforms.uBrushActive.value = 1;

        if (this.isDragging) {
          this.applyActiveTool(params, false);
        }
      } else {
        this.terrainUniforms.uBrushActive.value = 0;
      }
    });

    domElement.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const params = getParams();
      if (params.mouseTool === 'navigate') return;
      updateRay(e);
      if (this.hasHit) {
        this.isDragging = true;
        this.lastDragWorld.copy(this.hitPoint);
        this.applyActiveTool(params, true);
      }
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    domElement.addEventListener(
      'wheel',
      (e) => {
        const params = getParams();
        if (params.mouseTool !== 'navigate') {
          e.preventDefault();
          params.brushRadius = clamp(params.brushRadius + (e.deltaY > 0 ? -0.35 : 0.35), 0.8, 7.5);
          this.terrainUniforms.uBrushRadius.value = params.brushRadius;
        }
      },
      { passive: false }
    );
  }

  // Fast raymarch against analytical terrain + live snow surface (zero heavy mesh raycast cost!)
  private raycastTerrainAnalytical(ray: THREE.Ray, out: THREE.Vector3): boolean {
    const maxDist = 130;
    let prevT = 0.5;
    let prevDiff = 999;

    for (let t = 0.5; t <= maxDist; t += 0.9) {
      const x = ray.origin.x + ray.direction.x * t;
      const y = ray.origin.y + ray.direction.y * t;
      const z = ray.origin.z + ray.direction.z * t;
      const surfY = this.terrain.getWalkableHeight(x, z) + this.snowSim.getSnowAtCPU(x, z).effectiveDepth;
      const diff = y - surfY;
      if (diff <= 0) {
        // Binary refine intersection for sub-centimeter brush precision
        let lo = prevT;
        let hi = t;
        for (let iter = 0; iter < 6; iter++) {
          const mid = (lo + hi) * 0.5;
          const mx = ray.origin.x + ray.direction.x * mid;
          const my = ray.origin.y + ray.direction.y * mid;
          const mz = ray.origin.z + ray.direction.z * mid;
          const ms = this.terrain.getWalkableHeight(mx, mz) + this.snowSim.getSnowAtCPU(mx, mz).effectiveDepth;
          if (my - ms <= 0) hi = mid;
          else lo = mid;
        }
        const hitT = (lo + hi) * 0.5;
        out.set(
          ray.origin.x + ray.direction.x * hitT,
          ray.origin.y + ray.direction.y * hitT,
          ray.origin.z + ray.direction.z * hitT
        );
        return true;
      }
      prevT = t;
      prevDiff = diff;
    }
    void prevDiff;
    return false;
  }

  private applyActiveTool(params: SimulationParams, isClickStart: boolean): void {
    const tool = params.mouseTool;
    const r = params.brushRadius;
    const p = this.hitPoint;

    if (tool === 'pile') {
      this.snowSim.queueStamp({
        x: p.x,
        z: p.z,
        yaw: 0,
        radiusX: r,
        radiusZ: r,
        strength: isClickStart ? 0.24 : 0.11,
        mode: STAMP_MODE_PILE,
        mirror: 0,
      });
      this.particles.emitPowderBurst(p.x, p.y + 0.15, p.z, 18, r * 0.65, 1.8, 0, 0, 0.72);
    } else if (tool === 'dig') {
      this.snowSim.queueStamp({
        x: p.x,
        z: p.z,
        yaw: 0,
        radiusX: r,
        radiusZ: r,
        strength: isClickStart ? 0.28 : 0.14,
        mode: STAMP_MODE_DIG,
        mirror: 0,
      });
      this.particles.emitPowderBurst(p.x, p.y + 0.1, p.z, 26, r * 0.75, 2.4, 0, 0, 0.78);
      if (isClickStart) this.audio.playFootstep(0.65, false);
    } else if (tool === 'smooth') {
      this.snowSim.queueStamp({
        x: p.x,
        z: p.z,
        yaw: 0,
        radiusX: r * 1.15,
        radiusZ: r * 1.15,
        strength: 0.36,
        mode: STAMP_MODE_SMOOTH,
        mirror: 0,
      });
      this.particles.emitPowderBurst(p.x, p.y + 0.1, p.z, 8, r * 0.6, 0.9, 0, 0, 0.55);
    } else if (tool === 'gust') {
      const dx = p.x - this.lastDragWorld.x;
      const dz = p.z - this.lastDragWorld.z;
      const dragLen = Math.hypot(dx, dz);
      const dirX = dragLen > 0.25 ? dx / dragLen : this.weather.windDirX;
      const dirZ = dragLen > 0.25 ? dz / dragLen : this.weather.windDirZ;
      const gustYaw = Math.atan2(dirX, dirZ);

      // Scour snow upwind & drift downwind!
      this.snowSim.queueStamp({
        x: p.x,
        z: p.z,
        yaw: gustYaw,
        radiusX: r * 1.4,
        radiusZ: r * 2.1,
        strength: 0.18,
        mode: STAMP_MODE_GUST_SCOUR,
        mirror: 0,
      });

      // Emit billowing directional wind-driven snow plume
      this.particles.emitPowderBurst(p.x, p.y + 0.35, p.z, 46, r * 0.9, 2.8, dirX * 5.2, dirZ * 5.2, 0.95);

      if (isClickStart || this.gustCooldown <= 0) {
        this.weather.spawnLocalizedGust(p.x, p.y, p.z, dirX, dirZ, 1.85, Math.max(12, r * 4.2));
        this.audio.playWindGust(0.95);
        this.gustCooldown = 0.65;
      }
      this.lastDragWorld.copy(p);
    }
  }

  public update(dt: number, params: SimulationParams): void {
    this.gustCooldown = Math.max(0, this.gustCooldown - dt);
    if (params.mouseTool === 'navigate') {
      this.terrainUniforms.uBrushActive.value = 0;
    }
  }
}
