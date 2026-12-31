/** What a pack is, for the window that shows it and for the part that writes it */
import { setEnd } from './ending.ts'
import type { Act, Project } from './schema.ts'
export interface Pack { id: string; title: string; about?: string; /** played one after the other */ order: boolean; /** the files of the missions, in their order */ maps: string[]; /** map that follows the last one; empty: the credits */ end?: string; /** the player keeps his weapons between them */ keep?: boolean; /** the finished packages go along */ ready?: boolean; repo?: string }
export const newPack = (id: string, title: string): Pack => ({ id, title, order: true, maps: [] })
/** reads what came from a file; anything odd is left out */
export function readPack(v: any): Pack | null {
  if (!v || typeof v !== 'object' || !/^[\w-]{1,60}$/.test(String(v.id ?? ''))) return null; const s = (x: any, n: number) => typeof x === 'string' ? x.slice(0, n) : ''
  return { id: v.id, title: s(v.title, 80), about: s(v.about, 600), order: v.order !== false, maps: [...new Set<string>((Array.isArray(v.maps) ? v.maps : []).filter((q: any) => typeof q === 'string'))].slice(0, 40), end: /^\w{0,60}$/.test(v.end ?? '') ? v.end ?? '' : '', keep: v.keep === true, ready: v.ready === true, repo: s(v.repo, 80) }
}
/** the map that follows number i */
export const nextIn = (names: string[], i: number, end = '') => names[i + 1] ?? end
/** one mission with its follower. A step “Mission complete” that names a map outside the pack follows the order as well, one that branches inside it stays */
export function chained(p: Project, next: string, keep: boolean, names: string[] = []): Project {
  const q = setEnd(p, { next, keep: keep && !!next }), walk = (v: any): any => { if (Array.isArray(v)) { let ch = false; const o = v.map(x => { const y = walk(x); if (y !== x) ch = true; return y }); return ch ? o : v } if (!v || typeof v !== 'object') return v; const a = v as Act; if (a.t === 'win' && a.a?.map && !names.includes(a.a.map)) return { ...a, a: { ...a.a, map: '' } }; let ch = false; const o: any = {}; for (const [k, x] of Object.entries(v)) { o[k] = walk(x); if (o[k] !== x) ch = true } return ch ? o : v }
  return { ...q, events: walk(q.events), objs: walk(q.objs), ...(q.scenes ? { scenes: walk(q.scenes) } : {}) }
}
