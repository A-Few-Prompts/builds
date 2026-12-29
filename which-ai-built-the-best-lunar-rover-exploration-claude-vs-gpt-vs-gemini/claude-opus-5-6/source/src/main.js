import * as T from 'three';
import { BASE, EARTH, RARE, QUALITY, DEFAULTS, MINERALS, UPGRADES } from './config.js';
import { generate, Ground } from './terrain-gen.js';
import { buildTextures } from './textures.js';
import { Terrain } from './terrain.js';
import { Tracks } from './tracks.js';
import { Lighting, lit } from './lighting.js';
import { Sky } from './sky.js';
import { Models } from './models.js';
import { Rocks } from './rocks.js';
import { Rover } from './physics.js';
import { RoverView } from './rover-view.js';
import { Dust } from './dust.js';
import { Post } from './post.js';
import { Mirrors } from './reflect.js';
import { Game } from './game.js';
import { Hud } from './hud.js';
import { Audio } from './audio.js';
import { Input } from './input.js';
import OUTPOST from '../assets/outpost.json';

const $ = s => document.querySelector(s), body = document.body, V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), D2R = Math.PI / 180;
const opt = { ...DEFAULTS }; try { Object.assign(opt, JSON.parse(localStorage.getItem('regolith-options') || '{}')); } catch { /* storage blocked */ }
const query = new URLSearchParams(location.search); if (query.get('q')) opt.quality = query.get('q');
const canvas = $('#view'), renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
renderer.shadowMap.enabled = false; renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.info.autoReset = false; renderer.setPixelRatio(1);
const gl = renderer.getContext(); gl.getExtension('OES_texture_float_linear'); gl.getExtension('EXT_float_blend');
const gpu = (() => { const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; })();
const auto = () => matchMedia('(pointer: coarse)').matches ? 'low' : /RTX|RX [67-9]\d{3}|Arc|Apple M\d/i.test(gpu) ? 'high' : /Intel|UHD|Iris|SwiftShader|llvmpipe/i.test(gpu) ? 'low' : 'medium';
const qName = opt.quality === 'auto' ? auto() : opt.quality, Q = QUALITY[qName] ?? QUALITY.medium;
const progress = (f, t) => { if (query.has('trace')) console.warn(`[load] ${Math.round(performance.now())} ms ${t}`); $('#loadB').style.transform = `scaleX(${f})`; $('#loadT').textContent = t; };

