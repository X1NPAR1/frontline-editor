/** Project -> solid geometry. Shared by the 3D view (triangles) and the compiler (.map text). */
import { Brush, Patch, Xf, box, prism, CAULK, cornersOf, planeOf } from './mapfile.ts'
import type { Prim, PVert, V3 } from './mapfile.ts'
import { LINES } from './schema.ts'
import type { Obj, Project, Vec } from './schema.ts'

export const CELL = 128
/** ground textures that fade at their edge (vertex alpha) */
export const BASES: [string, [string, string]][] = [['normandy/ground/dirt@earthbasenoise_lpa', ['Toprak', 'Soil']], ['normandy/ground/grass@lp_brecort1b', ['Çayır', 'Meadow']], ['belgium/ground/snow@1024lightfill', ['Kar', 'Snow']], ['normandy/ground/dirt@ground2', ['Koyu toprak', 'Dark soil']], ['normandy/ground/gravel@gravelfill_tan', ['Çakıl', 'Gravel']]]
export const LAYERS: [string, [string, string]][] = [['normandy/ground/a_grass1b', ['Çim', 'Grass']], ['normandy/ground/dirt_oldpacked', ['Sıkışmış toprak', 'Packed dirt']], ['normandy/ground/dirt_earthbase', ['Çıplak toprak', 'Bare earth']], ['russia/ground/brickrubble1_russia', ['Tuğla moloz', 'Brick rubble']], ['belgium/ground/snow_1024lightfill', ['Kar', 'Snow']], ['normandy/road/asphalt_road01', ['Asfalt', 'Asphalt']]]
export const HOUSE: Record<string, { out: string; in: string; trim: string }> = {
  stone: { out: 'normandy/walls/rock@normndy_extvillage1', in: 'normandy/walls/plaster@basewall_common2', trim: 'global_use/concrete@sidewalk_trimmoss' },
  brick: { out: 'normandy/walls/brick@brick2', in: 'normandy/walls/plaster@wall3_base2', trim: 'global_use/concrete@sidewalk_trimmoss' },
  plaster: { out: 'normandy/walls/concrete@dirtywhite_wallbase', in: 'normandy/walls/paper@strip_oldpapr1tan', trim: 'global_use/concrete@sidewalk_trimmoss' },
  wood: { out: 'russia/walls/wood@shackwall1', in: 'russia/walls/wood@shackwall1', trim: 'normandy/floors/wood@barnboard1' },
  concrete: { out: 'belgium/walls/concrete@extbunkerwall2_dusted', in: 'belgium/walls/concrete@extbunkerwall2_dusted', trim: 'belgium/roofs/concrete@bunker_roof' },
}
export const ROOFS: Record<string, string> = { stone: 'normandy/roof/rock@slate_shingles1', brick: 'normandy/roof/brick@tileroof1', plaster: 'normandy/roof/wood@shingles1', wood: 'normandy/roof/metal@tinroof_desat', concrete: 'belgium/roofs/concrete@bunker_roof' }
export const LINEMAT: Record<string, { side: string; top: string; scale: number }> = {
  stone: { side: 'normandy/walls/rock@normndy_extvillage1', top: 'global_use/concrete@sidewalk_trimmoss', scale: .25 }, brick: { side: 'normandy/walls/brick@brick2', top: 'global_use/concrete@sidewalk_trimmoss', scale: .25 },
  concrete: { side: 'belgium/walls/concrete@extbunkerwall2_dusted', top: 'belgium/roofs/concrete@bunker_roof', scale: .25 }, fence: { side: 'russia/walls/wood@shackwall1wtorn', top: 'normandy/floors/wood@barnboard1', scale: .25 },
  hedge: { side: 'normandy/ground/grass@lp_brecort1b', top: 'normandy/ground/grass@lp_brecort1b', scale: .5 },
  dirtroad: { side: '', top: 'normandy/ground/dirt_oldpacked', scale: 0 }, stoneroad: { side: '', top: 'normandy/floors/rock@cobbl_patrn1a', scale: 0 }, path: { side: '', top: 'normandy/ground/dirt_earthbase', scale: 0 },
}
export const ROW: Record<string, { models: string[]; step: number; jit: number; turn: number }> = {
  sandbag: { models: ['sandbags_long'], step: 96, jit: 0, turn: 0 }, wire: { models: ['obstacle_spiralbarbwire'], step: 120, jit: 0, turn: 0 },
  trees: { models: ['tallleafytreenormal', 'fulltreea', 'tallskinnytreea'], step: 190, jit: 44, turn: 360 }, bushes: { models: ['fullspikeyshrub', 'genericshrub', 'roundfullshrub'], step: 78, jit: 22, turn: 360 },
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 }

