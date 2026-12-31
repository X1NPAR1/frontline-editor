/** Which events have to do with a thing on the map, and which things an event is about. */
import { onsOf, tagsOf } from './schema.ts'
import type { Ev, Obj, Project } from './schema.ts'
/** every text in the settings of an event */
function* words(v: unknown): Generator<string> { if (typeof v === 'string') yield v; else if (Array.isArray(v)) for (const q of v) yield* words(q); else if (v && typeof v === 'object') for (const q of Object.values(v)) yield* words(q) }
const said = (e: Ev) => new Set([...words([onsOf(e).map(o => o.a), e.conds.map(c => c.a), e.acts.map(a => a.a), (e as { host?: unknown }).host])])
const named = (W: Set<string>, o: Obj) => W.has(o.id) || tagsOf(o.d).some(g => W.has('#' + g))
/** the things an event is about, in the order of the map */
export const thingsOf = (p: Project, e: Ev): string[] => { const W = said(e); return p.objs.filter(o => named(W, o)).map(o => o.id) }
/** the events that speak of one of these things or of their group */
export function eventsOf(p: Project, ids: string[]): Set<string> { const L = p.objs.filter(o => ids.includes(o.id)); return new Set(L.length ? p.events.filter(e => { const W = said(e); return L.some(o => named(W, o)) }).map(e => e.id) : []) }
