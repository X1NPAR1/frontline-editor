/** Objectives by name. The game counts them with a number from 1 to 15; the author may give each one a name and choose it by that. */
import { ACTS, CONDS, EVENTS } from './blocks.ts'
import { onsOf, KINDS } from './schema.ts'
import type { Act, Field, Project } from './schema.ts'
export interface Goal { n: number; /** what the player reads */ text: string; /** what the author calls it */ name: string }
/** every place in the project where an objective number stands: the settings it belongs to and their description */
function places(p: Pick<Project, 'events' | 'objs' | 'scenes'>, see: (a: Record<string, any>, f: Field) => void, /** also steps that are switched off */ off = false) {
  const all = (fs: Field[] | undefined, a: Record<string, any>) => { for (const f of fs ?? []) { if (f.f === 'objn') see(a, f); else if (f.f === 'acts' && Array.isArray(a?.[f.k])) acts(a[f.k]) } }
  const acts = (l: Act[]) => l?.forEach(a => { if (a.off && !off) return; all(ACTS[a.t]?.f, a.a) })
  for (const e of p.events) { onsOf(e).forEach(o => all(EVENTS[o.t]?.f, o.a)); e.conds.forEach(c => all(CONDS[c.t]?.f, c.a)); acts(e.acts) }
  for (const o of p.objs) all(KINDS[o.t]?.fields, o.d)
  for (const s of p.scenes ?? []) { all(EVENTS[s.when.t]?.f, s.when.a ?? {}); s.need?.forEach(c => all(CONDS[c.t]?.f, c.a)); acts(s.steps as Act[]) }
}
/** every objective the project gives, also inside other actions */
export function objectives(p: Pick<Project, 'events' | 'objs' | 'scenes'>, off = false): Goal[] {
  const o = new Map<number, Goal>()
  places(p, (a, f) => { const n = Number(a?.[f.k] ?? f.def); if (!f.give || !(n > 0)) return; const q = o.get(n), text = String((f.k === 'jn' ? a.jt : a.text) ?? ''), name = String(a.nm ?? '').trim(); if (!q) o.set(n, { n, text, name }); else { if (!q.name && name) q.name = name; if (!q.text && text) q.text = text } }, off)
  return [...o.values()].sort((a, b) => a.n - b.n)
}
const short = (s: string) => { const q = s.replace(/\s+/g, ' ').trim(); return q.length > 40 ? q.slice(0, 38).trimEnd() + '…' : q }
/** "Clear the house (#2)"; without a name the text of the objective stands for it */
export const objLabel = (g: Goal[], n: number) => { const q = g.find(x => x.n === n), s = short(q?.name || q?.text || ''); return s ? `${s} (#${n})` : `#${n}` }
/** the words of an objective next to its number */
export const goalWords = (g?: Goal) => short(g?.name || g?.text || '')
/** the lowest number no objective has yet; 0 when all 15 are taken. A step that is switched off keeps its number. */
export const freeObjective = (p: Project, also: number[] = []) => { const u = new Set([...objectives(p, true).map(q => q.n), ...also]); for (let n = 1; n <= 15; n++) if (!u.has(n)) return n; return 0 }
/** a new or copied part of the mission: its objectives take free numbers, and what it says about them goes along. `full`: no number was left */
export function ownNumbers<T extends { events?: Project['events']; objs?: Project['objs']; acts?: Act[] }>(p: Project, x: T): { x: T; full: boolean } {
  const c = structuredClone(x), q = { events: [...(c.events ?? []), ...(c.acts ? [{ on: { t: '', a: {} }, conds: [], acts: c.acts } as any] : [])], objs: c.objs ?? [], scenes: [] }
  const used = objectives(p, true).map(g => g.n), mine = objectives(q, true).map(g => g.n), to = new Map<number, number>(); let full = false
  for (const n of mine) if (used.includes(n)) { const k = freeObjective(p, [...mine, ...to.values()]); if (k) to.set(n, k); else full = true }
  if (to.size) places(q, (a, f) => { const k = to.get(Number(a[f.k] ?? f.def)); if (k) a[f.k] = k }, true)
  return { x: c, full }
}
/** called after an objective got another number: whatever speaks of the old one goes along, unless the old one is still given or the new one was taken */
export function renumber(p: Project, from: number, to: number): Project {
  if (from === to || !(from > 0) || !(to > 0)) return p
  const q = structuredClone(p); let old = 0, now = 0, hit = 0
  places(q, (a, f) => { const n = Number(a[f.k] ?? f.def); if (f.give && n === from) old++; if (f.give && n === to) now++ }); if (old || now !== 1) return p
  places(q, (a, f) => { if (!f.give && Number(a[f.k] ?? f.def) === from) { a[f.k] = to; hit++ } }); return hit ? q : p
}