/** Points of a drawn line in world space (stored relative to the object). */
export const linePts = (o: Obj): [number, number][] => { const x = new Xf(o.yaw, [o.p[0], o.p[1], 0]); return ((o.d.pts ?? []) as [number, number][]).map(p => { const q = x.pt([p[0], p[1], 0]); return [q[0], q[1]] }) }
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
  constructor(p: Project, foot?: Footprint) {
    const T = p.terrain; this.n = T.n; this.cell = T.cell; this.half = (T.n - 1) * T.cell / 2; this.h = Float64Array.from(T.h)
    const raw = Float64Array.from(T.h), at = (x: number, y: number) => this.sample(raw, x, y)
    for (const o of p.objs) if (o.t === 'road' && !o.hidden) {
      const P = linePts(o); if (P.length < 2) continue
      const w = o.d.w / 2 + 40, hs = P.map((_, i) => { let s = 0, c = 0; for (let k = -1; k <= 1; k++) { const q = P[i + k]; if (q) { s += at(...q); c++ } } return s / c })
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
  at(x: number, y: number) { return this.sample(this.h, x, y) }
  max(x: number, y: number, r: number) { return Math.max(this.at(x, y), this.at(x - r, y - r), this.at(x + r, y - r), this.at(x - r, y + r), this.at(x + r, y + r)) }
}
export const worldPos = (g: Ground, o: { p: Vec }): V3 => [o.p[0], o.p[1], g.at(o.p[0], o.p[1]) + o.p[2]]

export function terrainPatches(p: Project, g: Ground): Patch[] {
  const out: Patch[] = [], T = p.terrain, n = g.n, S = 8, X = (i: number) => i * g.cell - g.half
  const patch = (sh: string, a: number, b: number, lift: number, al: (i: number) => number, sc: number) => {
    const rows: PVert[][] = []
    for (let i = a; i <= Math.min(a + S, n - 1); i++) { const r: PVert[] = []; for (let j = b; j <= Math.min(b + S, n - 1); j++) { const k = j * n + i; r.push([X(i), X(j), g.h[k] + lift, X(i) / sc, -X(j) / sc, 255, 255, 255, al(k)]) } rows.push(r) }
    out.push(new Patch(sh, rows, 8).up())
  }
  for (let a = 0; a < n - 1; a += S) for (let b = 0; b < n - 1; b += S) {
    patch(T.paint[0], a, b, 0, () => 255, 256)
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
/** Catmull-Rom curve through the points */
export function curve(P: [number, number][], s: number): [number, number][] {
  if (P.length < 3) return densify(P, s)
  const o: [number, number][] = [P[0]]
  for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], k = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / s)); for (let j = 1; j <= k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)) as [number, number]) } }
  return o
}
export function roadPatches(o: Obj, g: Ground): Patch[] {
  const P0 = linePts(o); if (P0.length < 2) return []
  const m = LINEMAT[o.d.line] ?? LINEMAT.dirtroad, soft = o.d.line !== 'stoneroad', P = curve(P0, 64), w = o.d.w / 2, cols = soft ? [-1, -.62, -.2, .2, .62, 1] : [-1, -.6, -.2, .2, .6, 1], al = soft ? [0, 235, 255, 255, 235, 0] : [255, 255, 255, 255, 255, 255]
  let L = 0; const rows: PVert[][] = P.map((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l
    if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])
    const end = soft && (i === 0 || i === P.length - 1) ? 0 : 1
    return cols.map((c, k) => { const x = p[0] + nx * c * w, y = p[1] + ny * c * w; let z = g.at(x, y); for (const q of [-28, 28]) z = Math.max(z, g.at(x + nx * q, y + ny * q) - 2, g.at(x + ny * q, y - nx * q) - 2); return [x, y, z + 2.2, L / 256, c * w / 256, 255, 255, 255, al[k] * end] as PVert })
  })
  const out: Patch[] = []; for (let i = 0; i < rows.length - 1; i += 12) out.push(new Patch(m.top, rows.slice(i, i + 13), 8).up())
  return out
}

