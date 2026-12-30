/** How high the storeys of a house are. Every height inside a house goes through here: a floor, the storey of a point, the top of the walls. */
import type { Obj } from './schema.ts'
/** the height of a storey nobody changed, and that of a cellar */
export const FLOOR_H = 136
/** the stairs have 17 steps; the game lets nobody climb a step higher than 18 */
export const STEPS = 17, HIGHEST = 248
const high = (v: unknown) => Math.max(FLOOR_H, Math.min(HIGHEST, Number(v) || FLOOR_H))
/** from this floor to the next one: the ground floor has its own height, the others share one */
export const hOf = (o: Obj, f: number): number => f < 0 || o.d.cellar ? FLOOR_H : high(f ? o.d.fh1 : o.d.fh0)
/** where the floor of a storey lies; the one after the last is the top of the walls */
export const zOf = (o: Obj, f: number): number => f <= 0 ? f * FLOOR_H : hOf(o, 0) + (f - 1) * hOf(o, 1)
/** the storey this height belongs to; below the ground floor it is -1 and lower */
export const floorAt = (o: Obj, z: number): number => { if (z < 0) return Math.floor(z / FLOOR_H); const a = hOf(o, 0); return z < a ? 0 : 1 + Math.floor((z - a) / hOf(o, 1) + 1e-6) }
