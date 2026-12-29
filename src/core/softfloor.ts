/** On the original maps the ground behind the border is often only painted: it is drawn, but nothing holds a man there and he falls out of the map. Finds that ground under the places the user really uses and gives solid, unseen pieces for it. */
import type { Bsp } from './bsp.ts'
import { NOFLOOR, meshes, solidsOf, stay } from './base.ts'
import type { Cuts } from './cut.ts'
import { cornersOf, prism } from './mapfile.ts'
import type { Brush, V3 } from './mapfile.ts'

type Tri = [V3, V3, V3]
const S = 256
class Grid<T> { g = new Map<string, T[]>()
  put(lo: number[], hi: number[], e: T) { for (let x = Math.floor(lo[0] / S); x <= Math.floor(hi[0] / S); x++) for (let y = Math.floor(lo[1] / S); y <= Math.floor(hi[1] / S); y++) { const k = x + ',' + y, l = this.g.get(k); l ? l.push(e) : this.g.set(k, [e]) } }
  at(x: number, y: number) { return this.g.get(Math.floor(x / S) + ',' + Math.floor(y / S)) ?? [] } }
const span = (v: V3[]) => [[0, 1].map(i => Math.min(...v.map(q => q[i]))), [0, 1].map(i => Math.max(...v.map(q => q[i])))]
/** height of a triangle at a place, null beside it */
export function heightOn([a, b, c]: Tri, x: number, y: number): number | null {
  const bx = b[0] - a[0], by = b[1] - a[1], cx = c[0] - a[0], cy = c[1] - a[1], d = bx * cy - by * cx; if (Math.abs(d) < 1e-6) return null
  const px = x - a[0], py = y - a[1], u = (px * cy - py * cx) / d, v = (bx * py - by * px) / d; return u < -.001 || v < -.001 || u + v > 1.001 ? null : a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2])
}
/** triangles of the ground that hold somebody: lumps 24 to 26 of the map */
export function hardTris(b: Bsp): Tri[] {
  const v = b.v, P = b.lump[24], V = b.lump[25], I = b.lump[26], out: Tri[] = []; if (!P || !V || !I) return out
  const at = (i: number): V3 => [0, 4, 8].map(k => v.getFloat32(V.off + i * 12 + k, true)) as V3, nv = V.len / 12
  for (let o = P.off; o + 16 <= P.off + P.len; o += 16) {
    const w = v.getUint16(o + 4, true), h = v.getUint16(o + 6, true)
    if (v.getUint16(o + 2, true)) { const fv = v.getInt32(o + 8, true), fi = v.getInt32(o + 12, true); for (let k = 0; k + 2 < h; k += 3) out.push([0, 1, 2].map(j => at(fv + v.getUint16(I.off + (fi + k + j) * 2, true))) as Tri) }
    else { const fv = v.getInt32(o + 12, true); if (fv < 0 || fv + w * h > nv) continue; for (let i = 0; i + 1 < w; i++) for (let j = 0; j + 1 < h; j++) { const q = [at(fv + j * w + i), at(fv + j * w + i + 1), at(fv + (j + 1) * w + i + 1), at(fv + (j + 1) * w + i)]; out.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]) } }
  }
  return out
}
/** is there something that holds a man at this height? */
export function hardAt(b: Bsp, C: Cuts['out'] = []): (x: number, y: number, z: number, d?: number) => boolean {
  const T = new Grid<Tri>(), B = new Grid<[V3, number][]>()
  for (const t of hardTris(b)) { const [lo, hi] = span(t); T.put(lo, hi, t) }
  for (const p of solidsOf(b, C)) { const v = cornersOf(p); if (v.length < 4) continue; const [lo, hi] = span(v); B.put(lo, hi, p) }
  return (x, y, z, d = 14) => T.at(x, y).some(t => { const h = heightOn(t, x, y); return h !== null && Math.abs(h - z) < d }) || B.at(x, y).some(p => [0, -d].some(e => p.every(([n, k]) => n[0] * x + n[1] * y + n[2] * (z + e) <= k + .5)))
}
/** the painted ground within `r` of the places in use */
export function softTris(b: Bsp, C: Cuts['out'], used: V3[], r = 120): Tri[] {
  if (!used.length) return []; const U = new Grid<V3>(), out: Tri[] = []; for (const o of used) U.put([o[0] - r, o[1] - r], [o[0] + r, o[1] + r], o)
  let hard: ReturnType<typeof hardAt> | null = null
  for (const m of meshes(b, 0, 0)) { if (NOFLOOR.test(m.sh)) continue; const I = stay(m, C)
    for (let k = 0; k + 2 < I.length; k += 3) {
      const t = [0, 1, 2].map(j => [0, 1, 2].map(i => m.pos[I[k + j] * 3 + i])) as Tri, [a, p, q] = t, u = [0, 1, 2].map(i => p[i] - a[i]), w = [0, 1, 2].map(i => q[i] - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n); if (l < 8 || Math.abs(n[2]) / l < .55) continue
      const N = Math.min(24, Math.max(1, Math.ceil(Math.max(Math.hypot(u[0], u[1]), Math.hypot(w[0], w[1]), Math.hypot(p[0] - q[0], p[1] - q[1])) / 64))), at: V3[] = []
      for (let i = 0; i < N; i++) for (let j = 0; i + j < N; j++) { const s = (i + .33) / N, v = (j + .33) / N; at.push([0, 1, 2].map(c => a[c] + s * u[c] + v * w[c]) as V3) }
      const near = at.filter(o => U.at(o[0], o[1]).some(z => Math.hypot(z[0] - o[0], z[1] - o[1]) < r && Math.abs(z[2] - o[2]) < 40)); if (!near.length) continue
      hard ??= hardAt(b, C); if (near.some(o => !hard!(o[0], o[1], o[2]))) out.push(t)
    } }
  return out
}
/** one unseen solid piece below a triangle; it holds feet, wheels and bullets */
export function underTri(t: Tri): Brush {
  const [a, b, c] = t, up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? t : [a, c, b]
  return prism(up.map(q => [q[0], q[1]] as [number, number]), Math.min(...t.map(q => q[2])) - 16, up.map(q => q[2]), 'common/caulk')
}
