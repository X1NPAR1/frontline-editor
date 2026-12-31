/** What the house workshop does with a drawing: every step gives a new plan, so undo works by itself. */
import type { L, Obj } from './schema.ts'
import type { V3 } from './mapfile.ts'
import { STEPS, hOf, zOf } from './storey.ts'
import { PLATS, depthFor, isPlat, sizeOfPlat } from './step.ts'
import { WALL_T, buildHouse, hatchNo, pitOf, layOf, openings, planOf, stairOf, stairOff, stairRun, stairSpan } from './house.ts'
import { bodOf } from './cellar.ts'
import { FURN, GRID, HALF, MINWALL, RUGS, STAIRWALL, STAIR_D, emptyFloor, frame, nextNo, sizeOf, snap, stairParts, stairRect } from './plan.ts'
import type { Hole, PFloor, PItem, PRoom, PStair, PWall, Plan, Rect, Region } from './plan.ts'
import { BUILT } from './built.ts'
import { F, TURNED, furnitureBox, lieUp } from './rooms.ts'
import { insideOf, room4, stretches } from './cellarshape.ts'

export const inner = (o: Obj): [number, number] => [o.d.w / 2 - WALL_T, o.d.l / 2 - WALL_T]
const hit = (a: Rect, b: Rect) => a[0] < b[2] - .5 && a[2] > b[0] + .5 && a[1] < b[3] - .5 && a[3] > b[1] + .5
/** how far one thing stands in the other; a chair pushed under a table is fine */
const deep = (a: Rect, b: Rect) => Math.min(a[2] - b[0], b[2] - a[0], a[3] - b[1], b[3] - a[1])
export const withPlan = (o: Obj, plan: Plan): Obj => ({ ...o, d: { ...o.d, plan } })
/** as many storeys as the house has */
export const fullPlan = (o: Obj): Plan => { const p = planOf(o); return p.floors.length >= o.d.fl ? p : { ...p, floors: Array.from({ length: o.d.fl }, (_, i) => p.floors[i] ?? emptyFloor()) } }
const onFloor = (p: Plan, f: number, g: (q: PFloor) => PFloor): Plan => ({ ...p, floors: p.floors.map((q, i) => i === f ? g(q) : q) })

