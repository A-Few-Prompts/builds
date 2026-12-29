import {
  CameraMode,
  GameTelemetry,
  SimSettings,
  SurfaceType,
  UpgradeKey,
} from '../types';
import { EXPEDITIONS, MissionSystem, UPGRADE_SPECS } from '../gameplay/MissionSystem';
import { LunarTerrain } from '../world/LunarTerrain';
import { PointsOfInterest } from '../world/PointsOfInterest';

export interface HudCallbacks {
  onStartMission: () => void;
  onRetryFromBase: () => void;
  onContinueFreeRoam: () => void;
  onCycleCamera: () => void;
  onSelectCamera: (mode: CameraMode) => void;
  onToggleHeadlights: () => void;
  onRadarScan: () => void;
  onPurchaseUpgrade: (key: UpgradeKey) => void;
  onSettingsChanged: () => void;
}

const SURFACE_LABELS: Record<SurfaceType, string> = {
  outpost_pad: 'OUTPOST PAD',
  regolith: 'LUNAR REGOLITH',
  crater_dust: 'LOOSE CRATER DUST',
  rock_ridge: 'BASALT RIDGE',
  crater_floor: 'CRATER BASIN',
};

const CAMERA_LABELS: Record<CameraMode, string> = {
  chase: 'CHASE',
  cockpit: 'COCKPIT',
  orbit: 'ORBIT',
  wheel: 'WHEEL',
  tactical: 'TACTICAL',
};

/**
 * Compact NASA/Artemis aerospace HUD controller featuring:
 * - Navigation radar compass ribbon with live bearing & distance markers
 * - Pre-baked shaded lunar terrain minimap with craters, objectives, derelicts, rover trail & radar wave
 * - Vital telemetry (speed, battery, oxygen, hull integrity, samples, credits, objective distance)
 * - Outpost Upgrade Terminal, Simulation Settings Drawer, Briefing, Victory & Mission Failed modals
 */
export class HudController {
  public upgradeModalOpen = false;
  public settingsOpen = false;

  private readonly root: HTMLElement;
  private minimapBgCanvas!: HTMLCanvasElement;
  private minimapCtx!: CanvasRenderingContext2D;
  private readonly trailPoints: { x: number; z: number }[] = [];
  private lastTrailX = 9999;
  private lastTrailZ = 9999;

  // Cached DOM references updated smoothly every frame
  private compassStripEl!: HTMLElement;
  private compassObjDistEl!: HTMLElement;
  private compassHeadingEl!: HTMLElement;
  private missionCodeEl!: HTMLElement;
  private missionTitleEl!: HTMLElement;
  private expProgressEl!: HTMLElement;
  private cargoEl!: HTMLElement;
  private creditsEl!: HTMLElement;
  private rareEl!: HTMLElement;
  private minimapBaseDistEl!: HTMLElement;
  private minimapRangeEl!: HTMLElement;

  private battTextEl!: HTMLElement;
  private battBarEl!: HTMLElement;
  private o2TextEl!: HTMLElement;
  private o2BarEl!: HTMLElement;
  private hullTextEl!: HTMLElement;
  private hullBarEl!: HTMLElement;
  private statusBadgeEl!: HTMLElement;
  private slopeTextEl!: HTMLElement;

  private speedValEl!: HTMLElement;
  private speedMsEl!: HTMLElement;
  private surfaceLabelEl!: HTMLElement;
  private camBadgeEl!: HTMLElement;
  private slipBarEl!: HTMLElement;
  private slipPctEl!: HTMLElement;
  private btnLightsEl!: HTMLButtonElement;
  private btnUpgradesEl!: HTMLButtonElement;
  private btnSettingsEl!: HTMLButtonElement;

  private promptEl!: HTMLElement;
  private promptTextEl!: HTMLElement;
  private extractWrapEl!: HTMLElement;
  private extractFillEl!: HTMLElement;
  private toastStackEl!: HTMLElement;

  private briefingModalEl!: HTMLElement;
  private upgradeModalEl!: HTMLElement;
  private upgradeListEl!: HTMLElement;
  private upgradeCreditsEl!: HTMLElement;
  private upgradeNoteEl!: HTMLElement;
  private settingsDrawerEl!: HTMLElement;
  private endModalEl!: HTMLElement;
  private endKickerEl!: HTMLElement;
  private endTitleEl!: HTMLElement;
  private endDescEl!: HTMLElement;
  private endStatsEl!: HTMLElement;
  private endActionsEl!: HTMLElement;

  private lastToastKey = '';
  private lastEndStatus: string = 'briefing';

  constructor(
    container: HTMLElement,
    private readonly terrain: LunarTerrain,
    private readonly poi: PointsOfInterest,
    private readonly mission: MissionSystem,
    private readonly settings: SimSettings,
    private readonly callbacks: HudCallbacks
  ) {
    this.root = container;
    this.buildDom();
    this.bakeMinimapTerrain();
  }

