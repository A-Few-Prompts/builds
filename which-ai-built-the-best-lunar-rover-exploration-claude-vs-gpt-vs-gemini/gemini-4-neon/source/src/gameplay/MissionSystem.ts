import * as THREE from 'three';
import { clamp } from '../math/noise';
import {
  AbandonedSite,
  ExpeditionDef,
  GameStatus,
  GameTelemetry,
  MineralSite,
  MissionToast,
  UpgradeKey,
  UpgradeLevels,
} from '../types';
import { PointsOfInterest } from '../world/PointsOfInterest';
import { LunarOutpost } from '../world/LunarOutpost';
import { PhysicsState } from '../rover/RoverPhysics';
import { LunarAudio } from '../audio/LunarAudio';

export interface UpgradeSpec {
  key: UpgradeKey;
  title: string;
  subtitle: string;
  costs: [number, number, number]; // Lv1->2, Lv2->3, Lv3->4
  statLine: (level: number) => string;
}

export const UPGRADE_SPECS: UpgradeSpec[] = [
  {
    key: 'battery',
    title: 'Solid-State Battery Array',
    subtitle: 'Expands reserve kWh capacity & solar trickle charging rate.',
    costs: [180, 340, 580],
    statLine: (lv) => {
      const cap = [100, 150, 215, 300][lv - 1];
      const sol = ['1.0×', '1.45×', '1.95×', '2.6×'][lv - 1];
      return `${cap} kWh • Solar ${sol}`;
    },
  },
  {
    key: 'suspension',
    title: 'Hydro-Pneumatic Suspension',
    subtitle: 'Absorbs heavy crater landings, stabilizes roll & reduces impact damage.',
    costs: [160, 320, 540],
    statLine: (lv) => {
      const red = ['0%', '22%', '44%', '64%'][lv - 1];
      return `Impact Damping -${red} DMG`;
    },
  },
  {
    key: 'tires',
    title: 'Titanium-Mesh Traction Tires',
    subtitle: 'Boosts loose crater regolith grip, hill-climbing torque & cuts wheel slip.',
    costs: [170, 330, 560],
    statLine: (lv) => {
      const grip = ['1.00×', '1.18×', '1.36×', '1.54×'][lv - 1];
      return `Traction ${grip} • Low Slip`;
    },
  },
  {
    key: 'scanner',
    title: 'Deep-Penetration Radar & Laser',
    subtitle: 'Longer detection radius for minerals/derelicts & faster sample extraction.',
    costs: [150, 290, 500],
    statLine: (lv) => {
      const rng = [240, 390, 620, 1050][lv - 1];
      const spd = ['3.0s', '2.3s', '1.7s', '1.2s'][lv - 1];
      return `Radar ${rng}m • Extract ${spd}`;
    },
  },
  {
    key: 'storage',
    title: 'Cargo Bay & Cryo O₂ Tanks',
    subtitle: 'Increases sample storage slots & oxygen supply for deep-crater expeditions.',
    costs: [160, 330, 550],
    statLine: (lv) => {
      const slots = [2, 3, 4, 6][lv - 1];
      const o2 = ['3:30', '5:00', '7:00', '9:30'][lv - 1];
      return `${slots} Samples • ${o2} O₂`;
    },
  },
];

