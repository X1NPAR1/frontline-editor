/** the soldier types of the game by country and branch */
import type { L } from './schema.ts'
export interface Nation { id: string; team: 'allies' | 'axis'; l: L; rx: RegExp }
export const NATIONS: Nation[] = [
  { id: 'us', team: 'allies', l: ['Amerikan', 'American'], rx: /^ally_airborne/ },
  { id: 'uk', team: 'allies', l: ['İngiliz', 'British'], rx: /^ally_(british|disguised)/ },
  { id: 'su', team: 'allies', l: ['Sovyet', 'Soviet'], rx: /^ally_russian/ },
  { id: 'wehr', team: 'axis', l: ['Wehrmacht (piyade)', 'Wehrmacht (infantry)'], rx: /^axis_(snow_)?wehrmacht/ },
  { id: 'waffen', team: 'axis', l: ['Waffen', 'Waffen'], rx: /^axis_(snow_)?waffen/ },
  { id: 'fall', team: 'axis', l: ['Paraşütçü', 'Paratroopers'], rx: /^axis_fallschirm/ },
  { id: 'navy', team: 'axis', l: ['Denizci', 'Navy'], rx: /^axis_kriegsmarine/ },
  { id: 'crew', team: 'axis', l: ['Tankçı', 'Tank crew'], rx: /^axis_tankcrew/ },
]
export const nationOf = (id: string) => NATIONS.find(n => n.rx.test(id))?.id ?? 'other'
/** the types of one side in their groups, summer uniforms first, then the winter ones; nothing is left out */
export function byNation<T extends { id: string }>(l: T[], team: string): { n: Nation; l: T[] }[] {
  const snow = (q: T) => /snow/.test(q.id) ? 1 : 0, G = NATIONS.filter(n => n.team === team).map(n => ({ n, l: l.filter(q => n.rx.test(q.id)).sort((a, b) => snow(a) - snow(b)) })), rest = l.filter(q => nationOf(q.id) === 'other')
  return [...G, { n: { id: 'other', team: team as any, l: ['Öbürleri', 'Others'] as L, rx: /$^/ }, l: rest }].filter(g => g.l.length)
}
