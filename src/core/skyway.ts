/** The way of a plane stays up in the air: a new point keeps the height of the one before it, and points that lie on the ground are found. */
import type { Obj, Project, Vec } from './schema.ts'
import { VEH } from './schema.ts'
import type { Ground } from './world.ts'
import { worldPos } from './world.ts'

/** how high a plane flies when nobody has said anything, and what still counts as lying on the ground */
export const FLY = 900, LOW = 150
/** the points a plane passes, in order */
export function pointsOf(objs: Obj[], v: Obj): Obj[] {
  const by = new Map(objs.filter(o => o.t === 'vwp').map(o => [o.id, o])), out: Obj[] = [], seen = new Set<string>(), go = [String(v.d.route ?? '')]
  while (go.length) { const o = by.get(go.shift()!); if (!o || seen.has(o.id)) continue; seen.add(o.id); out.push(o); for (const l of o.d.links ?? []) go.push(l.to) }
  return out
}
const flies = (o: Obj) => o.t === 'vehicle' && !!VEH[o.d.veh]?.air && !o.d.move && !!o.d.route
/** does a plane come through this point? */
export const inSky = (objs: Obj[], id: string) => objs.some(v => flies(v) && pointsOf(objs, v).some(o => o.id === id))
const over = (g: Ground, o: { p: Vec }) => worldPos(g, o)[2] - (g.floor ? 0 : g.at(o.p[0], o.p[1]))
/** the height to write down at a place so that the plane neither climbs nor dives, even over a hill */
export const levelAt = (g: Ground, z: number, x: number, y: number) => Math.round(g.floor ? z : Math.max(LOW, z - g.at(x, y)))
/** the height of the point that follows `o`, or nothing when it is an ordinary road */
export const nextHeight = (objs: Obj[], g: Ground, o: Obj, x: number, y: number): number | undefined => o.t === 'vwp' && (inSky(objs, o.id) || !g.floor && over(g, o) > LOW * 2) ? levelAt(g, worldPos(g, o)[2], x, y) : undefined
/** the points of this plane where it would dive to the ground, and the height they belong to */
export function lowPoints(objs: Obj[], g: Ground, v: Obj): { ids: string[]; z: number } {
  const L = flies(v) ? pointsOf(objs, v) : []; if (!L.length) return { ids: [], z: 0 }
  const top = Math.max(...L.map(o => worldPos(g, o)[2])), up = L.filter(o => over(g, o) >= LOW)
  if (g.floor) { const ids = L.filter(o => top - worldPos(g, o)[2] > 500).map(o => o.id); return { ids, z: top } }
  return { ids: L.filter(o => over(g, o) < LOW).map(o => o.id), z: up.length ? Math.max(...up.map(o => worldPos(g, o)[2])) : top + FLY }
}
/** lifts them to where the plane flies */
export function lift(p: Project, g: Ground, id: string): Project {
  const v = p.objs.find(o => o.id === id), { ids, z } = v ? lowPoints(p.objs, g, v) : { ids: [] as string[], z: 0 }; if (!ids.length) return p
  return { ...p, objs: p.objs.map(o => ids.includes(o.id) ? { ...o, p: [o.p[0], o.p[1], levelAt(g, z, o.p[0], o.p[1])] as Vec } : o) }
}