export const EXPEDITIONS: ExpeditionDef[] = [
  {
    index: 1,
    code: 'EXP-01',
    title: 'Mare Tranquillitatis Survey',
    region: 'Near-Base Northern Flats',
    briefing: 'Collect 2 basalts near Selene Outpost and return to the service bay.',
    requiredSamples: 2,
    requiresRare: false,
    completionBonus: 220,
    targetCenter: new THREE.Vector2(0, -145),
  },
  {
    index: 2,
    code: 'EXP-02',
    title: 'Twin-Rim Crater Assay',
    region: 'Eastern Impact Complex',
    briefing: 'Traverse loose ejecta slopes east of base to sample 2 impact breccia veins.',
    requiredSamples: 2,
    requiresRare: false,
    completionBonus: 360,
    targetCenter: new THREE.Vector2(310, 80),
  },
  {
    index: 3,
    code: 'EXP-03',
    title: 'Serratus Basalt Ridge',
    region: 'Western Highland Scarp',
    briefing: 'Climb rocky highland ridges west of base and secure 3 anorthosite cores.',
    requiredSamples: 3,
    requiresRare: false,
    completionBonus: 540,
    targetCenter: new THREE.Vector2(-380, 95),
  },
  {
    index: 4,
    code: 'EXP-04',
    title: 'Copernicus Debris Basin',
    region: 'Southern Boulder Field',
    briefing: 'Navigate dense crater boulders south of base and return 3 deep-ejecta samples.',
    requiredSamples: 3,
    requiresRare: false,
    completionBonus: 720,
    targetCenter: new THREE.Vector2(-45, 505),
  },
  {
    index: 5,
    code: 'EXP-05',
    title: 'Tycho-IX Abyssal Crater',
    region: 'Distant Northeast Giant Crater',
    briefing: 'Descend into the distant Abyssal Crater, extract the Rare Mineral Core + 2 samples, and return to base.',
    requiredSamples: 2,
    requiresRare: true,
    completionBonus: 1500,
    targetCenter: new THREE.Vector2(520, -560),
  },
];

/**
 * Manages the full exploration & survival gameplay loop:
 * - Battery power, solar charging, oxygen consumption, vehicle hull integrity
 * - Mineral extraction (animated robotic arm), abandoned equipment salvaging
 * - 5 Scientific Expeditions + Rare Distant Crater Sample win condition
 * - Outpost docking auto-banking, repair, recharge, and 5-category upgrade system
 */
export class MissionSystem {
  public status: GameStatus = 'briefing';
  public failReason = '';
  public readonly upgrades: UpgradeLevels = {
    battery: 1,
    suspension: 1,
    tires: 1,
    scanner: 1,
    storage: 1,
  };

  public batteryKwh = 100;
  public oxygenSec = 210;
  public integrity = 100;
  public credits = 0;

  public currentExpedition = 1; // 1..5
  public expeditionsCompleted = 0;
  public rareBanked = false;
  public totalSamplesBanked = 0;
  public salvageCount = 0;
  public distanceDrivenM = 0;
  public elapsedSec = 0;

  public cargo: MineralSite[] = [];
  public expeditionBankedCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  public radarPulseAge = 99;
  public activeSamplingTarget: MineralSite | null = null;
  public isSamplingNow = false;
  public activePrompt: string | null = null;
  public readonly toasts: MissionToast[] = [];

  private nextToastId = 1;
  private wasDocked = true;
  private lastRoverPos = new THREE.Vector3(0, 0, 0);
  private zeroBatteryTimer = 0;

  constructor(
    private readonly poi: PointsOfInterest,
    private readonly outpost: LunarOutpost,
    private readonly audio: LunarAudio
  ) {}

  public getBatteryMax(): number {
    return [100, 150, 215, 300][this.upgrades.battery - 1];
  }

  public getSolarRate(): number {
    return [1.15, 1.65, 2.25, 3.0][this.upgrades.battery - 1];
  }

  public getOxygenMax(): number {
    return [210, 300, 420, 570][this.upgrades.storage - 1];
  }

  public getCargoCapacity(): number {
    return [2, 3, 4, 6][this.upgrades.storage - 1];
  }

  public getScannerRange(): number {
    return [240, 390, 620, 1050][this.upgrades.scanner - 1];
  }

  public getExtractDuration(): number {
    return [3.0, 2.3, 1.7, 1.2][this.upgrades.scanner - 1];
  }

