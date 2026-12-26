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
export function mend<T extends Spot>(hit: Hit, c: T, free: (o: V3) => boolean): T {
  if (!/cover_/.test(c.cls ?? '') || sees(hit, c) > 1) return c
  const s = side(c.cls), [x, y] = dir(c.yaw)
  if (s) for (let d = 4; d <= 28; d += 4) { const o: V3 = [c.o[0] - y * s * d, c.o[1] + x * s * d, c.o[2]], q = { ...c, o }; if (free(o) && sees(hit, q) > 1) return q }
  return { ...c, cls: 'node_pathnode' }
}
