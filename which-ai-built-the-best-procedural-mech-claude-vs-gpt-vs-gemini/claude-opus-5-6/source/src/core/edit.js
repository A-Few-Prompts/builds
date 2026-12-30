// Document edits. Every change, whether from the editor, a challenge or a replay, is one of these plain-data operations.
import { PART, expand, effective } from './parts.js';
import { ASSEMBLY } from './presets.js';
import { buildGraph } from './compile.js';

export const clone = (o) => JSON.parse(JSON.stringify(o));
export const part = (doc, id) => doc.parts.find((p) => p.id === id);
export const children = (doc, id) => doc.parts.filter((p) => p.parent === id);
export const subtree = (doc, id) => { const o = [id]; for (let i = 0; i < o.length; i++) for (const c of children(doc, o[i])) o.push(c.id); return o; };
export const nextId = (doc) => { let n = 0; for (const p of doc.parts) { const m = /(\d+)$/.exec(p.id); if (m) n = Math.max(n, +m[1]); } doc.seq = Math.max(doc.seq || 0, n) + 1; return 'p' + doc.seq; };
export const socketsOf = (doc, id) => buildGraph(doc).socks.get(id) || [];
export const KIND = { root: 'a chassis', body: 'a body segment or spine', limb: 'a joint, leg or arm', foot: 'a foot, wheel or skid', tool: 'a claw', head: 'a head', tail: 'a tail', load: 'a payload', ram: 'a piston' };

export function fit(doc, type, parentId, sockName, socks) {
  const d = PART[type] || { plug: ASSEMBLY[type] ? 'limb' : '?', label: ASSEMBLY[type]?.label || type };
  const s = (socks || socketsOf(doc, parentId)).find((x) => x.name === sockName);
  if (!s) return { ok: false, why: `Socket "${sockName}" does not exist on this part.` };
  if (d.plug === 'root') return { ok: false, why: `${d.label} is a root part. Start a blank build to change the chassis, or use Replace.` };
  if (!s.accept.includes(d.plug)) return { ok: false, why: `${d.label} does not fit ${sockName}. This socket takes ${s.accept.map((k) => KIND[k]).join(', ')}.` };
  if (doc.parts.some((p) => p.parent === parentId && p.socket === sockName)) return { ok: false, why: `${sockName} is already in use. Remove that part first, or use Replace.` };
  return { ok: true, sock: s };
}
export const mirrorSocket = (doc, parentId, name) => { // twin socket across the centre plane, on this part or on its mirrored twin
  const g = buildGraph(doc), ss = g.socks.get(parentId) || [], s = ss.find((x) => x.name === name); if (!s) return null;
  const t = ss.find((x) => x !== s && x.accept.join() === s.accept.join() && Math.abs(x.pos[0] - s.pos[0]) < 1e-4 && Math.abs(x.pos[1] + s.pos[1]) < 1e-4 && Math.abs(x.pos[2] - s.pos[2]) < 1e-4 && Math.abs(s.pos[1]) > 1e-4 && x.link === s.link);
  if (t) return { parent: parentId, socket: t.name }; const tw = twin(doc, parentId); return tw ? { parent: tw, socket: name } : null;
};
export const twin = (doc, id) => { const p = part(doc, id); if (!p || !p.parent) return null; const m = mirrorSocket(doc, p.parent, p.socket); if (!m) return null; const q = doc.parts.find((x) => x.parent === m.parent && x.socket === m.socket && x.type === p.type); return q ? q.id : null; };
export const copyTree = (doc, id, parentId, socket) => { const src = subtree(doc, id), map = {}; for (const s of src) { const o = part(doc, s), n = clone(o); n.id = map[s] = nextId(doc); n.parent = s === id ? parentId : map[o.parent]; if (s === id) n.socket = socket; delete n.orphan; doc.parts.push(n); } return map[id]; };

