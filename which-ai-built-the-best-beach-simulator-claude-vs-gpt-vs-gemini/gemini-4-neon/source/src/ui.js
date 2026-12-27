import { WEATHER_PRESETS } from './config.js';
import { CAMERA_VISTAS } from './controls.js';

function formatTime(hours) {
  const h = Math.floor(((hours % 24) + 24) % 24);
  const m = Math.floor((hours - Math.floor(hours)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Compact, professional glassmorphic control panel & minimal HUD overlay.
 */
export class BeachUI {
  constructor(envState, controls, sandSystem, audioSystem) {
    this.envState = envState;
    this.controls = controls;
    this.sand = sandSystem;
    this.audio = audioSystem;
    this.sliders = {};
    this.presetBtns = {};
    this.collapsed = false;
    this._buildDOM();
  }

  _buildDOM() {
    // Loading overlay
    this.loaderEl = document.createElement('div');
    this.loaderEl.id = 'beach-loader';
    this.loaderEl.innerHTML = `
      <div class="loader-card">
        <div class="loader-title">AURELIA COVE</div>
        <div class="loader-sub">Initializing Physically-Inspired Coastal Simulation & Meshy PBR Assets</div>
        <div class="loader-bar"><div class="loader-fill" id="loader-fill"></div></div>
        <div class="loader-status" id="loader-status">Loading 3D assets...</div>
      </div>
    `;
    document.body.appendChild(this.loaderEl);

    // Top-right compact collapsible studio control panel
    this.panelEl = document.createElement('aside');
    this.panelEl.id = 'beach-panel';
    this.panelEl.innerHTML = `
      <div class="panel-header">
        <div>
          <div class="brand-title">AURELIA COVE</div>
          <div class="brand-sub">Tropical Coastline Simulator</div>
        </div>
        <div class="header-actions">
          <span class="fps-pill" id="fps-counter">60 FPS</span>
          <button class="icon-btn" id="btn-collapse" title="Toggle Panel (H)">−</button>
        </div>
      </div>
      <div class="panel-body" id="panel-body">
        <div class="section-label">Weather Preset</div>
        <div class="preset-grid" id="preset-grid"></div>

        <div class="section-label">Atmosphere & Sky</div>
        <div class="slider-group" id="group-sky"></div>

        <div class="section-label">Ocean & Tide</div>
        <div class="slider-group" id="group-ocean"></div>

        <div class="section-label">Wind & Coastline Flora</div>
        <div class="slider-group" id="group-wind"></div>

        <div class="section-label">Environment Tools</div>
        <div class="tool-row">
          <button class="action-btn" id="btn-audio">Sound: On</button>
          <button class="action-btn" id="btn-orbit">Auto Glide</button>
          <button class="action-btn" id="btn-reset-sand">Smooth Sand</button>
        </div>
      </div>
    `;
    document.body.appendChild(this.panelEl);

    // Bottom floating minimal exploration HUD bar
    this.hudEl = document.createElement('div');
    this.hudEl.id = 'beach-hud';
    this.hudEl.innerHTML = `
      <div class="hud-segment">
        <button class="mode-btn active" id="mode-fps">First-Person</button>
        <button class="mode-btn" id="mode-flight">Free-Flight</button>
        <button class="mode-btn" id="btn-lock" title="Lock mouse for FPS look (L)">FPS Look</button>
      </div>
      <div class="hud-divider"></div>
      <div class="hud-segment" id="vista-row"></div>
      <div class="hud-divider"></div>
      <div class="hud-hint">
        <span><b>LMB</b> Sculpt Sand / Water Ripples</span>
        <span><b>RMB</b> Look</span>
        <span><b>WASD</b> Move</span>
        <span><b>C</b> Camera</span>
      </div>
    `;
    document.body.appendChild(this.hudEl);

    // Populate weather presets
    const presetGrid = document.getElementById('preset-grid');
    for (const [key, p] of Object.entries(WEATHER_PRESETS)) {
      const btn = document.createElement('button');
      btn.className = `preset-btn${key === this.envState.current.preset ? ' active' : ''}`;
      btn.textContent = p.label;
      btn.dataset.preset = key;
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.envState.applyPreset(key);
        this._highlightPreset(key);
        this.syncSlidersFromTarget();
      });
      presetGrid.appendChild(btn);
      this.presetBtns[key] = btn;
    }

    // Populate sliders
    const addSlider = (parentId, key, label, min, max, step, formatter) => {
      const parent = document.getElementById(parentId);
      const row = document.createElement('div');
      row.className = 'slider-row';
      row.innerHTML = `
        <div class="slider-meta">
          <span>${label}</span>
          <span class="slider-val" id="val-${key}">${formatter(this.envState.target[key])}</span>
        </div>
        <input type="range" id="rng-${key}" min="${min}" max="${max}" step="${step}" value="${this.envState.target[key]}" />
      `;
      parent.appendChild(row);
      const input = row.querySelector('input');
      const valEl = row.querySelector('.slider-val');
      input.addEventListener('input', () => {
        this.audio.unlock();
        const v = parseFloat(input.value);
        this.envState.setParam(key, v);
        valEl.textContent = formatter(v);
      });
      this.sliders[key] = { input, valEl, formatter };
    };

    addSlider('group-sky', 'timeOfDay', 'Time of Day', 0, 24, 0.05, formatTime);
    addSlider('group-sky', 'sunAzimuth', 'Sun Azimuth', 0, 360, 1, (v) => `${Math.round(v)}°`);
    addSlider('group-sky', 'cloudCoverage', 'Cloud Coverage', 0, 1, 0.01, (v) => `${Math.round(v * 100)}%`);

    addSlider('group-ocean', 'waveHeight', 'Wave Height', 0.15, 2.8, 0.02, (v) => `${v.toFixed(2)} m`);
    addSlider('group-ocean', 'waveFrequency', 'Wave Frequency', 0.5, 1.8, 0.02, (v) => `${v.toFixed(2)}×`);
    addSlider('group-ocean', 'tideLevel', 'Tide Level', -0.6, 0.9, 0.02, (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)} m`);
    addSlider('group-ocean', 'waterClarity', 'Water Clarity', 0.18, 1.0, 0.01, (v) => `${Math.round(v * 100)}%`);

    addSlider('group-wind', 'windSpeed', 'Wind Speed', 0.5, 25, 0.2, (v) => `${v.toFixed(1)} m/s`);
    addSlider('group-wind', 'windDirection', 'Wind Direction', 0, 360, 1, (v) => `${Math.round(v)}°`);
    addSlider('group-wind', 'vegetationDensity', 'Vegetation Density', 0.0, 1.0, 0.02, (v) => `${Math.round(v * 100)}%`);

    // Vista quick buttons
    const vistaRow = document.getElementById('vista-row');
    for (const [key, v] of Object.entries(CAMERA_VISTAS)) {
      const btn = document.createElement('button');
      btn.className = 'vista-btn';
      btn.textContent = v.label;
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.controls.applyVista(key);
        this._syncModeButtons();
      });
      vistaRow.appendChild(btn);
    }

    // Mode buttons
    const btnFps = document.getElementById('mode-fps');
    const btnFlight = document.getElementById('mode-flight');
    const btnLock = document.getElementById('btn-lock');

    btnFps.addEventListener('click', () => {
      this.audio.unlock();
      this.controls.setMode('fps');
      this._syncModeButtons();
    });
    btnFlight.addEventListener('click', () => {
      this.audio.unlock();
      this.controls.setMode('flight');
      this._syncModeButtons();
    });
    btnLock.addEventListener('click', () => {
      this.audio.unlock();
      this.controls.togglePointerLock();
    });

    window.addEventListener('beach-mode-changed', () => this._syncModeButtons());
    window.addEventListener('beach-pointerlock-changed', (e) => {
      btnLock.classList.toggle('active', Boolean(e.detail));
      btnLock.textContent = e.detail ? 'Unlock (Esc)' : 'FPS Look';
    });

    // Tools buttons
    const btnAudio = document.getElementById('btn-audio');
    btnAudio.addEventListener('click', () => {
      this.audio.unlock();
      const next = !this.envState.current.audioEnabled;
      this.envState.setParam('audioEnabled', next);
      this.audio.setEnabled(next);
      btnAudio.textContent = next ? 'Sound: On' : 'Sound: Muted';
      btnAudio.classList.toggle('muted', !next);
    });

    const btnOrbit = document.getElementById('btn-orbit');
    btnOrbit.addEventListener('click', () => {
      this.audio.unlock();
      const next = !this.envState.current.autoOrbit;
      if (next && this.envState.current.cameraMode !== 'flight') {
        this.controls.setMode('flight');
        this._syncModeButtons();
      }
      this.envState.setParam('autoOrbit', next);
      btnOrbit.classList.toggle('active', next);
    });

    document.getElementById('btn-reset-sand').addEventListener('click', () => {
      this.sand.resetSand();
    });

    // Collapse toggle + [H] hotkey
    const btnCollapse = document.getElementById('btn-collapse');
    const toggleCollapse = () => {
      this.collapsed = !this.collapsed;
      this.panelEl.classList.toggle('collapsed', this.collapsed);
      btnCollapse.textContent = this.collapsed ? '+' : '−';
    };
    btnCollapse.addEventListener('click', toggleCollapse);

    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyH' && !(e.target && e.target.tagName === 'INPUT')) {
        toggleCollapse();
      }
    });

    this.fpsEl = document.getElementById('fps-counter');
  }

  _highlightPreset(activeKey) {
    for (const [k, btn] of Object.entries(this.presetBtns)) {
      btn.classList.toggle('active', k === activeKey);
    }
  }

  _syncModeButtons() {
    const isFps = this.envState.current.cameraMode === 'fps';
    document.getElementById('mode-fps').classList.toggle('active', isFps);
    document.getElementById('mode-flight').classList.toggle('active', !isFps);
    document.getElementById('btn-orbit').classList.toggle('active', Boolean(this.envState.current.autoOrbit));
  }

  syncSlidersFromTarget() {
    for (const [key, s] of Object.entries(this.sliders)) {
      const val = this.envState.target[key];
      s.input.value = String(val);
      s.valEl.textContent = s.formatter(val);
    }
  }

  setLoadProgress(fraction, label) {
    const fill = document.getElementById('loader-fill');
    const stat = document.getElementById('loader-status');
    if (fill) fill.style.width = `${Math.round(fraction * 100)}%`;
    if (stat) stat.textContent = label;
  }

  hideLoader() {
    if (this.loaderEl) {
      this.loaderEl.classList.add('hidden');
      setTimeout(() => this.loaderEl.remove(), 650);
    }
  }

  updateFPS(fps) {
    if (this.fpsEl) this.fpsEl.textContent = `${Math.round(fps)} FPS`;
  }
}
