/** Water that fills a drawn outline: ponds, lakes, the sea. An outline is a closed line, its last point is its first. */
import { OUTLINES, nearest, simplify } from './lines.ts'
import type { XY } from './lines.ts'

type Way = { pts?: number[][]; fill?: boolean; closed?: boolean }
/** is the inside of this river full of water */
export const isLake = (o: { t: string; d: Way }) => o.t === 'river' && !!o.d.fill && (o.d.pts?.length ?? 0) > 2
/** do its ends belong together */
export const isRing = (o: { t: string; d: Way }) => o.t === 'river' && (!!o.d.fill || !!o.d.closed) && (o.d.pts?.length ?? 0) > 2
/** where the outline crosses a level, with the direction it crosses in */
const cuts = (P: XY[], y: number) => { const L: [number, number][] = []; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; if (a[1] > y !== b[1] > y) L.push([a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), b[1] > a[1] ? 1 : -1]) } return L.sort((a, b) => a[0] - b[0]) }
/** the wet stretches of one level; an outline that crosses itself is full everywhere */
export function spans(P: XY[], y: number): XY[] { const o: XY[] = []; let w = 0, from = 0; for (const [x, s] of cuts(P, y)) { if (!w) from = x; w += s; if (!w) o.push([from, x]) } return o }
export const inLake = (P: XY[], x: number, y: number) => spans(P, y).some(q => x > q[0] && x < q[1])
/** how far a place is from the water; less than nothing in it */
export const wetFar = (o: { t: string; d: any }, P: XY[]) => { const lake = isLake(o), half = lake ? 0 : o.d.w / 2; return (x: number, y: number) => { const d = nearest(x, y, P).d; return lake && inLake(P, x, y) ? -d : d - half } }

