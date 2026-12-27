// Aura Residence — Complete Interactive Dashboard UI, Controls, Live CCTV Panel & Automation Builder

import { icon } from './icons.js';
import {
  ROOM_META,
  HOME_MODES,
  formatTime,
  formatTemp,
  kelvinToHex,
  getRoomWatts,
  computeEnergyTelemetry,
  applyHomeMode,
  executeRoutineAction,
} from './state.js';
import { renderEnergySplineChart, renderEnergyBreakdown } from './charts.js';

export function createDashboardUI(rootEl, state, actions) {
  rootEl.innerHTML = `
    <div id="pinsLayer"></div>

    <!-- TOP FLOATING BAR -->
    <header class="hud-top">
      <div class="hud-pill">
        <div class="brand-mark">
          <div class="brand-emblem">${icon('home', 16)}</div>
          <div class="brand-title">
            <strong>AURA</strong>
            <span>Smart Residence</span>
          </div>
        </div>
        <div class="top-divider top-metric-hide"></div>
        <div class="top-metric top-metric-hide" id="topTempMetric"></div>
        <div class="top-metric" id="topPowerMetric"></div>
        <div class="top-metric top-metric-hide" id="topSecurityMetric"></div>
      </div>

      <nav class="hud-pill mode-strip" id="modeStrip" aria-label="Home Modes"></nav>

      <div class="hud-pill time-pill">
        <button class="icon-btn" id="btnDawn" title="Dawn (06:30)">${icon('sunset', 14)}</button>
        <button class="icon-btn" id="btnNoon" title="Noon (12:30)">${icon('sun', 14)}</button>
        <button class="icon-btn" id="btnNight" title="Night (22:00)">${icon('moon', 14)}</button>
        <input type="range" class="studio-range time-slider" id="timeSlider" min="0" max="23.95" step="0.05" value="${state.timeOfDay}" aria-label="Time of day"/>
        <span class="time-clock" id="timeClock">${formatTime(state.timeOfDay)}</span>
        <button class="icon-btn" id="btnPlayTime" title="Play / Pause Day-Night Cycle">${icon('play', 13)}</button>
      </div>
    </header>

    <!-- LEFT FLOATING ROOM & FLOOR RAIL -->
    <button class="rail-reopen" id="railReopen">${icon('chevronRight', 14)} Rooms</button>
    <aside class="hud-left" id="hudLeft">
      <div class="rail-header">
        <div class="floor-seg" id="floorSeg">
          <button data-floor="all" class="active">All</button>
          <button data-floor="2">L2</button>
          <button data-floor="1">L1</button>
        </div>
        <button class="icon-btn" id="btnCollapseLeft" title="Collapse room list">${icon('chevronLeft', 14)}</button>
      </div>
      <div class="room-list" id="roomList"></div>
    </aside>

    <!-- RIGHT FLOATING INSPECTOR PANEL -->
    <button class="panel-reopen" id="panelReopen">${icon('sliders', 14)} Controls</button>
    <aside class="hud-right" id="hudRight">
      <div class="tabs-bar">
        <div class="tabs-group" id="tabsGroup">
          <button class="tab-btn active" data-tab="room">${icon('sliders', 13)} Room</button>
          <button class="tab-btn" data-tab="energy">${icon('zap', 13)} Energy</button>
          <button class="tab-btn" data-tab="security">${icon('shield', 13)} Security</button>
          <button class="tab-btn" data-tab="routines">${icon('activity', 13)} Auto</button>
        </div>
        <button class="icon-btn" id="btnCollapseRight" title="Hide control panel">${icon('chevronRight', 14)}</button>
      </div>
      <div class="panel-body" id="panelBody"></div>
    </aside>

    <!-- BOTTOM FLOATING VIEW DOCK -->
    <footer class="hud-bottom">
      <div class="view-seg" id="viewSeg">
        <button class="view-btn active" data-view="exterior">${icon('home', 14)} Exterior</button>
        <button class="view-btn" data-view="cutaway">${icon('layers', 14)} Cutaway</button>
        <button class="view-btn" data-view="floorplan">${icon('map', 14)} Floor Plan</button>
      </div>
      <div class="top-divider"></div>
      <button class="dock-util-btn" id="btnResetView" title="Reset Camera (R)">${icon('reset', 13)} Reset</button>
      <button class="dock-util-btn active" id="btnTogglePins" title="Toggle 3D Room Pins">${icon('pin', 13)} Pins</button>
      <button class="dock-util-btn" id="btnToggleCones" title="Toggle Camera FOV Cones">${icon('eye', 13)} FOV</button>
      <button class="dock-util-btn" id="btnToggleUnit" title="Toggle Celsius / Fahrenheit">°C</button>
    </footer>

    <!-- TOAST FEEDBACK -->
    <div class="hud-toast" id="hudToast"></div>
  `;

  const els = {
    pinsLayer: rootEl.querySelector('#pinsLayer'),
    topTemp: rootEl.querySelector('#topTempMetric'),
    topPower: rootEl.querySelector('#topPowerMetric'),
    topSec: rootEl.querySelector('#topSecurityMetric'),
    modeStrip: rootEl.querySelector('#modeStrip'),
    timeSlider: rootEl.querySelector('#timeSlider'),
    timeClock: rootEl.querySelector('#timeClock'),
    btnPlayTime: rootEl.querySelector('#btnPlayTime'),
    btnDawn: rootEl.querySelector('#btnDawn'),
    btnNoon: rootEl.querySelector('#btnNoon'),
    btnNight: rootEl.querySelector('#btnNight'),
    hudLeft: rootEl.querySelector('#hudLeft'),
    railReopen: rootEl.querySelector('#railReopen'),
    floorSeg: rootEl.querySelector('#floorSeg'),
    roomList: rootEl.querySelector('#roomList'),
    hudRight: rootEl.querySelector('#hudRight'),
    panelReopen: rootEl.querySelector('#panelReopen'),
    tabsGroup: rootEl.querySelector('#tabsGroup'),
    panelBody: rootEl.querySelector('#panelBody'),
    viewSeg: rootEl.querySelector('#viewSeg'),
    btnResetView: rootEl.querySelector('#btnResetView'),
    btnTogglePins: rootEl.querySelector('#btnTogglePins'),
    btnToggleCones: rootEl.querySelector('#btnToggleCones'),
    btnToggleUnit: rootEl.querySelector('#btnToggleUnit'),
    toast: rootEl.querySelector('#hudToast'),
  };

  let toastTimer = null;
  let showComposer = false;
  let pinElements = new Map();

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2800);
  }

  function addLog(text, type = 'info') {
    state.eventLog.unshift({ time: formatTime(state.timeOfDay), text, type });
    if (state.eventLog.length > 14) state.eventLog.pop();
    showToast(text);
  }

  // ===== RENDER TOP HEADER TELEMETRY & MODES =====
  function renderTopBar() {
    const indoorRooms = ROOM_META.filter((r) => r.id !== 'terrace');
    const avgTemp = indoorRooms.reduce((s, r) => s + state.rooms[r.id].currentTemp, 0) / indoorRooms.length;
    els.topTemp.innerHTML = `${icon('thermometer', 13)} <strong>${formatTemp(avgTemp, state.unit)}</strong>`;
    els.topPower.innerHTML = `${icon('zap', 13)} <strong>${state.telemetry.totalKw.toFixed(1)} kW</strong>`;
    els.topSec.innerHTML = `<span class="status-dot ${state.securityArmed ? 'armed' : ''}"></span><span>${state.securityArmed ? 'Armed' : 'Home'}</span>`;

    const modeIcons = { day: 'sun', entertainment: 'film', sleep: 'moon', away: 'shield', eco: 'leaf' };
    els.modeStrip.innerHTML = Object.values(HOME_MODES)
      .map(
        (m) => `
        <button class="mode-btn ${state.homeMode === m.id ? 'active' : ''}" data-mode="${m.id}" title="${m.desc}">
          ${icon(modeIcons[m.id], 14)}
          <span>${m.label}</span>
        </button>`
      )
      .join('');

    els.modeStrip.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modeId = btn.dataset.mode;
        if (modeId === 'entertainment') state.timeOfDay = 19.2;
        else if (modeId === 'sleep') state.timeOfDay = 23.0;
        else if (modeId === 'day') state.timeOfDay = 12.2;
        applyHomeMode(state, modeId, addLog);
        renderAll();
      });
    });

    els.timeClock.textContent = formatTime(state.timeOfDay);
    els.timeSlider.value = state.timeOfDay;
    els.btnPlayTime.innerHTML = icon(state.timePlaying ? 'pause' : 'play', 13);
    els.btnPlayTime.classList.toggle('active', state.timePlaying);
  }

  // ===== RENDER LEFT ROOM LIST & FLOOR SWITCHER =====
  function renderLeftRail() {
    els.hudLeft.classList.toggle('collapsed', !state.leftRailOpen);
    els.railReopen.classList.toggle('visible', !state.leftRailOpen);

    els.floorSeg.querySelectorAll('button').forEach((b) => {
      const val = b.dataset.floor === 'all' ? 'all' : Number(b.dataset.floor);
      b.classList.toggle('active', state.floorFilter === val);
    });

    const filtered = ROOM_META.filter((r) => {
      if (state.floorFilter === 'all') return true;
      if (r.id === 'terrace' && state.floorFilter === 1) return true;
      return r.floor === state.floorFilter;
    });

    els.roomList.innerHTML = filtered
      .map((room) => {
        const rs = state.rooms[room.id];
        const watts = getRoomWatts(state, room.id);
        const swatch = rs.lightOn ? kelvinToHex(rs.kelvin) : 'rgba(255,255,255,0.12)';
        const glow = rs.lightOn ? `0 0 8px ${swatch}` : 'none';
        return `
          <button class="room-item ${state.selectedRoom === room.id ? 'active' : ''}" data-room="${room.id}">
            <div class="room-item-left">
              <div class="room-ico-wrap">
                ${icon(room.icon, 14)}
                ${rs.occupied ? '<span class="occ-pip" title="Occupied"></span>' : ''}
              </div>
              <div class="room-meta-text">
                <strong>${room.name}</strong>
                <span>L${room.floor} · ${watts} W</span>
              </div>
            </div>
            <div class="room-item-right">
              <span class="room-temp-pill">${formatTemp(rs.currentTemp, state.unit)}</span>
              <span class="light-swatch" style="background:${swatch};box-shadow:${glow}"></span>
            </div>
          </button>`;
      })
      .join('');

    els.roomList.querySelectorAll('.room-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        actions.selectRoom(btn.dataset.room, true);
      });
    });
  }

  // ===== RENDER RIGHT INSPECTOR PANEL =====
  function renderInspector() {
    els.hudRight.classList.toggle('collapsed', !state.panelOpen);
    els.panelReopen.classList.toggle('visible', !state.panelOpen);

    els.tabsGroup.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === state.activeTab);
    });

    if (state.activeTab === 'room') renderRoomTab();
    else if (state.activeTab === 'energy') renderEnergyTab();
    else if (state.activeTab === 'security') renderSecurityTab();
    else if (state.activeTab === 'routines') renderRoutinesTab();
  }

  // --- TAB 1: ROOM CONTROLS ---
  function renderRoomTab() {
    const meta = ROOM_META.find((r) => r.id === state.selectedRoom) || ROOM_META[0];
    const rs = state.rooms[meta.id];
    const watts = getRoomWatts(state, meta.id);
    const hasBlinds = ['living', 'kitchen', 'master', 'bath', 'office', 'guest'].includes(meta.id);
    const roomDoors = Object.values(state.doors).filter((d) => d.roomId === meta.id);
    const roomApps = Object.values(state.appliances).filter((a) => a.roomId === meta.id);

    els.panelBody.innerHTML = `
      <div class="room-hero-header">
        <div class="room-hero-title">
          <h2>${meta.name}</h2>
          <div class="room-hero-sub">
            <span class="pill-badge">Level ${meta.floor} · ${meta.area} m²</span>
            <span class="pill-badge ${rs.occupied ? 'occ' : ''}">${rs.occupied ? 'Occupied' : rs.lastMotion}</span>
            <span class="pill-badge">${watts} W</span>
          </div>
        </div>
        <button class="mini-btn" id="btnFocusRoom">Focus 3D</button>
      </div>

      <!-- LIGHTING CARD -->
      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('bulb', 14)} Lighting</div>
          <button class="toggle ${rs.lightOn ? 'on' : ''}" id="togRoomLight" aria-label="Toggle Room Light"></button>
        </div>
        <div class="slider-group">
          <div class="slider-label">
            <span>Brightness</span>
            <strong id="lblBright">${rs.lightOn ? rs.brightness : 0}%</strong>
          </div>
          <input type="range" class="studio-range" id="rngBright" min="5" max="100" value="${rs.brightness}"/>
        </div>
        <div class="slider-group">
          <div class="slider-label">
            <span>Color Temperature</span>
            <strong id="lblKelvin">${rs.kelvin}K</strong>
          </div>
          <input type="range" class="studio-range kelvin-range" id="rngKelvin" min="2200" max="6500" step="50" value="${rs.kelvin}"/>
          <div class="preset-row">
            ${[
              { k: 2400, l: 'Candle' },
              { k: 3000, l: 'Warm' },
              { k: 4200, l: 'Daylight' },
              { k: 6000, l: 'Crisp' },
            ]
              .map(
                (p) => `<button class="chip-btn ${Math.abs(rs.kelvin - p.k) < 250 ? 'active' : ''}" data-kelvin="${p.k}">${p.l}</button>`
              )
              .join('')}
          </div>
        </div>
      </section>

      <!-- CLIMATE / THERMOSTAT CARD -->
      ${
        meta.id !== 'terrace'
          ? `
      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('thermometer', 14)} Climate Zone</div>
          <span class="pill-badge ${rs.hvacMode === 'cool' ? 'occ' : rs.hvacMode === 'heat' ? 'warn' : ''}">${rs.hvacMode.toUpperCase()}</span>
        </div>
        <div class="thermostat-row">
          <div class="thermo-readout">
            <strong id="lblTargetTemp">${formatTemp(rs.targetTemp, state.unit)}</strong>
            <span>Ambient ${formatTemp(rs.currentTemp, state.unit)}</span>
          </div>
          <div class="stepper-btns">
            <button class="step-btn" id="btnTempDown" aria-label="Decrease temperature">−</button>
            <button class="step-btn" id="btnTempUp" aria-label="Increase temperature">+</button>
          </div>
        </div>
        <div class="preset-row">
          ${['auto', 'cool', 'heat', 'eco', 'off']
            .map((m) => `<button class="chip-btn ${rs.hvacMode === m ? 'active' : ''}" data-hvac="${m}">${m.charAt(0).toUpperCase() + m.slice(1)}</button>`)
            .join('')}
        </div>
      </section>`
          : ''
      }

      <!-- MOTORIZED BLINDS CARD -->
      ${
        hasBlinds
          ? `
      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('blinds', 14)} Motorized Shades</div>
          <strong id="lblBlinds" style="font-size:11.5px;font-variant-numeric:tabular-nums;">${rs.blinds}% Open</strong>
        </div>
        <input type="range" class="studio-range" id="rngBlinds" min="0" max="100" value="${rs.blinds}"/>
        <div class="preset-row">
          <button class="chip-btn ${rs.blinds <= 5 ? 'active' : ''}" data-blind="0">Blackout</button>
          <button class="chip-btn ${rs.blinds >= 40 && rs.blinds <= 60 ? 'active' : ''}" data-blind="50">Half</button>
          <button class="chip-btn ${rs.blinds >= 95 ? 'active' : ''}" data-blind="100">Full Open</button>
        </div>
      </section>`
          : ''
      }

      <!-- ROOM DOORS & SMART LOCKS -->
      ${
        roomDoors.length > 0
          ? `
      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('lock', 14)} Doors & Access</div>
        </div>
        ${roomDoors
          .map(
            (d) => `
          <div class="device-row">
            <div class="device-info">
              <div class="device-ico ${d.open ? 'on' : ''}">${icon(d.locked ? 'lock' : 'unlock', 14)}</div>
              <div class="device-text">
                <strong>${d.name}</strong>
                <span>${d.locked ? 'Deadbolt Locked' : 'Unlocked'} · ${d.open ? 'Open' : 'Closed'}</span>
              </div>
            </div>
            <div class="action-mini-row">
              <button class="mini-btn ${d.locked ? 'locked' : 'unlocked'}" data-door-lock="${d.id}">${d.locked ? 'Locked' : 'Unlock'}</button>
              <button class="mini-btn" data-door-open="${d.id}">${d.open ? 'Close' : 'Open'}</button>
            </div>
          </div>`
          )
          .join('')}
      </section>`
          : ''
      }

      <!-- ROOM APPLIANCES -->
      ${
        roomApps.length > 0
          ? `
      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('zap', 14)} Smart Appliances</div>
        </div>
        ${roomApps
          .map(
            (app) => `
          <div class="device-row" style="flex-direction:column;align-items:stretch;gap:7px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div class="device-info">
                <div class="device-ico ${app.on ? 'on' : ''}">${icon(app.icon, 14)}</div>
                <div class="device-text">
                  <strong>${app.name}</strong>
                  <span>${app.detail} · ${app.on ? `${app.watts} W` : 'Standby'}</span>
                </div>
              </div>
              <button class="toggle ${app.on ? 'on' : ''}" data-app-toggle="${app.id}" aria-label="Toggle ${app.name}"></button>
            </div>
            ${
              app.id === 'masterFan'
                ? `<div class="preset-row">
                    ${[1, 2, 3].map((spd) => `<button class="chip-btn ${app.on && app.speed === spd ? 'active' : ''}" data-fan-speed="${spd}">Speed ${spd}</button>`).join('')}
                  </div>`
                : ''
            }
            ${
              app.id === 'poolLights'
                ? `<div style="display:flex;align-items:center;justify-content:space-between;">
                    <span style="font-size:10.5px;color:var(--text-muted);">Underwater LED Spectrum</span>
                    <div class="color-dots">
                      ${[
                        { id: 'aqua', c: '#2de2e6' },
                        { id: 'warm', c: '#ffc87a' },
                        { id: 'sapphire', c: '#3b82f6' },
                        { id: 'sunset', c: '#f97316' },
                      ]
                        .map((col) => `<button class="color-dot ${app.color === col.id ? 'active' : ''}" data-pool-color="${col.id}" style="background:${col.c}" title="${col.id}"></button>`)
                        .join('')}
                    </div>
                  </div>`
                : ''
            }
            ${
              app.id === 'evCharger'
                ? `<div>
                    <div class="slider-label"><span>EV Battery State</span><strong>${state.evChargeSoc.toFixed(0)}% · ${app.on ? '+7.4 kW' : 'Paused'}</strong></div>
                    <div class="prog-bar"><div class="prog-fill" style="width:${state.evChargeSoc}%"></div></div>
                  </div>`
                : ''
            }
          </div>`
          )
          .join('')}
      </section>`
          : ''
      }
    `;

    // Bind Room Tab listeners
    els.panelBody.querySelector('#btnFocusRoom')?.addEventListener('click', () => {
      actions.focusRoomCamera(meta.id);
    });

    els.panelBody.querySelector('#togRoomLight')?.addEventListener('click', () => {
      rs.lightOn = !rs.lightOn;
      if (rs.lightOn && rs.brightness < 15) rs.brightness = 65;
      computeEnergyTelemetry(state);
      renderAll();
    });

    els.panelBody.querySelector('#rngBright')?.addEventListener('input', (e) => {
      rs.brightness = Number(e.target.value);
      rs.lightOn = true;
      els.panelBody.querySelector('#lblBright').textContent = `${rs.brightness}%`;
      computeEnergyTelemetry(state);
      renderTopBar();
      renderLeftRail();
    });

    els.panelBody.querySelector('#rngKelvin')?.addEventListener('input', (e) => {
      rs.kelvin = Number(e.target.value);
      rs.lightOn = true;
      els.panelBody.querySelector('#lblKelvin').textContent = `${rs.kelvin}K`;
      renderLeftRail();
    });

    els.panelBody.querySelectorAll('[data-kelvin]').forEach((b) => {
      b.addEventListener('click', () => {
        rs.kelvin = Number(b.dataset.kelvin);
        rs.lightOn = true;
        computeEnergyTelemetry(state);
        renderAll();
      });
    });

    els.panelBody.querySelector('#btnTempDown')?.addEventListener('click', () => {
      rs.targetTemp = Math.max(16, Number((rs.targetTemp - 0.5).toFixed(1)));
      if (rs.hvacMode === 'off') rs.hvacMode = 'auto';
      computeEnergyTelemetry(state);
      renderAll();
    });

    els.panelBody.querySelector('#btnTempUp')?.addEventListener('click', () => {
      rs.targetTemp = Math.min(28, Number((rs.targetTemp + 0.5).toFixed(1)));
      if (rs.hvacMode === 'off') rs.hvacMode = 'auto';
      computeEnergyTelemetry(state);
      renderAll();
    });

    els.panelBody.querySelectorAll('[data-hvac]').forEach((b) => {
      b.addEventListener('click', () => {
        rs.hvacMode = b.dataset.hvac;
        computeEnergyTelemetry(state);
        renderAll();
      });
    });

    els.panelBody.querySelector('#rngBlinds')?.addEventListener('input', (e) => {
      rs.blinds = Number(e.target.value);
      els.panelBody.querySelector('#lblBlinds').textContent = `${rs.blinds}% Open`;
    });

    els.panelBody.querySelectorAll('[data-blind]').forEach((b) => {
      b.addEventListener('click', () => {
        rs.blinds = Number(b.dataset.blind);
        renderInspector();
      });
    });

    els.panelBody.querySelectorAll('[data-door-lock]').forEach((b) => {
      b.addEventListener('click', () => {
        const d = state.doors[b.dataset.doorLock];
        d.locked = !d.locked;
        if (d.locked) d.open = false;
        addLog(`${d.name} ${d.locked ? 'locked' : 'unlocked'}`, 'security');
        renderAll();
      });
    });

    els.panelBody.querySelectorAll('[data-door-open]').forEach((b) => {
      b.addEventListener('click', () => {
        const d = state.doors[b.dataset.doorOpen];
        if (!d.open && d.locked) d.locked = false;
        d.open = !d.open;
        addLog(`${d.name} ${d.open ? 'opened' : 'closed'}`, 'security');
        renderAll();
      });
    });

    els.panelBody.querySelectorAll('[data-app-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const app = state.appliances[b.dataset.appToggle];
        app.on = !app.on;
        computeEnergyTelemetry(state);
        addLog(`${app.name} turned ${app.on ? 'ON' : 'OFF'}`, 'device');
        renderAll();
      });
    });

    els.panelBody.querySelectorAll('[data-fan-speed]').forEach((b) => {
      b.addEventListener('click', () => {
        state.appliances.masterFan.on = true;
        state.appliances.masterFan.speed = Number(b.dataset.fanSpeed);
        state.appliances.masterFan.detail = `Speed ${b.dataset.fanSpeed}`;
        computeEnergyTelemetry(state);
        renderAll();
      });
    });

    els.panelBody.querySelectorAll('[data-pool-color]').forEach((b) => {
      b.addEventListener('click', () => {
        state.appliances.poolLights.on = true;
        state.appliances.poolLights.color = b.dataset.poolColor;
        state.appliances.poolLights.detail = `${b.dataset.poolColor.charAt(0).toUpperCase() + b.dataset.poolColor.slice(1)} Glow`;
        renderAll();
      });
    });
  }

  // --- TAB 2: ENERGY ANALYTICS ---
  function renderEnergyTab() {
    const t = state.telemetry;
    const gridExporting = t.gridKw < -0.05;
    const gridColor = gridExporting ? 'var(--accent-emerald)' : t.gridKw > 5 ? 'var(--accent-amber)' : 'var(--text-primary)';

    els.panelBody.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-tile">
          <span>Home Load</span>
          <strong style="color:var(--accent-brass)">${t.totalKw.toFixed(2)} kW</strong>
          <small>Today ${t.dailyKwh.toFixed(1)} kWh</small>
        </div>
        <div class="kpi-tile">
          <span>Rooftop Solar</span>
          <strong style="color:var(--accent-emerald)">${t.solarKw.toFixed(2)} kW</strong>
          <small>Yield ${t.dailySolarKwh.toFixed(1)} kWh</small>
        </div>
        <div class="kpi-tile">
          <span>Home Battery</span>
          <strong style="color:var(--accent-cyan)">${state.batterySoc.toFixed(0)}%</strong>
          <small>${t.batteryKw > 0.05 ? `Discharge ${t.batteryKw.toFixed(1)} kW` : t.batteryKw < -0.05 ? `Charging ${Math.abs(t.batteryKw).toFixed(1)} kW` : 'Standby'}</small>
        </div>
        <div class="kpi-tile">
          <span>Grid ${gridExporting ? 'Export' : 'Import'}</span>
          <strong style="color:${gridColor}">${Math.abs(t.gridKw).toFixed(2)} kW</strong>
          <small>Est. \$${t.dailyCostUsd.toFixed(2)} / day</small>
        </div>
      </div>

      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('activity', 14)} 24h Solar vs. Consumption</div>
          <span style="font-size:10px;color:var(--text-muted);">Hover to inspect</span>
        </div>
        <div id="energySplineBox"></div>
      </section>

      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('zap', 14)} Real-Time Load Breakdown</div>
        </div>
        <div id="energyBreakdownBox" style="display:flex;flex-direction:column;gap:8px;"></div>
      </section>

      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('leaf', 14)} High-Load Quick Controls</div>
          <button class="mini-btn" id="btnQuickEco">Eco Mode</button>
        </div>
        ${['evCharger', 'poolHeater', 'fireplace', 'oven']
          .map((id) => {
            const app = state.appliances[id];
            return `
            <div class="device-row">
              <div class="device-info">
                <div class="device-ico ${app.on ? 'on' : ''}">${icon(app.icon, 14)}</div>
                <div class="device-text">
                  <strong>${app.name}</strong>
                  <span>${app.on ? `${(app.watts / 1000).toFixed(2)} kW active` : 'Off'}</span>
                </div>
              </div>
              <button class="toggle ${app.on ? 'on' : ''}" data-energy-toggle="${app.id}"></button>
            </div>`;
          })
          .join('')}
      </section>
    `;

    renderEnergySplineChart(els.panelBody.querySelector('#energySplineBox'), state);
    renderEnergyBreakdown(els.panelBody.querySelector('#energyBreakdownBox'), state);

    els.panelBody.querySelector('#btnQuickEco')?.addEventListener('click', () => {
      applyHomeMode(state, 'eco', addLog);
      renderAll();
    });

    els.panelBody.querySelectorAll('[data-energy-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const app = state.appliances[b.dataset.energyToggle];
        app.on = !app.on;
        computeEnergyTelemetry(state);
        addLog(`${app.name} ${app.on ? 'enabled' : 'shed for energy savings'}`, 'energy');
        renderAll();
      });
    });
  }

  // --- TAB 3: SECURITY & LIVE 3D CCTV ---
  function renderSecurityTab() {
    const cam = state.cameras.find((c) => c.id === state.selectedCamera) || state.cameras[0];

    els.panelBody.innerHTML = `
      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('camera', 14)} Live 3D Security Feed</div>
          <span class="pill-badge ${cam.motionDetected ? 'warn' : 'ok'}">${cam.motionDetected ? 'Motion Alert' : 'Recording'}</span>
        </div>
        <div class="cctv-frame">
          <canvas id="cctvCanvas" width="320" height="180"></canvas>
        </div>
        <div class="cam-grid-select">
          ${state.cameras
            .map(
              (c) => `
            <button class="cam-select-btn ${c.id === cam.id ? 'active' : ''}" data-cam="${c.id}">
              <span>${c.code} · ${c.name}</span>
              ${c.motionDetected ? '<span style="color:var(--accent-amber);font-weight:700;">●</span>' : ''}
            </button>`
            )
            .join('')}
        </div>
        <div class="ptz-bar">
          <div class="action-mini-row">
            <button class="mini-btn" id="btnPanL" title="Pan Left">◀</button>
            <button class="mini-btn" id="btnPtzReset" title="Center Camera">Center</button>
            <button class="mini-btn" id="btnPanR" title="Pan Right">▶</button>
            <button class="mini-btn" id="btnTiltU" title="Tilt Up">▲</button>
            <button class="mini-btn" id="btnTiltD" title="Tilt Down">▼</button>
          </div>
          <div class="action-mini-row">
            <button class="mini-btn ${cam.irForced ? 'locked' : ''}" id="btnToggleIR">IR NV</button>
            <button class="mini-btn" id="btnSimMotion">Motion</button>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('shield', 14)} Perimeter & Smart Locks</div>
          <div class="action-mini-row">
            <button class="mini-btn ${state.securityArmed ? 'unlocked' : ''}" id="btnArmSec">${state.securityArmed ? 'Disarm' : 'Arm'}</button>
            <button class="mini-btn locked" id="btnLockAll">Lock All</button>
          </div>
        </div>
        ${Object.values(state.doors)
          .map(
            (d) => `
          <div class="device-row">
            <div class="device-info">
              <div class="device-ico ${!d.locked ? 'on' : ''}">${icon(d.locked ? 'lock' : 'unlock', 14)}</div>
              <div class="device-text">
                <strong>${d.name}</strong>
                <span>${d.locked ? 'Locked' : 'Unlocked'} · ${d.open ? 'Open' : 'Closed'}</span>
              </div>
            </div>
            <div class="action-mini-row">
              <button class="mini-btn ${d.locked ? 'locked' : 'unlocked'}" data-sec-lock="${d.id}">${d.locked ? 'Locked' : 'Lock'}</button>
              <button class="mini-btn" data-sec-open="${d.id}">${d.open ? 'Close' : 'Open'}</button>
            </div>
          </div>`
          )
          .join('')}
      </section>

      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('eye', 14)} Room Occupancy Sensors</div>
        </div>
        <div class="occ-grid">
          ${ROOM_META.slice(0, 8)
            .map((r) => {
              const occ = state.rooms[r.id].occupied;
              return `
              <div class="occ-chip">
                <span>${r.shortName}</span>
                <span class="pill-badge ${occ ? 'occ' : ''}">${occ ? 'Present' : 'Clear'}</span>
              </div>`;
            })
            .join('')}
        </div>
      </section>
    `;

    // Trigger immediate CCTV frame render
    const cv = els.panelBody.querySelector('#cctvCanvas');
    if (cv && actions.renderCctvNow) actions.renderCctvNow(cv, cam.id);

    els.panelBody.querySelectorAll('[data-cam]').forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedCamera = b.dataset.cam;
        renderInspector();
      });
    });

    els.panelBody.querySelector('#btnPanL')?.addEventListener('click', () => {
      cam.pan = Math.max(-45, cam.pan - 12);
      if (actions.renderCctvNow) actions.renderCctvNow(cv, cam.id);
    });
    els.panelBody.querySelector('#btnPanR')?.addEventListener('click', () => {
      cam.pan = Math.min(45, cam.pan + 12);
      if (actions.renderCctvNow) actions.renderCctvNow(cv, cam.id);
    });
    els.panelBody.querySelector('#btnTiltU')?.addEventListener('click', () => {
      cam.tilt = Math.min(24, cam.tilt + 8);
      if (actions.renderCctvNow) actions.renderCctvNow(cv, cam.id);
    });
    els.panelBody.querySelector('#btnTiltD')?.addEventListener('click', () => {
      cam.tilt = Math.max(-24, cam.tilt - 8);
      if (actions.renderCctvNow) actions.renderCctvNow(cv, cam.id);
    });
    els.panelBody.querySelector('#btnPtzReset')?.addEventListener('click', () => {
      cam.pan = 0;
      cam.tilt = 0;
      if (actions.renderCctvNow) actions.renderCctvNow(cv, cam.id);
    });
    els.panelBody.querySelector('#btnToggleIR')?.addEventListener('click', () => {
      cam.irForced = !cam.irForced;
      renderInspector();
    });
    els.panelBody.querySelector('#btnSimMotion')?.addEventListener('click', () => {
      cam.motionDetected = !cam.motionDetected;
      const room = state.rooms[cam.roomId];
      if (room && cam.motionDetected) {
        room.occupied = true;
        room.lastMotion = 'Active now';
        // Trigger matching motion automation if enabled
        const mRule = state.routines.find((rt) => rt.enabled && rt.triggerType === 'motion' && rt.triggerValue === cam.roomId);
        if (mRule) executeRoutineAction(state, mRule, addLog);
        else addLog(`Motion detected on ${cam.code} (${cam.name})`, 'security');
      }
      renderAll();
    });

    els.panelBody.querySelector('#btnArmSec')?.addEventListener('click', () => {
      state.securityArmed = !state.securityArmed;
      addLog(`Security system ${state.securityArmed ? 'ARMED' : 'DISARMED'}`, 'security');
      renderAll();
    });

    els.panelBody.querySelector('#btnLockAll')?.addEventListener('click', () => {
      Object.values(state.doors).forEach((d) => {
        d.open = false;
        d.locked = true;
      });
      state.securityArmed = true;
      addLog('All 4 perimeter doors closed & deadbolt locked', 'security');
      renderAll();
    });

    els.panelBody.querySelectorAll('[data-sec-lock]').forEach((b) => {
      b.addEventListener('click', () => {
        const d = state.doors[b.dataset.secLock];
        d.locked = !d.locked;
        if (d.locked) d.open = false;
        addLog(`${d.name} ${d.locked ? 'locked' : 'unlocked'}`, 'security');
        renderAll();
      });
    });

    els.panelBody.querySelectorAll('[data-sec-open]').forEach((b) => {
      b.addEventListener('click', () => {
        const d = state.doors[b.dataset.secOpen];
        if (!d.open && d.locked) d.locked = false;
        d.open = !d.open;
        addLog(`${d.name} ${d.open ? 'opened' : 'closed'}`, 'security');
        renderAll();
      });
    });
  }

  // --- TAB 4: AUTOMATION ROUTINES & RULE BUILDER ---
  function renderRoutinesTab() {
    els.panelBody.innerHTML = `
      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('activity', 14)} Automation Routines</div>
          <button class="mini-btn" id="btnToggleComposer">${icon('plus', 11)} ${showComposer ? 'Close' : 'New Rule'}</button>
        </div>

        ${
          showComposer
            ? `
          <form class="composer-form" id="routineForm">
            <input class="studio-input" id="rfName" placeholder="Routine name (e.g. Poolside Evening)" required maxlength="32"/>
            <select class="studio-select" id="rfTrigger">
              <option value="time|19:00|At Sunset (19:00)">Trigger: At Sunset (19:00)</option>
              <option value="time|07:00|Every Morning (07:00)">Trigger: Every Morning (07:00)</option>
              <option value="motion|living|Motion in Living Lounge">Trigger: Motion in Living Lounge</option>
              <option value="motion|foyer|Motion in Grand Foyer">Trigger: Motion in Grand Foyer</option>
              <option value="solar|4.5|Solar Output > 4.5 kW">Trigger: Solar Surplus > 4.5 kW</option>
            </select>
            <select class="studio-select" id="rfAction">
              <option value="pool_party|Terrace Lights 95%, Pool Sunset LEDs & Fire Pit ON">Action: Poolside Sunset Glow</option>
              <option value="mode_cinema|Activate Cinema Entertainment Scene">Action: Cinema Entertainment Mode</option>
              <option value="mode_eco|Switch Home to Energy Saving Eco Mode">Action: Activate Energy Saving Mode</option>
              <option value="lock_all|Close & Lock All Doors + Arm Security">Action: Lock All Doors & Arm</option>
              <option value="shades_open|Open All Motorized Blinds to 90%">Action: Open All Motorized Shades</option>
              <option value="lights_off|Turn Off All Interior & Exterior Lights">Action: All Lights Off</option>
            </select>
            <button type="submit" class="primary-btn">Save Automation Routine</button>
          </form>`
            : ''
        }

        ${state.routines
          .map(
            (rt) => `
          <div class="routine-item">
            <div class="routine-top">
              <strong>${rt.name}</strong>
              <div class="action-mini-row">
                <button class="mini-btn" data-run-routine="${rt.id}">Run</button>
                <button class="toggle ${rt.enabled ? 'on' : ''}" data-tog-routine="${rt.id}" aria-label="Enable ${rt.name}"></button>
              </div>
            </div>
            <div class="routine-desc"><strong>If</strong> ${rt.triggerLabel} → ${rt.actionLabel}</div>
            <div class="routine-foot">
              <span>${rt.enabled ? 'Active schedule' : 'Paused'}</span>
              <span>Last run: ${rt.lastRun}</span>
            </div>
          </div>`
          )
          .join('')}
      </section>

      <section class="card">
        <div class="card-head">
          <div class="card-title">${icon('sparkles', 14)} Live Event Feed</div>
        </div>
        <div class="log-list">
          ${state.eventLog
            .slice(0, 7)
            .map((ev) => `<div class="log-row"><span class="log-time">${ev.time}</span><span>${ev.text}</span></div>`)
            .join('')}
        </div>
      </section>
    `;

    els.panelBody.querySelector('#btnToggleComposer')?.addEventListener('click', () => {
      showComposer = !showComposer;
      renderInspector();
    });

    els.panelBody.querySelector('#routineForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = els.panelBody.querySelector('#rfName').value.trim() || 'Custom Routine';
      const [tType, tVal, tLbl] = els.panelBody.querySelector('#rfTrigger').value.split('|');
      const [aType, aLbl] = els.panelBody.querySelector('#rfAction').value.split('|');
      state.routines.unshift({
        id: `r_${Date.now()}`,
        name,
        enabled: true,
        triggerType: tType,
        triggerValue: tVal,
        triggerLabel: tLbl,
        actionType: aType,
        actionLabel: aLbl,
        lastRun: 'Ready',
      });
      showComposer = false;
      addLog(`Created automation routine "${name}"`, 'routine');
      renderAll();
    });

    els.panelBody.querySelectorAll('[data-tog-routine]').forEach((b) => {
      b.addEventListener('click', () => {
        const rt = state.routines.find((x) => x.id === b.dataset.togRoutine);
        if (rt) rt.enabled = !rt.enabled;
        renderInspector();
      });
    });

    els.panelBody.querySelectorAll('[data-run-routine]').forEach((b) => {
      b.addEventListener('click', () => {
        const rt = state.routines.find((x) => x.id === b.dataset.runRoutine);
        if (rt) {
          executeRoutineAction(state, rt, addLog);
          renderAll();
        }
      });
    });
  }

  // ===== RENDER BOTTOM VIEW DOCK =====
  function renderBottomDock() {
    els.viewSeg.querySelectorAll('.view-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === state.viewMode);
    });
    els.btnTogglePins.classList.toggle('active', state.showPins);
    els.btnToggleCones.classList.toggle('active', state.showCameraCones);
    els.btnToggleUnit.textContent = `°${state.unit}`;
  }

  // ===== UPDATE FLOATING 3D ROOM PINS =====
  function updatePins(projected) {
    els.pinsLayer.style.display = state.showPins ? 'block' : 'none';
    if (!state.showPins) return;

    const activeIds = new Set(projected.map((p) => p.id));
    for (const [id, el] of pinElements.entries()) {
      if (!activeIds.has(id)) el.style.display = 'none';
    }

    for (const p of projected) {
      let el = pinElements.get(p.id);
      const meta = ROOM_META.find((r) => r.id === p.id);
      const rs = state.rooms[p.id];
      if (!el) {
        el = document.createElement('button');
        el.className = 'pin-badge';
        el.dataset.pinRoom = p.id;
        el.addEventListener('click', () => actions.selectRoom(p.id, true));
        els.pinsLayer.appendChild(el);
        pinElements.set(p.id, el);
      }
      if (!p.visible) {
        el.style.display = 'none';
        continue;
      }
      el.style.display = 'flex';
      el.style.left = `${p.x.toFixed(1)}px`;
      el.style.top = `${p.y.toFixed(1)}px`;
      el.classList.toggle('selected', state.selectedRoom === p.id);

      const dotCol = rs.lightOn ? kelvinToHex(rs.kelvin) : 'rgba(255,255,255,0.22)';
      const key = `${rs.lightOn}-${Math.round(rs.kelvin / 100)}-${rs.currentTemp.toFixed(1)}-${state.unit}`;
      if (el.dataset.key !== key) {
        el.dataset.key = key;
        el.innerHTML = `<span class="pin-dot" style="background:${dotCol}"></span><span>${meta.shortName}</span><span class="pin-temp">${formatTemp(rs.currentTemp, state.unit)}</span>`;
      }
    }
  }

  // ===== GLOBAL STATIC LISTENERS =====
  els.timeSlider.addEventListener('input', (e) => {
    state.timeOfDay = Number(e.target.value);
    state.timePlaying = false;
    computeEnergyTelemetry(state);
    els.timeClock.textContent = formatTime(state.timeOfDay);
    els.btnPlayTime.innerHTML = icon('play', 13);
    els.btnPlayTime.classList.remove('active');
    renderTopBar();
    if (state.activeTab === 'energy') renderInspector();
  });

  els.btnPlayTime.addEventListener('click', () => {
    state.timePlaying = !state.timePlaying;
    renderTopBar();
  });
  els.btnDawn.addEventListener('click', () => {
    state.timeOfDay = 6.55;
    state.timePlaying = false;
    computeEnergyTelemetry(state);
    renderAll();
  });
  els.btnNoon.addEventListener('click', () => {
    state.timeOfDay = 12.5;
    state.timePlaying = false;
    computeEnergyTelemetry(state);
    renderAll();
  });
  els.btnNight.addEventListener('click', () => {
    state.timeOfDay = 22.0;
    state.timePlaying = false;
    computeEnergyTelemetry(state);
    renderAll();
  });

  els.floorSeg.querySelectorAll('button').forEach((b) => {
    b.addEventListener('click', () => {
      const f = b.dataset.floor === 'all' ? 'all' : Number(b.dataset.floor);
      actions.setFloorFilter(f);
    });
  });

  els.tabsGroup.querySelectorAll('.tab-btn').forEach((b) => {
    b.addEventListener('click', () => {
      state.activeTab = b.dataset.tab;
      renderInspector();
    });
  });

  rootEl.querySelector('#btnCollapseLeft').addEventListener('click', () => {
    state.leftRailOpen = false;
    renderLeftRail();
  });
  els.railReopen.addEventListener('click', () => {
    state.leftRailOpen = true;
    renderLeftRail();
  });

  rootEl.querySelector('#btnCollapseRight').addEventListener('click', () => {
    state.panelOpen = false;
    renderInspector();
  });
  els.panelReopen.addEventListener('click', () => {
    state.panelOpen = true;
    renderInspector();
  });

  els.viewSeg.querySelectorAll('.view-btn').forEach((b) => {
    b.addEventListener('click', () => actions.setViewMode(b.dataset.view));
  });

  els.btnResetView.addEventListener('click', () => actions.resetView());
  els.btnTogglePins.addEventListener('click', () => {
    state.showPins = !state.showPins;
    renderBottomDock();
  });
  els.btnToggleCones.addEventListener('click', () => {
    state.showCameraCones = !state.showCameraCones;
    renderBottomDock();
  });
  els.btnToggleUnit.addEventListener('click', () => {
    state.unit = state.unit === 'C' ? 'F' : 'C';
    renderAll();
  });

  function renderAll() {
    renderTopBar();
    renderLeftRail();
    renderInspector();
    renderBottomDock();
  }

  return {
    renderAll,
    renderTopBar,
    renderLeftRail,
    renderInspector,
    renderBottomDock,
    updatePins,
    addLog,
    showToast,
    getCctvCanvas: () => els.panelBody.querySelector('#cctvCanvas'),
  };
}
