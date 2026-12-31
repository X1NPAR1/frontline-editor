/** What a click means when several things lie under the pointer. Knows nothing of the screen, so it can be tested. */
import type { Obj } from '../core/schema.ts'
/** things that only move with their arrows or the Move button */
export const BIG = new Set(['house', 'building', 'rubble', 'char', 'block', 'wall', 'road', 'river', 'bridge', 'water', 'plants', 'zone', 'battle', 'border', 'edge', 'alarm', 'part', 'cut', 'door', 'gate', 'coverzone', 'mount', 'trench'])
/** areas: only their outline and their name can be clicked, never what lies in them */
export const AREA = new Set(['plants', 'zone', 'battle'])
const SOLID = new Set(['house', 'building', 'rubble', 'block', 'wall', 'bridge']), FLAT = new Set(['char', 'road', 'river', 'water', 'border', 'edge', 'mount', 'trench'])
export const isBig = (o: Obj) => BIG.has(o.t)
export interface Hit {
  id: string; t: string; /** distance from the eye */ d: number
  /** body: the thing itself; near: beside a small thing; edge: outline of an area; label: its name */
  via: 'body' | 'near' | 'edge' | 'label'
  /** the building it stands in */ host?: string
  /** trees and bushes: one looks through them */ soft?: boolean
  locked?: boolean
  /** near: how many pixels beside it */ px?: number
}
const small = (h: Hit) => !SOLID.has(h.t) && !FLAT.has(h.t) && !AREA.has(h.t) && !['prop', 'part'].includes(h.t)
/** `pick`: what clicks reach, best first. `rest`: also there, but only by name from the menu. `wall`: where the original map itself is hit. */
export function order(H: Hit[], o: { wall?: number; inside?: string } = {}): { pick: string[]; rest: string[] } {
  const free = H.filter(h => !h.locked && (!o.inside || h.host === o.inside && h.id !== o.inside)), first = free.filter(h => h.via === 'body' && SOLID.has(h.t)).sort((a, b) => a.d - b.d)[0], wall = o.wall ?? 1e9, front = Math.min(first?.d ?? 1e9, wall), world = wall < (first?.d ?? 1e9)
  const rank = (h: Hit): number => {
    const seen = h.d <= front + 14, own = !world && !!first && h.host === first.id
    if (h.via === 'label') return 1
    if (small(h)) return seen ? h.via === 'body' ? 0 : .5 + (h.px ?? 0) / 1000 : own || h.d - front < (world ? 320 : 160) ? 3 : 9
    if (AREA.has(h.t)) return h.via === 'edge' && seen ? 4.5 : 9
    if (FLAT.has(h.t)) return seen ? 7 : 9
    if (SOLID.has(h.t)) return world && !seen ? 9 : 5
    return seen ? h.soft ? 4 : 2 : own ? 6 : 9
  }
  const L = free.map(h => ({ id: h.id, r: rank(h), d: h.d })).sort((a, b) => a.r - b.r || a.d - b.d), pick: string[] = [], rest: string[] = []
  for (const x of L) if (x.r < 9 && !pick.includes(x.id)) pick.push(x.id)
  for (const x of [...H].sort((a, b) => a.d - b.d)) if (!pick.includes(x.id) && !rest.includes(x.id)) rest.push(x.id)
  return { pick, rest }
}
/** a second click on the same place goes on to the next thing there */
export const next = (ids: string[], sel: string) => { const i = ids.indexOf(sel); return ids.length ? ids[(i + 1) % ids.length] : '' }
/** may a drag on the body move it? */
export const drags = (o: Obj, sel: string[]) => !o.locked && sel.includes(o.id) && (!isBig(o) || sel.length > 1)
/** is the pointer on the outline of a rectangle or an ellipse? x, y from its middle */
export function onEdge(x: number, y: number, w: number, l: number, round: boolean, tol: number) {
  if (round) { const a = w / 2, b = l / 2, q = Math.hypot(x / a, y / b) || 1e-6; return Math.abs(Math.hypot(x, y) * (1 - 1 / q)) < tol }
  const dx = Math.abs(x) - w / 2, dy = Math.abs(y) - l / 2; return dx < tol && dy < tol && Math.max(dx, dy) > -Math.min(tol, w / 5, l / 5)
}
/** the map is a sheet of squares, 26 metres wide: letters from west to east, numbers from north to south */
export const SQ = 1024, letters = (i: number) => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + i % 26)
export const squareOf = (x: number, y: number, half: number) => Math.abs(x) > half || Math.abs(y) > half ? '' : letters(Math.min(Math.ceil(2 * half / SQ) - 1, Math.floor((x + half) / SQ))) + (Math.min(Math.ceil(2 * half / SQ) - 1, Math.floor((half - y) / SQ)) + 1)
