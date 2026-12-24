/** Project -> solid geometry. Shared by the 3D view (triangles) and the compiler (.map text). */
import { PLANTS } from './plants.ts'
import { Brush, Patch, Xf, box, prism, CAULK, cornersOf, planeOf } from './mapfile.ts'
import type { Prim, PVert, V3 } from './mapfile.ts'
import { LINES } from './schema.ts'
import type { Obj, Project, Vec } from './schema.ts'
import { evenly, isLoop, nearest, simplify, smooth } from './lines.ts'
import type { Pt, XY } from './lines.ts'

export const CELL = 128
/** ground textures that fade at their edge (vertex alpha) */
export const BASES: [string, [string, string]][] = [['normandy/ground/dirt@earthbasenoise_lpa', ['Toprak', 'Soil']], ['normandy/ground/grass@lp_brecort1b', ['Çayır', 'Meadow']], ['belgium/ground/snow@1024lightfill', ['Kar', 'Snow']], ['normandy/ground/dirt@ground2', ['Koyu toprak', 'Dark soil']], ['normandy/ground/gravel@gravelfill_tan', ['Çakıl', 'Gravel']]]
/** ground looks the game has no soft-edged material for: our own material over a picture of the user's game */
export const OWNMAT: Record<string, string> = { 'fe/ground_rock': 'global_use/rock@stonecore', 'fe/ground_stones': 'normandy/ground/rock@rubble_dirty2a', 'fe/ground_gravel': 'normandy/ground/gravel@gravelfill_tan', 'fe/ground_cobble': 'normandy/floors/rock@oldrock' }
export const OWNDECAL: Record<string, string> = { 'fe/burnmark': 'decals/decal@blastmark1' }
export const ownShaders = () => Object.entries(OWNMAT).map(([n, m]) => `textures/${n}\r\n{\r\n\tsurfaceparm ${n === 'fe/ground_gravel' ? 'gravel' : 'rock'}\r\n\tsurfaceparm noncolliding\r\n\tpolygonOffset\r\n\tqer_editorimage textures/${m}.tga\r\n\t{\r\n\t\tmap textures/${m}\r\n\t\trgbGen exactVertex\r\n\t\talphagen vertex\r\n\t\tblendFunc blend\r\n\tnextbundle\r\n\t\tmap $lightmap\r\n\t\tblendFunc filter\r\n\t}\r\n}\r\n`).join('\r\n') + '\r\n' + Object.entries(OWNDECAL).map(([n, m]) => `textures/${n}\r\n{\r\n\tsurfaceparm nonsolid\r\n\tsurfaceparm trans\r\n\tpolygonOffset\r\n\tqer_editorimage textures/${m}.tga\r\n\t{\r\n\t\tmap textures/${m}\r\n\t\tblendFunc blend\r\n\tnextbundle\r\n\t\tmap $lightmap\r\n\t\tblendFunc filter\r\n\t}\r\n}\r\n`).join('\r\n')
export const LAYERS: [string, [string, string]][] = [['normandy/ground/a_grass1b', ['Çim', 'Grass']], ['normandy/ground/dirt_oldpacked', ['Sıkışmış toprak', 'Packed dirt']], ['normandy/ground/dirt_earthbase', ['Çıplak toprak', 'Bare earth']], ['russia/ground/brickrubble1_russia', ['Tuğla moloz', 'Brick rubble']], ['belgium/ground/snow_1024lightfill', ['Kar', 'Snow']], ['normandy/road/asphalt_road01', ['Asfalt', 'Asphalt']], ['fe/ground_rock', ['Kaya', 'Rock']], ['fe/ground_stones', ['Taşlı toprak', 'Stony earth']], ['fe/ground_gravel', ['Çakıl', 'Gravel']], ['fe/ground_cobble', ['Eski taş', 'Old stone']]]
export const LINEMAT: Record<string, { side: string; top: string; scale: number }> = {
  stone: { side: 'normandy/walls/rock@normndy_extvillage1', top: 'global_use/concrete@sidewalk_trimmoss', scale: .25 }, brick: { side: 'normandy/walls/brick@brick2', top: 'global_use/concrete@sidewalk_trimmoss', scale: .25 },
  concrete: { side: 'belgium/walls/concrete@extbunkerwall2_dusted', top: 'belgium/roofs/concrete@bunker_roof', scale: .25 }, fence: { side: 'russia/walls/wood@shackwall1wtorn', top: 'normandy/floors/wood@barnboard1', scale: .25 },
  hedge: { side: 'normandy/ground/grass@lp_brecort1b', top: 'normandy/ground/grass@lp_brecort1b', scale: .5 },
  dirtroad: { side: '', top: 'normandy/ground/dirt_oldpacked', scale: 0 }, stoneroad: { side: '', top: 'normandy/floors/rock@cobbl_patrn1a', scale: 0 }, path: { side: '', top: 'normandy/ground/dirt_earthbase', scale: 0 },
}
export const ROW: Record<string, { models: string[]; step: number; jit: number; turn: number; /** half length of a straight piece; these models lie along their own Y */ half?: number }> = {
  sandbag: { models: ['sandbags_long'], step: 186, jit: 0, turn: 0, half: 97 }, wire: { models: ['obstacle_spiralbarbwire'], step: 112, jit: 0, turn: 0, half: 58 },
  trees: { models: ['tallleafytreenormal', 'fulltreea', 'tallskinnytreea'], step: 190, jit: 44, turn: 360 }, bushes: { models: ['fullspikeyshrub', 'genericshrub', 'roundfullshrub'], step: 78, jit: 22, turn: 360 },
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 }