  public startNewMission(): void {
    this.status = 'playing';
    this.failReason = '';
    this.upgrades.battery = 1;
    this.upgrades.suspension = 1;
    this.upgrades.tires = 1;
    this.upgrades.scanner = 1;
    this.upgrades.storage = 1;

    this.batteryKwh = this.getBatteryMax();
    this.oxygenSec = this.getOxygenMax();
    this.integrity = 100;
    this.credits = 0;
    this.currentExpedition = 1;
    this.expeditionsCompleted = 0;
    this.rareBanked = false;
    this.totalSamplesBanked = 0;
    this.salvageCount = 0;
    this.distanceDrivenM = 0;
    this.elapsedSec = 0;
    this.cargo = [];
    this.expeditionBankedCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    this.zeroBatteryTimer = 0;
    this.wasDocked = true;
    this.toasts.length = 0;

    for (const m of this.poi.minerals) {
      m.collected = false;
      m.extractProgress = 0;
      m.discovered = m.expeditionIndex === 1;
    }
    for (const a of this.poi.abandoned) {
      a.salvaged = false;
      a.discovered = false;
    }

    this.pushToast(
      'EXP-01 INITIATED',
      'Follow the radar markers to collect 2 basalt samples and return to Selene Outpost.',
      'info'
    );
  }

  public retryFromOutpost(): void {
    // Keep upgrades & completed expeditions, respawn safely at base with fresh vitals!
    this.status = 'playing';
    this.failReason = '';
    this.batteryKwh = this.getBatteryMax();
    this.oxygenSec = this.getOxygenMax();
    this.integrity = 100;
    this.zeroBatteryTimer = 0;
    this.wasDocked = true;

    // Return any unbanked cargo back to world sites so player can re-attempt cleanly
    for (const m of this.cargo) {
      m.collected = false;
      m.extractProgress = 0;
    }
    this.cargo = [];
    this.pushToast('ROVER REDEPLOYED', 'Systems restored at Selene Service Bay. Unbanked cargo reset.', 'warn');
  }

  public continueFreeRoam(): void {
    this.status = 'playing';
    this.batteryKwh = this.getBatteryMax();
    this.oxygenSec = this.getOxygenMax();
    this.integrity = 100;
    this.pushToast('FREE EXPLORATION', 'Mission accomplished! Explore the Moon freely.', 'success');
  }

  public triggerRadarPulse(roverPos: THREE.Vector3): void {
    if (this.status !== 'playing') return;
    if (this.radarPulseAge < 2.2) return;
    this.radarPulseAge = 0;
    this.batteryKwh = Math.max(0, this.batteryKwh - 1.2);
    this.audio.playRadarPing();

    const range = this.getScannerRange() * 1.4;
    let found = 0;
    for (const m of this.poi.minerals) {
      if (!m.collected && !m.discovered && roverPos.distanceTo(m.position) <= range) {
        m.discovered = true;
        found++;
      }
    }
    for (const a of this.poi.abandoned) {
      if (!a.salvaged && !a.discovered && roverPos.distanceTo(a.position) <= range) {
        a.discovered = true;
        found++;
      }
    }
    this.pushToast(
      'RADAR SWEEP COMPLETE',
      found > 0
        ? `Detected ${found} new surface signature${found > 1 ? 's' : ''} within ${Math.round(range)}m.`
        : `Scanned ${Math.round(range)}m radius. Follow compass signatures.`,
      found > 0 ? 'success' : 'info'
    );
  }

  public purchaseUpgrade(key: UpgradeKey): boolean {
    const spec = UPGRADE_SPECS.find((u) => u.key === key);
    if (!spec) return false;
    const curLv = this.upgrades[key];
    if (curLv >= 4) return false;
    const cost = spec.costs[curLv - 1];
    if (this.credits < cost) return false;

    this.credits -= cost;
    this.upgrades[key] = curLv + 1;
    // Immediately top off upgraded capacity while at base
    this.batteryKwh = this.getBatteryMax();
    this.oxygenSec = this.getOxygenMax();
    this.audio.playUpgradeChime();
    this.pushToast('UPGRADE INSTALLED', `${spec.title} upgraded to Level ${curLv + 1}.`, 'success');
    return true;
  }