/** the nearest place where a wall ends beside the windows and doors, not in them */
export function clearC(o: Obj, f: number, dir: 'x' | 'y', c: number, a: number, b: number): number {
  { const v = flush(o, f, dir, c, a, b); if (v !== c && Math.abs(v) < (dir === 'x' ? inner(o)[1] : inner(o)[0]) - 20) return v }
  const [iw, il] = inner(o), i = dir === 'x' ? iw : il, k = dir === 'x' ? il : iw, S = [...(a <= -i + 14 ? [dir === 'x' ? 3 : 0] : []), ...(b >= i - 14 ? [dir === 'x' ? 1 : 2] : [])], H = S.flatMap(s => openings(o, s, f))
  const ok = (v: number) => Math.abs(v) <= k - 28 && H.every(h => Math.abs(h.c - v) >= h.hw + HALF + 2), c0 = snap(c); for (let d = 0; d < 120; d += GRID) for (const v of c - c0 < 0 ? [c0 - d, c0 + d] : [c0 + d, c0 - d]) if (ok(v)) return v
  return Math.max(-k + 28, Math.min(k - 28, c0))
}
/** ends of a new wall reach the next wall or the outer wall when they are close to it */
export function pullEnd(o: Obj, f: number, dir: 'x' | 'y', c: number, v: number): number {
  const [iw, il] = inner(o), i = dir === 'x' ? iw : il, W = layOf(withPlan(o, fullPlan(o))).floors[f]?.walls ?? [], T = [-i, i, ...((o.d.area ? stretches(o.d.area, dir, c) : []) as [number, number][]).flat(), ...W.filter(w => w.dir !== dir && w.a - 12 <= c && w.b + 12 >= c).map(w => w.c)], n = T.reduce((m, q) => Math.abs(q - v) < Math.abs(m - v) ? q : m, T[0])
  return Math.abs(n - v) <= 20 ? n : Math.max(-i, Math.min(i, snap(v)))
}
export type Fail = L
const STAIRWAY: Fail = ['Burada merdiven var. Duvarı merdivenin yanından geçir.', 'The stairs are here. Lead the wall past them.'], SHORT: Fail = ['Duvar çok kısa. Biraz daha uzun çek.', 'The wall is too short. Drag it a bit longer.']
/** the stairs with the floor a man needs before and behind them */
export const stairZone = (o: Obj, room = 34): Rect | null => { const st = stairOf(o); return st ? stairRect(st, o.d.w / 2, o.d.l / 2, WALL_T, st.run * STEPS, room) : null }
const wallRect = (dir: 'x' | 'y', c: number, a: number, b: number): Rect => dir === 'x' ? [a, c - HALF, b, c + HALF] : [c - HALF, a, c + HALF, b]
const stairHit = (o: Obj, f: number, r: Rect) => stairZones(o, f).some(z => hit(z, r))
/** a wall drawn close beside the stairs, or a little into them, stands right at them */
function flush(o: Obj, f: number, dir: 'x' | 'y', c: number, a: number, b: number): number { const st = stairOf(o); if (!st || !stairZones(o, f).length) return c; const k = dir === 'x' ? 1 : 0; for (const z of stairParts(st, o.d.w / 2, o.d.l / 2, WALL_T).body) if (b > z[1 - k] + 1 && a < z[3 - k] - 1) for (const v of [z[k] - HALF, z[k + 2] + HALF]) if (Math.abs(c - v) <= 18) return v; return c }
export function addWall(o: Obj, f: number, dir: 'x' | 'y', c: number, a: number, b: number): { plan: Plan; id: number } | Fail {
  const p = fullPlan(o); if (a > b) [a, b] = [b, a]; a = pullEnd(o, f, dir, c, a); b = pullEnd(o, f, dir, c, b); c = clearC(o, f, dir, c, a, b); if (b - a < MINWALL) return SHORT; if (stairHit(o, f, wallRect(dir, c, a, b))) return STAIRWAY
  if (o.d.area) { /* only as far as the cellar goes */ const S = stretches(o.d.area, dir, c).map(([p, q]): [number, number] => [Math.max(p, a), Math.min(q, b)]).filter(q => q[1] - q[0] >= MINWALL).sort((p, q) => q[1] - q[0] - p[1] + p[0]); if (!S.length) return SHORT; [a, b] = S[0] }
  const id = nextNo(p); return { id, plan: onFloor(p, f, q => ({ ...q, walls: [...q.walls, { id, dir, c, a, b, holes: [] }] })) }
}
export function moveWall(o: Obj, f: number, id: number, c: number): Plan | Fail {
  const p = fullPlan(o), w = p.floors[f]?.walls.find(q => q.id === id); if (!w) return p; const v = clearC(o, f, w.dir, c, w.a, w.b); if (v === w.c) return p; if (stairHit(o, f, wallRect(w.dir, v, w.a, w.b))) return STAIRWAY
  // walls that ended at this one come along
  return onFloor(p, f, q => ({ ...q, walls: q.walls.map(x => x.id === id ? { ...x, c: v } : x.dir !== w.dir && x.c >= w.a - 8 && x.c <= w.b + 8 ? { ...x, a: Math.abs(x.a - w.c) <= 8 && x.b - v >= MINWALL ? v : x.a, b: Math.abs(x.b - w.c) <= 8 && v - x.a >= MINWALL ? v : x.b } : x) }))
}
export const dropWall = (o: Obj, f: number, id: number): Plan => onFloor(fullPlan(o), f, q => ({ ...q, walls: q.walls.filter(w => w.id !== id) }))
export const HOLEW = { way: 56, door: 56, two: 96, wide: 128, win: 80 }
/** the wall as one sees it: pieces in one line are one wall, whichever of them was meant */
function lineOf(o: Obj, f: number, id: number): PWall | undefined { const p = fullPlan(o), W = p.floors[f]?.walls.find(q => q.id === id), L = layOf(withPlan(o, p)).floors[f]?.walls ?? []; return L.find(q => q.id === id) ?? (W && L.find(q => q.dir === W.dir && Math.abs(q.c - W.c) < 2 * HALF && q.a <= W.b && q.b >= W.a)) ?? W }
/** where a doorway goes that is wanted here: into the stretch between the walls that meet this one, a little narrower when that is all there is room for */
export function holeSpot(o: Obj, f: number, id: number, at: number, w: number): { at: number; w: number } | null {
  const W = lineOf(o, f, id); if (!W) return null; const L = layOf(withPlan(o, fullPlan(o))).floors[f].walls, [iw, il] = inner(o), i = W.dir === 'x' ? iw : il, a = Math.max(W.a, -i), b = Math.min(W.b, i)
  let S: [number, number][] = (o.d.area ? stretches(o.d.area, W.dir, W.c) : [[a, b] as [number, number]]).map(([p, q]): [number, number] => [Math.max(p, a) + 8, Math.min(q, b) - 8])
  // keep clear of walls that meet here and of the other doorways
  const cut = (p: number, q: number) => { S = S.flatMap(([u, v]): [number, number][] => q <= u || p >= v ? [[u, v]] : [[u, p], [q, v]]).filter(q => q[1] > q[0]) }
  for (const q of L) if (q.dir !== W.dir && q.a - HALF <= W.c && q.b + HALF >= W.c) cut(q.c - HALF - 6, q.c + HALF + 6)
  const room = S.find(q => at >= q[0] - 16 && at <= q[1] + 16) /* the room that was clicked */, R0: [number, number] = room ?? [a, b]
  for (const h of [...W.holes, ...(W.blind ?? []).flatMap(b => b.h.fake ? [b.h] : [])]) cut(h.at - h.w / 2 - 12, h.at + h.w / 2 + 12)
  const least = Math.min(w, w >= 96 ? 72 : 40), far = (q: [number, number]) => Math.max(q[0] - at, at - q[1], 0), put = (q: [number, number], v: number) => ({ w: v, at: Math.max(q[0] + v / 2, Math.min(q[1] - v / 2, snap(at, 4))) }), T = S.sort((p, q) => far(p) - far(q)), own = T.filter(q => q[0] >= R0[0] - .1 && q[1] <= R0[1] + .1)
  const q = own.find(q => q[1] - q[0] >= w); if (q) return put(q, w); const s = own.filter(q => q[1] - q[0] >= least).sort((p, q) => q[1] - q[0] - p[1] + p[0])[0]; if (s) return put(s, Math.floor(s[1] - s[0])); const n = T.find(q => q[1] - q[0] >= w); return n ? put(n, w) : null
}
/** a room on one side of the wall is not made */
const dark = (o: Obj, f: number, W: PWall, at: number): boolean => { const F0 = layOf(withPlan(o, fullPlan(o))).floors[f]; return [-1, 1].some(e => (W.dir === 'x' ? F0.at(at, W.c + e * (HALF + 3)) : F0.at(W.c + e * (HALF + 3), at))?.set.shut) }
/** the doorways round a room that is not made: they are closed walls, or show a locked door */
export const blindOf = (o: Obj, f: number, x: number, y: number): Hole[] => { const F0 = layOf(withPlan(o, fullPlan(o))).floors[f], r = F0?.at(x, y); return !r ? [] : F0.walls.flatMap(w => (w.blind ?? []).filter(b => b.e && (w.dir === 'x' ? F0.at(b.h.at, w.c - b.e * (HALF + 3)) : F0.at(w.c - b.e * (HALF + 3), b.h.at)) === r).map(b => b.h)) }
export const showDoors = (o: Obj, f: number, l: number[], on: boolean): Plan => onFloor(fullPlan(o), f, q => ({ ...q, walls: q.walls.map(w => ({ ...w, holes: w.holes.map(h => { if (!l.includes(h.n)) return h; const { fake: _f, ...n } = h; return on ? { ...n, fake: true } : n }) })) }))
export function addHole(o: Obj, f: number, id: number, at: number, w: number, k: Hole['k'] = 'way'): { plan: Plan; n: number; /** it leads into a room that is not made */ fake?: boolean } | Fail {
  const p = fullPlan(o), W = p.floors[f]?.walls.find(q => q.id === id); if (!W) return SHORT; const s = holeSpot(o, f, id, at, w)
  if (!s) return ['Bu duvarda buna yer yok. Daha uzun bir duvar seç ya da dar kapı koy.', 'There is no room for it in this wall. Choose a longer wall or a narrower door.']
  // one that nobody saw, because the room behind it is not made, gives way
  const L = lineOf(o, f, id), gone = new Set((L?.blind ?? []).filter(b => !b.h.fake && Math.abs(b.h.at - s.at) < (b.h.w + s.w) / 2 + 8).map(b => b.h.n)), n = nextNo(p), fake = !!L && dark(o, f, L, s.at)
  return { n, ...(fake ? { fake } : {}), plan: onFloor(p, f, q => ({ ...q, walls: q.walls.map(x => { const holes = gone.size ? x.holes.filter(h => !gone.has(h.n)) : x.holes; return x.id === id ? { ...x, holes: [...holes, { n, at: s.at, w: s.w, k, ...(fake ? { fake } : {}) }] } : holes === x.holes ? x : { ...x, holes } }) })) }
}
export const dropHole = (o: Obj, f: number, n: number): Plan => onFloor(fullPlan(o), f, q => ({ ...q, walls: q.walls.map(w => ({ ...w, holes: w.holes.filter(h => h.n !== n) })) }))
export const setHole = (o: Obj, f: number, n: number, c: Partial<Hole>): Plan => onFloor(fullPlan(o), f, q => ({ ...q, walls: q.walls.map(w => ({ ...w, holes: w.holes.map(h => h.n === n ? { ...h, ...c } : h) })) }))
/** slides a doorway along its wall */
export function moveHole(o: Obj, f: number, n: number, at: number): Plan { const p = fullPlan(o), w = p.floors[f]?.walls.find(q => q.holes.some(h => h.n === n)), h = w?.holes.find(q => q.n === n); if (!w || !h) return p; const r = addHole(withPlan(o, dropHole(o, f, n)), f, w.id, at, h.w, h.k); return 'plan' in r ? setHole(withPlan(o, r.plan), f, r.n, { n }) : p }
export function roomAt(o: Obj, f: number, x: number, y: number): Region | null { return layOf(withPlan(o, fullPlan(o))).floors[f]?.at(x, y) ?? null }
export function setRoom(o: Obj, f: number, x: number, y: number, c: Partial<PRoom>): Plan {
  const p = fullPlan(o), F = layOf(withPlan(o, p)).floors[f], r = F?.at(x, y); if (!r) return p; const old = p.floors[f].rooms.find(q => F.at(q.x, q.y) === r)
  const next = { ...(old ?? { x: r.set.x, y: r.set.y }), ...c }; for (const k of Object.keys(c) as (keyof PRoom)[]) if (next[k] === undefined || next[k] === '') delete next[k]
  return onFloor(p, f, q => ({ ...q, rooms: old ? q.rooms.map(v => v === old ? next : v) : [...q.rooms, next] }))
}
/** the look of one room on every other room of this storey */
export function sameEverywhere(o: Obj, f: number, x: number, y: number): Plan { const r = roomAt(o, f, x, y); if (!r) return fullPlan(o); const { wall, floor, ceil } = r.set; let q = o; for (const s of layOf(withPlan(o, fullPlan(o))).floors[f].regions) q = withPlan(q, setRoom(q, f, s.set.x, s.set.y, { wall, floor, ceil })); return fullPlan(q) }

