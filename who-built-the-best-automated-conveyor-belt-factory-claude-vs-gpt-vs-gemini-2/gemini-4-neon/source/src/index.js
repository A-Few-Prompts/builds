import { StructuralSimulation } from './simulation.js';
import { initUI } from './ui.js';

async function boot() {
  const canvas = document.getElementById('sim-canvas');
  const loading = document.getElementById('loading-overlay');

  try {
    const sim = new StructuralSimulation(canvas);
    initUI(sim);
    await sim.init();
    // Expose clean handle for inspection & verification
    window.__SIM__ = sim;
    if (loading) {
      loading.classList.add('fade-out');
      setTimeout(() => loading.remove(), 420);
    }
  } catch (err) {
    console.error('Simulation initialization failed:', err);
    if (loading) {
      loading.innerHTML = `<div class="err-box"><b>Initialization Error</b><p>${err.message}</p></div>`;
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