export interface Placed { model: string; p: V3; ang: [number, number, number]; scale: number; solid: boolean }
export function rowModels(o: Obj, g: Ground): Placed[] {
  const r = ROW[o.d.line]; if (!r) return []
  let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]
  const R = rng(hash(o.id)), out: Placed[] = []
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / r.step)), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI
    for (let j = 0; j < k; j++) { const t = (j + .5) / k, x = a[0] + (b[0] - a[0]) * t + (R() - .5) * 2 * r.jit, y = a[1] + (b[1] - a[1]) * t + (R() - .5) * 2 * r.jit; out.push({ model: r.models[Math.floor(R() * r.models.length)], p: [x, y, g.at(x, y) - (r.jit ? 3 : 0)], ang: [0, r.turn ? R() * r.turn : yaw, 0], scale: r.turn ? .85 + R() * .35 : 1, solid: true }) }
  }
  return out
}
export function wallBrushes(o: Obj, g: Ground): Brush[] {
  const L = LINES[o.d.line]; if (!L || L.group !== 'wall') return []
  let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]
  const m = LINEMAT[o.d.line], w = L.w / 2, h = o.d.h, out: Brush[] = [], cap = ['stone', 'brick', 'concrete'].includes(o.d.line)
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
  let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]
  const out: Brush[] = [], D = P.length > 1 ? densify(P, 256) : []
  for (let i = 0; i + 1 < D.length; i++) { const [a, b] = [D[i], D[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) continue; const nx = -(b[1] - a[1]) / l * 6, ny = (b[0] - a[0]) / l * 6, ex = (b[0] - a[0]) / l * 4, ey = (b[1] - a[1]) / l * 4, z0 = Math.min(g.at(...a), g.at(...b)) - 40, z1 = Math.max(g.at(...a), g.at(...b)) + 340
    out.push(prism([[a[0] - ex - nx, a[1] - ey - ny], [b[0] + ex - nx, b[1] + ey - ny], [b[0] + ex + nx, b[1] + ey + ny], [a[0] - ex + nx, a[1] - ey + ny]], z0, z1, 'common/clipplayer')) }
  return out
}

