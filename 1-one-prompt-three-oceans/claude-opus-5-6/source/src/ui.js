import './style.css';
export const DEF = [
  ['wind', 'Wind speed', 0, 25, .5, v => `${v.toFixed(1)} m/s`], ['windDir', 'Wind direction', 0, 359, 1, v => `towards ${['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(v / 45) % 8]}`],
  ['waveHeight', 'Wave height', 0, 4, .05, v => `${v.toFixed(2)} m`], ['depth', 'Water depth', 3, 60, 1, v => `${v.toFixed(0)} m`],
  ['storm', 'Storm intensity', 0, 1, .01, v => `${Math.round(v * 100)}%`], ['sun', 'Sun height', 2, 75, 1, v => `${v.toFixed(0)}°`],
];
export const PRESETS = { Calm: { wind: 2, waveHeight: .2, storm: 0, sun: 34 }, Breeze: { wind: 8, waveHeight: 1.1, storm: 0, sun: 26 }, Dusk: { wind: 5, waveHeight: .7, storm: 0, sun: 5 }, Storm: { wind: 16, waveHeight: 2.6, storm: 1, sun: 22 } };
const BEAU = [[.5, 'calm'], [1.6, 'light air'], [3.4, 'light breeze'], [5.5, 'gentle breeze'], [8, 'moderate breeze'], [10.8, 'fresh breeze'], [13.9, 'strong breeze'], [17.2, 'near gale'], [20.8, 'gale'], [24.5, 'strong gale'], [28.5, 'storm'], [32.7, 'violent storm'], [99, 'hurricane force']];
const $ = s => document.querySelector(s);
export function buildUI(P, on) {
  const inputs = {}, sl = $('#sliders');
  for (const [k, n, a, b, st, f] of DEF) { const d = document.createElement('div'); d.className = 'sl'; d.innerHTML = `<label for="i-${k}">${n}</label><output for="i-${k}"></output><input type="range" id="i-${k}" min="${a}" max="${b}" step="${st}">`; sl.append(d); const i = d.querySelector('input'), o = d.querySelector('output'); i.oninput = () => { on.param(k, +i.value); mark(null); }; inputs[k] = () => { if (document.activeElement !== i || +i.value !== P[k]) i.value = P[k]; i.style.setProperty('--f', (P[k] - a) / (b - a) * 100 + '%'); o.textContent = f(P[k]); }; }
  const pb = {}, mark = n => { for (const k in pb) pb[k].setAttribute('aria-pressed', k === n); };
  for (const n in PRESETS) { const b = pb[n] = document.createElement('button'); b.textContent = n; b.onclick = () => { on.preset(PRESETS[n]); mark(n); }; $('#presets').append(b); } mark('Breeze');
  const cb = {}; for (const n of on.cams) { const b = cb[n] = document.createElement('button'); b.textContent = n; b.onclick = () => { on.cam(n); b.blur(); }; $('#cams').append(b); }
  $('#fold').onclick = e => e.currentTarget.setAttribute('aria-expanded', e.currentTarget.getAttribute('aria-expanded') !== 'true'); if (innerWidth < 760) $('#fold').click();
  const H = {}; for (const [k, n, c] of [['spd', 'Speed'], ['hdg', 'Heading'], ['thr', 'Throttle'], ['heel', 'Heel', 'opt'], ['sea', 'Sea at hull', 'opt'], ['dep', 'Under keel'], ['fps', 'Frame rate', 'opt']]) { const d = document.createElement('div'); if (c) d.className = c; d.innerHTML = `<b></b><span>${n}</span>`; $('#helm').append(d); H[k] = d.firstChild; }
  return { sync(sea) { for (const k in inputs) inputs[k](); const U = sea.U; $('#beau').textContent = `Force ${BEAU.findIndex(b => U < b[0])}, ${BEAU.find(b => U < b[0])[1]}. Significant height ${sea.Hs.toFixed(1)} m, peak period ${sea.Tp.toFixed(1)} s.`; }, cam(n) { for (const k in cb) cb[k].setAttribute('aria-pressed', k === n); }, hud(o) { for (const k in o) if (H[k].innerHTML !== o[k]) H[k].innerHTML = o[k]; } };
}
