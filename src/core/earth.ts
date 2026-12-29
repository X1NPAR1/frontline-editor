/** Earth that stands high right against a wall or a house. The net of the ground is too coarse for it (its points lie
 *  128 apart), so the ground itself stays low there and a finer piece of earth is laid on top, up to the face of the wall. */
import { Patch } from './mapfile.ts'
import type { PVert } from './mapfile.ts'
import type { Obj, Project } from './schema.ts'
import { LINES } from './schema.ts'
import { sinkAt, sinkOf } from './skin.ts'
import { distToLine, houseRects, linePts } from './world.ts'
import type { Footprint, Ground } from './world.ts'
import type { XY } from './lines.ts'

type Box = [number, number, number, number]
export interface Fill { box: Box; at(x: number, y: number): number | null; /** pieces to draw, each point with its height */ mesh: [number, number, number][][][] }
/** how far from a house its site reaches into the ground net */
export const REACH = 384
const smooth = (t: number) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q) }
/** is the raised earth to stay up to the walls of this house? Maps of older versions have no answer: there the site is levelled as before */
export const keepsEarth = (o: Obj) => (o.t === 'house' || o.t === 'building') && o.d.earth === 'near'
/** height of the earth behind a wall */
export const bankOf = (o: Obj) => o.t === 'wall' && LINES[o.d.line]?.group === 'wall' ? Math.max(0, +(o.d.bankh ?? 0) || 0) : 0

/** houses beside which earth was just raised by hand: it is to stay there */
export function leanOn(p: Project, at: number[], r: number, foot?: Footprint): string[] {
  return p.objs.filter(o => (o.t === 'house' || o.t === 'building') && !o.hidden && !o.locked && !keepsEarth(o)).filter(o => { const q = siteOf(o, foot); if (!q || within(q, at[0], at[1])) return false; const [u, v] = local(q, at[0], at[1]); return Math.min(...q.B.map(b => Math.hypot(Math.max(b[0] - u, 0, u - b[2]), Math.max(b[1] - v, 0, v - b[3])))) < r * .6 + 200 }).map(o => o.id)
}
interface Site { o: Obj; B: Box[]; c: number; s: number }
export const siteOf = (o: Obj, foot?: Footprint): Site | null => { const B = o.t === 'house' ? houseRects(o) : [foot?.(o)].filter((q): q is Box => !!q), a = o.yaw * Math.PI / 180; return B.length ? { o, B, c: Math.cos(a), s: Math.sin(a) } : null }
const local = (q: Site, x: number, y: number): XY => { const dx = x - q.o.p[0], dy = y - q.o.p[1]; return [dx * q.c + dy * q.s, dy * q.c - dx * q.s] }
const within = (q: Site, x: number, y: number, e = 0) => { const [u, v] = local(q, x, y); return q.B.some(b => u > b[0] + e && u < b[2] - e && v > b[1] + e && v < b[3] - e) }

/** pieces of at most 9 by 9 points out of a field of squares */
function pieces(nx: number, ny: number, on: (i: number, j: number) => boolean, pt: (i: number, j: number) => [number, number, number]) {
  const used = new Uint8Array(nx * ny), out: [number, number, number][][][] = [], free = (i: number, j: number) => i < nx && j < ny && !used[j * nx + i] && on(i, j)
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (!free(i, j)) continue; let w = 1, h = 1; while (w < 8 && free(i + w, j)) w++
    grow: for (; h < 8; h++) for (let k = 0; k < w; k++) if (!free(i + k, j + h)) break grow
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) used[(j + b) * nx + i + a] = 1
    out.push(Array.from({ length: w + 1 }, (_, a) => Array.from({ length: h + 1 }, (_, b) => pt(i + a, j + b))))
  }
  return out
}
/** lines of a net: at every edge, and never more than a step apart */
function net(E: number[], step: number) { const L = [...new Set(E.map(v => Math.round(v * 100) / 100))].sort((a, b) => a - b), o = [L[0]]; for (let i = 1; i < L.length; i++) { const k = Math.max(1, Math.ceil((L[i] - L[i - 1]) / step - .01)); for (let q = 1; q <= k; q++) o.push(L[i - 1] + (L[i] - L[i - 1]) * q / k) } return o }

