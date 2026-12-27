import * as THREE from 'three';
import { Builder, G } from './builder.js';
import { ROOMS, ROOM, WALLS, CUT, H0, C0, H1, C1 } from './plan.js';
const T = .24, Ti = .14, EXT = { cedar: '#b39a7c', char: '#6a6b69', wash: '#f1ece2' }, FR = '#2b2c2b';
const slots = new Map(); let nextSlot = 40;
export const slot = (k) => { if (!slots.has(k)) slots.set(k, nextSlot++); return slots.get(k); };

/* A wall is one closed solid: rectangle minus openings, so the section cut can be capped cleanly */
function wallSolid(B, w) {
  const y0 = w.f ? H1 : H0, top = w.f ? C1 : C0, th = w.out ? T : Ti, base = w.f ? 0 : (w.out ? -.25 : 0), hgt = top - y0;
  const n0 = w.out > 0 ? w.pos - T : w.out < 0 ? w.pos : w.pos - Ti / 2, n1 = n0 + th;
  const us = new Set([w.a, w.b]), vs = new Set([base, hgt]);
  for (const o of w.o) { us.add(o.c - o.w / 2); us.add(o.c + o.w / 2); vs.add(Math.max(base, o.y)); vs.add(Math.min(hgt, o.y + o.h)); }
  for (const r of ROOMS) if (!r.out && r.floor === w.f) for (const u of (w.ax === 'x' ? [r.b[0], r.b[1]] : [r.b[2], r.b[3]])) if (u > w.a && u < w.b) us.add(u);
  const U = [...us].sort((a, b) => a - b), V = [...vs].sort((a, b) => a - b);
  const solid = (i, j) => { if (i < 0 || j < 0 || i >= U.length - 1 || j >= V.length - 1) return false; const u = (U[i] + U[i + 1]) / 2, v = (V[j] + V[j + 1]) / 2; return !w.o.some(o => u > o.c - o.w / 2 && u < o.c + o.w / 2 && v > o.y && v < o.y + o.h); };
  const roomAt = (u, s) => { const n = s < 0 ? n0 - .2 : n1 + .2, x = w.ax === 'x' ? u : n, z = w.ax === 'x' ? n : u; return ROOMS.find(r => !r.out && r.floor === w.f && x > r.b[0] && x < r.b[1] && z > r.b[2] && z < r.b[3]); };
  const quads = {};
  const quad = (mat, tint, pts, nrm) => { /* pts as (u,v,n) counter-clockwise from the normal side */
    const q = quads[mat + '|' + tint] ||= { p: [], n: [], i: [] }, k = q.p.length / 3;
    for (const [u, v, n] of pts) q.p.push(...(w.ax === 'x' ? [u, v + y0, n] : [n, v + y0, u])); const N = w.ax === 'x' ? nrm : [nrm[2], nrm[1], nrm[0]]; for (let i = 0; i < 4; i++) q.n.push(...N);
    const a = q.p.slice(k * 3, k * 3 + 9), e1 = [a[3] - a[0], a[4] - a[1], a[5] - a[2]], e2 = [a[6] - a[0], a[7] - a[1], a[8] - a[2]]; const c = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const f = c[0] * N[0] + c[1] * N[1] + c[2] * N[2] > 0; q.i.push(...(f ? [k, k + 1, k + 2, k, k + 2, k + 3] : [k, k + 2, k + 1, k, k + 3, k + 2]));
  };
  const face = (u, s, v) => {
    if (w.out && s === w.out) { if (w.f) return ['boards', EXT.cedar]; const gar = (w.ax === 'x' && u > 5) || w.id === 'gE'; return gar ? ['boards', EXT.char] : ['limewash', EXT.wash]; }
    const r = roomAt(u, s); return ['paint', r ? r.paint : '#e8e3d9'];
  };
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V.length - 1; j++) {
    if (!solid(i, j)) continue; const u0 = U[i], u1 = U[i + 1], v0 = V[j], v1 = V[j + 1], um = (u0 + u1) / 2;
    quad(...face(um, 1, v0), [[u0, v0, n1], [u1, v0, n1], [u1, v1, n1], [u0, v1, n1]], [0, 0, 1]); quad(...face(um, -1, v0), [[u0, v0, n0], [u1, v0, n0], [u1, v1, n0], [u0, v1, n0]], [0, 0, -1]);
    const tr0 = w.out ? ['paint', '#d8d2c6'] : ['paint', '#e2ddd2'], endf = w.out ? face(um, w.out, v0) : tr0, tr = tr0, trL = i === 0 ? endf : tr0, trR = i === U.length - 2 ? endf : tr0;
    if (!solid(i - 1, j)) quad(...trL, [[u0, v0, n0], [u0, v0, n1], [u0, v1, n1], [u0, v1, n0]], [-1, 0, 0]); if (!solid(i + 1, j)) quad(...trR, [[u1, v0, n0], [u1, v0, n1], [u1, v1, n1], [u1, v1, n0]], [1, 0, 0]);
    if (!solid(i, j - 1)) quad(...tr, [[u0, v0, n0], [u1, v0, n0], [u1, v0, n1], [u0, v0, n1]], [0, -1, 0]); if (!solid(i, j + 1)) quad(...tr, [[u0, v1, n0], [u1, v1, n0], [u1, v1, n1], [u0, v1, n1]], [0, 1, 0]);
    const x = w.ax === 'x' ? [u0, u1, n0, n1] : [n0, n1, u0, u1]; B.occ.push([x[0], v0 + y0, x[2], x[1], v1 + y0, x[3], w.cut]);
  }
  w.capAt = (y) => { const v = y - y0, r = []; let j = V.findIndex((q, k) => v >= q && v < V[k + 1]); if (j < 0) return r; for (let i = 0; i < U.length - 1; i++) if (solid(i, j)) { const l = r.at(-1); if (l && Math.abs(l[1] - U[i]) < 1e-6) l[1] = U[i + 1]; else r.push([U[i], U[i + 1]]); } return r; }; w.n0 = n0; w.n1 = n1;
  for (const [k, q] of Object.entries(quads)) { const [mat, tint] = k.split('|'), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(q.p.length / 3 * 2).fill(0), 2)); g.setIndex(q.i); B.add(g, mat, 0, 0, 0, { tint, cut: w.cut, occ: false }); }
}
const frameAt = (w, o) => { const y = (w.f ? H1 : H0) + o.y; const ry = w.ax === 'x' ? (w.out >= 0 ? 0 : Math.PI) : (w.out >= 0 ? Math.PI / 2 : -Math.PI / 2); return [w.ax === 'x' ? o.c : w.pos, y, w.ax === 'x' ? w.pos : o.c, ry]; };

