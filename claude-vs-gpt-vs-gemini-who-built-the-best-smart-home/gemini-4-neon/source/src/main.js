// Aura Residence — Main Application Bootstrap, Real-Time Simulation Loop & Keyboard Shortcuts

import {
  createInitialState,
  ROOM_META,
  computeEnergyTelemetry,
  executeRoutineAction,
  formatTime,
} from './state.js';
import { createSceneController, VIEW_PRESETS } from './scene.js';
import { createDashboardUI } from './ui.js';

function bootstrap() {
  const state = createInitialState();
  computeEnergyTelemetry(state);

  const viewport = document.getElementById('viewport3d');
  const uiRoot = document.getElementById('uiRoot');

  let sceneCtrl = null;
  let ui = null;

  function focusRoomCamera(roomId) {
    const meta = ROOM_META.find((r) => r.id === roomId);
    if (!meta || !sceneCtrl) return;
    if (state.viewMode === 'floorplan') {
      const b = meta.bounds;
      const cx = (b.x1 + b.x2) * 0.5;
      const cz = (b.z1 + b.z2) * 0.5;
      sceneCtrl.flyTo([cx, 17.5, cz + 3.2], [cx, b.y + 0.6, cz], 0.75);
    } else {
      sceneCtrl.flyTo(meta.cameraPos, meta.cameraTarget, 0.85);
    }
  }

  function selectRoom(roomId, shouldFly = true) {
    const meta = ROOM_META.find((r) => r.id === roomId);
    if (!meta) return;
    state.selectedRoom = roomId;
    state.activeTab = 'room';
    state.panelOpen = true;

    // If inspecting in Cutaway/Floor Plan and selecting a Level 1 room while L2 is shown, reveal Level 1 cleanly!
    if ((state.viewMode === 'cutaway' || state.viewMode === 'floorplan') && meta.floor === 1 && meta.id !== 'terrace' && state.floorFilter !== 1) {
      state.floorFilter = 1;
    } else if ((state.viewMode === 'cutaway' || state.viewMode === 'floorplan') && meta.floor === 2 && state.floorFilter === 1) {
      state.floorFilter = 2;
    }

    if (shouldFly) focusRoomCamera(roomId);
    ui.renderAll();
  }

  function setViewMode(mode) {
    state.viewMode = mode;
    if (mode === 'exterior') {
      state.floorFilter = 'all';
      sceneCtrl.flyTo(VIEW_PRESETS.exterior.pos, VIEW_PRESETS.exterior.target, 0.9);
    } else if (mode === 'cutaway') {
      sceneCtrl.flyTo(VIEW_PRESETS.cutaway.pos, VIEW_PRESETS.cutaway.target, 0.9);
    } else if (mode === 'floorplan') {
      if (state.floorFilter === 'all') state.floorFilter = 1;
      state.showPins = true;
      sceneCtrl.flyTo(VIEW_PRESETS.floorplan.pos, VIEW_PRESETS.floorplan.target, 0.95);
    }
    ui.renderAll();
  }

  function setFloorFilter(floor) {
    state.floorFilter = floor;
    if (floor === 1) {
      if (state.viewMode === 'exterior') state.viewMode = 'cutaway';
      sceneCtrl.flyTo(
        state.viewMode === 'floorplan' ? VIEW_PRESETS.floorplan.pos : VIEW_PRESETS.floor1.pos,
        state.viewMode === 'floorplan' ? VIEW_PRESETS.floorplan.target : VIEW_PRESETS.floor1.target,
        0.85
      );
    } else if (floor === 2) {
      if (state.viewMode === 'exterior') state.viewMode = 'cutaway';
      sceneCtrl.flyTo(
        state.viewMode === 'floorplan' ? VIEW_PRESETS.floorplan.pos : VIEW_PRESETS.floor2.pos,
        state.viewMode === 'floorplan' ? VIEW_PRESETS.floorplan.target : VIEW_PRESETS.floor2.target,
        0.85
      );
    } else {
      const preset = state.viewMode === 'floorplan' ? VIEW_PRESETS.floorplan : state.viewMode === 'cutaway' ? VIEW_PRESETS.cutaway : VIEW_PRESETS.exterior;
      sceneCtrl.flyTo(preset.pos, preset.target, 0.85);
    }
    ui.renderAll();
  }

  function resetView() {
    state.viewMode = 'exterior';
    state.floorFilter = 'all';
    sceneCtrl.flyTo(VIEW_PRESETS.exterior.pos, VIEW_PRESETS.exterior.target, 0.85);
    ui.renderAll();
  }

  ui = createDashboardUI(uiRoot, state, {
    selectRoom,
    focusRoomCamera,
    setViewMode,
    setFloorFilter,
    resetView,
    renderCctvNow: (cv, camId) => sceneCtrl && sceneCtrl.renderCctvNow(cv, camId),
  });

  // Simulation accumulator for smooth thermal drift, EV/battery SoC, and scheduled routines
  let simAccum = 0;
  let lastTriggeredHourMin = '';

  sceneCtrl = createSceneController(viewport, state, {
    onSelectRoom: (roomId) => selectRoom(roomId, true),
    getCctvCanvas: () => ui.getCctvCanvas(),
    onFrame: (dt) => {
      // Advance simulated time-of-day if time-lapse playing
      if (state.timePlaying) {
        state.timeOfDay = (state.timeOfDay + dt * state.timeSpeed) % 24;
        const hm = formatTime(state.timeOfDay);
        // Check time-based automation routines once per simulated minute transition
        if (hm !== lastTriggeredHourMin) {
          lastTriggeredHourMin = hm;
          for (const rt of state.routines) {
            if (rt.enabled && rt.triggerType === 'time' && rt.triggerValue === hm) {
              executeRoutineAction(state, rt, ui.addLog);
              ui.renderAll();
            }
          }
        }
      }

      // Update 3D floating room pins smoothly every frame
      ui.updatePins(sceneCtrl.getProjectedRoomPins());

      // Periodic physics & telemetry update (~1.2s interval)
      simAccum += dt;
      if (simAccum >= 1.2) {
        const step = simAccum;
        simAccum = 0;

        // Outdoor ambient temp follows solar diurnal cycle (cool at 04:00, warm at 15:00)
        state.outdoorTemp = 17.5 + Math.sin(((state.timeOfDay - 9) / 24) * Math.PI * 2) * 5.2;
        state.rooms.terrace.currentTemp = Number(state.outdoorTemp.toFixed(1));

        // Room indoor temperatures drift realistically toward target thermostat when HVAC active
        for (const [id, r] of Object.entries(state.rooms)) {
          if (id === 'terrace') continue;
          const driftTarget = r.hvacMode === 'off' ? state.outdoorTemp : r.targetTemp;
          const rate = r.hvacMode === 'off' ? 0.015 : r.hvacMode === 'eco' ? 0.045 : 0.085;
          r.currentTemp += (driftTarget - r.currentTemp) * rate;
        }

        // Home Battery & EV Charge State progression
        computeEnergyTelemetry(state);
        const batDeltaPct = (-state.telemetry.batteryKw * (step / 3600) * 18 / state.batteryCapacityKwh) * 100;
        state.batterySoc = Math.max(10, Math.min(100, state.batterySoc + batDeltaPct));

        if (state.appliances.evCharger.on && state.evChargeSoc < 100) {
          state.evChargeSoc = Math.min(100, state.evChargeSoc + 0.08);
        }

        // Check solar-surplus routines automatically when time playing
        if (state.timePlaying) {
          for (const rt of state.routines) {
            if (rt.enabled && rt.triggerType === 'solar' && state.telemetry.solarKw >= Number(rt.triggerValue) && !state.appliances.evCharger.on) {
              executeRoutineAction(state, rt, ui.addLog);
              ui.renderAll();
            }
          }
        }

        ui.renderTopBar();
        if (state.activeTab === 'energy' && state.panelOpen) {
          ui.renderInspector();
        }
      }
    },
  });

  // Initial full UI render
  ui.renderAll();

  // Keyboard shortcuts for snappy architectural navigation
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.key === '1') setViewMode('exterior');
    else if (e.key === '2') setViewMode('cutaway');
    else if (e.key === '3') setViewMode('floorplan');
    else if (e.key.toLowerCase() === 'r') resetView();
    else if (e.key === ' ') {
      e.preventDefault();
      state.timePlaying = !state.timePlaying;
      ui.renderTopBar();
    }
  });

  // Expose safe verification handle for diagnostics/testing
  window.__AURA__ = { state, sceneCtrl, selectRoom, setViewMode, setFloorFilter, resetView };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