/** round the houses: `full` is the ground as it was raised, `g.h` the one with the level sites in it */
function siteFill(q: Site, all: Site[], full: Float64Array, g: Ground): Fill | null {
  // a house that stands square on the map gets the lines of the ground net too: then both surfaces meet without a step
  const square = Math.abs(q.s) < 1e-4 || Math.abs(q.c) < 1e-4, lines = (k: 0 | 1) => {
    const E = q.B.flatMap(b => [b[k], b[k + 2]]), lo = Math.min(...E) - REACH, hi = Math.max(...E) + REACH; if (!square) return net([...E, lo, hi], 64)
    const [ax, ay] = k ? [-q.s, q.c] : [q.c, q.s], o = q.o.p[0] * ax + q.o.p[1] * ay, w = g.cell / 2, L: number[] = []; for (let i = Math.floor((lo + o + g.half) / w); i * w - g.half - o <= hi + w; i++) L.push(i * w - g.half - o); return net([...E, ...L.filter(v => E.every(e => Math.abs(e - v) > 5))], w + 1)
  }
  const U = lines(0), V = lines(1)
  const W = (i: number, j: number): XY => [q.o.p[0] + U[i] * q.c - V[j] * q.s, q.o.p[1] + U[i] * q.s + V[j] * q.c], up = U.map((_, i) => V.map((_, j) => { const [x, y] = W(i, j); return g.sample(full, x, y) - g.sample(g.h, x, y) }))
  if (!up.some(r => r.some(v => v > 1))) return null
  const on = (i: number, j: number) => { if (Math.max(up[i][j], up[i + 1][j], up[i][j + 1], up[i + 1][j + 1]) < .5) return false; const u = (U[i] + U[i + 1]) / 2, v = (V[j] + V[j + 1]) / 2, x = q.o.p[0] + u * q.c - v * q.s, y = q.o.p[1] + u * q.s + v * q.c; return !all.some(a => within(a, x, y)) }
  const P = [[0, 0], [0, V.length - 1], [U.length - 1, 0], [U.length - 1, V.length - 1]].map(([i, j]) => W(i, j)), box: Box = [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]
  const E = [U[0], V[0], U[U.length - 1], V[V.length - 1]]
  return { box, at: (x, y) => { const [u, v] = local(q, x, y); return u < E[0] || v < E[1] || u > E[2] || v > E[3] || all.some(a => within(a, x, y, -1)) ? null : g.sample(full, x, y) }, mesh: pieces(U.length - 1, V.length - 1, on, (i, j) => { const [x, y] = W(i, j); return [x, y, g.sample(full, x, y) - (up[i][j] < .5 ? 3 : 0)] }) }
}
/** behind a wall: level at first, then a slope down to the ground; it runs out before the ends of the wall */
function wallFill(o: Obj, g: Ground, sites: Site[]): Fill | null {
  const H = bankOf(o); let P = linePts(o); if (!H || P.length < 2) return null; const loop = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1 || !!o.d.closed; if (loop && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) >= 1) P = [...P, P[0]]
  const side = o.d.bankside === 'right' ? -1 : 1, w = +(o.d.bankw ?? 160), run = Math.max(32, +(o.d.bankrun ?? 256)), S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S[S.length - 1], tap = Math.min(L / 2, Math.max(64, H * 1.25))
  const low = (x: number, y: number) => g.sample(g.fine ?? g.h, x, y, g.fine ? g.n2 : g.n, g.fine ? g.cell2 : g.cell)
  const at = (x: number, y: number): number | null => {
    const [d, i, t] = distToLine(x, y, P), a = P[i], b = P[i + 1], l = S[i + 1] - S[i]; if (d > w + run || (((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) * side) / (l || 1) < .5 || sites.some(q => within(q, x, y, -1))) return null
    const s = S[i] + l * t, e = loop ? 1 : smooth(Math.min(s, L - s) / tap); return low(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) + H * e * (d <= w ? 1 : 1 - smooth((d - w) / run))
  }
  const N: { p: XY; n: XY }[] = [], K = net([...S, ...(loop ? [] : [tap, L - tap])], 64); let i = 0
  for (const s of K) { while (i + 2 < P.length && s > S[i + 1] + .01) i++; const a = P[i], b = P[i + 1], l = S[i + 1] - S[i] || 1, t = (s - S[i]) / l, n: XY = [-(b[1] - a[1]) / l * side, (b[0] - a[0]) / l * side]; let m = n
    const j = Math.abs(s - S[i + 1]) < .02 ? i + 1 : Math.abs(s - S[i]) < .02 ? i : -1, c = j < 0 ? null : j === 0 || j === P.length - 1 ? loop ? [P[P.length - 2], P[0], P[1]] : null : [P[j - 1], P[j], P[j + 1]]
    if (c) { const f = (p: XY, q: XY): XY => { const k = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / k * side, (q[0] - p[0]) / k * side] }, u = f(c[0], c[1]), v = f(c[1], c[2]), q = 1 + u[0] * v[0] + u[1] * v[1]; if (q > .3) m = [(u[0] + v[0]) / q, (u[1] + v[1]) / q] }
    N.push({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n: m }) }
  const D = net([1, w, w + run * .25, w + run * .5, w + run * .75, w + run], 96), pt = (i: number, j: number): [number, number, number] => { const q = N[i], x = q.p[0] + q.n[0] * D[j], y = q.p[1] + q.n[1] * D[j], z = at(x, y); return [x, y, z === null ? low(x, y) - 3 : j === D.length - 1 ? Math.min(z, low(x, y)) - 2 : z] }
  const A = N.map((_, i) => D.map((_, j) => pt(i, j))), F = A.flat(), mid = (a: number[][]) => [a.reduce((s, q) => s + q[0], 0) / 4, a.reduce((s, q) => s + q[1], 0) / 4]
  const mesh = pieces(N.length - 1, D.length - 1, (i, j) => { const [x, y] = mid([A[i][j], A[i + 1][j], A[i][j + 1], A[i + 1][j + 1]]); return !sites.some(q => within(q, x, y)) && [A[i][j], A[i + 1][j], A[i][j + 1], A[i + 1][j + 1]].some(q => q[2] > low(q[0], q[1]) + .5) }, (i, j) => A[i][j])
  // the cut face towards the wall: seen through a fence
  for (let i = 0; i + 1 < N.length; i += 8) { const c = N.slice(i, i + 9).map((_, k) => A[i + k][0]), r = c.map(q => [[q[0], q[1], Math.min(q[2], low(q[0], q[1])) - 8], q] as [number, number, number][]); if (c.some(q => q[2] > low(q[0], q[1]) + 2)) mesh.push(Object.assign(side > 0 ? r : r.reverse(), { face: true })) }
  return { box: [Math.min(...F.map(q => q[0])) - 1, Math.min(...F.map(q => q[1])) - 1, Math.max(...F.map(q => q[0])) + 1, Math.max(...F.map(q => q[1])) + 1], at, mesh }
}
/** The side of a house that stands in the earth: high at that side, falling along its neighbours, and running out into the land */
function sinkFill(q: Site, all: Site[], g: Ground): Fill | null {
  const S = sinkOf(q.o); if (!S) return null; const w = q.o.d.w, l = q.o.d.l, low = (x: number, y: number) => g.sample(g.fine ?? g.h, x, y, g.fine ? g.n2 : g.n, g.fine ? g.cell2 : g.cell), up = (u: number, v: number) => { const cu = Math.max(-w / 2, Math.min(w / 2, u)), cv = Math.max(-l / 2, Math.min(l / 2, v)), d = Math.hypot(u - cu, v - cv); return sinkAt(S, cu, cv, w, l) * (1 - smooth((d - 40) / S.run)) }
  const lines = (k: 0 | 1) => { const E = q.B.flatMap(b => [b[k], b[k + 2]]), h = (k ? l : w) / 2; return net([...E, -h, h, -h - 40, h + 40, -h - 40 - S.run, h + 40 + S.run], 56) }, U = lines(0), V = lines(1)
  const W = (u: number, v: number): XY => [q.o.p[0] + u * q.c - v * q.s, q.o.p[1] + u * q.s + v * q.c], H = (u: number, v: number) => { const [x, y] = W(u, v), z = low(x, y), a = up(u, v); return a < .5 ? z - 3 : z + a }
  const on = (i: number, j: number) => { if (Math.max(up(U[i], V[j]), up(U[i + 1], V[j]), up(U[i], V[j + 1]), up(U[i + 1], V[j + 1])) < .5) return false; const [x, y] = W((U[i] + U[i + 1]) / 2, (V[j] + V[j + 1]) / 2); return !all.some(a => within(a, x, y)) }
  const P = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => W(U[a ? U.length - 1 : 0], V[b ? V.length - 1 : 0]))
  return { box: [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))], at: (x, y) => { if (all.some(a => within(a, x, y, -1))) return null; const [u, v] = local(q, x, y), a = up(u, v); return a < .5 ? null : low(x, y) + a }, mesh: pieces(U.length - 1, V.length - 1, on, (i, j) => { const [x, y] = W(U[i], V[j]); return [x, y, H(U[i], V[j])] }) }
}
export function fillsOf(p: Project, g: Ground, full: Float64Array | null, foot?: Footprint): Fill[] {
  const live = p.objs.filter(o => !o.hidden), near = live.filter(keepsEarth), walls = live.filter(o => bankOf(o) > 0), sunk = live.filter(o => sinkOf(o)); if (!walls.length && !sunk.length && (!near.length || !full)) return []
  const all = live.filter(o => o.t === 'house' || o.t === 'building').map(o => siteOf(o, foot)).filter((q): q is Site => !!q)
  return [...(full ? all.filter(q => keepsEarth(q.o)).map(q => siteFill(q, all, full, g)) : []), ...all.map(q => sinkFill(q, all, g)), ...walls.map(o => wallFill(o, g, all))].filter((q): q is Fill => !!q)
}
/** the same look as the ground under it: its base and everything painted there */
export function fillPatches(p: Project, g: Ground): Patch[] {
  const T = p.terrain, out: Patch[] = []
  for (const f of g.fills) for (const m of f.mesh) {
    const face = !!(m as any).face, lay = (sh: string, lift: number, al: (x: number, y: number) => number) => { let any = al === ALL; const rows = m.map(r => r.map(([x, y, z]) => { const a = Math.round(al(x, y)); if (a > 4) any = true; return [x, y, z + lift, face ? (x + y) / 256 : x / 256, face ? -z / 256 : -y / 256, 255, 255, 255, a] as PVert })); if (any) { const q = new Patch(sh, rows, 8); out.push(face ? q : q.up()) } }
    lay(T.paint[0], .4, ALL); if (!face) T.paint.slice(1).forEach((sh, l) => { if (T.w[l]) lay(sh, .9 + l * .25, (x, y) => g.sample(T.w[l], x, y)) })
  }
  return out
}
const ALL = () => 255
