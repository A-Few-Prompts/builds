import {
  CameraMode,
  MouseTool,
  PerfMetrics,
  QualityLevel,
  SimulationParams,
  WeatherPresetId,
} from '../types';
import { WEATHER_PRESETS } from '../weather/WeatherSystem';

export interface ControlCallbacks {
  onSelectPreset: (preset: WeatherPresetId) => void;
  onManualWeatherChange: () => void;
  onResetSnowDepth: (depth: number) => void;
  onQualityChange: (q: QualityLevel) => void;
  onCameraModeChange: (m: CameraMode) => void;
  onResetPlayer: () => void;
  onTriggerGust: () => void;
  onToolChange: (t: MouseTool) => void;
  onAudioChange: (volume: number, muted: boolean) => void;
}

interface BoundSlider {
  input: HTMLInputElement;
  valueEl: HTMLElement;
  get: () => number;
  format: (v: number) => string;
  dragging: boolean;
}

export class ControlPanel {
  private readonly panelEl: HTMLElement;
  private readonly bodyEl: HTMLElement;
  private readonly params: SimulationParams;
  private readonly cb: ControlCallbacks;

  private activeTab: 'weather' | 'snow' | 'camera' | 'system' = 'weather';
  private sliders: BoundSlider[] = [];
  private presetButtons = new Map<WeatherPresetId, HTMLButtonElement>();
  private cameraButtons = new Map<CameraMode, HTMLButtonElement>();
  private qualityButtons = new Map<QualityLevel, HTMLButtonElement>();
  private autoCycleCheckbox: HTMLInputElement | null = null;

  // Telemetry DOM handles
  private readonly hudClock = document.getElementById('hud-clock')!;
  private readonly hudBadge = document.getElementById('hud-weather-badge')!;
  private readonly mFps = document.getElementById('m-fps')!;
  private readonly mMs = document.getElementById('m-ms')!;
  private readonly mCalls = document.getElementById('m-calls')!;
  private readonly mTris = document.getElementById('m-tris')!;
  private readonly mDepth = document.getElementById('m-depth')!;
  private readonly mTemp = document.getElementById('m-temp')!;
  private readonly mWind = document.getElementById('m-wind')!;
  private readonly mParticles = document.getElementById('m-particles')!;
  private readonly camModeLabel = document.getElementById('cam-mode-label')!;
  private readonly audioLabel = document.getElementById('audio-label')!;

  constructor(params: SimulationParams, callbacks: ControlCallbacks) {
    this.params = params;
    this.cb = callbacks;
    this.panelEl = document.getElementById('control-panel')!;
    this.bodyEl = document.getElementById('panel-body')!;

    this.setupTabs();
    this.setupDockAndHotkeys();
    this.renderTab();
  }