export const boxOf = (i: PItem): Rect => { const sw = Math.round(i.yaw / 90) % 2; if (i.m[0] === '#') { const w = (i.w ?? (RUGS[i.m] ?? PLATS[i.m])?.w ?? 100) / 2, l = (i.l ?? (RUGS[i.m] ?? PLATS[i.m])?.l ?? 60) / 2, odd = !isPlat(i) && Math.abs(i.yaw - Math.round(i.yaw / 90) * 90) > .5, q = i.yaw * Math.PI / 180, C = Math.abs(Math.cos(q)), S = Math.abs(Math.sin(q)), a = odd ? w * C + l * S : sw ? l : w, b = odd ? w * S + l * C : sw ? w : l; return [i.x - a, i.y - b, i.x + a, i.y + b] } const b = furnitureBox({ model: i.m, p: [i.x, i.y, 0], ang: [i.lay ? i.tilt ?? 0 : 0, i.yaw, i.lay ? i.roll ?? 0 : 0], scale: 1, solid: true }); return b ? [b[0], b[2], b[1], b[3]] : [i.x - 8, i.y - 8, i.x + 8, i.y + 8] }
const flatBig = (i: PItem) => i.z < 1 && i.m[0] !== '#' && !!F[i.m]
/** how high the stairs are at this place of the storey they start in, and which way they climb there; null beside them */
export function stairTop(o: Obj, f: number, x: number, y: number): { h: number; dir: [number, number]; a: number } | null {
  const st = stairOf(o); if (!st || o.d.cellar || f < 0 || f >= o.d.fl - 1 || !(o.d.plan as Plan | undefined)?.stair) return null; const run = st.run ?? 11, Q = stairParts(st, o.d.w / 2, o.d.l / 2, WALL_T); if (!Q.body.some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3])) return null
  const rise = (zOf(o, f + 1) - zOf(o, f)) / STEPS, w = st.w ?? STAIR_D, L = Q.lane; let best: { d: number; h: number; dir: [number, number]; a: number } | null = null
  for (let k = 0; k + 1 < L.length; k++) { const [a, b] = [L[k], L[k + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dir: [number, number] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], s = Math.max(0, Math.min(l, (x - a[0]) * dir[0] + (y - a[1]) * dir[1])), d = Math.hypot(x - a[0] - dir[0] * s, y - a[1] - dir[1] * s), last = k > 0 && k + 2 === L.length, mid = !!st.shape && k > 0 && !last, n = !st.shape ? s / run : mid ? 8 : last ? s < w / 2 ? 8 : 8 + (s - w / 2) / run : Math.min(8, s / run), flat = !!st.shape && (mid || (last ? s < w / 2 : s > 8 * run)); if (!best || d < best.d - .1) best = { d, h: Math.min(STEPS, n + 1) * rise, dir, a: flat ? 0 : Math.atan2(rise, run) * 180 / Math.PI } }
  return best
}
/** a thing on the stairs lies on the steps, leaning as they do */
export function onStairs(o: Obj, f: number, i: PItem): PItem | null {
  if (!F[i.m] || BUILT[i.m] || i.m[0] === '#') return null; const s = stairTop(o, f, i.x, i.y); if (!s) return null; const yaw = Math.round(i.yaw / 90) * 90, q = yaw * Math.PI / 180, fw = Math.cos(q) * s.dir[0] + Math.sin(q) * s.dir[1], lf = Math.cos(q) * s.dir[1] - Math.sin(q) * s.dir[0], r: PItem = { ...i, yaw: (yaw + 360) % 360, z: 0, lay: true, seat: true, tilt: Math.round(-fw * s.a), roll: Math.round(lf * s.a) }; r.up = Math.round((s.h - lieUp(r)) * 10) / 10; return r
}
/** higher, lower, on its side: as the user wants it, wherever it stands */
export function poseItem(o: Obj, f: number, id: number, c: Partial<PItem>): Plan { const p = fullPlan(o); return onFloor(p, f, q => ({ ...q, items: q.items.map(i => { if (i.id !== id) return i; const n: PItem = { ...i, lay: true, ...c }; delete n.seat; if (!n.up && !n.tilt && !n.roll) { delete n.lay; delete n.up; delete n.tilt; delete n.roll } return n }) })) }
export function seatItem(o: Obj, f: number, id: number): Plan | Fail { const p = fullPlan(o), i = p.floors[f]?.items.find(q => q.id === id), n = i && onStairs(o, f, i); return n ? onFloor(p, f, q => ({ ...q, items: q.items.map(k => k.id === id ? n : k) })) : ['Önce merdivenin üstüne sürükle.', 'Drag it onto the stairs first.'] }
/** where a thing really goes: back to the wall when it is close, small things on the table below them, pictures on the wall */
export function settle(o: Obj, f: number, i: PItem, free = false): PItem {
  const Q = o.d.area ? room4(o.d.area, i.x, i.y) : null, [bw, bl] = inner(o), [wx, wy, iw, il] = Q ?? [-bw, -bl, bw, bl], L0 = layOf(withPlan(o, fullPlan(o))).floors[f], K = FURN.find(q => q.m === i.m), r: PItem = { ...i }, walls: { s: number; v: number }[] = []; if (!L0) return r
  if (i.m[0] === '#' && !isPlat(i)) { const b = boxOf(r), a = (b[2] - b[0]) / 2, c = (b[3] - b[1]) / 2; r.x = Math.max(wx + a + 2, Math.min(iw - a - 2, r.x)); r.y = Math.max(wy + c + 2, Math.min(il - c - 2, r.y)); return r }
  // the wall faces round this point: side 0 is below, 1 right, 2 above, 3 left
  const S = [...L0.strips.flatMap(q => q.dir === 'y' ? q.y0 < i.y && q.y1 > i.y ? [q.x0 >= i.x ? { s: 1, v: q.x0 } : { s: 3, v: q.x1 }] : [] : q.x0 < i.x && q.x1 > i.x ? [q.y0 >= i.y ? { s: 2, v: q.y0 } : { s: 0, v: q.y1 }] : []), { s: 1, v: iw }, { s: 3, v: wx }, { s: 2, v: il }, { s: 0, v: wy }]
  for (const s of [0, 1, 2, 3]) { const l = S.filter(q => q.s === s).sort((a, b) => Math.abs(a.v - (s % 2 ? i.x : i.y)) - Math.abs(b.v - (s % 2 ? i.x : i.y))); if (l[0]) walls.push(l[0]) }
  if (isPlat(i)) { // flush with the walls it comes close to
    const z = sizeOfPlat(r), W1 = walls.find(q => q.s === 1)!.v - walls.find(q => q.s === 3)!.v, L1 = walls.find(q => q.s === 2)!.v - walls.find(q => q.s === 0)!.v, sw = Math.abs(Math.round(r.yaw / 90)) % 2; r.z = 0; r.w = Math.max(24, Math.min(z.w, sw ? L1 : W1)); r.l = Math.max(depthFor(z.h), Math.min(z.l, sw ? W1 : L1))
    for (const q of walls) { const b = boxOf(r), e = q.s === 0 ? q.v - b[1] : q.s === 1 ? q.v - b[2] : q.s === 2 ? q.v - b[3] : q.v - b[0], over = q.s === 0 || q.s === 3 ? e > 0 : e < 0; if (over || Math.abs(e) < 14) { if (q.s % 2) r.x += e; else r.y += e } } return r
  }
  const far = (q: { s: number; v: number }) => Math.abs(q.v - (q.s % 2 ? i.x : i.y)), near = [...walls].sort((a, b) => far(a) - far(b))[0], YAW = [90, 180, 270, 0]
  if (typeof K?.on === 'number') { const d = /oval/.test(i.m) ? 3.2 : .4; r.z = K.on; r.yaw = YAW[near.s]; if (near.s % 2) r.x = near.v + (near.s === 1 ? -d : d); else r.y = near.v + (near.s === 2 ? -d : d); return r }
  if (K?.on === 'ceil') { r.z = hOf(o, f) - 8; return r }
  if (K?.on === 'top') { const t = fullPlan(o).floors[f].items.filter(q => q.id !== i.id && flatBig(q)).find(q => { const b = boxOf(q); return i.x > b[0] && i.x < b[2] && i.y > b[1] && i.y < b[3] }); r.z = t ? F[t.m][3] : 0; return r }
  r.z = 0; if (!free && Math.abs(r.yaw - Math.round(r.yaw / 90) * 90) < .5) { const g = F[i.m]; if (g && far(near) < Math.max(g[1], -g[0], 24) + 30 && !/chair|table1?$|coffee|barrel|crate/.test(i.m) || g && /walltable|desk|preparing/.test(i.m) && far(near) < 60) { r.yaw = (YAW[near.s] + (TURNED.has(i.m) ? 180 : 0)) % 360; const back = near.v + (near.s === 1 || near.s === 2 ? -1 : 1) * (2.5 - g[0]); if (near.s % 2) r.x = back; else r.y = back } }
  const b = boxOf(r); for (const q of walls) { const e = q.s === 0 ? q.v + 2 - b[1] : q.s === 1 ? q.v - 2 - b[2] : q.s === 2 ? q.v - 2 - b[3] : q.v + 2 - b[0]; if (q.s === 0 || q.s === 3 ? e > 0 : e < 0) { if (q.s % 2) r.x += e; else r.y += e } }
  const up = !r.lay || r.seat ? onStairs(o, f, r) : null; if (up) return up; if (r.seat) for (const k of ['seat', 'lay', 'up', 'tilt', 'roll'] as const) delete r[k]; return r
}
const DOORWAY: Fail = ['Kapının önünü kapatıyor. Kalabilir, ama askerler buradan geçemeyebilir.', 'It blocks a doorway. It may stay, but soldiers may not get past.']
/** what is wrong with a thing at that place, or null. With `must` only what makes it impossible: a barricade before the stairs or a door is allowed, one is only told */
export function itemClash(o: Obj, f: number, i: PItem, must = false): Fail | null {
  if (i.z > 1 || i.m[0] === '#' && !isPlat(i) || !isPlat(i) && FURN.find(q => q.m === i.m)?.on !== undefined) return null; const P = fullPlan(o), F0 = layOf(withPlan(o, P)).floors[f], b = boxOf(i); if (!F0) return null
  if (!must && stairZones(o, f, 10).some(z => hit(b, z))) return ['Merdivenin yolunu kapatıyor. Kalabilir, ama askerler buradan geçemeyebilir.', 'It blocks the stairs. It may stay, but soldiers may not get past.']
  if (o.d.area && ![[b[0] + 3, b[1] + 3], [b[2] - 3, b[1] + 3], [b[2] - 3, b[3] - 3], [b[0] + 3, b[3] - 3]].every(q => insideOf(o.d.area, q[0], q[1]))) return ['Duvarın içinde kalıyor.', 'It stands in a wall.']
  if (F0.strips.some(s => hit(b, [s.x0, s.y0, s.x1, s.y1]) && !s.wall.holes.some(h => h.k === 'way' && Math.abs(h.at - (s.dir === 'x' ? i.x : i.y)) < h.w / 2))) return ['Duvarın içinde kalıyor.', 'It stands in a wall.']
  if (!must && F0.strips.some(s => s.wall.holes.some(h => h.k === 'way' && hit(b, s.dir === 'x' ? [h.at - h.w / 2, s.c - 34, h.at + h.w / 2, s.c + 34] : [s.c - 34, h.at - h.w / 2, s.c + 34, h.at + h.w / 2])))) return DOORWAY
  const [iw, il] = inner(o); if (!must) for (let s = 0; s < 4; s++) for (const q of openings(o, s, f)) if ([2, 6, 3].includes(q.k)) { const d = 40, r: Rect = s === 0 ? [q.c - q.hw, -il, q.c + q.hw, -il + d] : s === 2 ? [q.c - q.hw, il - d, q.c + q.hw, il] : s === 1 ? [iw - d, q.c - q.hw, iw, q.c + q.hw] : [-iw, q.c - q.hw, -iw + d, q.c + q.hw]; if (hit(b, r)) return DOORWAY }
  if (isPlat(i)) return P.floors[f].items.some(q => q.id !== i.id && isPlat(q) && deep(b, boxOf(q)) > 1) ? ['Başka bir yükseltinin içine giriyor.', 'It stands in another raised floor.'] : null
  if (!must && P.floors[f].items.some(q => q.id !== i.id && flatBig(q) && i.m !== 'cage' && q.m !== 'cage' && deep(b, boxOf(q)) > 9)) return ['Başka bir eşyanın içine giriyor.', 'It stands in another thing.']
  return null
}
export function addItem(o: Obj, f: number, m: string, x: number, y: number, yaw = 0): { plan: Plan; id: number } { const p = fullPlan(o), id = nextNo(p), i = settle(o, f, { id, m, x, y, z: 0, yaw, ...(RUGS[m] ?? PLATS[m] ?? {}) }); return { id, plan: onFloor(p, f, q => ({ ...q, items: [...q.items, i] })) } }
/** a thing with everything it had elsewhere, exactly as it stood */
export function addAs(o: Obj, f: number, v: Omit<PItem, 'id'>): { plan: Plan; id: number } { const p = fullPlan(o), id = nextNo(p), i = settle(o, f, { ...v, id }, true); return { id, plan: onFloor(p, f, q => ({ ...q, items: [...q.items, i] })) } }
/** things on a table come along with it */
export function moveItem(o: Obj, f: number, id: number, x: number, y: number, free = false): Plan { const p = fullPlan(o), i = p.floors[f]?.items.find(q => q.id === id); if (!i) return p; const n = settle(o, f, { ...i, x, y }, free); return carry(p, f, i, n) }
function carry(p: Plan, f: number, i: PItem, n: PItem): Plan { const b = boxOf(i), up = new Set(flatBig(i) ? p.floors[f].items.filter(q => q.z > 1 && q.z <= F[i.m][3] + 1 && typeof FURN.find(v => v.m === q.m)?.on !== 'number' && q.x > b[0] && q.x < b[2] && q.y > b[1] && q.y < b[3]).map(q => q.id) : []), r = (n.yaw - i.yaw) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r)
  return onFloor(p, f, q => ({ ...q, items: q.items.map(v => v.id === i.id ? n : up.has(v.id) ? { ...v, x: n.x + (v.x - i.x) * c - (v.y - i.y) * s, y: n.y + (v.x - i.x) * s + (v.y - i.y) * c, yaw: (v.yaw + n.yaw - i.yaw + 360) % 360 } : v) })) }
