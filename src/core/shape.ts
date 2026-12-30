/** Maps that are not square: the outline follows the roads and houses, or is drawn by hand, and the ground is as big as it has to be. */
import { edgeOf, groundOf, inLine, linePts } from './world.ts'
import { simplify } from './lines.ts'
import { newObj } from './defaults.ts'
import { followRim, moveSquares, rimPoints, sqAt, sqPos, sqSide } from './groundcut.ts'
import { VEH } from './schema.ts'
import type { Obj, Project } from './schema.ts'
type XY = [number, number]
const S = 64
/** what the outline has to go round, with the room it needs */
function things(p: Project, wide: number): { P: XY[]; r: number }[] {
  const L: { P: XY[]; r: number }[] = []
  for (const o of p.objs) {
    if (o.hidden) continue; const at: XY = [o.p[0], o.p[1]], d = o.d
    if (o.t === 'road' || o.t === 'bridge' || o.t === 'trench') L.push({ P: linePts(o), r: (d.w ?? 256) / 2 + wide })
    else if (o.t === 'house' || o.t === 'building') L.push({ P: [at], r: Math.hypot(d.w ?? (d.box?.[2] ?? 250) * 2, d.l ?? (d.box?.[3] ?? 250) * 2) / 2 + wide * .7 })
    else if (o.t === 'wall') L.push({ P: linePts(o), r: wide * .45 })
    else if (['player', 'soldier', 'wp', 'vwp', 'mg', 'flak', 'use', 'item', 'live', 'spawnpt'].includes(o.t) || o.t === 'vehicle' && !VEH[d.veh]?.air) L.push({ P: [at], r: wide * .75 })
    else if (o.t === 'zone') L.push({ P: [at], r: Math.min(700, Math.hypot(d.w, d.l) / 2) + wide * .3 })
  }
  return L.filter(q => q.P.length)
}
const toSeg = (x: number, y: number, a: XY, b: XY) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) : 0; return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) }
/** The line round everything that is played on, or null when there is nothing yet. */
export function roadOutline(p: Project, wide = 520): XY[] | null {
  const L = things(p, wide); if (!L.some(q => q.P.length > 1) && L.length < 2) return null
  const H = (p.terrain.n - 1) * p.terrain.cell / 2 - 700, m = Math.floor(2 * H / S), on = new Uint8Array(m * m), X = (i: number) => (i + .5) * S - H
  const mark = (q: { P: XY[]; r: number }) => { for (let k = 0; k < Math.max(1, q.P.length - 1); k++) { const a = q.P[k], b = q.P[k + 1] ?? a, g = (v: number) => Math.max(0, Math.min(m - 1, Math.floor((v + H) / S))); for (let j = g(Math.min(a[1], b[1]) - q.r); j <= g(Math.max(a[1], b[1]) + q.r); j++) for (let i = g(Math.min(a[0], b[0]) - q.r); i <= g(Math.max(a[0], b[0]) + q.r); i++) if (toSeg(X(i), X(j), a, b) < q.r) on[j * m + i] = 1 } }
  L.forEach(mark)
  // parts that lie alone get a way to the rest
  const parts = (v: number) => { const id = new Int32Array(m * m).fill(-1), all: number[][] = []; for (let s = 0; s < m * m; s++) { if (on[s] !== v || id[s] >= 0) continue; const c = [s]; id[s] = all.length; for (let h = 0; h < c.length; h++) { const k = c[h], i = k % m, j = (k - i) / m; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, w = j + b, q = w * m + u; if (u < 0 || w < 0 || u >= m || w >= m || on[q] !== v || id[q] >= 0) continue; id[q] = all.length; c.push(q) } } all.push(c) } return all }
  for (let n = 0; n < 40; n++) {
    const A = parts(1).sort((a, b) => b.length - a.length); if (A.length < 2) break
    const rim = (c: number[]) => c.filter(k => [1, -1, m, -m].some(d => !on[k + d])), one = rim(A[1]), two = rim(A[0]); let best = Infinity, pair: [number, number] = [one[0], two[0]]
    for (const a of one) for (const b of two) { const d = Math.hypot(a % m - b % m, Math.floor(a / m) - Math.floor(b / m)); if (d < best) { best = d; pair = [a, b] } }
    mark({ P: pair.map(k => [X(k % m), X(Math.floor(k / m))] as XY), r: Math.max(260, wide * .7) })
  }
  // one line cannot have an island: land that is closed in belongs to the map
  for (const c of parts(0)) if (!c.some(k => { const i = k % m, j = (k - i) / m; return !i || !j || i === m - 1 || j === m - 1 })) for (const k of c) on[k] = 1
  // smooth the steps
  for (let n = 0; n < 3; n++) { const was = on.slice(); for (let j = 1; j < m - 1; j++) for (let i = 1; i < m - 1; i++) { let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s += was[(j + a) * m + i + b]; on[j * m + i] = s > 4 ? 1 : 0 } }
  const A = parts(1).sort((a, b) => b.length - a.length)[0]; if (!A || A.length < 9) return null
  const In = new Set(A), next = new Map<string, XY[]>(), put = (a: XY, b: XY) => { const k = a.join(); (next.get(k) ?? next.set(k, []).get(k)!).push(b) }, is = (i: number, j: number) => i >= 0 && j >= 0 && i < m && j < m && In.has(j * m + i)
  for (const k of A) { const i = k % m, j = (k - i) / m; if (!is(i, j - 1)) put([i, j], [i + 1, j]); if (!is(i + 1, j)) put([i + 1, j], [i + 1, j + 1]); if (!is(i, j + 1)) put([i + 1, j + 1], [i, j + 1]); if (!is(i - 1, j)) put([i, j + 1], [i, j]) }
  let ring: XY[] = []; while (next.size) { const s = next.keys().next().value as string, l: XY[] = [s.split(',').map(Number) as XY]; for (;;) { const k = l[l.length - 1].join(), o = next.get(k); if (!o) break; const b = o.pop()!; if (!o.length) next.delete(k); l.push(b); if (b.join() === s) break } if (l.length > ring.length) ring = l }
  const P = ring.slice(0, -1).map(q => [q[0] * S - H, q[1] * S - H] as XY); if (P.length < 4) return null
  const far = (o: XY) => P.reduce((b, q, i) => Math.hypot(q[0] - o[0], q[1] - o[1]) > Math.hypot(P[b][0] - o[0], P[b][1] - o[1]) ? i : b, 0), a = far([0, 0]), Q = [...P.slice(a), ...P.slice(0, a)], b = Q.reduce((b, q, i) => Math.hypot(q[0] - Q[0][0], q[1] - Q[0][1]) > Math.hypot(Q[b][0] - Q[0][0], Q[b][1] - Q[0][1]) ? i : b, 0)
  for (const tol of [90, 120, 170, 240]) { const R = [...simplify(Q.slice(0, b + 1), tol).slice(0, -1), ...simplify([...Q.slice(b), Q[0]], tol).slice(0, -1)]; if (R.length <= 40 || tol === 240) return R.length > 2 ? R.map(q => [Math.round(q[0]), Math.round(q[1])]) : null } return null
}
/** another size of the ground; everything keeps its place */
export function resizeGround(p: Project, n: number): Project {
  const o = p.terrain; if (n === o.n) return p; const d = (o.n - n) / 2, g = (a: number[]) => Array.from({ length: n * n }, (_, k) => { const i = k % n + d, j = Math.floor(k / n) + d; return i >= 0 && j >= 0 && i < o.n && j < o.n ? a[j * o.n + i] : 0 })
  const q = { ...o, n, h: g(o.h), w: o.w.map(g) }, terrain = { ...q, cut: moveSquares(o, q), gone: moveSquares(o, q, 'gone') }; return { ...p, terrain, objs: followRim(p.objs, o, terrain) }
}
export const SIZES = [41, 65, 97]
/** the ground can be drawn on as far as this: twice as wide as a large map */
export const MOSTGROUND = 193
/** a stroke of the ground brush: what is erased now, and places outside the old ground that become ground. The map grows as far as it has to; what nobody drew stays empty. */
export function strokeGround(p: Project, gone: number[] | undefined, add: XY[]): Project {
  const put = (q: Project, g: number[] | undefined): Project => { const terrain = { ...q.terrain, gone: g?.length ? g : undefined }; return { ...q, terrain, objs: followRim(q.objs, q.terrain, terrain) } }
  if (!add.length) return put(p, gone)
  // a map that ended behind its trees keeps that shape, and the new ground is joined to it
  const e = edgeOf(p); let q = p; if (e?.d.trim && !e.locked) { const had = new Set(p.terrain.gone ?? []), now = new Set(gone ?? []); gone = [...new Set([...(groundOf(p).gone ?? []).filter(k => !had.has(k) || now.has(k)), ...now])].sort((a, b) => a - b) }
  const T = p.terrain, far = Math.max(...add.flatMap(v => [Math.abs(v[0]), Math.abs(v[1])])) + S / 2, n = Math.min(MOSTGROUND, Math.max(T.n, 1 + 8 * Math.ceil(far * 2 / T.cell / 8))), H = (T.n - 1) * T.cell / 2
  q = resizeGround(put(q, gone), n); const m = sqSide(q.terrain), G = new Set(q.terrain.gone ?? []); if (n > T.n) for (let k = 0; k < m * m; k++) { const [x, y] = sqPos(q.terrain, k); if (x < -H || y < -H || x >= H || y >= H) G.add(k) }
  for (const v of add) { const k = sqAt(q.terrain, v[0], v[1]); if (k >= 0) G.delete(k) }
  const terrain = { ...q.terrain, gone: G.size ? [...G].sort((a, b) => a - b) : undefined }
  return { ...q, terrain, objs: e?.d.trim && !e.locked ? q.objs.map(o => o.id === e.id ? { ...o, p: [0, 0, 0] as Obj['p'], yaw: 0, d: { ...o.d, pts: rimPoints(terrain), bend: 0, trim: false } } : o) : followRim(q.objs, q.terrain, terrain) }
}
/** the squares inside a drawn loop, by their middles */
export function loopSquares(P: XY[], most = (MOSTGROUND - 1) * 64): XY[] {
  if (P.length < 3) return []; const X = P.map(q => q[0]), Y = P.map(q => q[1]), c = (v: number) => Math.max(-most, Math.min(most, v)), g = (v: number) => Math.floor(c(v) / S) * S + S / 2, R = [...P, P[0]], out: XY[] = []
  for (let y = g(Math.min(...Y)); y <= Math.max(...Y) && y < most; y += S) for (let x = g(Math.min(...X)); x <= Math.max(...X) && x < most; x += S) if (inLine(x, y, R)) out.push([x, y]); return out
}
/** The drawn line becomes the ground: big enough for it, with trees all around and nothing behind them. */
export function takeOutline(p: Project, pts: number[][], bend: number, look: Record<string, any> = {}): { p: Project; id: string } {
  const old = edgeOf(p), far = Math.max(...pts.flatMap(q => [Math.abs(q[0]), Math.abs(q[1])])), n = SIZES.find(k => (k - 1) * p.terrain.cell / 2 - 700 >= far) ?? SIZES[SIZES.length - 1]
  const q = n > p.terrain.n ? resizeGround(p, n) : { ...p }, H = (q.terrain.n - 1) * q.terrain.cell / 2 - 700, P = pts.map(v => [Math.max(-H, Math.min(H, Math.round(v[0]))), Math.max(-H, Math.min(H, Math.round(v[1]))), ...v.slice(2)])
  const snow = /snow/.test(q.terrain.paint[0]), had = old && old.d.deco !== 'none' && old.d.cards?.length, d = { ...(old?.d ?? {}), hill: old?.d.hill ?? 220, ...(had ? {} : { deco: 'both', thick: 'full', cards: ['hedge', snow ? 'pinewall' : 'leafy'] }), ...look, pts: P, bend, closed: true, trim: true }
  if (old) { q.objs = q.objs.filter(o => o.t !== 'edge' || o === old || o.id === old.id).map(o => o.id === old.id ? { ...o, p: [0, 0, 0] as Obj['p'], yaw: 0, d } : o); return { p: q, id: old.id } }
  const o = newObj(q, 'edge', [0, 0, 0], 0, d); q.objs = [...q.objs.filter(x => x.t !== 'edge'), o]; return { p: q, id: o.id }
}
/** things that would lie outside the outline */
export const leftOut = (p: Project, P: XY[]): Obj[] => { const R = [...P, P[0]]; return p.objs.filter(o => !o.hidden && ['player', 'soldier', 'house', 'building', 'vehicle', 'wp', 'vwp', 'mg', 'flak'].includes(o.t) && !VEH[o.d.veh]?.air && !inLine(o.p[0], o.p[1], R)) }
