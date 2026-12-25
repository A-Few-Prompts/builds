import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { N8AOPass } from 'n8ao';
import { World } from './world.js';
import { Creature, GAITS, LEG_NAMES } from './sim.js';
import { bakeTextures, creatureMaterial, clock } from './materials.js';
import { CreatureModel } from './model.js';
import { Environment } from './env.js';
import { DebugView } from './debug.js';

const $ = s => document.querySelector(s), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const opts = new URLSearchParams(location.search);

let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false }); }
catch (e) { $('#boot').textContent = 'This simulation needs WebGL 2. Turn on hardware acceleration in your browser settings and reload.'; throw e; }
document.body.prepend(renderer.domElement); const canvas = renderer.domElement; canvas.tabIndex = 0; canvas.setAttribute('aria-label', '3D view of the hexapod. Click the ground to send it there.');
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.8; renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 900);
const world = new World(0.5), T = bakeTextures(renderer), env = new Environment(renderer, scene, camera, world, T), sim = new Creature(world);
const model = new CreatureModel(sim, creatureMaterial(T), creatureMaterial(T, true), scene), dbg = new DebugView(scene, sim);

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
const ao = new N8AOPass(scene, camera, 4, 4); Object.assign(ao.configuration, { aoRadius: 0.55, distanceFalloff: 0.6, intensity: 2.6, gammaCorrection: false, halfRes: true, depthAwareUpsampling: true, transparencyAware: false }); ao.configuration.color = new THREE.Color(0x0b0705); ao.setQualityMode('Medium');
const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.22, 0.6, 1.15), grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: clock, res: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform float t; uniform vec2 res; void main(){ vec4 c = texture2D(tDiffuse, u); vec2 px = 1. / res; vec3 b = (texture2D(tDiffuse, u + vec2(px.x, 0.)).rgb + texture2D(tDiffuse, u - vec2(px.x, 0.)).rgb + texture2D(tDiffuse, u + vec2(0., px.y)).rgb + texture2D(tDiffuse, u - vec2(0., px.y)).rgb) * .25; c.rgb += clamp((c.rgb - b) * .35, -.06, .06);
    float l = dot(c.rgb, vec3(.3,.59,.11)); c.rgb = mix(c.rgb * vec3(.955, .99, 1.045), c.rgb * vec3(1.035, 1.0, .955), smoothstep(.12, .7, l)); vec2 d = u - .5; c.rgb *= 1. - dot(d, d) * .55; c.rgb += (fract(sin(dot(gl_FragCoord.xy + mod(t, 7.) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5) * .014; gl_FragColor = c; }` });
for (const p of [ao, bloom, new OutputPass(), grade]) composer.addPass(p);

// ---- quality ----
const Q = { high: { dpr: 1.5, ao: true, bloom: true, shadow: 2048 }, medium: { dpr: 1, ao: true, bloom: true, shadow: 1536 }, low: { dpr: 0.75, ao: false, bloom: false, shadow: 1024 } };
const state = { quality: 'auto', level: 'high', follow: true, complexity: 0.5, cShown: 0.5, scale: 1, ui: true };
function applyQuality() {
  const q = Q[state.level]; const d = Math.min(devicePixelRatio, q.dpr) * state.scale; renderer.setPixelRatio(d); renderer.setSize(innerWidth, innerHeight); composer.setPixelRatio(d); composer.setSize(innerWidth, innerHeight); ao.setSize(innerWidth * d, innerHeight * d); ao.configuration.aoSamples = q.ao ? 16 : 1; ao.configuration.intensity = q.ao ? 2.6 : 0; bloom.enabled = q.bloom; grade.uniforms.res.value.set(innerWidth * d, innerHeight * d);
  for (const l of env.csm.lights) if (l.shadow.mapSize.x !== q.shadow) { l.shadow.mapSize.setScalar(q.shadow); l.shadow.map?.dispose(); l.shadow.map = null; } env.grass.count = Math.round(env.gp.length * (state.level === 'low' ? 0.4 : 1)); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); env.csm.updateFrustums(); $('#res').textContent = `${Math.round(innerWidth * d)} × ${Math.round(innerHeight * d)}`;
}
addEventListener('resize', applyQuality);

// ---- camera ----
const orbit = new OrbitControls(camera, canvas); Object.assign(orbit, { enableDamping: true, dampingFactor: 0.07, minDistance: 1.4, maxDistance: 34, maxPolarAngle: 1.56, zoomSpeed: 0.8, rotateSpeed: 0.7 }); orbit.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
const focus = new THREE.Vector3(), last = new THREE.Vector3(); let userCam = false; orbit.addEventListener('start', () => { userCam = true; });
function placeCamera(az = 0.62, el = 0.2, d = 4.7 * Math.max(1, 1.3 / camera.aspect)) { focus.set(sim.body.x, sim.body.y - 0.12, sim.body.z); last.copy(focus); orbit.target.copy(focus); const a = sim.yaw + az; camera.position.set(focus.x + Math.sin(a) * Math.cos(el) * d, focus.y + Math.sin(el) * d, focus.z + Math.cos(a) * Math.cos(el) * d); orbit.update(); }

// ---- interface ----
const fmt = (v, d, u) => v.toFixed(d) + (u ? ' ' + u : '');
function slider(host, id, label, min, max, step, val, unit, dec, on) { const w = document.createElement('div'); w.className = 'row'; w.innerHTML = `<label for="${id}">${label}</label><output id="${id}-v"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}">`; $(host).append(w); const i = w.querySelector('input'), o = w.querySelector('output'); const set = (v, fire = true) => { i.value = v; o.textContent = fmt(+i.value, dec, unit); i.style.setProperty('--f', (i.value - min) / (max - min) * 100 + '%'); if (fire) on(+i.value); }; i.addEventListener('input', () => set(i.value)); set(val, false); return { set, reset: () => set(val) }; }
const p = sim.params, S = [
  slider('#s-move', 'speed', 'Speed', 0.2, 3.2, 0.05, p.speed, 'm/s', 2, v => p.speed = v), slider('#s-move', 'stride', 'Stride length', 0.4, 1.15, 0.01, p.stride, 'm', 2, v => p.stride = v), slider('#s-move', 'lift', 'Step lift', 0.06, 0.4, 0.01, p.lift, 'm', 2, v => p.lift = v),
  slider('#s-body', 'height', 'Body height', 0.42, 0.95, 0.01, p.height, 'm', 2, v => p.height = v), slider('#s-body', 'femur', 'Upper leg', 0.78, 1.35, 0.01, 1, '×', 2, v => { p.femur = v; model.setProportions(); }), slider('#s-body', 'tibia', 'Lower leg', 0.78, 1.35, 0.01, 1, '×', 2, v => { p.tibia = v; model.setProportions(); }),
  slider('#s-ground', 'rugged', 'Terrain complexity', 0, 1, 0.01, 0.5, '', 2, v => state.complexity = v),
];
function choice(sel, get, set) { const bs = [...document.querySelectorAll(sel + ' button')], paint = () => bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === get())); bs.forEach(b => b.addEventListener('click', () => { set(b.dataset.v); paint(); })); paint(); return paint; }
choice('#gait', () => p.gait, v => p.gait = v); choice('#quality', () => state.quality, v => { state.quality = v; state.scale = 1; state.level = v === 'auto' ? 'high' : v; applyQuality(); });
const tog = {}; document.querySelectorAll('#debug input').forEach(i => { tog[i.dataset.k] = i; i.addEventListener('change', () => { dbg.on[i.dataset.k] = i.checked; }); });
const setTour = on => { if (on) { sim.startTour(); dbg.route = null; } else if (sim.tour) { sim.path = null; sim.tour = false; } $('#tour').setAttribute('aria-pressed', !!on); $('#tour').textContent = on ? 'Stop the tour' : 'Tour the course'; };
const setFollow = v => { state.follow = v; $('#follow').checked = v; }; $('#follow').addEventListener('change', e => setFollow(e.target.checked));
const home = () => { setTour(false); dbg.route = null; sim.reset(0, 0, 0); dbg.trail.forEach(t => t.length = 0); placeCamera(); }; $('#tour').addEventListener('click', () => setTour(!sim.tour)); $('#home').addEventListener('click', home); $('#defaults').addEventListener('click', () => { S.forEach(s => s.reset()); document.querySelector('#gait [data-v=auto]').click(); });
const setUI = v => { state.ui = v; document.body.classList.toggle('bare', !v); $('#panel-toggle').setAttribute('aria-expanded', v); $('#panel-toggle').textContent = v ? 'Hide panel' : 'Show panel'; }; $('#panel-toggle').addEventListener('click', () => setUI(!state.ui)); if (innerWidth < 760) setUI(false);

