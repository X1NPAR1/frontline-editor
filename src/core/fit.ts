/** How a thing lies on a slope: a tank, a crate or a gun follows the ground, a tree or a lamp post stays upright. */
import { VEH, itemLook } from './schema.ts'
import type { Obj } from './schema.ts'
import type { Ground } from './world.ts'

const STRAIGHT = /tree|shrub|grass|bush|brush_|hedgrow|pine|spruce|fir(high)?$|foliage|ivy|vine|lamp|light|post|pole|sign|tower|fence|gate|flag|cross|chimney|ladder|door|window|curtain|picture|clock|rope|wire|shadow|decal|telegraph|chandelier/
const rad = Math.PI / 180, MAX = Math.tan(40 * rad)
/** can this thing lie on a slope at all */
export const canFit = (o: { t: string; d: any }) => o.t === 'vehicle' ? !VEH[o.d.veh ?? 'truck']?.air : o.t === 'prop' || o.t === 'item'
export const fits = (o: { t: string; d: any }) => canFit(o) && o.d.fit !== 'off' && !o.d.pitch && !o.d.roll && !o.d.keys?.length && !o.d.shove && (o.d.fit === 'on' || (o.t !== 'prop' || !STRAIGHT.test(o.d.model ?? '')) && !(o.t === 'item' && o.d.pose === 'lean' && !itemLook(o.d).box))
/** pitch and roll that bring the upper side of a thing with this yaw to the direction n */
export function toNormal(n: number[], yaw: number): [number, number] {
  const c = Math.cos(yaw * rad), s = Math.sin(yaw * rad), a = n[0] * c + n[1] * s, b = n[1] * c - n[0] * s
  return [Math.atan2(a, n[2]) / rad, -Math.asin(Math.max(-1, Math.min(1, b))) / rad].map(v => Math.round(v * 100) / 100 + 0) as [number, number]
}
/** b: back, right, front, left; foot: how far the model reaches below its own origin */
export function lean(g: Ground, o: Obj, b?: number[] | null, foot = 0): { pitch: number; roll: number; up: number } {
  if (o.t === 'house') return { pitch: 0, roll: 0, up: 0 } // its `pitch` is the slope of the roof
  const same = { pitch: o.d.pitch ?? 0, roll: o.d.roll ?? 0, up: 0 }; if (!fits(o)) return same
  if (o.d.nrm) { const [pitch, roll] = toNormal(o.d.nrm, o.yaw); return { pitch, roll, up: 0 } }
  if (g.floor) g.from(o.p[2])
  const h0 = g.at(o.p[0], o.p[1]), z = o.p[2] - (g.floor ? h0 : 0); if (Math.abs(z) > 4 && Math.abs(z - foot) > 6) return same
  if (o.t === 'vehicle') { const q = VEH[o.d.veh ?? 'truck'].box; b = [q[0], q[1], q[3], q[4]] } else if (o.t === 'item') b = [-18, -8, 18, 8]
  if (!b) return same
  const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, rx = Math.max(6, (b[2] - b[0]) / 2), ry = Math.max(6, (b[3] - b[1]) / 2), c = Math.cos(o.yaw * rad), s = Math.sin(o.yaw * rad), P: number[][] = []
  for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
    const u = i * rx, v = j * ry, x = cx + u, y = cy + v, h = g.at(o.p[0] + x * c - y * s, o.p[1] + x * s + y * c) - h0
    P.push([u, v, g.floor && Math.abs(h) > 1.2 * Math.hypot(x, y) + 8 ? 0 : h]) // another floor or the edge of one
  }
  const sum = (f: (q: number[]) => number) => P.reduce((a, q) => a + f(q), 0), k = (v: number) => Math.max(-MAX, Math.min(MAX, v))
  const m = sum(q => q[2]) / 9, sx = k(sum(q => q[0] * q[2]) / sum(q => q[0] ** 2)), sy = k(sum(q => q[1] * q[2]) / sum(q => q[1] ** 2))
  if (Math.hypot(sx, sy) < .01) return same
  // on bumps a vehicle rests on the highest place under it, small things sink in a little
  const rest = Math.max(0, ...P.map(q => q[2] - m - sx * q[0] - sy * q[1])) * (o.t === 'vehicle' ? 1 : .5), l = Math.hypot(sx, sy, 1), n = [(-sx * c + sy * s) / l, (-sx * s - sy * c) / l, 1 / l], [pitch, roll] = toNormal(n, o.yaw)
  return { pitch, roll, up: Math.round((m - sx * cx - sy * cy + rest) * 10) / 10 }
}