  private setupTabs(): void {
    const tabBtns = document.querySelectorAll<HTMLButtonElement>('.tab-btn');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab as 'weather' | 'snow' | 'camera' | 'system';
        if (!tab) return;
        this.activeTab = tab;
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        this.renderTab();
      });
    });

    const closeBtn = document.getElementById('panel-close-btn');
    closeBtn?.addEventListener('click', () => this.togglePanel());
  }

  private setupDockAndHotkeys(): void {
    const toolBtns = document.querySelectorAll<HTMLButtonElement>('#tool-dock .tool-btn[data-tool]');
    const selectTool = (tool: MouseTool) => {
      this.params.mouseTool = tool;
      this.cb.onToolChange(tool);
      toolBtns.forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
    };

    toolBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.tool as MouseTool;
        if (t) selectTool(t);
      });
    });

    document.getElementById('btn-cam-cycle')?.addEventListener('click', () => this.cycleCamera());
    document.getElementById('btn-audio-toggle')?.addEventListener('click', () => this.toggleAudio());
    document.getElementById('btn-panel-toggle')?.addEventListener('click', () => this.togglePanel());

    window.addEventListener('keydown', (e) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Digit1') selectTool('navigate');
      else if (e.code === 'Digit2') selectTool('pile');
      else if (e.code === 'Digit3') selectTool('dig');
      else if (e.code === 'Digit4') selectTool('smooth');
      else if (e.code === 'Digit5') selectTool('gust');
      else if (e.code === 'KeyV') this.cycleCamera();
      else if (e.code === 'KeyC') {
        this.params.cameraMode = 'cinematic-orbit';
        this.cb.onCameraModeChange('cinematic-orbit');
        this.syncCameraUI();
      } else if (e.code === 'KeyH') this.togglePanel();
      else if (e.code === 'KeyM') this.toggleAudio();
    });
  }

  public togglePanel(): void {
    this.panelEl.classList.toggle('panel-open');
  }

  public cycleCamera(): void {
    const order: CameraMode[] = ['third-person', 'first-person', 'cinematic-orbit', 'scenic-flyover'];
    const next = order[(order.indexOf(this.params.cameraMode) + 1) % order.length];
    this.params.cameraMode = next;
    this.cb.onCameraModeChange(next);
    this.syncCameraUI();
  }

  public toggleAudio(): void {
    this.params.audioMuted = !this.params.audioMuted;
    this.cb.onAudioChange(this.params.masterVolume, this.params.audioMuted);
    this.audioLabel.textContent = this.params.audioMuted ? 'Muted' : 'Audio On';
  }

  public syncCameraUI(): void {
    const labels: Record<CameraMode, string> = {
      'third-person': '3rd Person',
      'first-person': '1st Person',
      'cinematic-orbit': 'Orbit Cam',
      'scenic-flyover': 'Flyover',
    };
    this.camModeLabel.textContent = labels[this.params.cameraMode];
    this.cameraButtons.forEach((btn, mode) => btn.classList.toggle('active', mode === this.params.cameraMode));
  }

  private renderTab(): void {
    this.bodyEl.innerHTML = '';
    this.sliders = [];
    this.presetButtons.clear();
    this.cameraButtons.clear();
    this.qualityButtons.clear();
    this.autoCycleCheckbox = null;

    if (this.activeTab === 'weather') {
      this.addSectionTitle('Weather Presets');
      const grid = document.createElement('div');
      grid.className = 'preset-grid';
      const ids: WeatherPresetId[] = ['clear', 'overcast', 'gentle', 'storm', 'blizzard', 'night'];
      for (const id of ids) {
        const cfg = WEATHER_PRESETS[id];
        const btn = document.createElement('button');
        btn.className = `preset-btn ${this.params.activePreset === id ? 'active' : ''}`;
        btn.innerHTML = `<span class="preset-name">${cfg.label}</span><span class="preset-meta">${cfg.temperature.toFixed(0)}°C · ${cfg.windSpeed.toFixed(0)} m/s</span>`;
        btn.title = cfg.shortDesc;
        btn.addEventListener('click', () => {
          this.cb.onSelectPreset(id);
          this.syncPresetHighlight();
        });
        this.presetButtons.set(id, btn);
        grid.appendChild(btn);
      }
      this.bodyEl.appendChild(grid);

      this.addSectionTitle('Sky & Day / Night Cycle');
      this.addSlider(
        'Time of Day',
        0,
        24,
        0.05,
        () => this.params.timeOfDay,
        (v) => {
          this.params.timeOfDay = v;
        },
        (v) => this.formatClock(v)
      );

      const toggleRow = document.createElement('label');
      toggleRow.className = 'toggle-row';
      toggleRow.innerHTML = `<span>Continuous Day/Night Cycle</span>`;
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = this.params.autoCycle;
      chk.addEventListener('change', () => {
        this.params.autoCycle = chk.checked;
      });
      toggleRow.appendChild(chk);
      this.autoCycleCheckbox = chk;
      this.bodyEl.appendChild(toggleRow);

      this.addSlider(
        'Day Cycle Speed',
        0,
        4,
        0.1,
        () => this.params.cycleSpeed,
        (v) => {
          this.params.cycleSpeed = v;
        },
        (v) => `${v.toFixed(1)}×`
      );
      this.addSlider(
        'Cloud Coverage',
        0,
        1,
        0.01,
        () => this.params.cloudCoverage,
        (v) => {
          this.params.cloudCoverage = v;
          this.cb.onManualWeatherChange();
        },
        (v) => `${Math.round(v * 100)}%`
      );
      this.addSlider(
        'Volumetric Fog',
        0,
        1,
        0.01,
        () => this.params.volumetricFog,
        (v) => {
          this.params.volumetricFog = v;
          this.cb.onManualWeatherChange();
        },
        (v) => `${Math.round(v * 100)}%`
      );
    } else if (this.activeTab === 'snow') {
      this.addSectionTitle('Snow Thermodynamics');
      this.addSlider(
        'Temperature',
        -30,
        12,
        0.5,
        () => this.params.temperature,
        (v) => {
          this.params.temperature = v;
          this.cb.onManualWeatherChange();
        },
        (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}°C`
      );
      this.addSlider(
        'Snowfall Intensity',
        0,
        1,
        0.01,
        () => this.params.snowfallIntensity,
        (v) => {
          this.params.snowfallIntensity = v;
          this.cb.onManualWeatherChange();
        },
        (v) => `${Math.round(v * 100)}%`
      );
      this.addSlider(
        'Accumulation Rate',
        0,
        2.5,
        0.05,
        () => this.params.accumulationRate,
        (v) => {
          this.params.accumulationRate = v;
          this.cb.onManualWeatherChange();
        },
        (v) => `${v.toFixed(2)}×`
      );
      this.addSlider(
        'Melting Rate',
        0,
        2.5,
        0.05,
        () => this.params.meltingRate,
        (v) => {
          this.params.meltingRate = v;
          this.cb.onManualWeatherChange();
        },
        (v) => `${v.toFixed(2)}×`
      );
      this.addSlider(
        'Base Snow Depth',
        0.05,
        1.35,
        0.05,
        () => this.params.baseSnowDepth,
        (v) => {
          this.params.baseSnowDepth = v;
        },
        (v) => `${Math.round(v * 100)} cm`
      );

      const resetRow = document.createElement('div');
      resetRow.className = 'action-row';
      const applyBtn = document.createElement('button');
      applyBtn.className = 'action-btn';
      applyBtn.textContent = 'Reset Snowpack to Base Depth';
      applyBtn.addEventListener('click', () => this.cb.onResetSnowDepth(this.params.baseSnowDepth));
      resetRow.appendChild(applyBtn);
      this.bodyEl.appendChild(resetRow);

      this.addSectionTitle('Wind & Turbulence');
      this.addSlider(
        'Wind Speed',
        0,
        32,
        0.5,
        () => this.params.windSpeed,
        (v) => {
          this.params.windSpeed = v;
          this.cb.onManualWeatherChange();
        },
        (v) => `${v.toFixed(1)} m/s`
      );
      this.addSlider(
        'Wind Direction',
        0,
        360,
        1,
        () => this.params.windDirection,
        (v) => {
          this.params.windDirection = v;
        },
        (v) => `${Math.round(v)}° ${this.compassDir(v)}`
      );
      this.addSlider(
        'Gust Intensity',
        0,
        1,
        0.01,
        () => this.params.gustIntensity,
        (v) => {
          this.params.gustIntensity = v;
          this.cb.onManualWeatherChange();
        },
        (v) => `${Math.round(v * 100)}%`
      );

      const gustRow = document.createElement('div');
      gustRow.className = 'action-row';
      const gustBtn = document.createElement('button');
      gustBtn.className = 'action-btn accent';
      gustBtn.textContent = 'Trigger Localized Wind Gust';
      gustBtn.addEventListener('click', () => this.cb.onTriggerGust());
      gustRow.appendChild(gustBtn);
      this.bodyEl.appendChild(gustRow);
    } else if (this.activeTab === 'camera') {
      this.addSectionTitle('Camera Mode');
      const camGrid = document.createElement('div');
      camGrid.className = 'preset-grid';
      const modes: { id: CameraMode; label: string; desc: string }[] = [
        { id: 'third-person', label: 'Third-Person', desc: 'Follow behind winter explorer' },
        { id: 'first-person', label: 'First-Person', desc: 'Eye-level alpine immersion' },
        { id: 'cinematic-orbit', label: 'Cinematic Orbit', desc: 'Smooth orbital showcase' },
        { id: 'scenic-flyover', label: 'Scenic Flyover', desc: 'Sweeping valley & peaks tour' },
      ];
      for (const m of modes) {
        const btn = document.createElement('button');
        btn.className = `preset-btn ${this.params.cameraMode === m.id ? 'active' : ''}`;
        btn.innerHTML = `<span class="preset-name">${m.label}</span><span class="preset-meta">${m.desc}</span>`;
        btn.addEventListener('click', () => {
          this.params.cameraMode = m.id;
          this.cb.onCameraModeChange(m.id);
          this.syncCameraUI();
        });
        this.cameraButtons.set(m.id, btn);
        camGrid.appendChild(btn);
      }
      this.bodyEl.appendChild(camGrid);

      this.addSectionTitle('Mouse Snow Sculpting');
      this.addSlider(
        'Snow Brush Radius',
        0.8,
        7.5,
        0.1,
        () => this.params.brushRadius,
        (v) => {
          this.params.brushRadius = v;
        },
        (v) => `${v.toFixed(1)} m`
      );

      const pRow = document.createElement('div');
      pRow.className = 'action-row';
      const resetP = document.createElement('button');
      resetP.className = 'action-btn';
      resetP.textContent = 'Return Explorer to Village Crossroads';
      resetP.addEventListener('click', () => this.cb.onResetPlayer());
      pRow.appendChild(resetP);
      this.bodyEl.appendChild(pRow);
    } else {
      this.addSectionTitle('Simulation & Graphical Quality');
      this.addSlider(
        'Simulation Speed',
        0,
        3,
        0.05,
        () => this.params.simulationSpeed,
        (v) => {
          this.params.simulationSpeed = v;
        },
        (v) => `${v.toFixed(2)}×`
      );

      const qRow = document.createElement('div');
      qRow.className = 'quality-row';
      const levels: QualityLevel[] = ['low', 'medium', 'high', 'ultra'];
      for (const q of levels) {
        const btn = document.createElement('button');
        btn.className = `quality-btn ${this.params.quality === q ? 'active' : ''}`;
        btn.textContent = q.toUpperCase();
        btn.addEventListener('click', () => {
          this.params.quality = q;
          this.cb.onQualityChange(q);
          this.qualityButtons.forEach((b, lvl) => b.classList.toggle('active', lvl === q));
        });
        this.qualityButtons.set(q, btn);
        qRow.appendChild(btn);
      }
      this.bodyEl.appendChild(qRow);

      this.addSectionTitle('Environmental Audio');
      this.addSlider(
        'Master Volume',
        0,
        1,
        0.02,
        () => this.params.masterVolume,
        (v) => {
          this.params.masterVolume = v;
          this.cb.onAudioChange(v, this.params.audioMuted);
        },
        (v) => `${Math.round(v * 100)}%`
      );
      const aRow = document.createElement('div');
      aRow.className = 'action-row';
      const muteBtn = document.createElement('button');
      muteBtn.className = 'action-btn';
      muteBtn.textContent = this.params.audioMuted ? 'Unmute Environmental Audio' : 'Mute Environmental Audio';
      muteBtn.addEventListener('click', () => {
        this.toggleAudio();
        muteBtn.textContent = this.params.audioMuted ? 'Unmute Environmental Audio' : 'Mute Environmental Audio';
      });
      aRow.appendChild(muteBtn);
      this.bodyEl.appendChild(aRow);
    }
  }

  private addSectionTitle(title: string): void {
    const el = document.createElement('div');
    el.className = 'section-title';
    el.textContent = title;
    this.bodyEl.appendChild(el);
  }

  private addSlider(
    label: string,
    min: number,
    max: number,
    step: number,
    get: () => number,
    set: (v: number) => void,
    format: (v: number) => string
  ): void {
    const wrap = document.createElement('div');
    wrap.className = 'slider-row';
    const top = document.createElement('div');
    top.className = 'slider-header';
    const lbl = document.createElement('span');
    lbl.textContent = label;
    const val = document.createElement('strong');
    val.textContent = format(get());
    top.append(lbl, val);

    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(get());

    const binding: BoundSlider = { input, valueEl: val, get, format, dragging: false };
    input.addEventListener('pointerdown', () => {
      binding.dragging = true;
    });
    window.addEventListener('pointerup', () => {
      binding.dragging = false;
    });
    input.addEventListener('input', () => {
      const v = parseFloat(input.value);
      set(v);
      val.textContent = format(v);
    });

    wrap.append(top, input);
    this.bodyEl.appendChild(wrap);
    this.sliders.push(binding);
  }

  public syncPresetHighlight(): void {
    this.presetButtons.forEach((btn, id) => btn.classList.toggle('active', this.params.activePreset === id));
  }

  public updateHUD(metrics: PerfMetrics): void {
    this.hudClock.textContent = this.formatClock(this.params.timeOfDay);
    this.hudBadge.textContent =
      this.params.activePreset === 'custom'
        ? 'Custom Weather'
        : WEATHER_PRESETS[this.params.activePreset].label;

    this.mFps.textContent = `${Math.round(metrics.fps)}`;
    this.mMs.textContent = `${metrics.frameMs.toFixed(1)} ms`;
    this.mCalls.textContent = `${metrics.drawCalls}`;
    this.mTris.textContent =
      metrics.triangles >= 1000
        ? `${(metrics.triangles / 1000).toFixed(1)}k`
        : `${metrics.triangles}`;
    this.mDepth.textContent = `${Math.round(metrics.localSnowDepth * 100)} cm`;
    this.mTemp.textContent = `${this.params.temperature >= 0 ? '+' : ''}${this.params.temperature.toFixed(1)}°C`;
    this.mWind.textContent = `${metrics.effectiveWindSpeed.toFixed(1)} m/s`;
    this.mParticles.textContent =
      metrics.activeParticles >= 1000
        ? `${(metrics.activeParticles / 1000).toFixed(1)}k`
        : `${metrics.activeParticles}`;

    // Smoothly keep live sliders synced during preset transitions or time-of-day cycling
    for (const s of this.sliders) {
      if (!s.dragging) {
        const cur = s.get();
        s.input.value = String(cur);
        s.valueEl.textContent = s.format(cur);
      }
    }
    this.syncPresetHighlight();
  }

  private formatClock(hours: number): string {
    const wrapped = ((hours % 24) + 24) % 24;
    const h = Math.floor(wrapped);
    const m = Math.floor((wrapped - h) * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  private compassDir(deg: number): string {
    const dirs = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
    return dirs[Math.round(((deg % 360) + 360) % 360 / 45) % 8];
  }
}