/** Points of a drawn line in world space (stored relative to the object). */
/** the points as they were drawn, on the map */
export const rawPts = (o: Obj): Pt[] => { const x = new Xf(o.yaw, [o.p[0], o.p[1], 0]); return ((o.d.pts ?? []) as Pt[]).map(p => { const q = x.pt([p[0], p[1], 0]); return p[2] ? [q[0], q[1], 1] : [q[0], q[1]] }) }
/** the line as it is built: bends included */
export const linePts = (o: Obj): XY[] => { const P = rawPts(o), k = o.d.bend ?? (o.t === 'road' ? 100 : 0); if (o.t === 'road') return P.length < 2 ? [] : k ? evenly(smooth(P, k), 64) : densify(P.map(p => [p[0], p[1]] as XY), 64); return P.length < 3 || !k ? P.map(p => [p[0], p[1]]) : simplify(smooth(P, k, !!o.d.closed), 2.5) }
const curved = (o: Obj) => (o.d.pts?.length ?? 0) > 2 && (o.d.bend ?? 0) > 0
export const houseSize = (o: Obj) => [o.d.w as number, o.d.l as number]
function distToLine(x: number, y: number, P: [number, number][]) {
  let best = 1e9, bi = 0, bt = 0
  for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), d = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); if (d < best) { best = d; bi = i; bt = t } }
  return [best, bi, bt] as const
}
export type Footprint = (o: Obj) => [number, number, number, number] | null   // stock building size around its origin

