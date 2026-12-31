/** The waypoints in the scenario: a category of their own, and a page for what happens at one of them. */
import { useMemo, useState } from 'react'
import { EVENTS } from '../core/blocks.ts'
import { newEvent } from '../core/defaults.ts'
import { KINDS, onsOf } from '../core/schema.ts'
import type { Obj, Project } from '../core/schema.ts'
import { Acts, Sentence, objName } from './fields.tsx'
import { Icon } from './icons.tsx'
import { edit, get, set, setD, useS, useT } from './store.ts'

const isPoint = (o: Obj) => (o.t === 'wp' || o.t === 'vwp') && !o.stock
/** a waypoint in the place where the id of an open event is kept */
export const pointOf = (p: Project, ev: string): Obj | undefined => ev?.[0] === '@' ? p.objs.find(o => o.id === ev.slice(1) && isPoint(o)) : undefined
const waits = (p: Project, id: string) => p.events.filter(e => onsOf(e).some(o => o.t === 'arrive' && o.a.w === id))
const jobs = (o: Obj) => (o.d.acts ?? []).filter((a: any) => !a.off).length
export function WayCat({ on, open }: { on: string; open: (id: string) => void }) {
  const t = useT(), p = useS(s => s.p), [shut, ss] = useState(true), [all, sa] = useState(false), L = useMemo(() => p.objs.filter(isPoint), [p.objs]), busy = L.filter(o => jobs(o) || waits(p, o.id).length || '@' + o.id === on), idle = L.filter(o => !busy.includes(o)), here = pointOf(p, on)
  if (!L.length) return null
  const row = (o: Obj) => { const n = jobs(o), w = waits(p, o.id).length; return <button key={o.id} className={'evi' + ('@' + o.id === on ? ' on' : '')} onClick={() => open('@' + o.id)}><b>{objName(o)}</b><small>{n ? t(o.t === 'vwp' ? ['Buraya gelen araç iş yapar', 'A vehicle that gets here has something to do'] : ['Buraya gelen asker iş yapar', 'A soldier who gets here has something to do']) : w ? t([`${w} olay buraya varılmasını bekliyor`, `${w} ${w === 1 ? 'event waits' : 'events wait'} for somebody to get here`]) : t(['Henüz bir iş yok', 'Nothing happens here yet'])}</small><em>{n}</em></button> }
  return <section className={'evc ways' + (shut ? ' shut' : '')}><header><button className={'ct' + (shut && here ? ' here' : '')} aria-expanded={!shut} onClick={() => ss(!shut)}><Icon n={shut ? 'folder' : 'open'} s={16} /><b>{t(['Yol noktaları', 'Waypoints'])}</b><em>{L.length}</em></button></header>
    {!shut && <>{busy.map(row)}{idle.length > 0 && <button className="more" aria-expanded={all} onClick={() => sa(!all)}><Icon n={all ? 'up' : 'down'} s={14} />{t(all ? ['İşi olmayanları gizle', 'Hide those with nothing to do'] : [`İşi olmayan ${idle.length} nokta`, `${idle.length} with nothing to do`])}</button>}{all && idle.map(row)}</>}</section>
}
export function WayEdit({ o }: { o: Obj }) {
  const t = useT(), p = useS(s => s.p), W = waits(p, o.id), veh = o.t === 'vwp'
  const more = () => { const q = { ...get().p }, n = newEvent(q, 'arrive', { u: '', w: o.id }, t([`${objName(o)}: varınca`, `${objName(o)}: reached`])); n.y = Math.max(0, ...q.events.map(z => z.y + 260)); edit(z => ({ ...z, next: q.next, events: [...z.events, n] })); set({ ev: n.id }) }
  return <div className="eved scroll"><div className="top"><input className="nm" value={o.name} aria-label={t(['Noktanın adı', 'Name of the point'])} placeholder={objName(o)} onChange={e => edit(q => ({ ...q, objs: q.objs.map(z => z.id === o.id ? { ...z, name: e.target.value } : z) }), 'wpname' + o.id)} /><button className="btn s" onClick={() => set({ view: 'map', sel: [o.id] })}><Icon n="map" s={15} />{t(['Haritada göster', 'Show on the map'])}</button></div>
    <section className="stepbox do"><h3>{t(veh ? ['Buraya gelen araç şunları yapsın', 'A vehicle that gets here does this'] : ['Buraya gelen asker şunları yapsın', 'A soldier who gets here does this'])}</h3><Acts list={o.d.acts ?? []} on={(l, k) => setD([o.id], { acts: l }, k)} /></section>
    
    <section className="stepbox"><h3>{t(['Buraya varılınca başlayan olaylar', 'Events that start when somebody gets here'])}</h3>{W.map(e => <button key={e.id} className="evi" onClick={() => set({ ev: e.id })}><b>{e.name || t(EVENTS.arrive.l)}</b><small><Sentence b={EVENTS.arrive} a={e.on.a} /></small></button>)}<button className="btn s" onClick={more}><Icon n="plus" s={15} />{t(['Buraya varınca yeni olay', 'New event for this point'])}</button></section></div>
}