  public applyImpactDamage(severity: number, isRolloverScrape: boolean): void {
    if (this.status !== 'playing') return;
    const dmg = clamp(severity * (isRolloverScrape ? 22 : 34), 1.5, 42);
    this.integrity = Math.max(0, this.integrity - dmg);
    if (dmg > 7) {
      this.pushToast(
        'HULL IMPACT',
        `Chassis sustained ${Math.round(dmg)}% damage. Reduce speed on rough craters.`,
        'warn'
      );
    }
  }

  public consumeSelfRightCost(): boolean {
    if (this.batteryKwh < 4) return false;
    this.batteryKwh = Math.max(0, this.batteryKwh - 10);
    this.integrity = Math.max(5, this.integrity - 6);
    this.pushToast('RCS SELF-RIGHT', 'Thrusters fired (-10 kWh, -6% hull integrity).', 'warn');
    return true;
  }

  public pushToast(title: string, detail: string, tone: MissionToast['tone']): void {
    this.toasts.push({
      id: this.nextToastId++,
      title,
      detail,
      tone,
      expiresAt: performance.now() + 4600,
    });
    if (this.toasts.length > 3) {
      this.toasts.shift();
    }
  }

  public update(params: {
    dt: number;
    roverPos: THREE.Vector3;
    phys: PhysicsState;
    headlightsOn: boolean;
    interactHeld: boolean;
    sunDir: THREE.Vector3;
    freeExploreMode: boolean;
  }): {
    batteryNetRate: number;
    inOutpostZone: boolean;
    inSunlight: boolean;
    samplingWorldTarget: THREE.Vector3 | null;
  } {
    const { dt, roverPos, phys, headlightsOn, interactHeld, sunDir, freeExploreMode } = params;

    // Expire old toasts
    const nowMs = performance.now();
    for (let i = this.toasts.length - 1; i >= 0; i--) {
      if (this.toasts[i].expiresAt <= nowMs) this.toasts.splice(i, 1);
    }

    this.radarPulseAge += dt;

    const inOutpostZone = this.outpost.isRoverInDockZone(roverPos);
    // Approximate local sunlight vs deep crater shadow using slope alignment with sun
    const inSunlight = phys.terrainNormalUnderChassis.dot(sunDir) > 0.08 && !phys.isOverturned;

    if (this.status !== 'playing') {
      return { batteryNetRate: 0, inOutpostZone, inSunlight, samplingWorldTarget: null };
    }

    this.elapsedSec += dt;
    const stepDist = roverPos.distanceTo(this.lastRoverPos);
    if (stepDist < 10) this.distanceDrivenM += stepDist;
    this.lastRoverPos.copy(roverPos);

    // --- 1. OUTPOST DOCKING: RECHARGE, O2 REFILL, REPAIR & SAMPLE BANKING ---
    let batteryNetRate = 0;
    if (inOutpostZone) {
      if (!this.wasDocked) {
        this.wasDocked = true;
        this.audio.playDockChime();
        this.bankCargoAtOutpost();
      }
      const prevBatt = this.batteryKwh;
      this.batteryKwh = Math.min(this.getBatteryMax(), this.batteryKwh + 48 * dt);
      batteryNetRate = (this.batteryKwh - prevBatt) / Math.max(dt, 0.001);
      this.oxygenSec = Math.min(this.getOxygenMax(), this.oxygenSec + 140 * dt);
      this.integrity = Math.min(100, this.integrity + 35 * dt);
      this.zeroBatteryTimer = 0;
    } else {
      this.wasDocked = false;

      // Battery consumption outside base
      const idleAvionics = 0.22;
      const motorDraw = phys.motorLoad * (2.65 + (phys.pitchDeg > 14 ? 0.95 : 0));
      const lightDraw = headlightsOn ? 0.24 : 0;
      const sampleDraw = this.isSamplingNow ? 1.4 : 0;
      // Solar panels trickle-charge when illuminated by sunlight (stronger when stationary!)
      const solarGain = inSunlight
        ? this.getSolarRate() * (phys.speedMs < 1.2 ? 1.0 : 0.45)
        : 0;

      batteryNetRate = solarGain - (idleAvionics + motorDraw + lightDraw + sampleDraw);
      if (!freeExploreMode) {
        this.batteryKwh = clamp(this.batteryKwh + batteryNetRate * dt, 0, this.getBatteryMax());
      } else {
        this.batteryKwh = Math.max(this.getBatteryMax() * 0.5, this.batteryKwh);
      }

      // Oxygen consumption (faster if cabin integrity is compromised < 40%)
      const leakMult = this.integrity < 40 ? 1.65 : 1.0;
      if (!freeExploreMode) {
        this.oxygenSec = Math.max(0, this.oxygenSec - dt * leakMult);
      }
    }

    // --- 2. MINERAL EXTRACTION & ABANDONED EQUIPMENT SALVAGE ---
    this.isSamplingNow = false;
    this.activeSamplingTarget = null;
    this.activePrompt = null;

    if (phys.isOverturned) {
      this.activePrompt = '[R] FIRE EMERGENCY RCS THRUSTERS TO SELF-RIGHT';
    } else if (inOutpostZone) {
      this.activePrompt = '[U] OPEN SELENE OUTPOST UPGRADE BAY';
    } else {
      // Check nearest uncollected mineral deposit within 9.5m
      let nearestMin: MineralSite | null = null;
      let nearestMinDist = 9.5;
      for (const m of this.poi.minerals) {
        if (m.collected) continue;
        const d = roverPos.distanceTo(m.position);
        if (d < nearestMinDist) {
          nearestMinDist = d;
          nearestMin = m;
        }
      }

      // Check nearest unsalvaged abandoned equipment within 10.5m
      let nearestAb: AbandonedSite | null = null;
      let nearestAbDist = 10.5;
      for (const a of this.poi.abandoned) {
        if (a.salvaged) continue;
        const d = roverPos.distanceTo(a.position);
        if (d < nearestAbDist) {
          nearestAbDist = d;
          nearestAb = a;
        }
      }

      if (nearestMin) {
        const cargoFull = this.cargo.length >= this.getCargoCapacity() && !nearestMin.isRare;
        if (cargoFull) {
          this.activePrompt = `CARGO BAY FULL (${this.cargo.length}/${this.getCargoCapacity()}) — RETURN TO OUTPOST`;
        } else if (phys.speedMs > 3.2) {
          this.activePrompt = `SLOW DOWN TO EXTRACT ${nearestMin.name.toUpperCase()}`;
        } else {
          this.activePrompt = `[HOLD E] EXTRACT ${nearestMin.name.toUpperCase()}`;
          if (interactHeld) {
            this.isSamplingNow = true;
            this.activeSamplingTarget = nearestMin;
            const dur = nearestMin.isRare ? this.getExtractDuration() * 1.45 : this.getExtractDuration();
            nearestMin.extractProgress = clamp(nearestMin.extractProgress + dt / dur, 0, 1);
            if (nearestMin.extractProgress >= 1) {
              nearestMin.collected = true;
              this.cargo.push(nearestMin);
              this.audio.playSampleCollected(nearestMin.isRare);
              this.pushToast(
                nearestMin.isRare ? 'RARE CORE SECURED!' : 'SAMPLE COLLECTED',
                `${nearestMin.name} stowed (${this.cargo.length}/${this.getCargoCapacity()}). Return to Outpost to bank!`,
                'success'
              );
            }
          } else {
            nearestMin.extractProgress = Math.max(0, nearestMin.extractProgress - dt * 0.5);
          }
        }
      } else if (nearestAb) {
        this.activePrompt = `[PRESS E] SALVAGE ${nearestAb.name.toUpperCase()} (${nearestAb.bonusNote})`;
        if (interactHeld) {
          nearestAb.salvaged = true;
          this.salvageCount++;
          this.credits += nearestAb.rewardCredits;
          this.batteryKwh = Math.min(
            this.getBatteryMax(),
            this.batteryKwh + (nearestAb.rewardBattery / 100) * this.getBatteryMax()
          );
          this.oxygenSec = Math.min(
            this.getOxygenMax(),
            this.oxygenSec + (nearestAb.rewardOxygen / 100) * this.getOxygenMax()
          );
          this.integrity = Math.min(100, this.integrity + nearestAb.rewardIntegrity);
          this.audio.playUpgradeChime();
          this.pushToast('EQUIPMENT SALVAGED', `${nearestAb.name}: ${nearestAb.bonusNote}`, 'success');
        }
      }
    }

    // --- 3. CHECK LOSS CONDITIONS (unless Free Exploration Mode is enabled) ---
    if (!freeExploreMode) {
      if (this.integrity <= 0) {
        this.status = 'lost';
        this.failReason = 'CRITICAL CHASSIS FAILURE — Rover destroyed by excessive terrain impact.';
      } else if (this.oxygenSec <= 0) {
        this.status = 'lost';
        this.failReason = 'LIFE SUPPORT DEPLETED — Oxygen supply ran out before reaching Selene Outpost.';
      } else if (this.batteryKwh <= 0.01) {
        // Give 4 seconds grace if solar panels can trickle charge back up; otherwise stranded!
        if (batteryNetRate <= 0.05) {
          this.zeroBatteryTimer += dt;
          if (this.zeroBatteryTimer > 4.0) {
            this.status = 'lost';
            this.failReason = 'BATTERY DEPLETED — Power cells exhausted outside Outpost range.';
          }
        }
      } else {
        this.zeroBatteryTimer = 0;
      }
    }

    return {
      batteryNetRate,
      inOutpostZone,
      inSunlight,
      samplingWorldTarget: this.activeSamplingTarget ? this.activeSamplingTarget.position : null,
    };
  }

