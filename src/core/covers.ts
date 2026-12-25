/** Cover points that belong to an object: beside doors, behind windows, at corners, behind low walls, sandbags and crates.
 *  The same list is drawn in the editor and written to the map. */
import { CELL, linePts, worldPos } from './world.ts'
import { evenly } from './lines.ts'
import type { Ground } from './world.ts'
import { LINES } from './schema.ts'
import type { L, Obj } from './schema.ts'
import { Xf } from './mapfile.ts'
import type { V3 } from './mapfile.ts'
import { buildHouse, units } from './house.ts'
void CELL
export type Side = 'both' | 'allies' | 'axis'
export interface Cov { cls: string; o: V3; yaw: number; side: Side }
export const SIDES: [string, L][] = [['both', ['Herkes', 'Everyone']], ['axis', ['Yalnız Almanlar', 'Germans only']], ['allies', ['Yalnız dostlar', 'Allies only']]]
export interface Deps { model(n: string): { mins: ArrayLike<number>; maxs: ArrayLike<number> } | null; building(id: string): { cls: string; o: V3; yaw: number }[] | null }
export const COVKINDS = ['wall', 'block', 'rubble', 'house', 'building', 'prop']
/** the house a gun stands in: whoever is sent to it has to get through the doors */
export function gunHouse(o: Obj, objs: Obj[], g: Ground, boxOf: (q: Obj) => ArrayLike<number> | null | undefined): string {
  const a = worldPos(g, o)
  for (const b of objs) {
    if (b.hidden || b.d.noin || b.t !== 'house' && b.t !== 'building') continue
    const X = b.t === 'house' ? null : boxOf(b), more = b.d.annex ? Math.max(b.d.annex.w ?? 0, b.d.annex.l ?? 0) : 0, e = b.t === 'house' ? [-b.d.w / 2 - more, -b.d.l / 2 - more, b.d.w / 2 + more, b.d.l / 2 + more] : X; if (!e) continue
    const f = -b.yaw * Math.PI / 180, dx = a[0] - b.p[0], dy = a[1] - b.p[1], x = dx * Math.cos(f) - dy * Math.sin(f), y = dx * Math.sin(f) + dy * Math.cos(f), z = a[2] - worldPos(g, b)[2]
    if (x > e[0] - 24 && x < e[2] + 24 && y > e[1] - 24 && y < e[3] + 24 && z > -80 && z < (b.t === 'house' ? b.d.fl * 136 + 60 : 700)) return b.id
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
    const q = X.pt([-o.d.w / 2 + o.d.w * (i + .5) / rows, -o.d.l / 2 + o.d.l * (j + .5) / cols, 0]); if (g.gone(q[0], q[1])) continue; const z = g.at(q[0], q[1]) + (g.floor ? 0 : o.p[2]); let cov: string = o.d.cov ?? 'auto'
    if (cov === 'auto') { // knee, chest and head height in front of the man; beside him to the left and to the right
      const see = (side: number, lo: number, hi: number) => !!hit && [22, 34].some(d => hit(q[0] + c * d - s * side, q[1] + s * d + c * side, z, 5, lo, hi))
      cov = see(0, 60, 70) ? !see(40, 60, 70) ? 'left' : !see(-40, 60, 70) ? 'right' : 'conceal_stand' : see(0, 42, 56) ? 'stand' : see(0, 14, 34) ? 'crouch' : 'conceal' }
    out.push({ cls: covClass(cov), o: [q[0], q[1], z], yaw: ((o.yaw % 360) + 360) % 360, side: o.d.side ?? 'both' })
  } return out
}
export function coversOf(o: Obj, g: Ground, D: Deps): Cov[] {
  const S = o.d.cv ?? {}, side: Side = S.side ?? 'both', out: Cov[] = [], at = worldPos(g, o), x = new Xf(o.yaw, at), put = (cls: string, q: V3, yaw: number, keep = false) => { const w = x.pt(q); out.push({ cls: 'node_cover_' + cls, o: [w[0], w[1], keep ? w[2] : g.at(w[0], w[1])], yaw: (yaw + o.yaw + 720) % 360, side }) }; if (S.off) return out
  g.from(o.p[2])
  /** all round a low box, or at the corners of a high one */
  const round = (x0: number, y0: number, x1: number, y1: number, h: number) => {
    if (h >= 26 && h <= 62) for (let s = 0; s < 4; s++) { const a = s % 2 ? y0 : x0, b = s % 2 ? y1 : x1, len = b - a; if (len < 34) continue; const k = Math.max(1, Math.round((len - 30) / 84)); for (let j = 0; j < k; j++) { const u = a + len * (j + .5) / k; put(h <= 40 ? 'crouch' : 'stand', s === 0 ? [u, y0 - 19, 0] : s === 1 ? [x1 + 19, u, 0] : s === 2 ? [u, y1 + 19, 0] : [x0 - 19, u, 0], [90, 180, 270, 0][s]) } }
    else if (h > 62) for (const sx of [-1, 1]) for (const sy of [-1, 1]) corner(sx, sy, (x1 - x0) / 2, (y1 - y0) / 2, (x0 + x1) / 2, (y0 + y1) / 2)
  }
  // stand beside each face of the corner, looking along the other face
  const corner = (sx: number, sy: number, W: number, D2: number, X = 0, Y = 0) => { if (W < 17 || D2 < 17) return; const a: [V3, number][] = [[[sx * (W - 15) + X, sy * (D2 + 17) + Y, 0], sy > 0 ? 270 : 90], [[sx * (W + 17) + X, sy * (D2 - 15) + Y, 0], sx > 0 ? 180 : 0]]; a.forEach(([q, yaw], i) => { const f = yaw * Math.PI / 180, e = i ? [0, sy] : [sx, 0]; put(-Math.sin(f) * e[0] + Math.cos(f) * e[1] > 0 ? 'left' : 'right', q, yaw) }) }
  if (o.t === 'wall') {
    const K = LINES[o.d.line], row = K.group === 'row', h = row ? (['sandbag', 'wire', 'barricade'].includes(o.d.line) ? 38 : 0) : o.d.h, half = row ? 15 : K.w / 2; let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]; if ((o.d.bend ?? 0) > 0 && o.d.pts?.length > 2) P = evenly(P, 100)
    for (let i = 0; h && i + 1 < P.length; i++) {
      const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 24) continue
      const dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, yaw = Math.atan2(dy, dx) * 180 / Math.PI, pw = (cls: string, s: number, sd: number, off = 19) => { const px = a[0] + dx * s - dy * sd * (half + off), py = a[1] + dy * s + dx * sd * (half + off); out.push({ cls: 'node_cover_' + cls, o: [px, py, g.at(px, py)], yaw: (yaw - sd * 90 + 720) % 360, side }) }
      if (h >= 26 && h <= 62) { const k = Math.max(1, Math.round((l - 30) / 84)); for (let j = 0; j < k; j++) for (const s of [1, -1]) pw(h <= 40 ? 'crouch' : 'stand', l * (j + .5) / k, s) }
      else if (h > 62) for (const s of [1, -1]) { if (!o.d.closed && i === 0) pw(s === 1 ? 'left' : 'right', 15, s, 17); if (!o.d.closed && i === P.length - 2) pw(s === 1 ? 'right' : 'left', l - 15, s, 17) }
    }
  } else if (o.t === 'rubble') { if (o.d.h > 26) round(-o.d.w / 2, -o.d.l / 2, o.d.w / 2, o.d.l / 2, o.d.h)
  } else if (o.t === 'block') { if (o.d.shape === 'box' || o.d.shape === 'round') round(-o.d.w / 2, -o.d.l / 2, o.d.w / 2, o.d.l / 2, o.d.h) }
  else if (o.t === 'prop') { const m = o.d.solid === false || o.d.pitch || o.d.roll || /tree|shrub|grass|brush_|hedgrow|pine|spruce|poster|lamp|light|shadow|decal/.test(o.d.model) ? null : D.model(o.d.model); if (m) { const s = o.d.scale ?? 1, h = m.maxs[2] * s; if (m.mins[2] * s < 10) round(m.mins[0] * s, m.mins[1] * s, m.maxs[0] * s, m.maxs[1] * s, h > 150 ? 0 : h) } }
  else if (o.t === 'house') {
    at[2] += 6; const x2 = new Xf(o.yaw, at); for (const c of buildHouse(o).covers) { const w = x2.pt(c.o); out.push({ cls: 'node_cover_' + c.cls, o: c.out ? [w[0], w[1], g.at(w[0], w[1])] : w, yaw: (c.yaw + o.yaw + 720) % 360, side }) }
    for (const u of units(o)) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) if (u.skip !== (sx < 0 ? 3 : 1) && u.skip !== (sy < 0 ? 0 : 2)) corner(sx, sy, u.w / 2, u.l / 2, u.x, u.y)
  } else if (o.t === 'building') { at[2] += o.d.dz ?? 1; const x2 = new Xf(o.yaw, at); for (const n of D.building(o.d.b) ?? []) if (/cover|conceal/.test(n.cls)) out.push({ cls: n.cls, o: x2.pt([n.o[0] * (o.d.sx ?? 1), n.o[1] * (o.d.sy ?? 1), n.o[2] * (o.d.sz ?? 1)]), yaw: n.yaw + o.yaw, side }) }
  // two points on the same spot help nobody
  return out.filter((c, i) => !out.slice(0, i).some(q => Math.abs(q.o[2] - c.o[2]) < 60 && Math.hypot(q.o[0] - c.o[0], q.o[1] - c.o[1]) < 30))
}