/** these only stand square: raised floors, and things that lie on the stairs or hang on a wall */
export const onlySquare = (i: PItem): boolean => isPlat(i) || !!i.seat || typeof FURN.find(q => q.m === i.m)?.on === 'number'
/** turns a thing by some degrees. A turn by quarters from an odd angle goes to the next square one */
export function turnItem(o: Obj, f: number, id: number, by = 90): Plan {
  const p = fullPlan(o), i = p.floors[f]?.items.find(q => q.id === id); if (!i) return p; const s = Math.sign(by) || 1, q = onlySquare(i) ? 90 * s : by, to = Math.abs(q) === 90 ? (s > 0 ? Math.floor(i.yaw / 90 + .01) + 1 : Math.ceil(i.yaw / 90 - .01) - 1) * 90 : Math.round((i.yaw + q) / Math.abs(q)) * Math.abs(q); return yawItem(o, f, id, to)
}
/** a thing at exactly this angle; what stands on it turns with it */
export function yawItem(o: Obj, f: number, id: number, yaw: number): Plan { const p = fullPlan(o), i = p.floors[f]?.items.find(q => q.id === id); if (!i) return p; const v = onlySquare(i) ? Math.round(yaw / 90) * 90 : yaw; return carry(p, f, i, settle(o, f, { ...i, yaw: (v % 360 + 360) % 360 }, true)) }
/** the pictures of one side of an inner wall, or of both */
export function skinWall(o: Obj, f: number, id: number, side: 0 | 1 | 2, sh: string): Plan {
  return onFloor(fullPlan(o), f, q => ({ ...q, walls: q.walls.map(w => { if (w.id !== id) return w; const s: [string, string] = side === 2 ? [sh, sh] : side ? [w.skin?.[0] ?? '', sh] : [sh, w.skin?.[1] ?? ''], { skin: _s, ...n } = w; return s[0] || s[1] ? { ...n, skin: s } : n }) }))
}
/** both pictures of a wall on every inner wall of the storey */
export function skinAll(o: Obj, f: number, id: number): Plan { const p = fullPlan(o), k = p.floors[f]?.walls.find(w => w.id === id)?.skin; return onFloor(p, f, q => ({ ...q, walls: q.walls.map(({ skin: _s, ...w }) => k ? { ...w, skin: [...k] as [string, string] } : w) })) }
/** another size, height or look of a thing made of blocks; it stays clear of the walls */
export function shapeItem(o: Obj, f: number, id: number, c: Partial<PItem>): Plan | Fail { const p = fullPlan(o), i = p.floors[f]?.items.find(q => q.id === id); if (!i) return p; const n = settle(o, f, { ...i, ...c }), q = onFloor(p, f, v => ({ ...v, items: v.items.map(k => k.id === id ? n : k) })); return (isPlat(n) && itemClash(withPlan(o, q), f, n, true)) || q }
export const dropItem = (o: Obj, f: number, id: number): Plan => onFloor(fullPlan(o), f, q => ({ ...q, items: q.items.filter(i => i.id !== id) }))
/** the furniture the program chose becomes single things that can be moved */
export function takeOver(o: Obj, f: number, x: number, y: number): { plan: Plan; n: number } {
  const p = fullPlan(o), r = roomAt(o, f, x, y), A = r && buildHouse(withPlan(o, p), false).auto?.find(q => q.f === f && q.r === r.i); if (!r || !A) return { plan: p, n: 0 }
  let id = nextNo(p); const z = zOf(o, f), I: PItem[] = [...A.props.map(q => ({ id: id++, m: q.model, x: +q.p[0].toFixed(1), y: +q.p[1].toFixed(1), z: +(q.p[2] - z).toFixed(1), yaw: Math.round(q.ang[1] * 10) / 10, ...(q.ang[0] ? { tilt: q.ang[0] } : {}) })), ...A.slabs.map(({ b, sh }) => ({ id: id++, m: '#board', x: (b[0] + b[3]) / 2, y: (b[1] + b[4]) / 2, z: b[2] - z, yaw: 0, w: b[3] - b[0], l: b[4] - b[1], h: b[5] - b[2], sh }))]
  return { n: I.length, plan: onFloor(setRoom(o, f, x, y, { use: 'empty', was: r.set.use }), f, q => ({ ...q, items: [...q.items, ...I] })) }
}
export const clearItems = (o: Obj, f: number, x: number, y: number): Plan => { const p = fullPlan(o), F0 = layOf(withPlan(o, p)).floors[f], r = F0?.at(x, y); return onFloor(p, f, q => ({ ...q, items: q.items.filter(i => F0.at(i.x, i.y) !== r) })) }

