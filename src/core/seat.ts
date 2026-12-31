import type { Obj } from './schema.ts'
import type { Brush, V3 } from './mapfile.ts'
import type { Plan } from './plan.ts'
import { builtBrushes } from './built.ts'
import { Xf } from './mapfile.ts'
import { floorAt, zOf } from './storey.ts'

/** how far before the wall end of a prison bunk a sitting man has his feet, and how far to its sides he may sit */
export const SITS = 22, ALONG = 26
export interface Sit { p: V3; yaw: number; /** nothing stands under him: a bunk is put there */ bench: boolean; /** lifted by hand */ up: number }
export const sitting = (o: Obj) => o.t === 'soldier' && !!o.d.captive && (o.d.cpose ?? 'sit') === 'sit'
const SOFT = /bed|cot|stretcher|chair|sofa|couch|bench|stool|crate|box|barrel|bunk|plank/i
/** where a prisoner really sits: on the bunk beside him, else on one of his own */
export function sitOf(o: Obj, objs: Obj[], at: (o: Obj) => V3): Sit {
  const a = at(o), rad = Math.PI / 180, me: Sit = { p: a, yaw: o.yaw, bench: false, up: 0 }, how = o.d.cseat ?? ''; if (how === 'none') return { ...me, up: Number(o.d.csith) || 0 }
  let best = 60, hit: Sit | null = null, taken = false, floor = a[2]
  const hip = [a[0] - Math.cos(o.yaw * rad) * 12, a[1] - Math.sin(o.yaw * rad) * 12]
  for (const h of objs) {
    if (h.hidden || h === o) continue
    if (h.t === 'house') {
      const w0 = at(h), w: V3 = [w0[0], w0[1], w0[2] + 6 /* the floor lies this high, see placeAt */], X = new Xf(h.yaw, w), r = (h.yaw * rad), dx = a[0] - w[0], dy = a[1] - w[1], x = dx * Math.cos(r) + dy * Math.sin(r), y = dy * Math.cos(r) - dx * Math.sin(r); if (Math.abs(x) > h.d.w / 2 || Math.abs(y) > h.d.l / 2) continue
      const f = Math.max(0, floorAt(h, a[2] - w[2] + 12)), z = zOf(h, f); floor = w[2] + z
      for (const i of ((h.d.plan as Plan | undefined)?.floors?.[f]?.items ?? [])) {
        const p = X.pt([i.x, i.y, z + i.z]), yaw = h.yaw + i.yaw
        if (i.m !== 'plank') { if (SOFT.test(i.m) && Math.hypot(p[0] - hip[0], p[1] - hip[1]) < 34) taken = true; continue }
        const c = Math.cos(yaw * rad), s = Math.sin(yaw * rad), u = [p[0] + c * SITS, p[1] + s * SITS], side = Math.max(-ALONG, Math.min(ALONG, (a[0] - u[0]) * -s + (a[1] - u[1]) * c)), q: V3 = [u[0] - s * side, u[1] + c * side, p[2]], d = Math.hypot(q[0] - a[0], q[1] - a[1])
        if (d < best) { best = d; hit = { p: q, yaw: (yaw % 360 + 360) % 360, bench: false, up: 0 } }
      }
    } else if (h.t === 'prop' && SOFT.test(String(h.d.model)) && !/weapon/.test(String(h.d.model))) { const p = at(h); if (Math.hypot(p[0] - hip[0], p[1] - hip[1]) < 34 && Math.abs(p[2] - a[2]) < 30) taken = true }
  }
  if (hit && how !== 'bunk') return hit
  if (Math.abs(a[2] - floor) > 40) floor = a[2]
  return { p: [a[0], a[1], taken && how !== 'bunk' ? a[2] : floor], yaw: o.yaw, bench: how === 'bunk' || !taken, up: 0 }
}
/** the bunk under him */
export function benchOf(s: Sit, board: string): Brush[] { const r = s.yaw * Math.PI / 180; return s.bench ? builtBrushes({ model: 'plank', p: [s.p[0] - Math.cos(r) * SITS, s.p[1] - Math.sin(r) * SITS, s.p[2]], ang: [0, ((s.yaw % 360) + 360) % 360, 0] }, board) : [] }
/** where a figure of a scene stands at a moment: the clips of the castle turn round the man who sits */
export const NODE = [30.2, 6.4]
export function sceneAt(s: Sit, a: { delta: { rf: number[]; yaw: number[][]; pf: number[]; pos: number[][] } }, frame: number): { p: V3; yaw: number } {
  const w = (s.yaw + 180) * Math.PI / 180, c = Math.cos(w), n = Math.sin(w), last = (f: number[]) => { let k = 0; f.forEach((x, i) => { if (x <= frame) k = i }); return k }, d = a.delta.pos[last(a.delta.pf)] ?? [0, 0, 0], q = a.delta.yaw[last(a.delta.rf)], x = d[0] - NODE[0], y = d[1] - NODE[1]
  return { p: [s.p[0] + x * c - y * n, s.p[1] + x * n + y * c, s.p[2] + s.up], yaw: s.yaw + 180 + (q ? 2 * Math.atan2(q[q.length - 2], q[q.length - 1]) * 180 / Math.PI : 0) }
}
