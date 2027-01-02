/** Lines drawn with a few points: smooth bends, length, ready shapes, joints between roads. A point is [x, y] or [x, y, 1] for a sharp corner. */
export type XY = [number, number]
export type Pt = number[]
const len = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1])
export const lineLen = (P: Pt[], closed = false) => P.slice(1).reduce((s, q, i) => s + len(P[i], q), 0) + (closed && P.length > 2 ? len(P[P.length - 1], P[0]) : 0)
export const isLoop = (P: Pt[]) => P.length > 3 && len(P[0], P[P.length - 1]) < 1
/** a curve through the points: bend 0 straight, 100 as round as an arc. The step is the length of its pieces. */
export function smooth(P: Pt[], bend: number, closed = false, step = 16): XY[] {
  const n = P.length, k = Math.max(0, bend) / 100, flat = P.map(p => [p[0], p[1]] as XY); if (n < 3 || !k) return flat
  const loop = isLoop(P), ring = closed || loop, m = loop ? n - 1 : n, at = (i: number) => ring ? P[(i + m) % m] : P[i], unit = (a: Pt, b: Pt): XY => { const l = len(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
  // the direction in a point halves the angle between its neighbours, the nearer one counts more, as on a circle
  const tan = (i: number): XY | null => { const a = at(i - 1), b = at(i), c = at(i + 1); if (!a || !c || b[2]) return null; const u = unit(a, b), v = unit(b, c), la = len(a, b), lc = len(b, c), x = u[0] * lc + v[0] * la, y = u[1] * lc + v[1] * la, l = Math.hypot(x, y); return l < 1e-6 ? null : [x / l, y / l] }
  const mirror = (t: XY | null, c: XY): XY => { if (!t) return c; const d = 2 * (t[0] * c[0] + t[1] * c[1]); return [d * c[0] - t[0], d * c[1] - t[1]] }
  const o: XY[] = [flat[0]], segs = ring ? m : n - 1
  for (let i = 0; i < segs; i++) {
    const a = at(i), b = at(i + 1), L = len(a, b); if (L < .01) continue; const c = unit(a, b), ta = tan(i), tb = tan(i + 1), u = ta ?? mirror(tb, c), v = tb ?? mirror(ta, c)
    const cs = Math.max(-.9, Math.min(1, u[0] * v[0] + u[1] * v[1])), h = L * k * 4 / 3 / (1 + Math.sqrt((1 + cs) / 2)) / 2 // handle length that gives a true arc
    const steps = Math.max(2, Math.ceil(L / step)); for (let j = 1; j <= steps; j++) { const t = j / steps, s = 1 - t, w = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t]; o.push([0, 1].map(q => w[0] * a[q] + w[1] * (a[q] + u[q] * h) + w[2] * (b[q] - v[q] * h) + w[3] * b[q]) as XY) }
  }
  if (closed && !loop) o.pop()
  return o
}
/** leaves out points that lie within tol of the line */
export function simplify<T extends Pt>(P: T[], tol: number): T[] {
  if (P.length < 3) return P; const keep = new Set([0, P.length - 1]), S: [number, number][] = [[0, P.length - 1]]
  while (S.length) { const [a, b] = S.pop()!, A = P[a], B = P[b], l = len(A, B); let m = tol, k = -1; for (let i = a + 1; i < b; i++) { const q = P[i], t = l ? Math.max(0, Math.min(1, ((q[0] - A[0]) * (B[0] - A[0]) + (q[1] - A[1]) * (B[1] - A[1])) / l / l)) : 0, d = Math.hypot(q[0] - A[0] - (B[0] - A[0]) * t, q[1] - A[1] - (B[1] - A[1]) * t); if (d > m) { m = d; k = i } } if (k > 0) { keep.add(k); S.push([a, k], [k, b]) } }
  return P.filter((_, i) => keep.has(i))
}
/** points at even distances along the line */
export function evenly(P: Pt[], s: number): XY[] {
  const L = lineLen(P), n = Math.max(1, Math.round(L / s)), o: XY[] = [[P[0][0], P[0][1]]]; let i = 1, done = 0
  for (let k = 1; k < n; k++) { const w = L * k / n; while (i < P.length - 1 && done + len(P[i - 1], P[i]) < w) { done += len(P[i - 1], P[i]); i++ } const l = len(P[i - 1], P[i]) || 1, t = (w - done) / l; o.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]) }
  const e = P[P.length - 1]; o.push([e[0], e[1]]); return o
}
/** the nearest place on a line */
/** the place on the line that is nearest. `far`: only looks for one nearer than this. A piece that cannot be nearer than the best so far is not measured */
export function nearest(x: number, y: number, P: Pt[], far = 1e9): { d: number; p: XY; i: number; t: number } {
  let D = far, px = 0, py = 0, I = 0, T = 0
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[i], b = P[i + 1], ax = a[0], ay = a[1], bx = b[0], by = b[1], e = D + 1e-6; if (ax - x > e && bx - x > e || x - ax > e && x - bx > e || ay - y > e && by - y > e || y - ay > e && y - by > e) continue
    const l = Math.hypot(bx - ax, by - ay), t = l ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l / l)) : 0, qx = ax + (bx - ax) * t, qy = ay + (by - ay) * t, d = Math.hypot(x - qx, y - qy); if (d < D) { D = d; px = qx; py = qy; I = i; T = t }
  }
  return { d: D, p: [px, py], i: I, t: T }
}
export type Shape = 'line' | 'arc' | 's' | 'corner' | 'ring'
/** a ready shape of a given length: deg says how far it turns */
export function shapePts(k: Shape, L: number, deg: number): { pts: Pt[]; bend: number; loop: boolean } {
  const R = (p: number[]): Pt => p.map(v => Math.round(v * 10) / 10), run = (turn: (t: number) => number, n: number, take: number[]) => { let x = 0, y = 0; const o: Pt[] = [[0, 0]], N = 400; for (let i = 1; i <= N; i++) { const a = turn((i - .5) / N) * Math.PI / 180; x += Math.cos(a) * L / N; y += Math.sin(a) * L / N; if (take.some(t => Math.round(t * N) === i)) o.push(R([x, y])) } void n; return o }
  if (k === 'line') return { pts: [[0, 0], R([L, 0])], bend: 0, loop: false }
  if (k === 'arc') return { pts: run(t => deg * t, 0, Math.abs(deg) > 200 ? [.2, .4, .6, .8, 1] : [.5, 1]), bend: 100, loop: false }
  if (k === 's') return { pts: run(t => t < .5 ? deg * 2 * t : deg * 2 * (1 - t), 0, [.25, .5, .75, 1]), bend: 100, loop: false }
  if (k === 'corner') { const a = deg * Math.PI / 180; return { pts: [[0, 0], [...R([L / 2, 0]), 1], R([L / 2 + Math.cos(a) * L / 2, Math.sin(a) * L / 2])], bend: 0, loop: false } }
  const r = L / 2 / Math.PI; return { pts: Array.from({ length: 8 }, (_, i) => R([r * Math.sin(i * Math.PI / 4), r - r * Math.cos(i * Math.PI / 4)])), bend: 100, loop: true }
}
/** ready outlines of a map, in parts of half its size */
export const OUTLINES: [string, [string, string], [number, number][], number][] = [
  ['square', ['Kare', 'Square'], [[-1, -1], [1, -1], [1, 1], [-1, 1]], 0], ['long', ['Uzun', 'Long'], [[-1, -.45], [1, -.45], [1, .45], [-1, .45]], 0], ['round', ['Yuvarlak', 'Round'], Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)] as [number, number]), 100],
  ['l', ['L', 'L shape'], [[-1, -1], [1, -1], [1, -.2], [-.2, -.2], [-.2, 1], [-1, 1]], 20], ['t', ['T', 'T shape'], [[-1, .3], [-.35, .3], [-.35, -1], [.35, -1], [.35, .3], [1, .3], [1, 1], [-1, 1]], 20], ['u', ['U', 'U shape'], [[-1, -1], [1, -1], [1, 1], [.4, 1], [.4, -.35], [-.4, -.35], [-.4, 1], [-1, 1]], 20],
  ['s', ['Kıvrımlı yol', 'Winding'], [[-1, -1], [-.2, -1], [.1, -.35], [.9, -.2], [1, .35], [1, 1], [.3, 1], [.2, .45], [-.55, .25], [-.9, -.3]], 100], ['wild', ['Doğal', 'Natural'], [[-.9, -.7], [-.3, -1], [.35, -.75], [.95, -.9], [1, -.1], [.75, .45], [.85, 1], [.1, .8], [-.55, 1], [-1, .5], [-.7, 0]], 100]]
