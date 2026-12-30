/** Can a man fight from this place? Worked out from the finished walls each time the map is built, so it follows a house that was made larger, smaller or given other windows. */
import type { V3 } from './mapfile.ts'

export type Hit = (x: number, y: number, z: number, r?: number, step?: number, high?: number) => boolean
interface Spot { cls?: string; o: V3; yaw: number }
/** how far a man at a corner leans out, and how far he has to see */
export const LEAN = 26, SEE = 200
const dir = (yaw: number) => { const a = yaw * Math.PI / 180; return [Math.cos(a), Math.sin(a)] }, side = (cls = '') => /left/.test(cls) ? 1 : /right/.test(cls) ? -1 : 0
/** the point he looks and shoots from, on the floor: beside the edge for a corner */
export function eyeOf(c: Spot): V3 { const [x, y] = dir(c.yaw), s = side(c.cls) * LEAN; return [c.o[0] - y * s, c.o[1] + x * s, c.o[2]] }
/** how many of nine lines ahead of him are free */
export function sees(hit: Hit, c: Spot): number {
  const e = eyeOf(c), up = side(c.cls) ? 56 : 64; let n = 0
  for (let a = -40; a <= 40; a += 10) { const [x, y] = dir(c.yaw + a); let ok = true; for (let d = 6; d <= SEE && ok; d += 4) ok = !hit(e[0] + x * d, e[1] + y * d, e[2], 2, up - 2, up + 2); if (ok) n++ } return n
}
/** puts a cover right: a man too far behind the edge comes nearer, one who would face a wall or a shut window gets a plain place to pass */
/** too near to the sandbags or the wall in front of him the engine takes the point for one inside it and no path leads there: he steps back until a man fits */
export function settle<T extends Spot>(hit: Hit, c: T): T {
  // a sill below his knee counts too
  const free = (x: number, y: number, r: number) => !hit(x, y, c.o[2], r) && !hit(x, y, c.o[2], r, 4, 18)
  if (!/cover_|conceal/.test(c.cls ?? '') || free(c.o[0], c.o[1], 15.9)) return c
  const [x, y] = dir(c.yaw)
  // a wall at his shoulder: a hand's breadth to the side is enough
  for (let d = 1; d <= 3; d++) for (const s of [1, -1]) { const o: V3 = [c.o[0] - y * s * d, c.o[1] + x * s * d, c.o[2]]; if (free(o[0], o[1], 16)) return { ...c, o } }
  for (let d = 2; d <= 32; d += 2) { const o: V3 = [c.o[0] - x * d, c.o[1] - y * d, c.o[2]]; if (free(o[0], o[1], 16)) return { ...c, o } }
  return c
}
/** What is under his feet: a cover never hangs in the air. A little too high or too low it is put on the floor; with the floor far below there is nothing to hide behind any more, so it is only a point on the way; over a hole there is none at all */
export function grounded<T extends Spot>(hit: Hit, ground: (x: number, y: number, top: number) => number, c: T, deep = 160): T | null {
  const [x, y, z] = c.o, top = z + 10, e = ground(x, y, top); let f = e <= top ? e : -1e9
  // only what lies under open air is a floor: beside a wall the look begins inside it
  let open = false; for (let q = top; q > Math.max(f, z - deep); q -= 1) if (!hit(x, y, q, 3, -1, 0)) open = true; else if (open) { f = q; break }
  if (!open) return c
  if (f < z - deep) return null
  const d = f - z; if (Math.abs(d) < 1.5) return c
  return { ...c, o: [x, y, Math.round(f * 10) / 10] as V3, ...(d < -75 && /cover_/.test(c.cls ?? '') ? { cls: 'node_pathnode' } : {}) }
}
export function mend<T extends Spot>(hit: Hit, c0: T, free: (o: V3) => boolean): T {
  const c = settle(hit, c0)
  if (!/cover_/.test(c.cls ?? '') || sees(hit, c) > 1) return c
  const s = side(c.cls), [x, y] = dir(c.yaw)
  if (s) for (let d = 4; d <= 28; d += 4) { const o: V3 = [c.o[0] - y * s * d, c.o[1] + x * s * d, c.o[2]], q = { ...c, o }; if (free(o) && sees(hit, q) > 1) return q }
  return { ...c, cls: 'node_pathnode' }
}
