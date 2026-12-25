import * as THREE from 'three';
import { WaveField } from './wavefield.js';
import { World, makeBoat, makeFloater, bodyMatrix, KNOT } from './physics.js';
import { SeaGPU } from './sim.js';
import { Sky } from './sky.js';
import { makeWater } from './water.js';
import { Terrain, terrainMap, loadModels, dress } from './world3d.js';
import { Pipeline } from './pipeline.js';
import { Spray, makeRain } from './weather.js';
import { buildUI, PRESETS } from './ui.js';
import { groundHeight, shoreDist, ISLAND } from './terrain-shape.js';
const Q = new URLSearchParams(location.search), clamp = THREE.MathUtils.clamp, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const P = { ...PRESETS.Breeze, windDir: 30, depth: 18 }; for (const k in P) if (Q.has(k)) P[k] = +Q.get(k);
const canvas = document.getElementById('view'), hush = matchMedia('(prefers-reduced-motion: reduce)').matches, low = Q.has('low') || matchMedia('(pointer: coarse)').matches;
let r; try { r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('test') }); if (!r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) throw 0; } catch { document.querySelector('#load span').textContent = 'This needs WebGL 2 with float render targets. Try a current version of Chrome, Edge or Firefox with hardware acceleration on.'; throw new Error('WebGL2 unavailable'); }
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false;

const u = v => ({ value: v }), U = { uSun: u(V3(0, 1, 0)), uSunCol: u(new THREE.Color()), uHorC: u(new THREE.Color()), uAbsorb: u(V3(.32, .072, .052)), uScatter: u(new THREE.Color()), uCaus: u(null), uTime: u(0), uFlash: u(0), uStorm: u(0), uWet: u(.4), uRain: u(0), uExposed: u(1), uWind: u(new THREE.Vector2()), uWindS: u(0), uDepth: u(18), uHs: u(1), uShore: u(new THREE.Vector4()), uTerr: u(null), uTerrC: u(new THREE.Vector2(ISLAND.x, ISLAND.z)), uSky: u(null), uScene: u(null), uSceneD: u(null), uRefl: u(null), uReflM: u(new THREE.Matrix4()), uIVP: u(new THREE.Matrix4()), uBoatInv: u(new THREE.Matrix4()), uRes: u(new THREE.Vector2(1, 1)), uFoam: u(null), uRip: u(null), uRipC: u(new THREE.Vector2()), uGridC: u(new THREE.Vector2()), uGridA: u(.01), uSlopeVar: u(V3()), uFog: u(.0003), uBoatSh: u(new THREE.Vector4()) };
for (let i = 0; i < 3; i++) { U['uDisp' + i] = u(null); U['uSlope' + i] = u(null); }
const sea = new WaveField(), S = { ...P }; const seaP = p => ({ ...p, windDir: 360 - p.windDir });   // compass bearing -> world frame (+X is west)
sea.set(seaP(S)); for (const c of sea.c) for (const w of c.w) { sea._aim(c, w); w.a = w.at; } for (let i = 0; i < 400; i++) sea.update(1 / 30);
const gpu = new SeaGPU(r, sea, low ? 128 : 256), sky = new Sky(r, U), scene = new THREE.Scene(), fx = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, 1, .12, 9000), pipe = new Pipeline(r, U);
U.uTerr.value = terrainMap(); U.uSky.value = sky.map.texture; const terrain = new Terrain(U); scene.add(sky.dome, terrain.mesh);
const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 260 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; scene.add(sun, sun.target);
const water = makeWater(U, low ? .7 : 1), spray = new Spray(U), rain = makeRain(U); fx.add(water, spray.pts, rain);
const beacon = new THREE.PointLight(0xffc98a, 0, 90, 1.6); scene.add(beacon);

