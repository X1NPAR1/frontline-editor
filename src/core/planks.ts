/** Wooden fences put together from single boards, rails and posts. Heights and distances measured in Brecourt, Car Ride, Dawnville and the training camp. */
import { box, convex, prism } from './mapfile.ts'
import type { Brush, V3 } from './mapfile.ts'
type XY = [number, number]
interface Kind { /** from post to post */ span: number; /** thickness of a post, how far it stands above the boards */ post: number; over: number; /** rails: height of the lower edge as a share of the fence, how high, how thick */ rails: [number, number, number][]; /** upright boards: width and the gap between them */ up?: [number, number]; /** how uneven it is without wear */ rough: number; clipped?: true }
export const PLANKS: Record<string, Kind> = {
  farmrail: { span: 144, post: 8, over: 0, rails: [[.13, 8, 2], [.46, 8, 2], [.79, 8, 2]], rough: 0 },
  postrail: { span: 72, post: 8, over: 0, rails: [[.5, 4, 4], [.84, 4, 4]], rough: 0 },
  crooked: { span: 132, post: 6, over: 0, rails: [[.08, 10, 2], [.38, 10, 2], [.68, 10, 2]], rough: 5 },
  slats: { span: 112, post: 5, over: -6, rails: [[.2, 4, 2], [.68, 4, 2]], up: [6, 4], rough: 2 },
  boards: { span: 112, post: 6, over: 2, rails: [[.16, 5, 2], [.76, 5, 2]], up: [9, .4], rough: 1.5 },
}
/** a number that stays the same for this place */
const rnd = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }
const split = (a: XY, b: XY, s: number): XY[] => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / s)); return Array.from({ length: n + 1 }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) }
export interface PlankLook { board: string; post: string; end: string; scale: number }
/** `P` are the corners, `at` the height of the ground, `soft` a bend whose pieces must stay short */
export function plankFence(line: string, P: XY[], h: number, wear: number, L: PlankLook, at: (x: number, y: number) => number, soft = false): Brush[] {
  const K = PLANKS[line], out: Brush[] = [], w = Math.max(0, Math.min(100, wear)) / 100, posts: XY[] = [], pm = { side: L.post, top: L.end, bottom: 'common/caulk' }, total = P.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - P[i][0], q[1] - P[i][1]), 0)
  // a very long fence gets broader boards: the map only has room for so many pieces
  const wide = K.up ? Math.max(1, total / 9 / 420) : 1, post = (p: XY) => { if (!posts.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 3)) posts.push(p) }
  let no = 0
  for (let i = 0; i + 1 < P.length; i++) {
    const [A, B] = [P[i], P[i + 1]], len = Math.hypot(B[0] - A[0], B[1] - A[1]); if (len < 2) continue
    const n = Math.max(1, Math.ceil(len / (soft ? Math.min(72, K.span) : K.span) - .05)), dx = (B[0] - A[0]) / len, dy = (B[1] - A[1]) / len, nx = -dy, ny = dx, l = len / n, pt = (u: number, e: number): XY => [A[0] + dx * u + nx * e, A[1] + dy * u + ny * e], g = (u: number) => at(A[0] + dx * u, A[1] + dy * u)
    /** a board from u0 to u1, its lower edge at z0 and z1 */
    const board = (u0: number, u1: number, e0: number, e1: number, z0: number, z1: number, hi: number, hi1 = hi) => { const q = [pt(u0, e0), pt(u1, e0), pt(u1, e1), pt(u0, e1)], lo = [z0, z1, z1, z0], up = [z0 + hi, z1 + hi1, z1 + hi1, z0 + hi], v = (k: number, z: number[]): V3 => [q[k][0], q[k][1], z[k]], t = () => [0, 0, u1 - u0 > hi * 1.5 ? 90 : 0 /* the grain runs along the board */, L.scale, L.scale, 0, 0, 0, 0]; out.push(convex([{ v: [0, 1, 2].map(k => v(k, up)), sh: L.board, t: t() }, { v: [2, 1, 0].map(k => v(k, lo)), sh: L.board, t: t() }, ...[0, 1, 2, 3].map(k => { const n = (k + 1) % 4; return { v: [v(k, lo), v(n, lo), v(n, up)], sh: L.board, t: t() } })])) }
    for (let s = 0; s < n; s++) {
      const u0 = s * l, u1 = u0 + l, g0 = g(u0), g1 = g(u1), seed = Math.round(A[0] + dx * u0) + Math.round(A[1] + dy * u0) * 3; post(pt(u0, 0)); post(pt(u1, 0)); no++
      K.rails.forEach(([f, hi, t], k) => {
        const R = (q: number) => rnd(seed + k * 17, q), lean = K.rough + w * 9, hang = R(1) < w * .22; if (!K.up && R(2) < w * .3 - .03) return // gone
        const z0 = g0 + h * f + (R(3) - .5) * lean, z1 = hang && !K.up ? g1 + 1 : g1 + h * f + (R(4) - .5) * lean, e = t === 4 ? [-2, 2] : K.up ? [0, t] : [K.post / 2 - 1, K.post / 2 - 1 + t]; board(u0, u1, e[0], e[1], z0, z1, hi)
      })
      if (!K.up) continue; const W = K.up[0] * wide, step = W + K.up[1] * (wide > 1 ? 1.3 : 1), m = Math.max(1, Math.round(l / step)), st = l / m
      for (let j = 0; j < m; j++) {
        const R = (q: number) => rnd(seed + j * 29, q + 40); if (R(1) < w * .22 - .02) continue; const a = u0 + j * st + (st - Math.min(W, st - .2)) / 2, e = a + Math.min(W, st - .2), low = (line === 'boards' ? 1 : 3) + R(2) * 1.5, broken = R(3) < w * .14, top = broken ? h * (.35 + R(4) * .35) : h - R(5) * (K.rough + w * 7), z = Math.max(g(a), g(e)); board(a, e, -1.2, 0, z + low, z + low, top - low, top - low + (broken ? 5 : 0))
      }
    }
  }
  const e = K.post / 2
  // one smooth body, so that nobody gets caught on the single pieces
  for (let i = 0; i + 1 < P.length; i++) { const D = split(P[i], P[i + 1], 144); for (let j = 0; j + 1 < D.length; j++) { const [a, c] = [D[j], D[j + 1]], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < 2) continue; const x = -(c[1] - a[1]) / l * e, y = (c[0] - a[0]) / l * e, za = at(a[0], a[1]), zb = at(c[0], c[1]); out.push(prism([[a[0] - x, a[1] - y], [c[0] - x, c[1] - y], [c[0] + x, c[1] + y], [a[0] + x, a[1] + y]], Math.min(za, zb) - 8, [za + h, zb + h, zb + h, za + h], 'common/clip')) } }
  for (const p of posts) { const z = at(p[0], p[1]), r = rnd(Math.round(p[0]), Math.round(p[1])); out.push(box(p[0] - e, p[1] - e, z - 24, p[0] + e, p[1] + e, z + h + K.over + (r - .5) * (w * 6), pm, .25)) }
  return out
}
