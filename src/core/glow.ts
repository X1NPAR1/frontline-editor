/** The house workshop: where a chosen part of the house is, so that plan, wall picture and 3D picture can all light it up, and which part lies under a point of the 3D picture. */
import { deckAt, isPlat, sizeOfPlat } from './step.ts'
import { floorAt, hOf, zOf } from './storey.ts'
import { BAYS, WALL_T, bayOf, bays, layOf, stairOf, units } from './house.ts'
import type { House } from './house.ts'
import { HALF, STAIRWALL, stairParts } from './plan.ts'
import type { Plan, Rect, Region } from './plan.ts'
import * as E from './planedit.ts'
import { furnitureBox } from './rooms.ts'
import type { L, Obj } from './schema.ts'
import type { V3 } from './mapfile.ts'

export type Part = { t: 'wall' | 'hole' | 'item'; f: number; id: number } | { t: 'bay'; k: string } | { t: 'stair'; f: number } | { t: 'room'; f: number; x: number; y: number }
/** x0, y0, z0, x1, y1, z1 */
export type B6 = [number, number, number, number, number, number]
/** the way a door swings: it hangs at p, points along `leaf` when shut and turns `deg` (the sign is the direction) */
export interface Fan { key: string; p: V3; leaf: number; deg: number; r: number }
/** the way out of the four sides */
export const SIDEYAW = [270, 0, 90, 180]
export const SIDES: L[] = [['Ön', 'Front'], ['Sağ', 'Right'], ['Arka', 'Back'], ['Sol', 'Left']]
const KEY = /^(a?)(\d)-(\d+)-(\d+)$/
export const bayKey = (k: string) => { const m = k.match(KEY); return m ? { pre: m[1], s: +m[2], f: +m[3], b: +m[4] } : null }
export const floorOf = (p: Part) => p.t === 'bay' ? bayKey(p.k)?.f ?? 0 : p.f
export const same = (a: Part | string | null, b: Part | string | null) => JSON.stringify(a) === JSON.stringify(b)

/** one part of the outer wall seen from above */
export function bayRect(o: Obj, k: string): Rect | null {
  const m = bayKey(k), u = m && units(o)[m.pre ? 1 : 0]; if (!m || !u) return null
  const sd = m.s % 2, len = sd ? u.l - 2 * WALL_T : u.w, n = bays(sd ? u.l : u.w), a = -len / 2 + m.b * len / n, z = a + len / n, W = u.w / 2, H = u.l / 2, T = WALL_T
  const r: Rect = m.s === 0 ? [a, -H, z, -H + T] : m.s === 2 ? [a, H - T, z, H] : m.s === 1 ? [W - T, a, W, z] : [-W, a, -W + T, z]; return [r[0] + u.x, r[1] + u.y, r[2] + u.x, r[3] + u.y]
}
const bounds = (P: number[][], g = 0): B6 => [0, 1, 2].map(k => Math.min(...P.map(p => p[k])) - g).concat([0, 1, 2].map(k => Math.max(...P.map(p => p[k])) + g)) as B6

