/** Which way a door opens: into the house or out of it, and for a door without a house to one side or the other. */
import { FULL, room } from './swing.ts'
import type { Leaf, Solid } from './swing.ts'
import type { V3 } from './mapfile.ts'
export type Way = '' | 'in' | 'out'
/** which side of an outer door is the house: a direction in the plan, or null for a door that is not at the outside.
 *  `b`: the outline of the house, `m`: how far from it a door may lie. Everything in the coordinates of the house */
export function inward(mid: ArrayLike<number>, leaf: number, b: ArrayLike<number>, m: number): [number, number] | null {
  const [x, y] = [mid[0], mid[1]], E4 = [x - b[0], y - b[1], b[2] - x, b[3] - y], a = (leaf + 90) * Math.PI / 180, nx = Math.cos(a), ny = Math.sin(a)
  if (Math.min(...E4) < -24) return null; const D = [[1, 0], [0, 1], [-1, 0], [0, -1]].map((q, i) => [q[0] * nx + q[1] * ny, E4[i]]).filter(q => Math.abs(q[0]) > .7).sort((u, v) => u[1] - v[1])[0]; if (!D || D[1] > m) return null
  const k = D[0] > 0 ? 1 : -1; return [nx * k, ny * k]
}
/** the turn of a leaf: 1 to the left, -1 to the right, 0: not said. `leaf`: where the shut leaf points, `inn`: the inside */
export function wayTurn(way: Way | undefined, leaf: number, inn: ArrayLike<number> | null): number {
  if (!way) return 0; const a = (leaf + 90) * Math.PI / 180, L = ((Math.round(leaf) % 360) + 360) % 360, k = inn ? Math.cos(a) * inn[0] + Math.sin(a) * inn[1] > 0 ? 1 : -1 : L < 180 ? 1 : -1; return way === 'in' ? k : -k
}
/** a side that was chosen counts as long as there is room on it, or none on the other side either */
export const wayHolds = (way: number, tl: number, tr: number) => !!way && ((way > 0 ? tl : tr) >= 25 || (way > 0 ? tr : tl) < 25)
/** degrees a door is turned that stands open at the start, by the same rule as in the game */
export function standing(S: Solid[], l: Leaf, right: boolean, way: number): number {
  const tl = room(S, l, 1), tr = room(S, l, -1), at = (s: number) => s > 0 ? tl : tr; let s = right ? -1 : 1; if (wayHolds(way, tl, tr)) s = way; else if (at(s) < 40 && at(-s) > 40) s = -s
  return s * (at(s) < 12 ? FULL : at(s))
}
export const lenOf = (l: { mid: V3; hinge: V3 }) => Math.hypot(l.mid[0] - l.hinge[0], l.mid[1] - l.hinge[1]) * 2
