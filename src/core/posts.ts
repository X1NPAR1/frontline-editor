/** Places where men take position in a house or an area: beside every door, behind windows, in the rooms; and who gets which.
 *  The list with floors and doors is shown in the editor, the plan is worked out when the map is built. */
import { covClass, coversOf, zoneCovers } from './covers.ts'
import type { Cov, Deps } from './covers.ts'
import { FLOOR_H, buildHouse, doorsOf, underLeaf, units } from './house.ts'
import type { Door } from './house.ts'
import { Brush, Xf, stretchOf } from './mapfile.ts'
import type { Prim, V3 } from './mapfile.ts'
import type { L, Obj, Project } from './schema.ts'
import type { WinSpot } from './windows.ts'
import type { Ground } from './world.ts'
import { worldPos } from './world.ts'

export interface Post { kind: 'door' | 'win' | 'room'; /** key of the door */ door?: string; /** place in the coordinates of the thing */ o: V3; yaw: number; /** node class, without one he simply stands there */ cls?: string; fl: number; /** the wall between two rooms */ inner?: boolean }
export interface PostDoor { key: string; l: L; fl: number; inner: boolean; n: number }
export interface Place { posts: Post[]; doors: PostDoor[]; floors: number }
export interface Plan { /** men at each door, none: the program shares them out */ doors?: Record<string, number>; /** men on each floor, door men included */ fl?: Record<string, number> }
/** what the finder has to know about a building of the game */
export interface Stock { nodes: { cls: string; o: V3; yaw: number }[]; /** boxes of the doors that open */ doors: number[][]; wins: WinSpot[] }
export const NOPLACE: Place = { posts: [], doors: [], floors: 1 }
const flat = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1]), DOORMAX = 4

