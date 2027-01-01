/** Earth that stands high right against a wall or a house. The net of the ground is too coarse for it (its points lie
 *  128 apart), so the ground itself stays low there and a finer piece of earth is laid on top, up to the face of the wall. */
import { Patch } from './mapfile.ts'
import type { PVert } from './mapfile.ts'
import type { Obj, Project } from './schema.ts'
import { LINES } from './schema.ts'
import { sinkAt, sinkOf } from './skin.ts'
import { liftOf } from './legs.ts'
import { digGround } from './groundcut.ts'
import type { Dig } from './groundcut.ts'
import { dip, gapFn, gapLines, gapReach, gapsOf, heldSide } from './earthgap.ts'
import type { Gap } from './earthgap.ts'
import { distToLine, houseRects, linePts } from './world.ts'
import type { Footprint, Ground } from './world.ts'
import type { XY } from './lines.ts'

type Box = [number, number, number, number]
export interface Fill { box: Box; at(x: number, y: number): number | null; /** the same without the openings behind broken places */ was?(x: number, y: number): number | null; /** pieces to draw, each point with its height */ mesh: [number, number, number][][][] }
/** how far from a house its site reaches into the ground net */
export const REACH = 384
const smooth = (t: number) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q) }
/** is the raised earth to stay up to the walls of this house? Maps of older versions have no answer: there the site is levelled as before */
export const keepsEarth = (o: Obj) => (o.t === 'house' || o.t === 'building') && o.d.earth === 'near' && !liftOf(o)
/** is a pit to stay right beside this house? */
export const keepsPit = (o: Obj) => (o.t === 'house' || o.t === 'building') && o.d.hollow === 'near' && !liftOf(o)
/** height of the earth behind a wall */
export const bankOf = (o: Obj) => o.t === 'wall' && LINES[o.d.line]?.group === 'wall' ? Math.max(0, +(o.d.bankh ?? 0) || 0) : 0

/** houses beside which earth was just raised by hand: it is to stay there */
export function leanOn(p: Project, at: number[], r: number, foot?: Footprint): string[] {
  return besideOf(p, at, r, foot).filter(o => !keepsEarth(o)).map(o => o.id)
}
/** the same for a pit that was just dug */
export const digBy = (p: Project, at: number[], r: number, foot?: Footprint): string[] => besideOf(p, at, r, foot).filter(o => !keepsPit(o)).map(o => o.id)
function besideOf(p: Project, at: number[], r: number, foot?: Footprint): Obj[] {
  return p.objs.filter(o => (o.t === 'house' || o.t === 'building') && !o.hidden && !o.locked && !liftOf(o)).filter(o => { const q = siteOf(o, foot); if (!q || within(q, at[0], at[1])) return false; const [u, v] = local(q, at[0], at[1]); return Math.min(...q.B.map(b => Math.hypot(Math.max(b[0] - u, 0, u - b[2]), Math.max(b[1] - v, 0, v - b[3])))) < r * .6 + 200 })
}
export interface Site { o: Obj; B: Box[]; c: number; s: number }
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
/** A house at the edge of a pit: the ground net falls away under its walls, so inside them a level sheet is laid. */
function padFill(q: Site, g: Ground): Fill | null {
  const z = g.sites.get(q.o.id), low = lowOf(g); if (z === undefined || !keepsPit(q.o)) return null
  const U = net(q.B.flatMap(b => [b[0], b[2]]), 64), V = net(q.B.flatMap(b => [b[1], b[3]]), 64), W = (i: number, j: number): XY => [q.o.p[0] + U[i] * q.c - V[j] * q.s, q.o.p[1] + U[i] * q.s + V[j] * q.c], dn = U.map((_, i) => V.map((_, j) => z - low(...W(i, j))))
  const inB = (i: number, j: number) => { const u = (U[i] + U[i + 1]) / 2, v = (V[j] + V[j + 1]) / 2; return q.B.some(b => u > b[0] && u < b[2] && v > b[1] && v < b[3]) }, on = (i: number, j: number) => inB(i, j) && Math.max(dn[i][j], dn[i + 1][j], dn[i][j + 1], dn[i + 1][j + 1]) > .5
  if (!U.some((_, i) => i + 1 < U.length && V.some((_, j) => j + 1 < V.length && on(i, j)))) return null
  const P = [[0, 0], [0, V.length - 1], [U.length - 1, 0], [U.length - 1, V.length - 1]].map(([i, j]) => W(i, j)), box: Box = [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]
  return { box, at: (x, y) => within(q, x, y, -.01) ? z : null, mesh: pieces(U.length - 1, V.length - 1, on, (i, j) => { const [x, y] = W(i, j); return [x, y, z] }) }
}
/** the sides of houses under which the ground falls away: from where to where (in the house), and how far down */
export function bareSides(objs: Obj[], g: Ground, foot?: Footprint): { q: Site; b: Box; z: number; low: number }[] {
  const low = lowOf(g); return objs.filter(o => !o.hidden && keepsPit(o) && g.sites.has(o.id)).flatMap(o => { const q = siteOf(o, foot), z = g.sites.get(o.id)!; if (!q) return []
    return q.B.flatMap(b => ([[b[0], b[1], b[2], b[1] + 6], [b[0], b[3] - 6, b[2], b[3]], [b[0], b[1] + 6, b[0] + 6, b[3] - 6], [b[2] - 6, b[1] + 6, b[2], b[3] - 6]] as Box[]).flatMap(e => {
      let m = 1e9; const n = Math.ceil(Math.max(e[2] - e[0], e[3] - e[1]) / 24); for (let i = 0; i <= n; i++) for (const w of [0, 1]) { const long = e[2] - e[0] > e[3] - e[1], u = long ? e[0] + (e[2] - e[0]) * i / n : w ? e[2] : e[0], v = long ? w ? e[3] : e[1] : e[1] + (e[3] - e[1]) * i / n; if (q.B.some(r => r !== b && u > r[0] + 1 && u < r[2] - 1 && v > r[1] + 1 && v < r[3] - 1)) continue; m = Math.min(m, low(q.o.p[0] + u * q.c - v * q.s, q.o.p[1] + u * q.s + v * q.c)) }
      return m < z - 1 ? [{ q, b: e, z, low: m }] : [] })) })
}
type P3 = [number, number, number]
/** A net over a place whose edges follow the given lines exactly: points close to a line are moved onto it, and what lies on the wrong side
 *  is left away. No gap at a corner and nothing that comes out on the other side of a wall. */