/** a little larger, so that the water reaches under its bank */
function wider(P: XY[], by: number): XY[] {
  const Q = P.slice(0, -1), n = Q.length; let area = 0; for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1] } const s = area < 0 ? -1 : 1
  const out = Q.map((p, i) => { const a = Q[(i + n - 1) % n], b = Q[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(u[0], u[1]) || 1, lv = Math.hypot(v[0], v[1]) || 1, x = u[1] / lu + v[1] / lv, y = -u[0] / lu - v[0] / lv, l = Math.hypot(x, y); if (l < .2) return p; const k = by * s * Math.min(2 / l, 1.8) / l; return [p[0] + x * k, p[1] + y * k] as XY })
  return [...out, out[0]]
}
/** The outline cut into four-sided pieces, each between two levels: [low, high, low left, low right, high left, high right]. */
export type Slab = [number, number, number, number, number, number]
export function slabs(P0: XY[], over = 0): Slab[] {
  if (P0.length < 4) return []
  const xs = P0.map(p => p[0]), ys = P0.map(p => p[1]), size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), tol = Math.max(3, Math.min(12, size / 300)), half = P0.length >> 1
  const thin = [...simplify(P0.slice(0, half + 1), tol), ...simplify(P0.slice(half), tol).slice(1)], grid = size > 2000 ? 16 : 8, r8 = (v: number) => Math.round(v / grid) * grid
  let P = (over ? wider(thin, over) : thin).map(p => [Math.round(p[0]), r8(p[1])] as XY); P = P.filter((p, i) => !i || p[0] !== P[i - 1][0] || p[1] !== P[i - 1][1]); if (P.length < 4) return []
  const Y = new Set(P.map(p => p[1]))
  // where the outline crosses itself a piece ends as well
  for (let i = 0; i + 1 < P.length; i++) for (let j = i + 2; j + 1 < P.length; j++) { const [a, b, c, d] = [P[i], P[i + 1], P[j], P[j + 1]], k = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (!k) continue; const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / k, u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / k; if (t > .001 && t < .999 && u > .001 && u < .999) Y.add(r8(a[1] + (b[1] - a[1]) * t)) }
  const L = [...Y].sort((a, b) => a - b), out: Slab[] = []
  for (let i = 0; i + 1 < L.length; i++) {
    const [y0, y1] = [L[i], L[i + 1]], e = Math.min(.01, (y1 - y0) / 4), A = spans(P, y0 + e), B = spans(P, y1 - e), M = spans(P, (y0 + y1) / 2)
    if (A.length === M.length && B.length === M.length) A.forEach((a, k) => { const q = [a[0], a[1], B[k][0], B[k][1]].map(Math.round); if (q[1] - q[0] < 2) q[1] = q[0] + 2; if (q[3] - q[2] < 2) q[3] = q[2] + 2; out.push([y0, y1, q[0], q[1], q[2], q[3]]) })
    else for (const m of M) out.push([y0, y1, Math.round(m[0]), Math.round(m[1]), Math.round(m[0]), Math.round(m[1])])
  }
  return out
}
/** the pieces as far as they lie on a square map; one that is cut off by its side ends straight there */
export function within(A: Slab[], H: number): Slab[] {
  const out: Slab[] = [], lim = (v: number) => Math.max(-H, Math.min(H, v))
  for (const [y0, y1, a, b, c, d] of A) {
    const at = (p: number, q: number, y: number) => p + (q - p) * (y - y0) / (y1 - y0), Y = new Set([Math.max(-H, y0), Math.min(H, y1)]); if (y1 <= -H || y0 >= H) continue
    for (const [p, q] of [[a, c], [b, d]]) for (const h of [-H, H]) if (p < h !== q < h) { const y = y0 + (y1 - y0) * (h - p) / (q - p); if (y > -H && y < H) Y.add(y) }
    const L = [...Y].sort((p, q) => p - q); for (let i = 0; i + 1 < L.length; i++) { const [p, q] = [L[i], L[i + 1]]; if (q - p < .5) continue; const k = [at(a, c, p), at(b, d, p), at(a, c, q), at(b, d, q)].map(lim); if (Math.max(k[1] - k[0], k[3] - k[2]) > .5) out.push([p, q, k[0], k[1], k[2], k[3]]) }
  }
  return out
}
/** ready shapes of a lake */
export const LAKES: [string, [string, string], [number, number][], number][] = [...['round', 'wild'].map(k => OUTLINES.find(q => q[0] === k)!), ['bean', ['Fasulye', 'Bean'], [[-1, -.2], [-.75, -.85], [-.1, -.8], [.35, -.95], [.95, -.6], [1, .2], [.7, .9], [.2, .85], [0, .35], [-.4, .3], [-.8, .45]], 100], ...['square', 'l', 't', 'u'].map(k => OUTLINES.find(q => q[0] === k)!)]
/** the points of a ready shape, around its middle */
export function lakePts(form: string, w: number, l: number): { pts: number[][]; bend: number } { const q = LAKES.find(x => x[0] === form) ?? LAKES[0]; return { pts: q[2].map(p => [Math.round(p[0] * w / 2), Math.round(p[1] * l / 2)]), bend: q[3] } }
/** how wide and long the drawn points reach, and their middle */
export function reachOf(P: number[][]) { const x = P.map(p => p[0]), y = P.map(p => p[1]), a = Math.min(...x), b = Math.max(...x), c = Math.min(...y), d = Math.max(...y); return { w: b - a, l: d - c, m: [(a + b) / 2, (c + d) / 2] as XY } }
/** what a click makes of a chosen water: a lake of that shape and size, or a stretch of stream or canal along its longer side */
export function putWater(d0: Record<string, any>): Record<string, any> {
  const { form, sw = 1024, sl = 1024, ...d } = d0; if (d.fill) return { ...d, w: d.w ?? 320, form: form ?? 'round', ...lakePts(form ?? 'round', sw, sl) }
  const long = Math.max(sw, sl), up = sl > sw, bow = d.bend ? long * .06 : 0, L = bow ? [[-.5, 0], [-.25, 1], [0, 0], [.25, -1], [.5, 0]] : [[-.5, 0], [.5, 0]]
  return { ...d, w: Math.max(64, Math.min(2400, Math.min(sw, sl))), pts: L.map(q => { const a = Math.round(q[0] * long), b = Math.round(q[1] * bow); return up ? [0 - b, a] : [a, b] }) }
}
/** the drawn points made wider or longer around their middle */
export function sized(P: number[][], w: number, l: number): number[][] { const R = reachOf(P), kx = w / (R.w || 1), ky = l / (R.l || 1); return P.map(p => [Math.round((R.m[0] + (p[0] - R.m[0]) * kx) * 10) / 10, Math.round((R.m[1] + (p[1] - R.m[1]) * ky) * 10) / 10, ...p.slice(2)]) }
