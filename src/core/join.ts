/** The path points of a map have to hang together, or soldiers stop where their part of it ends. Here the parts are found and, where a man can walk from one to the other, points are put on that way. */
import type { V3 } from './mapfile.ts'
/** the height of the feet of a man at x, y who comes from the height z; null when nobody fits there */
export type Stand = (x: number, y: number, z: number) => number | null
/** the game links points up to about this far when nothing is between them */
const REACH = 150, CELL = 20, STEP = 18, FAR = 420
const flat = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** can he walk straight on? */
export function straight(stand: Stand, a: V3, b: V3, step = STEP): boolean {
  const n = Math.max(1, Math.ceil(flat(a, b) / 10)); let z = a[2]
  for (let i = 1; i <= n; i++) { const h = stand(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, z); if (h === null || Math.abs(h - z) > step) return false; z = h }
  return Math.abs(z - b[2]) <= step
}
/** a step too high for a man: `top` lies on its upper edge, `dir` points down */
export interface Ledge { top: V3; dir: [number, number]; h: number }
function edgesOn(stand: Stand, a: V3, b: V3, step: number): Ledge[] {
  const n = Math.max(1, Math.ceil(flat(a, b) / 4)), o: Ledge[] = [], d: [number, number] = [(b[0] - a[0]) / (flat(a, b) || 1), (b[1] - a[1]) / (flat(a, b) || 1)]; let z = a[2]
  for (let i = 1; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n, h = stand(x, y, z); if (h === null || Math.abs(h - z) > step) break; const up = h > z; if (Math.abs(h - z) > STEP) o.push({ top: [x, y, Math.max(h, z)], dir: up ? [-d[0], -d[1]] : d, h: Math.abs(h - z) }); z = h }
  return o
}
class Sets { p: number[]; n: number[]; constructor(n: number) { this.p = Array.from({ length: n }, (_, i) => i); this.n = new Array(n).fill(1) }
  of(i: number): number { while (this.p[i] !== i) i = this.p[i] = this.p[this.p[i]]; return i }
  join(a: number, b: number) { a = this.of(a); b = this.of(b); if (a === b) return false; if (this.n[a] < this.n[b]) [a, b] = [b, a]; this.p[b] = a; this.n[a] += this.n[b]; return true } }
/** new points that tie the parts together; `room` is how many there may be, `least` the smallest part worth a way */
export function joins(pts: V3[], stand: Stand, room = 80, least = 3, step = STEP, ledges?: Ledge[]): V3[] {
  const S = new Sets(pts.length), G = new Map<string, number[]>(), key = (x: number, y: number) => Math.floor(x / REACH) + ',' + Math.floor(y / REACH)
  pts.forEach((p, i) => { const k = key(p[0], p[1]), l = G.get(k); l ? l.push(i) : G.set(k, [i]) })
  pts.forEach((p, i) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of G.get(key(p[0] + a * REACH, p[1] + b * REACH)) ?? []) if (j > i && S.of(i) !== S.of(j) && flat(p, pts[j]) < REACH && Math.abs(p[2] - pts[j][2]) < 90 && straight(stand, p, pts[j])) S.join(i, j) })
  const out: V3[] = []; if (new Set(pts.map((_, i) => S.of(i))).size < 2) return out
  // everybody sets out at the same time; where two parts meet lies the shortest way between them
  interface At { p: V3; from: At | null; src: number; d: number }
  const seen = new Map<string, At[]>(), id = (p: V3) => Math.round(p[0] / CELL) + ',' + Math.round(p[1] / CELL), find = (p: V3) => seen.get(id(p))?.find(q => Math.abs(q.p[2] - p[2]) < 40), put = (q: At) => { const k = id(q.p), l = seen.get(k); l ? l.push(q) : seen.set(k, [q]) }
  let edge: At[] = []; pts.forEach((p, i) => { if (S.n[S.of(i)] < least) return; const q: At = { p, from: null, src: i, d: 0 }; put(q); edge.push(q) })
  const go = (a: V3, b: V3) => straight(stand, a, b, step)
  const back = (q: At | null) => { const l: V3[] = []; for (; q; q = q.from) l.push(q.p); return l }
  for (let r = 0; edge.length && r * CELL < FAR / 2; r++) {
    const next: At[] = []
    for (const q of edge) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = (Math.round(q.p[0] / CELL) + i) * CELL, y = (Math.round(q.p[1] / CELL) + j) * CELL, m = find([x, y, q.p[2]])
      if (m) { if (S.of(m.src) !== S.of(q.src) && go(q.p, m.p)) {
        const way = [...back(q).reverse(), ...back(m)], add: V3[] = []; let a = 0
        while (a < way.length - 1) { let b = way.length - 1; while (b > a + 1 && !(flat(way[a], way[b]) < REACH - 20 && go(way[a], way[b]) && go(way[b], way[a]))) b--; if (b < way.length - 1) add.push(way[b]); a = b }
        if (out.length + add.length > room) continue; S.join(m.src, q.src); out.push(...add); if (ledges) for (let i = 1; i < way.length; i++) ledges.push(...edgesOn(stand, way[i - 1], way[i], step)) }
        continue }
      const h = stand(x, y, q.p[2]); if (h === null || Math.abs(h - q.p[2]) > step || !go(q.p, [x, y, h])) continue
      const n: At = { p: [x, y, h], from: q, src: q.src, d: q.d + CELL }; put(n); next.push(n)
    }
    edge = next
  }
  return out
}
