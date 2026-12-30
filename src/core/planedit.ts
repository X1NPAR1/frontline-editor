/** What the house workshop does with a drawing: every step gives a new plan, so undo works by itself. */
import type { L, Obj } from './schema.ts'
import type { V3 } from './mapfile.ts'
import { STEPS, zOf } from './storey.ts'
import { PLATS, depthFor, isPlat, sizeOfPlat } from './step.ts'
import { WALL_T, buildHouse, hatchNo, pitOf, layOf, openings, planOf, stairOf, stairRun, stairSpan } from './house.ts'
import { bodOf } from './cellar.ts'
import { FURN, GRID, HALF, MINWALL, RUGS, STAIR_D, emptyFloor, nextNo, snap, stairRect } from './plan.ts'
import type { Hole, PFloor, PItem, PRoom, PStair, PWall, Plan, Rect, Region } from './plan.ts'
import { F, TURNED, furnitureBox } from './rooms.ts'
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
const stairHit = (o: Obj, f: number, r: Rect) => { const z = stairZone(o); return !!z && f <= o.d.fl - 1 && hit(z, r) }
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
  for (const h of W.holes) cut(h.at - h.w / 2 - 12, h.at + h.w / 2 + 12)
  const least = Math.min(w, w >= 96 ? 72 : 40), far = (q: [number, number]) => Math.max(q[0] - at, at - q[1], 0), put = (q: [number, number], v: number) => ({ w: v, at: Math.max(q[0] + v / 2, Math.min(q[1] - v / 2, snap(at, 4))) }), T = S.sort((p, q) => far(p) - far(q)), own = T.filter(q => q[0] >= R0[0] - .1 && q[1] <= R0[1] + .1)
  const q = own.find(q => q[1] - q[0] >= w); if (q) return put(q, w); const s = own.filter(q => q[1] - q[0] >= least).sort((p, q) => q[1] - q[0] - p[1] + p[0])[0]; if (s) return put(s, Math.floor(s[1] - s[0])); const n = T.find(q => q[1] - q[0] >= w); return n ? put(n, w) : null
}
export function addHole(o: Obj, f: number, id: number, at: number, w: number, k: Hole['k'] = 'way'): { plan: Plan; n: number } | Fail {
  const p = fullPlan(o), W = p.floors[f]?.walls.find(q => q.id === id); if (!W) return SHORT; const s = holeSpot(o, f, id, at, w)
  if (!s) return ['Bu duvarda buna yer yok. Daha uzun bir duvar seç ya da dar kapı koy.', 'There is no room for it in this wall. Choose a longer wall or a narrower door.']
  const n = nextNo(p); return { n, plan: onFloor(p, f, q => ({ ...q, walls: q.walls.map(x => x.id === id ? { ...x, holes: [...x.holes, { n, at: s.at, w: s.w, k }] } : x) })) }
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

export const boxOf = (i: PItem): Rect => { const sw = Math.round(i.yaw / 90) % 2; if (i.m[0] === '#') { const w = (i.w ?? (RUGS[i.m] ?? PLATS[i.m])?.w ?? 100) / 2, l = (i.l ?? (RUGS[i.m] ?? PLATS[i.m])?.l ?? 60) / 2, a = sw ? l : w, b = sw ? w : l; return [i.x - a, i.y - b, i.x + a, i.y + b] } const b = furnitureBox({ model: i.m, p: [i.x, i.y, 0], ang: [0, i.yaw, 0], scale: 1, solid: true }); return b ? [b[0], b[2], b[1], b[3]] : [i.x - 8, i.y - 8, i.x + 8, i.y + 8] }
const flatBig = (i: PItem) => i.z < 1 && i.m[0] !== '#' && !!F[i.m]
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
  if (K?.on === 'top') { const t = fullPlan(o).floors[f].items.filter(q => q.id !== i.id && flatBig(q)).find(q => { const b = boxOf(q); return i.x > b[0] && i.x < b[2] && i.y > b[1] && i.y < b[3] }); r.z = t ? F[t.m][3] : 0; return r }
  r.z = 0; if (!free) { const g = F[i.m]; if (g && far(near) < Math.max(g[1], -g[0], 24) + 30 && !/chair|table1?$|coffee|barrel|crate/.test(i.m) || g && /walltable|desk|preparing/.test(i.m) && far(near) < 60) { r.yaw = (YAW[near.s] + (TURNED.has(i.m) ? 180 : 0)) % 360; const back = near.v + (near.s === 1 || near.s === 2 ? -1 : 1) * (2.5 - g[0]); if (near.s % 2) r.x = back; else r.y = back } }
  const b = boxOf(r); for (const q of walls) { const e = q.s === 0 ? q.v + 2 - b[1] : q.s === 1 ? q.v - 2 - b[2] : q.s === 2 ? q.v - 2 - b[3] : q.v + 2 - b[0]; if (q.s === 0 || q.s === 3 ? e > 0 : e < 0) { if (q.s % 2) r.x += e; else r.y += e } } return r
}
/** why a thing cannot stay there, or null */
export function itemClash(o: Obj, f: number, i: PItem): Fail | null {
  if (i.z > 1 || i.m[0] === '#' && !isPlat(i) || !isPlat(i) && FURN.find(q => q.m === i.m)?.on !== undefined) return null; const P = fullPlan(o), F0 = layOf(withPlan(o, P)).floors[f], b = boxOf(i), z = stairZone(o, 10); if (!F0) return null
  if (z && (f < o.d.fl - 1 || f > 0) && hit(b, z)) return ['Merdivenin yolunu kapatıyor.', 'It blocks the stairs.']
  if (o.d.area && ![[b[0] + 3, b[1] + 3], [b[2] - 3, b[1] + 3], [b[2] - 3, b[3] - 3], [b[0] + 3, b[3] - 3]].every(q => insideOf(o.d.area, q[0], q[1]))) return ['Duvarın içinde kalıyor.', 'It stands in a wall.']
  if (F0.strips.some(s => hit(b, [s.x0, s.y0, s.x1, s.y1]) && !s.wall.holes.some(h => h.k === 'way' && Math.abs(h.at - (s.dir === 'x' ? i.x : i.y)) < h.w / 2))) return ['Duvarın içinde kalıyor.', 'It stands in a wall.']
  if (F0.strips.some(s => s.wall.holes.some(h => h.k === 'way' && hit(b, s.dir === 'x' ? [h.at - h.w / 2, s.c - 34, h.at + h.w / 2, s.c + 34] : [s.c - 34, h.at - h.w / 2, s.c + 34, h.at + h.w / 2])))) return ['Kapının önünü kapatıyor.', 'It blocks a doorway.']
  const [iw, il] = inner(o); for (let s = 0; s < 4; s++) for (const q of openings(o, s, f)) if ([2, 6, 3].includes(q.k)) { const d = 40, r: Rect = s === 0 ? [q.c - q.hw, -il, q.c + q.hw, -il + d] : s === 2 ? [q.c - q.hw, il - d, q.c + q.hw, il] : s === 1 ? [iw - d, q.c - q.hw, iw, q.c + q.hw] : [-iw, q.c - q.hw, -iw + d, q.c + q.hw]; if (hit(b, r)) return ['Kapının önünü kapatıyor.', 'It blocks a doorway.'] }
  if (isPlat(i)) return P.floors[f].items.some(q => q.id !== i.id && isPlat(q) && deep(b, boxOf(q)) > 1) ? ['Başka bir yükseltinin içine giriyor.', 'It stands in another raised floor.'] : null
  if (P.floors[f].items.some(q => q.id !== i.id && flatBig(q) && i.m !== 'cage' && q.m !== 'cage' && deep(b, boxOf(q)) > 9)) return ['Başka bir eşyanın içine giriyor.', 'It stands in another thing.']
  return null
}
export function addItem(o: Obj, f: number, m: string, x: number, y: number, yaw = 0): { plan: Plan; id: number } { const p = fullPlan(o), id = nextNo(p), i = settle(o, f, { id, m, x, y, z: 0, yaw, ...(RUGS[m] ?? PLATS[m] ?? {}) }); return { id, plan: onFloor(p, f, q => ({ ...q, items: [...q.items, i] })) } }
/** things on a table come along with it */
export function moveItem(o: Obj, f: number, id: number, x: number, y: number, free = false): Plan { const p = fullPlan(o), i = p.floors[f]?.items.find(q => q.id === id); if (!i) return p; const n = settle(o, f, { ...i, x, y }, free); return carry(p, f, i, n) }
function carry(p: Plan, f: number, i: PItem, n: PItem): Plan { const b = boxOf(i), up = new Set(flatBig(i) ? p.floors[f].items.filter(q => q.z > 1 && q.z <= F[i.m][3] + 1 && typeof FURN.find(v => v.m === q.m)?.on !== 'number' && q.x > b[0] && q.x < b[2] && q.y > b[1] && q.y < b[3]).map(q => q.id) : []), r = (n.yaw - i.yaw) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r)
  return onFloor(p, f, q => ({ ...q, items: q.items.map(v => v.id === i.id ? n : up.has(v.id) ? { ...v, x: n.x + (v.x - i.x) * c - (v.y - i.y) * s, y: n.y + (v.x - i.x) * s + (v.y - i.y) * c, yaw: (v.yaw + n.yaw - i.yaw + 360) % 360 } : v) })) }