/** four places beside a doorway given by its box: two on each side of the wall, first those on the side of `home` */
export function besideDoor(a: V3, b: V3, home: V3, off = 24, leaves: Door[] = []): { o: V3; yaw: number; cls: string }[] {
  const lo = [0, 1, 2].map(i => Math.min(a[i], b[i])) as V3, hi = [0, 1, 2].map(i => Math.max(a[i], b[i])) as V3, x = hi[0] - lo[0] >= hi[1] - lo[1], c: V3 = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]], half = (x ? hi[0] - lo[0] : hi[1] - lo[1]) / 2
  const near = (x ? home[1] - c[1] : home[0] - c[0]) >= 0 ? 1 : -1, R: { o: V3; yaw: number; cls: string }[] = []
  for (const s of [near, -near]) for (const e of [-1, 1]) {
    // on the side of the hinge a man stands further off, clear of the open leaf
    const spot = (w: number): V3 => x ? [c[0] + e * (half + w), c[1] + s * off, c[2]] : [c[0] + s * off, c[1] + e * (half + w), c[2]], o = underLeaf(leaves, spot(17), 20) ? spot(34) : spot(17), yaw = x ? s > 0 ? 270 : 90 : s > 0 ? 180 : 0, r = yaw * Math.PI / 180, d = x ? [-e, 0] : [0, -e]
    R.push({ o, yaw, cls: 'node_cover_' + (-Math.sin(r) * d[0] + Math.cos(r) * d[1] > 0 ? 'left' : 'right') })
  } return R
}
function housePlace(o: Obj): Place {
  const h = buildHouse(o), P: Post[] = [], doors: PostDoor[] = [], names = doorsOf(o), fl = (z: number) => Math.max(0, Math.floor((z + 20) / FLOOR_H)), all = [...h.doors.map(d => ({ key: d.key, size: d.size })), ...h.gaps]
  const done = new Set<string>(), ways: V3[] = []
  for (const d of all) {
    const key = d.key.replace(/[lr]$/, ''); if (done.has(key)) continue; done.add(key)
    const leaves = all.filter(q => q.key.replace(/[lr]$/, '') === key).flatMap(q => q.size), a = [0, 1, 2].map(i => Math.min(...leaves.map(v => v[i]))) as V3, b = [0, 1, 2].map(i => Math.max(...leaves.map(v => v[i]))) as V3, c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]], inner = key.startsWith('i-'), f = fl(a[2]), reach = Math.max(b[0] - a[0], b[1] - a[1]) / 2 + 62
    ways.push(c); const own: Post[] = inner ? besideDoor(a, b, [0, 0, 0], 24, h.doors).map(q => ({ ...q, kind: 'door', door: key, fl: f, inner })) : h.covers.filter(q => !q.out && /^(left|right)$/.test(q.cls) && Math.abs(q.o[2] - c[2]) < 40 && flat(q.o, c) < reach).map(q => ({ kind: 'door', door: key, o: q.o, yaw: q.yaw, cls: 'node_cover_' + q.cls, fl: f }))
    const l = names.find(q => q.key.replace(/[lr]$/, '') === key)?.l ?? ['Kapı', 'Door']; doors.push({ key, l: [l[0].replace(/ s(ol|ağ) kanat$/, ''), l[1].replace(/ (left|right) leaf$/, '')], fl: f, inner, n: own.length }); P.push(...own)
  }
  for (const q of h.covers) if (!q.out && /^(stand|crouch)$/.test(q.cls)) P.push({ kind: 'win', o: q.o, yaw: q.yaw, cls: 'node_cover_' + q.cls, fl: fl(q.o[2]) })
  // nobody waits on the stairs or in the middle of a doorway
  for (const n of h.nodes) if (!underLeaf(h.doors, n) && (n[2] + 8) % FLOOR_H < 16 && !(n[2] < 20 && !insideHouse(o, n)) && !ways.some(c => Math.abs(c[2] - n[2]) < 40 && flat(c, n) < 60)) P.push({ kind: 'room', o: n, yaw: Math.round(Math.atan2(n[1], n[0]) * 180 / Math.PI), fl: fl(n[2]) })
  return { posts: P, doors, floors: Math.max(1, o.d.fl ?? 1) }
}
/** a path point of a house may also stand before its door */
const insideHouse = (o: Obj, n: V3) => units(o).some(u => Math.abs(n[0] - u.x) < u.w / 2 - 14 && Math.abs(n[1] - u.y) < u.l / 2 - 14)
/** what the finder needs, out of the game data */
export const stockOf = (A: { building(id: string): any; windows?(id: string): WinSpot[] }, b: string): Stock | null => { const B = A.building(b); return B && { nodes: B.nodes, doors: B.ents.filter((e: any) => e.k.targetname === 'fe_stockdoor').map((e: any) => { const V = (e.prims as Prim[]).flatMap(q => q instanceof Brush && !q.faces.some(f => f.sh === 'common/origin') ? q.verts() : []); return [0, 1, 2, 3, 4, 5].map(i => i < 3 ? Math.min(...V.map(v => v[i])) : Math.max(...V.map(v => v[i - 3]))) }), wins: A.windows?.(b) ?? [] } }
function stockPlace(o: Obj, S: Stock): Place {
  const k = stretchOf(o.d), at = (v: V3): V3 => [v[0] * k[0], v[1] * k[1], v[2] * k[2]], N = S.nodes.map(n => ({ ...n, o: at(n.o) })), zs = N.map(n => n.o[2]).sort((a, b) => a - b), base: number[] = []
  // storeys: a jump of more than half a room between the heights of the points
  for (const z of zs) if (!base.length || z - base.at(-1)! > 95) base.push(z)
  const fl = (z: number) => { let f = 0; base.forEach((b, i) => { if (z > b - 45) f = i }); return f }, floorAt = (c: V3) => { let best: V3 | null = null; for (const n of N) if (Math.abs(n.o[2] - c[2]) < 80 && flat(n.o, c) < 220 && (!best || flat(n.o, c) < flat(best, c))) best = n.o; return best }
  const boxes = [...S.doors.map((b, i) => ({ key: String(i), a: at([b[0], b[1], b[2]]), b: at([b[3], b[4], b[5]]) })), ...S.wins.filter(w => w.door).map(w => { const p = at(w.p), x = Math.abs(Math.sin(w.yaw * Math.PI / 180)) > .7, h = w.w / 2; return { key: 'w' + w.key, a: [p[0] - (x ? h : 6), p[1] - (x ? 6 : h), p[2]] as V3, b: [p[0] + (x ? h : 6), p[1] + (x ? 6 : h), p[2] + w.h] as V3 } })]
  const P: Post[] = [], doors: PostDoor[] = [], used = new Set<number>(), ways: V3[] = []; let nd = 0
  for (const d of boxes) {
    const c: V3 = [(d.a[0] + d.b[0]) / 2, (d.a[1] + d.b[1]) / 2, d.a[2]], ground = floorAt(c); if (!ground) continue; ways.push(c); const f = fl(ground[2]), own: Post[] = []
    N.forEach((n, i) => { if (/cover_(wide_)?(left|right)/.test(n.cls) && !used.has(i) && Math.abs(n.o[2] - c[2]) < 70 && flat(n.o, c) < Math.max(d.b[0] - d.a[0], d.b[1] - d.a[1]) / 2 + 50) { used.add(i); own.push({ kind: 'door', door: d.key, o: n.o, yaw: n.yaw, cls: n.cls, fl: f }) } })
    if (own.length < 2) for (const q of besideDoor(d.a, d.b, [0, 0, 0])) { const o2: V3 = [q.o[0], q.o[1], ground[2]]; if (!own.some(z => flat(z.o, o2) < 40)) own.push({ kind: 'door', door: d.key, ...q, o: o2, fl: f }) }
    nd++; doors.push({ key: d.key, l: [`${nd}. kapı`, `Door ${nd}`], fl: f, inner: false, n: Math.min(DOORMAX, own.length) }); P.push(...own)
  }
  const W = S.wins.filter(w => !w.door).map(w => at(w.p)); N.forEach((n, i) => { if (used.has(i)) return; const cov = /cover|conceal/.test(n.cls); if (!cov && ways.some(c => Math.abs(c[2] - n.o[2]) < 70 && flat(c, n.o) < 60)) return; P.push({ kind: cov && W.some(w => flat(w, n.o) < 80 && w[2] > n.o[2] - 20 && w[2] < n.o[2] + 90) ? 'win' : 'room', o: n.o, yaw: n.yaw, ...(cov ? { cls: n.cls } : {}), fl: fl(n.o[2]) }) })
  return { posts: P, doors, floors: Math.max(1, base.length) }
}
/** everything one can choose in a house of the program or a building of the game */
export function placeOf(o: Obj, stock: Stock | null): Place { if (o.d.noin) return NOPLACE; return o.t === 'house' ? housePlace(o) : o.t === 'building' && stock ? stockPlace(o, stock) : NOPLACE }
export const placeAt = (o: Obj, g: Ground) => { const at = worldPos(g, o); return new Xf(o.yaw, [at[0], at[1], at[2] + (o.t === 'house' ? 6 : o.d.dz ?? 1)]) }
/** the covers inside an area, as places of one floor */
export function areaPosts(z: Obj, p: Project, g: Ground, D: Deps, hit?: Parameters<typeof zoneCovers>[2]): Post[] {
  const r = -z.yaw * Math.PI / 180, inn = (o: V3) => { const x = o[0] - z.p[0], y = o[1] - z.p[1]; return Math.abs(x * Math.cos(r) - y * Math.sin(r)) <= z.d.w / 2 && Math.abs(x * Math.sin(r) + y * Math.cos(r)) <= z.d.l / 2 }, R: Post[] = [], add = (c: Cov) => { if (inn(c.o)) R.push({ kind: /left|right/.test(c.cls) ? 'door' : 'win', o: c.o, yaw: c.yaw, cls: c.cls, fl: 0 }) }
  for (const o of p.objs) if (!o.hidden) { if (o.t === 'cover') { const a = worldPos(g, o); add({ cls: covClass(String(o.d.cov)), o: a, yaw: o.yaw, side: 'both' }) } else if (o.t === 'coverzone') zoneCovers(o, g, hit).forEach(add); else if (Math.hypot(o.p[0] - z.p[0], o.p[1] - z.p[1]) < Math.hypot(z.d.w, z.d.l) / 2 + 1500 && !o.d.noin) coversOf(o, g, D).forEach(add) }
  return R
}
/** takes the ones farthest from everybody already chosen, so nobody stands in a heap */
function spread(from: Post[], got: Post[], n: number): Post[] {
  const R: Post[] = [], L = [...from]; while (R.length < n && L.length) {
    let best = -1, far = -1; L.forEach((q, i) => { const d = Math.min(1e6, ...[...got, ...R].map(z => flat(z.o, q.o) + (z.fl === q.fl ? 0 : 300))); if (d > far + .01) { far = d; best = i } })
    if (far < 44) break; R.push(L.splice(best, 1)[0]) } return R
}
/** the places in the order in which they are filled: what was asked for first, then the rest shared out */
export function planPosts(P: Place, a: Plan, ok: (q: Post) => boolean = () => true, max = 24): Post[] {
  const D = a.doors ?? {}, F = a.fl ?? {}, all = P.posts.filter(ok), out: Post[] = [], free = (q: Post) => !out.includes(q) && !out.some(z => z.fl === q.fl && flat(z.o, q.o) < 44), at = (k: string) => all.filter(q => q.door === k)
  for (const d of P.doors) for (const q of at(d.key)) { if (out.filter(z => z.door === d.key).length >= (D[d.key] ?? 0)) break; if (free(q)) out.push(q) }
  const mine = (q: Post) => free(q) && (q.door === undefined || D[q.door] === undefined)
  for (const f of Object.keys(F)) for (const kind of ['win', 'door', 'room'] as const) { const need = F[f] - out.filter(q => q.fl === +f).length; if (need > 0) out.push(...spread(all.filter(q => q.kind === kind && q.fl === +f && mine(q)), out, need)) }
  const rest = (q: Post) => mine(q) && F[q.fl] === undefined
  // one man at every way in, the windows, the second man at the doors, the doors between the rooms, then the rooms
  for (const d of P.doors) if (!d.inner) { const q = at(d.key).find(rest); if (q) out.push(q) }
  const add = (g: (q: Post) => boolean) => out.push(...spread(all.filter(q => rest(q) && g(q)), out, max))
  add(q => q.kind === 'win'); add(q => q.kind === 'door' && !q.inner); for (const d of P.doors) if (d.inner) { const q = at(d.key).find(rest); if (q) out.push(q) } add(q => q.kind === 'room')
  return out.slice(0, max)
}
/** how many men the choices need */
export function planNeeds(P: Place, a: Plan, /** men with a job of their own: at the gun, at a door */ gun: boolean | number): number { const D = a.doors ?? {}, F = a.fl ?? {}; let n = Number(gun); for (let f = 0; f < P.floors; f++) { const d = P.doors.filter(q => q.fl === f).reduce((s, q) => s + (D[q.key] ?? 0), 0); n += Math.max(d, F[f] ?? 0) } return n }
/** every order to take position in the project, also inside other actions */
export function garrisons(p: Project): Record<string, any>[] { const R: Record<string, any>[] = [], walk = (v: any) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (v.t === 'garrison' && v.a) { R.push(v.a) } Object.values(v).forEach(walk) } }; walk(p.events); walk(p.objs.map(o => o.d.acts)); return R }
export const planKey = (a: Record<string, any>) => JSON.stringify([a.o ?? '', a.plan?.doors ?? {}, a.plan?.fl ?? {}])