async function boot() {
  await Promise.all([document.fonts.load('400 14px B612'), document.fonts.load('700 14px B612'), document.fonts.load('400 14px "B612 Mono"')]).catch(() => {});
  const maps = await generate(renderer, progress), ground = new Ground(maps); progress(.68, 'Weaving wheels and foil'); await new Promise(r => setTimeout(r));
  const scene = new T.Scene(), light = new Lighting(renderer, scene, Q), tex = buildTextures(renderer, Q.track > 2048 ? 1024 : 512), sky = new Sky(renderer, light.u); scene.add(sky.group);
  const tracks = new Tracks(renderer, Q.track > 2048 ? 3072 : 2048), terrain = new Terrain(light.u, maps, tex, tracks, Q); scene.add(terrain.group);
  progress(.78, 'Unpacking the outpost'); const models = new Models(light.u, tex), [rv, op, wr] = await Promise.all(['rover', 'outpost', 'wrecks'].map(k => models.load(k)));
  const padY = maps.pad, BP = V(BASE.x, padY, BASE.z); op.scene.position.copy(BP); scene.add(op.scene);
  progress(.88, 'Placing deposits and wrecks'); await new Promise(r => setTimeout(r));
  const rover = new Rover(ground), view = new RoverView(rv, scene, models), rocks = new Rocks(scene, light.u, tex, ground, Q.rocks), dust = new Dust(light.u, Q), mirrors = new Mirrors(renderer, Q.reflect || .3), post = new Post(renderer, light.u, dust, Q), input = new Input(canvas), audio = new Audio();
  rover.rocksNear = (x, z) => rocks.query(x, z); rover.solids = OUTPOST.colliders.map(([x, y, r]) => [BASE.x + x, BASE.z - y, r]); const habC = V(BASE.x - 13, padY, BASE.z - 9);
  const game = new Game(ground, onGame), hud = new Hud(ground, light.u.uSunDir.value.clone().set(.94, .26, .34));

  // --- props on the surface
  const props = new T.Group(); scene.add(props); const dep = new Map(), wreck = new Map(), up = V(0, 1, 0);
  const seat = (o, x, z, yaw, scale = 1, sink = 0) => { const n = ground.normal(x, z, 1.6); o.quaternion.setFromUnitVectors(up, n).multiply(new T.Quaternion().setFromAxisAngle(up, yaw)); o.position.set(x, ground.height(x, z) - sink, z); o.scale.setScalar(scale); o.traverse(c => { if (c.isMesh) c.geometry.computeBoundingSphere(); }); props.add(o); };
  function place() {
    rocks.keep = [...game.dep.map(d => [d.x, d.z, d.m === 'rare' ? 9 : 4.5]), ...game.wr.map(w => [w.x, w.z, 6.5])]; rocks.cells.forEach(c => c.clear()); rocks.at.forEach(a => a.set(1e9, 0, 0)); rocks.qx = 1e9; props.clear(); dep.clear(); wreck.clear(); rover.solids.length = OUTPOST.colliders.length;
    for (const d of game.dep) { const o = wr.nodes[MINERALS[d.m].prop].clone(); o.traverse(c => { if (c.isMesh && c.material.name === 'crystal') c.material = crystal(d.m); }); seat(o, d.x, d.z, d.x * 1.7, d.m === 'rare' ? 1.35 : 1.45, .06); dep.set(d.id, o); if (!d.left) spent(d); if (d.m === 'rare') rover.solids.push([d.x, d.z, 1.7]); else rover.solids.push([d.x, d.z, .75]); }
    for (const w of game.wr) { const o = wr.nodes[w.prop].clone(); seat(o, w.x, w.z, w.z * .7, 1, .05); wreck.set(w.id, o); rover.solids.push([w.x, w.z, { wreck_drill: .8, wreck_station: .8 }[w.prop] ?? 1.6]); }
  }
  const cm = {}; function crystal(m) { if (cm[m]) return cm[m]; const b = models.mats.wreckscrystal, c = new T.Color(MINERALS[m].color), rare = m === 'rare', n = new T.MeshStandardMaterial({ color: c.clone().multiplyScalar(m === 'ilmenite' ? .7 : .95), roughness: m === 'ilmenite' ? .28 : .24, metalness: m === 'ilmenite' ? .55 : 0, aoMap: b.aoMap, envMapIntensity: 1.7, emissive: rare ? 0xff3a12 : c, emissiveIntensity: rare ? .035 : .012 }); lit(n, light.u, { sss: c.clone().multiplyScalar(rare ? .55 : .20), sssDepth: .3 }); n.name = 'crystal'; n.envMap = sky.env?.texture ?? null; return cm[m] = n; }
  function spent(d) { dep.get(d.id)?.traverse(c => { if (c.isMesh && c.material.name === 'crystal') c.visible = false; }); }

  // --- sun, sky and reflections
  function setSun() { light.setSun(maps, opt.sunAz, opt.sunEl, EARTH.az, EARTH.el); sky.setEarth(opt.earthScale); scene.environment = sky.environment(); Object.values(cm).forEach(m => { m.envMap = null; }); scene.environmentIntensity = 1; light.u.uBounce.value.setRGB(1, .95, .88).multiplyScalar(.20 + .55 * Math.sin(opt.sunEl * D2R)); dust.scene.environment = null; }
  setSun(); light.enable(opt.shadows);
  [[6.2, -4.5], [-6.8, 13.6], [6.6, 19], [-6.5, -7.5], [20, 0], [-.9, 0]].forEach(([x, y], i) => light.u.uPool.value[i].set(BASE.x + x, padY + 4.4, BASE.z - y, i === 5 ? .7 : .5));
  post.half.u.uHab.value.makeTranslation(-habC.x, -padY, -habC.z);

  const cam = new T.PerspectiveCamera(58, 1, .12, 60000); cam.layers.enable(1); mirrors.cam.layers.enable(1);
  const MODES = ['Chase', 'Far chase', 'Driver', 'Nose', 'Wheel', 'Drone', 'Cinematic'], C = { mode: 0, pos: V(0, 0, 0), look: V(0, 0, 0), yaw: 0, ox: 0, oy: 0, zoom: 1, bob: 0, vb: 0, fov: 58, shake: 0, cine: 0 };
  let w = 0, h = 0, dyn = 1, menu = 'title', paused = false, mapOn = false, last = performance.now(), fade = 0, fadeT = 1, blink = 0, lights = false, autoL = true, adapt = 1, litT = 0, sunlit = true, overT = 0, flip = 0, fps = 60, slow = 0, frameN = 0, photo = false, drillNow = false, deathWarn = 0;
  function resize() { const pr = Math.min(window.devicePixelRatio || 1, Q.pr) * opt.scale * dyn; const W = Math.max(2, innerWidth * pr | 0), H = Math.max(2, innerHeight * pr | 0); if (W === w && H === h) return; w = W; h = H; renderer.setSize(w, h, false); post.resize(w, h); mirrors.resize(w, h); cam.aspect = w / h; sky.pr.value = Math.max(1, h / 900); }
  addEventListener('resize', resize); resize();

  function setMenu(m) { menu = m; body.dataset.menu = m ?? ''; body.classList.toggle('menu', !!m); if (!m) canvas.focus?.(); }
  function levels() { const s = game.lv; rover.m = 720; rover.setSuspension(s.suspension); rover.tire = UPGRADES.tires.v[s.tires]; }
  function options() { rover.gravity = +opt.gravity; rover.grip = +opt.grip; rover.tc = !!opt.tc; game.set.drain = +opt.drain; game.set.damage = +opt.damage; dust.u.uAmt.value = Math.min(1.5, +opt.dust); audio.volume = +opt.volume; try { localStorage.setItem('regolith-options', JSON.stringify(opt)); } catch { /* storage blocked */ } }
  function toPad() { rover.place(BASE.x, BASE.z, 0); rover.pos.y += .06; light.u.uDustCoat.value *= .15; C.cut = 1; post.cut = true; lights = false; flip = 0; view.armT = 0; }
  function cutTo(fn) { fadeT = 0; setTimeout(() => { fn(); post.cut = true; C.cut = 1; fadeT = 1; }, 420); }
  function onGame(k, d) {
    if (k === 'warn') { hud.toast(d, 'warn'); audio.warn(); } else if (k === 'say') hud.toast(d); else if (k === 'damage') { C.shake = Math.min(1.2, C.shake + d.v * .12); blink = Math.min(1, .35 + d.d * .03); audio.thud(d.v + 1.5); if (d.d > 5) hud.toast(d.t === 'hit' ? 'Collision' : d.t === 'roll' ? 'Roll impact' : d.t === 'bottom' ? 'Suspension bottomed out' : 'Hull strike', 'warn'); }
    else if (k === 'thud') { audio.thud(d.v * .7); C.shake = Math.min(.7, C.shake + d.v * .05); } else if (k === 'sample') { hud.toast(`${d.m.name} sample stored`, 'good'); audio.good(); if (!d.d.left) spent(d.d); view.cargo(game.cargo); } else if (k === 'loot') { hud.toast(d.t, 'good'); audio.good(); } else if (k === 'levels') levels();
    else if (k === 'over') { overT = 0; audio.bad(); lights = lights && d !== 'battery'; } else if (k === 'dock') { audio.good(); cutTo(() => { toPad(); view.cargo([]); hud.dock(game, d); setMenu(game.won && d.rare ? 'won' : 'dock'); wonText(); }); }
  }
  const wonText = () => { const s = game.stats; $('#wonS').innerHTML = [['Distance driven', s.km.toFixed(1) + ' km'], ['Samples collected', s.samples], ['Credits earned', s.earned.toLocaleString('en-US')], ['Time in the field', Math.round(s.time / 60) + ' min']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); };
  const LOST = { hull: ['Rover destroyed', 'The frame gave way. Slow down before rims and boulders, and keep an eye on the slope reading.'], oxygen: ['Oxygen depleted', 'The tick on the oxygen bar shows what the drive home needs. Turn back before the bar reaches it.'], battery: ['Battery empty', 'The tick on the battery bar shows what the drive home needs. Sunlight slows the drain and shadow adds to it.'] };

  // --- buttons
  const start = n => { audio.start(); audio.click(); if (n) { game.fresh(); game.mode = 'dock'; tracks.reset(); hud.path = []; } else game.resume(); place(); levels(); cutTo(() => { toPad(); game.mode = 'dock'; view.cargo([]); hud.dock(game, null); setMenu('dock'); }); };
  const act = { new: () => start(true), cont: () => start(false), depart: () => { audio.start(); audio.click(); cutTo(() => { toPad(); game.depart(); setMenu(null); C.mode = 0; hud.toast('W A S D to drive, Space to brake, Q to scan'); }); }, resume: () => { paused = false; setMenu(null); last = performance.now(); }, settings: () => { act.from = menu; setMenu('settings'); }, back: () => setMenu(act.from ?? 'pause'), help: () => { act.from = menu; setMenu('help'); }, abandon: () => { paused = false; retry(); }, retry: () => retry(), title: () => cutTo(() => { paused = false; game.mode = 'title'; game.saved = game.peek(); $('#cont').hidden = !game.saved; toPad(); setMenu('title'); }), free: () => { setMenu('dock'); }, defaults: () => { Object.assign(opt, DEFAULTS); options(); form(); setSun(); light.enable(true); resize(); }, reload: () => location.reload() };
  function retry() { const had = game.saved = game.peek(); if (had) game.resume(); else game.fresh(); place(); levels(); cutTo(() => { toPad(); game.mode = 'dock'; view.cargo([]); hud.dock(game, null); setMenu('dock'); }); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) { audio.click(); act[b.dataset.act]?.(); return; } const s = e.target.closest('[data-buy]'); if (s && game.buy(s.dataset.buy)) { audio.blip(); hud.shop(game); } });
  function form() { document.querySelectorAll('[data-opt]').forEach(i => { const k = i.dataset.opt; if (i.type === 'checkbox') i.checked = opt[k]; else i.value = opt[k]; lab(i); }); } const lab = i => { const o = i.parentElement.querySelector('output'); if (o) o.textContent = i.dataset.u === '%' ? Math.round(i.value * 100) + '%' : i.value + (i.dataset.u ?? ''); };
  document.querySelectorAll('[data-opt]').forEach(i => { const f = () => { const k = i.dataset.opt; opt[k] = i.type === 'checkbox' ? i.checked : i.type === 'range' ? +i.value : i.value; lab(i); options(); if (['sunEl', 'sunAz', 'earthScale'].includes(k)) setSun(); if (k === 'shadows') light.enable(opt.shadows); if (k === 'scale') resize(); if (k === 'quality') $('#reload').hidden = false; }; i.addEventListener(i.type === 'range' && /sun/.test(i.dataset.opt) ? 'change' : 'input', f); if (/sun/.test(i.dataset.opt)) i.addEventListener('input', () => lab(i)); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && game.mode === 'drive' && !menu) { paused = true; setMenu('pause'); } });

  // is the rover in sunlight? marched on the CPU height field
  function sunCheck() { const s = light.u.uSunDir.value, p = rover.pos, t = s.y / Math.hypot(s.x, s.z), l = Math.hypot(s.x, s.z), dx = s.x / l, dz = s.z / l; for (let d = 3; d < 2400; d += 2 + d * .05) { const x = p.x + dx * d, z = p.z + dz * d; if (Math.max(Math.abs(x), Math.abs(z)) > 2030) break; if (ground.base(x, z) > p.y + 1.2 + d * t) return false; } return true; }

  // --- wheels write tracks and throw dust
  const wp = V(0, 0, 0), dirV = V(0, 0, 0), vel = V(0, 0, 0);
  function wheels(dt) {
    for (const k of rover.wheels) {
      k.gp ??= V(0, 0, 0); wp.set(k.x, 0, k.z).applyQuaternion(rover.q); const gx = rover.pos.x + k.c.x, gz = rover.pos.z + k.c.z; dirV.set(Math.sin(k.steer), 0, -Math.cos(k.steer)).applyQuaternion(rover.q); dirV.y = 0; dirV.normalize();
      if (!k.on) { k.tr = null; continue; } k.gp.set(gx, ground.height(gx, gz), gz); const rd = 1 + 0; void rd; vel.copy(rover.v); dust.wheel(k, wp, dirV, vel, rover.gravity, ground, dt, 1); const pad = Math.hypot(gx - BASE.x, gz - BASE.z) < 4.9;
      if (!k.tr) { k.tr = { x: gx, z: gz, dx: dirV.x, dz: dirV.z, u: k.tr?.u ?? 0 }; continue; } const mx = gx - k.tr.x, mz = gz - k.tr.z, m = Math.hypot(mx, mz); if (m > .16) { let nx = mx / m, nz = mz / m; const s = nx * k.tr.dx + nz * k.tr.dz < 0 ? -1 : 1; nx *= s; nz *= s; if (!pad) tracks.add(k.tr.x, k.tr.z, k.tr.dx, k.tr.dz, gx, gz, nx, nz, clamp(k.sink * 24, .25, 1), k.tr.u, k.tr.u + m * s, Math.min(1, Math.abs(k.slip))); k.tr = { x: gx, z: gz, dx: nx, dz: nz, u: k.tr.u + m * s }; }
      const hit = rocks.touch(gx, gz, rover.v.x, rover.v.z, Math.abs(k.w * .42) - rover.speed); if (hit > .07) { audio.thud(hit * 9); C.shake = Math.min(.4, C.shake + hit * .7); }
    }
  }

  // --- camera
  const tgt = V(0, 0, 0), want = V(0, 0, 0), qy = new T.Quaternion(), e3 = V(0, 0, 0), roverM = new T.Matrix4();
  function camera(dt) {
    const p = rover.rp, q = rover.rq, sp = rover.speed, th = clamp(sp / 14, 0, 1.4), inn = input.orb, kf = 1 - Math.exp(-dt * 3.2); C.ox += inn.x; C.oy += inn.y * (opt.invert ? -1 : 1); inn.x = inn.y = 0; inn.t += dt; if (!input.held() && inn.t > 2.2 && sp > 1.5) { C.ox *= Math.exp(-dt * 1.6); C.oy *= Math.exp(-dt * 1.6); } C.ox = Math.atan2(Math.sin(C.ox), Math.cos(C.ox)); C.oy = clamp(C.oy, -.5, 1.1); C.zoom = clamp(C.zoom * Math.pow(1.1, input.zoom), .55, 2.6); input.zoom = 0;
    // suspension-driven spring: the camera inherits a softened copy of the body's heave
    const ay = clamp(view.acc?.y ?? 0, -14, 14); C.vb += (-ay * .045 - C.bob * 46 - C.vb * 7.5) * dt; C.bob += C.vb * dt; C.shake *= Math.exp(-dt * 5); const sh = C.shake * opt.shake, t = performance.now() / 1000, jx = (Math.sin(t * 47) + Math.sin(t * 31.7)) * .5, jy = (Math.sin(t * 53 + 1) + Math.sin(t * 37.3)) * .5; let fov = +opt.fov, roll = 0; const cut = C.cut; C.cut = 0; const dv = view.n.driver_head; dv.visible = view.n.dish.visible = C.mode !== 2 || !!menu;
    if (game.mode === 'title' || menu === 'title') { const a = t * .035 + .55; want.set(BP.x + Math.sin(a) * .8 + 4.6, padY + 1.55, BP.z + 7.2); tgt.set(BP.x - 1.0 + Math.sin(a * .7) * .3, padY + 2.35, BP.z - 6); C.pos.copy(want); C.look.copy(tgt); fov = 46; }
    else if (game.mode === 'dock' || game.mode === 'won' || menu === 'dock' || menu === 'won') { const a = Math.sin(t * .11); want.set(-2.75, 1.85 + 1 + a * .03, .9 + a * .16); const A = 34.7 * D2R; C.pos.set(habC.x + want.x * Math.cos(A) - want.z * Math.sin(A), padY + want.y, habC.z + want.x * Math.sin(A) + want.z * Math.cos(A)); C.look.set(BP.x + 1.2, padY + 1.25, BP.z + 1.2); fov = 60; }
    else if (C.mode <= 1) {
      const face = V2.set(0, 0, -1).applyQuaternion(q); let yaw = Math.atan2(-face.x, -face.z); if (rover.upY < .2) yaw = C.yaw; const dy = Math.atan2(Math.sin(yaw - C.yaw), Math.cos(yaw - C.yaw)); C.yaw += cut ? dy : dy * (1 - Math.exp(-dt * (2.2 + th * 2.2))); const far = C.mode === 1, d = (far ? 11.5 : 5.9) * C.zoom + th * 1.1, el = (far ? .24 : .15) + C.oy; const a = C.yaw + C.ox; tgt.copy(p); tgt.y += (far ? 1.4 : 1.12) + C.bob * .35; const s = V2.set(rover.v.x, 0, rover.v.z).multiplyScalar(.045); tgt.add(s);
      want.set(tgt.x + Math.sin(a) * Math.cos(el) * d, tgt.y + Math.sin(el) * d + .25, tgt.z + Math.cos(a) * Math.cos(el) * d); let gy = -1e9; for (let i = 1; i <= 4; i++) { const f = i / 4, x = tgt.x + (want.x - tgt.x) * f, z = tgt.z + (want.z - tgt.z) * f; gy = Math.max(gy, (ground.height(x, z) + .75 - tgt.y) / f + tgt.y); } want.y = Math.max(want.y, gy); const k = cut ? 1 : 1 - Math.exp(-dt * 9), ky = cut ? 1 : 1 - Math.exp(-dt * 5.5); C.rel ??= V(0, 0, 0); e3.copy(want).sub(tgt); C.rel.x += (e3.x - C.rel.x) * k; C.rel.z += (e3.z - C.rel.z) * k; C.rel.y += (e3.y - C.rel.y) * ky; C.ty = cut ? tgt.y : C.ty + (tgt.y - C.ty) * (1 - Math.exp(-dt * 8)); C.pos.set(tgt.x, C.ty, tgt.z).add(C.rel); C.pos.y += C.bob; C.look.set(tgt.x, C.ty + .42, tgt.z); e3.copy(C.pos); C.look.addScaledVector(e3.sub(tgt).setY(0).normalize(), -2.2); fov += th * 13; roll = clamp(-rover.w.y * th * .035, -.05, .05);
    } else if (C.mode === 2 || C.mode === 3) { const drv = C.mode === 2; e3.set(drv ? -.27 : .02, drv ? 1.735 : 1.28, drv ? -.12 : -1.35).applyMatrix4(roverM); C.pos.copy(e3); C.pos.y += C.bob * .5; qy.copy(q).multiply(Q2.setFromEuler(EU.set(-.07 - C.oy * .8, -C.ox + (drv ? -rover.steer * .5 : 0), 0, 'YXZ'))); C.look.set(0, 0, -10).applyQuaternion(qy).add(C.pos); up2.set(0, 1, 0).applyQuaternion(q); cam.up.lerp(up2, cut ? 1 : 1 - Math.exp(-dt * 10)).normalize(); fov += 8 + th * 9; }
    else if (C.mode === 4) { e3.set(-2.35, .62, .25).applyMatrix4(roverM); C.pos.copy(e3); C.pos.y = Math.max(C.pos.y, ground.height(C.pos.x, C.pos.z) + .3); C.look.set(-.8, .55, -.95).applyMatrix4(roverM); fov = 58 + th * 6; }
    else if (C.mode === 5) { want.set(p.x + Math.sin(C.yaw + C.ox) * 9 * C.zoom, p.y + 24 * C.zoom, p.z + Math.cos(C.yaw + C.ox) * 9 * C.zoom); C.pos.lerp(want, cut ? 1 : kf); C.look.lerp(tgt.copy(p).addScaledVector(rover.v, .5), cut ? 1 : 1 - Math.exp(-dt * 6)); }
    else { C.cine -= dt; if (C.cine <= 0 || C.pos.distanceTo(p) > 60 || cut) { C.cine = 9; const s = Math.random() < .5 ? -1 : 1, f = V2.set(rover.v.x, 0, rover.v.z); if (f.length() < 1) f.set(0, 0, -1).applyQuaternion(q); f.normalize(); C.pos.copy(p).addScaledVector(f, 12 + sp * 2.2).add(e3.set(-f.z * s * 6, 0, f.x * s * 6)); C.pos.y = ground.height(C.pos.x, C.pos.z) + .6 + Math.random() * 2.2; post.cut = true; C.look.copy(p); } C.look.lerp(p, 1 - Math.exp(-dt * 8)); fov = clamp(900 / Math.max(8, C.pos.distanceTo(p)), 18, 58); }
    if (C.mode !== 2 && C.mode !== 3 || menu) cam.up.set(0, 1, 0); cam.position.copy(C.pos); cam.position.x += jx * sh * .05; cam.position.y += jy * sh * .06; cam.lookAt(C.look); if (roll) cam.rotateZ(roll); C.fov += (fov - C.fov) * (cut ? 1 : 1 - Math.exp(-dt * 4)); cam.fov = C.fov + (h > w ? 14 : 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  }
  const V2 = V(0, 0, 0), up2 = V(0, 1, 0), Q2 = new T.Quaternion(), EU = new T.Euler();

  // --- mirrors: rover deck plus the closest outpost surface
  const deckP = V(0, 0, 0), deckN = V(0, 1, 0), winM = op.nodes.window_main, fld = op.nodes.solar_field, A0 = 34.7 * D2R, winN = V(Math.cos(A0), 0, Math.sin(A0)), winP = V(0, 0, 0), fldN = V(Math.sin(110 * D2R) * Math.cos(15 * D2R), Math.sin(15 * D2R), -Math.cos(110 * D2R) * Math.cos(15 * D2R)), fldP = V(0, 0, 0); winM.getWorldPosition(winP); winP.addScaledVector(winN, .01); fld.getWorldPosition(fldP); const fr = new T.Frustum(), box = new T.Box3();
  // side windows are not coplanar with the main one, so they keep the environment map
  for (const k of ['window_east', 'window_south']) op.nodes[k].traverse(o => { if (o.isMesh) { o.material = lit(new T.MeshStandardMaterial({ color: 0x0a0e12, roughness: .05, transparent: true, opacity: .34, depthWrite: false }), light.u, {}); models.all.push(o.material); o.material.name = 'glass2'; } });
  function reflections() {
    const P = models.planes; if (!Q.reflect) return; deckP.set(0, 2.108, 0).applyMatrix4(roverM); deckN.set(0, 1, 0).transformDirection(roverM); mirrors.render(0, P.deck, deckP, deckN, scene, cam, [view.n.solar_glass]);
    fr.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const see = (n, p) => fr.intersectsBox(box.setFromObject(n)) ? cam.position.distanceTo(p) : 1e9; const a = see(winM, winP), b = see(fld, V2.copy(fldP).add(e3.set(5, 0, -13))); P.window.uReflOn.value = P.field.uReflOn.value = 0; if (Math.min(a, b) > 160) return; a < b ? mirrors.render(1, P.window, winP, winN, scene, cam, [winM]) : mirrors.render(1, P.field, fldP, fldN, scene, cam, [fld]);
  }
  const M4 = new T.Matrix4(), near = V(0, 0, 0), midF = V(0, 0, 0), scr = V(0, 0, 0);

  function interact(dt, ctl) {
    const n = game.mode === 'drive' ? game.near(rover.pos) : null, sp = rover.speed; if (n?.k === 'dock' && game.trip < 25) { hud.prompt(null); return; } const f = game.act(dt, ctl.act, n, sp); drillNow = f > 0 && n?.k === 'dep'; view.armT = drillNow ? 1 : 0; if (game.mode !== 'drive') { hud.prompt(null); return; }
    if (rover.upY < .35 && sp < .6) { flip += dt; hud.prompt(flip > 1.2 ? 'Rover overturned. Press R to right it with the winch (−12% frame, −6% battery)' : null, 0); return; } flip = 0;
    if (!n) { hud.prompt(null); return; } const full = n.k === 'dep' && game.cargo.length >= game.cap.rack; const nm = n.k === 'dep' ? MINERALS[n.o.m].name : n.o?.name; hud.prompt(n.k === 'dock' ? sp < 1.2 ? 'Press E to dock' : 'Stop on the pad to dock' : full ? 'Sample rack is full. Return to the outpost' : sp > .5 ? `Stop to ${n.k === 'dep' ? 'sample' : 'search'}: ${nm}` : `Hold E to ${n.k === 'dep' ? 'drill' : 'search'}: ${nm}`, f);
    if (drillNow && view.arm > .9 && Math.random() < dt * 14) dust.burst(e3.set(n.o.x + (rover.pos.x - n.o.x) * .45, n.o.y + .1, n.o.z + (rover.pos.z - n.o.z) * .45), 10, 1.5, .9, rover.gravity, ground, .7);
  }
  function scan() { const R = game.cap.scan; hud.ping(R); audio.ping(); let n = 0; const p = rover.pos; for (const o of [...game.dep, ...game.wr]) if (!game.known[o.id] && (o.left > 0 || o.left === undefined && !o.done) && Math.hypot(o.x - p.x, o.z - p.z) < R) { if (o.id === 'rare' && game.exp < 5 && game.lv.scanner < 2) continue; game.known[o.id] = 1; n++; } hud.toast(n ? `Scan found ${n} new contact${n > 1 ? 's' : ''}` : 'Scan complete. Nothing new in range'); hud.range = Math.max(hud.range ?? 220, Math.min(520, R)); game.battery -= 4; }

  function frame(now) {
    requestAnimationFrame(frame); let dt = Math.min(.05, (now - last) / 1000); last = now; if (dt <= 0) return; if (window.LUNAR?.hold) return; step(dt);
  }
  function step(dt) {
    frameN++; fps += (1 / dt - fps) * .05; const live = game.mode === 'drive' && !menu; const ctl = input.read();
    if (input.pressed('Escape') || input.pressed('KeyP')) { if (mapOn) mapOn = false; else if (live) { paused = true; setMenu('pause'); } else if (menu === 'pause') act.resume(); else if (menu === 'settings' || menu === 'help') act.back(); }
    if (live) { if (input.pressed('KeyC')) { C.mode = (C.mode + 1) % MODES.length; C.cut = 1; C.ox = C.oy = 0; post.cut = true; hud.toast('Camera: ' + MODES[C.mode].toLowerCase()); } if (input.pressed('KeyL')) { lights = !lights; autoL = lights !== sunlit ? true : false; audio.click(); } if (input.pressed('KeyQ')) scan(); if (input.pressed('KeyM')) mapOn = !mapOn; if (input.pressed('KeyH')) { photo = !photo; body.classList.toggle('photo', photo); } if (input.pressed('KeyZ')) { hud.range = { 220: 520, 520: 1100, 1100: 220 }[hud.range ?? 220] ?? 220; } if (input.pressed('KeyR') && rover.speed < 1.5 && rover.upY < .6) { cutTo(() => { const y = view.yaw; rocks.clearAt(rover.pos.x, rover.pos.z, 3.2); rover.place(rover.pos.x, rover.pos.z, y, .1); game.hull = Math.max(4, game.hull - 12); game.battery = Math.max(20, game.battery - game.cap.battery * .06); flip = 0; }); } }
    input.hit.clear(); const I = rover.input, sim = !menu || menu === 'over'; if (live && !drillNow) { I.throttle = ctl.throttle; I.steer = ctl.steer; I.brake = ctl.brake; I.boost = ctl.boost; } else { I.throttle = I.steer = I.boost = 0; I.brake = 1; }
    if (sim && !paused) { rover.step(dt); wheels(dt); rocks.sim(dt, rover.gravity); dust.update(dt, rover.gravity); light.u.uTime.value += dt; if ((litT -= dt) < 0) { litT = .4; sunlit = sunCheck(); if (autoL && live) lights = !sunlit; } if (live) { game.tick(dt, rover, { lights, lit: sunlit, solar: 1 }); interact(dt, ctl); light.u.uDustCoat.value = Math.min(1, light.u.uDustCoat.value + rover.speed * dt * .00042 + (rover.air ? 0 : 0)); } } else if (menu !== 'pause' && menu !== 'settings' && menu !== 'help') { light.u.uTime.value += dt; rover.step(dt); dust.update(dt, rover.gravity); }
    if (game.mode === 'over' && menu !== 'over') { overT += dt; deathWarn = Math.min(1, overT / 2.5); if (overT > 2.8) { const [a, b] = LOST[game.lost]; $('#ovT').textContent = a; $('#ovB').textContent = b; setMenu('over'); } } else if (game.mode !== 'over') deathWarn *= .9;
    view.update(rover, dt, { earthAz: EARTH.az * D2R, lights, brake: I.brake > .5 && live }); roverM.copy(view.body.matrix); view.lamps(light.u, lights); camera(dt); C.yawCam = Math.atan2(-(C.look.x - C.pos.x), -(C.look.z - C.pos.z));
    light.u.uEye.value.copy(cam.position); light.u.uRover.value.copy(roverM).invert(); light.u.uRoverOn.value.x = 1; blink *= Math.exp(-dt * 3); $('#hurt').style.opacity = blink; hud.yaw = view.yaw;
    if (live && !window.LUNAR?.noDraw) { hud.update(dt, game, rover, { pitch: view.pitch, roll: view.roll, yaw: view.yaw, camYaw: C.yawCam, lit: sunlit }); mark(); } if (live || mapOn) hud.bigmap(game, rover, mapOn && live);
    const rim = rover.wheels.reduce((s, k) => s + Math.abs(k.w), 0) / 4 * .42; audio.update(dt, { live: live || game.mode === 'over' && !menu, rim, load: clamp(rover.power / 2600, 0, 1), ground: rover.on ? 1 : 0, speed: rover.speed, slip: rover.wheels.reduce((s, k) => s + (k.on ? Math.abs(k.slip) : 0), 0) / 4 * Math.min(1, rim), drill: drillNow, o2: game.oxygen / game.cap.oxygen, menu: !!menu });
    if (!window.LUNAR?.noDraw) draw(dt);
  }
  function mark() { const g = hud.goal; if (!g || photo || C.mode === 5) { hud.marker(false); return; } const gy = g.home ? padY + 5 : g.y + 2.4; scr.set(g.x, gy, g.z); const d = Math.hypot(g.x - rover.pos.x, g.z - rover.pos.z); scr.project(cam); const back = V2.set(g.x, gy, g.z).applyMatrix4(cam.matrixWorldInverse).z > 0; let x = scr.x, y = scr.y; if (back) { x = -x; y = -.8; } const e = back || Math.abs(x) > .9 || Math.abs(y) > .8; if (e) { const m = Math.max(Math.abs(x) / .9, Math.abs(y) / .72, .001); x /= m; y /= m; } hud.marker(d > 9, (x * .5 + .5) * innerWidth, (-y * .5 + .5) * innerHeight, d, g.home ? 'Outpost' : MINERALS[g.m].name, e); }
  function draw(dt) {
    fade += (fadeT - fade) * Math.min(1, dt * 7); const inside = menu === 'dock' || menu === 'won', atBase = cam.position.distanceTo(habC) < 120; post.half.u.uHabOn.value = atBase ? 1 : 0; const gm = models.mats.outpostglass; if (gm) gm.opacity = inside ? .10 : .34;
    near.copy(rover.rp).addScaledVector(V2.set(0, 0, -1).applyQuaternion(rover.rq), 1.5); if (inside) near.set((habC.x * .62 + BP.x * .38), padY + 1.5, habC.z * .62 + BP.z * .38); else if (C.mode === 6 || C.mode === 5) near.copy(rover.rp); midF.copy(rover.rp).lerp(cam.position, .3);
    rocks.update(cam.position, rover.rp); terrain.update(cam.position); tracks.update(rover.rp.x, rover.rp.z); props.children.forEach(o => { o.visible = o.position.distanceToSquared(cam.position) < 700 * 700; }); scene.updateMatrixWorld(); renderer.info.reset(); light.renderShadows(near, midF); reflections();
    adapt += ((sunlit ? 1 : 1.9) - adapt) * Math.min(1, dt * 1.1); const spd = clamp((rover.speed - 1) / 9, 0, 1); post.render(scene, cam, { exposure: opt.exposure * (inside ? .8 : .37 * adapt), bloom: +opt.bloom, grain: +opt.grain, vignette: +opt.vignette, blur: menu || !+opt.blur ? 0 : opt.blur * (.12 + .5 * spd) * clamp(1 / 60 / dt, .5, 2), fade, warn: deathWarn * .8 });
    if (!menu && opt.quality === 'auto' && frameN > 240) { if (fps < 44) slow += dt; else slow = Math.max(0, slow - dt * .5); if (slow > 2.5 && dyn > .55) { dyn *= .86; slow = 0; fps = 60; resize(); } }
  }
  game.fresh(); place(); levels(); options(); form(); toPad(); $('#cont').hidden = !game.saved; $('#gq').textContent = qName;
  progress(.96, 'Compiling shaders'); renderer.debug.checkShaderErrors = query.has('trace'); setMenu('title'); C.cut = 1; await renderer.compileAsync(scene, cam); C.cut = 1; step(1 / 60); step(1 / 60); progress(1, 'Ready'); body.classList.add('ready'); document.documentElement.dataset.posterReady = 'true';
  window.LUNAR = { game, rover, cam, C, opt, hud, light, rocks, dust, tracks, post, step, renderer, ground, act, input, cutTo, setMenu, models, view, sky, terrain, setSun, info: () => ({ fps, w, h, q: qName, gpu, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }), hold: false };
  last = performance.now(); requestAnimationFrame(frame);
}
boot().catch(e => { console.error(e); $('#loadT').textContent = 'This browser could not start the 3D view. It needs WebGL 2 with float textures.'; document.documentElement.dataset.posterReady = 'true'; });