export function turnItem(o: Obj, f: number, id: number, by = 90): Plan { const p = fullPlan(o), i = p.floors[f]?.items.find(q => q.id === id); if (!i) return p; return carry(p, f, i, settle(o, f, { ...i, yaw: (i.yaw + by + 360) % 360 }, true)) }
/** another size, height or look of a thing made of blocks; it stays clear of the walls */
export function shapeItem(o: Obj, f: number, id: number, c: Partial<PItem>): Plan | Fail { const p = fullPlan(o), i = p.floors[f]?.items.find(q => q.id === id); if (!i) return p; const n = settle(o, f, { ...i, ...c }), q = onFloor(p, f, v => ({ ...v, items: v.items.map(k => k.id === id ? n : k) })); return (isPlat(n) && itemClash(withPlan(o, q), f, n)) || q }
export const dropItem = (o: Obj, f: number, id: number): Plan => onFloor(fullPlan(o), f, q => ({ ...q, items: q.items.filter(i => i.id !== id) }))
/** the furniture the program chose becomes single things that can be moved */
export function takeOver(o: Obj, f: number, x: number, y: number): { plan: Plan; n: number } {
  const p = fullPlan(o), r = roomAt(o, f, x, y), A = r && buildHouse(withPlan(o, p), false).auto?.find(q => q.f === f && q.r === r.i); if (!r || !A) return { plan: p, n: 0 }
  let id = nextNo(p); const z = zOf(o, f), I: PItem[] = [...A.props.map(q => ({ id: id++, m: q.model, x: +q.p[0].toFixed(1), y: +q.p[1].toFixed(1), z: +(q.p[2] - z).toFixed(1), yaw: Math.round(q.ang[1] * 10) / 10, ...(q.ang[0] ? { tilt: q.ang[0] } : {}) })), ...A.slabs.map(({ b, sh }) => ({ id: id++, m: '#board', x: (b[0] + b[3]) / 2, y: (b[1] + b[4]) / 2, z: b[2] - z, yaw: 0, w: b[3] - b[0], l: b[4] - b[1], h: b[5] - b[2], sh }))]
  return { n: I.length, plan: onFloor(setRoom(o, f, x, y, { use: 'empty', was: r.set.use }), f, q => ({ ...q, items: [...q.items, ...I] })) }
}
export const clearItems = (o: Obj, f: number, x: number, y: number): Plan => { const p = fullPlan(o), F0 = layOf(withPlan(o, p)).floors[f], r = F0?.at(x, y); return onFloor(p, f, q => ({ ...q, items: q.items.filter(i => F0.at(i.x, i.y) !== r) })) }

