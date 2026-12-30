/** Which rings are to be seen now, and a way from a setting to its ring on the map. */
import { putScene, settle } from '../core/quick.ts'
import { ringNumber, ringsFor, setRing } from '../core/rings.ts'
import type { Ring } from '../core/rings.ts'
import type { Ev } from '../core/schema.ts'
import { edit, get, set, setEv } from './store.ts'
import type { State } from './store.ts'
let was: any[] = [], list: Ring[] = []
/** the open event counts only while the scenario can be seen */
export function ringsNow(s: State = get()): Ring[] {
  const ev = s.view === 'story' || s.pane ? s.ev : '', k = [s.p, s.sel, ev, s.scn?.id]
  if (k.some((x, i) => x !== was[i]) || !was.length) { was = k; list = ringsFor(s.p, { sel: s.sel, ev, scene: s.scn?.id }) }
  return list
}
/** the ring of a setting that is being looked at */
export const ringOf = (k: string, v: number, s: State = get()): Ring | undefined => { const L = ringsNow(s).filter(r => r.k === k && Math.abs(r.r - v * r.per) < .01), own = (r: Ring) => r.spot.in === (s.view === 'story' ? 'events' : 'objs'); return L.find(own) ?? L[0] }
export function showRing(r: Ring) {
  if (get().view !== 'map') set({ view: 'map', pane: true, tool: { k: 'select' } })
  let n = 0; const go = () => { const sc = (window as any).feScene; if (sc && !sc.stop && get().view === 'map') sc.frameRing(r); else if (n++ < 60) setTimeout(go, 50) }; setTimeout(go, 30)
}
/** the ring is pulled to another size */
export function pullRing(r: Ring, u: number) {
  const v = ringNumber(r, u), key = 'ring' + r.spot.way.join('.'), p = get().p
  if (r.spot.in === 'events') { const e = setRing(p, r.spot, v).events.find(q => q.id === r.spot.id) as Ev; if (e) setEv(e.id, { on: e.on, conds: e.conds, acts: e.acts }, key) }
  else if (r.spot.in === 'scenes') edit(p => { const q = setRing(p, r.spot, v); return settle(putScene(q, q.scenes!.find(x => x.id === r.spot.id)!)) }, key + r.spot.id)
  else edit(p => setRing(p, r.spot, v), key + r.spot.id)
}