/** the boxes to light up */
export function glow(o: Obj, h: House, p: Part): B6[] {
  if (p.t === 'bay') {
    const m = bayKey(p.k), r = bayRect(o, p.k); if (!m || !r) return []
    const z = zOf(o, m.f), y = SIDEYAW[m.s] * Math.PI / 180, c = Math.round(Math.cos(y)), s = Math.round(Math.sin(y)), D = leaves(h, p.k); if (D.length) return D
    const w = h.wins.find(q => q.key === p.k); if (w) return [bounds([-1, 1].flatMap(e => [5, -WALL_T - 2].flatMap(d => [-3, w.h + 3].map(v => [w.p[0] + c * d - s * e * (w.w / 2 + 3), w.p[1] + s * d + c * e * (w.w / 2 + 3), w.p[2] + v]))))]
    const g = h.gaps.find(q => q.key === p.k); if (g) return [bounds(g.size)]
    return [[r[0] - 2, r[1] - 2, z, r[2] + 2, r[3] + 2, z + hOf(o, m.f) - 4]]
  }
  const F = layOf(o).floors[p.f], z = zOf(o, p.f); if (!F) return []
  if (p.t === 'stair') { const st = stairOf(o); return st ? stairParts(st, o.d.w / 2, o.d.l / 2, WALL_T).body.map((r): B6 => [r[0] - 1.5, r[1] - 1.5, z, r[2] + 1.5, r[3] + 1.5, z + hOf(o, p.f)]) : [] }
  if (p.t === 'wall') return F.strips.filter(s => s.wall.id === p.id).map(s => [s.x0 - 1.5, s.y0 - 1.5, z, s.x1 + 1.5, s.y1 + 1.5, z + hOf(o, p.f) - 10])
  if (p.t === 'room') { const r = F.at(p.x, p.y); return r ? [...r.cells.map((c): B6 => [c[0], c[1], z + 1, c[2], c[3], z + 2.5]), ...edges(r.cells, z)] : [] }
  if (p.t === 'hole') {
    const k = `i-${p.f}-${p.id}`, D = leaves(h, k); if (D.length) return D
    for (const w of F.walls) { const q = w.holes.find(v => v.n === p.id); if (!q) continue; const a = q.at - q.w / 2, b = q.at + q.w / 2, d = HALF + 2, lo = q.k === 'win' ? z + 36 : z, hi = z + 104; return [w.dir === 'x' ? [a, w.c - d, lo, b, w.c + d, hi] : [w.c - d, a, lo, w.c + d, b, hi]] }
    return []
  }
  const i = F.items.find(q => q.id === p.id); if (!i) return []
  const up = isPlat(i) ? 0 : deckAt(F.items, i.x, i.y), b = E.boxOf(i), m = [...h.props, ...h.built].filter(q => Math.hypot(q.p[0] - i.x, q.p[1] - i.y) < 3 && (i.lay ? q.p[2] > z - 8 && q.p[2] < z + hOf(o, p.f) : Math.abs(q.p[2] - z - i.z - up) < 24)).map(furnitureBox).find(Boolean), lo = m && i.lay ? m[4] : z + i.z + up, hi = m ? m[5] : lo + (isPlat(i) ? sizeOfPlat(i).h : i.m[0] === '#' ? i.h ?? 4 : 28)
  return [[b[0] - 1.5, b[1] - 1.5, lo, b[2] + 1.5, b[3] + 1.5, Math.max(hi, lo + 3) + 1.5]]
}
/** the border of a room: the sides of its rectangles that no other one touches */
const edges = (C: Rect[], z: number): B6[] => C.flatMap(c => [0, 1, 2, 3].flatMap(s => {
  const v = c[s], x = s % 2 === 0, lo = x ? c[1] : c[0], hi = x ? c[3] : c[2]; let free: [number, number][] = [[lo, hi]]
  for (const d of C) if (d !== c && Math.abs(d[(s + 2) % 4] - v) < .6) { const a = x ? d[1] : d[0], b = x ? d[3] : d[2]; free = free.flatMap(([p, q]) => ([[p, Math.min(q, a)], [Math.max(p, b), q]] as [number, number][]).filter(r => r[1] - r[0] > .6)) }
  return free.map(([a, b]): B6 => x ? [v - 1.5, a, z + 1, v + 1.5, b, z + 6] : [a, v - 1.5, z + 1, b, v + 1.5, z + 6])
}))
const leaves = (h: House, k: string): B6[] => h.doors.filter(d => d.key.replace(/[lr]$/, '') === k).map(d => bounds(d.prims.flatMap(b => b.verts()), 2))

/** how far every door swings */
export function fans(o: Obj, h: House): Fan[] {
  return h.doors.filter(d => !d.lid).map(d => {
    const key = d.key.replace(/[lr]$/, ''), deg = Number(o.d.dset?.[key]?.dturn ?? o.d.dturn ?? 95), m = bayKey(key), a = d.leaf * Math.PI / 180, V = d.prims.flatMap(b => b.verts()), r = Math.max(...V.map(v => (v[0] - d.hinge[0]) * Math.cos(a) + (v[1] - d.hinge[1]) * Math.sin(a)))
    // an outer door is drawn swinging into the house
    const y = m ? SIDEYAW[m.s] * Math.PI / 180 : 0, out = m ? -Math.sin(a) * Math.cos(y) + Math.cos(a) * Math.sin(y) : -1
    return { key, p: [d.hinge[0], d.hinge[1], d.mid[2]] as V3, leaf: d.leaf, deg: out > 0 ? -deg : deg, r }
  })
}
/** the points of a swing, from shut to open */
export const arc = (q: Fan, n = 16): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = (q.leaf + q.deg * i / n) * Math.PI / 180; return [q.p[0] + Math.cos(a) * q.r, q.p[1] + Math.sin(a) * q.r] })

