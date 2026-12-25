/** Zones with a drawn outline. The corners are kept as shares of width and length, so the size handles stretch the shape too. */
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
