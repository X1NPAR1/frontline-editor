/** Something an event calls does not come, drive off or switch on by itself before that event: what the scenario says goes before "at the start of the game". */
import { tagsOf } from './schema.ts'
import type { Act, Obj, Project } from './schema.ts'
export interface Held { id: string; how: 'call' | 'drive' | 'on'; ev: string }
export function heldBack(p: Project): Held[] {
  const R = new Map<string, Held>(), stops = new Set<string>(), offs = new Set<string>(), L: { a: Act; ev: string }[] = []
  const walk = (v: any, ev: string) => { if (Array.isArray(v)) v.forEach(q => walk(q, ev)); else if (v && typeof v === 'object' && !v.off) { if (v.t && v.a) L.push({ a: v, ev }); Object.values(v).forEach(q => walk(q, ev)) } }
  for (const e of p.events) if (e.enabled) walk(e.acts, e.name || e.id)
  for (const o of p.objs) if (!o.hidden) walk(o.d.acts, o.name || o.id)
  for (const { a } of L) { if (a.t === 'vstop') stops.add(a.a.v); if (a.t === 'relief' && a.a.on === false) offs.add(a.a.o) }
  const mine = (o: Obj, ref: string) => ref === o.id || !!ref && ref[0] === '#' && tagsOf(o.d).includes(ref.slice(1))
  for (const o of p.objs) {
    if (o.hidden) continue
    if ((o.t === 'vehicle' || o.t === 'soldier' || o.t === 'mg' && o.d.manned && (o.d.gwhen ?? 'begin') === 'begin') && (o.d.start ?? 'begin') === 'begin') {
      const c = L.find(q => q.a.t === 'spawn' && mine(o, q.a.a.u)); if (c) { R.set(o.id, { id: o.id, how: 'call', ev: c.ev }); continue }
      if (o.t === 'vehicle' && o.d.route && !stops.has(o.id) && !tagsOf(o.d).some(t => stops.has('#' + t))) { const g = L.find(q => q.a.t === 'vgo' && mine(o, q.a.a.v)); if (g) R.set(o.id, { id: o.id, how: 'drive', ev: g.ev }) }
    }
    if (o.t === 'relief' && !o.d.off && !offs.has(o.id)) { const c = L.find(q => q.a.t === 'relief' && q.a.a.o === o.id && q.a.a.on !== false); if (c) R.set(o.id, { id: o.id, how: 'on', ev: c.ev }) }
  }
  // one that an event calls stands at the start of its way as well, when another order tells it to leave
  const P = new Map(p.objs.map(o => [o.id, o])), halts = (o: Obj) => { const seen = new Set<string>(), Q = [String(o.d.route)]; while (Q.length) { const id = Q.pop()!, w = P.get(id); if (!w || seen.has(id)) continue; seen.add(id); if (JSON.stringify(w.d.acts ?? []).includes('"vstop"')) return true; for (const l of w.d.links ?? []) Q.push(l.to) } return false }
  const D = p.objs.flatMap((o): Held[] => { if (o.hidden || o.t !== 'vehicle' || !o.d.route || R.get(o.id)?.how === 'drive' || (o.d.start ?? 'begin') !== 'event' && R.get(o.id)?.how !== 'call' || stops.has(o.id) || tagsOf(o.d).some(t => stops.has('#' + t)) || halts(o)) return []; const g = L.find(q => q.a.t === 'vgo' && mine(o, q.a.a.v)); return g ? [{ id: o.id, how: 'drive', ev: g.ev }] : [] })
  return [...R.values(), ...D]
}
export function holdBack(p: Project): Project { const H = new Map<string, any>(); for (const h of heldBack(p)) H.set(h.id, { ...H.get(h.id), ...(h.how === 'call' ? { start: 'event' } : h.how === 'drive' ? { parked: true } : { off: true }) }); return H.size ? { ...p, objs: p.objs.map(o => H.has(o.id) ? { ...o, d: { ...o.d, ...H.get(o.id) } } : o) } : p }
