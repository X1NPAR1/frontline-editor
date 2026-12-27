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
  if (!/cover_|conceal/.test(c.cls ?? '') || !hit(c.o[0], c.o[1], c.o[2], 15)) return c
  const [x, y] = dir(c.yaw); for (let d = 2; d <= 32; d += 2) { const o: V3 = [c.o[0] - x * d, c.o[1] - y * d, c.o[2]]; if (!hit(o[0], o[1], o[2], 16)) return { ...c, o } }
  return c
}
export function mend<T extends Spot>(hit: Hit, c0: T, free: (o: V3) => boolean): T {
  const c = settle(hit, c0)
  if (!/cover_/.test(c.cls ?? '') || sees(hit, c) > 1) return c
  const s = side(c.cls), [x, y] = dir(c.yaw)
  if (s) for (let d = 4; d <= 28; d += 4) { const o: V3 = [c.o[0] - y * s * d, c.o[1] + x * s * d, c.o[2]], q = { ...c, o }; if (free(o) && sees(hit, q) > 1) return q }
  return { ...c, cls: 'node_pathnode' }
}
