import { genSurface } from './texgen.js';
onmessage = (e) => { const d = genSurface(e.data); postMessage(d, [d.col.buffer, d.nor.buffer, d.rgh.buffer]); };