/** Terrain heights after roads were smoothed and building sites levelled. */
export class Ground {
  n: number; cell: number; h: Float64Array; half: number
  /** original maps: the real floors, and the height from which to look down */
  floor: { at(x: number, y: number, top?: number): number | null } | null = null; ref = 1e9
  constructor(p: Project, foot?: Footprint, floor?: Ground['floor']) {
    const T = p.terrain; this.n = T.n; this.cell = T.cell; this.half = (T.n - 1) * T.cell / 2; this.h = Float64Array.from(T.h); if (p.base) { this.floor = floor ?? { at: () => null }; return }
    const raw = Float64Array.from(T.h), at = (x: number, y: number) => this.sample(raw, x, y)
    for (const o of p.objs) if (o.t === 'road' && !o.hidden) {
      const P = linePts(o); if (P.length < 2) continue
      const w = o.d.w / 2 + 40, R = P.length > 8 ? 4 : 1, hs = P.map((_, i) => { let s = 0, c = 0; for (let k = -R; k <= R; k++) { const q = P[i + k]; if (q) { s += at(...q); c++ } } return s / c })
      this.near(P, w + 220, (i, x, y) => { const [d, s, t] = distToLine(x, y, P), z = hs[s] + (hs[s + 1] - hs[s]) * t, k = clamp(1 - (d - w) / 220, 0, 1); this.h[i] += (z - this.h[i]) * k * k * (3 - 2 * k) })
    }
    for (const o of p.objs) if ((o.t === 'house' || o.t === 'building') && !o.hidden) {
      const b = o.t === 'house' ? [-o.d.w / 2, -o.d.l / 2, o.d.w / 2, o.d.l / 2] : foot?.(o); if (!b) continue
      const a = -o.yaw * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), z = at(o.p[0], o.p[1]), R = Math.hypot(Math.max(-b[0], b[2]), Math.max(-b[1], b[3])) + 400
      this.near([[o.p[0], o.p[1]], [o.p[0] + 1, o.p[1]]], R, (i, x, y) => { const dx = x - o.p[0], dy = y - o.p[1], u = dx * c - dy * s, v = dx * s + dy * c, d = Math.hypot(Math.max(b[0] - u, 0, u - b[2]), Math.max(b[1] - v, 0, v - b[3])), k = clamp(1 - (d - 150) / 230, 0, 1); this.h[i] += (z - this.h[i]) * k * k * (3 - 2 * k) })
    }
  }
  near(P: [number, number][], r: number, f: (i: number, x: number, y: number) => void) {
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), g = (v: number) => clamp(Math.round((v + this.half) / this.cell), 0, this.n - 1)
    for (let a = g(Math.min(...xs) - r); a <= g(Math.max(...xs) + r); a++) for (let b = g(Math.min(...ys) - r); b <= g(Math.max(...ys) + r); b++) f(b * this.n + a, a * this.cell - this.half, b * this.cell - this.half)
  }
  /** height on the triangles the game draws */
  sample(h: ArrayLike<number>, x: number, y: number) {
    const n = this.n, u = clamp((x + this.half) / this.cell, 0, n - 1.0001), v = clamp((y + this.half) / this.cell, 0, n - 1.0001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, H = (p: number, q: number) => h[q * n + p]
    const h00 = H(i, j), h10 = H(i + 1, j), h01 = H(i, j + 1), h11 = H(i + 1, j + 1)
    return a + b <= 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b)
  }
  at(x: number, y: number) { return this.floor ? this.floor.at(x, y, this.ref) ?? (this.ref < 1e8 ? this.ref - 72 : 0) : this.sample(this.h, x, y) }
  /** look for floors around this height (only matters on original maps) */
  from(z: number) { this.ref = z + 72; return this }
  max(x: number, y: number, r: number) { return Math.max(this.at(x, y), this.at(x - r, y - r), this.at(x + r, y - r), this.at(x - r, y + r), this.at(x + r, y + r)) }
}
export const worldPos = (g: Ground, o: { p: Vec }): V3 => g.floor ? [o.p[0], o.p[1], o.p[2]] : [o.p[0], o.p[1], g.at(o.p[0], o.p[1]) + o.p[2]]

