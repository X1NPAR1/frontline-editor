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
/** the faces in front, seen from one side: az round the building, el above the ground, degrees. Calls `on` with every point of the picture */
export function look(F: Face[], az: number, el: number, on: (f: Face, p: V3) => void, step = STEP) {
  const y = az * Math.PI / 180, c = Math.cos(el * Math.PI / 180), s = Math.sin(el * Math.PI / 180), D: V3 = [Math.cos(y) * c, Math.sin(y) * c, s], U: V3 = [-Math.sin(y), Math.cos(y), 0], W: V3 = [-s * Math.cos(y), -s * Math.sin(y), c]
  const Q = F.filter(f => dot(f.n, D) > .02).map(f => ({ f, q: f.v.map(v => [dot(v, U) / step, dot(v, W) / step]) })); if (!Q.length) return
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const { q } of Q) for (const p of q) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) }
  x0 = Math.floor(x0); y0 = Math.floor(y0); const N = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1, Z = new Float32Array(N * H).fill(-1e9), I = new Int32Array(N * H).fill(-1), R = new Uint8Array(N * H)
  Q.forEach(({ f, q }, k) => {
    const a = Math.min(...q.map(p => p[1])), b = Math.max(...q.map(p => p[1])), dn = dot(f.n, D), gu = dot(f.n, U) * step, gw = dot(f.n, W) * step, rank = !/^common\//.test((f.b as Brush).faces[f.i].sh) ? 2 : f.was ? 1 : 0
    for (let j = Math.ceil(a); j <= b; j++) { let l = 1e9, r = -1e9; for (let t = 0; t < q.length; t++) { const p = q[t], e = q[(t + 1) % q.length]; if (p[1] === e[1] ? p[1] !== j : j < Math.min(p[1], e[1]) || j > Math.max(p[1], e[1])) continue; for (const x of p[1] === e[1] ? [p[0], e[0]] : [p[0] + (e[0] - p[0]) * (j - p[1]) / (e[1] - p[1])]) { l = Math.min(l, x); r = Math.max(r, x) } }
      for (let i = Math.ceil(l - 1e-6); i <= r + 1e-6; i++) { const z = (f.d - i * gu - j * gw) / dn, o = (j - y0) * N + i - x0; if (z > Z[o] + .01 || rank && rank >= R[o] && z > Z[o] - .01) { Z[o] = Math.max(z, Z[o]); I[o] = k; R[o] = rank } } }
  })
  for (let o = 0; o < I.length; o++) if (I[o] >= 0) { const i = (o % N + x0) * step, j = (Math.floor(o / N) + y0) * step; on(Q[I[o]].f, [0, 1, 2].map(k => U[k] * i + W[k] * j + D[k] * Z[o]) as V3) }
}
const around = (F: Face[], on: (f: Face) => void) => { for (let k = 0; k < 16; k++) { look(F, k * 22.5, 2, on); if (k % 2) { look(F, k * 22.5 + 9, 32, on); look(F, k * 22.5 - 12, 8, on, 1.9); look(F, k * 22.5 + 4, -4, on) } } }
/** more sides than `around`, for the last look at a building that is done */
const close = (F: Face[], on: (f: Face) => void) => { for (let k = 0; k < 24; k++) { look(F, k * 15, 2, on, 3); look(F, k * 15 + 5, 30, on, 3); look(F, k * 15 + 3, 8, on, 3) } }
/** faces painted with caulk that still turn up somewhere: a person would look through the wall there */
export function bareFaces(prims: Prim[], was: Map<Prim, Brush>): Map<Prim, Set<number>> { const S = new Map<Prim, Set<number>>(), F = facesOf(prims); for (const f of F) { const b = was.get(f.b); f.was = !!b && !/^common\//.test(b.faces[f.i].sh) } close(F, f => { if (!/^common\/caulk/.test((f.b as Brush).faces[f.i].sh)) return; let s = S.get(f.b); if (!s) S.set(f.b, s = new Set()); s.add(f.i) }); return S }
/** those of the given pieces that show from outside; one or two points are the seam between two others */
export function seenBlocks(prims: Prim[], own: Set<Prim>): Set<Prim> { const N = new Map<Prim, number>(), F = facesOf(prims), on = (f: Face) => { if (own.has(f.b)) N.set(f.b, (N.get(f.b) ?? 0) + 1) }; around(F, on); close(F, on); return new Set([...N].filter(q => q[1] > 2).map(q => q[0])) }
/** every face that is seen from somewhere outside */
export function sighted(prims: Prim[]): (b: Prim, i: number) => boolean {
  const S = new Map<Prim, Set<number>>(); around(facesOf(prims), f => { let s = S.get(f.b); if (!s) S.set(f.b, s = new Set()); s.add(f.i) }); return (b, i) => !!S.get(b)?.has(i)
}