function weave(box: Box, step: number, half: number, L: [XY, XY][], C: XY[], inside: (x: number, y: number) => boolean, z: (x: number, y: number) => number): P3[][][] {
  const G = (v: number, up: boolean) => (up ? Math.ceil : Math.floor)((v + half) / step), i0 = G(box[0], false), j0 = G(box[1], false), nx = G(box[2], true) - i0 + 1, ny = G(box[3], true) - j0 + 1, X = (i: number) => (i + i0) * step - half, Y = (j: number) => (j + j0) * step - half
  const pos: XY[] = [], best = new Float64Array(nx * ny).fill(1e9), moved = new Uint8Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) pos.push([X(i), Y(j)])
  for (const c of C) { const i = Math.round((c[0] + half) / step) - i0, j = Math.round((c[1] + half) / step) - j0; if (i < 0 || j < 0 || i >= nx || j >= ny) continue; const k = j * nx + i, d = Math.hypot(c[0] - X(i), c[1] - Y(j)); if (moved[k] && d >= -best[k]) continue; pos[k] = c; best[k] = -d - 1e-6; moved[k] = 1 }
  for (const [a, b] of L) {
    const dx = b[0] - a[0], dy = b[1] - a[1], I0 = Math.max(0, G(Math.min(a[0], b[0]), false) - i0 - 1), I1 = Math.min(nx - 1, G(Math.max(a[0], b[0]), true) - i0 + 1), J0 = Math.max(0, G(Math.min(a[1], b[1]), false) - j0 - 1), J1 = Math.min(ny - 1, G(Math.max(a[1], b[1]), true) - j0 + 1)
    for (let j = J0; j <= J1; j++) for (let i = I0; i <= I1; i++) for (const [ui, uj, vi, vj] of [[i, j, i + 1, j], [i, j, i, j + 1], [i + 1, j, i, j + 1]]) {
      if (ui >= nx || uj >= ny || vi >= nx || vj >= ny) continue; const x = X(ui), y = Y(uj), ex = X(vi) - x, ey = Y(vj) - y, det = ex * dy - ey * dx; if (Math.abs(det) < 1e-9) continue
      const t = ((a[0] - x) * dy - (a[1] - y) * dx) / det, q = ((a[0] - x) * ey - (a[1] - y) * ex) / det; if (t < 0 || t > 1 || q < -1e-6 || q > 1 + 1e-6) continue
      const near = t <= .5, k = near ? uj * nx + ui : vj * nx + vi, d = (near ? t : 1 - t) * Math.hypot(ex, ey); if (best[k] < 0 || d >= best[k]) continue; best[k] = d; moved[k] = 1; pos[k] = [x + ex * t, y + ey * t]
    }
  }
  const zs = pos.map(q => z(q[0], q[1])), V = (k: number): P3 => [pos[k][0], pos[k][1], zs[k]], tri = (a: number, b: number, c: number) => { const [A, B, D] = [pos[a], pos[b], pos[c]]; return Math.abs((B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0])) > 2 && inside((A[0] + B[0] + D[0]) / 3, (A[1] + B[1] + D[1]) / 3) }
  const whole = new Uint8Array(nx * ny), out: P3[][][] = []
  for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) { const k = j * nx + i, q = [k, k + 1, k + nx, k + nx + 1], a = tri(q[0], q[1], q[2]), b = tri(q[3], q[2], q[1]); if (a && b && q.every(v => !moved[v])) { whole[k] = 1; continue } if (a) out.push([[V(q[0]), V(q[2])], [V(q[1]), V(q[2])]]); if (b) out.push([[V(q[3]), V(q[1])], [V(q[2]), V(q[1])]]) }
  return [...pieces(nx - 1, ny - 1, (i, j) => !!whole[j * nx + i], (i, j) => V(j * nx + i)), ...out]
}
/** which side of a line a place is on (1: left), the nearest place on the line, how far along, and whether it lies beyond an end */
function seen(x: number, y: number, P: XY[], S: number[], loop: boolean) {
  const [d, i, t] = distToLine(x, y, P), n = P.length - 1, N = (k: number): XY => { const a = P[k], b = P[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }, a = P[i], b = P[i + 1], f: XY = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; let m = N(i), end = 0
  if (t <= 1e-9) { if (i > 0 || loop) { const q = N(i > 0 ? i - 1 : n - 1); m = [m[0] + q[0], m[1] + q[1]] } else if ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1]) < -1e-6) end = -1 }
  else if (t >= 1 - 1e-9) { if (i < n - 1 || loop) { const q = N(i < n - 1 ? i + 1 : 0); m = [m[0] + q[0], m[1] + q[1]] } else if ((x - b[0]) * (b[0] - a[0]) + (y - b[1]) * (b[1] - a[1]) > 1e-6) end = 1 }
  return { d, f, s: S[i] + (S[i + 1] - S[i]) * t, side: (x - f[0]) * m[0] + (y - f[1]) * m[1] >= 0 ? 1 : -1, end }
}
const lengths = (P: XY[]) => { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return S }
const same = (a: XY, b: XY, e = 1) => Math.hypot(a[0] - b[0], a[1] - b[1]) < e
const rounded = (o: Obj): { P: XY[]; loop: boolean } => { let P = linePts(o); const shut = P.length > 1 && same(P[0], P[P.length - 1]), loop = shut || !!o.d.closed && P.length > 2; if (loop && !shut) P = [...P, P[0]]; return { P, loop } }
/** the land without the earth against walls */
export const landUnder = (g: Ground) => lowOf(g)
const lowOf = (g: Ground) => (x: number, y: number) => g.sample(g.fine ?? g.h, x, y, g.fine ? g.n2 : g.n, g.fine ? g.cell2 : g.cell)
/** the walls of the houses near a place, as lines */
const outlines = (sites: Site[], box: Box) => { const L: [XY, XY][] = [], C: XY[] = []; for (const q of sites) for (const b of q.B) { const K = ([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]] as XY[]).map(([u, v]): XY => [q.o.p[0] + u * q.c - v * q.s, q.o.p[1] + u * q.s + v * q.c]); if (K.every(k => k[0] < box[0]) || K.every(k => k[0] > box[2]) || K.every(k => k[1] < box[1]) || K.every(k => k[1] > box[3])) continue; C.push(...K); K.forEach((k, i) => L.push([k, K[(i + 1) % 4]])) } return { L, C } }
const stepFor = (g: Ground, b: Box) => { const a = (b[2] - b[0]) * (b[3] - b[1]); let s = g.cell / 4; while (a / (s * s) > 16000 && s < g.cell) s *= 2; return s }
/** the cut face of the earth towards the wall: seen through a fence, and above a low wall */
function cutFace(P: XY[], S: number[], side: (s: number) => number, low: (x: number, y: number) => number, top: (x: number, y: number, s: number) => number, also: number[] = []) {
  const out: P3[][][] = [], K = net([...S, ...also.filter(s => s > 1 && s < S[S.length - 1] - 1)], 64), at = (s: number): XY => { let i = 0; while (i + 2 < P.length && s > S[i + 1] + .01) i++; const t = (s - S[i]) / (S[i + 1] - S[i] || 1); return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t] }
  for (let i = 0; i + 1 < K.length;) { const w = side((K[i] + K[i + 1]) / 2); let e = i + 1; while (e + 1 < K.length && e - i < 8 && side((K[e] + K[e + 1]) / 2) === w) e++; if (w) { const r = K.slice(i, e + 1).map((s): P3[] => { const [x, y] = at(s), l = low(x, y), t = top(x, y, s); return [[x, y, Math.min(t, l) - 8], [x, y, t]] }); if (r.some(q => q[1][2] > q[0][2] + 10)) out.push(Object.assign(w > 0 ? r : r.reverse(), { face: true })) } i = e }
  return out
}
/** how far the side of such a block leans out */
export const bankRun = (d: Obj['d'], H: number) => d.bankform ? Math.max(16, +(d.bankedge ?? Math.round(H * (d.bankform === 'square' ? .3 : .7)))) : Math.max(32, +(d.bankrun ?? 256))
/** Earth like a block: how far a place is from its outer edge. `held` ends stand against something, there the block just stops */
function block(P: XY[], S: number[], loop: boolean, side: number, R: number, free: [boolean, boolean], rr: number, sharp: boolean, /** it goes on round the corner, into the next wall: a point further along that one */ on: [XY | undefined, XY | undefined] = [undefined, undefined]) {
  const n = P.length - 1, len = S[n], D = P.slice(1).map((b, i): XY => { const a = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }), perp = (k: number, x: number, y: number) => ((x - P[k][0]) * -D[k][1] + (y - P[k][1]) * D[k][0]) * side
  const round = (u: number, v: number) => u < rr && v < rr ? rr - Math.hypot(rr - u, rr - v) : Math.min(u, v)
  /** the nearest edge as seen from every stretch of the wall; the best of them counts */
  const edge = (x: number, y: number): [number, XY] => { let best = -1e9, f: XY = P[0]; for (let k = 0; k < n; k++) {
    const s = (x - P[k][0]) * D[k][0] + (y - P[k][1]) * D[k][1], L = S[k + 1] - S[k], out = s < 0 ? -1 : s > L ? 1 : 0, nb = !out ? -1 : loop ? (k + out + n) % n : k + out < 0 || k + out >= n ? -1 : k + out, c = Math.max(0, Math.min(L, s)); if (out && nb < 0 && !(out < 0 ? on[0] : on[1])) continue
    let d = Math.abs(perp(k, x, y)); const far = out && nb < 0 ? (out < 0 ? on[0] : on[1])! : null, e0 = out < 0 ? P[0] : P[n]; if (out) d = sharp ? Math.max(d, far ? Math.abs((x - e0[0]) * (far[1] - e0[1]) - (y - e0[1]) * (far[0] - e0[0])) / (Math.hypot(far[0] - e0[0], far[1] - e0[1]) || 1) : Math.abs(perp(nb, x, y))) : Math.hypot(d, s - c); const a = S[k] + c, u = R - d, v = Math.min(free[0] ? a : 1e9, free[1] ? len - a : 1e9), e = sharp ? Math.min(u, v) : round(u, v); if (e > best) { best = e; f = [P[k][0] + D[k][0] * c, P[k][1] + D[k][1] * c] } }
    return [best, f] }
  /** the line that keeps `e` away from the outer edge */
  const line = (e: number): XY[] => {
    const at = (k: number, s: number, d: number): XY => [P[k][0] + D[k][0] * s - D[k][1] * side * d, P[k][1] + D[k][1] * s + D[k][0] * side * d], d = R - e, o: XY[] = [], arc = (k: number, end: boolean) => { const L = S[k + 1] - S[k], q = Math.max(0, rr - e), m = sharp || q < 8 ? 0 : 5; return Array.from({ length: m + 1 }, (_, i): XY => { const w = m ? i / m * Math.PI / 2 : Math.PI / 4, v = m ? rr - q * Math.cos(w) : e, u = m ? rr - q * Math.sin(w) : e; return at(k, end ? L - v : v, R - u) }) }
    if (!loop) { if (free[0]) { o.push(at(0, e, 0)); o.push(...arc(0, false)) } else o.push(at(0, 0, 0), at(0, 0, d)) }
    for (let k = loop ? 0 : 1; k < n; k++) { const j = (k - 1 + n) % n, cr = D[j][0] * D[k][1] - D[j][1] * D[k][0], co = D[j][0] * D[k][0] + D[j][1] * D[k][1]; if (sharp || cr * side > 0 || Math.abs(cr) < .05) { const m = Math.min(4, 1 / Math.max(.2, Math.sqrt((1 + co) / 2))), nx = -D[j][1] - D[k][1], ny = D[j][0] + D[k][0], l = Math.hypot(nx, ny) || 1; o.push([P[k][0] + nx / l * side * d * m, P[k][1] + ny / l * side * d * m]) } else { const a0 = Math.atan2(D[j][0] * side, -D[j][1] * side), t = Math.atan2(cr, co), m = Math.max(2, Math.ceil(Math.abs(t) / .3)); for (let i = 0; i <= m; i++) o.push([P[k][0] + Math.cos(a0 + t * i / m) * d, P[k][1] + Math.sin(a0 + t * i / m) * d]) } }
    if (loop) { if (o.length) o.push(o[0]) } else if (free[1]) { o.push(...arc(n - 1, true).reverse(), at(n - 1, S[n] - S[n - 1] - e, 0)) } else o.push(at(n - 1, S[n] - S[n - 1], d), at(n - 1, S[n] - S[n - 1], 0))
    return o }
  return { edge, line }
}
/** Earth behind a wall: level at first, then a slope down to the land. It runs out before a free end, and goes right up to a house or another wall */
export function wallFill(o: Obj, g: Ground, sites: Site[] = [], walls: Obj[] = [], gaps: Gap[] = []): Fill | null {
  const H = bankOf(o), { P, loop } = rounded(o); if (!H || P.length < 2) return null
  const side = o.d.bankside === 'right' ? -1 : 1, w = +(o.d.bankw ?? 160), run = bankRun(o.d, H), R = w + run, S = lengths(P), len = S[S.length - 1], tap = Math.min(len / 2, Math.max(64, H * 1.25)), low = lowOf(g)
  const ease = gapFn(gaps, low), marks = gaps.flatMap(q => { const m = seen(q.x, q.y, P, S, loop).s; return [-1, 1].flatMap(k => [0, .2, .4, .6, .8, 1].map(t => m + k * (q.half + q.run * t))) })
  // a part that was taken out of this wall and has no earth: the slope runs out before it, unless it stands in the way
  const bare = (q: Obj, e: XY) => { if (!o.d.kin || q.d.kin !== o.d.kin || bankOf(q)) return false; const L = linePts(q), a = same(L[0], e, 40) ? L[1] : L[L.length - 2], own = same(P[0], e) ? P[1] : P[P.length - 2], f = same(P[0], e) ? 1 : -1, l = Math.hypot(a[0] - e[0], a[1] - e[1]) || 1, m = Math.hypot(own[0] - e[0], own[1] - e[1]) || 1; return (-(own[1] - e[1]) / m * f * (a[0] - e[0]) / l + (own[0] - e[0]) / m * f * (a[1] - e[1]) / l) * side < .3 }
  const held = (e: XY) => sites.some(q => within(q, e[0], e[1], -40)) || walls.some(q => q.id !== o.id && distToLine(e[0], e[1], linePts(q))[0] < 40 && !bare(q, e)), ends = loop ? [true, true] : [held(P[0]), held(P[P.length - 1])]
  const up = (s: number) => Math.min(ends[0] ? 1 : smooth(s / tap), ends[1] ? 1 : smooth((len - s) / tap)), top0 = (x: number, y: number) => { // every stretch of the wall counts, so nothing jumps half way between two of them
    let z = -1e9; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], dx = P[i + 1][0] - a[0], dy = P[i + 1][1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), X = a[0] + dx * t, Y = a[1] + dy * t, d = Math.hypot(x - X, y - Y); if (d < R) z = Math.max(z, low(X, Y) + H * up(S[i] + (S[i + 1] - S[i]) * t) * (d <= w ? 1 : 1 - smooth((d - w) / run))) }
    return z }, top = (x: number, y: number) => ease(x, y, top0(x, y))
  // walls that were one wall share the earth at their corner: each has its part, and the wedge between two of them belongs to one
  const kin = o.d.kin ? walls.filter(q => q.id !== o.id && q.d.kin === o.d.kin && bankOf(q) > 0).map(q => { const r = rounded(q), h = bankOf(q); return { id: q.id, P: r.P, S: lengths(r.P), side: q.d.bankside === 'right' ? -1 : 1, R: +(q.d.bankw ?? 160) + bankRun(q.d, h) } }).filter(q => q.P.length > 1).map(q => ({ ...q, at: [P[0], P[P.length - 1]].map(e => same(q.P[0], e) || same(q.P[q.P.length - 1], e)) })).filter(q => q.at[0] || q.at[1]) : []
  const mine = (x: number, y: number, q: ReturnType<typeof seen>) => { if (q.end) { const k = kin.find(k => k.at[q.end < 0 ? 0 : 1]); return !!k && o.id < k.id && !!seen(x, y, k.P, k.S, false).end } return !kin.some(k => { const w = seen(x, y, k.P, k.S, false); return !w.end && w.side === k.side && w.d <= k.R && w.d < q.d - 1e-6 }) }
  const corners = kin.flatMap(k => [[0, 1], [k.P.length - 1, k.P.length - 2]].filter(([e]) => same(k.P[e], P[0]) || same(k.P[e], P[P.length - 1])).map(([e, i]): [XY, XY] => { const a = k.P[Math.min(e, i)], b = k.P[Math.max(e, i)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [k.P[e], [k.P[e][0] - (b[1] - a[1]) / l * side * R, k.P[e][1] + (b[0] - a[0]) / l * side * R]] }))
  const inside = (x: number, y: number) => { const q = seen(x, y, P, S, loop); return q.d <= R && q.side === side && mine(x, y, q) && !sites.some(b => within(b, x, y)) }
  if (o.d.bankform) {
    const sharp = o.d.bankform === 'square', M = sharp ? R * 1.5 : R, free: [boolean, boolean] = [!ends[0], !ends[1]], B = block(P, S, loop, side, R, free, sharp ? 0 : Math.min(len / 2, Math.max(run + 24, Math.min(200, R * .6))), sharp, [0, 1].map(i => { const k = kin.find(k => k.at[i]); return k && (same(k.P[0], i ? P[P.length - 1] : P[0]) ? k.P[1] : k.P[k.P.length - 2]) }) as [XY | undefined, XY | undefined]), rise = (e: number) => sharp ? Math.max(0, Math.min(1, e / run)) : smooth(e / run)
    const top1 = (x: number, y: number) => { const [e, f] = B.edge(x, y); return e <= 0 ? -1e9 : low(f[0], f[1]) + H * rise(e) }, top2 = (x: number, y: number) => ease(x, y, top1(x, y)), in2 = (x: number, y: number) => { const q = seen(x, y, P, S, loop); return q.side === side && mine(x, y, q) && B.edge(x, y)[0] > 0 && !sites.some(b => within(b, x, y)) }
    const bx: Box = [Math.min(...P.map(q => q[0])) - M, Math.min(...P.map(q => q[1])) - M, Math.max(...P.map(q => q[0])) + M, Math.max(...P.map(q => q[1])) + M], hs = outlines(sites, bx), rim = B.line(0), upper = B.line(run), seg = (l: XY[]) => l.slice(1).map((q, i): [XY, XY] => [l[i], q]), step = Math.max(16, Math.min(stepFor(g, bx), run > 40 ? 32 : 16)), a2 = (bx[2] - bx[0]) * (bx[3] - bx[1]), st = a2 / (step * step) > 30000 ? stepFor(g, bx) : step
    const mesh = weave(bx, st, g.half, [...seg(P), ...seg(upper), ...seg(rim), ...gapLines(gaps, M), ...corners, ...hs.L], [...P, ...upper, ...rim, ...hs.C], in2, (x, y) => { const t = top2(x, y), l = low(x, y); return t > l + .5 ? t : l - dip(gaps, x, y) })
    mesh.push(...cutFace(P, S, () => side, low, (x, y, s) => ease(x, y, low(x, y) + H * rise(Math.min(free[0] ? s : 1e9, free[1] ? len - s : 1e9))), marks))
    return { box: bx, mesh, ...(gaps.length ? { was: (x: number, y: number) => seen(x, y, P, S, loop).d < .5 || !in2(x, y) ? null : top1(x, y) } : {}), at: (x, y) => seen(x, y, P, S, loop).d < .5 || !in2(x, y) ? null : top2(x, y) }
  }
  const box: Box = [Math.min(...P.map(q => q[0])) - R, Math.min(...P.map(q => q[1])) - R, Math.max(...P.map(q => q[0])) + R, Math.max(...P.map(q => q[1])) + R], house = outlines(sites, box), L: [XY, XY][] = [...P.slice(1).map((q, i): [XY, XY] => [P[i], q]), ...gapLines(gaps, R), ...corners, ...house.L]
  if (!loop) for (const [e, i] of [[0, 0], [P.length - 1, P.length - 2]]) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; L.push([P[e], [P[e][0] - (b[1] - a[1]) / l * side * R, P[e][1] + (b[0] - a[0]) / l * side * R]]) }
  const mesh = weave(box, stepFor(g, box), g.half, L, [...P, ...house.C], (x, y) => inside(x, y) && top(x, y) > low(x, y) + .5, (x, y) => { const t = top(x, y), l = low(x, y); return t > l + .5 ? t : l - dip(gaps, x, y) })
  mesh.push(...cutFace(P, S, () => side, low, (x, y, s) => ease(x, y, low(x, y) + H * up(s)), marks))
  return { box, mesh, ...(gaps.length ? { was: (x: number, y: number) => seen(x, y, P, S, loop).d < .5 || !inside(x, y) ? null : top0(x, y) } : {}), at: (x, y) => { const q = seen(x, y, P, S, loop); return q.d < .5 || !inside(x, y) ? null : top(x, y) } }
}

