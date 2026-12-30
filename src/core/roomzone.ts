/** A zone that fits a room or a whole storey of a house, so that a scene can start when somebody walks in. */
import { newObj } from './defaults.ts'
import { roomAt } from './planedit.ts'
import type { L, Obj, Project, Vec } from './schema.ts'
import { floorAt, hOf, zOf } from './storey.ts'
const place = (h: Obj, x: number, y: number, z: number): Vec => { const a = h.yaw * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), r = (v: number) => Math.round(v * 10) / 10; return [r(h.p[0] + x * c - y * s), r(h.p[1] + x * s + y * c), r(h.p[2] + z)] }
const local = (h: Obj, at: number[]): [number, number, number] => { const a = -h.yaw * Math.PI / 180, x = at[0] - h.p[0], y = at[1] - h.p[1]; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), at[2] - h.p[2]] }
/** men stand on the floor and their feet count: the zone begins a little below it and ends below the ceiling */
const box = (p: Project, h: Obj, f: number, r: number[], name: string): Obj => newObj(p, 'zone', place(h, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, zOf(h, f) + 2), h.yaw, { w: Math.round(r[2] - r[0]), l: Math.round(r[3] - r[1]), h: hOf(h, f) - 24 }, name)
/** the room at this place; null outside the walls */
export function roomZone(p: Project, h: Obj, at: number[], name = ''): Obj | null {
  if (h.t !== 'house' || h.d.noin) return null; const [x, y, z] = local(h, at); if (z < -40) return h.d.bod ? storeyZone(p, h, -1, name) : null
  const f = Math.max(0, Math.min(h.d.fl - 1, floorAt(h, z + 24))), r = roomAt(h, f, x, y); if (!r) return null
  // a room with corners: its largest rectangle, or the part that was clicked when that is another one
  const b = r.best, on = x > b[0] && x < b[2] && y > b[1] && y < b[3], c = r.cells.find(q => x > q[0] && x < q[2] && y > q[1] && y < q[3]); return box(p, h, f, on || !c || Math.min(c[2] - c[0], c[3] - c[1]) < 40 ? b : c, name)
}
/** everything on one storey */
export const storeyZone = (p: Project, h: Obj, f: number, name = ''): Obj => box(p, h, f, [-h.d.w / 2 + 12, -h.d.l / 2 + 12, h.d.w / 2 - 12, h.d.l / 2 - 12], name)
export const storeyName = (f: number): L => f < 0 ? ['Bodrum', 'Cellar'] : f ? [`${f}. kat`, `Floor ${f}`] : ['Zemin kat', 'Ground floor']
