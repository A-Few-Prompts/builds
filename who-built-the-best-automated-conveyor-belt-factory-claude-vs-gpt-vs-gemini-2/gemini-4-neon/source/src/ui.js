import { COMPONENT_DEFS } from './structuralSolver.js';
import { MATERIAL_SPECS } from './materials.js';
import { BUILDING_PRESETS } from './buildings.js';

/**
 * Wires up the sleek, responsive dark glassmorphic structural engineering HUD
 * to the live Three.js simulation instance.
 */
export function initUI(sim) {
  const $ = (id) => document.getElementById(id);

  // Dynamically keep floating panels & legend strictly below #top-bar at every viewport size!
  const topBar = $('top-bar');
  const syncTopBarHeight = () => {
    if (topBar) {
      document.documentElement.style.setProperty('--topbar-h', `${Math.ceil(topBar.getBoundingClientRect().height)}px`);
    }
  };
  syncTopBarHeight();
  if (typeof ResizeObserver !== 'undefined' && topBar) {
    new ResizeObserver(syncTopBarHeight).observe(topBar);
  }
  window.addEventListener('resize', syncTopBarHeight);

  // Preset selector
  const presetSelect = $('preset-select');
  Object.values(BUILDING_PRESETS).forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    presetSelect.appendChild(opt);
  });
  presetSelect.value = 'tower';
  presetSelect.addEventListener('change', () => {
    sim.loadPreset(presetSelect.value);
  });

  // Viz Mode buttons
  const vizBtns = document.querySelectorAll('[data-viz]');
  const syncVizBtns = (mode) => {
    vizBtns.forEach((b) => b.classList.toggle('active', b.dataset.viz === mode));
    $('stress-legend').classList.toggle('visible', mode !== 'realistic');
  };
  vizBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sim.setVizMode(btn.dataset.viz);
      syncVizBtns(btn.dataset.viz);
    });
  });
  sim.onVizModeChange = syncVizBtns;

  // Reset / Pause / Step / Audio buttons
  $('btn-reset').addEventListener('click', () => sim.resetBuilding());
  const pauseBtn = $('btn-pause');
  const syncPause = (paused) => {
    pauseBtn.textContent = paused ? '▶ Play' : '⏸ Pause';
    pauseBtn.classList.toggle('accent', paused);
  };
  pauseBtn.addEventListener('click', () => sim.togglePause());
  sim.onPauseChange = syncPause;
  $('btn-step').addEventListener('click', () => sim.stepFrame());

  const muteBtn = $('btn-mute');
  let muted = false;
  muteBtn.addEventListener('click', () => {
    muted = !muted;
    sim.audio.setMuted(muted);
    muteBtn.textContent = muted ? '🔇 Muted' : '🔊 Audio';
    muteBtn.classList.toggle('muted', muted);
  });

  // Slow-motion quick pills
  const speedBtns = document.querySelectorAll('[data-speed]');
  const timeSlider = $('slider-time');
  const timeVal = $('val-time');
  const setSpeedUI = (val) => {
    sim.setTimeScale(val);
    timeSlider.value = val;
    timeVal.textContent = `${val.toFixed(2)}×`;
    speedBtns.forEach((b) => {
      b.classList.toggle('active', Math.abs(parseFloat(b.dataset.speed) - val) < 0.02);
    });
  };
  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => setSpeedUI(parseFloat(btn.dataset.speed)));
  });
  timeSlider.addEventListener('input', () => setSpeedUI(parseFloat(timeSlider.value)));

  // Camera Presets
  document.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => sim.setCameraPreset(btn.dataset.cam));
  });

  // Collapsible Right Panel
  const rightPanel = $('right-panel');
  const togglePanelBtn = $('btn-toggle-panel');
  togglePanelBtn.addEventListener('click', () => {
    const collapsed = rightPanel.classList.toggle('collapsed');
    togglePanelBtn.textContent = collapsed ? '◀ Panel' : 'Panel ▶';
  });

  // Physics & Engineering Parameter Sliders
  const bindSlider = (sliderId, valId, fmt, fn) => {
    const el = $(sliderId);
    const lbl = $(valId);
    const update = () => {
      const v = parseFloat(el.value);
      lbl.textContent = fmt(v);
      fn(v);
    };
    el.addEventListener('input', update);
    update();
  };

  bindSlider('slider-gravity', 'val-gravity', (v) => `${v.toFixed(2)} m/s²`, (v) => sim.setGravity(v));
  bindSlider('slider-strength', 'val-strength', (v) => `${v.toFixed(2)}×`, (v) => sim.setMaterialStrength(v));
  bindSlider('slider-force', 'val-force', (v) => `${Math.round(v)} kN`, (v) => sim.setForceMagnitude(v));
  bindSlider('slider-seismic', 'val-seismic', (v) => (v <= 0.01 ? 'OFF' : `${Math.round(v * 100)}%`), (v) => {
    sim.setSeismicIntensity(v);
    $('seismic-badge').classList.toggle('active', v > 0.01);
  });

  // Gravity quick presets
  document.querySelectorAll('[data-grav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = parseFloat(btn.dataset.grav);
      $('slider-gravity').value = g;
      $('val-gravity').textContent = `${g.toFixed(2)} m/s²`;
      sim.setGravity(g);
    });
  });

  // Camera shake checkbox
  $('chk-shake').addEventListener('change', (e) => {
    sim.cameraShakeEnabled = e.target.checked;
  });

  // Bottom Interactive Tool Dock
  const toolBtns = document.querySelectorAll('[data-tool]');
  const subCharge = $('sub-charge');
  const subDrop = $('sub-drop');
  const subBuild = $('sub-build');
  const toolHint = $('tool-hint');

  const HINTS = {
    demolish: 'Click any column, beam, wall, slab, stair, or window to fracture it and observe real-time load transfer.',
    charge: 'Click components to plant timed demolition charges, then press Detonate (or Space) for sequential blasting.',
    force: 'Click any structural component to hit it with a directional impact impulse (adjust kN in right panel).',
    drop: 'Click anywhere on or above the building to drop heavy masses or fire high-velocity cast-iron wrecking spheres.',
    build: 'Click on the 3D snap grid to construct new components. Press [ / ] to change floor level, R to rotate 90°.',
    inspect: 'Click any intact component to pin live axial force, shear, bending moment, deflection, and joint telemetry.',
  };

  const syncToolUI = (toolId) => {
    toolBtns.forEach((b) => b.classList.toggle('active', b.dataset.tool === toolId));
    subCharge.classList.toggle('visible', toolId === 'charge');
    subDrop.classList.toggle('visible', toolId === 'drop');
    subBuild.classList.toggle('visible', toolId === 'build');
    toolHint.textContent = HINTS[toolId] || '';
  };

  toolBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sim.setTool(btn.dataset.tool);
      syncToolUI(btn.dataset.tool);
    });
  });
  sim.onToolChange = syncToolUI;
  syncToolUI('demolish');

  // Demo Charges contextual controls
  const detonateBtn = $('btn-detonate');
  detonateBtn.addEventListener('click', () => sim.detonateAllCharges());
  $('btn-clear-charges').addEventListener('click', () => sim.clearAllCharges());
  sim.onChargesChange = (count) => {
    detonateBtn.textContent = `💥 Detonate (${count})`;
    detonateBtn.disabled = count === 0;
  };

  // Drop Heavy Load sub-mode controls
  const dropBtns = document.querySelectorAll('[data-drop]');
  dropBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sim.setDropSubMode(btn.dataset.drop);
      dropBtns.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  // Build Mode contextual controls
  const buildTypeSel = $('build-type');
  const buildMatSel = $('build-material');
  const buildStoryLbl = $('build-story-val');
  const applyBuild = () => {
    const raw = buildTypeSel.value;
    if (raw === 'roof_pitched') {
      sim.setBuildConfig('roof', buildMatSel.value, 'pitched');
    } else {
      sim.setBuildConfig(raw, buildMatSel.value, 'flat');
    }
    buildMatSel.value = sim.buildMaterial;
    buildMatSel.disabled = raw === 'window' || raw === 'foundation' || raw === 'hvac';
  };
  buildTypeSel.addEventListener('change', applyBuild);
  buildMatSel.addEventListener('change', applyBuild);
  $('btn-story-down').addEventListener('click', () => sim.setBuildStory(sim.buildStory - 1));
  $('btn-story-up').addEventListener('click', () => sim.setBuildStory(sim.buildStory + 1));
  $('btn-build-rot').addEventListener('click', () => sim.rotateBuildGhost());
  sim.onBuildStateChange = () => {
    buildStoryLbl.textContent = `L${sim.buildStory + 1}`;
  };

  // Hover floating structural telemetry tooltip
  const tooltip = $('hover-tooltip');
  const renderTooltip = (el, pt) => {
    if (!el || el.state !== 'intact') {
      tooltip.classList.remove('visible');
      return;
    }
    const def = COMPONENT_DEFS[el.type];
    const mat = MATERIAL_SPECS[el.material];
    const stressPct = Math.round(el.smoothStress * 100);
    const barColor =
      stressPct >= 90 ? '#ef4444' : stressPct >= 68 ? '#f59e0b' : stressPct >= 42 ? '#22c55e' : '#38bdf8';

    tooltip.innerHTML = `
      <div class="tt-head">
        <span class="tt-title">${def.label}</span>
        <span class="tt-mat" style="border-color:${mat.colorHex};color:${mat.colorHex}">${mat.shortName}</span>
      </div>
      <div class="tt-grid">
        <div><span>Mass</span><b>${(el.mass / 1000).toFixed(2)} t</b></div>
        <div><span>Load</span><b>${Math.round(el.carriedLoadKN)} kN</b></div>
        <div><span>Moment</span><b>${Math.round(el.bendingMomentKNm)} kN·m</b></div>
        <div><span>Deflect</span><b>${(el.smoothDeflection.length() * 1000).toFixed(1)} mm</b></div>
      </div>
      <div class="tt-bar-wrap">
        <div class="tt-bar-lbl"><span>Utilization (${el.failureMode})</span><b style="color:${barColor}">${stressPct}%</b></div>
        <div class="tt-bar-bg"><div class="tt-bar-fill" style="width:${Math.min(100, stressPct)}%;background:${barColor}"></div></div>
      </div>
    `;
    tooltip.classList.add('visible');
    const left = Math.min(window.innerWidth - 255, pt.x + 18);
    const top = Math.min(window.innerHeight - 145, pt.y + 18);
    tooltip.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  };
  sim.onHoverChange = renderTooltip;

  // Pinned Inspect Card inside right panel
  const inspectCard = $('inspect-card');
  const updateInspectCard = (el) => {
    if (!el || el.state !== 'intact') {
      inspectCard.classList.remove('visible');
      return;
    }
    inspectCard.classList.add('visible');
    const def = COMPONENT_DEFS[el.type];
    const mat = MATERIAL_SPECS[el.material];
    const activeJoints = el.joints.filter((j) => j.intact).length;
    $('insp-name').textContent = `${def.label} #${el.id}`;
    $('insp-mat').textContent = mat.name;
    $('insp-axial').textContent = `${Math.round(el.axialForceKN)} kN`;
    $('insp-shear').textContent = `${Math.round(el.shearForceKN)} kN`;
    $('insp-moment').textContent = `${Math.round(el.bendingMomentKNm)} kN·m`;
    $('insp-deflect').textContent = `${(el.smoothDeflection.length() * 1000).toFixed(1)} mm`;
    $('insp-integrity').textContent = `${Math.round(el.integrity * 100)}%`;
    $('insp-joints').textContent = `${activeJoints} active`;
  };
  sim.onInspectChange = updateInspectCard;

  // Event toast ticker
  const eventToast = $('event-toast');
  let toastTimeout = null;
  sim.onEventLog = (msg) => {
    eventToast.textContent = msg;
    eventToast.classList.add('visible');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => eventToast.classList.remove('visible'), 3400);
  };

  // Live telemetry & performance callback
  sim.onStatsUpdate = (s) => {
    $('stat-fps').textContent = `${s.fps}`;
    $('stat-frame').textContent = `${s.frameTimeMs.toFixed(1)} ms`;
    $('stat-solver').textContent = `${s.solverMs.toFixed(2)} ms`;
    $('stat-phys').textContent = `${s.physicsMs.toFixed(2)} ms`;
    $('stat-intact').textContent = `${s.intactCount} / ${s.totalCount}`;
    $('stat-collapsed').textContent = `${s.collapsedCount}`;
    $('stat-debris').textContent = `${s.activeBodies}`;
    $('stat-particles').textContent = `${s.activeParticles}`;
    $('stat-mass').textContent = `${s.totalMassTons.toFixed(1)} t`;

    const stabEl = $('stat-stability');
    stabEl.textContent = `${s.stabilityPct}%`;
    stabEl.style.color =
      s.stabilityPct > 70 ? '#34d399' : s.stabilityPct > 35 ? '#fbbf24' : '#f43f5e';

    const peakEl = $('stat-peak');
    peakEl.textContent = `${s.peakStressPct}%`;
    peakEl.style.color =
      s.peakStressPct >= 95 ? '#f43f5e' : s.peakStressPct >= 70 ? '#fbbf24' : '#38bdf8';

    if (s.inspectedElement) updateInspectCard(s.inspectedElement);
    if (s.hoveredElement) renderTooltip(s.hoveredElement, sim.pointerClient);
  };
}
