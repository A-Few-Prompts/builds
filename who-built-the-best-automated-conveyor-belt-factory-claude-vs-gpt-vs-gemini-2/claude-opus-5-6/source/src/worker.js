import { Sim, STRIDE, H } from './sim.js'; import { buildModel } from './building.js';
export function createHost(post) {
  const s = new Sim(); let pend = [], mode = 0, epoch = 0;
  const emit = (type, extra = {}) => { const snap = s.snapshot(), nw = s.takeNew(), ev = s.takeEvents(); const flat = new Float32Array(ev.length); flat.set(ev); post({ type, snap, nw, ev: flat, time: s.time, stats: { ...s.counts() }, busy: s.busy() || pend.length > 0, epoch, ...extra }, [snap.buffer, nw.buffer, flat.buffer]); };
  return m => {
    switch (m.c) {
      case 'load': { pend = []; epoch = m.epoch; const md = buildModel(m.members); s.g = m.g; s.strength = m.strength; s.maxDebris = m.maxDebris; s.reset(md); s.prep(); s.flush(); emit('reset', { mem: md.mem, peak: s.stats.maxUtil, H, STRIDE, reaction: s.reactions() }); break; }
      case 'step': { if (m.epoch !== epoch) { post({ type: 'idle', epoch }); break; } for (const p of pend) p.t -= H; for (const p of pend.filter(p => p.t <= 0)) s.blast(p.e >= 0 && s.alive[p.e] ? s.center(p.e).map((v, i) => v + p.off[i]) : p.p, p.kg); pend = pend.filter(p => p.t > 0); if (!s.busy() && !pend.length && !s.poseDirty) { post({ type: 'idle', epoch, stats: { ...s.counts() } }); break; } s.step(); emit('step'); break; }
      case 'remove': s.remove(m.e); emit('snap'); break; case 'damage': s.damage(m.e, m.v); emit('snap'); break; case 'force': s.force(m.e, m.F, m.t); break; case 'spawn': s.spawn(m.o); emit('snap'); break;
      case 'blast': for (const b of m.list) pend.push(b); break; case 'quake': s.quake = { t: 0, d: m.d, a: m.a }; s.wakeAll(); break;
      case 'param': if (m.g !== undefined && m.g !== s.g) s.setGravity(m.g); if (m.strength !== undefined && m.strength !== s.strength) s.setStrength(m.strength); if (m.maxDebris) s.maxDebris = m.maxDebris; break;
      case 'inspect': post({ type: 'inspect', data: s.inspect(m.e), e: m.e }); break; case 'paths': { const p = s.loadPaths(); post({ type: 'paths', p }, [p.buffer]); break; }
    }
  };
}
if (typeof document === 'undefined') { const h = createHost((m, t) => self.postMessage(m, t)); self.onmessage = e => h(e.data); }