const world = new World(sea), START = [0, 0, 8], boat = world.add(makeBoat(sea, START)), floats = [];
const LAY = [['Crate', 7, 24], ['Crate', 9.2, 26], ['Barrel', -7, 21], ['Barrel', -8.4, 23.5], ['Barrel', 14, 34], ['Ring', 3.4, 15], ['Ball', -3.6, 17], ['Log', -13, 33], ['Log', 19, 20], ['Crate', -20, 14], ['Buoy', -11, 46], ['Buoy', 32, 44], ['Buoy', -36, 10]];
const ready = loadModels(U).then(M => {
  const g = new THREE.Group(); g.add(M.Boat); M.Wheel.position.set(-.45 + .75, 1.1, .92); M.Wheel.position.x = -.45; M.Wheel.rotation.x = .25; M.Propeller.position.set(0, -.52, -3.62); M.Rudder.position.set(0, -.42, -3.72); g.add(M.Wheel, M.Propeller, M.Rudder); g.matrixAutoUpdate = false; scene.add(g);
  const gl = boat.glass = new THREE.Group(); gl.matrixAutoUpdate = false; M.Boat.traverse(o => { if (o.isMesh && o.material.transparent) gl.add(o.clone()); }); [...M.Boat.children].filter(o => o.isMesh && o.material.transparent).forEach(o => o.removeFromParent()); gl.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshStandardMaterial({ color: 0x1a2b30, roughness: .05, metalness: 0, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide }); o.castShadow = o.receiveShadow = false; o.renderOrder = 3; } }); fx.add(gl); Object.assign(boat, { mesh: g, prop: M.Propeller, rud: M.Rudder, whl: M.Wheel, spin: 0 });
  for (const [t, x, z] of LAY) { const b = world.add(makeFloater(t, [x, .3, z], sea)), m = M[t].clone(); m.matrixAutoUpdate = false; m.traverse(o => o.matrixAutoUpdate = o === m ? false : o.matrixAutoUpdate); scene.add(m); b.mesh = m; b.quat.setFromAxisAngle(V3(0, 1, 0), x * 1.7); floats.push(b); }
  const d = dress(scene, M, world); beacon.position.copy(d.lighthouse.position).y += 11; terrain.set(P.depth);
});
world.onHit = (a, b, v, p) => { if (v > 1.2) for (let i = 0; i < Math.min(18, v * 5); i++) spray.emit(p.x, p.y + .2, p.z, (Math.random() - .5) * 3, 1 + Math.random() * v * .7, (Math.random() - .5) * 3, .14 + Math.random() * .2, .7); };

// ---- input and camera
const keys = new Set(), map = { arrowup: 'w', arrowdown: 's', arrowleft: 'a', arrowright: 'd' }, CAMS = ['Chase', 'Helm', 'Underwater', 'Shore'];
const C = { mode: 'Chase', yaw: Math.PI, pitch: .2, dist: 13.5, pos: V3(0, 5, -8), look: V3(), idle: 9, blend: 0 };
function setCam(n) { C.mode = n; C.blend = 1; C.idle = 9; if (n === 'Chase') { C.yaw = Math.PI; C.pitch = .2; C.dist = 13.5; } if (n === 'Underwater') { C.yaw = Math.PI * .72; C.pitch = -.5; C.dist = 8.5; } if (n === 'Helm') { C.yaw = 0; C.pitch = 0; } if (n === 'Shore') { C.yaw = 0; C.pitch = 0; } ui?.cam(n); }
const reset = () => { boat.pos.set(START[0], sea.sample(START[0], START[2], {}).h + .2, START[2]); boat.vel.set(0, 0, 0); boat.w.set(0, 0, 0); boat.quat.identity(); boat.throttle = boat.input.throttle = 0; C.blend = 1; };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; let k = e.key.toLowerCase(); if (e.target.type === 'range' && k.startsWith('arrow')) return; k = map[k] || k; if ('wasd'.includes(k)) { keys.add(k); e.preventDefault(); } if (e.repeat) return; if (k === 'c') setCam(CAMS[(CAMS.indexOf(C.mode) + 1) % 4]); if (k === 'r') reset(); if (k === 'h') document.body.classList.toggle('bare'); });
addEventListener('keyup', e => { const k = e.key.toLowerCase(); keys.delete(map[k] || k); }); addEventListener('blur', () => keys.clear());
document.querySelectorAll('#touch button').forEach(b => { const k = b.dataset.k; b.onpointerdown = e => { b.setPointerCapture(e.pointerId); keys.add(k); }; b.onpointerup = b.onpointercancel = () => keys.delete(k); });
let drag = null; canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); canvas.focus({ preventScroll: true }); drag = [e.clientX, e.clientY]; }; canvas.onpointerup = canvas.onpointercancel = () => drag = null;
canvas.onpointermove = e => { if (!drag) return; C.yaw -= (e.clientX - drag[0]) * .005; C.pitch = clamp(C.pitch + (e.clientY - drag[1]) * .004, -1.2, 1.35); drag = [e.clientX, e.clientY]; C.idle = 0; };
canvas.addEventListener('wheel', e => { e.preventDefault(); C.dist = clamp(C.dist * Math.exp(e.deltaY * .001), 5, 60); }, { passive: false });
const ui = buildUI(P, { cams: CAMS, param(k, v) { P[k] = v; ui.sync(preview()); }, preset(p) { Object.assign(P, p); ui.sync(preview()); }, cam: setCam });
const probe = new WaveField(); function preview() { probe.set(seaP(P)); return probe; } ui.sync(preview()); ui.cam('Chase');

