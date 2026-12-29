/** Doors one by one: what each of them does, doorways that are still empty, and a door of its own that stands anywhere. */
import { DOORS, buildHouse, doorsOf, hang, kit, pitOf } from './house.ts'
import { cellarOf, setCellar } from './cellar.ts'
import { LIDKEY, lidState } from './hatch.ts'
import type { Door, House } from './house.ts'
import { box, type Brush, type V3 } from './mapfile.ts'
import type { L, Obj, Project } from './schema.ts'

/** the two questions every door answers: may the player open it, does it break when shot or blown up */
export const opens = (k: string) => k === 'open' || k === 'both' || k === 'kick'
export const breaks = (k: string) => k === 'break' || k === 'both'
export const kindFor = (open: boolean, brk: boolean) => open ? brk ? 'both' : 'open' : brk ? 'break' : 'locked'
/** a double door is set as one: its two leaves share the key without the last letter */
export const bare = (key: string) => key.replace(/[lr]$/, '')
export interface DoorInfo { key: string; l: L; kind: string; /** a doorway without a door */ gap: boolean; /** the hatch of a cellar and what it does (LIDS) */ lid?: string; /** stands open at the start */ up?: boolean }
/** the settings of one door; those of a cellar lie with the cellar */
const setOf = (o: Obj, key: string) => /^bi-/.test(key) ? { d: cellarOf(o, pitOf(o)).d, k: bare(key).slice(1) } : { d: o.d, k: bare(key) }
export const startsOpen = (o: Obj, key: string): boolean => { const { d, k } = setOf(o, key); return !!(d.dset?.[k]?.dup ?? d.dup) }
/** one door stands open or is shut when the mission begins */
export function putUp(p: Project, id: string, key: string, dup: boolean): Project {
  return { ...p, objs: p.objs.map(o => { if (o.id !== id) return o; if (o.t === 'door' || o.t === 'gate') return { ...o, d: { ...o.d, dup } }; const { d, k } = setOf(o, key), dset = { ...(d.dset ?? {}), [k]: { ...(d.dset?.[k] ?? {}), dup } }; return /^bi-/.test(key) ? setCellar(o, pitOf(o), { dset }) : { ...o, d: { ...o.d, dset } } }) }
}
/** every door and every empty doorway of a thing; `n`: how many doors a ready building has */
export function listDoors(o: Obj, n = 0): DoorInfo[] {
  if (o.t === 'door') return [{ key: '', l: ['Kapı', 'Door'], kind: o.d.dkind ?? 'open', gap: false, up: !!o.d.dup }]
  if (o.t === 'gate') return (o.d.dkind ?? 'open') === 'none' ? [] : [{ key: '', l: ['Demir kapı', 'Iron gate'], kind: o.d.dkind ?? 'open', gap: false, up: !!o.d.dup }]
  if (o.t === 'building') return Array.from({ length: n }, (_, i) => { const kind = o.d.dset?.[i]?.kind || o.d.dkind || 'open'; return { key: String(i), l: [`${i + 1}. kapı`, `Door ${i + 1}`] as L, kind, gap: kind === 'none', up: startsOpen(o, String(i)) } })
  if (o.t !== 'house') return []
  const seen = new Set<string>(), R: DoorInfo[] = []; for (const d of doorsOf(o)) { const key = bare(d.key); if (seen.has(key)) continue; seen.add(key); R.push({ key, l: d.key === key ? d.l : [d.l[0].replace(/ s(ol|ağ) kanat$/, ''), d.l[1].replace(/ (left|right) leaf$/, '')], kind: d.kind, gap: !!d.gap, ...(key === LIDKEY ? { lid: lidState(o.d) } : {}) }) } return R.map(q => ({ ...q, up: startsOpen(o, q.key) }))
}
/** the project with one door changed; '' as kind: as the whole building */
export function putDoor(p: Project, id: string, key: string, kind: string): Project {
  if (key === LIDKEY) return { ...p, objs: p.objs.map(o => o.id === id ? { ...o, d: { ...o.d, bodlid: kind === 'open' ? 'f' : ['locked', 'break'].includes(kind) ? 'shut' : kind } } : o) }
  // a door of the cellar belongs to the cellar
  if (/^bi-/.test(key)) return { ...p, objs: p.objs.map(o => { if (o.id !== id) return o; const pit = pitOf(o), k = bare(key).slice(1), D = cellarOf(o, pit).d.dset ?? {}; return setCellar(o, pit, { dset: { ...D, [k]: { ...(D[k] ?? {}), kind } } }) }) }
  return { ...p, objs: p.objs.map(o => o.id !== id ? o : o.t === 'door' || o.t === 'gate' ? { ...o, d: { ...o.d, dkind: kind } } : { ...o, d: { ...o.d, dset: { ...(o.d.dset ?? {}), [bare(key)]: { ...(o.d.dset?.[bare(key)] ?? {}), kind } } } }) }
}
/** the kind a new door in an empty doorway gets: that of the building, unless the building has none */
export const freshKind = (o?: Obj) => { const k = o?.d.dkind; return !k || k === 'none' || k === 'blocked' ? 'open' : k as string }
export const kindName = (k: string): L => DOORS.find(q => q[0] === k)?.[1] ?? ['Önü enkazla kapalı', 'Blocked by rubble']
/** a door that stands by itself: its leaf lies along x, the hinge on the left */
export function freeDoor(o: Obj): Door {
  const w = Math.max(24, o.d.w ?? 52) / 2, h = Math.max(40, o.d.h ?? 100), b: Brush = box(-w - .4, -1.5, .2, w + .4, 1.5, h + .4, o.d.look || kit('stone').door); b.fit = [2 * w, h]; const f = o.d.flip; hang(b, [f ? w - 1 : 1 - w, 0, 50])
  return { key: '', prims: [b], hinge: [f ? w - 1 : 1 - w, 0, 50], mid: [0, 0, 0], leaf: f ? 180 : 0, kind: o.d.dkind ?? 'open', size: [[-w - 1, -14, 0], [w + 1, 14, h]] }
}
/** doors and empty doorways of a house with their boxes */
export function doorBoxes(o: Obj): { key: string; a: V3; b: V3; gap: boolean }[] { const h: House = buildHouse(o); return [...h.doors.filter(d => d.kind !== 'blocked').map(d => ({ key: d.key, a: d.size[0], b: d.size[1], gap: false })), ...h.gaps.map(d => ({ key: d.key, a: d.size[0], b: d.size[1], gap: true }))] }
