/** Categories of the event list. They only tidy the list: the game never sees them. */
import { EVSLOTS, slotsOf } from './owned.ts'
import type { Ev, Obj, Project } from './schema.ts'
export interface EvCat { id: string; name: string; /** folded in the list */ shut?: boolean }
export interface Row { e: Ev; d: number }
/** what moves as one piece: an event with everything tied to it, or a thing with all its own events */
export interface Block { key: string; o?: Obj; rows: Row[]; cat: string }
/** the blocks of the list; an event that belongs to a deleted thing stands alone */
export function blocksOf(p: Project): Block[] {
  const kids = new Map<string, Ev[]>(), cats = new Set((p.evcats ?? []).map(c => c.id)), seen = new Set<string>(), out: Block[] = []
  for (const e of p.events) if (e.host) kids.set(e.host.o, [...(kids.get(e.host.o) ?? []), e])
  const inTurn = (l: Ev[], k: string[]) => { const n = (e: Ev) => { const i = k.indexOf(e.host!.k); return i < 0 ? 99 : i }; return [...l].sort((a, b) => n(a) - n(b)) }
  const walk = (e: Ev, d: number, r: Row[]) => { if (seen.has(e.id)) return; seen.add(e.id); r.push({ e, d }); for (const k of inTurn(kids.get(e.id) ?? [], EVSLOTS.map(s => s.k))) walk(k, d + 1, r) }
  const add = (key: string, rows: Row[], o?: Obj) => { if (!rows.length) return; const g = rows.find(r => r.e.group && cats.has(r.e.group))?.e.group; out.push({ key, rows, o, cat: g ?? '' }) }
  for (const e of p.events) if (!e.host) { const r: Row[] = []; walk(e, 0, r); add(e.id, r) }
  for (const o of p.objs) if (kids.has(o.id)) { const r: Row[] = []; for (const e of inTurn(kids.get(o.id)!, slotsOf(o).map(s => s.k))) walk(e, 1, r); add('@' + o.id, r, o) }
  for (const e of p.events) if (!seen.has(e.id)) { const r: Row[] = []; walk(e, 0, r); add(e.id, r) }
  const at = new Map(p.events.map((e, i) => [e.id, i])), first = (b: Block) => Math.min(...b.rows.map(r => at.get(r.e.id)!)); return p.evcats?.length ? out.sort((a, b) => first(a) - first(b)) : out
}
/** puts a block into a category ('' = none), in front of another block or at the end */
export function moveBlock(p: Project, key: string, cat: string, before = ''): Project {
  const B = blocksOf(p), b = B.find(q => q.key === key); if (!b || before === key) return p
  const mine = new Set(b.rows.map(r => r.e.id)), put = p.events.filter(e => mine.has(e.id)).map(e => { const { group: _g, ...x } = e; return cat ? { ...x, group: cat } : x }), rest = p.events.filter(e => !mine.has(e.id))
  const to = B.find(q => q.key === before); let at = to ? Math.min(...to.rows.map(r => rest.findIndex(e => e.id === r.e.id))) : -1
  if (at < 0) { const last = B.filter(q => q !== b && q.cat === cat).at(-1); at = last ? Math.max(...last.rows.map(r => rest.findIndex(e => e.id === r.e.id))) + 1 : rest.length }
  return { ...p, events: [...rest.slice(0, at), ...put, ...rest.slice(at)] }
}
export const addCat = (p: Project, name: string): [Project, string] => { const id = 'c' + p.next; return [{ ...p, next: p.next + 1, evcats: [...(p.evcats ?? []), { id, name }] }, id] }
export const setCat = (p: Project, id: string, c: Partial<EvCat>): Project => ({ ...p, evcats: p.evcats?.map(q => q.id === id ? { ...q, ...c } : q) })
/** the events stay, without a category */
export const dropCat = (p: Project, id: string): Project => ({ ...p, evcats: p.evcats?.filter(c => c.id !== id), events: p.events.map(e => { if (e.group !== id) return e; const { group: _g, ...x } = e; return x }) })
export function moveCat(p: Project, id: string, before: string): Project { const c = p.evcats?.find(q => q.id === id); if (!c || id === before) return p; const l = p.evcats!.filter(q => q !== c), i = l.findIndex(q => q.id === before); l.splice(i < 0 ? l.length : i, 0, c); return { ...p, evcats: l } }