// ---------------------------------------------------------------------------- houses
export const FLOOR_H = 136, WALL_T = 12
export const bays = (len: number) => Math.max(1, Math.floor((len - 40) / 112))
/** what is in one part of a wall: 0 closed, 1 window, 2 door, 3 hole */
export function bayOf(o: Obj, side: number, fl: number, bay: number): number {
  const k = `${side}-${fl}-${bay}`, v = o.d.bays?.[k]; if (v !== undefined) return v
  const n = bays(side % 2 ? o.d.l : o.d.w)
  if (fl === 0 && side === 0 && bay === Math.floor(n / 2)) return 2
  if (fl === 0 && side === 2 && bay === 0) return 2
  if (o.d.style === 'concrete') return fl === 0 && side !== 2 && n > 1 ? 1 : 0
  return (side + bay) % 2 === 0 || n === 1 ? 1 : 0
}
export interface House { prims: Brush[]; doors: { prims: Brush[]; hinge: V3; }[]; nodes: V3[]; glass: Brush[] }
/** Local coordinates: centre of the floor at 0,0,0. Side 0 faces -y (front), 1 +x, 2 +y, 3 -x. */
export function buildHouse(o: Obj): House {
  const H: House = { prims: [], doors: [], nodes: [], glass: [] }, W = o.d.w / 2, L = o.d.l / 2, F = o.d.fl as number, M = HOUSE[o.d.style] ?? HOUSE.stone, t = WALL_T, bunker = o.d.style === 'concrete', put = (b: Brush) => H.prims.push(b)
  const floorSh = bunker ? 'normandy/floors/concrete@grayconc1' : 'normandy/floors/wood@barnboard1', ceil = bunker ? M.in : 'normandy/walls/plaster@basewall_common2', roofS = ROOFS[o.d.style] ?? ROOFS.stone
  put(box(-W - 4, -L - 4, -40, W + 4, L + 4, 0, { side: M.trim, top: floorSh }))
  const stair = o.d.stairs && F > 1 && 2 * W >= 256 && 2 * L >= 224, run = 11, rise = 8, steps = Math.round(FLOOR_H / rise), sl = steps * run
  // stairs go up along the back wall (+y), from -x to +x; every floor keeps the same opening
  const sx0 = Math.max(-W + t + 40, -sl / 2 - 20), sx1 = sx0 + sl, sy0 = L - t - 52, sy1 = L - t
  for (let f = 0; f < F; f++) {
    const z = f * FLOOR_H
    // walls: each bay is cut into lower part, sides and upper part
    for (let s = 0; s < 4; s++) {
      const len = s % 2 ? 2 * L - 2 * t : 2 * W, n = bays(s % 2 ? 2 * L : 2 * W), bw = len / n
      const wallBox = (u0: number, u1: number, z0: number, z1: number, sill = false) => {
        if (u1 - u0 < .5 || z1 - z0 < .5) return
        const e: [string, string, string, string] = s === 0 ? [M.out, M.trim, M.in, M.trim] : s === 1 ? [M.trim, M.out, M.trim, M.in] : s === 2 ? [M.in, M.trim, M.out, M.trim] : [M.trim, M.in, M.trim, M.out]
        const c: [number, number, number, number] = s === 0 ? [u0, -L, u1, -L + t] : s === 1 ? [W - t, u0, W, u1] : s === 2 ? [u0, L - t, u1, L] : [-W, u0, -W + t, u1]
        put(box(c[0], c[1], z + z0, c[2], c[3], z + z1, { side: M.out, ends: e, top: sill ? M.trim : M.out, bottom: M.trim }))
      }
      for (let b = 0; b < n; b++) {
        const u0 = -len / 2 + b * bw, u1 = u0 + bw, c = (u0 + u1) / 2, k = bayOf(o, s, f, b)
        if (k === 0) { wallBox(u0, u1, 0, FLOOR_H); continue }
        if (k === 3) { wallBox(u0, u1, 0, 22); continue }
        const hw = k === 2 ? 26 : bunker ? 34 : 22, lo = k === 2 ? 0 : bunker ? 44 : 38, hi = k === 2 ? 100 : bunker ? 68 : 102
        wallBox(u0, c - hw, 0, FLOOR_H); wallBox(c + hw, u1, 0, FLOOR_H); wallBox(c - hw, c + hw, hi, FLOOR_H); if (lo) wallBox(c - hw, c + hw, 0, lo, true)
        if (k === 2) {
          if (f === 0) { const d: V3 = s === 0 ? [c, -L - 30, 0] : s === 1 ? [W + 30, c, 0] : s === 2 ? [c, L + 30, 0] : [-W - 30, c, 0], e: V3 = s === 0 ? [c, -L + 40, 0] : s === 1 ? [W - 40, c, 0] : s === 2 ? [c, L - 40, 0] : [-W + 40, c, 0]; H.nodes.push(d, e) }
          if (o.d.doors && f === 0 && !bunker) {
            const door = 'normandy/doors/wood@wooddoor1', a = c - hw + 1, bb = c + hw - 1, cc: [number, number, number, number] = s === 0 ? [a, -L + 4, bb, -L + 7] : s === 1 ? [W - 7, a, W - 4, bb] : s === 2 ? [a, L - 7, bb, L - 4] : [-W + 4, a, -W + 7, bb]
            const br = box(cc[0], cc[1], z + 1, cc[2], cc[3], z + 99, door); fit(br, door, [bb - a, 98]); H.doors.push({ prims: [br], hinge: s % 2 ? [(cc[0] + cc[2]) / 2, a, z + 50] : [a, (cc[1] + cc[3]) / 2, z + 50] })
          }
        }
      }
    }
    // floor above
    if (f < F - 1) {
      const zz = z + FLOOR_H - 10, m = { side: ceil, top: floorSh, bottom: ceil }, I = [-W + t, -L + t, W - t, L - t]
      if (!stair) put(box(I[0], I[1], zz, I[2], I[3], z + FLOOR_H, m))
      else {
        put(box(I[0], I[1], zz, I[2], sy0, z + FLOOR_H, m)); put(box(I[0], sy0, zz, sx0 - 2, I[3], z + FLOOR_H, m)); if (sx1 < I[2]) put(box(sx1, sy0, zz, I[2], I[3], z + FLOOR_H, m))
        for (let i = 0; i < steps; i++) put(box(sx0 + i * run, sy0 + 2, z + Math.max(0, i * rise - 16), sx0 + (i + 1) * run, sy1, z + (i + 1) * rise, floorSh))
        // smooth ramp for walking, rail on the open side
        put(new Brush(prism([[sx0 - 11, sy0 + 2], [sx1, sy0 + 2], [sx1, sy1], [sx0 - 11, sy1]], z, [z, z + FLOOR_H, z + FLOOR_H, z], 'common/clip').faces))
        put(box(sx0, sy0 - 2, z + FLOOR_H, sx1 - 30, sy0 + 1, z + FLOOR_H + 36, floorSh))
        H.nodes.push([sx0 - 26, (sy0 + sy1) / 2, z], [sx0 + sl * .33, (sy0 + sy1) / 2, z + FLOOR_H * .36], [sx0 + sl * .67, (sy0 + sy1) / 2, z + FLOOR_H * .7], [Math.min(sx1 + 24, W - 34), (sy0 + sy1) / 2, z + FLOOR_H], [Math.min(sx1 + 10, W - 34), sy0 - 40, z + FLOOR_H])
      }
    }
    for (let x = -W + 60; x <= W - 60; x += 84) for (let y = -L + 60; y <= (stair ? sy0 - 34 : L - 60); y += 84) H.nodes.push([x, y, z])
  }
  const top = F * FLOOR_H
  if (o.d.roof === 'flat' || (o.d.roof === 'gable' && bunker)) { put(box(-W - 6, -L - 6, top, W + 6, L + 6, top + 14, { side: M.trim, top: roofS, bottom: ceil })) }
  else if (o.d.roof === 'gable') {
    put(box(-W + t, -L + t, top - 8, W - t, L - t, top, { side: ceil, bottom: ceil, top: CAULK }))
    // ridge along the longer side; plates 8 thick with an overhang, gable triangles below
    const long = W >= L, A = long ? W : L, B = long ? L : W, rh = B * .8, ov = 18, m = (a: number, b: number): [number, number] => long ? [a, b] : [b, a], P = (q: [number, number][]) => long ? q : [...q].reverse()
    for (const s of [-1, 1]) {
      const q: [number, number][] = s < 0 ? [m(-A - 14, -B - ov), m(A + 14, -B - ov), m(A + 14, 0), m(-A - 14, 0)] : [m(-A - 14, 0), m(A + 14, 0), m(A + 14, B + ov), m(-A - 14, B + ov)], e = top - rh * ov / B, z = s < 0 ? [e, e, top + rh, top + rh] : [top + rh, top + rh, e, e]
      put(slab(P(q), long ? z : [...z].reverse(), 8, roofS))
    }
    for (const s of [-1, 1]) { const a0 = s < 0 ? -A : A - t, tri = (x: number, y: number, zz: number): V3 => { const c = m(x, y); return [c[0], c[1], zz] }, a1 = a0 + t, f = (a: V3, b: V3, c: V3, sh: string) => { const T = [0, 0, 0, .25, .25, 0, 0, 0, 0]; return { p: (long ? [a, c, b] : [a, b, c]) as [V3, V3, V3], sh, t: T } }
      const v = (x: number) => [tri(x, -B, top), tri(x, B, top), tri(x, 0, top + rh)], p = v(a0), q = v(a1)
      put(new Brush([f(p[0], p[2], p[1], M.out), f(q[0], q[1], q[2], M.out), f(p[0], p[1], q[1], CAULK), f(p[0], q[0], q[2], CAULK), f(q[1], p[1], p[2], CAULK)])) }
  }
  return H
}
/** stretch a texture once over the big faces of a thin box; sizes are filled in by the compiler from the picture */
function fit(b: Brush, _sh: string, size: [number, number]) { (b as any).fit = size }
export function solidTest(brushes: Brush[]) {
  const skip = /clipplayer|common\/(hint|skip|trigger|origin|water)/, G = new Map<string, { pl: [V3, number][]; lo: V3; hi: V3 }[]>(), S = 256
  for (const b of brushes) { if (b.faces.some(f => skip.test(f.sh))) continue; const pl = b.faces.map(f => planeOf(f.p)), v = cornersOf(pl); if (v.length < 4) continue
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
