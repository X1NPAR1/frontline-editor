/** Cover points that belong to an object: beside doors, behind windows, at corners, behind low walls, sandbags and crates.
 *  The same list is drawn in the editor and written to the map. */
import { liftOf } from './legs.ts'
import { raised } from './step.ts'
import { zOf } from './storey.ts'
import { gateHalf, gateLook, wallParts } from './gate.ts'
import { CELL, linePts, worldPos } from './world.ts'
import { evenly } from './lines.ts'
import type { Ground } from './world.ts'
import { LEAFY, LINES } from './schema.ts'
import type { L, Obj } from './schema.ts'
import { inArea } from './area.ts'
import { trenchNodes } from './trench.ts'
import { Xf } from './mapfile.ts'
import type { V3 } from './mapfile.ts'
import { readHouse, units } from './house.ts'
void CELL
export type Side = 'both' | 'allies' | 'axis'
export interface Cov { cls: string; o: V3; yaw: number; side: Side; /** stands on something, not on the ground: only where there is a floor */ up?: boolean }
export const SIDES: [string, L][] = [['both', ['Herkes', 'Everyone']], ['axis', ['Yalnız Almanlar', 'Germans only']], ['allies', ['Yalnız dostlar', 'Allies only']]]
export interface Deps { model(n: string): { mins: ArrayLike<number>; maxs: ArrayLike<number> } | null; building(id: string): { cls: string; o: V3; yaw: number }[] | null }
export const COVKINDS = ['gate', 'wall', 'block', 'rubble', 'house', 'building', 'prop', 'trench', 'road']
/** the house a gun stands in: whoever is sent to it has to get through the doors */
export function gunHouse(o: Obj, objs: Obj[], g: Ground, boxOf: (q: Obj) => ArrayLike<number> | null | undefined): string {
  const a = worldPos(g, o)
  for (const b of objs) {
    if (b.hidden || b.d.noin || b.t !== 'house' && b.t !== 'building') continue
    const X = b.t === 'house' ? null : boxOf(b), more = b.d.annex ? Math.max(b.d.annex.w ?? 0, b.d.annex.l ?? 0) : 0, e = b.t === 'house' ? [-b.d.w / 2 - more, -b.d.l / 2 - more, b.d.w / 2 + more, b.d.l / 2 + more] : X; if (!e) continue
    const f = -b.yaw * Math.PI / 180, dx = a[0] - b.p[0], dy = a[1] - b.p[1], x = dx * Math.cos(f) - dy * Math.sin(f), y = dx * Math.sin(f) + dy * Math.cos(f), z = a[2] - worldPos(g, b)[2]
    if (x > e[0] - 24 && x < e[2] + 24 && y > e[1] - 24 && y < e[3] + 24 && z > (b.d.bod ? -150 : -80) && z < (b.t === 'house' ? zOf(b, b.d.fl) + 60 : 700)) return b.id
  }
  return ''
}
/** editor names of the engine's classes */
export const covName = (cls: string) => cls.includes('conceal') ? 'conceal' : cls.replace('node_cover_', '').replace('wide_', '').replace(/crouch_window/, 'crouch')
/** class of the engine for a cover type of the editor */
export const covClass = (cov: string) => cov.startsWith('conceal') ? 'node_concealment_' + (cov.slice(8) || 'crouch') : 'node_cover_' + cov
export const AREAMAX = 80
/** the places of a cover area drawn by hand; `hit` tells what stands in front of them */
export function zoneCovers(o: Obj, g: Ground, hit?: (x: number, y: number, z: number, r?: number, step?: number, high?: number) => boolean): Cov[] {
  const at = worldPos(g, o), X = new Xf(o.yaw, at), gap = Math.max(60, o.d.gap ?? 84), cols = Math.max(1, Math.round((o.d.l - 8) / gap)), rows = Math.max(1, Math.round(o.d.w / Math.max(gap, 100))), f = o.yaw * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), out: Cov[] = []; g.from(o.p[2])
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols && out.length < AREAMAX; j++) {
    const q = X.pt([-o.d.w / 2 + o.d.w * (i + .5) / rows, -o.d.l / 2 + o.d.l * (j + .5) / cols, 0]); if (g.gone(q[0], q[1]) || o.d.area && !inArea(o, q[0], q[1])) continue; const z = g.at(q[0], q[1]) + (g.floor ? 0 : o.p[2]); let cov: string = o.d.cov ?? 'auto'
    if (cov === 'auto') { // knee, chest and head height in front of the man; beside him to the left and to the right
      const see = (side: number, lo: number, hi: number) => !!hit && [22, 34].some(d => hit(q[0] + c * d - s * side, q[1] + s * d + c * side, z, 5, lo, hi))
      cov = see(0, 60, 70) ? !see(40, 60, 70) ? 'left' : !see(-40, 60, 70) ? 'right' : 'conceal_stand' : see(0, 42, 56) ? 'stand' : see(0, 14, 34) ? 'crouch' : 'conceal' }
    out.push({ cls: covClass(cov), o: [q[0], q[1], z], yaw: ((o.yaw % 360) + 360) % 360, side: o.d.side ?? 'both' })
  } return out
}
/** a cover chosen by hand on an object: the side of it, how far along (0: his left end, 1: his right end) and the kind. It follows the object when that is moved or made larger */
export interface HandCov { f: string; t: number; cov: string }
/** one side of an object behind which a man can stand: `a` is the end at his left hand, `d` leads to his right */
export interface Face { k: string; l: L; a: [number, number]; d: [number, number]; len: number; yaw: number; h: number; /** which end has nothing beside it */ ends: [boolean, boolean] }
const BYHAND = ['wall', 'rubble', 'block', 'prop']
/** things nobody hides behind, whatever their size: plants, lamps, pictures, chairs, helmets, weapons, men and their gear */
const NOAUTO = /tree|shrub|grass|brush_|hedgrow|pine|spruce|maple|hurtgen|poster|lamp|light|shadow|decal|chair|stool|pic\d|picbg|paint|mirror|sink|toilet|radio|candle|clock|minen|sign|phone|soldier|officer|nco$|^gear|helmet|hat$|^head_|^viewmodel|^weapon|panzerfaust|mg42|flag|bicycle|eureka|capstan|lifeboat|yacht|supplyboat|parachute|antenna|tripod|playerbody|character|^wehrmacht|^airborne|^luftwaffe|^kriegsmarine|vase|fire|curtain|armorsuit|fall|sphere|glass|barbwire|crossfence/
/** big and thick enough to stop a bullet for a man behind it: never a helmet, a rifle or a bottle */
export const sturdy = (w: number, l: number, h: number) => h >= 20 && Math.max(w, l) >= 26 && Math.min(w, l) >= 12
/** the sides of an object, in the world; none for houses, they have their own rules */
export function facesOf(o: Obj, g: Ground, D: Deps): Face[] {
  const at = worldPos(g, o), X = new Xf(o.yaw, at), F: Face[] = []
  const box = (x0: number, y0: number, x1: number, y1: number, h: number) => { const S: [L, V3, number, number][] = [[['Ön', 'Front'], [x0, y0, 0], x1 - x0, 90], [['Sağ', 'Right'], [x1, y0, 0], y1 - y0, 180], [['Arka', 'Back'], [x1, y1, 0], x1 - x0, 270], [['Sol', 'Left'], [x0, y1, 0], y1 - y0, 0]]; S.forEach(([l, a, len, yw], i) => { const w = X.pt(a), yaw = (yw + o.yaw + 720) % 360, r = yaw * Math.PI / 180; F.push({ k: 's' + i, l, a: [w[0], w[1]], d: [Math.sin(r), -Math.cos(r)], len, yaw, h, ends: [true, true] }) }) }
  if (o.t === 'wall') {
    const K = LINES[o.d.line], row = K.group === 'row', h = row ? (['sandbag', 'wire', 'barricade'].includes(o.d.line) ? 38 : 0) : o.d.h, half = row ? 15 : K.w / 2; if (K.net || K.group === 'card' || LEAFY(o.d) && o.d.pass) return F /* a picture of trees far away stops no bullet */; let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]; if ((o.d.bend ?? 0) > 0 && o.d.pts?.length > 2) P = evenly(P, 100)
    if (h) for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 24) continue; const dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, yaw = Math.atan2(dy, dx) * 180 / Math.PI, first = !o.d.closed && i === 0, last = !o.d.closed && i === P.length - 2, n = P.length > 2 ? ` ${i + 1}` : ''
      F.push({ k: i + 'a', l: ['Bir yanı' + n, 'One side' + n], a: [b[0] - dy * half, b[1] + dx * half], d: [-dx, -dy], len: l, yaw: (yaw - 90 + 720) % 360, h, ends: [last, first] }, { k: i + 'b', l: ['Öbür yanı' + n, 'Other side' + n], a: [a[0] + dy * half, a[1] - dx * half], d: [dx, dy], len: l, yaw: (yaw + 90 + 720) % 360, h, ends: [first, last] }) }
  } else if (o.t === 'rubble' || o.t === 'block') box(-o.d.w / 2, -o.d.l / 2, o.d.w / 2, o.d.l / 2, o.d.h)
  else if (o.t === 'prop') { const m = D.model(o.d.model), s = o.d.scale ?? 1; if (m && !NOAUTO.test(o.d.model) && sturdy((m.maxs[0] - m.mins[0]) * s, (m.maxs[1] - m.mins[1]) * s, m.maxs[2] * s)) box(m.mins[0] * s, m.mins[1] * s, m.maxs[0] * s, m.maxs[1] * s, m.maxs[2] * s) }
  return F
}
/** the kind that suits a side of this height at this place */
export const kindAt = (f: Face, t: number) => f.h < 30 ? 'prone' : f.h <= 40 ? 'crouch' : f.h <= 62 ? 'stand' : t < .5 ? 'left' : 'right'
/** what the program would choose by itself, by the size of the object */
export function autoCovers(o: Obj, F: Face[], D: Deps): HandCov[] {
  const R: HandCov[] = []
  if (o.t === 'block' && !['box', 'round', 'dock', 'rock'].includes(o.d.shape) || o.t === 'rubble' && o.d.h <= 26) return R
  if (o.t === 'prop') { const m = D.model(o.d.model); if (!m || o.d.solid === false || o.d.pitch || o.d.roll || m.mins[2] * (o.d.scale ?? 1) >= 10 || !F.length || F[0].h > 150 || F[0].h < 30) return R }
  const line = o.t === 'wall', thin = !line && F.some(f => f.len < 34)
  for (const f of F) {
    if (f.h >= 26 && f.h <= 62) { if (f.len < (line ? 24 : 26)) continue; const k = Math.max(1, Math.round((f.len - 30) / 84)); for (let j = 0; j < k; j++) R.push({ f: f.k, t: (j + .5) / k, cov: f.h <= 40 ? 'crouch' : 'stand' }) }
    else if (f.h > 62 && !thin) { const e = Math.min(.5, 15 / f.len); if (f.ends[0]) R.push({ f: f.k, t: e, cov: 'left' }); if (f.ends[1]) R.push({ f: f.k, t: 1 - e, cov: 'right' }) }
  } return R
}
export const canEdit = (o: Obj) => BYHAND.includes(o.t)
/** the covers of an object as a list that can be changed */
export const handOf = (o: Obj, g: Ground, D: Deps): HandCov[] => o.d.cv?.own ?? autoCovers(o, facesOf(o, g, D), D)
/** the covers of a wall with its gateways, and those behind the pillars of a gateway */
export function coversIn(o: Obj, objs: Obj[], g: Ground, D: Deps): Cov[] {
  const S = o.d.cv ?? {}
  if (o.t === 'trench' || o.t === 'road') { const k = g.trenches.findIndex(t => t.o.id === o.id); return S.off || k < 0 ? [] : trenchNodes(g.trenches, k).covers }
  if (o.t === 'gate') { if (S.off || o.d.slim) return []; const W = (o.d.w ?? 224) / 2, t = gateLook(o, objs).w / 2 + 5 + 17, x = new Xf(o.yaw, worldPos(g, o)); return [-1, 1].flatMap(sx => [-1, 1].map(sy => { const q = x.pt([sx * t, sy * (W + 13), 0]); return { cls: 'node_cover_' + (sx === sy ? 'left' : 'right'), o: [q[0], q[1], g.at(q[0], q[1])] as V3, yaw: ((sx > 0 ? 180 : 0) + o.yaw + 720) % 360, side: (S.side ?? 'both') as Side } })) }
  if (o.t !== 'wall') return coversOf(o, g, D); const P = wallParts(o, objs); if (P.length === 1 && P[0] === o) return coversOf(o, g, D)
  const G = objs.filter(q => q.t === 'gate' && !q.hidden)
  return (S.own ? coversOf(o, g, D) : P.flatMap(q => coversOf(q, g, D))).filter(c => !G.some(q => { const f = q.yaw * Math.PI / 180, dx = c.o[0] - q.p[0], dy = c.o[1] - q.p[1]; return Math.abs(dx * Math.cos(f) + dy * Math.sin(f)) < 60 && Math.abs(dy * Math.cos(f) - dx * Math.sin(f)) < gateHalf(q) + 24 }))
}
export function coversOf(o: Obj, g: Ground, D: Deps): Cov[] {
  const S = o.d.cv ?? {}, side: Side = S.side ?? 'both', out: Cov[] = [], at = worldPos(g, o), low = at[2] - liftOf(o) /* a hut on legs: they stand on the ground beside it */; if (S.off) return out
  g.from(o.p[2])
  // stand beside each face of the corner, looking along the other face
  const x = new Xf(o.yaw, at), put = (cls: string, q: V3, yaw: number) => { const w = x.pt(q); out.push({ cls: 'node_cover_' + cls, o: [w[0], w[1], g.at(w[0], w[1])], yaw: (yaw + o.yaw + 720) % 360, side }) }
  const corner = (sx: number, sy: number, W: number, D2: number, X = 0, Y = 0) => { if (W < 17 || D2 < 17) return; const a: [V3, number][] = [[[sx * (W - 15) + X, sy * (D2 + 17) + Y, 0], sy > 0 ? 270 : 90], [[sx * (W + 17) + X, sy * (D2 - 15) + Y, 0], sx > 0 ? 180 : 0]]; a.forEach(([q, yaw], i) => { const f = yaw * Math.PI / 180, e = i ? [0, sy] : [sx, 0]; put(-Math.sin(f) * e[0] + Math.cos(f) * e[1] > 0 ? 'left' : 'right', q, yaw) }) }
  if (canEdit(o)) {
    const F = facesOf(o, g, D), hand = !!S.own
    for (const c of (S.own ?? autoCovers(o, F, D)) as HandCov[]) { const f = F.find(q => q.k === c.f); if (!f) continue
      const off = /left|right/.test(c.cov) ? 17 : 19, a = f.yaw * Math.PI / 180, u = Math.max(0, Math.min(1, c.t)) * f.len, X0 = f.a[0] + f.d[0] * u - Math.cos(a) * off, Y0 = f.a[1] + f.d[1] * u - Math.sin(a) * off, z = g.at(X0, Y0)
      // a thing on an upper floor or on a roof: the men stand beside it, not on the ground far below
      out.push({ cls: covClass(c.cov), o: [X0, Y0, o.t !== 'wall' && low - z > 24 ? low : z], yaw: f.yaw, side, ...(o.t !== 'wall' && low - z > 24 ? { up: true } : {}) }) }
    if (hand) return out
  }
  if (o.t === 'house') {
    at[2] += 6; const x2 = new Xf(o.yaw, at); for (const c of readHouse(o).covers) { const w = x2.pt(c.out ? c.o : raised(o, c.o)); out.push({ cls: 'node_cover_' + c.cls, o: c.out ? [w[0], w[1], g.at(w[0], w[1])] : w, yaw: (c.yaw + o.yaw + 720) % 360, side }) }
    for (const u of units(o)) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) if (u.skip !== (sx < 0 ? 3 : 1) && u.skip !== (sy < 0 ? 0 : 2)) corner(sx, sy, u.w / 2, u.l / 2, u.x, u.y)
  } else if (o.t === 'building') { at[2] += o.d.dz ?? 1; const x2 = new Xf(o.yaw, at); for (const n of D.building(o.d.b) ?? []) if (/cover|conceal/.test(n.cls)) out.push({ cls: n.cls, o: x2.pt([n.o[0] * (o.d.sx ?? 1), n.o[1] * (o.d.sy ?? 1), n.o[2] * (o.d.sz ?? 1)]), yaw: n.yaw + o.yaw, side }) }
  // two points on the same spot help nobody
  return out.filter((c, i) => !out.slice(0, i).some(q => Math.abs(q.o[2] - c.o[2]) < 60 && Math.hypot(q.o[0] - c.o[0], q.o[1] - c.o[1]) < 30))
}
