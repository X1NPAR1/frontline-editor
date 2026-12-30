/** Bridges drawn over a river like a road. Whatever is put on them (men, cars, roads) stands on the deck. */
import { wetFar } from './lake.ts'
import { prism, box, Xf } from './mapfile.ts'
import type { Brush, Sides, V3 } from './mapfile.ts'
import { linePts } from './world.ts'
import type { Ground } from './world.ts'
import { nearest } from './lines.ts'
import { newObj } from './defaults.ts'
import { BRIDGES } from './schema.ts'
import type { Obj, Project } from './schema.ts'
type XY = [number, number]
export interface Deck { o: Obj; P: XY[]; Z: number[]; S: number[]; len: number; w: number }
const LIP = 40
/** the line of the deck, a little longer than drawn so that it lies on the banks, with its heights */
export function deckOf(o: Obj, g: Ground): Deck | null {
  let P = linePts(o) as XY[]; if (P.length < 2) return null
  const on = (a: XY, b: XY): XY => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0] + (a[0] - b[0]) / l * LIP, a[1] + (a[1] - b[1]) / l * LIP] }
  P = [on(P[0], P[1]), ...P.slice(1, -1), on(P[P.length - 1], P[P.length - 2])]
  const Q: XY[] = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 96)); for (let j = 1; j <= k; j++) Q.push([Math.round((a[0] + (b[0] - a[0]) * j / k) * 8) / 8, Math.round((a[1] + (b[1] - a[1]) * j / k) * 8) / 8]) }
  const S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const len = S[S.length - 1], g0 = g.bare(...Q[0]), g1 = g.bare(...Q[Q.length - 1]), up = o.p[2] || 0, w = Math.max(80, o.d.w ?? 240), arch = o.d.arch ?? 0
  const Z = Q.map((q, i) => { const t = S[i] / len, end = i === 0 || i === Q.length - 1; return Math.round((Math.max(g0 + (g1 - g0) * t + arch * 4 * t * (1 - t) + 3, end ? -1e9 : Math.max(...[[0, 0], [w * .45, 0], [-w * .45, 0], [0, w * .45], [0, -w * .45]].map(k => g.bare(q[0] + k[0], q[1] + k[1])).filter(z => z < Math.max(g0, g1) + 60)) + 2) + (end ? 0 : up * Math.min(1, 6 * t, 6 * (1 - t)))) * 4) / 4 })
  return { o, P: Q, Z, S, len, w }
}
export const decksOf = (p: Project, g: Ground): Deck[] => p.objs.filter(o => o.t === 'bridge' && !o.hidden).map(o => deckOf(o, g)).filter(d => !!d)
const broken = (d: Deck, s: number) => !!d.o.d.broken && s > d.len * .4 && s < d.len * .6
/** height of a deck at a place, or null beside it */
export function deckAt(D: Deck[], x: number, y: number, pad = 0): number | null {
  let z: number | null = null; for (const d of D) { const n = nearest(x, y, d.P); if (n.d > d.w / 2 + pad) continue; const s = d.S[n.i] + ((d.S[n.i + 1] ?? d.S[n.i]) - d.S[n.i]) * n.t; if ((s <= 0 || s >= d.len) && n.d > 8 && offEnd(d, x, y)) continue; if (broken(d, s)) continue; const h = d.Z[n.i] + ((d.Z[n.i + 1] ?? d.Z[n.i]) - d.Z[n.i]) * n.t; if (z === null || h > z) z = h } return z
}
const offEnd = (d: Deck, x: number, y: number) => { const n = d.P.length, a = d.P[0], b = d.P[1], c = d.P[n - 1], e = d.P[n - 2]; return (x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1]) < 0 || (x - c[0]) * (e[0] - c[0]) + (y - c[1]) * (e[1] - c[1]) < 0 }
/** places to walk along the middle, and beside it on a wide one */
export function deckNodes(d: Deck): V3[] { const o: V3[] = []; for (let i = 0; i < d.P.length; i++) { if (broken(d, d.S[i]) || i && i < d.P.length - 1 && d.S[i] - d.S[i - 1] < 40) continue; o.push([d.P[i][0], d.P[i][1], d.Z[i]]) } return o }
export function bridgeBrushes(o: Obj, g: Ground): Brush[] {
  const d = deckOf(o, g); if (!d) return []; const K = BRIDGES[o.d.line] ?? BRIDGES.wood, { P, Z, S } = d, W = d.w / 2, n = P.length, out: Brush[] = [], thick = o.d.line === 'stone' ? 26 : 12
  const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l, y = (b[0] - a[0]) / l; if (!i || i === n - 1) return [x, y, 1]; const u = Math.hypot(P[i][0] - a[0], P[i][1] - a[1]) || 1, c = -(P[i][1] - a[1]) / u * x + (P[i][0] - a[0]) / u * y; return [x, y, 1 / Math.max(.5, c)] })
  const at = (i: number, k: number): XY => [Math.round((P[i][0] + N[i][0] * k * N[i][2]) * 8) / 8, Math.round((P[i][1] + N[i][1] * k * N[i][2]) * 8) / 8], M: Sides = { side: K.side, top: o.d.tex || K.deck, bottom: K.side } as Sides
  // a strip along the bridge between two distances from its middle; corners are cut so that every piece is flat on top
  const strip = (i: number, a: number, b: number, z0: number, z1: number, m: Sides) => { const q = [at(i, a), at(i + 1, a), at(i + 1, b), at(i, b)] as XY[], h = [Z[i], Z[i + 1], Z[i + 1], Z[i]], lo = Math.min(Z[i], Z[i + 1]) + z0, put = (k: number[]) => { const c = k.map(j => q[j]), ar = c.reduce((s, v, j) => { const w = c[(j + 1) % c.length]; return s + v[0] * w[1] - w[0] * v[1] }, 0); if (Math.abs(ar) < 24) return; const r = ar > 0 ? k : [...k].reverse(); out.push(prism(r.map(j => q[j]), lo, r.map(j => h[j] + z1), m)) }
    if (Math.abs(N[i][0] * N[i + 1][1] - N[i][1] * N[i + 1][0]) < .002) put([0, 1, 2, 3]); else { put([0, 1, 2]); put([0, 2, 3]) } }
  const post = (i: number, k: number, s: number, z0: number, z1: number, m: Sides) => { const c = at(i, k), a = Math.atan2(N[i][1], N[i][0]) * 180 / Math.PI; out.push(box(-s, -s, z0, s, s, z1, m).moved(new Xf(a, [c[0], c[1], 0]))) }
  const rail = o.d.rail ?? K.rail, side = { side: K.side, top: K.side, bottom: K.side } as Sides, every = Math.max(1, Math.round(210 / (d.len / (n - 1))))
  for (let i = 0; i + 1 < n; i++) {
    if (broken(d, (S[i] + S[i + 1]) / 2)) continue
    strip(i, -W, W, -thick, 0, M)
    for (const e of [-1, 1]) {
      if (o.d.line !== 'stone') strip(i, e * (W - 10), e * W, -thick - 12, -thick, side)
      if (rail === 'wood') { strip(i, e * (W - 5), e * (W - 2), 34, 39, side); strip(i, e * (W - 5), e * (W - 2), 16, 20, side) }
      if (rail === 'stone') strip(i, e * (W - 14), e * W, 0, 36, { side: K.pier, top: K.pier, bottom: K.pier } as Sides)
      if (rail === 'steel') { strip(i, e * (W - 8), e * W, 92, 102, side); strip(i, e * (W - 6), e * (W - 2), 34, 40, side) }
    }
  }
  for (let i = 0; i < n; i++) {
    const s = S[i]; if (broken(d, s)) continue
    if (rail === 'wood' || rail === 'steel') for (const e of [-1, 1]) post(i, e * (W - 4), rail === 'steel' ? 5 : 3, Z[i] - 4, Z[i] + (rail === 'steel' ? 96 : 42), side)
    // what holds it up, where there is room below
    if (i && i < n - 1 && i % every === 0) { const m = { side: K.pier, top: K.pier, bottom: K.pier } as Sides, a = Math.atan2(N[i][1], N[i][0]) * 180 / Math.PI, low = Math.min(...[-1, 0, 1].map(k => g.bare(...at(i, k * W * .8)))), top = Z[i] - thick - (o.d.line === 'stone' ? 0 : 1); if (top - low < 24) continue
      if (o.d.line === 'stone' || o.d.line === 'steel') out.push(box(-W + 4, -18, low - 24, W - 4, 18, top - (o.d.line === 'steel' ? 11 : 0), m, .25).moved(new Xf(a, [P[i][0], P[i][1], 0])))
      else { for (const e of [-1, 1]) post(i, e * (W - 16), 7, low - 24, top - 11, m); out.push(box(-W + 2, -7, top - 11, W - 2, 7, top, m).moved(new Xf(a, [P[i][0], P[i][1], 0]))) } }
  }
  return out
}
/** a bridge at every place where a road runs through a river and has none yet */
export function bridgesFor(p: Project, line = 'wood'): Project {
  const R = p.objs.filter(o => o.t === 'river' && !o.hidden).map(o => { const P = linePts(o) as XY[]; return { o, P, far: wetFar(o, P) } }).filter(q => q.P.length > 1), have = p.objs.filter(o => o.t === 'bridge' && !o.hidden).map(o => linePts(o) as XY[]), q = { ...p, objs: [...p.objs] }
  for (const r of p.objs) if (r.t === 'road' && !r.hidden) { const P = linePts(r) as XY[]; for (const v of R) {
    const reach = (v.o.d.bank ?? 120) * .85; let from = -1; for (let i = 0; i <= P.length; i++) {
      const wet = i < P.length && v.far(P[i][0], P[i][1]) < reach; if (wet) { if (from < 0) from = i; continue } if (from < 0) continue
      const L = P.slice(Math.max(0, from - 1), Math.min(P.length, i + 1)); const s = from; from = -1; if (L.length < 3 || !L.some(a => v.far(a[0], a[1]) < 0) || s === 0 && i === P.length) continue
      const mid = L[Math.floor(L.length / 2)]; if (have.some(h => nearest(mid[0], mid[1], h).d < 160)) continue
      const K = L.filter((_, j) => j === 0 || j === L.length - 1 || j % 3 === 0), b = newObj(q, 'bridge', [Math.round(L[0][0]), Math.round(L[0][1]), 0], 0, { line, w: Math.max(BRIDGES[line].w, Math.round((r.d.w ?? 220) + 48)), arch: BRIDGES[line].arch, rail: BRIDGES[line].rail, bend: 60, pts: K.map(a => [Math.round(a[0] - L[0][0]), Math.round(a[1] - L[0][1])]) }); q.objs.push(b); have.push(L)
    } } }
  return q
}