const keys = new Set(); addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code; keys.add(c); if (/^(Key[WASDQE]|Arrow)/.test(c)) { if (/^Arrow/.test(c) && e.target.matches?.('input,button')) { keys.delete(c); return; } e.preventDefault(); if (sim.tour) setTour(false); dbg.route = null; hint(); }
  if (e.repeat) return; if (c === 'KeyT') setTour(!sim.tour); if (c === 'KeyF') setFollow(!state.follow); if (c === 'KeyH') setUI(!state.ui); if (c === 'KeyR') home(); const n = /^Digit([1-5])$/.exec(c); if (n) { const i = tog[['targets', 'chains', 'rays', 'paths', 'com'][n[1] - 1]]; i.checked = !i.checked; i.dispatchEvent(new Event('change')); } if (c === 'Digit0') { const v = !Object.values(dbg.on).every(Boolean); for (const k in tog) { tog[k].checked = v; dbg.on[k] = v; } }
}); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
if (matchMedia('(pointer: coarse)').matches) $('#hint').innerHTML = '<p>Tap the ground to walk there.</p><p>Drag to orbit, pinch to zoom.</p>';
let hinted = false; const hint = () => { if (!hinted) { hinted = true; $('#hint').classList.add('gone'); } };
function readKeys() { const k = (...a) => a.some(c => keys.has(c)) ? 1 : 0, f = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown'), r = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'); const dx = orbit.target.x - camera.position.x, dz = orbit.target.z - camera.position.z, l = Math.hypot(dx, dz) || 1, fx = dx / l, fz = dz / l; sim.cmd.x = fx * f - fz * r; sim.cmd.z = fz * f + fx * r; sim.cmd.run = keys.has('ShiftLeft') || keys.has('ShiftRight'); sim.cmd.turn = k('KeyQ') - k('KeyE'); }

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
function pick(e) { ptr.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(ptr, camera); const o = ray.ray.origin, d = ray.ray.direction; let t = 0.2, prev = t; for (let i = 0; i < 900 && t < 110; i++) { const y = o.y + d.y * t, g = world.ground(o.x + d.x * t, o.z + d.z * t); if (y < g) { let a = prev, b = t; for (let k = 0; k < 16; k++) { const m = (a + b) / 2; if (o.y + d.y * m < world.ground(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; } return [o.x + d.x * b, o.z + d.z * b]; } prev = t; t += Math.max(0.02, (y - g) * 0.3); } return null; }
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now(), b: e.button }; canvas.focus({ preventScroll: true }); });
canvas.addEventListener('pointerup', e => { if (!down || down.b !== 0 || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 || performance.now() - down.t > 450) return; const g = pick(e); if (g) goTo(g[0], g[1]); });
let noteT = 0; const note = s => { $('#note').textContent = s; $('#note').classList.add('on'); noteT = 3.5; };
function goTo(x, z) { if (Math.hypot(x, z) > 38) return note('That spot is outside the quarry floor.'); const r = world.path_(sim.pos.x, sim.pos.z, x, z); if (!r) return note('No walkable route to that spot.'); setTour(false); sim.setPath(r); dbg.route = r; hint(); }

