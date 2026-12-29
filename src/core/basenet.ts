/** Path points on an original map where the game has none: the yard behind a wall, a field beside the road. Walks over the floor from everything the user put there, step by step like a man, and leaves a point every few steps until it meets the ways of the game. */
import type { V3 } from './mapfile.ts'

/** distance of the points, how far from the first place the walk goes, how far a way of the game may be to count as beside it */
export const STEP = 104, WALK = 1500, BESIDE = 150
export interface Walkable { /** floor at this place, not above z */ floor(x: number, y: number, z: number): number | null; /** something solid where a man would stand */ hit(x: number, y: number, z: number): boolean }
const UP = 18, DOWN = 24, PACE = 8
/** a man walks straight from a to here: the height of the floor at the end, or null */
export function pace(w: Walkable, a: V3, x: number, y: number): number | null {
  const d = Math.hypot(x - a[0], y - a[1]), n = Math.max(1, Math.ceil(d / PACE)); let z = a[2]
  for (let i = 1; i <= n; i++) { const px = a[0] + (x - a[0]) * i / n, py = a[1] + (y - a[1]) * i / n, f = w.floor(px, py, z + UP); if (f === null || f < z - DOWN || w.hit(px, py, f)) return null; z = f } return z
}
/** `near`: the points that are there already. Gives the new ones and the seeds that reach no way of the game */
export function baseNet(w: Walkable, seeds: V3[], near: V3[], most: number): { add: V3[]; alone: V3[]; /** where somebody will walk */ trod: V3[] } {
  const S = 128, G = new Map<string, V3[]>(), key = (x: number, y: number) => Math.floor(x / S) + ',' + Math.floor(y / S), keep = (o: V3) => { const k = key(o[0], o[1]); (G.get(k) ?? G.set(k, []).get(k)!).push(o) }
  for (const o of near) keep(o)
  const about = (o: V3, r: number) => { const out: V3[] = [], n = Math.ceil(r / S); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const q of G.get(key(o[0] + a * S, o[1] + b * S)) ?? []) if (Math.abs(q[2] - o[2]) < 60 && Math.hypot(q[0] - o[0], q[1] - o[1]) < r) out.push(q); return out }
  const stock = new Set(near), add: V3[] = [], alone: V3[] = [], trod: V3[] = []
  for (const s0 of seeds) {
    const f = w.floor(s0[0], s0[1], s0[2] + 40); if (f === null || Math.abs(f - s0[2]) > 60 || w.hit(s0[0], s0[1], f)) continue; const s: V3 = [s0[0], s0[1], f]; trod.push(s)
    // a way of the game right beside him that he can really walk to
    if (about(s, BESIDE).some(q => pace(w, s, q[0], q[1]) !== null)) continue
    type Step = { i: number; j: number; o: V3; from?: Step; there?: boolean }
    const seen = new Set(['0,0']), Q: Step[] = [{ i: 0, j: 0, o: s }]; let met: Step | null = null
    for (const c of Q) { if (met || add.length + Q.length >= most) break
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const i = c.i + a, j = c.j + b, k = i + ',' + j; if (seen.has(k)) continue; const x = s[0] + i * STEP, y = s[1] + j * STEP; if (Math.hypot(x - s[0], y - s[1]) > WALK) continue
        const z = pace(w, c.o, x, y); if (z === null) continue; seen.add(k); const o: V3 = [x, y, z], N = about(o, 62), q: Step = { i, j, o, from: c, there: N.length > 0 }; Q.push(q); if (!met && N.some(v => stock.has(v))) met = q } }
    // the ways of the game are near: only the place itself and the way to them. Otherwise the whole yard
    const mine = new Set<Step>(met ? Q.filter(q => Math.max(Math.abs(q.i), Math.abs(q.j)) < 2) : Q); for (let q: Step | undefined = met ?? undefined; q; q = q.from) mine.add(q)
    for (const q of mine) { trod.push(q.o); if (!q.there && add.length < most) { add.push(q.o); keep(q.o) } }
    if (!met) alone.push(s0)
  }
  return { add, alone, trod }
}