/** the best place for the stairs near this point: at an outer wall, or in the middle of the room when that was clicked. Free of walls and outer doors */
export function putStair(o: Obj, x: number, y: number, flip = false): PStair | Fail {
  const p = fullPlan(o), [iw, il] = inner(o), T: [number, PStair][] = []; if (o.d.fl < 2 && bodOf(o) !== 'stairs') return ['Merdiven için ev en az iki katlı olsun.', 'Stairs need a house of at least two storeys.']
  const was = p.stair, more: Partial<PStair> = was ? (({ w, shape, wl, wr, wb }) => ({ ...(w ? { w } : {}), ...(shape ? { shape } : {}), ...(wl ? { wl } : {}), ...(wr ? { wr } : {}), ...(wb ? { wb } : {}) }))(was) : {}
  if (bodOf(o) !== 'stairs' && Math.min(iw - Math.abs(x), il - Math.abs(y)) > 96) { const q = seat(o, { s: 2, a: 0, ...(was ?? {}), run: was?.run ?? stairRun(o, was?.s ?? 2) }, x, y, 48); if (q) return q }
  for (const s of [0, 1, 2, 3]) { const run0 = was?.run ?? stairRun(o, s); for (const run of [...new Set([run0, Math.min(run0, stairRun(o, s)), 9])]) { const c = stairSpan(o, s, run, { s, a: 0, ...more }); if (!c) continue
    for (let a = c[0]; a <= c[1] + .1; a += 8) for (const fl of [flip, !flip]) { const st: PStair = { s, a, run, ...more, ...(fl ? { flip: true } : {}) }, r = stairRect(st, o.d.w / 2, o.d.l / 2, WALL_T, run * STEPS), d = Math.hypot((r[0] + r[2]) / 2 - x, (r[1] + r[3]) / 2 - y); if (!stairClash(withPlan(o, { ...p, stair: st }))) T.push([d + (fl === flip ? 0 : 60) + (run < run0 ? 40 : 0), st]) } } }
  return T.sort((a, b) => a[0] - b[0])[0]?.[1] ?? NOPLACE
}
const NOPLACE: Fail = ['Merdivene yer yok. Bir iç duvarı kaldır ya da evi büyüt.', 'There is no room for stairs. Take an inner wall away or make the house larger.']
/** where the middle of the stairs lies in the plan */
export function stairMid(o: Obj, st: PStair = stairOf(o)!): [number, number] { const r = stairRect(st, o.d.w / 2, o.d.l / 2, WALL_T, (st.run ?? 11) * STEPS); return [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2] }
/** the same stairs with their middle at this point: right at an outer wall when they come near it, and flush with an inner wall beside them */
export function stairAt(o: Obj, st: PStair, x: number, y: number): PStair {
  const W = o.d.w / 2, D = o.d.l / 2, down = bodOf(o) === 'stairs', run = st.run ?? 11, S = sizeOf(st, run), local = (s: number, flip?: boolean): [number, number] => { const v: [number, number] = s === 2 ? [x, y] : s === 0 ? [-x, -y] : s === 3 ? [y, -x] : [-y, x]; return [flip ? -v[0] : v[0], v[1]] }
  let q = { ...st }, [u, v] = local(q.s, q.flip); if (!st.shape && v < 0) { q = { ...q, s: (q.s + 2) % 4, flip: !q.flip }; [u, v] = local(q.s, q.flip) } if (!q.flip) delete q.flip
  let a = Math.round(u - (S.len - 2) / 2), off = Math.round((q.s % 2 ? W : D) - WALL_T - v - S.dep / 2); off = down ? 0 : stairOff(off)
  // flush with the walls beside, before and behind them
  const F = frame(q, W, D), P = fullPlan(o), y1 = F.L - WALL_T - off, y0 = y1 - S.dep, near = (T: number[], v: number) => T.reduce((m, t) => Math.abs(t - v) < Math.abs(m - v) ? t : m, 1e9), X: number[] = [], Y0: number[] = [], Y1: number[] = []
  for (const L of layOf(withPlan(o, { ...P, stair: null })).floors) for (const w of L.strips) { const inv = (px: number, py: number): [number, number] => { const e: [number, number] = q.s === 2 ? [px, py] : q.s === 0 ? [-px, -py] : q.s === 3 ? [py, -px] : [-py, px]; return [q.flip ? -e[0] : e[0], e[1]] }, A = inv(w.x0, w.y0), B = inv(w.x1, w.y1), lx = Math.min(A[0], B[0]), hx = Math.max(A[0], B[0]), ly = Math.min(A[1], B[1]), hy = Math.max(A[1], B[1])
    if (hx - lx > hy - ly) { if (hx > a && lx < a + S.len) { Y0.push(hy); Y1.push(ly) } } else if (hy > y0 && ly < y1) X.push(lx) }
  if (off) { const e = near(Y1, y1), n = near(Y0, y0); if (Math.abs(e - y1) <= 14) off += y1 - e; else if (Math.abs(n - y0) <= 14) off -= n - y0 } if (q.shape) { const e = near(X, a + S.len); if (Math.abs(e - a - S.len) <= 14) a += e - a - S.len } if (off < 44) off = off < 24 ? 0 : 44
  const c = stairSpan(o, q.s, run, q); if (c) { a = Math.max(c[0], Math.min(c[1], a)); if (a - c[0] < 10) a = c[0]; if (c[1] - a < 10) a = c[1] } const r: PStair = { ...q, a, run }; delete r.off; if (off) r.off = off; return r
}
/** a free place for these stairs near this point */
function seat(o: Obj, st: PStair, x: number, y: number, far = 200): PStair | null {
  const p = fullPlan(o), N = Math.floor(far / 16), T: [number, number][] = []; for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) T.push([i * 16, j * 16])
  for (const [i, j] of T.sort((a, b) => Math.hypot(...a) - Math.hypot(...b))) { const q = stairAt(o, st, x + i, y + j), h = withPlan(o, { ...p, stair: q }), r = stairOf(h); if (r && r.run === q.run && !stairClash(h)) return { ...q, ...(r.off ? { off: r.off } : {}) } } return null
}
/** drags the stairs; a place that is taken shows it with an issue */
export function moveStair(o: Obj, x: number, y: number): Plan { const p = fullPlan(o), st = stairOf(o); return st ? { ...p, stair: stairAt(o, { ...p.stair, ...st }, x, y) } : p }
/** a quarter turn round their middle */
export function turnStair(o: Obj, by: 1 | -1 = 1): Plan | Fail { const p = fullPlan(o), st = stairOf(o); if (!st) return NOPLACE; const [x, y] = stairMid(o), q = seat(o, { ...st, s: (st.s + by + 4) % 4 }, x, y); return q ? { ...p, stair: q } : ['Bu yönde yer yok.', 'There is no room in that direction.'] }
/** they climb the other way */
export function flipStair(o: Obj): Plan | Fail { const p = fullPlan(o), st = stairOf(o); if (!st) return NOPLACE; const { flip, ...r } = st, [x, y] = stairMid(o), q = seat(o, flip ? r : { ...r, flip: true }, x, y); return q ? { ...p, stair: q } : ['Ters yönde yer yok.', 'There is no room the other way round.'] }
/** where walls and furniture may not stand on this storey: the stairs or their opening, and the place to step on and off */
export function stairZones(o: Obj, f: number, room = 34): Rect[] {
  const st = stairOf(o); if (!st || o.d.cellar) return []; const down = bodOf(o) === 'stairs', up = !!(o.d.plan as Plan | undefined)?.stair && f < o.d.fl - 1, from = f > 0 || down, Q = stairParts(st, o.d.w / 2, o.d.l / 2, WALL_T, room); return up || from ? [...Q.body, ...(up ? [Q.foot] : []), ...(from ? [Q.top] : [])] : []
}
export function stairClash(o: Obj): Fail | null {
  const st = stairOf(o); if (!st) return null; const [iw, il] = inner(o), F0 = layOf(o).floors, body = stairParts(st, o.d.w / 2, o.d.l / 2, WALL_T).body
  if (body.some(b => b[0] < -iw - 3 || b[1] < -il - 3 || b[2] > iw + 3 || b[3] > il + 3)) return ['Merdiven eve sığmıyor.', 'The stairs do not fit into the house.']
  if (F0.some((q, f) => { const Z = stairZones(o, f); return q.strips.some(s => Z.some(z => hit(z, [s.x0, s.y0, s.x1, s.y1]))) })) return ['Merdivenin içinden duvar geçiyor.', 'A wall runs through the stairs.']
  for (let f = 0; f < o.d.fl; f++) { const Z = [...stairZones(o, f, 0), ...F0[f].strips.filter(s => s.wall.id >= STAIRWALL && s.wall.own).map((s): Rect => [s.x0, s.y0, s.x1, s.y1])]; for (let s = 0; s < 4; s++) for (const q of openings(o, s, f)) if ([2, 6].includes(q.k)) { const r: Rect = s === 0 ? [q.c - q.hw, -il, q.c + q.hw, -il + 30] : s === 2 ? [q.c - q.hw, il - 30, q.c + q.hw, il] : s === 1 ? [iw - 30, q.c - q.hw, iw, q.c + q.hw] : [-iw, q.c - q.hw, -iw + 30, q.c + q.hw]; if (Z.some(z => hit(z, r))) return ['Merdiven bir dış kapının önünü kapatıyor.', 'The stairs block an outer door.'] } }
  return null
}
/** stairs with other steps, another shape or walls beside them, where the house has room for them: they may shift a little or go to another place */
export function shapeStair(o: Obj, c: Partial<PStair>): PStair | Fail {
  const p = fullPlan(o), st = stairOf(o); if (!st) return ['Bu evde merdiven yok.', 'This house has no stairs.']; const n: PStair = { ...p.stair, ...st, ...c }; for (const k of ['shape', 'wl', 'wr', 'wb', 'off'] as const) if (!n[k]) delete n[k]
  const span = stairSpan(o, n.s, n.run, n), L = (st.a + st.run * STEPS / 2) - (n.run ?? 11) * STEPS / 2
  if (span) for (const a of [st.a, L, span[0], span[1]].map(v => Math.max(span[0], Math.min(span[1], v)))) { const q = { ...n, a }; if (!stairClash(withPlan(o, { ...p, stair: q }))) return q }
  const [x, y] = stairMid(o), near = seat(o, n, x, y); if (near) return near; const q = putStair(withPlan(o, { ...p, stair: n }), x, y, !!st.flip)
  return Array.isArray(q) || q.run !== n.run ? c.wl || c.wr || c.wb ? ['Bu duvara yer yok. Merdiveni biraz kaydır.', 'There is no room for this wall. Shift the stairs a little.'] : ['Bu ölçüde merdivene yer yok. Bir iç duvarı kaldır ya da evi büyüt.', 'There is no room for stairs of this size. Take an inner wall away or make the house larger.'] : q
}
/** rooms of this storey between the stairs, or the outer doors, and this room: without them nobody gets there */
function wayTo(o: Obj, f: number, r: Region): Set<number> {
  const Y = layOf(withPlan(o, fullPlan(o))), F = Y.floors[f], from = new Map<number, number>(), Q: number[] = [], go = (a: Region | null, b: number) => { if (a && !from.has(a.i)) { from.set(a.i, b); Q.push(a.i) } }, [iw, il] = inner(o)
  for (const z of stairZones(o, f, 34)) go(F.at((z[0] + z[2]) / 2, (z[1] + z[3]) / 2), -1); if (!f) for (let s = 0; s < 4; s++) for (const q of openings(o, s, 0)) if ([2, 6, 3].includes(q.k)) go(s === 0 ? F.at(q.c, -il + 3) : s === 2 ? F.at(q.c, il - 3) : s === 1 ? F.at(iw - 3, q.c) : F.at(-iw + 3, q.c), -1)
  const all = layOf(withPlan(o, onFloor(fullPlan(o), f, q => ({ ...q, rooms: q.rooms.map(({ shut: _s, ...v }) => v) })))).floors[f]
  for (const a of Q) for (const w of all.walls) for (const h of w.holes) if (h.k === 'way') { const e = HALF + 3, [p, q] = [-e, e].map(v => w.dir === 'x' ? F.at(h.at, w.c + v) : F.at(w.c + v, h.at)); if (p?.i === a) go(q, a); else if (q?.i === a) go(p, a) }
  const S = new Set([r.i]); for (let i = from.get(r.i); i !== undefined && i >= 0; i = from.get(i)) S.add(i); return S
}
/** only this room of the storey is made, and what one has to walk through to reach it; `false`: all of them again */
export function onlyRoom(o: Obj, f: number, x: number, y: number, only = true): { plan: Plan; ways: number } {
  const p = fullPlan(o), F = layOf(withPlan(o, p)).floors[f], r = F?.at(x, y); if (!r) return { plan: p, ways: 0 }; const S = wayTo(o, f, r), stairs = new Set(stairZones(o, f, 0).map(z => F.at((z[0] + z[2]) / 2, (z[1] + z[3]) / 2)?.i)); let q = o
  for (const g of F.regions) q = withPlan(q, setRoom(q, f, (g.best[0] + g.best[2]) / 2, (g.best[1] + g.best[3]) / 2, { shut: only && !S.has(g.i) && !stairs.has(g.i) ? true : undefined })); return { plan: fullPlan(q), ways: S.size - 1 }
}
/** may this room be left out? The stairs need theirs */
export const canShut = (o: Obj, f: number, r: Region): boolean => !r.set.own && !stairZones(o, f, 20).some(z => layOf(withPlan(o, fullPlan(o))).floors[f].at((z[0] + z[2]) / 2, (z[1] + z[3]) / 2)?.i === r.i)
/** a hatch the user put into a wall, the stairs or before a door */
export function hatchClash(o: Obj): { x: number; y: number; l: L } | null { if (o.d.bodx === undefined && o.d.body === undefined) return null; const p = pitOf(o); if (p?.kind !== 'hatch' || !hatchNo(o).some(q => hit(p.rect, q))) return null; const r = p.rect; return { x: (r[0] + r[2]) / 2, y: (r[1] + r[3]) / 2, l: ['Bodrum kapağı bir duvara, merdivene ya da kapının önüne geliyor. Yerini değiştir.', 'The cellar hatch is in a wall, in the stairs or right before a door. Move it.'] } }
/** a drawn house whose cellar is reached by stairs gets them at once */
export function needStair(o: Obj): Obj { if (o.t !== 'house' || !o.d.plan || (o.d.plan as Plan).stair || bodOf(o) !== 'stairs') return o; const s = putStair(o, 0, o.d.l / 2); return Array.isArray(s) ? o : withPlan(o, { ...fullPlan(o), stair: s }) }
export interface PlanIssue { f: number; x: number; y: number; bad: boolean; l: L; /** a room that needs a door */ room?: boolean }
/** everything that would go wrong in the game, storey by storey */
export function planIssues(o: Obj): PlanIssue[] {
  if (!o.d.plan) return []; const Y = layOf(o), out: PlanIssue[] = [], [iw, il] = inner(o), N: number = o.d.fl, cl = stairClash(o), z = stairZone(o, 0)
  if (cl && z) out.push({ f: 0, x: (z[0] + z[2]) / 2, y: (z[1] + z[3]) / 2, bad: true, l: cl })
  if (N > 1 && !(Y.st && (o.d.plan as Plan).stair)) out.push({ f: 0, x: 0, y: 0, bad: true, l: (o.d.plan as Plan).stair ? ['Ev küçüldü, merdiven artık sığmıyor. Evi büyüt ya da merdiveni kaldır.', 'The house became smaller and the stairs no longer fit. Make it larger or take the stairs away.'] : ['Üst kata merdiven yok. Oraya kimse çıkamaz.', 'There are no stairs to the upper storey. Nobody can get there.'] })
  if (bodOf(o) === 'stairs' && !(o.d.plan as Plan).stair) out.push({ f: 0, x: 0, y: 0, bad: true, l: ['Bodruma inen merdiven yok, yerine kapak kondu. “Merdiven koy” düğmesine bas.', 'There are no stairs to the cellar, a hatch was made instead. Press “Add stairs”.'] })
  const why = hatchClash(o); if (why) out.push({ f: 0, x: why.x, y: why.y, bad: true, l: why.l })
  Y.floors.forEach((F0, f) => { for (const w of F0.walls) for (const [end, s] of w.dir === 'x' ? [[-iw, 3], [iw, 1]] : [[-il, 0], [il, 2]]) if (Math.abs((end < 0 ? w.a : w.b) - end) < 1 && openings(o, s, f).some(q => Math.abs(q.c - w.c) < q.hw + HALF)) out.push({ f, x: w.dir === 'x' ? end : w.c, y: w.dir === 'x' ? w.c : end, bad: true, l: ['İç duvar bir pencerenin ya da kapının ortasına geliyor.', 'An inner wall ends in the middle of a window or door.'] })
    for (const i of F0.items) { const c = itemClash(o, f, i); if (c && (F[i.m] || isPlat(i))) out.push({ f, x: i.x, y: i.y, bad: false, l: c }) } })
  // who can get where
  const key = (f: number, r: Region | null | undefined) => r ? f + '_' + r.i : '', go = new Map<string, Set<string>>(), join = (a: string, b: string) => { if (!a || !b) return; (go.get(a) ?? go.set(a, new Set()).get(a)!).add(b); (go.get(b) ?? go.set(b, new Set()).get(b)!).add(a) }
  Y.floors.forEach((F0, f) => {
    for (const w of F0.walls) for (const h of w.holes) if (h.k === 'way') { const e = HALF + 3, P = (v: number) => w.dir === 'x' ? F0.at(h.at, w.c + v) : F0.at(w.c + v, h.at); join(key(f, P(-e)), key(f, P(e))) }
    for (let s = 0; s < 4; s++) for (const q of openings(o, s, f)) if ([2, 6, 3].includes(q.k) && (f === 0 || o.d.annex?.w && o.d.annex.side === s && f < o.d.annex.fl)) join('out', key(f, s === 0 ? F0.at(q.c, -il + 3) : s === 2 ? F0.at(q.c, il - 3) : s === 1 ? F0.at(iw - 3, q.c) : F0.at(-iw + 3, q.c)))
    if (o.d.cellar?.rect) { const c = o.d.cellar.rect as Rect; join('out', key(f, F0.at((c[0] + c[2]) / 2, (c[1] + c[3]) / 2))) }
    if (Y.st && f + 1 < N) { const Q = stairParts(Y.st, o.d.w / 2, o.d.l / 2, WALL_T), m = (k: Rect): [number, number] => [(k[0] + k[2]) / 2, (k[1] + k[3]) / 2]; join(key(f, F0.at(...m(Q.foot))), key(f + 1, Y.floors[f + 1].at(...m(Q.top)))) }
  })
  const seen = new Set(['out']), Q = ['out']; for (const a of Q) for (const b of go.get(a) ?? []) if (!seen.has(b)) { seen.add(b); Q.push(b) }
  Y.floors.forEach((F0, f) => { for (const r of F0.regions) if (r.area > 1600 && !r.set.shut && !seen.has(key(f, r)) && (f === 0 || Y.st)) { const [x, y] = [(r.best[0] + r.best[2]) / 2, (r.best[1] + r.best[3]) / 2]; out.push({ f, x, y, bad: false, room: true, l: ['Bu odaya girilmiyor. Bir kapı ya da geçiş koy.', 'Nobody can get into this room. Add a door or an opening.'] }) } })
  return out
}
/** puts a door between this room and its largest neighbour, or out of the house */
export function openRoom(o: Obj, f: number, x: number, y: number): Plan | Fail {
  const F0 = layOf(withPlan(o, fullPlan(o))).floors[f], r = F0.at(x, y); if (!r) return SHORT; const T: { w: PWall; at: number; v: number }[] = []
  for (const s of F0.strips) { const run = Math.min(400, s.b - s.a); for (let at = s.a + 36; at <= s.b - 36; at += 8) { const P = (v: number) => s.dir === 'x' ? F0.at(at, s.c + v) : F0.at(s.c + v, at), a = P(-HALF - 3), b = P(HALF + 3); if (a && b && a !== b && (a === r || b === r)) T.push({ w: s.wall, at, v: (a === r ? b : a).area - Math.abs(at - (s.a + s.b) / 2) * 60 + run }) } }
  for (const c of T.sort((a, b) => b.v - a.v)) { const w = fullPlan(o).floors[f].walls.find(q => q.id === c.w.id); if (!w) continue; const q = addHole(o, f, w.id, c.at, HOLEW.way); if ('plan' in q) return q.plan } return SHORT
}
/** this storey like another one */
export function copyFloor(o: Obj, from: number, to: number): Plan { const p = fullPlan(o); let n = nextNo(p); const q = structuredClone(p.floors[from]); q.walls.forEach(w => { w.id = n++; w.holes.forEach(h => { h.n = n++ }) }); q.items.forEach(i => { i.id = n++ }); return onFloor(p, to, () => q) }
/** the door kind goes with a copied doorway */
export function copyDoors(o: Obj, plan: Plan, from: number, to: number): Record<string, any> { const D = { ...(o.d.dset ?? {}) }, a = fullPlan(o).floors[from].walls.flatMap(w => w.holes), b = plan.floors[to].walls.flatMap(w => w.holes); a.forEach((h, i) => { const v = D[`i-${from}-${h.n}`]; if (v && b[i]) D[`i-${to}-${b[i].n}`] = v }); return D }