export function applyDoc(doc, o) { // mutates doc; returns an error string or null
  const P = (id) => part(doc, id);
  switch (o.op) {
    case 'add': { const f = fit(doc, o.type, o.parent, o.socket); if (!f.ok) return f.why; const id = o.id || nextId(doc); doc.parts.push({ id, type: o.type, parent: o.parent, socket: o.socket, p: clone(o.p || {}) }); o.newId = id; return null; }
    case 'assembly': { const f = fit(doc, o.name, o.parent, o.socket); if (!f.ok) return f.why; const b = { add: (type, parent, socket, p = {}) => { const id = nextId(doc); doc.parts.push({ id, type, parent, socket, p: clone(p) }); return id; } }; o.newId = ASSEMBLY[o.name].make(b, o.parent, o.socket, o.opts || {}); return null; }
    case 'remove': { if (o.id === doc.root) return 'The chassis is the root of this machine. Use Replace or start a blank build.'; const s = new Set(subtree(doc, o.id)); doc.parts = doc.parts.filter((p) => !s.has(p.id)); return null; }
    case 'detach': { const p = P(o.id); if (!p) return 'That part is already gone.'; if (o.id === doc.root) return 'The root chassis cannot be detached.'; const s = socketsOf(doc, p.parent).find((x) => x.name === p.socket); p.orphan = { side: s.side, name: s.name, up: s.up }; p.parent = null; p.socket = null; const loose = doc.parts.filter((q) => !q.parent && q.id !== doc.root); if (loose.length > 8) { const k = new Set(subtree(doc, loose[0].id)); doc.parts = doc.parts.filter((q) => !k.has(q.id)); } return null; }
    case 'set': { const p = P(o.id); if (!p) return 'Part not found.'; Object.assign(p.p, clone(o.p)); return null; }
    case 'replace': { const p = P(o.id); if (!p) return 'Part not found.'; const a = PART[p.type], b = PART[o.type]; if (a.plug !== b.plug) return `${b.label} cannot replace ${a.label}: it needs a different mount.`; const old = p.type; p.type = o.type; const keep = p.p; p.p = clone(o.p || {}); if (keep.rest) p.p.rest = keep.rest; const ss = new Set(socketsOf(doc, o.id).map((s) => s.name)), lost = children(doc, o.id).filter((c) => !ss.has(c.socket)); if (lost.length) { p.type = old; p.p = keep; return `${b.label} has no socket for ${PART[lost[0].type].label} (${lost[0].socket}). Remove it first.`; } return null; }
    case 'copy': { const f = fit(doc, P(o.id).type, o.parent, o.socket); if (!f.ok) return f.why; o.newId = copyTree(doc, o.id, o.parent, o.socket); return null; }
    case 'move': { const p = P(o.id); if (subtree(doc, o.id).includes(o.parent)) return 'A part cannot be mounted on itself.'; const f = fit(doc, p.type, o.parent, o.socket); if (!f.ok) return f.why; p.parent = o.parent; p.socket = o.socket; delete p.orphan; return null; }
    case 'doc': return null;
    default: return 'Unknown edit: ' + o.op;
  }
}
export const DOC_OPS = new Set(['add', 'assembly', 'remove', 'detach', 'set', 'replace', 'copy', 'move']);

// Import validation: returns a clean document or throws a readable error
export function validate(raw) {
  if (!raw || !Array.isArray(raw.parts) || !raw.parts.length) throw new Error('This file has no parts list.');
  const ids = new Set(), out = { v: 1, name: String(raw.name || 'Imported').slice(0, 60), root: null, parts: [] };
  for (const p of raw.parts) { if (!PART[p.type]) throw new Error(`Unknown part type "${String(p.type).slice(0, 40)}".`); const id = String(p.id); if (ids.has(id)) throw new Error(`Part id "${id}" appears twice.`); ids.add(id); const q = {}; for (const k in p.p || {}) if (k in PART[p.type].p || ['axes', 'lim', 'torque', 'speed', 'stiff', 'off', 'lock', 'count', 'paint', 'bend'].includes(k)) q[k] = clone(p.p[k]); for (const k in q) if (typeof q[k] === 'number' && !Number.isFinite(q[k])) throw new Error(`${PART[p.type].label}: ${k} is not a number.`); out.parts.push({ id, type: p.type, parent: p.parent ?? null, socket: p.socket ?? null, p: q, ...(p.orphan ? { orphan: p.orphan } : {}) }); }
  for (const p of out.parts) if (p.parent !== null && !ids.has(p.parent)) throw new Error(`Part "${p.id}" is attached to a missing part.`);
  const roots = out.parts.filter((p) => p.parent === null); if (!roots.length) throw new Error('No root part found.'); out.root = raw.root && roots.some((r) => r.id === raw.root) ? raw.root : roots.find((r) => PART[r.type].plug === 'root')?.id; if (!out.root) throw new Error('No chassis found.');
  for (const p of out.parts) { const seen = new Set(); let q = p; while (q && q.parent !== null) { if (seen.has(q.id)) throw new Error('Parts are attached in a loop.'); seen.add(q.id); q = part(out, q.parent); } }
  const g = buildGraph(out); if (g.warn.length) throw new Error(g.warn[0]); return out;
}