const tv = V3(), tl = V3(), bm = new THREE.Matrix4(), oL = {}, lvl = new THREE.Vector4();
function camera(dt) {
  C.idle += drag ? 0 : dt; const b = boat, yawB = Math.atan2(b.fwd.x, b.fwd.z); let k = 1 - Math.exp(-dt * 5);
  if (C.mode === 'Helm') { const q = b.quat; tv.set(-.42, 1.58 - b.cg.y, .0 - b.cg.z).applyQuaternion(q).add(b.pos); tl.set(Math.sin(C.yaw) * Math.cos(C.pitch), -Math.sin(C.pitch) - .02, Math.cos(C.yaw) * Math.cos(C.pitch)).applyQuaternion(q); cam.position.copy(tv); cam.up.set(0, 1, 0).applyQuaternion(q).lerp(V3(0, 1, 0), .45).normalize(); cam.lookAt(tl.add(tv)); C.pos.copy(tv); C.look.copy(tl); if (C.idle > 4 && Math.abs(b.speed) > 1) { C.yaw *= Math.exp(-dt); C.pitch *= Math.exp(-dt); } }
  else {
    cam.up.set(0, 1, 0);
    if (C.mode === 'Shore') { tv.set(-22 + C.yaw * 6, 0, 99); let gz = 99; while (shoreDist(tv.x, gz) > -5.5 && gz < 170) gz += .5; tv.z = gz; tv.y = groundHeight(tv.x, tv.z, P.depth) + 1.55 + Math.max(0, C.pitch) * 5; tl.set(tv.x + 25 + Math.sin(C.yaw) * 20, .1 - C.pitch * 8, tv.z - 24); }
    else { const y = yawB * 1 + C.yaw, cp = Math.cos(C.pitch); C.sy = C.sy === undefined ? y : C.sy + Math.atan2(Math.sin(y - C.sy), Math.cos(y - C.sy)) * (1 - Math.exp(-dt * (drag ? 14 : 2.6))); const T = tl.copy(b.pos); T.y += C.mode === 'Underwater' ? -.3 : 1.35; tv.set(Math.sin(C.sy) * cp, Math.sin(C.pitch), Math.cos(C.sy) * cp).multiplyScalar(C.dist).add(T); const g = groundHeight(tv.x, tv.z, P.depth) + .5; tv.y = Math.max(tv.y, g); if (C.mode === 'Chase' && C.pitch > .02) { const h = sea.sample(tv.x, tv.z, oL, 2).h; tv.y = Math.max(tv.y, h + .7); } if (C.mode === 'Chase' && C.idle > 5 && Math.abs(b.speed) > 2) C.yaw += Math.atan2(Math.sin(Math.PI - C.yaw), Math.cos(Math.PI - C.yaw)) * (1 - Math.exp(-dt * .6)); }
    if (C.snap) { k = 1; C.snap = false; } C.pos.lerp(tv, k); C.look.lerp(tl, 1 - Math.exp(-dt * 9) > k ? 1 - Math.exp(-dt * 9) : k); cam.position.copy(C.pos); cam.lookAt(C.look);
  }
  cam.updateMatrixWorld(); sea.sample(cam.position.x, cam.position.z, oL, 4); lvl.set(oL.h, clamp(oL.sx, -.6, .6), clamp(oL.sz, -.6, .6), 0);
}
function emitters(dt) {
  const b = boat, sp = Math.abs(b.speed), q = b.quat, cz = b.cg.z;
  if (b.sub > .02) for (const [x, z, rr] of [[0, 3.1, .7], [.6, 2.2, .7], [-.6, 2.2, .7], [.95, .6, .8], [-.95, .6, .8], [.95, -1.4, .8], [-.95, -1.4, .8], [0, -3.1, 1]]) {
    tv.set(x, -.2, z - cz).applyQuaternion(q).add(b.pos); const bow = z > 1.5, h = sea.sample(tv.x, tv.z, oL, 1).h, vy = b.velAt(tv, tl).y - oL.vy;
    gpu.disturb(tv.x, tv.z, rr, clamp((bow ? .13 : z < -3 ? -.05 : -.02) * sp + clamp(-vy, -2, 2) * .2, -1.3, 1.3), bow ? clamp((sp - 2) / 6, 0, .8) : clamp((sp - 3) / 9, 0, .5));
    if (bow && x) { const slam = -vy + sp * .28; if (h > tv.y - .3 && slam > 1.7) { const n = Math.min(14, slam * slam * dt * 45), s = Math.sign(x); for (let i = 0; i < n + Math.random() - .5; i++) { const o = V3(s, 0, .25).applyQuaternion(q); spray.emit(tv.x + o.x * .5 + (Math.random() - .5) * .8, h + .1, tv.z + o.z * .5 + (Math.random() - .5) * .8, b.vel.x * .75 + o.x * slam * (.4 + Math.random() * .6), slam * (.35 + Math.random() * .65), b.vel.z * .75 + o.z * slam * (.4 + Math.random() * .6), .05 + Math.random() * .13, .5 + Math.random() * .7); } } }
  }
  tv.set(0, -.5, -4.1 - cz).applyQuaternion(q).add(b.pos); const T = Math.abs(b.throttle) * b.propWet; if (T > .05) gpu.disturb(tv.x, tv.z, .9, -T * .7 * Math.sin(sea.time * 23), clamp(T * 1.1, 0, 1));
  for (const f of floats) { const v = f.vel.length(); sea.sample(f.pos.x, f.pos.z, oL, 1); gpu.disturb(f.pos.x, f.pos.z, f.radius * .8, clamp((oL.vy - f.vel.y) * .5, -1, 1), clamp((Math.hypot(f.vel.x - oL.vx, f.vel.z - oL.vz) - .8) * .5, 0, .45)); }
  // Spindrift torn off crests, and spray from the breakers near the camera.
  if (sea.U > 13) for (let i = 0; i < (sea.U - 13) * dt * 26; i++) { const x = cam.position.x + (Math.random() - .5) * 70, z = cam.position.z + (Math.random() - .5) * 70, o = sea.sample(x, z, oL, 1); if (o.h > sea.Hs * .32 && o.s > 3) for (let k = 0; k < 7; k++) spray.emit(x + Math.random() * 2.5, o.h + .1, z + Math.random() * 2.5, sea.wx * sea.U * .4, .5 + Math.random() * 1.6, sea.wz * sea.U * .4, .08 + Math.random() * .2, .5 + Math.random() * .7); }
  if (Math.hypot(cam.position.x - ISLAND.x, cam.position.z - ISLAND.z) < 190) for (let i = 0; i < 60 * dt * 6; i++) { const x = cam.position.x + (Math.random() - .5) * 90, z = cam.position.z + (Math.random() - .5) * 90, s = shoreDist(x, z); if (s < 3 || s > 26) continue; const o = sea.sample(x, z, oL, 0); if (o.sh > sea.Hb * .42 && sea.Hb > .5) for (let k = 0; k < 6; k++) spray.emit(x + Math.random() * 2, o.h, z + Math.random() * 2, -o.gx * 3, .8 + Math.random() * 1.3 * sea.Hb, -o.gz * 3, .05 + Math.random() * .13, .4 + Math.random() * .5); }
}
let flash = 0, nextF = 3, hs = null, hudT = 0, scopeT = 0, fps = 60, scale = 1, slowT = 0, frames = 0, sinceMs = 0;
function simulate(dt) {
  const k = 1 - Math.exp(-dt * 1.4); let ch = false; for (const n of ['wind', 'waveHeight', 'depth', 'storm', 'sun']) { const d = P[n] - S[n]; if (Math.abs(d) > 1e-3) { S[n] += d * k; ch = true; } else if (d) { S[n] = P[n]; ch = true; } } if (S.windDir !== P.windDir) { S.windDir += ((P.windDir - S.windDir + 540) % 360 - 180) * k; if (Math.abs((P.windDir - S.windDir + 540) % 360 - 180) < .5) S.windDir = P.windDir; ch = true; }
  if (ch) { sea.set(seaP(S)); if (Math.abs(terrain.depth - S.depth) > .25 || S.depth === P.depth) terrain.set(S.depth); }
  sea.update(dt); const I = boat.input; I.throttle = clamp(I.throttle + ((keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0)) * dt * 1.1, -1, 1); if (!keys.has('w') && !keys.has('s') && Math.abs(I.throttle) < .06) I.throttle = 0; I.steer = (keys.has('a') ? 1 : 0) - (keys.has('d') ? 1 : 0);
  const gust = 1 + .25 * Math.sin(sea.time * .43) * Math.sin(sea.time * .17); boat.wind.set(sea.wx * sea.U * gust, 0, sea.wz * sea.U * gust);
  for (const f of floats) if (!f.moor) { const a = (f.windArea || .12) * .6 * sea.U * f.mass / (f.mass + 40) * .35; f.vel.x += (sea.wx * sea.U - f.vel.x) * a / f.mass * dt; f.vel.z += (sea.wz * sea.U - f.vel.z) * a / f.mass * dt; if (Math.hypot(f.pos.x - boat.pos.x, f.pos.z - boat.pos.z) > 260) { f.pos.copy(boat.pos); f.pos.x -= sea.wx * 120; f.pos.z -= sea.wz * 120; if (shoreDist(f.pos.x, f.pos.z) < 20) f.pos.copy(f.home); f.pos.y = 1; f.vel.set(0, 0, 0); } }
  world.step(dt); emitters(dt); spray.update(dt, sea.wx * sea.U * .5, sea.wz * sea.U * .5);
  if (S.storm > .55 && !hush) { nextF -= dt; if (nextF < 0) { flash = .7 + Math.random() * .3; nextF = 4 + Math.random() * 9 / S.storm; } } flash *= Math.exp(-dt * 5.5);
}
function render(dt) {
  const t = sea.time; U.uTime.value = t % 3600; U.uFlash.value = flash < .01 ? 0 : flash * (.65 + .35 * Math.sin(t * 60)); U.uStorm.value = sky.u.uDark.value; U.uRain.value = THREE.MathUtils.smoothstep(S.storm, .3, 1); rain.visible = U.uRain.value > .01; U.uWind.value.set(sea.wx, sea.wz); U.uWindS.value = sea.U; U.uDepth.value = sea.depth; U.uHs.value = sea.Hs; U.uShore.value.set(sea.shorePhase, sea.shoreT, sea.Hb, sea.runup); U.uWet.value = sea.runup; U.uSlopeVar.value.set(sea.c[0].rmsSlope ** 2, sea.c[1].rmsSlope ** 2, sea.c[2].rmsSlope ** 2);
  U.uFog.value = 1 / (3300 - 2700 * S.storm);
  const a = Math.min(1, world.acc / world.h); if (boat.mesh) { bodyMatrix(boat, bm); boat.mesh.matrix.copy(bm); boat.mesh.matrixWorldNeedsUpdate = true; boat.glass.matrix.copy(bm); boat.glass.matrixWorldNeedsUpdate = true; boat.glass.visible = C.mode !== 'Helm'; fx.environment = scene.environment; U.uBoatInv.value.copy(bm).invert(); boat.spin += boat.throttle * 40 * dt; boat.prop.rotation.z = boat.spin; boat.rud.rotation.y = -boat.rudder * .6; boat.whl.rotation.z = boat.rudder * 2.4; for (const f of floats) { bodyMatrix(f, f.mesh.matrix); f.mesh.matrixWorldNeedsUpdate = true; } }
  camera(dt); U.uExposed.value = cam.position.y > lvl.x + .35 ? 1 : 0; gpu.update(r, dt, boat.pos.x, boat.pos.z); gpu.bind(U); sky.update(r, scene, sea, S.sun, 52, S.storm, t, dt); U.uHorC.value.copy(sky.u.uHor.value);
  const sc = U.uSunCol.value, d = sky.u.uDark.value, l = .2 + .1 * (sc.r + sc.g + sc.b) / 1.5 * .5; U.uScatter.value.setRGB(.012, .088, .108).multiplyScalar(l * 1.25).lerp(new THREE.Color(.035, .07, .068).multiplyScalar(l * 1.3), d * .8);
  sun.color.copy(sc).multiplyScalar(1 / 5); sun.intensity = 4.6; const F = C.mode === 'Shore' ? C.pos : boat.pos; sun.target.position.set(Math.round(F.x), 0, Math.round(F.z)); sun.position.copy(U.uSun.value).multiplyScalar(130).add(sun.target.position); sun.target.updateMatrixWorld(); beacon.intensity = 260 * clamp(d + (S.sun < 8 ? .7 : 0), 0, 1);
  U.uGridC.value.set(cam.position.x, cam.position.z); pipe.grade.uniforms.ex.value = 1.05 + .85 * d + (S.sun < 10 ? .18 : 0);
  const under = cam.position.y < lvl.x - .4; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true; r.info.reset(); const py = clamp(boat.pos.y - boat.cg.y - .05, -2.5, 2.5) * Math.exp(-cam.position.distanceTo(boat.pos) / 80); pipe.render(scene, fx, cam, lvl, py, [sky.dome], !under);
}
function resize() { const w = innerWidth, h = innerHeight, pr = (Q.has('pr') ? +Q.get('pr') : Math.min(devicePixelRatio, low ? 1.25 : 1.5)) * scale; cam.aspect = w / h; cam.fov = w < h ? 68 : 52; cam.updateProjectionMatrix(); r.setPixelRatio(1); r.setSize(Math.round(w * pr), Math.round(h * pr), false); pipe.size(Math.round(w * pr), Math.round(h * pr)); }
addEventListener('resize', resize); resize();
function hud(dt) {
  if ((hudT -= dt) > 0) return; hudT = .15; const b = boat, port = tv.set(1, 0, 0).applyQuaternion(b.quat).y, heel = Math.asin(clamp(port, -1, 1)) * 57.3, hd = (Math.atan2(-b.fwd.x, b.fwd.z) * 57.3 + 360) % 360, uk = b.pos.y - .75 - groundHeight(b.pos.x, b.pos.z, sea.depth);
  ui.hud({ spd: `${Math.abs(b.speed * KNOT).toFixed(1)} <small>kn</small>`, hdg: `${String(Math.round(hd) % 360).padStart(3, '0')}<small>°</small>`, thr: `${Math.round(b.input.throttle * 100)} <small>%</small>`, heel: `${Math.abs(heel).toFixed(0)}° <small>${Math.abs(heel) < .5 ? '' : heel > 0 ? 'stbd' : 'port'}</small>`, sea: `${sea.sample(b.pos.x, b.pos.z, oL, 2).h.toFixed(1)} <small>m</small>`, dep: `${Math.max(0, uk).toFixed(1)} <small>m</small>`, fps: `${Math.round(fps)} <small>fps</small>` });
}
const vis = el => el.offsetParent !== null || getComputedStyle(el).display !== 'none' && el.offsetWidth > 0;
function scope(dt, force) { if (!hs || (scopeT -= dt) > 0 && !force) return; scopeT = 1 / 30; if (vis(document.getElementById('scope'))) hs.draw(boat, sea); }
let last = 0; function loop(now) {
  requestAnimationFrame(loop); const raw = Math.min((now - last) / 1000 || .016, .5); last = now; const dt = Math.min(raw, 1 / 20); fps += (1 / raw - fps) * .06; simulate(dt); render(dt); hud(dt); scope(dt);
  if (!Q.has('pr') && ++frames > 90) { slowT = fps < 42 ? slowT + raw : fps > 57 && scale < 1 ? slowT - raw * .25 : 0; if (slowT > 1.5 && scale > .5) { scale = Math.max(.5, scale - .125); slowT = 0; frames = 0; resize(); } }
}
Promise.all([ready, import('./hullscope.js').then(m => hs = new m.HullScope(document.getElementById('hull'))).catch(e => { console.warn('Hull view unavailable', e); document.getElementById('scope').remove(); })]).then(async () => {
  C.snap = true; if (Q.has('cam')) { setCam(Q.get('cam')); C.snap = true; } if (!Q.has('test')) requestAnimationFrame(loop); document.getElementById('load').classList.add('done');
  window.ocean = { P, S, C, sea, boat, floats, world, cam, keys, gpu, r, pipe, spray, setCam, reset, snap() { Object.assign(S, P); sea.set(seaP(S)); for (const c of sea.c) for (const w of c.w) { sea._aim(c, w); w.a = w.at; w.fade = 1; } terrain.set(S.depth); C.snap = true; }, run(T, dt = 1 / 30) { for (let i = 0; i < T / dt; i++) simulate(dt); }, frame(dt = 1 / 30) { simulate(dt); render(dt); hud(9); scope(9, true); }, ready: true };
}).catch(e => { console.error(e); document.querySelector('#load span').textContent = 'The models could not be loaded. Reload the page to try again.'; });
