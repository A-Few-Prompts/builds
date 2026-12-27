import { createWorld } from './world/world.js';
import * as sim from './sim/sim.js';
const c = document.querySelector('canvas'); const q = new URLSearchParams(location.hash.slice(1)); if (q.get('t')) sim.S.time = +q.get('t');
sim.init(); const t0 = performance.now(); const w = await createWorld(c, (p, t) => { document.title = t + ' ' + p; }); w.size(innerWidth, innerHeight); w.reframe(); await w.warm(); w.settle(); window.W = w; window.sim = sim; window.loadMs = performance.now() - t0; let l = performance.now(); const f = (n) => { const dt = Math.min(.05, (n - l) / 1000); l = n; if (!window.hold) sim.tick(dt); w.update(dt, n / 1000); requestAnimationFrame(f); }; requestAnimationFrame(f); window.ready = true;