  private bankCargoAtOutpost(): void {
    if (this.cargo.length === 0) return;

    let earned = 0;
    let bankedRare = false;
    for (const sample of this.cargo) {
      earned += sample.creditValue;
      this.totalSamplesBanked++;
      if (sample.isRare) {
        this.rareBanked = true;
        bankedRare = true;
      } else {
        this.expeditionBankedCounts[sample.expeditionIndex] =
          (this.expeditionBankedCounts[sample.expeditionIndex] || 0) + 1;
      }
    }
    const count = this.cargo.length;
    this.cargo = [];
    this.credits += earned;

    this.pushToast(
      bankedRare ? 'RARE CRATER CORE BANKED!' : 'SAMPLES BANKED AT BASE',
      `Delivered ${count} sample${count > 1 ? 's' : ''} for +${earned} RC. Battery, O₂ & Hull restored.`,
      'success'
    );

    // Check Expedition completion progression (1..5)
    while (this.currentExpedition <= 5) {
      const def = EXPEDITIONS[this.currentExpedition - 1];
      const haveSamples = this.expeditionBankedCounts[def.index] >= def.requiredSamples;
      const haveRare = !def.requiresRare || this.rareBanked;
      if (haveSamples && haveRare) {
        this.credits += def.completionBonus;
        this.expeditionsCompleted = Math.max(this.expeditionsCompleted, def.index);
        this.audio.playSampleCollected(def.index === 5);

        if (def.index < 5) {
          this.currentExpedition = def.index + 1;
          const nextDef = EXPEDITIONS[this.currentExpedition - 1];
          // Reveal next expedition deposits on orbital radar
          for (const m of this.poi.minerals) {
            if (m.expeditionIndex === this.currentExpedition) m.discovered = true;
          }
          this.pushToast(
            `${def.code} COMPLETE (+${def.completionBonus} RC)`,
            `Unlocked ${nextDef.code}: ${nextDef.title}. Press [U] to upgrade rover!`,
            'success'
          );
        } else {
          // All 5 expeditions + rare distant crater mineral sample completed!
          this.status = 'won';
          break;
        }
      } else {
        break;
      }
    }
  }

