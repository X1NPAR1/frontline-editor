/** Path points need room: the game links none that stands inside a bush or in something that lies on the ground, and an area without such a point can be cut off. */
import type { Patch, V3 } from './mapfile.ts'
import { sees, type Hit } from './view.ts'
interface Spot { cls: string; o: V3; yaw: number; name?: string; way?: unknown }
/** a plant the game does not let through, `r` half as thick as its stem */
export interface Lump { p: V3; r: number }
/** measured in the game: the points it calls "in solid" lie this near to the middle of the plant, without half a man. Tufts of grass have none */
const STEM: Record<string, number> = { genericshrub: 21, tallshrub: 21, fullspikeyshrub: 13, roundfullshrub: 7 }
export const stem = (model: string) => STEM[model] ?? (/tree|spruce|pine|fir(high)?/.test(model) ? 21 : /shrub|bush/.test(model) ? 13 : 0)
/** half of the box the game tries at a point */
const HALF = 16, CELL = 128
class Grid<T> {
  m = new Map<string, T[]>()
  put(x0: number, y0: number, x1: number, y1: number, t: T) { for (let x = Math.floor(x0 / CELL); x <= Math.floor(x1 / CELL); x++) for (let y = Math.floor(y0 / CELL); y <= Math.floor(y1 / CELL); y++) { const k = x + ',' + y, l = this.m.get(k); l ? l.push(t) : this.m.set(k, [t]) } }
  at(x: number, y: number) { return this.m.get(Math.floor(x / CELL) + ',' + Math.floor(y / CELL)) ?? [] }
}
/** gives back the point where it has room, a little aside or on top of what lies there, or null when there is none */
export function roomy(lumps: Lump[], sheets: Patch[], hit: Hit): { <T extends Spot>(n: T): T | null; /** where between two heights the feet of a man have room there */ stand(x: number, y: number, low: number, high: number): number | null; /** the floor under a point that hangs in the air */ down(x: number, y: number, z: number, ground: number): number } {
  const L = new Grid<Lump>(), T = new Grid<V3[]>()
  for (const l of lumps) { const r = l.r + HALF; L.put(l.p[0] - r, l.p[1] - r, l.p[0] + r, l.p[1] + r, l) }
  for (const q of sheets) { if (/^(common|sky|sfx)\//.test(q.sh)) continue; 
    for (let r = 0; r + 1 < q.rows.length; r++) for (let c = 0; c + 1 < q.rows[r].length; c++) { const [a, b, e, g] = [q.rows[r][c], q.rows[r + 1][c], q.rows[r][c + 1], q.rows[r + 1][c + 1]]; for (const t of [[a, b, e], [b, g, e]]) { const t3 = t.map(v => [v[0], v[1], v[2]] as V3), D = area(t3); if (Math.abs(D) > 24) T.put(Math.min(...t3.map(v => v[0])), Math.min(...t3.map(v => v[1])), Math.max(...t3.map(v => v[0])), Math.max(...t3.map(v => v[1])), t3) } } }
  const inLump = (x: number, y: number, z: number) => L.at(x, y).some(l => Math.abs(l.p[2] - z) < 70 && Math.hypot(x - l.p[0], y - l.p[1]) < l.r + HALF)
  /** the highest thing that lies there, from just over the floor to the height of a low wall */
  const lying = (x: number, y: number, z: number) => { let h = z; for (const [i, j] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const px = x + i * HALF, py = y + j * HALF; for (const t of T.at(px, py)) { const w = height(t, px, py); if (w !== null && w > h && w > z + 2 && w < z + 40) h = w } } return h }
  const at = (x: number, y: number, z: number): V3 | null => { if (inLump(x, y, z)) return null; const f = lying(x, y, z); let h = f > z ? f + 2 : z
    // the foot of a house or a kerb: he stands on it
    for (let k = 0; k < 18 && hit(x, y, h, HALF, 0, 70); k++) h++
    // the game lets the point down onto what is under it: a little too high does no harm, a little too low does
    if (h > z) h += 4
    return h > z && (hit(x, y, h, 14) || inLump(x, y, h)) ? null : [x, y, h] }
  const stand = (x: number, y: number, low: number, high: number): number | null => {
    if (inLump(x, y, low)) return null; const f = lying(x, y, low); let h = f > low ? f : low
    for (; h <= high; h += 1.5) if (!hit(x, y, h, 15, 0, 70)) return h
    return null
  }
  /** a point may hang in the air, as those of the houses of the game do: the floor under it */
  const down = (x: number, y: number, z: number, ground: number): number => {
    let h = z; while (h > ground && h > z - 80 && !hit(x, y, h - 1, 15, 0, 70)) h--
    let f = h; for (const [i, j] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const px = x + i * HALF, py = y + j * HALF; for (const t of T.at(px, py)) { const w = height(t, px, py); if (w !== null && w > f && w <= z + 1) f = w } }
    return Math.max(f, Math.min(z, ground)) }
  return Object.assign(<T extends Spot>(n: T): T | null => {
    const o = at(...n.o); if (o && o[2] - n.o[2] <= 24) return o[2] === n.o[2] ? n : { ...n, o }
    // named ones and ways through a door stay where they were put
    if (n.name || n.way) return o ? { ...n, o } : n
    const cover = /cover_|conceal/.test(n.cls), a0 = n.yaw * Math.PI / 180, A = cover ? [Math.PI / 2, -Math.PI / 2] : [0, 1, 2, 3, 4, 5, 6, 7].map(i => i * Math.PI / 4)
    for (const d of [16, 28, 40, 52]) for (const a of A) { const x = n.o[0] + Math.cos(a0 + a) * d, y = n.o[1] + Math.sin(a0 + a) * d, q = at(x, y, n.o[2]); if (q && q[2] - n.o[2] <= 24 && !hit(q[0], q[1], q[2], 15)) { const m = { ...n, o: q }; if (!cover || /stand|crouch/.test(n.cls) && hit(x + Math.cos(a0) * 34, y + Math.sin(a0) * 34, q[2], 4, 18, 30) && sees(hit, m) > 1) return m } }
    // no free floor near by: rather on the table than nowhere
    return o ? { ...n, o } : null
  }, { stand, down })
}
const area = (t: V3[]) => (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])
function height(t: V3[], x: number, y: number): number | null {
  const D = area(t), u = ((x - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (y - t[0][1])) / D, v = ((t[1][0] - t[0][0]) * (y - t[0][1]) - (x - t[0][0]) * (t[1][1] - t[0][1])) / D
  return u < -.001 || v < -.001 || u + v > 1.001 ? null : t[0][2] + (t[1][2] - t[0][2]) * u + (t[2][2] - t[0][2]) * v
}
