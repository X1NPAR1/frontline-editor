/** Things of one sort: the same model, the same house, the same kind of soldier. One click chooses all of them. */
import { sameCut } from './cut.ts'
import { KINDS, type Obj } from './schema.ts'
/** the setting that says what a thing is */
const WHAT: Record<string, string[]> = { prop: ['model'], building: ['b'], vehicle: ['veh'], soldier: ['ai'], live: ['scn'], wall: ['line'], block: ['shape', 'tex'], flak: ['gun'], mg: ['gun'], item: ['item'], window: ['pane'], horn: ['look'], camp: ['look'], climb: ['how'], gate: ['look'], road: ['mid'] }
export function alike(a: Obj, b: Obj): boolean {
  if (a === b) return true; if (a.t !== b.t) return false; if (a.t === 'cut') return sameCut(a, b); if (a.t === 'ent') return a.d.keys0?.classname === b.d.keys0?.classname && a.d.keys0?.model === b.d.keys0?.model
  return (WHAT[a.t] ?? []).every(k => { const f = KINDS[a.t].fields.find(q => q.k === k), v = (o: Obj) => JSON.stringify(o.d[k] ?? f?.def ?? ''); return v(a) === v(b) })
}
/** all things on the map of the same sort as one of the chosen ones; locked ones stay out */
export const allAlike = (objs: Obj[], ids: string[]) => { const S = objs.filter(o => ids.includes(o.id)); return objs.filter(o => o.t !== 'player' && (ids.includes(o.id) || !o.locked && !o.hidden && S.some(s => alike(s, o)))).map(o => o.id) }