// ---- earth raised by hand beside a wall
/** does this wall hold back the earth that was raised on one side of it? */
export const holdsEarth = (o: Obj) => o.t === 'wall' && !!o.d.hold && LINES[o.d.line]?.group === 'wall'
/** walls beside which the brush works */
export function wallsAt(p: Project, at: number[], r: number): string[] { return p.objs.filter(o => o.t === 'wall' && !o.hidden && LINES[o.d.line]?.group === 'wall' && !o.d.hold).filter(o => { const { P } = rounded(o); return P.length > 1 && distToLine(at[0], at[1], P)[0] < r + 40 }).map(o => o.id) }
/** the brush does not reach through a wall: is there one between its middle and this place? */
export function wallBetween(p: Project, ids?: string[], near?: [number, number, number]): (a: number[], x: number, y: number) => boolean {
  const L = p.objs.filter(o => !o.hidden && (holdsEarth(o) || !!ids?.includes(o.id))).flatMap(o => { const { P } = rounded(o); return P.slice(1).map((q, i): [XY, XY] => [P[i], q]) }).filter(q => !near || distToLine(near[0], near[1], q)[0] < near[2])
  return (m, x, y) => L.some(([a, b]) => { const f = (p: number[], q: number[], x: number, y: number) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]); return f(a, b, m[0], m[1]) > 0 !== f(a, b, x, y) > 0 && f(m, [x, y], a[0], a[1]) > 0 !== f(m, [x, y], b[0], b[1]) > 0 })
}
export interface Held { P: XY[]; S: number[]; loop: boolean; h: number; /** the ground as seen from the high side */ hi: Float64Array; /** which side is high, every 32 along */ up: Int8Array; box: Box }
/** Walls that end at each other are one wall. Beside it the net of the ground goes down to the low side; the high side is laid on top of it later */
export function holdBack(p: Project, g: Ground, full: Float64Array | null): Held[] {
  const W = p.objs.filter(o => !o.hidden && holdsEarth(o)).map(o => ({ ...rounded(o), h: +(o.d.h ?? 48) })).filter(q => q.P.length > 1), chains: typeof W = []
  while (W.length) { const c = W.pop()!; for (let again = !c.loop; again;) { again = false; for (let i = 0; i < W.length; i++) { const q = W[i]; if (q.loop) continue; const [a, b, x, y] = [c.P[0], c.P[c.P.length - 1], q.P[0], q.P[q.P.length - 1]], e = 40; if (same(b, x, e)) c.P = [...c.P, ...q.P]; else if (same(b, y, e)) c.P = [...c.P, ...[...q.P].reverse()]; else if (same(a, y, e)) c.P = [...q.P, ...c.P]; else if (same(a, x, e)) c.P = [...[...q.P].reverse(), ...c.P]; else continue; c.h = Math.max(c.h, q.h); W.splice(i, 1); again = true; break } } c.P = c.P.filter((q, i) => !i || !same(q, c.P[i - 1], .5)); if (!c.loop && c.P.length > 3 && same(c.P[0], c.P[c.P.length - 1], 40)) { c.loop = true; if (!same(c.P[0], c.P[c.P.length - 1], .5)) c.P.push(c.P[0]) } if (c.P.length > 1) chains.push(c) }
  if (!chains.length) return []
  const n = g.n, c = g.cell, was = Float64Array.from(g.h), out: Held[] = [], X = (k: number) => k * c - g.half
  for (const { P, loop, h } of chains) {
    const S = lengths(P), len = S[S.length - 1], hi = Float64Array.from(was), gi = (v: number) => Math.max(0, Math.min(n - 1, Math.round((v + g.half) / c))), R = c * 2.3, side = new Map<number, ReturnType<typeof seen>>(), S0 = (k: number) => { let q = side.get(k); if (!q) side.set(k, q = seen(X(k % n), X(Math.floor(k / n)), P, S, loop)); return q }
    // mean height of the points on one side of a place on the wall
    const mean = (x: number, y: number, w: number) => { let s = 0, m = 0; for (let j = gi(y - R); j <= gi(y + R); j++) for (let i = gi(x - R); i <= gi(x + R); i++) { const d = Math.hypot(X(i) - x, X(j) - y), k = j * n + i; if (d > R) continue; const q = S0(k); if (q.side !== w || q.d < 1) continue; const v = 1 / (d + 30) ** 2; s += was[k] * v; m += v } return m ? s / m : null }
    const cut = new Set<number>(); for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let q = 0; q <= m; q++) { const u = Math.floor((a[0] + (b[0] - a[0]) * q / m + g.half) / c), v = Math.floor((a[1] + (b[1] - a[1]) * q / m + g.half) / c); if (u >= 0 && v >= 0 && u < n - 1 && v < n - 1) for (const k of [v * n + u, v * n + u + 1, (v + 1) * n + u, (v + 1) * n + u + 1]) cut.add(k) } }
    const up = new Int8Array(Math.floor(len / 32) + 1); let any = false; for (let k = 0; k < up.length; k++) { let i = 0; const s = Math.min(len, k * 32 + 16); while (i + 2 < P.length && s > S[i + 1]) i++; const t = (s - S[i]) / (S[i + 1] - S[i] || 1), x = P[i][0] + (P[i + 1][0] - P[i][0]) * t, y = P[i][1] + (P[i + 1][1] - P[i][1]) * t, a = mean(x, y, 1), b = mean(x, y, -1); if (a !== null && b !== null && Math.abs(a - b) > 5) { up[k] = a > b ? 1 : -1; any = true } } if (!any) continue
    let box: Box = [1e9, 1e9, -1e9, -1e9]
    for (const k of cut) { const q = S0(k), u = up[Math.min(up.length - 1, Math.floor(q.s / 32))]; if (!u || q.end) continue; const m = mean(q.f[0], q.f[1], -q.side); if (m === null) continue; const e = loop ? 1 : smooth(Math.min(q.s, len - q.s) / 96), z = was[k] + (m - was[k]) * e
      if (q.side === u) { if (z < g.h[k]) { if (full) full[k] += z - g.h[k]; g.h[k] = z } } else hi[k] = Math.max(was[k], z); const x = X(k % n), y = X(Math.floor(k / n)); box = [Math.min(box[0], x - c), Math.min(box[1], y - c), Math.max(box[2], x + c), Math.max(box[3], y + c)] }
    if (box[0] < box[2]) out.push({ P, S, loop, h, hi, up, box })
  }
  return out
}
function heldFill(q: Held, g: Ground, sites: Site[], gaps: Gap[] = []): Fill {
  const { P, S, loop, box } = q, low = lowOf(g), ease = gapFn(gaps, low), marks = gaps.flatMap(q => { const m = seen(q.x, q.y, P, S, loop).s; return [-1, 1].flatMap(k => [0, .2, .4, .6, .8, 1].map(t => m + k * (q.half + q.run * t))) }), sideAt = (s: number) => q.up[Math.max(0, Math.min(q.up.length - 1, Math.floor(s / 32)))]
  // beyond its free ends the line of the wall goes on, so the earth has a straight edge there too
  const ends = loop ? [] : ([[P[0], P[1]], [P[P.length - 1], P[P.length - 2]]] as [XY, XY][]).map(([a, b]): [XY, XY] => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a, [a[0] + (a[0] - b[0]) / l * g.cell * 3, a[1] + (a[1] - b[1]) / l * g.cell * 3]] })
  // not higher than the wall right at the wall, and rising from there
  const top0 = (x: number, y: number) => { const v = seen(x, y, P, S, loop); return Math.min(g.sample(q.hi, x, y), low(v.f[0], v.f[1]) + q.h + v.d) }, top = (x: number, y: number) => ease(x, y, top0(x, y)), inside = (x: number, y: number) => { const v = seen(x, y, P, S, loop); return v.side === sideAt(v.s) && !sites.some(b => within(b, x, y)) }, house = outlines(sites, box)
  const mesh = weave(box, stepFor(g, box), g.half, [...P.slice(1).map((v, i): [XY, XY] => [P[i], v]), ...ends, ...gapLines(gaps, g.cell * 3), ...house.L], [...P, ...house.C], (x, y) => inside(x, y) && top(x, y) > low(x, y) + .5, (x, y) => { const t = top(x, y), l = low(x, y); return t > l + .5 ? t : l - dip(gaps, x, y) })
  mesh.push(...cutFace(P, S, sideAt, low, (x, y) => Math.max(low(x, y), top(x, y)), marks))
  return { box, mesh, ...(gaps.length ? { was: (x: number, y: number) => seen(x, y, P, S, loop).d < .5 || !inside(x, y) ? null : top0(x, y) } : {}), at: (x, y) => seen(x, y, P, S, loop).d < .5 || !inside(x, y) ? null : top(x, y) }
}
/** what the earth behind this wall would look like on one side, before it is put there */
export const wallAhead = (p: Project, g: Ground, o: Obj, side: 'left' | 'right', foot?: Footprint, w?: number) => wallFill({ ...o, d: { ...o.d, bankh: bankOf(o) || fullBank(o), bankside: side, ...(w ? { bankw: w } : {}) } }, g, p.objs.filter(q => !q.hidden && (q.t === 'house' || q.t === 'building')).map(q => siteOf(q, foot)).filter((q): q is Site => !!q), p.objs.filter(q => !q.hidden && q.t === 'wall'))
/** as high as the wall itself, unless something else is asked for */
export const fullBank = (o: Obj) => Math.max(16, Math.min(320, Math.round(+(o.d.h ?? LINES[o.d.line]?.h ?? 96) / 8) * 8))
/** how wide the level part gets when the mouse is this far from the wall */
export const wideOf = (o: Obj, x: number, y: number) => Math.max(32, Math.min(1500, Math.round((distToLine(x, y, rounded(o).P)[0] - bankRun(o.d, bankOf(o) || fullBank(o)) / 2) / 16) * 16))
/** the side of a wall a place is on */
export const sideOf = (o: Obj, x: number, y: number): 'left' | 'right' => { const { P, loop } = rounded(o); return P.length > 1 && seen(x, y, P, lengths(P), loop).side < 0 ? 'right' : 'left' }
/** The side of a house that stands in the earth: high at that side, falling along its neighbours, and running out into the land */
function sinkFill(q: Site, all: Site[], g: Ground, gaps: Gap[] = []): Fill | null {
  const S = sinkOf(q.o); if (!S) return null; const w = q.o.d.w, l = q.o.d.l, low = (x: number, y: number) => g.sample(g.fine ?? g.h, x, y, g.fine ? g.n2 : g.n, g.fine ? g.cell2 : g.cell), up0 = (u: number, v: number) => { const cu = Math.max(-w / 2, Math.min(w / 2, u)), cv = Math.max(-l / 2, Math.min(l / 2, v)), d = Math.hypot(u - cu, v - cv); return sinkAt(S, cu, cv, w, l) * (1 - smooth((d - 40) / S.run)) }, ease = gapFn(gaps, low), up = (u: number, v: number) => { const a = up0(u, v); if (!gaps.length || a < .5) return a; const x = q.o.p[0] + u * q.c - v * q.s, y = q.o.p[1] + u * q.s + v * q.c, l2 = low(x, y); return ease(x, y, l2 + a) - l2 }
  const lines = (k: 0 | 1) => { const E = q.B.flatMap(b => [b[k], b[k + 2]]), h = (k ? l : w) / 2; return net([...E, -h, h, -h - 40, h + 40, -h - 40 - S.run, h + 40 + S.run], gaps.length ? 28 : 56) }, U = lines(0), V = lines(1)
  const W = (u: number, v: number): XY => [q.o.p[0] + u * q.c - v * q.s, q.o.p[1] + u * q.s + v * q.c], H = (u: number, v: number) => { const [x, y] = W(u, v), z = low(x, y), a = up(u, v); return a < .5 ? z - 3 : z + a }
  const on = (i: number, j: number) => { if (Math.max(up(U[i], V[j]), up(U[i + 1], V[j]), up(U[i], V[j + 1]), up(U[i + 1], V[j + 1])) < .5) return false; const [x, y] = W((U[i] + U[i + 1]) / 2, (V[j] + V[j + 1]) / 2); return !all.some(a => within(a, x, y)) }
  const P = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => W(U[a ? U.length - 1 : 0], V[b ? V.length - 1 : 0]))
  return { box: [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))], ...(gaps.length ? { was: (x: number, y: number) => { if (all.some(a => within(a, x, y, -1))) return null; const [u, v] = local(q, x, y), a = up0(u, v); return a < .5 ? null : low(x, y) + a } } : {}), at: (x, y) => { if (all.some(a => within(a, x, y, -1))) return null; const [u, v] = local(q, x, y), a = up(u, v); return a < .5 ? null : low(x, y) + a }, mesh: pieces(U.length - 1, V.length - 1, on, (i, j) => { const [x, y] = W(U[i], V[j]); return [x, y, H(U[i], V[j])] }) }
}
export function fillsOf(p: Project, g: Ground, full: Float64Array | null, foot?: Footprint, held: Held[] = []): Fill[] {
  const live = p.objs.filter(o => !o.hidden), near = live.filter(keepsEarth), walls = live.filter(o => bankOf(o) > 0), sunk = live.filter(o => sinkOf(o)), pits = live.filter(keepsPit); if (!pits.length && !walls.length && !held.length && !sunk.length && (!near.length || !full)) return []
  const all = live.filter(o => o.t === 'house' || o.t === 'building').map(o => siteOf(o, foot)).filter((q): q is Site => !!q)
  const lay = (G: Gap[]) => { const on = (P: XY[]) => G.filter(q => P.length > 1 && distToLine(q.x, q.y, P)[0] < 40); return [...pits.length ? all.map(q => padFill(q, g)) : [], ...(full ? all.filter(q => keepsEarth(q.o)).map(q => siteFill(q, all, full, g)) : []), ...all.map(q => sinkFill(q, all, g, G.filter(a => a.host === q.o.id))), ...held.map(q => heldFill(q, g, all, on(q.P))), ...walls.map(o => wallFill(o, g, all, live.filter(q => q.t === 'wall'), G.filter(q => q.host === o.id || distToLine(q.x, q.y, rounded(o).P)[0] < 40 || o.d.kin && live.some(w => w.id === q.host && w.d.kin === o.d.kin))))].filter((q): q is Fill => !!q) }
  // the holes are measured from the earth as it was
  const F = lay([]); if (!live.some(o => o.t === 'brk' && o.d.pre && o.d.soil)) return F
  g.fills = F; const G = gapsOf(live, g); return G.length ? lay(G) : F
}
/** the same look as the ground under it: its base and everything painted there */
export function fillPatches(p: Project, g: Ground): Patch[] {
  const T = p.terrain, out: Patch[] = [], faces: Patch[] = [], bare = gapsOf(p.objs, g).filter(q => q.side === 'bare'), soft = (x: number, y: number) => bare.reduce((m, q) => { const dx = x - q.x, dy = y - q.y, u = Math.abs(dy * q.c - dx * q.s), v = Math.abs(dx * q.c + dy * q.s); return v > 1400 ? m : Math.max(m, 255 * Math.max(0, Math.min(1, (q.half + q.run - u) / 40))) }, 0)
  const put = (m: P3[][], out: Patch[]) => {
    const face = !!(m as any).face, lay = (sh: string, lift: number, al: (x: number, y: number) => number) => { let any = al === ALL; const rows = m.map(r => r.map(([x, y, z]) => { const a = Math.round(al(x, y)); if (a > 4) any = true; return [x, y, z + lift, face ? (x + y) / 256 : x / 256, face ? -z / 256 : -y / 256, 255, 255, 255, a] as PVert })); if (any) { const q = new Patch(sh, rows, 8); out.push(face ? q : q.up()) } }
    lay(T.paint[0], .4, ALL); if (!face) T.paint.slice(1).forEach((sh, l) => { if (T.w[l]) lay(sh, .9 + l * .25, (x, y) => g.sample(T.w[l], x, y)) }); if (!face && bare.length) lay('normandy/ground/dirt_earthbase', 2, soft)
  }
  for (const f of g.fills) for (const m of f.mesh) put(m, (m as any).face ? faces : out)
  // between held sides the earth is one clean strip of its own
  const low = lowOf(g), held = gapsOf(p.objs, g).filter(q => heldSide(q.side)), digs: Dig[] = [], own: Patch[] = []
  for (const q of held) { const { k, end } = gapReach(q, g, low); if (end < 16) continue; const at = (u: number, v: number): XY => [q.x - q.s * u + q.c * v * k, q.y + q.c * u + q.s * v * k], w = q.half + 5, R: XY[] = [at(-w, -2), at(-w, end + 24), at(w, end + 24), at(w, -2)], c = at(0, end / 2); digs.push({ x: c[0], y: c[1], yaw: 0, w: 0, l: 0, poly: (R[1][0] - R[0][0]) * (R[2][1] - R[0][1]) - (R[1][1] - R[0][1]) * (R[2][0] - R[0][0]) > 0 ? R : [...R].reverse() })
    if (!q.ramp) continue; const m = Math.ceil((end + 24) / 16), n = Math.max(2, Math.ceil(w / 14)), rows = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j): P3 => { const v = (end + 24) * i / m, u = -w + 2 * w * j / n, e = at(u, v), h = at(Math.max(-q.half + .1, Math.min(q.half - .1, u)), v), l = low(...h), t = g.bare(...h); return [e[0], e[1], t > l + .5 ? t : l - .5] })); for (let i = 0; i < m; i += 8) for (let j = 0; j < n; j += 8) if (n - j > 0) put(rows.slice(i, i + 9).map(r => r.slice(j, j + 9)), own) }
  return digs.length ? [...digGround(out, digs), ...faces, ...own] : [...out, ...faces]
}
const ALL = () => 255