export function terrainPatches(p: Project, g: Ground): Patch[] {
  if (p.base) return []
  const out: Patch[] = [], T = p.terrain, n = g.n, S = 8, X = (i: number) => i * g.cell - g.half
  const patch = (sh: string, a: number, b: number, lift: number, al: (i: number) => number, sc: number) => {
    const rows: PVert[][] = []
    for (let i = a; i <= Math.min(a + S, n - 1); i++) { const r: PVert[] = []; for (let j = b; j <= Math.min(b + S, n - 1); j++) { const k = j * n + i; r.push([X(i), X(j), g.h[k] + lift, X(i) / sc, -X(j) / sc, 255, 255, 255, al(k)]) } rows.push(r) }
    out.push(new Patch(sh, rows, 8).up())
  }
  for (let a = 0; a < n - 1; a += S) for (let b = 0; b < n - 1; b += S) {
    patch(T.paint[0], a, b, 0, () => 255, 256)
    if (T.slope) { // steep ground gets its own look
      const lim = T.slopeA ?? 25, st = (k: number) => { const i = k % n, j = (k - i) / n, h = (x: number, y: number) => g.h[Math.max(0, Math.min(n - 1, y)) * n + Math.max(0, Math.min(n - 1, x))], d = Math.max(Math.abs(h(i + 1, j) - g.h[k]), Math.abs(g.h[k] - h(i - 1, j)), Math.abs(h(i, j + 1) - g.h[k]), Math.abs(g.h[k] - h(i, j - 1))) / g.cell, q = Math.atan(d) * 180 / Math.PI; return Math.round(255 * Math.max(0, Math.min(1, (q - lim + 7) / 10))) }
      let any = false; for (let i = a; i <= Math.min(a + S, n - 1) && !any; i++) for (let j = b; j <= Math.min(b + S, n - 1); j++) if (st(j * n + i) > 4) { any = true; break }
      if (any) patch(T.slope, a, b, .25, st, 256)
    }
    T.paint.slice(1).forEach((sh, l) => {
      const w = T.w[l]; let any = false
      for (let i = a; i <= Math.min(a + S, n - 1) && !any; i++) for (let j = b; j <= Math.min(b + S, n - 1); j++) if (w[j * n + i] > 4) { any = true; break }
      if (any) patch(sh, a, b, .5 + l * .25, k => w[k], 256)
    })
  }
  return out
}
/** resample a line so that no step is longer than s */
export function densify(P: [number, number][], s: number) { const o: [number, number][] = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / s)); for (let j = 1; j <= k; j++) o.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]) } return o }
export interface Joint { p: XY; side: boolean; w: number; P: XY[] }
/** where the two ends of a road meet another road: on its side or at its end */
export function roadJoints(o: Obj, roads: Obj[]): (Joint | null)[] {
  const P = linePts(o); return [P[0], P[P.length - 1]].map(e => { let r: Joint | null = null, best = 1e9; if (P.length < 2 || isLoop(P)) return null; for (const q of roads) { if (q === o || q.id === o.id || q.hidden || q.t !== 'road') continue; const Q = linePts(q); if (Q.length < 2) continue; const n = nearest(e[0], e[1], Q); if (n.d > q.d.w / 2 + 70 || n.d >= best) continue; best = n.d; const tip = !isLoop(Q) && Math.min(Math.hypot(n.p[0] - Q[0][0], n.p[1] - Q[0][1]), Math.hypot(n.p[0] - Q[Q.length - 1][0], n.p[1] - Q[Q.length - 1][1])) < 40; r = { p: n.p, side: !tip, w: q.d.w, P: Q } } return r })
}
export function roadPatches(o: Obj, g: Ground, objs: Obj[] = []): Patch[] {
  let P = linePts(o); if (P.length < 2) return []
  g.from(o.p[2])
  const m = LINEMAT[o.d.line] ?? LINEMAT.dirtroad, soft = o.d.line !== 'stoneroad', w = o.d.w / 2, cols = soft ? [-1, -.62, -.2, .2, .62, 1] : [-1, -.6, -.2, .2, .6, 1], al = soft ? [0, 235, 255, 255, 235, 0] : [255, 255, 255, 255, 255, 255], roads = objs.filter(q => q.t === 'road' && !q.hidden), J = roadJoints(o, roads), loop = isLoop(P)
  // the end runs on to the middle of the road it meets
  const reach = (Q: XY[], q: Joint | null) => { if (!q) return Q; const e = Q[Q.length - 1], d = Math.hypot(q.p[0] - e[0], q.p[1] - e[1]); return d < 1 ? Q : [...(d < 72 && Q.length > 2 ? Q.slice(0, -1) : Q), q.p] }
  P = reach(P, J[1]); P = reach([...P].reverse(), J[0]).reverse()
  // earth ends at the kerb of a paved road
  const paved = soft ? roads.filter(q => q.id !== o.id && q.d.line === 'stoneroad').map(q => ({ P: linePts(q), w: q.d.w / 2 })).filter(q => q.P.length > 1 && P.some(p => nearest(p[0], p[1], q.P).d < q.w + w + 64)) : []
  P = densify(P, J.some(q => q?.side) || paved.length ? 24 : 64)
  // a side road lies under the road it joins; roads that cross never lie in the same plane
  const lift = 2.2 + (J.some(q => q?.side) ? 0 : .75) + (Math.max(0, roads.findIndex(q => q.id === o.id)) % 3) * .25
  // the mouth of a side road grows wider
  const mouth = (x: number, y: number) => { let k = 1; for (const q of J) if (q?.side) { const d = nearest(x, y, q.P).d - q.w / 2, r = Math.max(60, w * .9); if (d < r) k = Math.max(k, d < 0 ? 1 + .85 * Math.max(0, 1 + d / (q.w / 2)) : 1 + .85 * (1 - d / r) ** 2) } return k }
  let L = 0; const N = P.length, rows: PVert[][] = P.map((p, i) => {
    const a = i ? P[i - 1] : loop ? P[N - 2] : P[0], b = i < N - 1 ? P[i + 1] : loop ? P[1] : P[N - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l
    if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])
    // full width in sharp corners too
    const la = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, k = mouth(p[0], p[1]) * (i && i < N - 1 ? Math.min(1.5, 1 / Math.max(.5, Math.abs(((b[0] - p[0]) * ny - (b[1] - p[1]) * nx) / la))) : 1)
    const end = soft && !loop && (i === 0 && !J[0] || i === N - 1 && !J[1]) ? 0 : 1
    return cols.map((c, j) => { const x = p[0] + nx * c * w * k, y = p[1] + ny * c * w * k; let z = g.at(x, y); for (const q of [-28, 28]) z = Math.max(z, g.at(x + q, y) - 2, g.at(x, y + q) - 2); const u = paved.reduce((s, q) => Math.min(s, Math.max(0, Math.min(1, (nearest(x, y, q.P).d - q.w + 26) / 24))), 1) * (soft ? J.reduce((s, q) => q?.side ? Math.min(s, Math.max(0, Math.min(1, (nearest(x, y, q.P).d - q.w * .12) / (q.w * .3)))) : s, 1) : 1); return [x, y, z + lift, L / 256, c * w * k / 256, 255, 255, 255, Math.round(al[j] * end * u)] as PVert })
  })
  const out: Patch[] = []; for (let i = 0; i < rows.length - 1; i += 12) out.push(new Patch(m.top, rows.slice(i, i + 13), 8).up())
  return out
}

