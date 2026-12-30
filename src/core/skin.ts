/** The look of single storeys and sides of a building, chosen by the user, and the side of it that stands in the earth.
 *  Outside: `f0` a storey, `f0s2` one side of it, `gable` the pointed ends; an extension has an `a` before it.
 *  Inside: `iw`, `if`, `ic` wall, floor and ceiling of all rooms, `iw1` those of one storey. */
import { zOf } from './storey.ts'
import type { L, Obj } from './schema.ts'
export type Skin = Record<string, string>
export const TIMBER = 'normandy/walls/plaster@tudorwall1b', RUBBLE = 'normandy/walls/rock@ext_stonewall1a'
export const outOf = (o: Obj, pre: string, f: number, s: number, kit: string): string => { const k: Skin = o.d.skin ?? {}; return k[`${pre}f${f}s${s}`] || k[`${pre}f${f}`] || kit }
/** pointed ends look like the storey under them until something is chosen */
export const gableOf = (o: Obj, pre: string, top: number, s: number, kit: string): string => o.d.skin?.[pre + 'gable'] || outOf(o, pre, top, s, kit)
export const inOf = (o: Obj, what: 'iw' | 'if' | 'ic', f: number): string => o.d.skin?.[what + f] || o.d.skin?.[what] || ''
export const isStone = (sh: string): boolean => /rock@|brick@|stone/.test(sh)
export const isTimber = (sh: string): boolean => /tudor|wood@/.test(sh)
/** whole looks for a click: ground floor, upper floors, pointed ends */
export const MIXES: { id: string; l: L; low: string; up: string; gable?: string }[] = [
  { id: 'timber', l: ['Altı taş, üstü ahşap iskelet', 'Stone below, timber frame above'], low: RUBBLE, up: TIMBER },
  { id: 'boards', l: ['Altı taş, üstü tahta', 'Stone below, boards above'], low: RUBBLE, up: 'russia/walls/wood@shackwall1wtorn' },
  { id: 'wash', l: ['Altı taş, üstü badana', 'Stone below, whitewash above'], low: 'normandy/walls/rock@normndy_extvillage1', up: 'normandy/walls/concrete@dirtywhite_wallwthrd' },
  { id: 'brick', l: ['Altı tuğla, üstü ahşap iskelet', 'Brick below, timber frame above'], low: 'normandy/walls/brick@redbrick1', up: TIMBER },
  { id: 'gable', l: ['Taş ev, çatı üçgeni ahşap', 'Stone house, boarded gables'], low: RUBBLE, up: RUBBLE, gable: 'russia/walls/wood@shackwall1wtorn' },
]
/** puts a mix on the building; whatever was chosen for the inside stays */
export function mixed(o: Obj, id: string): Skin { const m = MIXES.find(q => q.id === id), S: Skin = Object.fromEntries(Object.entries((o.d.skin ?? {}) as Skin).filter(([k]) => /^i[wfc]/.test(k))); if (m) { for (let f = 0; f < o.d.fl; f++) S['f' + f] = f ? m.up : m.low; if (o.d.annex?.w) for (let f = 0; f < o.d.annex.fl; f++) S['af' + f] = m.low; S.gable = m.gable ?? (o.d.fl > 1 ? m.up : m.up) } return S }
/** Which side stands in the earth. Side 0 is the front, 1 right, 2 back, 3 left. */
export const SINKS: [string, L][] = [['', ['Hiçbir yanı', 'No side']], ['2', ['Arkası', 'The back']], ['0', ['Önü', 'The front']], ['1', ['Sağı', 'The right']], ['3', ['Solu', 'The left']]]
export interface Sink { s: number; h: number; run: number }
export const sinkOf = (o: Obj): Sink | null => { const s = o.d.sink; if (o.t !== 'house' || s === undefined || s === null || s === '' || o.d.style === 'concrete' || o.d.style === 'field') return null; const h = Math.min(+(o.d.sinkh ?? 136), zOf(o, o.d.fl)); return h > 8 ? { s: +s, h, run: Math.max(96, +(o.d.sinkrun ?? 320)) } : null }
/** Height of the earth at a place beside the house, before it runs out into the land. Along the sides it falls from the buried side to the other one. */
export function sinkAt(q: Sink, x: number, y: number, w: number, l: number): number { const n = q.s === 0 ? -y / (l / 2) : q.s === 1 ? x / (w / 2) : q.s === 2 ? y / (l / 2) : -x / (w / 2), t = Math.max(0, Math.min(1, (n + .55) / 1.35)); return q.h * t * t * (3 - 2 * t) }
/** earth in front of a part of the outer wall */
export function buried(o: Obj, x: number, y: number): number { const q = sinkOf(o); return q ? sinkAt(q, x, y, o.d.w, o.d.l) : 0 }
