/** Places where men take position in a house or an area: beside every door, behind windows, in the rooms; and who gets which.
 *  The list with floors and doors is shown in the editor, the plan is worked out when the map is built. */
import { inArea } from './area.ts'
import { covClass, coversOf, zoneCovers } from './covers.ts'
import type { Cov, Deps } from './covers.ts'
import { raised } from './step.ts'
import { floorAt, zOf } from './storey.ts'
import { buildHouse, doorsOf, underLeaf, units } from './house.ts'
import type { Door } from './house.ts'
import { Brush, Xf, stretchOf } from './mapfile.ts'
import type { Prim, V3 } from './mapfile.ts'
import { tagsOf, type L, type Obj, type Project } from './schema.ts'
import type { WinSpot } from './windows.ts'
import type { Ground } from './world.ts'
import { worldPos } from './world.ts'
import { eyeOf } from './view.ts'

export interface Post { kind: 'door' | 'win' | 'room'; /** key of the door */ door?: string; /** place in the coordinates of the thing */ o: V3; yaw: number; /** node class, without one he simply stands there */ cls?: string; fl: number; /** the wall between two rooms */ inner?: boolean }
export interface PostDoor { key: string; l: L; fl: number; inner: boolean; n: number }
export interface Place { posts: Post[]; doors: PostDoor[]; floors: number }
export interface Plan { /** men at each door, none: the program shares them out */ doors?: Record<string, number>; /** men on each floor, door men included */ fl?: Record<string, number>; /** men with a place of their own: soldier -> the places of its men */ men?: Record<string, (Own | null)[]> }
/** a cover on the map, or a place given as a part of the length and width, so it goes along when the house is made larger or smaller */
export interface Own { c?: string; f?: [number, number]; fl?: number; /** exactly here, not at the nearest window or door */ free?: boolean }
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
  const h = buildHouse(o), P: Post[] = [], doors: PostDoor[] = [], names = doorsOf(o), fl = (z: number) => Math.max(z < -60 ? -1 : 0, floorAt(o, z + 20)), all = [...h.doors.map(d => ({ key: d.key, size: d.size })), ...h.gaps]
  const done = new Set<string>(), ways: V3[] = []
  for (const d of all) {
    const key = d.key.replace(/[lr]$/, ''); if (done.has(key)) continue; done.add(key)
    const leaves = all.filter(q => q.key.replace(/[lr]$/, '') === key).flatMap(q => q.size), a = [0, 1, 2].map(i => Math.min(...leaves.map(v => v[i]))) as V3, b = [0, 1, 2].map(i => Math.max(...leaves.map(v => v[i]))) as V3, c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]], inner = key.startsWith('i-'), f = fl(a[2]), reach = Math.max(b[0] - a[0], b[1] - a[1]) / 2 + 62
    ways.push(c); const own: Post[] = inner ? besideDoor(a, b, [0, 0, 0], 24, h.doors).map(q => ({ ...q, kind: 'door', door: key, fl: f, inner })) : h.covers.filter(q => !q.out && /^(left|right)$/.test(q.cls) && Math.abs(q.o[2] - c[2]) < 40 && flat(q.o, c) < reach).map(q => ({ kind: 'door', door: key, o: q.o, yaw: q.yaw, cls: 'node_cover_' + q.cls, fl: f }))
    const l = names.find(q => q.key.replace(/[lr]$/, '') === key)?.l ?? ['Kapı', 'Door']; doors.push({ key, l: [l[0].replace(/ s(ol|ağ) kanat$/, ''), l[1].replace(/ (left|right) leaf$/, '')], fl: f, inner, n: own.length }); P.push(...own)
  }
  for (const q of h.covers) if (!q.out && /^(stand|crouch)$/.test(q.cls)) P.push({ kind: 'win', o: q.o, yaw: q.yaw, cls: 'node_cover_' + q.cls, fl: fl(q.o[2]) })
  // nobody waits on the stairs or in the middle of a doorway
  for (const n of h.nodes) if (!underLeaf(h.doors, n) && Math.abs(n[2] - zOf(o, floorAt(o, n[2] + 8))) < 8 && !(Math.abs(n[2]) < 20 && !insideHouse(o, n)) && !ways.some(c => Math.abs(c[2] - n[2]) < 40 && flat(c, n) < 60)) P.push({ kind: 'room', o: n, yaw: Math.round(Math.atan2(n[1], n[0]) * 180 / Math.PI), fl: fl(n[2]) })
  for (const q of P) q.o = raised(o, q.o)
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
  const inn = (o: V3) => inArea(z, o[0], o[1]), R: Post[] = [], add = (c: Cov) => { if (inn(c.o)) R.push({ kind: /left|right/.test(c.cls) ? 'door' : 'win', o: c.o, yaw: c.yaw, cls: c.cls, fl: 0 }) }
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
const sizeOf = (o: Obj): [number, number] => { if (o.t !== 'building') return [o.d.w, o.d.l]; const k = stretchOf(o.d); return [100 * k[0], 100 * k[1]] }
/** the place a click on the map means (`at` in the world): the nearest window, door or corner, or exactly there when none is near */
export function ownAt(g: Ground, o: Obj, P: Place, at: V3): Own {
  const O = o.t === 'zone' ? worldPos(g, o) : placeAt(o, g).pt([0, 0, 0]), a = -o.yaw * Math.PI / 180, x = at[0] - O[0], y = at[1] - O[1], v: V3 = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), at[2] - O[2]], [w, l] = sizeOf(o)
  let fl = 0, d = 1e9, near = 1e9; for (const q of P.posts) if (Math.abs(q.o[2] - v[2]) < d - 1) { d = Math.abs(q.o[2] - v[2]); fl = q.fl } for (const q of P.posts) if (q.fl === fl) near = Math.min(near, flat(q.o, v))
  const r = (n: number) => Math.round(n * 1e4) / 1e4; return { f: [r(v[0] / w), r(v[1] / l)], fl, ...(near > 60 ? { free: true } : {}) }
}
/** the place that was given to a man, in the world */
export function ownPost(p: Project, g: Ground, o: Obj, P: Place, w: Own): Post | null {
  if (w.c) { const c = p.objs.find(q => q.id === w.c && q.t === 'cover' && !q.hidden); if (!c) return null; const cls = covClass(String(c.d.cov)); return { kind: /left|right/.test(cls) ? 'door' : 'win', o: worldPos(g, c) as V3, yaw: c.yaw, cls, fl: 0 } }
  if (!w.f) return null; const [W, H] = sizeOf(o), at: V3 = [w.f[0] * W, w.f[1] * H, 0]
  if (o.t === 'zone') { const q = new Xf(o.yaw, worldPos(g, o) as V3).pt(at); return { kind: 'room', o: [q[0], q[1], g.at(q[0], q[1])], yaw: o.yaw, fl: 0 } }
  const X = placeAt(o, g), turn = (y: number) => ((y + o.yaw) % 360 + 360) % 360; let best: Post | null = null
  for (const q of P.posts) if (q.fl === (w.fl ?? 0) && (!best || flat(q.o, at) < flat(best.o, at))) best = q
  if (!best) return null; if (w.free) return { kind: 'room', o: X.pt([at[0], at[1], best.o[2]]), yaw: turn(best.yaw), fl: best.fl }
  return { ...best, o: X.pt(best.o), yaw: turn(best.yaw) }
}
/** every man with a place of his own */
export const ownList = (a: Plan): { who: string; i: number; w: Own }[] => Object.entries(a.men ?? {}).flatMap(([who, l]) => l.flatMap((w, i) => w ? [{ who, i, w }] : []))
/** more places to fight from than there are men: behind the open windows, at the doors, in the rooms. The game tries which of them sees an enemy */
export function moreSpots(P: Place, taken: Post[], ok: (q: { o: V3 }) => boolean, max = 48): { o: V3; yaw: number; kind: string; fl: number; cls?: string }[] {
  const R: ReturnType<typeof moreSpots> = [], add = (q: typeof R[0], gap: number) => { if (R.length < max && ok(q) && ![...taken, ...R].some(z => z.fl === q.fl && flat(z.o, q.o) < gap)) R.push(q) }
  for (const k of ['win', 'door'] as const) for (const q of P.posts) if (q.kind === k && /cover|conceal/.test(q.cls ?? '')) add({ o: q.o, yaw: q.yaw, kind: k, fl: q.fl, cls: q.cls }, 40)
  // two more men behind every open window, a step back to its left and right
  for (const q of P.posts) if (q.kind === 'win') { const a = q.yaw * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); for (const e of [-1, 1]) add({ o: [q.o[0] - c * 46 - s * 34 * e, q.o[1] - s * 46 + c * 34 * e, q.o[2]], yaw: q.yaw, kind: 'near', fl: q.fl }, 40) }
  // and one further inside who looks out through the doorway
  for (const q of P.posts) if (q.kind === 'door' && !q.inner && /cover/.test(q.cls ?? '')) { const a = q.yaw * Math.PI / 180, e = eyeOf(q); add({ o: [e[0] - Math.cos(a) * 64, e[1] - Math.sin(a) * 64, q.o[2]], yaw: q.yaw, kind: 'near', fl: q.fl }, 40) }
  for (const q of P.posts) if (q.kind === 'room') add({ o: q.o, yaw: q.yaw, kind: 'room', fl: q.fl }, 130)
  return R
}
/** how many men the choices need */
export function planNeeds(P: Place, a: Plan, /** men with a job of their own: at the gun, at a door */ gun: boolean | number): number { const D = a.doors ?? {}, F = a.fl ?? {}; let n = Number(gun); for (let f = 0; f < P.floors; f++) { const d = P.doors.filter(q => q.fl === f).reduce((s, q) => s + (D[q.key] ?? 0), 0); n += Math.max(d, F[f] ?? 0) } return n }
/** every order to take position in the project, also inside other actions */
export function garrisons(p: Project): Record<string, any>[] { const R: Record<string, any>[] = [], walk = (v: any) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (v.t === 'garrison' && v.a) { R.push(v.a) } if (v.t === 'newjob' && v.a?.how === 'post' && v.a.z) R.push({ u: v.a.o, o: v.a.z, plan: {} }); if (v.t === 'capture' && v.a) { const o = p.objs.find(q => q.id === v.a.o); if (o && o.t !== 'point') R.push(v.a) } Object.values(v).forEach(walk) } }; walk(p.events); walk(p.objs.map(o => [o.d.acts, o.d.bacts])); return R }
/** men sent straight to cover points: written as an order to take position in which only these covers are places */
export function coverOrders(p: Project): Record<string, any>[] { const R: Record<string, any>[] = [], walk = (v: any) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (v.t === 'cover' && v.a && !v.a.near && v.a.l?.length) R.push(coverPlan(p, v.a.l)); Object.values(v).forEach(walk) } }; walk(p.events); walk(p.objs.map(o => [o.d.acts, o.d.bacts]))
  for (const o of p.objs) if (!o.hidden) { if (o.t === 'vehicle' && o.d.crewdo === 'cover' && o.d.crewcov?.length) R.push(coverPlan(p, o.d.crewcov)); if (o.t === 'siege' && o.d.dcov?.length) R.push(coverPlan(p, o.d.dcov)) } return R.filter(a => a.o) }
/** cover points with a name of their own: '#left' in a list stands for all of them */
export const coverIds = (p: Project, l: string[] = []): string[] => [...new Set(l.flatMap(i => i[0] === '#' ? p.objs.filter(o => o.t === 'cover' && !o.hidden && tagsOf(o.d).includes(i.slice(1))).map(o => o.id) : [i]))]
export const COVMAX = 24
export const coverPlan = (p: Project, l: string[]) => { const L = coverIds(p, l).slice(0, COVMAX); return { o: L[0] ?? '', fix: true, plan: { men: { '@any': L.map(c => ({ c })) } } } }
export const planKey = (a: Record<string, any>) => JSON.stringify([a.o ?? '', a.plan?.doors ?? {}, a.plan?.fl ?? {}, a.plan?.men ?? {}])
