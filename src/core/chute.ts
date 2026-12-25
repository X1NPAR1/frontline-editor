/** Jumps by parachute as in Pathfinder: where the plane flies, where the men leave it and where they come down.
 *  The map file, the check and the picture on the map all use the same plan. */
import { newObj } from './defaults.ts'
import type { Obj, Project } from './schema.ts'
import type { V3 } from './mapfile.ts'
/** how much longer or shorter he hangs in the air */
export const FALLS: Record<string, number> = { vslow: 2, slow: 1.45, mid: 1, fast: .7, vfast: .5 }
export interface Jump { /** flight direction above the landing place, degrees */ yaw: number; dir: [number, number]; /** the point above the landing place */ mid: V3; /** way of the plane */ path: V3[]; /** index of the point the player's plane starts from */ cut: number; land: V3[]; /** seconds from the plane to the ground */ fall: number; drift: number; speed: number }
export const DRIFT = 500, SPEEDS: Record<string, number> = { slow: 700, mid: 1000, fast: 1500 }
export const jumps = (o: Obj) => (o.t === 'soldier' || o.t === 'player') && !!o.d.chute && !o.d.scn
/** men who are there from the start and have no plane of their own leave the same plane as the player */
export const sharesPlane = (o: Obj, pl?: Obj) => !!pl?.d.chute && o.t === 'soldier' && !!o.d.chute && (o.d.start ?? 'begin') === 'begin' && !o.d.cfrom && !o.d.cto
const unit = (x: number, y: number): [number, number] => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] }
/** straight on until the edge of the world */
const outTo = (a: V3, d: [number, number], edge: number): V3 => { let t = Infinity; for (const k of [0, 1]) if (Math.abs(d[k]) > 1e-6) t = Math.min(t, ((d[k] > 0 ? edge : -edge) - a[k]) / d[k]); return t > 0 && t < 1e6 ? [a[0] + d[0] * t, a[1] + d[1] * t, a[2]] : a }
/** every man gets a landing place of his own, where he comes down now, to be moved one by one */
export function ownSpots(p: Project, id: string, at: (x: number, y: number) => number, name = ''): { p: Project; ids: string[] } {
  const o = p.objs.find(q => q.id === id); if (!o) return { p, ids: [] }; const q = { ...p }, N = jumpPlan(o, p, at).land.map((l, i) => { const n = newObj(q, 'point', [Math.round(l[0]), Math.round(l[1]), p.base ? l[2] : 0], 0); if (name) n.name = `${name} ${i + 1}`; return n }), ids = N.map(n => n.id)
  return { p: { ...q, objs: [...q.objs.map(x => x.id === id ? { ...x, d: { ...x.d, cland: ids } } : x), ...N] }, ids }
}
export function jumpPlan(o: Obj, p: Project, at: (x: number, y: number) => number, edge = 0): Jump {
  const by = new Map(p.objs.map(q => [q.id, q])), pt = (i: any) => { const q = by.get(i); return q ? [q.p[0], q.p[1]] as [number, number] : undefined }, spots = (o.d.cland ?? []).map(pt).filter(Boolean) as [number, number][], n = o.t === 'player' ? 1 : Math.max(1, o.d.count ?? 1), wide = o.d.cwide ?? 350
  const land = [...Array(n)].map((_, i): V3 => {
    let x = o.p[0], y = o.p[1]
    if (o.t !== 'player' && spots.length) { const s = spots[i % spots.length], k = Math.floor(i / spots.length), a = i * 2.4, r = k ? 70 * Math.sqrt(k) : 0; x = s[0] + Math.cos(a) * r; y = s[1] + Math.sin(a) * r }
    else if (n > 1) { const a = i * 2.39996 + o.yaw * Math.PI / 180, r = wide * Math.sqrt((i + .5) / n); x += Math.cos(a) * r; y += Math.sin(a) * r }
    return [x, y, at(x, y)]
  })
  const m = [0, 1].map(k => land.reduce((s, l) => s + l[k], 0) / n), f = o.yaw * Math.PI / 180, F = pt(o.d.cfrom), T = pt(o.d.cto), far = (d: [number, number], s: number): [number, number] => [m[0] + d[0] * s, m[1] + d[1] * s]
  let d: [number, number] = [Math.cos(f), Math.sin(f)]; if (F && T) d = unit(T[0] - F[0], T[1] - F[1]); else if (F) d = unit(m[0] - F[0], m[1] - F[1]); else if (T) d = unit(T[0] - m[0], T[1] - m[1])
  const a = F ?? far(d, -4000), b = T ?? far(d, 4000), h = Math.max(1000, o.d.ch ?? 1600)
  // a curve that goes over the landing place and reaches both chosen points
  const c = [0, 1].map(k => 2 * m[k] - (a[k] + b[k]) / 2), cur = (t: number): [number, number] => [0, 1].map(k => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t * t * b[k]) as [number, number], bent = Math.abs(d[0] * (m[1] - a[1]) - d[1] * (m[0] - a[0])) > 60
  let way = (bent ? [0, .125, .25, .375, .5, .625, .75, .875, 1] : [0, .5, 1]).map(cur), mid = (way.length - 1) / 2; if (!bent) way[mid] = [m[0], m[1]]
  // the slope just before the middle, cut there: the player's plane begins where he jumps
  const back: [number, number] = [m[0] - d[0] * DRIFT, m[1] - d[1] * DRIFT], keep = way.slice(0, mid).filter(q => (q[0] - back[0]) * d[0] + (q[1] - back[1]) * d[1] < -200); way = [...keep, back, ...way.slice(mid)]
  let top = at(m[0], m[1]) + h; for (let i = 0; i + 1 < way.length; i++) for (let k = 0; k <= 8; k++) top = Math.max(top, at(way[i][0] + (way[i + 1][0] - way[i][0]) * k / 8, way[i][1] + (way[i + 1][1] - way[i][1]) * k / 8) + 500)
  const V = way.map((q): V3 => [q[0], q[1], top]); let cut = keep.length
  if (edge) { const s = outTo(V[0], unit(V[0][0] - V[1][0], V[0][1] - V[1][1]), edge), e = outTo(V[V.length - 1], unit(V[V.length - 1][0] - V[V.length - 2][0], V[V.length - 1][1] - V[V.length - 2][1]), edge); if (Math.hypot(s[0] - V[0][0], s[1] - V[0][1]) > 200) { V.unshift(s); cut++ } if (Math.hypot(e[0] - V[V.length - 1][0], e[1] - V[V.length - 1][1]) > 200) V.push(e) }
  return { yaw: Math.atan2(d[1], d[0]) * 180 / Math.PI, dir: d, mid: [m[0], m[1], top], path: V, cut, land, drift: DRIFT, speed: SPEEDS[o.d.cspeed ?? 'mid'] ?? 1000, fall: Math.round(Math.max(3.6, Math.min(16, Math.max(5.5, (top - at(m[0], m[1]) - 700) / 90)) * (FALLS[o.d.cfall ?? 'mid'] ?? 1)) * 10) / 10 }
}
