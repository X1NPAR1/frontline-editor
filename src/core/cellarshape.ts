/** The outline of a cellar: the part below the house and any number of further parts that reach out under the ground. Every part is the free space inside, in the coordinates of the house. */
import type { L } from './schema.ts'
import type { Rect } from './plan.ts'

/** thickness of the walls round it, the smallest part, how far it may reach from the middle of the house, how many parts there may be */
export const RING = 12, MINPART = 64, REACH = 1400, MOSTPARTS = 16
/** outside the house the ceiling lies lower, so that there is earth above it: underside and upper side above the floor of the cellar */
export const LOWCEIL = 112, LOWTOP = 122
const hit = (a: Rect, b: Rect, e = .5) => a[0] < b[2] - e && a[2] > b[0] + e && a[1] < b[3] - e && a[3] > b[1] + e
const hull = (a: Rect, b: Rect): Rect => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]
/** the space right below the house */
export const under = (w: number, l: number): Rect => [-w / 2 + RING, -l / 2 + RING, w / 2 - RING, l / 2 - RING]
/** the parts of a cellar whose shape was changed, or null. `need` is the place of the way down: it always stays inside */
export function partsOf(b: Record<string, any> | undefined, w: number, l: number, need: Rect | null = null): Rect[] | null {
  const more = (b?.more ?? []) as Rect[]; if (!b?.main && !more.length) return null; const m: Rect = b!.main ?? under(w, l); return [need ? hull(m, need) : m, ...more]
}
/** half the size of a rectangle round the middle of the house that holds everything */
export const halfOf = (P: Rect[]): [number, number] => [Math.max(...P.map(r => Math.max(-r[0], r[2]))), Math.max(...P.map(r => Math.max(-r[1], r[3])))]
export const insideOf = (P: Rect[], x: number, y: number, r = 0): boolean => !r ? P.some(q => x > q[0] && x < q[2] && y > q[1] && y < q[3]) : [[-r, -r], [r, -r], [r, r], [-r, r], [0, 0]].every(([a, b]) => insideOf(P, x + a, y + b))
/** the free stretches along a line: `dir` x means it runs along x at y = c */
export function stretches(P: Rect[], dir: 'x' | 'y', c: number): [number, number][] {
  const k = dir === 'x' ? 0 : 1, out: [number, number][] = []; for (const [a, b] of P.filter(r => c > r[1 - k] - .01 && c < r[3 - k] + .01).map((r): [number, number] => [r[k], r[k + 2]]).sort((p, q) => p[0] - q[0])) { const t = out.at(-1); if (t && a <= t[1] + .5) t[1] = Math.max(t[1], b); else out.push([a, b]) } return out
}
/** the walls round a point: left, below, right, above */
export function room4(P: Rect[], x: number, y: number): Rect | null { const h = stretches(P, 'x', y).find(q => x >= q[0] && x <= q[1]), v = stretches(P, 'y', x).find(q => y >= q[0] && y <= q[1]); return h && v ? [h[0], v[0], h[1], v[1]] : null }
/** how long the way from one part to the other is open */
export const joint = (a: Rect, b: Rect): number => { const x = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), y = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return x < -.5 || y < -.5 ? 0 : x > .5 && y > .5 ? Math.max(x, y) : Math.max(x, y) }
/** parts nobody can reach because they touch nothing */
export function loose(P: Rect[]): number[] { const S = new Set([0]), Q = [0]; for (const i of Q) P.forEach((r, j) => { if (!S.has(j) && joint(P[i], r) >= 48) { S.add(j); Q.push(j) } }); return P.map((_, i) => i).filter(i => !S.has(i)) }
export const OFF: L = ['Bu yer bodruma değmiyor. Bir kenarı bodruma dayansın.', 'This place does not touch the cellar. Let one side of it meet the cellar.']
export const TIGHT: L = ['Bu yer çok dar. Biraz daha büyük çiz.', 'This place is too narrow. Draw it a bit larger.']
export const FAR: L = ['Bodrum evden bu kadar uzağa gidemez.', 'The cellar cannot reach that far from the house.']
export const MANY: L = ['Bir bodrumda en çok 16 bölüm olur.', 'A cellar can have 16 parts at most.']
/** why a shape cannot stay, or null */
export function wrong(P: Rect[]): L | null {
  if (P.length > MOSTPARTS) return MANY; if (P.some(r => r[2] - r[0] < MINPART - .5 || r[3] - r[1] < MINPART - .5)) return TIGHT; if (P.some(r => Math.max(-r[0], -r[1], r[2], r[3]) > REACH)) return FAR; return loose(P).length ? OFF : null
}
export { hit as partHit }

/** walls from this number on belong to the way down */
export const OWN2 = 900
/** What lies under the open ground: the parts of every cellar that reach out, in the coordinates of the map */
export interface Wing { id: string; x: number; y: number; c: number; s: number; parts: Rect[] }
export const wingOf = (o: { id: string; t: string; p: number[]; yaw: number; hidden?: boolean; d: Record<string, any> }): Wing | null => {
  if (o.t !== 'house' || o.hidden || !o.d.bod || o.d.noin || o.d.cellar) return null; const w = o.d.w / 2, l = o.d.l / 2, P = partsOf(o.d.base, o.d.w, o.d.l)?.filter(r => r[0] < -w || r[2] > w || r[1] < -l || r[3] > l); if (!P?.length) return null
  const a = o.yaw * Math.PI / 180; return { id: o.id, x: o.p[0], y: o.p[1], c: Math.cos(a), s: Math.sin(a), parts: P.map(r => [r[0] - RING, r[1] - RING, r[2] + RING, r[3] + RING]) }
}
/** how far a place on the map is from the nearest part (0: above it) */
export const wingFar = (w: Wing, x: number, y: number): number => { const dx = x - w.x, dy = y - w.y, u = dx * w.c + dy * w.s, v = dy * w.c - dx * w.s; return Math.min(...w.parts.map(b => Math.hypot(Math.max(b[0] - u, 0, u - b[2]), Math.max(b[1] - v, 0, v - b[3])))) }
