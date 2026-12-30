/** How high the storeys of a house are. Every height inside a house goes through here: a floor, the storey of a point, the top of the walls. */
import type { Obj } from './schema.ts'
/** the height of a storey nobody changed, and that of a cellar */
export const FLOOR_H = 136
/** the stairs have 17 steps; the game lets nobody climb a step higher than 18 */
export const STEPS = 17, HIGHEST = 248
const high = (v: unknown) => Math.max(FLOOR_H, Math.min(HIGHEST, Number(v) || FLOOR_H))
/** from this floor to the next one: every storey has its own height; one that was never set is as high as the first upper one */
export const hOf = (o: Obj, f: number): number => f < 0 || o.d.cellar ? FLOOR_H : high(f ? f > 1 ? o.d['fh' + Math.min(3, f)] ?? o.d.fh1 : o.d.fh1 : o.d.fh0)
/** a new height for one storey leaves the others as they are, also those that only followed it so far */
export const ownHeights = (d: Record<string, any>, c: Record<string, any>): Record<string, any> => c.fh1 === undefined ? c : { ...Object.fromEntries([2, 3].filter(n => (d.fl ?? 2) > n && d['fh' + n] === undefined).map(n => ['fh' + n, d.fh1 ?? FLOOR_H])), ...c }
/** where the floor of a storey lies; the one after the last is the top of the walls */
export const zOf = (o: Obj, f: number): number => { if (f <= 0) return f * FLOOR_H; let z = 0; for (let i = 0; i < f; i++) z += hOf(o, i); return z }
/** the storey this height belongs to; below the ground floor it is -1 and lower */
export const floorAt = (o: Obj, z: number): number => { if (z < 0) return Math.floor(z / FLOOR_H); let f = 0, top = hOf(o, 0); while (z >= top - 1e-6 && f < 64) top += hOf(o, ++f); return f }