export function buildHouse(M, occ) {
  const B = new Builder(M, occ), dyn = { windows: {}, blinds: {}, doors: {}, inner: {} }, root = new THREE.Group();
  const mk = (parent, x, y, z, ry, cut, fn) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; const b = new Builder(M); b.cut = cut; fn(b); g.add(b.build()); parent.add(g); return g; };
  for (const w of WALLS) {
    wallSolid(B, w); B.cut = w.cut;
    for (const o of w.o) {
      const [x, y, z, ry] = frameAt(w, o);
      if (o.k === 'win') {
        const n = o.mull || (o.w > 1.5 ? 2 : 1), pw = o.w / n, zc = -.11, fw = .05, fd = .08;
        B.at(x, y, z, ry, () => {
          B.box(o.w, fw, fd, 'frame', 0, fw / 2, zc, { tint: FR, occ: false }); B.box(o.w, fw, fd, 'frame', 0, o.h - fw / 2, zc, { tint: FR, occ: false });
          for (const s of [-1, 1]) B.box(fw, o.h, fd, 'frame', s * (o.w / 2 - fw / 2), o.h / 2, zc, { tint: FR, occ: false });
          for (let i = 1; i < n; i++) B.box(.045, o.h, fd, 'frame', -o.w / 2 + pw * i, o.h / 2, zc, { tint: FR, occ: false });
          const start = (o.op || o.slide) ? 1 : 0; for (let i = start; i < n; i++) B.box(pw - .04, o.h - .08, .012, 'glass', -o.w / 2 + pw * (i + .5), o.h / 2, zc, { occ: false, tint: '#e4f0ec' });
          if (o.y > .3) { B.box(o.w + .06, .03, .2, 'frame', 0, -.01, -.04, { tint: FR, occ: false }); B.box(o.w + .08, .035, .2, 'wood', 0, -.012, -.26, { tint: '#b48d63', occ: false }); }
          if (!o.noblind) B.rb(o.w - .02, .085, .085, .02, 'satin', 0, o.h - .05, -.2, { tint: '#d9d4c8', occ: false });
        });
        if (o.op || o.slide) {
          const holder = new THREE.Group(); holder.position.set(x, y, z); holder.rotation.y = ry; root.add(holder);
          const pvx = o.slide ? -o.w / 2 + pw / 2 : -o.w / 2 + .02;
          const s = mk(holder, pvx, 0, zc + (o.slide ? -.05 : 0), 0, w.cut, (b) => { const cx = o.slide ? 0 : pw / 2 - .02, W = pw - .05; for (const k of [-1, 1]) { b.box(.055, o.h - .1, .05, 'frame', cx + k * (W / 2 - .027), o.h / 2, 0, { tint: FR }); b.box(W, .055, .05, 'frame', cx, o.h / 2 + k * (o.h / 2 - .077), 0, { tint: FR }); } b.box(W - .1, o.h - .2, .012, 'glass', cx, o.h / 2, 0, { tint: '#e4f0ec' }); b.rb(.025, .16, .05, .01, 'metal', cx + W / 2 - .03, Math.min(o.h / 2, 1.05), -.04, { tint: '#c9c4b8' }); });
          dyn.windows[o.id] = { g: s, slide: !!o.slide, w: pw, x0: pvx, t: 0, big: o.w * o.h };
        }
        if (!o.noblind) {
          const holder = new THREE.Group(); holder.position.set(x, y, z); holder.rotation.y = ry; root.add(holder);
          const sheet = mk(holder, 0, o.h - .06, -.2, 0, w.cut, (b) => b.box(o.w - .05, 1, .006, 'linen', 0, -.5, 0, { tint: '#d6cebf', glow: slot('blind-' + o.r) }));
          const bar = mk(holder, 0, o.h - .1, -.2, 0, w.cut, (b) => b.rb(o.w - .04, .03, .022, .008, 'satin', 0, 0, 0, { tint: '#aaa294' }));
          dyn.blinds[o.id] = { sheet, bar, h: o.h, t: 0, r: o.r };
        }
      }
      if (o.k === 'door') {
        B.at(x, y, z, ry, () => { for (const s of [-1, 1]) B.box(.06, o.h, .16, 'frame', s * (o.w / 2 - .03), o.h / 2, -.12, { tint: FR, occ: false }); B.box(o.w, .06, .16, 'frame', 0, o.h - .03, -.12, { tint: FR, occ: false }); });
        const g = mk(root, x + o.w / 2 - .06, y, z - .12, 0, w.cut, (b) => {
          b.rb(o.w - .13, o.h - .08, .07, .006, 'wood', -o.w / 2 + .06, o.h / 2 - .02, 0, { tint: '#7d5534' }); for (let i = 0; i < 7; i++) b.box(.012, o.h - .2, .006, 'matte', -o.w / 2 + .06 - .4 + i * .134, o.h / 2 - .02, .036, { tint: '#3f2a1a' });
          b.rb(.03, 1.3, .035, .012, 'metal', -o.w + .24, 1.15, .085, { tint: '#d6c5a2' }); for (const yy of [.6, 1.7]) b.cyl(.01, .01, .06, 'metal', -o.w + .24, yy, .06, { rx: Math.PI / 2 });
          b.rb(.07, .19, .028, .012, 'gloss', -o.w + .15, 1.12, .045, { tint: '#1b1d1d' }); b.rb(.07, .15, .03, .012, 'gloss', -o.w + .15, 1.12, -.045, { tint: '#1b1d1d' });
          b.add(G.tor(.021, .0045, 24), 'matte', -o.w + .15, 1.165, .061, { glow: slot('lock-front'), tint: '#111' }); b.add(G.tor(.021, .0045, 24), 'matte', -o.w + .15, 1.15, -.062, { glow: slot('lock-front'), tint: '#111' });
        }); dyn.doors.front = { g, t: 0, swing: -1.35 };
      }
      if (o.k === 'gdoor') {
        const N = 5, sh = o.h / N, secs = []; for (let i = 0; i < N; i++) secs.push(mk(root, x, 0, z, 0, w.cut, (b) => { b.rb(o.w - .02, sh - .008, .05, .006, 'boards', 0, 0, 0, { tint: '#7d7e7b' }); if (i === N - 1) b.box(o.w - .02, .01, .052, 'frame', 0, -sh / 2 + .01, 0, { tint: '#111' }); }));
        dyn.doors.garage = { secs, sh, h: o.h, z, t: 0 }; B.at(x, y, z, ry, () => { for (const s of [-1, 1]) B.box(.06, o.h, .1, 'frame', s * (o.w / 2 + .0), o.h / 2, -.2, { tint: FR, occ: false }); });
        B.add(G.box(.16, .05, .03), 'matte', x + 2.7, 1.5, z + .02, { tint: '#111', glow: slot('lock-garage') });
      }
      if (o.k === 'idoor') {
        const alongX = w.ax === 'x'; B.at(x, y, z, alongX ? 0 : Math.PI / 2, () => { for (const s of [-1, 1]) B.box(.05, o.h, Ti + .03, 'satin', s * (o.w / 2 - .02), o.h / 2, 0, { tint: '#cfc7b8', occ: false }); B.box(o.w, .05, Ti + .03, 'satin', 0, o.h - .02, 0, { tint: '#cfc7b8', occ: false }); });
        const holder = new THREE.Group(); holder.position.set(x, y, z); holder.rotation.y = alongX ? 0 : Math.PI / 2; root.add(holder);
        const g = mk(holder, -o.w / 2 + .05, 0, 0, 0, w.cut, (b) => { const W = o.w - .1; b.rb(W, o.h - .06, .042, .004, 'wood', W / 2, o.h / 2 - .02, 0, { tint: '#a98359' }); for (const s of [-1, 1]) { b.cyl(.009, .009, .05, 'metal', W - .07, 1.02, s * .04, { rx: Math.PI / 2 }); b.rb(.12, .018, .014, .006, 'metal', W - .12, 1.02, s * .062, {}); } });
        dyn.inner[o.id] = { g, t: 0, x, y, z, swing: 1.45 };
      }
    }
    B.cut = 0;
  }
  /* ground slab and floors */
  B.box(19.9, .3, 8.9, 'slabcore', 1, -.155, 0, { tint: '#8f8d86', occ: false }); occ.push([-9, -.4, -4.5, 11, 0, 4.5, 0]);
  const floor = (id, mat, tint, rects, o = {}) => { const r = ROOM[id], y = (r.floor ? H1 : H0) + .006; for (const [a, b, c, d] of rects || [r.b]) B.add(G.plane(b - a, d - c), mat, (a + b) / 2, y, (c + d) / 2, { rx: -Math.PI / 2, tint, cut: r.floor ? CUT.slab : 0, occ: false, ...o }); };
  floor('living', 'oakFloor', '#ffffff'); floor('dining', 'oakFloor', '#ffffff'); floor('kitchen', 'stone', '#d9d6cc'); floor('study', 'oakFloor', '#b9977a'); floor('hall', 'stone', '#d9d6cc'); floor('garage', 'concrete', '#c2c4c1'); floor('utility', 'stone', '#b4bbb3');
  floor('bedroom', 'oakFloor', '#fff1df'); floor('bath', 'stone', '#c3c7bf'); floor('landing', 'oakFloor', '#fff1df', [[2, 3.7, -4.5, .5], [3.7, 5, -4.5, -2.8]]); floor('iris', 'oakFloor', '#fff6ea'); floor('media', 'rug', '#8b979a');
  B.add(G.plane(4.86, 8.9), 'deck', -6.45, H1 + .006, 0, { rx: -Math.PI / 2, tint: '#d8c7b0', cut: CUT.slab, occ: false });
  /* first-floor slab, with the stairwell left open */
  B.cut = CUT.slab; const sl = (x0, x1, z0, z1) => { B.box(x1 - x0, .29, z1 - z0, 'slabcore', (x0 + x1) / 2, C0 + .15, (z0 + z1) / 2, { tint: '#f0ece3', occ: false }); occ.push([x0, C0, z0, x1, H1, z1, CUT.slab]); };
  sl(-9, -4, -4.5, 4.5); sl(-4, 3.7, -4.5, 5.5); sl(3.7, 5, -4.5, -2.8); sl(3.7, 5, .5, 5.5); sl(5, 9, -4.5, 5.5); sl(9, 11, -4.5, 4.5);
  const fas = (x0, x1, z0, z1, y0, y1, mat = 'frame', tint = FR) => B.box(Math.abs(x1 - x0) || .05, y1 - y0, Math.abs(z1 - z0) || .05, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, { tint, occ: false });
  fas(-9.05, -9.05, -4.55, 4.55, 2.86, 3.3); fas(-9.05, -4, 4.53, 4.53, 2.86, 3.3); fas(-9.05, -4, -4.53, -4.53, 2.86, 3.3); fas(-4.03, 9.03, 5.53, 5.53, 2.86, 3.22); fas(-4.03, -4.03, 4.5, 5.53, 2.86, 3.22); fas(9.03, 9.03, 4.5, 5.53, 2.86, 3.22); fas(-4, 9.03, -4.53, -4.53, 2.86, 3.22); fas(9, 11.05, 4.53, 4.53, 2.86, 3.36); fas(11.03, 11.03, -4.55, 4.55, 2.86, 3.36); fas(9, 11.05, -4.53, -4.53, 2.86, 3.36);
  B.box(1.95, .06, 8.9, 'gravel', 10, 3.24, 0, { tint: '#cfcabd', occ: false }); B.add(G.plane(13, .98), 'boards', 2.5, 2.895, 5.0, { rx: Math.PI / 2, tint: EXT.cedar, swap: 1, occ: false });
  for (let i = 0; i < 6; i++) B.cyl(.05, .05, .012, 'matte', -3 + i * 2.2, 2.89, 5.0, { glow: 27, tint: '#fff', nocast: 1 });
  /* stair void edge */
  B.box(.04, .3, 3.34, 'satin', 3.7, 3.05, -1.15, { tint: '#d9d3c6', occ: false }); B.cut = 0;
  /* terrace balustrade */
  B.cut = CUT.f1; const glassRail = (x0, z0, x1, z1, y) => { const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), n = Math.max(1, Math.round(L / 1.5)); B.at((x0 + x1) / 2, y, (z0 + z1) / 2, ry, () => { for (let i = 0; i < n; i++) B.box(L / n - .03, .95, .014, 'glass', -L / 2 + L / n * (i + .5), .55, 0, { tint: '#e4f0ec' }); B.box(L, .03, .04, 'frame', 0, 1.05, 0, { tint: FR, occ: false }); B.box(L, .07, .05, 'frame', 0, .04, 0, { tint: FR, occ: false }); }); };
  glassRail(-8.93, -4.43, -8.93, 4.43, H1); glassRail(-8.93, 4.43, -4.05, 4.43, H1); glassRail(-8.93, -4.43, -4.05, -4.43, H1);
  glassRail(3.66, -2.75, 3.66, .42, H1); glassRail(3.66, .42, 4.95, .42, H1);
  B.cut = CUT.f0;
  for (let i = 0; i < 15; i++) { const y = (i + 1) * .2, z = 1.4 - (i + .5) * .28; B.rb(1.12, .055, .31, .008, 'wood', 4.37, y - .028, z, { tint: '#c29a6d', occ: i % 2 === 0 }); B.box(1.0, .008, .012, 'matte', 4.37, y - .06, z + .1, { glow: 11, tint: '#222', nocast: 1 }); }
  for (const x of [3.86, 4.88]) B.rod([x, .02, 1.42], [x, 3.02, -2.78], .035, 'frame', { tint: FR, n: 4 });
  B.at(3.82, 1.55 + .52, -.69, Math.PI / 2, () => { B.box(5.15, .9, .014, 'glass', 0, 0, 0, { tint: '#e4f0ec', rz: Math.atan2(3, 4.2) }); B.box(5.15, .035, .04, 'wood', -.27, .39, 0, { tint: '#8a6540', rz: Math.atan2(3, 4.2), occ: false }); }); B.cut = 0;
  /* roof */
  B.cut = CUT.roof; B.box(13.5, .28, 10.5, 'slabcore', 2.5, C1 + .145, .55, { tint: '#ece8de', occ: false }); occ.push([-4.3, C1, -4.8, 9.3, 6.5, 6, CUT.roof]);
  fas(-4.28, 9.28, 5.83, 5.83, 6.07, 6.62); fas(-4.28, 9.28, -4.73, -4.73, 6.07, 6.62); fas(-4.28, -4.28, -4.73, 5.83, 6.07, 6.62); fas(9.28, 9.28, -4.73, 5.83, 6.07, 6.62);
  B.box(13.4, .05, 10.4, 'gravel', 2.5, 6.41, .55, { tint: '#bdb9ae', occ: false });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) B.at(-1.9 + c * 1.76, 6.72, -2.4 + r * 2.5, 0, () => { B.box(1.7, .035, 1.06, 'frame', 0, 0, 0, { tint: '#8d9192', occ: false }); B.box(1.66, .01, 1.02, 'gloss', 0, .021, 0, { tint: '#101c2c', occ: false }); for (let k = 1; k < 6; k++) B.box(.006, .003, 1.02, 'metal', -.83 + k * .277, .027, 0, { tint: '#53616e', occ: false }); for (const k of [-.25, 0, .25]) B.box(1.66, .003, .005, 'metal', 0, .027, k, { tint: '#53616e', occ: false }); }, .2);
  B.cyl(.09, .09, .7, 'metal', 8.3, 6.8, -3.8, { occ: false }); B.cyl(.12, .12, .05, 'metal', 8.3, 7.15, -3.8, { occ: false }); B.rb(1.1, .75, .7, .04, 'matte', 7.4, 6.85, -3.6, { tint: '#c5c8c5', occ: false }); B.cut = 0;
  /* cedar fins between the big first-floor windows, and an entrance screen */
  const uS = WALLS.find(w => w.id === 'uS').cut, gS = WALLS.find(w => w.id === 'gS').cut;
  for (let i = 0; i < 14; i++) B.box(.045, 2.85, .11, 'wood', 1.52 + i * .125, 4.65, 5.57, { tint: '#a87a4f', cut: uS, occ: false }); for (let i = 0; i < 9; i++) B.box(.05, 2.86, .1, 'wood', 4.32 + i * .115, 1.42, 4.6, { tint: '#8a6038', cut: gS, occ: false });
  /* skirting and coving */
  for (const r of ROOMS) if (!r.out && !['garage', 'utility', 'bath'].includes(r.id)) { /* simple plinth strips hidden where walls are cut low */ }
  B.at(0, 0, 0, 0, () => { const S = (t, x, z, w, d) => B.box(w, .16, d, 'paving', x, -.13, z, { tint: '#cfc9bb', occ: false }); S(0, 3.62, 5.3, 2.2, 1.5); });
  root.add(B.build('house')); return { root, dyn };
}
/* moves blinds, sashes, doors toward their targets. Returns true while something is moving */
export function animateHouse(dyn, S, dt, people) {
  let mv = false; const go = (o, target, k) => { const d = target - o.t; if (Math.abs(d) < .0008) { if (o.t !== target) { o.t = target; return true; } return false; } o.t += Math.sign(d) * Math.min(Math.abs(d), dt * k * (.25 + Math.min(1, Math.abs(d) * 4))); mv = true; return true; };
  for (const [id, b] of Object.entries(dyn.blinds)) { const t = S.rooms[b.r].blinds; if (go(b, t, .55) || !b.init) { b.init = 1; const L = Math.max(.012, b.t * (b.h - .1)); b.sheet.scale.y = L; b.bar.position.y = b.h - .06 - L; } }
  for (const [id, w] of Object.entries(dyn.windows)) if (go(w, S.windows[id].open ? 1 : 0, 1.1)) { if (w.slide) w.g.position.x = w.x0 + w.t * (w.w - .08); else w.g.rotation.y = -w.t * .62; }
  const fd = dyn.doors.front; if (go(fd, S.locks.front.open ? 1 : 0, 1.2)) fd.g.rotation.y = fd.t * fd.swing;
  const gd = dyn.doors.garage; if (go(gd, S.locks.garage.open ? 1 : 0, .32) || !gd.init) { gd.init = 1; const travel = gd.t * (gd.h - .12), R = .28; gd.secs.forEach((s, i) => { const y = gd.h - gd.sh * (i + .5) + travel, top = gd.h - .06; let Y = y, Z = gd.z - .2, rx = 0; if (y > top) { const e = y - top, a = Math.min(1, e / (R * 1.57)); rx = -a * Math.PI / 2; Y = top + Math.sin(a * 1.57) * R * .8; Z = gd.z - .2 - (1 - Math.cos(a * 1.57)) * R - Math.max(0, e - R * 1.57); } s.position.set(s.position.x, Y, Z); s.rotation.x = rx; }); }
  for (const d of Object.values(dyn.inner)) { let near = 0; for (const p of people) if (p.visible && Math.abs(p.y - d.y) < .8 && Math.hypot(p.x - d.x, p.z - d.z) < 1.15) near = 1; if (go(d, near, 1.7)) d.g.rotation.y = d.t * d.swing; }
  return mv;
}