export interface Placed { model: string; p: V3; ang: [number, number, number]; scale: number; solid: boolean }
export function rowModels(o: Obj, g: Ground): Placed[] {
  const r = ROW[o.d.line]; if (!r) return []
  g.from(o.p[2])
  let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]
  if (curved(o)) P = evenly(P, r.step)
  const R = rng(hash(o.id)), out: Placed[] = []
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, (r.half ? Math.ceil : Math.round)(l / r.step)), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI
    for (let j = 0; j < k; j++) { const t = r.half && k > 1 && l > r.half * 2 ? (r.half + (l - 2 * r.half) * j / (k - 1)) / l : (j + .5) / k, x = a[0] + (b[0] - a[0]) * t + (R() - .5) * 2 * r.jit, y = a[1] + (b[1] - a[1]) * t + (R() - .5) * 2 * r.jit; out.push({ model: r.models[Math.floor(R() * r.models.length)], p: [x, y, g.at(x, y) - (r.jit ? 3 : 0)], ang: [0, r.turn ? R() * r.turn : r.half ? yaw - 90 : yaw, 0], scale: r.turn ? .85 + R() * .35 : 1, solid: true }) }
  }
  return out
}
/** a climb-over point near a fence or wall lines itself up with it: start x, y and direction */
export function climbSnap(o: Obj, objs: Obj[], fwd: number): [number, number, number] | null {
  const f = o.yaw * Math.PI / 180, mx = o.p[0] + Math.cos(f) * fwd / 2, my = o.p[1] + Math.sin(f) * fwd / 2; let best = 90, r: [number, number, number] | null = null
  for (const w of objs) { if (w.t !== 'wall') continue; const P = linePts(w); if (w.d.closed && P.length > 2) P.push(P[0]); if (P.length < 2) continue; const [d, s, t] = distToLine(mx, my, P); if (d >= best) continue; const a = P[s], b = P[s + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (nx * Math.cos(f) + ny * Math.sin(f) < 0) { nx = -nx; ny = -ny } if (nx * Math.cos(f) + ny * Math.sin(f) < .5) continue; best = d; const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; r = [x - nx * fwd / 2, y - ny * fwd / 2, (Math.atan2(ny, nx) * 180 / Math.PI + 360) % 360] }
  return r
}
/** sows an area; keeps clear of buildings, roads, walls and water */
export function plantModels(o: Obj, g: Ground, objs: Obj[], foot?: Footprint): Placed[] {
  const P = PLANTS[o.d.mix] ?? PLANTS.meadow, R = rng((o.d.seed ?? 1) * 7919 + 13), W2 = o.d.w / 2, D = o.d.l / 2, X = new Xf(o.yaw, [o.p[0], o.p[1], 0]), out: Placed[] = [], step = P.gap * 100 / Math.max(10, o.d.dens ?? 100), reach = Math.hypot(W2, D) + 900, sum = P.m.reduce((s, q) => s + q[1], 0), big: [number, number, number][] = []; g.from(o.p[2])
  const boxes = objs.filter(q => !q.hidden && ['house', 'building', 'block', 'water', 'rubble'].includes(q.t) && Math.hypot(q.p[0] - o.p[0], q.p[1] - o.p[1]) < reach).map(q => { const b = q.t === 'building' ? foot?.(q) ?? [-250, -250, 250, 250] : [-q.d.w / 2, -q.d.l / 2, q.d.w / 2, q.d.l / 2], a = -q.yaw * Math.PI / 180; return { q, b, c: Math.cos(a), s: Math.sin(a), ex: q.d.annex } }), lines = objs.filter(q => !q.hidden && ['road', 'wall'].includes(q.t)).map(q => ({ P: linePts(q), w: (q.d.w ?? 24) / 2 })).filter(q => q.P.length > 1)
  for (let y = -D + step / 2; y < D; y += step) for (let x = -W2 + step / 2; x < W2; x += step) {
    let r = R() * sum, m = P.m[0]; for (const q of P.m) { r -= q[1]; if (r <= 0) { m = q; break } } const jx = (R() - .5) * step * .95, jy = (R() - .5) * step * .95, turn = R() * 360, sc = .82 + R() * .4, u = x + jx, v = y + jy; if (out.length >= 900) return out
    if (o.d.round && (u / W2) ** 2 + (v / D) ** 2 > 1) continue; const [px, py] = X.pt([u, v, 0]), pad = m[2] ? Math.max(24, m[2] * .55) : 10
    if (boxes.some(b => { const dx = px - b.q.p[0], dy = py - b.q.p[1], i = dx * b.c - dy * b.s, j = dx * b.s + dy * b.c, e = pad + (b.ex ? Math.max(b.ex.w, b.ex.l) : 0); return i > b.b[0] - e && i < b.b[2] + e && j > b.b[1] - e && j < b.b[3] + e })) continue
    if (lines.some(l => distToLine(px, py, l.P)[0] < l.w + pad)) continue; if (m[2]) { if (big.some(b => Math.hypot(b[0] - px, b[1] - py) < (b[2] + m[2]) * .8)) continue; big.push([px, py, m[2]]) }
    out.push({ model: m[0], p: [px, py, g.at(px, py) - (m[2] > 60 ? 5 : 2)], ang: [0, turn, 0], scale: sc, solid: m[2] > 60 })
  } return out
}
export function wallBrushes(o: Obj, g: Ground): Brush[] {
  const L = LINES[o.d.line]; if (!L || L.group !== 'wall') return []
  g.from(o.p[2])
  let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]
  const m = LINEMAT[o.d.line], w = L.w / 2, h = o.d.h, out: Brush[] = [], cap = ['stone', 'brick', 'concrete'].includes(o.d.line)
  if (curved(o)) { // pieces of a bend meet in the middle of their corner, without posts
    const D = densify(P, 128).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1), N = D.length, loop = !!o.d.closed, dir = (i: number): XY => { const a = D[i], b = D[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
    const cut = (i: number): { n: XY; sharp: boolean } => { const u = i ? dir(i - 1) : loop ? dir(N - 2) : dir(0), v = i < N - 1 ? dir(i) : loop ? dir(0) : dir(N - 2), x = u[0] + v[0], y = u[1] + v[1], l = Math.hypot(x, y); if (l < 1.2) return { n: [-v[1], v[0]], sharp: true }; const k = 2 / l; return { n: [-y / l * k, x / l * k], sharp: false } }
    for (let i = 0; i + 1 < N; i++) {
      const a = D[i], b = D[i + 1], na = cut(i), nb = cut(i + 1), u = dir(i), A: XY = na.sharp ? [-u[1], u[0]] : na.n, B: XY = nb.sharp ? [-u[1], u[0]] : nb.n, za = g.at(...a) + h, zb = g.at(...b) + h, z0 = Math.min(za, zb) - h - 24
      const q = (e: number): XY[] => [[a[0] - A[0] * e, a[1] - A[1] * e], [b[0] - B[0] * e, b[1] - B[1] * e], [b[0] + B[0] * e, b[1] + B[1] * e], [a[0] + A[0] * e, a[1] + A[1] * e]]
      if (cap) { out.push(prism(q(w), z0, [za - 5, zb - 5, zb - 5, za - 5], { side: m.side }, m.scale)); out.push(slab(q(w + 2), [za - 5, zb - 5, zb - 5, za - 5], 5, m.top)) }
      else out.push(prism(q(w), z0, [za, zb, zb, za], { side: m.side, top: m.top }, m.scale))
      for (const [c, on] of [[a, na.sharp || i === 0 && !loop], [b, i === N - 2 && !loop]] as [XY, boolean][]) if (on && o.d.line !== 'hedge') { const z = g.at(...c), e = w + (o.d.line === 'fence' ? 2 : 3); out.push(box(c[0] - e, c[1] - e, z - 24, c[0] + e, c[1] + e, z + h + 6, { side: m.side, top: m.top }, m.scale)) }
    }
    return out
  }
  for (let i = 0; i + 1 < P.length; i++) {
    const D = densify([P[i], P[i + 1]], 128)
    for (let j = 0; j + 1 < D.length; j++) {
      const [a, b] = [D[j], D[j + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) continue
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, za = g.at(...a) + h, zb = g.at(...b) + h, z0 = Math.min(za, zb) - h - 24
      const q = (e: number): [number, number][] => [[a[0] - nx * e, a[1] - ny * e], [b[0] - nx * e, b[1] - ny * e], [b[0] + nx * e, b[1] + ny * e], [a[0] + nx * e, a[1] + ny * e]]
      if (cap) { out.push(prism(q(w), z0, [za - 5, zb - 5, zb - 5, za - 5], { side: m.side }, m.scale)); const c = q(w + 2), low = Math.min(za, zb) - 5; out.push(slab(c, [za - 5, zb - 5, zb - 5, za - 5], 5, m.top)); void low }
      else out.push(prism(q(w), z0, [za, zb, zb, za], { side: m.side, top: m.top }, m.scale))
    }
    // posts close the joints at the corners
    for (const c of i === 0 ? [P[0], P[1]] : [P[i + 1]]) if (o.d.line !== 'hedge' || (c !== P[0] && c !== P[P.length - 1])) { const z = g.at(...c), e = w + (o.d.line === 'fence' ? 2 : 3); out.push(box(c[0] - e, c[1] - e, z - 24, c[0] + e, c[1] + e, z + h + (o.d.line === 'hedge' ? -2 : 6), { side: m.side, top: m.top }, m.scale)) }
  }
  return out
}
/** plate of even thickness whose bottom follows the given corner heights */
export function slab(q: [number, number][], z: number[], t: number, sh: string, scale = .25): Brush {
  const P = q.map((p, i) => [p[0], p[1], z[i]] as V3), U = P.map(p => [p[0], p[1], p[2] + t] as V3), T = [0, 0, 0, scale, scale, 0, 0, 0, 0], f = (a: V3, b: V3, c: V3) => ({ p: [a, c, b] as [V3, V3, V3], sh, t: [...T] })
  return new Brush([f(U[0], U[1], U[2]), f(P[2], P[1], P[0]), ...P.map((_, i) => { const j = (i + 1) % P.length; return f(P[i], P[j], U[j]) })])
}
export function borderBrushes(o: Obj, g: Ground): Brush[] {
  g.from(o.p[2])
  let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]
  const out: Brush[] = [], D = P.length > 1 ? densify(P, 192) : []
  if (o.d.who === 'axis' || o.d.who === 'allies') return out
  for (let i = 0; i + 1 < D.length; i++) { const [a, b] = [D[i], D[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) continue; const nx = -(b[1] - a[1]) / l * 6, ny = (b[0] - a[0]) / l * 6, ex = (b[0] - a[0]) / l * 4, ey = (b[1] - a[1]) / l * 4, Z = [0, .17, .33, .5, .67, .83, 1].map(t => g.at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)), z0 = Math.min(...Z) - 64, z1 = Math.max(...Z) + (o.d.h ?? 340)
    out.push(prism([[a[0] - ex - nx, a[1] - ey - ny], [b[0] + ex - nx, b[1] + ey - ny], [b[0] + ex + nx, b[1] + ey + ny], [a[0] - ex + nx, a[1] - ey + ny]], z0, z1, o.d.who === 'ai' ? 'common/clipmonster' : o.d.who === 'all' ? 'common/clip' : o.d.who === 'bullets' ? 'common/clip_nosight' : 'common/clipplayer')) }
  return out
}

export function solidTest(brushes: Brush[], more: [V3, number][][] = []) {
  const skip = /clipplayer|common\/(hint|skip|trigger|origin|water)/, G = new Map<string, { pl: [V3, number][]; lo: V3; hi: V3 }[]>(), S = 256
  for (const pl of [...brushes.filter(b => !b.faces.some(f => skip.test(f.sh))).map(b => b.faces.map(f => planeOf(f.p))), ...more]) { const v = cornersOf(pl); if (v.length < 4) continue
    const lo = [0, 1, 2].map(i => Math.min(...v.map(q => q[i]))) as V3, hi = [0, 1, 2].map(i => Math.max(...v.map(q => q[i]))) as V3, e = { pl, lo, hi }
    for (let x = Math.floor((lo[0] - 32) / S); x <= Math.floor((hi[0] + 32) / S); x++) for (let y = Math.floor((lo[1] - 32) / S); y <= Math.floor((hi[1] + 32) / S); y++) { const k = x + ',' + y, l = G.get(k); l ? l.push(e) : G.set(k, [e]) } }
  /** does a standing man of half width r fit here? */
  return (x: number, y: number, z: number, r = 16, step = 18, high = 70) => {
    const l = G.get(Math.floor(x / S) + ',' + Math.floor(y / S)); if (!l) return false
    const lo = z + step, hi = z + high
    return l.some(e => x + r > e.lo[0] && x - r < e.hi[0] && y + r > e.lo[1] && y - r < e.hi[1] && hi > e.lo[2] && lo < e.hi[2] && e.pl.every(([n, d]) => n[0] * x + n[1] * y - r * (Math.abs(n[0]) + Math.abs(n[1])) + Math.min(n[2] * lo, n[2] * hi) < d - .1))
  }
}
export type { Prim }