// ---- footfall chart: filled = foot on the ground, height = share of weight ----
const cv = $('#gaitplot'), cx = cv.getContext('2d'), HIST = 240, hist = [...Array(6)].map(() => new Float32Array(HIST)); let hi = 0, hAcc = 0;
function plot(dt) {
  hAcc += dt; if (hAcc < 1 / 60) return; hAcc = Math.min(hAcc - 1 / 60, 1 / 60); sim.legs.forEach((l, i) => hist[i][hi] = l.stance ? Math.max(0.05, l.load) : 0); hi = (hi + 1) % HIST; const D = Math.min(2, devicePixelRatio), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); } cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H); const rh = H / 6, x0 = 26, w = (W - x0) / HIST;
  cx.font = '11px ' + getComputedStyle(document.body).fontFamily; cx.textBaseline = 'middle'; for (let r = 0; r < 6; r++) { const y = (r + 1) * rh - 3; cx.fillStyle = sim.legs[r].stance ? '#efe6d2' : '#8d8676'; cx.fillText(LEG_NAMES[r], 0, y - 5); cx.fillStyle = 'rgba(239,230,210,.14)'; cx.fillRect(x0, y, W - x0, 1); cx.fillStyle = r < 3 ? '#e0a052' : '#cfc4a8'; cx.beginPath(); for (let i = 0; i < HIST; i++) { const v = hist[r][(hi + i) % HIST]; if (v > 0) { const h = Math.min(rh - 5, 2.5 + v * 30); cx.rect(x0 + i * w, y - h, w + 0.4, h); } } cx.fill(); }
}
const GN = { tripod: 'Tripod', ripple: 'Ripple', wave: 'Wave' }; let uiT = 0, slipMax = 0;
function readout(dt) { for (const l of sim.legs) if (l.stance) slipMax = Math.max(slipMax * (1 - dt * 0.5), l.slip); uiT += dt; if (uiT < 0.12) return; uiT = 0; $('#r-speed').textContent = sim.speed.toFixed(2); $('#cap').textContent = sim.speedCap < p.speed ? `This gait tops out near ${sim.speedCap.toFixed(1)} m/s.` : ''; $('#r-gait').textContent = sim.moving ? GN[sim.gait] : 'Standing'; $('#r-down').textContent = sim.legs.filter(l => l.stance).length + ' of 6'; $('#r-margin').textContent = (sim.margin * 100).toFixed(0) + ' cm'; $('#r-slip').textContent = (slipMax * 1000).toFixed(1) + ' mm'; $('#r-slope').textContent = Math.round(Math.acos(clamp(Math.cos(sim.pitch) * Math.cos(sim.roll), -1, 1)) * 57.3) + '°'; $('#r-fps').textContent = fps.toFixed(0); }