/** the best place for the stairs near this point: free of walls and outer doors */
export function putStair(o: Obj, x: number, y: number, flip = false): PStair | Fail {
  const p = fullPlan(o), [iw, il] = inner(o), T: [number, PStair][] = []; if (o.d.fl < 2 && bodOf(o) !== 'stairs') return ['Merdiven için ev en az iki katlı olsun.', 'Stairs need a house of at least two storeys.']
  const was = p.stair, wide = was?.w ? { w: was.w } : {}
  for (const s of [0, 1, 2, 3]) { const run0 = was?.run ?? stairRun(o, s); for (const run of [...new Set([run0, Math.min(run0, stairRun(o, s)), 9])]) { const c = stairSpan(o, s, run); if (!c) continue; const len = run * STEPS
    for (let a = c[0]; a <= c[1] + .1; a += 8) for (const fl of [flip, !flip]) { const st: PStair = { s, a, run, ...wide, ...(fl ? { flip: true } : {}) }, r = stairRect(st, o.d.w / 2, o.d.l / 2, WALL_T, len), d = Math.hypot((r[0] + r[2]) / 2 - x, (r[1] + r[3]) / 2 - y); if (!stairClash(withPlan(o, { ...p, stair: st }))) T.push([d + (fl === flip ? 0 : 60) + (run < run0 ? 40 : 0), st]) } } }
  void iw; void il; return T.sort((a, b) => a[0] - b[0])[0]?.[1] ?? ['Merdivene yer yok. Bir iç duvarı kaldır ya da evi büyüt.', 'There is no room for stairs. Take an inner wall away or make the house larger.']
}
function stairClash(o: Obj): Fail | null {
  const st = stairOf(o), z = stairZone(o); if (!st || !z) return null; const F0 = layOf(o).floors; if (F0.some(q => q.strips.some(s => hit(z, [s.x0, s.y0, s.x1, s.y1])))) return ['Merdivenin içinden duvar geçiyor.', 'A wall runs through the stairs.']
  const zz = stairZone(o, 0)!; for (let f = 0; f < o.d.fl; f++) for (let s = 0; s < 4; s++) for (const q of openings(o, s, f)) if ([2, 6].includes(q.k)) { const [iw, il] = inner(o), r: Rect = s === 0 ? [q.c - q.hw, -il, q.c + q.hw, -il + 30] : s === 2 ? [q.c - q.hw, il - 30, q.c + q.hw, il] : s === 1 ? [iw - 30, q.c - q.hw, iw, q.c + q.hw] : [-iw, q.c - q.hw, -iw + 30, q.c + q.hw]; if (hit(zz, r)) return ['Merdiven bir dış kapının önünü kapatıyor.', 'The stairs block an outer door.'] }
  return null
}
/** stairs with steps of another depth or width, where the house has room for them: they may shift along their wall or go to another one */
export function shapeStair(o: Obj, c: { run?: number; w?: number }): PStair | Fail {
  const p = fullPlan(o), st = stairOf(o); if (!st) return ['Bu evde merdiven yok.', 'This house has no stairs.']; const n: PStair = { ...p.stair, ...st, ...c }, span = stairSpan(o, n.s, n.run), L = (st.a + st.run * STEPS / 2) - (n.run ?? 11) * STEPS / 2
  if (span) for (const a of [st.a, L, span[0], span[1]].map(v => Math.max(span[0], Math.min(span[1], v)))) { const q = { ...n, a }; if (!stairClash(withPlan(o, { ...p, stair: q }))) return q }
  const r = stairRect(st, o.d.w / 2, o.d.l / 2, WALL_T, st.run * STEPS), q = putStair(withPlan(o, { ...p, stair: n }), (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, !!st.flip)
  return Array.isArray(q) || q.run !== n.run ? ['Bu ölçüde merdivene yer yok. Bir iç duvarı kaldır ya da evi büyüt.', 'There is no room for stairs of this size. Take an inner wall away or make the house larger.'] : q
}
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
    const k = Y.keep; if (k && f + 1 < N) join(key(f, F0.at((k[0] + k[2]) / 2, (k[1] + k[3]) / 2)), key(f + 1, Y.floors[f + 1].at((k[0] + k[2]) / 2, (k[1] + k[3]) / 2)))
  })
  const seen = new Set(['out']), Q = ['out']; for (const a of Q) for (const b of go.get(a) ?? []) if (!seen.has(b)) { seen.add(b); Q.push(b) }
  Y.floors.forEach((F0, f) => { for (const r of F0.regions) if (r.area > 1600 && !seen.has(key(f, r)) && (f === 0 || Y.st)) { const [x, y] = [(r.best[0] + r.best[2]) / 2, (r.best[1] + r.best[3]) / 2]; out.push({ f, x, y, bad: false, room: true, l: ['Bu odaya girilmiyor. Bir kapı ya da geçiş koy.', 'Nobody can get into this room. Add a door or an opening.'] }) } })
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
    { id: 'raid', l: ['Baskın evi', 'Raid house'], s: ['Ön kapısı tekmeyle kırılır. Holü, şömineli odası, yükseltisi, arka çıkışı ve üstte beş odası var', 'The front door is kicked in. A hall, a room with a fireplace and a raised corner, a way out at the back and five rooms above'], d: (() => {
      let o = { id: '', t: 'house', name: '', p: [0, 0, 0], yaw: 0, d: { ...base, rich: 'y', fin: 'y', wst: 'auto', wglass: 'none', style: 'stone', w: 688, l: 432, fl: 2, fh0: 152, stairs: true, seed: 905, plan: { stair: null, floors: [emptyFloor(), emptyFloor()] } as Plan, bays: { '2-0-2': 2 }, dset: { '0-0-2': { kind: 'kick' }, '2-0-2': { kind: 'open' } } } } as Obj
      const put = (f: number, dir: 'x' | 'y', c: number, a: number, b: number, at: [number, string][]) => { const r = addWall(o, f, dir, c, a, b); if (!('plan' in r)) return; o = withPlan(o, r.plan); for (const [v, k] of at) { const h = addHole(o, f, r.id, v, k === 'two' ? HOLEW.two : HOLEW.way); if (!('plan' in h)) continue; o = withPlan(o, h.plan); if (k) o = { ...o, d: { ...o.d, dset: { ...o.d.dset, [`i-${f}-${h.n}`]: { kind: k === 'two' ? 'none' : k } } } } } }
      const st = putStair(o, 240, 204); if (!Array.isArray(st)) o = withPlan(o, { ...o.d.plan, stair: { ...st, w: 56 } })
      put(0, 'y', -88, -204, 204, [[-96, 'two'], [104, 'open']]); put(0, 'y', 88, -204, 72, [[-96, 'open']]); put(0, 'x', 72, 88, 332, [[160, '']])
      put(1, 'x', 56, -332, 332, [[-216, 'open'], [0, 'open'], [216, 'open']]); put(1, 'y', -112, -204, 56, []); put(1, 'y', 112, -204, 56, [[-80, 'open']]); put(1, 'y', -136, 56, 204, [[116, 'open']])
      for (const [f, x, y, use] of [[0, -200, 0, 'living'], [0, 0, -100, 'empty'], [0, 200, -80, 'kitchen'], [1, -220, -80, 'bedroom'], [1, 0, -80, 'study'], [1, 220, -80, 'bedroom'], [1, -240, 130, 'bath'], [1, 0, 130, 'empty']] as [number, number, number, string][]) o = withPlan(o, setRoom(o, f, x, y, { use }))
      const thing = (f: number, m: string, x: number, y: number, yaw: number, c: Partial<PItem> = {}) => { const r = addItem(o, f, m, x, y, yaw); o = withPlan(o, r.plan); if (Object.keys(c).length) { const q = shapeItem(o, f, r.id, c); if (!Array.isArray(q)) o = withPlan(o, q as Plan) } }
      thing(0, '#dais', -270, 150, 0, { w: 128, l: 112, h: 14 }); thing(0, 'highbackarmchair', -290, 160, 0); thing(0, '#rug', 0, -110, 90, { w: 150, l: 96 })
      return o.d })() },
    { id: 'bare', l: ['Boş kutu', 'Empty shell'], s: ['Her şeyi kendin yap', 'Make everything yourself'], d: { ...base, w: 416, l: 320, fl: 1, stairs: false, seed: 904, chimney: false, plan: { stair: null, floors: [emptyFloor()] } } },
  ]
})()
export type { V3 }
export { STAIR_D }
