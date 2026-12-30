import type { Obj } from './schema.ts'
import { VEH } from './schema.ts'

/** a bend up to this many degrees is taken at full speed */
const EASY = 22
/** the speed a driver takes for a bend of so many degrees, in mph; 0: no need to slow down */
export const bendSpeed = (deg: number): number => deg <= EASY ? 0 : Math.max(6, Math.round(30 * Math.pow(EASY / deg, 1.05)))
/** how sharply the way turns between three points, in degrees */
export function turn(a: number[], b: number[], c: number[]): number { const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], n = Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]); return n ? Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / n))) * 180 / Math.PI : 0 }
/** for every vehicle waypoint with a sharp turn: the speed for it */
export function bends(objs: Obj[]): Map<string, number> {
  const by = new Map(objs.filter(o => o.t === 'vwp').map(o => [o.id, o])), before = new Map<string, Obj[]>(), out = new Map<string, number>(), next = (o: Obj) => ((o.d.links ?? []) as { to: string }[]).map(l => by.get(l.to)!).filter(Boolean)
  for (const o of by.values()) for (const n of next(o)) before.set(n.id, [...before.get(n.id) ?? [], o])
  for (const o of by.values()) { let worst = 0; for (const a of before.get(o.id) ?? []) for (const c of next(o)) worst = Math.max(worst, turn(a.p, o.p, c.p)); const m = o.d.steer ? 0 : bendSpeed(worst); if (m) out.set(o.id, m) }
  return out
}
/** a plane comes to this waypoint */
export function flown(objs: Obj[], id: string): boolean { const by = new Map(objs.map(o => [o.id, o])), seen = new Set<string>(), Q = objs.filter(o => o.t === 'vehicle' && VEH[o.d.veh]?.air && o.d.route).map(o => o.d.route as string); for (const q of Q) { if (seen.has(q)) continue; seen.add(q); if (q === id) return true; for (const l of (by.get(q)?.d.links ?? []) as { to: string }[]) Q.push(l.to) } return false }
export interface Trip { m: number; sec: number; bends: number; stops: number; loop: boolean; end: string }
/** the way a vehicle drives, told in metres and seconds. Where the way forks the likeliest branch is taken */
export function trip(objs: Obj[], v: Obj): Trip | null {
  const by = new Map(objs.map(o => [o.id, o])), B = v.d.nobend || VEH[v.d.veh]?.air ? new Map<string, number>() : bends(objs); let o = by.get(v.d.route); if (!o || o.t !== 'vwp') return null
  const seen = new Set<string>(), r: Trip = { m: 0, sec: 0, bends: 0, stops: 0, loop: false, end: o.id }
  while (o) {
    if (seen.has(o.id)) { r.loop = true; break } seen.add(o.id); r.end = o.id; if (seen.size > 1 && B.has(o.id)) r.bends++
    const wait = (o.d.acts ?? []).filter((a: any) => !a.off && !a.bg && a.t === 'wait').reduce((n: number, a: any) => n + (+a.a.sec || 0), 0); if (wait) r.stops++, r.sec += wait
    const L = [...(o.d.links ?? [])].sort((a: any, b: any) => (b.w ?? 1) - (a.w ?? 1)), n = L.map((l: any) => by.get(l.to)).find(Boolean) as Obj | undefined; if (!n) break
    const d = Math.hypot(n.p[0] - o.p[0], n.p[1] - o.p[1]); r.m += d * .0254; r.sec += d / ((o.d.speed || v.d.speed || 12) * 17.6); o = n
  }
  // slowing down for the end and for each bend costs a little
  r.sec += (r.loop ? 0 : 2) + r.bends; r.m = Math.round(r.m); r.sec = Math.round(r.sec); return r
}