export interface Kept { id: string; name: string; d: Record<string, any>; at: number }
/** what a saved house takes along: everything of the building, nothing of the map it came from */
export function keepOf(d: Record<string, any>): Record<string, any> { const { noin: _n, garrison: _g, ...r } = structuredClone(d); return r }
/** a file somebody else made: only a house with sensible numbers is taken */
export function readKept(v: any): { name: string; d: Record<string, any> } | null {
  const d = v?.d; if (!d || typeof d !== 'object' || Array.isArray(d) || ![d.w, d.l, d.fl].every(q => typeof q === 'number' && isFinite(q)) || d.w < 160 || d.w > 1200 || d.l < 160 || d.l > 1200 || d.fl < 1 || d.fl > 4) return null
  if (d.plan && (!Array.isArray(d.plan.floors) || !d.plan.floors.every((f: any) => ['walls', 'rooms', 'items'].every(k => Array.isArray(f?.[k])) && f.walls.every((w: any) => (w.dir === 'x' || w.dir === 'y') && [w.c, w.a, w.b].every(Number.isFinite) && Array.isArray(w.holes)) && f.items.every((i: any) => typeof i.m === 'string' && [i.x, i.y, i.z, i.yaw].every(Number.isFinite))))) return null
  return { name: String(v.name ?? '').slice(0, 60) || 'Ev', d: keepOf(d) }
}
/** a new house to start with */
export const STARTS: { id: string; l: L; s: L; d: Record<string, any> }[] = (() => {
  const w = (id: number, dir: 'x' | 'y', c: number, a: number, b: number, ...h: [number, number][]): PWall => ({ id, dir, c, a, b, holes: h.map(([at, n]) => ({ n, at, w: 56, k: 'way' })) }), base = { style: 'white', roof: 'gable', use: 'home', rooms: 0, shutters: true, chimney: true, damage: 0, dkind: 'open' }
  return [
    { id: 'one', l: ['Küçük ev', 'Small house'], s: ['Tek kat, tek oda', 'One storey, one room'], d: { ...base, w: 288, l: 256, fl: 1, stairs: false, seed: 901, plan: { stair: null, floors: [{ walls: [], items: [], rooms: [{ x: 0, y: 0, use: 'living' }] }] } } },
    { id: 'two', l: ['İki katlı ev', 'Two-storey house'], s: ['Merdivenli, dört oda', 'With stairs, four rooms'], d: { ...base, w: 416, l: 336, fl: 2, stairs: true, seed: 902, plan: { stair: { s: 2, a: -20, run: 9 }, floors: [{ walls: [w(1, 'y', -72, -156, 156, [-20, 2])], items: [], rooms: [{ x: -140, y: 0, use: 'kitchen' }, { x: 60, y: -40, use: 'living' }] }, { walls: [w(3, 'y', -72, -156, 156, [-20, 4])], items: [], rooms: [{ x: -140, y: 0, use: 'bath' }, { x: 60, y: -40, use: 'bedroom' }] }] } } },
    { id: 'big', l: ['Büyük ev', 'Large house'], s: ['İki kat, koridorlu', 'Two storeys with a corridor'], d: (() => {
      let o = { id: '', t: 'house', name: '', p: [0, 0, 0], yaw: 0, d: { ...base, rich: 'y', wst: 'auto', style: 'stone', w: 640, l: 416, fl: 2, stairs: true, seed: 903, plan: { stair: null, floors: [emptyFloor(), emptyFloor()] } as Plan } } as Obj
      const put = (f: number, dir: 'x' | 'y', c: number, a: number, b: number, ...at: number[]) => { const r = addWall(o, f, dir, c, a, b); if (!('plan' in r)) return; o = withPlan(o, r.plan); for (const v of at) { const h = addHole(o, f, r.id, v, HOLEW.way); if ('plan' in h) o = withPlan(o, h.plan) } }
      const st = putStair(o, 160, 200); if (!Array.isArray(st)) o = withPlan(o, { ...o.d.plan, stair: st })
      for (const f of [0, 1]) { put(f, 'y', -64, -196, 196, 100, -110); put(f, 'x', 0, -308, -64) } put(1, 'x', 64, -64, 308, 0, 200); put(1, 'y', 64, -196, 64)
      for (const [f, x, y, use] of [[0, -180, -100, 'study'], [0, -180, 100, 'kitchen'], [0, 100, 0, 'living'], [1, -180, -100, 'bedroom'], [1, -180, 100, 'bath'], [1, 0, -100, 'bedroom'], [1, 180, -100, 'bedroom']] as [number, number, number, string][]) o = withPlan(o, setRoom(o, f, x, y, { use }))
      return o.d })() },
    { id: 'raid', l: ['Baskın evi', 'Raid house'], s: ['Ön kapısı tekmeyle kırılır. Alçak holün iki yanında korkuluklu yüksek odalar, arka çıkış ve üstte beş oda var', 'The front door is kicked in. On both sides of the low hall are raised rooms behind railings, with a way out at the back and five rooms above'], d: (() => {
      let o = { id: '', t: 'house', name: '', p: [0, 0, 0], yaw: 0, d: { ...base, rich: 'y', fin: 'y', wst: 'auto', wglass: 'none', style: 'stone', w: 688, l: 432, fl: 2, fh0: 152, stairs: true, seed: 905, plan: { stair: null, floors: [emptyFloor(), emptyFloor()] } as Plan, bays: { '2-0-2': 2, '3-0-0': 1 }, dset: { '0-0-2': { kind: 'kick' }, '2-0-2': { kind: 'open' } }, winset: Object.fromEntries(['0-0-0', '0-0-1', '0-0-3', '0-0-4', '1-0-0', '1-0-1', '3-0-0', '3-0-1'].map(k => [k, { wz: 70, wh: 50 }])) } } as Obj
      const put = (f: number, dir: 'x' | 'y', c: number, a: number, b: number, at: [number, string][]) => { const r = addWall(o, f, dir, c, a, b); if (!('plan' in r)) return; o = withPlan(o, r.plan); for (const [v, k] of at) { const h = addHole(o, f, r.id, v, k === 'two' ? HOLEW.two : HOLEW.way); if (!('plan' in h)) continue; o = withPlan(o, h.plan); if (k) o = { ...o, d: { ...o.d, dset: { ...o.d.dset, [`i-${f}-${h.n}`]: { kind: k === 'two' ? 'none' : k } } } } } }
      const st = putStair(o, 240, 204); if (!Array.isArray(st)) o = withPlan(o, { ...o.d.plan, stair: { ...st, w: 56 } })
      put(0, 'x', 76, -332, 332, [[0, 'two']])
      put(1, 'x', 56, -332, 332, [[-216, 'open'], [0, 'open'], [216, 'open']]); put(1, 'y', -112, -204, 56, []); put(1, 'y', 112, -204, 56, [[-80, 'open']]); put(1, 'y', -136, 56, 204, [[116, 'open']])
      for (const [f, x, y, use] of [[0, 0, -100, 'empty'], [0, 0, 130, 'empty'], [1, -220, -80, 'bedroom'], [1, 0, -80, 'study'], [1, 220, -80, 'bedroom'], [1, -240, 130, 'bath'], [1, 0, 130, 'empty']] as [number, number, number, string][]) o = withPlan(o, setRoom(o, f, x, y, { use }))
      const thing = (f: number, m: string, x: number, y: number, yaw: number, c: Partial<PItem> = {}) => { const r = addItem(o, f, m, x, y, yaw); o = withPlan(o, r.plan); if (Object.keys(c).length) { const q = shapeItem(o, f, r.id, c); if (!Array.isArray(q)) o = withPlan(o, q as Plan) } }
      // the hall lies low, the rooms left and right of it stand higher behind a railing, with narrow steps beside the front door
      thing(0, '#rail', -206, -64, 90, { w: 280, l: 252, h: 36, sw: 64, sa: 'm' }); thing(0, '#rail', 206, -64, 270, { w: 280, l: 252, h: 36, sw: 64, sa: 'm' })
      thing(0, '#rug', -206, 10, 0, { w: 150, l: 90 }); thing(0, '#red', 246, -10, 0, { w: 150, l: 110 })
      for (const [m, x, y, yaw] of [['fireplace', -206, 70, 270], ['highbackarmchair', -270, -40, 30], ['austriapicbg6', -290, 74, 270], ['smallcoffeetable', -220, -110, 0], ['plainchair', -220, -146, 90], ['couch', 236, 60, 270], ['smallcoffeetable', 236, 10, 0], ['ovalpic1', 236, 74, 270], ['clockgrandfathertall', 130, 66, 270]] as [string, number, number, number][]) thing(0, m, x, y, yaw)
      return o.d })() },
    { id: 'bare', l: ['Boş kutu', 'Empty shell'], s: ['Her şeyi kendin yap', 'Make everything yourself'], d: { ...base, w: 416, l: 320, fl: 1, stairs: false, seed: 904, chimney: false, plan: { stair: null, floors: [emptyFloor()] } } },
  ]
})()
export type { V3 }
export { STAIR_D }
