/** Rooms the user keeps under a name of his own and puts into any house: look, use and furniture, measured from the middle of the room. */
import { layOf } from './house.ts'
import * as E from './planedit.ts'
import type { PItem, Plan, PRoom } from './plan.ts'
import type { Obj } from './schema.ts'
export interface RoomKept { name: string; w: number; l: number; set: Partial<PRoom>; items: Omit<PItem, 'id'>[] }
const LOOK = ['use', 'was', 'wall', 'floor', 'ceil', 'dado', 'lamp', 'name'] as const
/** the room at this place as something one can keep; furniture put there by the program comes along as single things */
export function takeRoom(o: Obj, f: number, x: number, y: number, name: string): RoomKept | null {
  const q = E.takeOver(o, f, x, y), h = E.withPlan(o, q.plan), F = layOf(h).floors[f], r = F?.at(x, y); if (!r || r.set.shut) return null
  const [x0, y0, x1, y1] = r.best, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, set: Record<string, any> = {}; for (const k of LOOK) if (r.set[k] !== undefined && r.set[k] !== '') set[k] = r.set[k]
  set.name = name; const items = (h.d.plan as Plan).floors[f].items.filter(i => F.at(i.x, i.y) === r).map(({ id: _i, seat: _s, ...i }) => ({ ...i, x: Math.round((i.x - cx) * 10) / 10, y: Math.round((i.y - cy) * 10) / 10 }))
  return { name, w: Math.round(x1 - x0), l: Math.round(y1 - y0), set, items }
}
/** puts a kept room into this one. What stands near a wall keeps its distance to it; what finds no place is left out and counted */
export function useRoom(o: Obj, f: number, x: number, y: number, k: RoomKept): { plan: Plan; left: number } | null {
  const r0 = E.roomAt(o, f, x, y); if (!r0 || r0.set.shut || r0.set.own) return null
  const blank = Object.fromEntries(LOOK.map(q => [q, undefined])), h0 = E.withPlan(o, E.setRoom(o, f, x, y, { ...blank, ...k.set })), F0 = layOf(h0).floors[f], me = F0.at(x, y)!; let p = E.clearItems(h0, f, x, y), left = 0
  const [x0, y0, x1, y1] = me.best, W = x1 - x0, L = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, turn = (k.w > k.l) !== (W > L) && Math.abs(k.w - k.l) > 24 && Math.abs(W - L) > 24
  const fit = (v: number, a: number, b: number) => Math.abs(a - b) < 1 ? v : Math.abs(v) > a / 2 * .45 ? Math.sign(v) * Math.max(0, b / 2 - (a / 2 - Math.abs(v))) : v * b / a
  // large things first, then what lies on them
  for (const i of [...k.items].sort((a, b) => a.z - b.z)) {
    const q = turn ? { x: -i.y, y: i.x, yaw: (i.yaw + 90) % 360 } : i, a = turn ? k.l : k.w, b = turn ? k.w : k.l, n = E.addAs(E.withPlan(o, p), f, { ...i, x: cx + fit(q.x, a, W), y: cy + fit(q.y, b, L), yaw: q.yaw })
    const h = E.withPlan(o, n.plan), it = n.plan.floors[f].items.at(-1)!; if (layOf(h).floors[f].at(it.x, it.y)?.i !== me.i || E.itemClash(h, f, it)) { left++; continue } p = n.plan
  }
  return { plan: p, left }
}
/** a kept room as it comes from a file, or null */
export function readRoom(v: any): RoomKept | null {
  if (!v || typeof v.name !== 'string' || !(+v.w > 0) || !(+v.l > 0) || !v.set || typeof v.set !== 'object' || !Array.isArray(v.items)) return null
  const items = v.items.filter((i: any) => i && typeof i.m === 'string' && [i.x, i.y, i.z, i.yaw].every(Number.isFinite)).slice(0, 400), set = Object.fromEntries(LOOK.filter(k => ['string', 'boolean'].includes(typeof v.set[k])).map(k => [k, v.set[k]])); return { name: v.name.slice(0, 60), w: +v.w, l: +v.l, set, items }
}