  private buildDom(): void {
    this.root.innerHTML = `
      <!-- Top Navigation Radar Compass -->
      <div class="hud-panel compass-wrap">
        <div class="compass-strip" id="compass-strip">
          <div class="compass-center-tick"></div>
        </div>
        <div class="compass-subline">
          <span id="compass-obj-dist">OBJ: --</span>
          <span id="compass-hdg">HDG 000°</span>
        </div>
      </div>

      <!-- Top Left Compact Expedition & Sample Tracker -->
      <div class="hud-panel mission-card">
        <div class="mission-header">
          <span id="mission-code">EXP-01 / 05</span>
          <span id="exp-progress">0/2 SAMPLES</span>
        </div>
        <div class="mission-title" id="mission-title">Mare Tranquillitatis Survey</div>
        <div class="mission-meta">
          <div class="meta-pill"><span>CARGO BAY</span><strong id="hud-cargo">0 / 2</strong></div>
          <div class="meta-pill"><span>CREDITS</span><strong id="hud-credits" style="color:#ffae34">0 RC</strong></div>
          <div class="meta-pill rare-pill"><span>RARE CRATER CORE</span><strong id="hud-rare" style="color:#48fff4">PENDING</strong></div>
        </div>
      </div>

      <!-- Top Right Radar Minimap -->
      <div class="hud-panel minimap-wrap">
        <canvas class="minimap-canvas" id="minimap-canvas" width="180" height="180"></canvas>
        <div class="minimap-footer">
          <span id="minimap-base">BASE 0m</span>
          <span id="minimap-rng">RADAR 240m</span>
        </div>
      </div>

      <!-- Toast Stack -->
      <div class="toast-stack" id="toast-stack"></div>

      <!-- Center Contextual Action Prompt & Extraction Progress -->
      <div class="prompt-banner" id="prompt-banner">
        <span id="prompt-text"></span>
        <div class="extract-bar" id="extract-wrap" style="display:none">
          <div class="extract-bar-fill" id="extract-fill"></div>
        </div>
      </div>

      <!-- Bottom Left Survival Vitals -->
      <div class="hud-panel vitals-panel">
        <div class="vital-row">
          <div class="vital-label"><span class="tag">BATTERY</span><strong id="batt-text">100%</strong></div>
          <div class="vital-bar-bg"><div class="vital-bar-fill" id="batt-bar" style="width:100%;background:#38dcff"></div></div>
        </div>
        <div class="vital-row">
          <div class="vital-label"><span class="tag">OXYGEN (O₂)</span><strong id="o2-text">100%</strong></div>
          <div class="vital-bar-bg"><div class="vital-bar-fill" id="o2-bar" style="width:100%;background:#2ee696"></div></div>
        </div>
        <div class="vital-row">
          <div class="vital-label"><span class="tag">HULL INTEGRITY</span><strong id="hull-text">100%</strong></div>
          <div class="vital-bar-bg"><div class="vital-bar-fill" id="hull-bar" style="width:100%;background:#f0f6fc"></div></div>
        </div>
        <div class="vital-subrow">
          <span class="badge-inline badge-docked" id="status-badge">DOCKED</span>
          <span id="slope-text">PITCH 0° • ROLL 0°</span>
        </div>
      </div>

      <!-- Bottom Center Controls Strip -->
      <div class="hud-panel controls-hint">
        <b>WASD</b> Drive · <b>SHIFT</b> Boost · <b>SPACE</b> Brake · <b>E</b> Extract/Salvage · <b>F</b> Scan · <b>C</b> Cam · <b>L</b> Lights · <b>U</b> Upgrades · <b>TAB</b> Settings
      </div>

      <!-- Bottom Right Speedometer & Quick Controls -->
      <div class="hud-panel drive-panel">
        <div class="speed-row">
          <div>
            <span class="speed-big" id="speed-val">0</span><span class="speed-unit">km/h</span>
            <div style="font-family:var(--font-mono);font-size:10px;color:var(--text-dim)" id="speed-ms">0.0 m/s</div>
          </div>
          <div class="surface-col">
            <strong id="surface-label">OUTPOST PAD</strong>
            <span id="cam-badge">CAM: CHASE</span>
          </div>
        </div>
        <div class="slip-bar-wrap">
          <span>SLIP</span>
          <div class="vital-bar-bg" style="flex:1"><div class="vital-bar-fill" id="slip-bar" style="width:0%;background:#ffae34"></div></div>
          <span id="slip-pct">0%</span>
        </div>
        <div class="hud-actions">
          <button class="hud-btn" id="btn-cam" title="Switch Camera (C)">CAM</button>
          <button class="hud-btn active" id="btn-lights" title="Toggle Headlights (L)">LITE</button>
          <button class="hud-btn" id="btn-scan" title="Radar Pulse (F)">SCAN</button>
          <button class="hud-btn" id="btn-upgrades" title="Outpost Upgrades (U)">UPGR</button>
          <button class="hud-btn" id="btn-settings" title="Simulation Settings (Tab)">SIM</button>
        </div>
      </div>

      <!-- Simulation Settings Drawer -->
      <div class="hud-panel settings-drawer" id="settings-drawer">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="modal-kicker">SIMULATION SETTINGS</span>
          <button class="hud-btn" id="btn-close-settings" style="padding:3px 8px">✕</button>
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>CAMERA PERSPECTIVE</span></div>
          <div class="cam-chips" id="cam-chips">
            <button class="cam-chip active" data-cam="chase">CHASE</button>
            <button class="cam-chip" data-cam="cockpit">COCKPIT</button>
            <button class="cam-chip" data-cam="orbit">ORBIT</button>
            <button class="cam-chip" data-cam="wheel">WHEEL</button>
            <button class="cam-chip" data-cam="tactical">TACTICAL</button>
          </div>
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>GRAVITY</span><strong id="val-grav">1.62 m/s² (Moon)</strong></div>
          <input type="range" id="set-grav" min="0.8" max="9.81" step="0.02" value="1.62" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>SUN ELEVATION</span><strong id="val-sun">19°</strong></div>
          <input type="range" id="set-sun" min="6" max="65" step="1" value="19" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>BALLISTIC DUST DENSITY</span><strong id="val-dust">100%</strong></div>
          <input type="range" id="set-dust" min="0" max="1.5" step="0.05" value="1.0" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>MOTION BLUR</span><strong id="val-blur">65%</strong></div>
          <input type="range" id="set-blur" min="0" max="1" step="0.05" value="0.65" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>BLOOM HIGHLIGHTS</span><strong id="val-bloom">24%</strong></div>
          <input type="range" id="set-bloom" min="0" max="0.9" step="0.02" value="0.24" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>ACES EXPOSURE</span><strong id="val-exp">1.02</strong></div>
          <input type="range" id="set-exp" min="0.7" max="1.6" step="0.02" value="1.02" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>CINEMATIC FILM GRAIN</span><strong id="val-grain">25%</strong></div>
          <input type="range" id="set-grain" min="0" max="1" step="0.05" value="0.25" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>VOLUMETRIC SCATTER</span><strong id="val-vol">100%</strong></div>
          <input type="range" id="set-vol" min="0" max="1.5" step="0.05" value="1.0" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>AUDIO VOLUME</span><strong id="val-vol-audio">45%</strong></div>
          <input type="range" id="set-audio" min="0" max="1" step="0.05" value="0.45" />
        </div>
        <label class="setting-toggle">
          <span>FREE EXPLORATION (NO SURVIVAL DRAIN)</span>
          <input type="checkbox" id="set-free" />
        </label>
        <label class="setting-toggle">
          <span>MUTE AUDIO</span>
          <input type="checkbox" id="set-mute" />
        </label>
      </div>

      <!-- Mission Briefing Overlay -->
      <div class="modal-backdrop open" id="briefing-modal">
        <div class="modal-card">
          <div class="modal-kicker">ARTEMIS-VI SURFACE OPERATIONS • SELENE BASE ALPHA</div>
          <div class="modal-title">SELENE HORIZON</div>
          <div class="modal-desc">
            Pilot a 6-wheel independent-suspension lunar rover across low-gravity craters, steep basalt ridges, and abandoned expedition wrecks beneath Earthrise. Collect geological samples, manage battery power and oxygen, upgrade your rover at Selene Research Outpost, and extract the <strong>Rare Quantum Armalcolite Core</strong> from the distant <strong>Tycho-IX Abyssal Crater</strong>.
          </div>
          <div class="brief-grid">
            <div class="brief-box">
              <strong>SURVIVAL LOOP</strong>
              Leave base, scan with <b>[F]</b>, hold <b>[E]</b> to extract samples or salvage wrecks, and dock back at Selene Pad before O₂ or power runs out.
            </div>
            <div class="brief-box">
              <strong>LOW-G HAZARDS</strong>
              Moon gravity (1.62 m/s²) means long braking distance, dusty crater drifts, high jumps & rollover risks. Upgrade suspension & tires for deep craters!
            </div>
            <div class="brief-box">
              <strong>VICTORY OBJECTIVE</strong>
              Complete all <b>5 Scientific Expeditions</b> and return the <b>Rare Mineral Core</b> from the distant Northeast Abyssal Crater.
            </div>
          </div>
          <div class="btn-row">
            <button class="primary-btn" id="btn-launch-mission">LAUNCH EXPEDITION</button>
            <button class="secondary-btn" id="btn-launch-free">FREE EXPLORATION MODE</button>
          </div>
        </div>
      </div>

      <!-- Outpost Upgrade Terminal Modal -->
      <div class="modal-backdrop" id="upgrade-modal">
        <div class="modal-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
            <div>
              <div class="modal-kicker">SELENE RESEARCH OUTPOST • ENGINEERING BAY</div>
              <div class="modal-title" style="font-size:21px">ROVER UPGRADES</div>
            </div>
            <div style="text-align:right;font-family:var(--font-mono)">
              <div style="font-size:10px;color:var(--text-dim)">RESEARCH CREDITS</div>
              <div style="font-size:20px;font-weight:800;color:var(--accent-amber)" id="upgr-credits">0 RC</div>
            </div>
          </div>
          <div class="modal-desc" id="upgr-note" style="font-size:12px"></div>
          <div class="upgrade-list" id="upgrade-list"></div>
          <div class="btn-row" style="justify-content:flex-end">
            <button class="secondary-btn" id="btn-close-upgrades">RESUME DRIVING [U / ESC]</button>
          </div>
        </div>
      </div>

      <!-- Victory / Mission Failed Modal -->
      <div class="modal-backdrop" id="end-modal">
        <div class="modal-card">
          <div class="modal-kicker" id="end-kicker">MISSION STATUS</div>
          <div class="modal-title" id="end-title">MISSION COMPLETE</div>
          <div class="modal-desc" id="end-desc"></div>
          <div class="stats-grid" id="end-stats"></div>
          <div class="btn-row" id="end-actions"></div>
        </div>
      </div>
    `;

    // Bind cached DOM nodes
    this.compassStripEl = this.q('#compass-strip');
    this.compassObjDistEl = this.q('#compass-obj-dist');
    this.compassHeadingEl = this.q('#compass-hdg');
    this.missionCodeEl = this.q('#mission-code');
    this.missionTitleEl = this.q('#mission-title');
    this.expProgressEl = this.q('#exp-progress');
    this.cargoEl = this.q('#hud-cargo');
    this.creditsEl = this.q('#hud-credits');
    this.rareEl = this.q('#hud-rare');
    this.minimapBaseDistEl = this.q('#minimap-base');
    this.minimapRangeEl = this.q('#minimap-rng');
    this.minimapCtx = (this.q('#minimap-canvas') as HTMLCanvasElement).getContext('2d')!;

    this.battTextEl = this.q('#batt-text');
    this.battBarEl = this.q('#batt-bar');
    this.o2TextEl = this.q('#o2-text');
    this.o2BarEl = this.q('#o2-bar');
    this.hullTextEl = this.q('#hull-text');
    this.hullBarEl = this.q('#hull-bar');
    this.statusBadgeEl = this.q('#status-badge');
    this.slopeTextEl = this.q('#slope-text');

    this.speedValEl = this.q('#speed-val');
    this.speedMsEl = this.q('#speed-ms');
    this.surfaceLabelEl = this.q('#surface-label');
    this.camBadgeEl = this.q('#cam-badge');
    this.slipBarEl = this.q('#slip-bar');
    this.slipPctEl = this.q('#slip-pct');
    this.btnLightsEl = this.q('#btn-lights') as HTMLButtonElement;
    this.btnUpgradesEl = this.q('#btn-upgrades') as HTMLButtonElement;
    this.btnSettingsEl = this.q('#btn-settings') as HTMLButtonElement;

    this.promptEl = this.q('#prompt-banner');
    this.promptTextEl = this.q('#prompt-text');
    this.extractWrapEl = this.q('#extract-wrap');
    this.extractFillEl = this.q('#extract-fill');
    this.toastStackEl = this.q('#toast-stack');

    this.briefingModalEl = this.q('#briefing-modal');
    this.upgradeModalEl = this.q('#upgrade-modal');
    this.upgradeListEl = this.q('#upgrade-list');
    this.upgradeCreditsEl = this.q('#upgr-credits');
    this.upgradeNoteEl = this.q('#upgr-note');
    this.settingsDrawerEl = this.q('#settings-drawer');
    this.endModalEl = this.q('#end-modal');
    this.endKickerEl = this.q('#end-kicker');
    this.endTitleEl = this.q('#end-title');
    this.endDescEl = this.q('#end-desc');
    this.endStatsEl = this.q('#end-stats');
    this.endActionsEl = this.q('#end-actions');

    this.wireEvents();
  }