// ---- frame loop ----
let fps = 60, prev = 0, slow = 0, quick = 0, frames = 0, morph = 0, raises = 0;
function adapt(dt) { if (state.quality !== 'auto' || document.hidden || frames < 90) return; if (fps < 52) { slow += dt; quick = 0; } else { slow = 0; quick = fps > 58 ? quick + dt : 0; } if (slow > 1.6) { slow = 0; if (state.scale > 0.72) state.scale -= 0.12; else if (state.level === 'high') { state.level = 'medium'; state.scale = 1; } else if (state.level === 'medium') { state.level = 'low'; state.scale = 1; } else return; frames = 0; applyQuality(); } if (quick > 12 && raises < 2 && (state.scale < 1 || state.level !== 'high')) { quick = 0; raises++; if (state.scale < 1) state.scale = 1; else state.level = state.level === 'low' ? 'medium' : 'high'; frames = 0; applyQuality(); } }
function tick(dt) {
  readKeys(); if (Math.abs(state.complexity - state.cShown) > 1e-4 && ++morph % 3 === 0) { const d = state.complexity - state.cShown; state.cShown = Math.abs(d) < 0.006 ? state.complexity : state.cShown + clamp(d * 0.3, -0.022, 0.022); world.rebuild(state.cShown, state.cShown !== state.complexity); env.sync(); if (dbg.route && sim.path && !sim.tour && state.cShown === state.complexity) { const g = dbg.route[dbg.route.length - 1]; goTo(g[0], g[1]); } }
  sim.step(dt); clock.value += dt; for (const e of sim.events) env.footfall(e, clock.value); sim.events.length = 0; if (!sim.path) dbg.route = null; model.update(dt, clock.value); env.update(dt); dbg.update();
  if (state.follow) { focus.x = sim.body.x; focus.z = sim.body.z; focus.y += (sim.body.y - 0.12 - focus.y) * (1 - Math.exp(-5 * dt)); const d = focus.clone().sub(last); orbit.target.add(d); camera.position.add(d); if (sim.tour && !userCam) { const a = (0.055 + 0.0) * dt, ox = camera.position.x - orbit.target.x, oz = camera.position.z - orbit.target.z; camera.position.x = orbit.target.x + ox * Math.cos(a) + oz * Math.sin(a); camera.position.z = orbit.target.z - ox * Math.sin(a) + oz * Math.cos(a); } } else focus.set(sim.body.x, sim.body.y - 0.12, sim.body.z); last.copy(focus); orbit.update(dt);
  const cy = world.ground(clamp(camera.position.x, -41, 41), clamp(camera.position.z, -41, 41)) + 0.22; if (camera.position.y < cy) { camera.position.y = cy; camera.lookAt(orbit.target); }
  if (noteT > 0 && (noteT -= dt) <= 0) $('#note').classList.remove('on');
}
function draw() { camera.updateMatrixWorld(); env.csm.update(); renderer.info.reset(); composer.render(); }
function loop(now) { requestAnimationFrame(loop); const raw = (now - prev) / 1000; prev = now; if (raw <= 0) return; const dt = Math.min(raw, 0.05); if (raw < 0.1) fps += (1 / raw - fps) * 0.05; frames++; tick(dt); draw(); plot(dt); readout(dt); if (raw < 0.1) adapt(raw); }

applyQuality(); placeCamera(); if (!opts.has('still')) setTour(true); for (let i = 0; i < 90; i++) sim.step(1 / 60); sim.events.length = 0; placeCamera(); draw();
document.body.classList.add('ready'); setTimeout(() => $('#boot')?.remove(), 900); setTimeout(hint, 14000);
window.rig = { sim, world, camera, orbit, state, renderer, tick, draw, dbg, env, model, goTo, placeCamera, fps: () => fps, pause: false };
if (!opts.has('manual')) requestAnimationFrame(t => { prev = t; loop(t + 1); });
