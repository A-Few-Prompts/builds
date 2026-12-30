import loadMuJoCo from '@mujoco/mujoco';
import { start } from './app.js';
const root = document.documentElement; root.dataset.posterReady = 'false';
const inflate = async (id) => { const b = atob(document.getElementById(id).textContent.trim()), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); };
const say = (t) => { document.getElementById('lt').textContent = t; };
(async () => {
  try {
    if (typeof DecompressionStream === 'undefined' || typeof WebAssembly === 'undefined') throw new Error('This browser is too old. Open the file in a current version of Chrome, Edge, Firefox or Safari.');
    const wasmBinary = await inflate('phys'); say('Starting physics'); const mj = await loadMuJoCo({ wasmBinary, locateFile: (f) => f, print: () => {}, printErr: (t) => console.warn(t) }); say('Building the test hall'); await new Promise((r) => setTimeout(r, 20));
    const A = await start(mj, document.getElementById('gl')); let n = 0; const w = () => { if (++n < 12) return requestAnimationFrame(w); document.getElementById('load').classList.add('off'); setTimeout(() => { document.getElementById('load').remove(); root.dataset.posterReady = 'true'; }, 900); }; requestAnimationFrame(w); void A;
  } catch (e) { console.error(e); document.getElementById('load').innerHTML = '<div><b>Project Chimera could not start</b><span></span></div>'; document.querySelector('#load span').textContent = e.message; }
})();