  private q(sel: string): HTMLElement {
    return this.root.querySelector(sel) as HTMLElement;
  }

  private wireEvents(): void {
    this.q('#btn-launch-mission').addEventListener('click', () => {
      this.settings.freeExploreMode = false;
      (this.q('#set-free') as HTMLInputElement).checked = false;
      this.briefingModalEl.classList.remove('open');
      this.callbacks.onStartMission();
    });

    this.q('#btn-launch-free').addEventListener('click', () => {
      this.settings.freeExploreMode = true;
      (this.q('#set-free') as HTMLInputElement).checked = true;
      this.briefingModalEl.classList.remove('open');
      this.callbacks.onStartMission();
    });

    this.q('#btn-cam').addEventListener('click', () => this.callbacks.onCycleCamera());
    this.btnLightsEl.addEventListener('click', () => this.callbacks.onToggleHeadlights());
    this.q('#btn-scan').addEventListener('click', () => this.callbacks.onRadarScan());
    this.btnUpgradesEl.addEventListener('click', () => this.toggleUpgradeModal());
    this.btnSettingsEl.addEventListener('click', () => this.toggleSettings());
    this.q('#btn-close-settings').addEventListener('click', () => this.toggleSettings(false));
    this.q('#btn-close-upgrades').addEventListener('click', () => this.toggleUpgradeModal(false));

    // Camera chips inside settings drawer
    this.root.querySelectorAll('.cam-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = (btn as HTMLElement).dataset.cam as CameraMode;
        this.callbacks.onSelectCamera(mode);
        this.syncCameraChips(mode);
      });
    });

    // Live simulation sliders
    const bindSlider = (id: string, onVal: (v: number) => void) => {
      const el = this.q(id) as HTMLInputElement;
      el.addEventListener('input', () => {
        onVal(parseFloat(el.value));
        this.callbacks.onSettingsChanged();
      });
    };

    bindSlider('#set-grav', (v) => {
      this.settings.gravity = v;
      const tag = Math.abs(v - 1.62) < 0.08 ? ' (Moon)' : Math.abs(v - 3.71) < 0.15 ? ' (Mars)' : v > 9.5 ? ' (Earth)' : '';
      this.q('#val-grav').textContent = `${v.toFixed(2)} m/s²${tag}`;
    });
    bindSlider('#set-sun', (v) => {
      this.settings.sunElevationDeg = v;
      this.q('#val-sun').textContent = `${Math.round(v)}°`;
    });
    bindSlider('#set-dust', (v) => {
      this.settings.dustDensity = v;
      this.q('#val-dust').textContent = `${Math.round(v * 100)}%`;
    });
    bindSlider('#set-blur', (v) => {
      this.settings.motionBlur = v;
      this.q('#val-blur').textContent = `${Math.round(v * 100)}%`;
    });
    bindSlider('#set-bloom', (v) => {
      this.settings.bloomStrength = v;
      this.q('#val-bloom').textContent = `${Math.round(v * 100)}%`;
    });
    bindSlider('#set-exp', (v) => {
      this.settings.exposure = v;
      this.q('#val-exp').textContent = v.toFixed(2);
    });
    bindSlider('#set-grain', (v) => {
      this.settings.filmGrain = v;
      this.q('#val-grain').textContent = `${Math.round(v * 100)}%`;
    });
    bindSlider('#set-vol', (v) => {
      this.settings.volumetricGlow = v;
      this.q('#val-vol').textContent = `${Math.round(v * 100)}%`;
    });
    bindSlider('#set-audio', (v) => {
      this.settings.audioVolume = v;
      this.q('#val-vol-audio').textContent = `${Math.round(v * 100)}%`;
    });

    (this.q('#set-free') as HTMLInputElement).addEventListener('change', (e) => {
      this.settings.freeExploreMode = (e.target as HTMLInputElement).checked;
      this.callbacks.onSettingsChanged();
    });
    (this.q('#set-mute') as HTMLInputElement).addEventListener('change', (e) => {
      this.settings.muted = (e.target as HTMLInputElement).checked;
      this.callbacks.onSettingsChanged();
    });
  }

  public syncCameraChips(mode: CameraMode): void {
    this.root.querySelectorAll('.cam-chip').forEach((el) => {
      el.classList.toggle('active', (el as HTMLElement).dataset.cam === mode);
    });
  }

  public toggleSettings(force?: boolean): void {
    this.settingsOpen = force !== undefined ? force : !this.settingsOpen;
    this.settingsDrawerEl.classList.toggle('open', this.settingsOpen);
    this.btnSettingsEl.classList.toggle('active', this.settingsOpen);
  }

  public toggleUpgradeModal(force?: boolean, inOutpostZone = true): void {
    this.upgradeModalOpen = force !== undefined ? force : !this.upgradeModalOpen;
    if (this.upgradeModalOpen) {
      this.renderUpgradeModal(inOutpostZone);
    }
    this.upgradeModalEl.classList.toggle('open', this.upgradeModalOpen);
  }

  public renderUpgradeModal(inOutpostZone: boolean): void {
    this.upgradeCreditsEl.textContent = `${this.mission.credits} RC`;
    this.upgradeNoteEl.textContent = inOutpostZone
      ? 'Rover docked at Selene Service Bay — upgrades install immediately and top off battery, oxygen & hull.'
      : 'Remote preview only — drive back to Selene Research Outpost Service Bay to install upgrades.';

    this.upgradeListEl.innerHTML = '';
    for (const spec of UPGRADE_SPECS) {
      const lv = this.mission.upgrades[spec.key];
      const isMax = lv >= 4;
      const cost = isMax ? 0 : spec.costs[lv - 1];
      const canBuy = inOutpostZone && !isMax && this.mission.credits >= cost;

      const pips = [1, 2, 3, 4]
        .map((n) => `<span class="pip ${n <= lv ? 'filled' : ''}"></span>`)
        .join('');

      const row = document.createElement('div');
      row.className = 'upgrade-item';
      row.innerHTML = `
        <div>
          <div class="upgrade-name">${spec.title} <span class="pips">${pips}</span></div>
          <div class="upgrade-sub">${spec.subtitle}</div>
          <div class="upgrade-stat">LV ${lv}: ${spec.statLine(lv)}${!isMax ? ` → NEXT: ${spec.statLine(lv + 1)}` : ' (MAX)'}</div>
        </div>
        <button class="buy-btn" ${canBuy ? '' : 'disabled'}>
          ${isMax ? 'MAXED' : `${cost} RC`}
        </button>
      `;

      const btn = row.querySelector('button')!;
      btn.addEventListener('click', () => {
        if (this.callbacks.onPurchaseUpgrade) {
          this.callbacks.onPurchaseUpgrade(spec.key);
          this.renderUpgradeModal(inOutpostZone);
        }
      });
      this.upgradeListEl.appendChild(row);
    }
  }

  public clearTrail(): void {
    this.trailPoints.length = 0;
    this.lastTrailX = 9999;
    this.lastTrailZ = 9999;
  }

  /**
   * Pre-renders a crisp hillshaded lunar elevation map of the entire 1800x1800m landscape
   * once at startup so the circular radar minimap runs at near-zero CPU cost.
   */
  private bakeMinimapTerrain(): void {
    const size = 180;
    this.minimapBgCanvas = document.createElement('canvas');
    this.minimapBgCanvas.width = size;
    this.minimapBgCanvas.height = size;
    const ctx = this.minimapBgCanvas.getContext('2d')!;
    const img = ctx.createImageData(size, size);

    const half = this.terrain.worldHalf;
    for (let py = 0; py < size; py++) {
      const wz = (py / (size - 1) - 0.5) * 2 * half;
      for (let px = 0; px < size; px++) {
        const wx = (px / (size - 1) - 0.5) * 2 * half;
        const h = this.terrain.getHeight(wx, wz);
        const hR = this.terrain.getHeight(wx + 8, wz);
        const hU = this.terrain.getHeight(wx, wz - 8);
        // Directional northwest hillshading for crisp crater rim readability on radar
        const shade = (h - hR) * 0.08 + (h - hU) * 0.08;
        const base = 42 + h * 0.65 + shade * 42;
        const idx = (py * size + px) * 4;
        img.data[idx] = Math.max(12, Math.min(130, Math.round(base * 0.88)));
        img.data[idx + 1] = Math.max(16, Math.min(148, Math.round(base * 0.96)));
        img.data[idx + 2] = Math.max(22, Math.min(168, Math.round(base * 1.12)));
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  public update(t: GameTelemetry, cameraMode: CameraMode): void {
    // Track rover path breadcrumbs for minimap
    const dxT = t.roverPos.x - this.lastTrailX;
    const dzT = t.roverPos.z - this.lastTrailZ;
    if (dxT * dxT + dzT * dzT > 36) {
      this.trailPoints.push({ x: t.roverPos.x, z: t.roverPos.z });
      if (this.trailPoints.length > 420) this.trailPoints.shift();
      this.lastTrailX = t.roverPos.x;
      this.lastTrailZ = t.roverPos.z;
    }

    // 1. Mission Card
    const expDef = EXPEDITIONS[Math.min(t.currentExpedition - 1, 4)];
    this.missionCodeEl.textContent = `${expDef.code} • ${t.expeditionsCompleted}/5 DONE`;
    this.missionTitleEl.textContent = expDef.title;
    this.expProgressEl.textContent = `${t.expeditionSamplesBanked}/${t.expeditionSamplesRequired} BANKED`;
    this.cargoEl.textContent = `${t.cargoCount} / ${t.cargoCapacity}`;
    this.creditsEl.textContent = `${t.credits} RC`;
    this.rareEl.textContent = t.rareBanked
      ? 'SECURED ✓'
      : t.carryingRare
      ? 'IN CARGO — RETURN!'
      : 'TYCHO-IX CRATER';
    this.rareEl.style.color = t.rareBanked ? '#2ee696' : t.carryingRare ? '#ffae34' : '#48fff4';

    // 2. Survival Vitals
    const battPct = Math.round(t.batteryPct);
    const netSign = t.batteryNetRate >= 0.08 ? '+' : '';
    this.battTextEl.textContent = `${battPct}% (${netSign}${t.batteryNetRate.toFixed(1)} kW)`;
    this.battBarEl.style.width = `${t.batteryPct.toFixed(1)}%`;
    this.battBarEl.style.background =
      t.batteryPct < 20 ? '#ff4757' : t.batteryPct < 45 ? '#ffae34' : '#38dcff';

    const o2Min = Math.floor(t.oxygenSecRemaining / 60);
    const o2Sec = Math.floor(t.oxygenSecRemaining % 60)
      .toString()
      .padStart(2, '0');
    this.o2TextEl.textContent = `${Math.round(t.oxygenPct)}% (${o2Min}:${o2Sec})`;
    this.o2BarEl.style.width = `${t.oxygenPct.toFixed(1)}%`;
    this.o2BarEl.style.background =
      t.oxygenPct < 20 ? '#ff4757' : t.oxygenPct < 45 ? '#ffae34' : '#2ee696';

    this.hullTextEl.textContent = `${Math.round(t.integrityPct)}%`;
    this.hullBarEl.style.width = `${t.integrityPct.toFixed(1)}%`;
    this.hullBarEl.style.background =
      t.integrityPct < 30 ? '#ff4757' : t.integrityPct < 60 ? '#ffae34' : '#e8f1fb';

    if (t.inOutpostZone) {
      this.statusBadgeEl.className = 'badge-inline badge-docked';
      this.statusBadgeEl.textContent = 'BASE DOCKED';
    } else if (t.inSunlight) {
      this.statusBadgeEl.className = 'badge-inline badge-solar';
      this.statusBadgeEl.textContent = 'SOLAR TRICKLE';
    } else {
      this.statusBadgeEl.className = 'badge-inline badge-shadow';
      this.statusBadgeEl.textContent = 'CRATER SHADOW';
    }

    this.slopeTextEl.textContent = `PITCH ${t.pitchDeg >= 0 ? '+' : ''}${Math.round(t.pitchDeg)}° • ROLL ${Math.round(t.rollDeg)}°`;

    // 3. Speed & Drive Telemetry
    this.speedValEl.textContent = `${Math.round(t.speedKmh)}`;
    this.speedMsEl.textContent = `${t.speedMs.toFixed(1)} m/s • ${t.groundedWheels}/6 WHL`;
    this.surfaceLabelEl.textContent = SURFACE_LABELS[t.surfaceType];
    this.camBadgeEl.textContent = `CAM: ${CAMERA_LABELS[cameraMode]}`;
    const slipPct = Math.round(t.slipRatio * 100);
    this.slipBarEl.style.width = `${slipPct}%`;
    this.slipBarEl.style.background = slipPct > 55 ? '#ff4757' : '#ffae34';
    this.slipPctEl.textContent = `${slipPct}%`;

    this.btnLightsEl.classList.toggle('active', t.headlightsOn);
    this.btnUpgradesEl.classList.toggle('highlight', t.inOutpostZone && t.credits >= 150);

    // 4. Contextual Prompt & Extraction Progress Bar
    if (t.activePrompt) {
      this.promptEl.classList.add('visible');
      this.promptTextEl.textContent = t.activePrompt;
      if (t.extractingProgress > 0.01) {
        this.extractWrapEl.style.display = 'block';
        this.extractFillEl.style.width = `${Math.round(t.extractingProgress * 100)}%`;
      } else {
        this.extractWrapEl.style.display = 'none';
      }
    } else {
      this.promptEl.classList.remove('visible');
    }

    // 5. Navigation Radar Compass & Minimap
    this.renderCompass(t);
    this.renderMinimap(t);
    this.renderToasts();

    // 6. Victory / Loss End Modal transitions
    if (t.status !== this.lastEndStatus) {
      this.lastEndStatus = t.status;
      if (t.status === 'won' || t.status === 'lost') {
        this.showEndModal(t);
      } else {
        this.endModalEl.classList.remove('open');
      }
    }
  }

  private renderCompass(t: GameTelemetry): void {
    const hdg = t.headingDeg;
    this.compassHeadingEl.textContent = `HDG ${Math.round(hdg).toString().padStart(3, '0')}°`;
    this.compassObjDistEl.textContent = `${t.nearestObjectiveName.toUpperCase()}: ${Math.round(t.nearestObjectiveDist)}m`;

    const fovDeg = 130;
    const parts: string[] = ['<div class="compass-center-tick"></div>'];

    const placeAngle = (bearingDeg: number): number | null => {
      let diff = ((bearingDeg - hdg + 540) % 360) - 180;
      if (Math.abs(diff) > fovDeg * 0.52) return null;
      return 50 + (diff / fovDeg) * 100;
    };

    const cardinals = [
      { label: 'N', deg: 0 },
      { label: 'NE', deg: 45 },
      { label: 'E', deg: 90 },
      { label: 'SE', deg: 135 },
      { label: 'S', deg: 180 },
      { label: 'SW', deg: 225 },
      { label: 'W', deg: 270 },
      { label: 'NW', deg: 315 },
    ];
    for (const c of cardinals) {
      const pct = placeAngle(c.deg);
      if (pct !== null) {
        parts.push(`<span class="compass-item compass-cardinal" style="left:${pct.toFixed(1)}%">${c.label}</span>`);
      }
    }

    const bearingTo = (tx: number, tz: number) => {
      const rad = Math.atan2(tx - t.roverPos.x, -(tz - t.roverPos.z));
      return (rad * (180 / Math.PI) + 360) % 360;
    };

    // Collect and de-conflict compass blips so nearby markers never overlap
    const blips: { pct: number; html: string; priority: number }[] = [];

    // Selene Outpost Base blip
    if (!t.inOutpostZone) {
      const bPct = placeAngle(bearingTo(0, 0));
      if (bPct !== null) {
        blips.push({
          pct: bPct,
          priority: 10,
          html: `<span class="compass-item compass-blip" style="left:__PCT__%;color:#2ee696">BASE ${Math.round(t.baseDistanceM)}m</span>`,
        });
      }
    }

    // Active / Discovered Mineral Deposits
    for (const m of this.poi.minerals) {
      if (m.collected) continue;
      if (m.expeditionIndex > t.currentExpedition && !m.discovered) continue;
      const dist = Math.hypot(m.position.x - t.roverPos.x, m.position.z - t.roverPos.z);
      const pct = placeAngle(bearingTo(m.position.x, m.position.z));
      if (pct !== null) {
        const col = m.isRare ? '#48fff4' : '#38dcff';
        const tag = m.isRare ? '★ RARE' : '◆ MIN';
        blips.push({
          pct,
          priority: m.isRare ? 9 : 7,
          html: `<span class="compass-item compass-blip" style="left:__PCT__%;color:${col}">${tag} ${Math.round(dist)}m</span>`,
        });
      }
    }

    // Discovered Abandoned Equipment wrecks
    for (const a of this.poi.abandoned) {
      if (a.salvaged || !a.discovered) continue;
      const dist = Math.hypot(a.position.x - t.roverPos.x, a.position.z - t.roverPos.z);
      const pct = placeAngle(bearingTo(a.position.x, a.position.z));
      if (pct !== null) {
        blips.push({
          pct,
          priority: 5,
          html: `<span class="compass-item compass-blip" style="left:__PCT__%;color:#ffae34">▲ WRECK ${Math.round(dist)}m</span>`,
        });
      }
    }

    blips.sort((a, b) => b.priority - a.priority);
    const placedPcts: number[] = [];
    for (const blip of blips) {
      let pct = blip.pct;
      // Nudge slightly if overlapping a higher-priority blip, or skip if crowded
      let conflict = false;
      for (const existing of placedPcts) {
        if (Math.abs(pct - existing) < 15.5) {
          pct = existing + (pct >= existing ? 16 : -16);
          if (pct < 8 || pct > 92 || placedPcts.some((p) => Math.abs(pct - p) < 14)) {
            conflict = true;
            break;
          }
        }
      }
      if (!conflict) {
        placedPcts.push(pct);
        parts.push(blip.html.replace('__PCT__', pct.toFixed(1)));
      }
    }

    this.compassStripEl.innerHTML = parts.join('');
  }

  private renderMinimap(t: GameTelemetry): void {
    const ctx = this.minimapCtx;
    const size = 180;
    const halfPx = size * 0.5;
    const worldHalf = this.terrain.worldHalf;
    const toPx = (wx: number, wz: number) => ({
      x: ((wx + worldHalf) / (worldHalf * 2)) * size,
      y: ((wz + worldHalf) / (worldHalf * 2)) * size,
    });

    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(this.minimapBgCanvas, 0, 0);

    // Subtle radar concentric range grid
    ctx.strokeStyle = 'rgba(56, 220, 255, 0.16)';
    ctx.lineWidth = 1;
    for (const r of [30, 60, 86]) {
      ctx.beginPath();
      ctx.arc(halfPx, halfPx, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Persistent rover path trail on minimap
    if (this.trailPoints.length > 1) {
      ctx.strokeStyle = 'rgba(195, 225, 250, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < this.trailPoints.length; i++) {
        const p = toPx(this.trailPoints[i].x, this.trailPoints[i].z);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    // Expanding sonar sweep ring when player scans [F]
    const rp = toPx(t.roverPos.x, t.roverPos.z);
    if (t.radarPulseAge < 1.8) {
      const prog = t.radarPulseAge / 1.8;
      const maxR = (t.scannerRangeM / (worldHalf * 2)) * size * 1.4;
      ctx.strokeStyle = `rgba(56, 220, 255, ${(1 - prog) * 0.85})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, prog * maxR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Highlight Distant Abyssal Crater ring
    const ac = toPx(this.terrain.abyssalCrater.x, this.terrain.abyssalCrater.z);
    const acR = (this.terrain.abyssalCrater.radius / (worldHalf * 2)) * size;
    ctx.strokeStyle = 'rgba(72, 255, 244, 0.42)';
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(ac.x, ac.y, acR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Selene Outpost Base icon (green square)
    const bp = toPx(0, 0);
    ctx.fillStyle = '#2ee696';
    ctx.fillRect(bp.x - 4, bp.y - 4, 8, 8);
    ctx.strokeStyle = '#03130c';
    ctx.lineWidth = 1;
    ctx.strokeRect(bp.x - 4, bp.y - 4, 8, 8);

    // Abandoned Equipment markers (amber triangles)
    for (const a of this.poi.abandoned) {
      if (a.salvaged || !a.discovered) continue;
      const p = toPx(a.position.x, a.position.z);
      ctx.fillStyle = '#ffae34';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 4.5);
      ctx.lineTo(p.x - 4, p.y + 3.5);
      ctx.lineTo(p.x + 4, p.y + 3.5);
      ctx.closePath();
      ctx.fill();
    }

    // Mineral Deposit markers (cyan diamonds, glowing star for rare core)
    for (const m of this.poi.minerals) {
      if (m.collected) continue;
      if (m.expeditionIndex > t.currentExpedition && !m.discovered) continue;
      const p = toPx(m.position.x, m.position.z);
      ctx.fillStyle = m.isRare ? '#48fff4' : '#38dcff';
      const r = m.isRare ? 5 : 3.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - r);
      ctx.lineTo(p.x + r, p.y);
      ctx.lineTo(p.x, p.y + r);
      ctx.lineTo(p.x - r, p.y);
      ctx.closePath();
      ctx.fill();
    }

    // Rover arrow + directional vision cone
    const headingRad = (t.headingDeg * Math.PI) / 180;
    ctx.save();
    ctx.translate(rp.x, rp.y);
    ctx.rotate(headingRad);

    // Subtle scanner cone
    ctx.fillStyle = 'rgba(56, 220, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 22, -Math.PI * 0.72, -Math.PI * 0.28);
    ctx.closePath();
    ctx.fill();

    // Crisp white rover pointer
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.2, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-4.2, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    this.minimapBaseDistEl.textContent = `BASE ${Math.round(t.baseDistanceM)}m`;
    this.minimapRangeEl.textContent = `RADAR ${Math.round(t.scannerRangeM)}m`;
  }

  private renderToasts(): void {
    const key = this.mission.toasts.map((x) => x.id).join(',');
    if (key === this.lastToastKey) return;
    this.lastToastKey = key;

    this.toastStackEl.innerHTML = this.mission.toasts
      .map(
        (toast) => `
      <div class="toast-item ${toast.tone}">
        <div class="toast-title">${toast.title}</div>
        <div class="toast-detail">${toast.detail}</div>
      </div>`
      )
      .join('');
  }

  private showEndModal(t: GameTelemetry): void {
    const won = t.status === 'won';
    this.endKickerEl.textContent = won
      ? 'ARTEMIS-VI SCIENTIFIC PROGRAM COMPLETE'
      : 'TELEMETRY SIGNAL LOST';
    this.endKickerEl.style.color = won ? '#2ee696' : '#ff4757';
    this.endTitleEl.textContent = won ? 'LUNAR MISSION ACCOMPLISHED' : 'EXPEDITION FAILED';
    this.endDescEl.textContent = won
      ? 'All five scientific expeditions are complete and the Rare Quantum Armalcolite Core from Tycho-IX Abyssal Crater has been safely delivered to Selene Research Outpost!'
      : t.failReason;

    const mins = Math.floor(t.elapsedSec / 60);
    const secs = Math.floor(t.elapsedSec % 60)
      .toString()
      .padStart(2, '0');

    this.endStatsEl.innerHTML = `
      <div class="meta-pill"><span>EXPEDITIONS COMPLETED</span><strong>${t.expeditionsCompleted} / 5</strong></div>
      <div class="meta-pill"><span>RARE CRATER CORE</span><strong>${t.rareBanked ? 'DELIVERED ✓' : 'NOT SECURED'}</strong></div>
      <div class="meta-pill"><span>SAMPLES BANKED</span><strong>${t.totalSamplesBanked}</strong></div>
      <div class="meta-pill"><span>DERELICTS SALVAGED</span><strong>${t.salvageCount} / ${t.totalSalvageSites}</strong></div>
      <div class="meta-pill"><span>DISTANCE TRAVERSED</span><strong>${(t.distanceDrivenM / 1000).toFixed(2)} km</strong></div>
      <div class="meta-pill"><span>MISSION TIME</span><strong>${mins}:${secs}</strong></div>
    `;

    this.endActionsEl.innerHTML = '';
    if (won) {
      const freeBtn = document.createElement('button');
      freeBtn.className = 'primary-btn';
      freeBtn.textContent = 'CONTINUE FREE EXPLORATION';
      freeBtn.addEventListener('click', () => {
        this.endModalEl.classList.remove('open');
        this.callbacks.onContinueFreeRoam();
      });
      this.endActionsEl.appendChild(freeBtn);
    } else {
      const retryBtn = document.createElement('button');
      retryBtn.className = 'primary-btn';
      retryBtn.textContent = 'REDEPLOY AT OUTPOST (KEEP UPGRADES)';
      retryBtn.addEventListener('click', () => {
        this.endModalEl.classList.remove('open');
        this.callbacks.onRetryFromBase();
      });
      this.endActionsEl.appendChild(retryBtn);
    }

    const restartBtn = document.createElement('button');
    restartBtn.className = 'secondary-btn';
    restartBtn.textContent = 'NEW MISSION';
    restartBtn.addEventListener('click', () => {
      this.endModalEl.classList.remove('open');
      this.callbacks.onStartMission();
    });
    this.endActionsEl.appendChild(restartBtn);

    this.endModalEl.classList.add('open');
  }
}