  public buildTelemetry(
    roverPos: THREE.Vector3,
    phys: PhysicsState,
    headlightsOn: boolean,
    batteryNetRate: number,
    inOutpostZone: boolean,
    inSunlight: boolean
  ): GameTelemetry {
    const expDef = EXPEDITIONS[Math.min(this.currentExpedition - 1, 4)];
    const baseDist = roverPos.distanceTo(this.outpost.dockCenter);

    // Find nearest relevant uncollected objective for HUD distance readout
    let nearestObjDist = baseDist;
    let nearestObjName = 'Selene Research Outpost';
    if (this.cargo.length < this.getCargoCapacity() || !this.rareBanked) {
      let bestD = Infinity;
      for (const m of this.poi.minerals) {
        if (m.collected) continue;
        if (m.expeditionIndex > this.currentExpedition && !m.discovered) continue;
        const d = roverPos.distanceTo(m.position);
        if (d < bestD) {
          bestD = d;
          nearestObjDist = d;
          nearestObjName = m.name;
        }
      }
      if (bestD === Infinity) {
        nearestObjDist = baseDist;
        nearestObjName = 'Return to Selene Outpost';
      }
    } else {
      nearestObjName = 'Return Cargo to Selene Outpost';
    }

    const battMax = this.getBatteryMax();
    const o2Max = this.getOxygenMax();

    return {
      status: this.status,
      failReason: this.failReason,
      speedMs: phys.speedMs,
      speedKmh: phys.speedMs * 3.6,
      pitchDeg: phys.pitchDeg,
      rollDeg: phys.rollDeg,
      headingDeg: phys.headingDeg,
      slipRatio: phys.slipRatio,
      groundedWheels: phys.groundedWheels,
      isOverturned: phys.isOverturned,
      surfaceType: phys.surfaceType,
      inOutpostZone,
      inSunlight,
      headlightsOn,
      batteryPct: (this.batteryKwh / battMax) * 100,
      batteryKwh: this.batteryKwh,
      batteryMaxKwh: battMax,
      batteryNetRate,
      oxygenPct: (this.oxygenSec / o2Max) * 100,
      oxygenSecRemaining: this.oxygenSec,
      integrityPct: this.integrity,
      credits: this.credits,
      cargoCount: this.cargo.length,
      cargoCapacity: this.getCargoCapacity(),
      carryingRare: this.cargo.some((m) => m.isRare),
      rareBanked: this.rareBanked,
      currentExpedition: this.currentExpedition,
      expeditionsCompleted: this.expeditionsCompleted,
      expeditionSamplesBanked: this.expeditionBankedCounts[expDef.index] || 0,
      expeditionSamplesRequired: expDef.requiredSamples,
      distanceDrivenM: this.distanceDrivenM,
      totalSamplesBanked: this.totalSamplesBanked,
      salvageCount: this.salvageCount,
      totalSalvageSites: this.poi.abandoned.length,
      elapsedSec: this.elapsedSec,
      nearestObjectiveDist: nearestObjDist,
      nearestObjectiveName: nearestObjName,
      baseDistanceM: baseDist,
      activePrompt: this.activePrompt,
      extractingProgress: this.activeSamplingTarget ? this.activeSamplingTarget.extractProgress : 0,
      extractingName: this.activeSamplingTarget ? this.activeSamplingTarget.name : '',
      radarPulseAge: this.radarPulseAge,
      scannerRangeM: this.getScannerRange(),
      roverPos: roverPos.clone(),
    };
  }
}
