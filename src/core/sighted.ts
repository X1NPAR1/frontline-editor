/** Looks at a building from all around, the way the game draws it, and tells which faces turn up. */
import { Brush, dot } from './mapfile.ts'
import type { Prim, V3 } from './mapfile.ts'

const STEP = 2.5
export const THRU = /masked|blend|glass@|decal|clip|trigger|origin|hint|curtain/
interface Face { b: Prim; i: number; v: V3[]; n: V3; d: number; /** had a surface of its own before */ was?: boolean }
/** the corners of a face, in order round it */
function ring(w: V3[], n: V3): V3[] {
  const m = [0, 1, 2].map(k => w.reduce((s, q) => s + q[k], 0) / w.length), a: V3 = [w[0][0] - m[0], w[0][1] - m[1], w[0][2] - m[2]], e: V3 = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]
  const g = (q: V3) => { const r: V3 = [q[0] - m[0], q[1] - m[1], q[2] - m[2]]; return Math.atan2(dot(r, e), dot(r, a)) }; return w.map(q => [g(q), q] as const).sort((x, y) => x[0] - y[0]).map(q => q[1])
}
export function facesOf(prims: Prim[]): Face[] {
  const F: Face[] = []; for (const b of prims) if (b instanceof Brush) { const P = b.planes(), V = b.verts(); b.faces.forEach((f, i) => { if (THRU.test(f.sh)) return; const [n, d] = P[i], w = V.filter(q => Math.abs(dot(q, n) - d) < .1); if (w.length > 2) F.push({ b, i, v: ring(w, n), n, d }) }) } return F
}
/** the faces in front, seen from one side: az round the building, el above the ground, degrees */
function draw(F: Face[], az: number, el: number, step: number) {
  const y = az * Math.PI / 180, c = Math.cos(el * Math.PI / 180), s = Math.sin(el * Math.PI / 180), D: V3 = [Math.cos(y) * c, Math.sin(y) * c, s], U: V3 = [-Math.sin(y), Math.cos(y), 0], W: V3 = [-s * Math.cos(y), -s * Math.sin(y), c]
  const Q: Face[] = []; let total = 0; for (const f of F) if (dot(f.n, D) > .02) { Q.push(f); total += f.v.length } if (!Q.length) return null
  // the corners on the picture, one behind the other
  const X = new Float64Array(total), Y = new Float64Array(total); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, e = 0
  for (const f of Q) for (const v of f.v) { const p = dot(v, U) / step, q = dot(v, W) / step; X[e] = p; Y[e++] = q; if (p < x0) x0 = p; if (p > x1) x1 = p; if (q < y0) y0 = q; if (q > y1) y1 = q }
  x0 = Math.floor(x0); y0 = Math.floor(y0); const N = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1, Z = new Float32Array(N * H).fill(-1e9), I = new Int32Array(N * H).fill(-1), R = new Uint8Array(N * H)
  let from = 0
  for (let k = 0; k < Q.length; k++) {
    const f = Q[k], m = f.v.length, to = from + m; let a = 1e9, b = -1e9; for (let t = from; t < to; t++) { if (Y[t] < a) a = Y[t]; if (Y[t] > b) b = Y[t] }
    const dn = dot(f.n, D), gu = dot(f.n, U) * step, gw = dot(f.n, W) * step, rank = !/^common\//.test((f.b as Brush).faces[f.i].sh) ? 2 : f.was ? 1 : 0
    for (let j = Math.ceil(a); j <= b; j++) {
      let l = 1e9, r = -1e9
      for (let t = from; t < to; t++) {
        const n = t + 1 === to ? from : t + 1, py = Y[t], ey = Y[n], px = X[t], ex = X[n]
        if (py === ey) { if (py !== j) continue; if (px < l) l = px; if (px > r) r = px; if (ex < l) l = ex; if (ex > r) r = ex; continue }
        if (py < ey ? j < py || j > ey : j < ey || j > py) continue
        const x = px + (ex - px) * (j - py) / (ey - py); if (x < l) l = x; if (x > r) r = x
      }
      const row = (j - y0) * N - x0, jw = j * gw
      for (let i = Math.ceil(l - 1e-6), last = r + 1e-6; i <= last; i++) { const z = (f.d - i * gu - jw) / dn, o = row + i, w = Z[o]; if (z > w + .01 || rank && rank >= R[o] && z > w - .01) { if (z > w) Z[o] = z; I[o] = k; R[o] = rank } }
    }
    from = to
  }
  return { Q, I, Z, N, x0, y0, U, W, D }
}
/** calls `on` with every point of the picture */
export function look(F: Face[], az: number, el: number, on: (f: Face, p: V3) => void, step = STEP) {
  const q = draw(F, az, el, step); if (!q) return; const { Q, I, Z, N, x0, y0, U, W, D } = q
  for (let o = 0; o < I.length; o++) if (I[o] >= 0) { const i = (o % N + x0) * step, j = (Math.floor(o / N) + y0) * step; on(Q[I[o]], [0, 1, 2].map(k => U[k] * i + W[k] * j + D[k] * Z[o]) as V3) }
}
/** calls `on` once for every face that turns up, with the number of its points */
function shown(F: Face[], az: number, el: number, on: (f: Face, n: number) => void, step = STEP) {
  const q = draw(F, az, el, step); if (!q) return; const C = new Int32Array(q.Q.length); for (const k of q.I) if (k >= 0) C[k]++
  for (let k = 0; k < C.length; k++) if (C[k]) on(q.Q[k], C[k])
}
const around = (F: Face[], on: (f: Face, n: number) => void) => { for (let k = 0; k < 16; k++) { shown(F, k * 22.5, 2, on); if (k % 2) { shown(F, k * 22.5 + 9, 32, on); shown(F, k * 22.5 - 12, 8, on, 1.9); shown(F, k * 22.5 + 4, -4, on) } } }
/** more sides than `around`, for the last look at a building that is done */
const close = (F: Face[], on: (f: Face, n: number) => void) => { for (let k = 0; k < 24; k++) { shown(F, k * 15, 2, on, 3); shown(F, k * 15 + 5, 30, on, 3); shown(F, k * 15 + 3, 8, on, 3) } }
/** faces painted with caulk that still turn up somewhere: a person would look through the wall there */
export function bareFaces(prims: Prim[], was: Map<Prim, Brush>): Map<Prim, Set<number>> { const S = new Map<Prim, Set<number>>(), F = facesOf(prims); for (const f of F) { const b = was.get(f.b); f.was = !!b && !/^common\//.test(b.faces[f.i].sh) } close(F, f => { if (!/^common\/caulk/.test((f.b as Brush).faces[f.i].sh)) return; let s = S.get(f.b); if (!s) S.set(f.b, s = new Set()); s.add(f.i) }); return S }
/** those of the given pieces that show from outside; one or two points are the seam between two others */
export function seenBlocks(prims: Prim[], own: Set<Prim>): Set<Prim> { const N = new Map<Prim, number>(), F = facesOf(prims), on = (f: Face, n: number) => { if (own.has(f.b)) N.set(f.b, (N.get(f.b) ?? 0) + n) }; around(F, on); close(F, on); return new Set([...N].filter(q => q[1] > 2).map(q => q[0])) }
/** every face that is seen from somewhere outside */
export function sighted(prims: Prim[]): (b: Prim, i: number) => boolean {
  const S = new Map<Prim, Set<number>>(); around(facesOf(prims), f => { let s = S.get(f.b); if (!s) S.set(f.b, s = new Set()); s.add(f.i) }); return (b, i) => !!S.get(b)?.has(i)
}