/** a room is known by one fixed point of it, so that the same room is the same choice */
export const roomPart = (r: Region | null, f: number): Part | null => r ? { t: 'room', f, x: r.cells[0][0] + 1, y: r.cells[0][1] + 1 } : null
/** what was clicked in the 3D picture: p lies on a surface that looks along n. `items`: single things can be chosen */
export function partAt(o: Obj, p: V3, n: V3, items = false): Part | 'roof' | null {
  const U = units(o), f = floorAt(o, p[2] - n[2] * 3)
  if (Math.abs(n[2]) < .6) for (const u of U) {
    const x = p[0] - u.x, y = p[1] - u.y, W = u.w / 2, H = u.l / 2, inner = [y + H, W - x, H - y, x + W]
    // shutters, sills and frames stand a little in front of the wall; what looks into a room belongs to the room
    for (let s = 0; s < 4; s++) { const a = SIDEYAW[s] * Math.PI / 180, al = s % 2 ? y : x, len = s % 2 ? u.l : u.w; if (s === u.skip || inner[s] > WALL_T + 1 || inner[s] < -34 || Math.abs(al) > len / 2 + 8 || n[0] * Math.cos(a) + n[1] * Math.sin(a) < -.5 || f < 0 || f >= u.fl) continue
      const l = s % 2 ? len - 2 * WALL_T : len, c = bays(len); return { t: 'bay', k: `${u.pre}${s}-${f}-${Math.max(0, Math.min(c - 1, Math.floor((al + l / 2) / (l / c))))}` } }
  }
  if (f < 0 || p[0] < -o.d.w / 2 || p[0] > o.d.w / 2 || p[1] < -o.d.l / 2 || p[1] > o.d.l / 2) return p[2] > hOf(o, 0) - 20 ? 'roof' : null
  if (f >= o.d.fl || f === o.d.fl - 1 && n[2] > .3 && p[2] > zOf(o, f + 1) - 20) return 'roof'
  const F = layOf(o).floors[f], z = p[2] - zOf(o, f); if (!F) return null
  if (items) { const i = F.items.filter(q => { const b = E.boxOf(q); return p[0] > b[0] - 2 && p[0] < b[2] + 2 && p[1] > b[1] - 2 && p[1] < b[3] + 2 && (z > 5 || q.m[0] === '#') && z > q.z - 2 }).sort((a, b) => b.z - a.z)[0]; if (i) return { t: 'item', f, id: i.id } }
  { const st = f < o.d.fl - 1 && (o.d.plan as Plan | undefined)?.stair ? stairOf(o) : null; if (st && z > 2 && stairParts(st, o.d.w / 2, o.d.l / 2, WALL_T).body.some(q => p[0] > q[0] - 1 && p[0] < q[2] + 1 && p[1] > q[1] - 1 && p[1] < q[3] + 1)) return { t: 'stair', f } }
  for (const w of F.walls) { const al = w.dir === 'x' ? p[0] : p[1], q = w.holes.find(v => Math.abs(al - v.at) < v.w / 2 + 1); if (q && Math.abs((w.dir === 'x' ? p[1] : p[0]) - w.c) < HALF + 5 && z > 2) return { t: 'hole', f, id: q.n } }
  const s = F.strips.find(q => p[0] > q.x0 - 3 && p[0] < q.x1 + 3 && p[1] > q.y0 - 3 && p[1] < q.y1 + 3); if (s && z > 2) return s.wall.own && s.wall.id >= STAIRWALL ? { t: 'stair', f } : { t: 'wall', f, id: s.wall.id }
  const x = p[0] + n[0] * 4, y = p[1] + n[1] * 4; return roomPart(F.at(x, y), f)
}
/** the name shown for a part */
export function partName(o: Obj, p: Part, room: (use?: string) => L, thing: (m: string) => L | undefined): L {
  const f = floorOf(p), fl: L = f ? [`${f}. kat`, `floor ${f}`] : o.d.cellar ? ['bodrum', 'cellar'] : ['zemin kat', 'ground floor'], w = (a: L): L => [`${a[0]} · ${fl[0]}`, `${a[1]} · ${fl[1]}`]
  if (p.t === 'bay') { const m = bayKey(p.k)!, b = BAYS.find(q => q.id === bayOf(o, m.s, m.f, m.b, m.pre))?.l ?? ['Duvar', 'Wall'], e: L = m.pre ? ['Ek bina, ', 'Extension, '] : ['', '']; return w([`${e[0]}${m.pre ? SIDES[m.s][0].toLocaleLowerCase('tr') : SIDES[m.s][0]} yüz: ${b[0]}`, `${e[1]}${m.pre ? SIDES[m.s][1].toLowerCase() : SIDES[m.s][1]} side: ${b[1]}`]) }
  const F = layOf(o).floors[p.f]
  if (p.t === 'stair') return w(['Merdiven', 'Stairs']); if (p.t === 'wall') return w(['İç duvar', 'Inner wall']); if (p.t === 'room') { const r = F?.at(p.x, p.y)?.set; return w(room(r?.use && r.use !== 'empty' ? r.use : r?.was)) }
  if (p.t === 'item') { const m = F?.items.find(q => q.id === p.id)?.m ?? ''; return w(thing(m) ?? [m.replace(/[#_]/g, ' '), m.replace(/[#_]/g, ' ')]) }
  const q = F?.walls.flatMap(v => v.holes).find(v => v.n === p.id), k = o.d.dset?.[`i-${p.f}-${p.id}`]?.kind; return w(q?.k === 'win' ? ['İç pencere', 'Hatch'] : k && k !== 'none' ? ['İç kapı', 'Inner door'] : ['Boş geçiş', 'Opening'])
}
