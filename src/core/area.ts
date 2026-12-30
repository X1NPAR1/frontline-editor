/** Zones with a drawn outline. The corners are kept as shares of width and length, so the size handles stretch the shape too. */
import { LAKES } from './lake.ts'
import { simplify, smooth } from './lines.ts'
import type { Obj } from './schema.ts'
type XY = [number, number]
/** corners in units around the middle of the zone; null for a plain rectangle */
export const areaPts = (o: Obj): XY[] | null => Array.isArray(o.d.area) && o.d.area.length > 2 ? o.d.area.map((q: number[]) => [q[0] * o.d.w, q[1] * o.d.l] as XY) : null
/** the outline, always: counter clockwise */
export function outlineOf(o: Obj): XY[] { const P = areaPts(o) ?? [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(q => [q[0] * o.d.w, q[1] * o.d.l] as XY); return P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) < 0 ? [...P].reverse() : P }
export function inPoly(P: XY[], x: number, y: number) { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r } return r }
/** x and y on the map */
export function inArea(o: Obj, wx: number, wy: number) { const f = o.yaw * Math.PI / 180, dx = wx - o.p[0], dy = wy - o.p[1], x = dx * Math.cos(f) + dy * Math.sin(f), y = dy * Math.cos(f) - dx * Math.sin(f); if (Math.abs(x) > o.d.w / 2 || Math.abs(y) > o.d.l / 2) return false; const P = areaPts(o); return !P || inPoly(P, x, y) }
/** what the pen drew becomes place, size and outline; null when it is too small or no area at all */
export function areaOf(P: XY[]): { p: XY; w: number; l: number; area: XY[] } | null {
  const Q = P.length > 3 && Math.hypot(P[0][0] - P.at(-1)![0], P[0][1] - P.at(-1)![1]) < 6 ? P.slice(0, -1) : P; if (Q.length < 3) return null
  const xs = Q.map(q => q[0]), ys = Q.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, l = Math.max(...ys) - y0; if (w < 48 || l < 48) return null
  const c: XY = [Math.round(x0 + w / 2), Math.round(y0 + l / 2)], n = (v: number) => Math.round(v * 1e4) / 1e4
  return { p: c, w: Math.round(w), l: Math.round(l), area: Q.map(q => [n((q[0] - x0) / w - .5), n((q[1] - y0) / l - .5)] as XY) }
}
/** the kinds whose outline can be drawn or chosen */
export const SHAPED = new Set(['zone', 'battle', 'plants', 'coverzone', 'alarm'])
/** what a kind is without a chosen shape */
export const ownForm = (t: string) => t === 'plants' || t === 'alarm' ? 'round' : 'square'
/** the game asks for every corner again and again: a drawn outline keeps no more than it needs */
export function fewer(P: XY[], most = 36): XY[] { let Q = P; for (let tol = 6; Q.length > most && tol < 4000; tol *= 1.4) Q = simplify([...P, P[0]], tol).slice(0, -1); return Q.length > 2 ? Q : P }
const SQUARE: XY[] = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]
/** a ready shape as shares of width and length; letters keep sharp corners */
export function formArea(k: string): XY[] { const q = LAKES.find(x => x[0] === k); if (['l', 't', 'u'].includes(k) && q) return areaOf(q[2].map(v => [v[0] * 1000, v[1] * 1000]))!.area; return !q || k === 'square' ? SQUARE : areaOf(fewer(smooth(q[2].map(v => [v[0] * 1000, v[1] * 1000]), q[3], true, 60), 28))!.area }
/** the settings that give a thing this shape; its size stays */
export function formD(t: string, k: string, d: Record<string, any> = {}): Record<string, any> {
  const plain = k === ownForm(t) || t === 'plants' && k === 'square', c: Record<string, any> = { area: plain ? null : formArea(k) }
  if (t === 'plants') c.round = k === 'round'; if (t === 'alarm' && !plain) { c.w = d.w ?? 2 * (d.r ?? 1200); c.l = d.l ?? 2 * (d.r ?? 1200) } return c
}
/** the shape a thing has now; '' when it was drawn by hand */
export function formOf(o: Obj): string { if (!areaPts(o)) return o.t === 'plants' ? o.d.round ? 'round' : 'square' : ownForm(o.t); const a = JSON.stringify(o.d.area); return LAKES.find(q => JSON.stringify(formArea(q[0])) === a)?.[0] ?? '' }
/** the line around it as it is drawn on the map, around its middle */
export const edgePts = (o: Obj): XY[] => areaPts(o) ?? (o.t === 'plants' && o.d.round ? Array.from({ length: 48 }, (_, i) => [Math.cos(i / 24 * Math.PI) * o.d.w / 2, Math.sin(i / 24 * Math.PI) * o.d.l / 2] as XY) : SQUARE.map(q => [q[0] * o.d.w, q[1] * o.d.l] as XY))
const turned = (q: XY, yaw: number): XY => { const f = yaw * Math.PI / 180; return [q[0] * Math.cos(f) - q[1] * Math.sin(f), q[0] * Math.sin(f) + q[1] * Math.cos(f)] }
/** other corners, given around its middle: the middle and the size follow. null when too small */
export function reshape(o: Obj, L: XY[]): { p: Obj['p']; d: { w: number; l: number; area: XY[] } } | null { const R = areaOf(L); if (!R) return null; const m = turned(R.p, o.yaw); return { p: [Math.round((o.p[0] + m[0]) * 10) / 10, Math.round((o.p[1] + m[1]) * 10) / 10, o.p[2]], d: { w: R.w, l: R.l, area: R.area } } }
/** places on the map as places around the middle of the thing */
export const around = (o: Obj, P: XY[]): XY[] => P.map(q => turned([q[0] - o.p[0], q[1] - o.p[1]], -o.yaw))
/** how far a place around the middle is from the line around it */
export function toEdge(o: Obj, x: number, y: number): number { const P = edgePts(o); return Math.min(...P.map((a, i) => { const b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) })) }
