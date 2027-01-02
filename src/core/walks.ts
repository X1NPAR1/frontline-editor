/** Pavements beside a road: raised, with a kerb stone, open where another road comes in or a house stands. */
import { isLoop, nearest } from './lines.ts'
import { Patch } from './mapfile.ts'
import type { PVert } from './mapfile.ts'
import { KERB, WALKS, walkUV } from './roadtex.ts'
import { roadLine } from './world.ts'
import type { Obj } from './schema.ts'
type XY = [number, number]
/** height of the kerb; soldiers and tanks simply step over it */
export const RISE = 8
export const walkOf = (o: Obj): number => o.t !== 'road' ? 0 : Math.max(0, o.d.line === 'kerbroad' ? o.d.walk || 64 : o.d.walk ?? 0)
/** half of all the ground a road needs */
export const halfRoad = (o: Obj) => o.d.w / 2 + walkOf(o)
export interface Run { o: string; side: 1 | -1; loop: boolean; /** kerb, outer side, way along */ rows: { a: XY; b: XY; l: number }[] }
/** direction across the line at each of its points, longer in a corner so that the width stays */
export function frames(P: XY[]) {
  const N = P.length, loop = isLoop(P); let L = 0
  const dir = (a: XY, b: XY): XY => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return l > 1e-6 ? [(b[0] - a[0]) / l, (b[1] - a[1]) / l] : [0, 0] }
  return P.map((p, i) => {
    const u = i ? dir(P[i - 1], p) : loop ? dir(P[N - 2], p) : [0, 0], v = i < N - 1 ? dir(p, P[i + 1]) : loop ? dir(p, P[1]) : [0, 0]; if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])
    let x = u[0] + v[0], y = u[1] + v[1]; if (Math.hypot(x, y) < .05) { x = v[0] || u[0]; y = v[1] || u[1] } const l = Math.hypot(x, y) || 1, w = v[0] || v[1] ? v : u, k = Math.min(2, 1 / Math.max(.5, Math.abs((w[0] * x + w[1] * y) / l))); return { p, nx: -y / l * k, ny: x / l * k, l: L }
  })
}
/** beside the line and not past its ends */
const beside = (x: number, y: number, P: XY[], w: number, loop: boolean) => {
  const n = nearest(x, y, P, w + 1); if (n.d > w) return false; if (loop) return true
  for (const [e, q] of [[P[0], P[1]], [P[P.length - 1], P[P.length - 2]]]) if (Math.hypot(n.p[0] - e[0], n.p[1] - e[1]) < .5 && (x - e[0]) * (e[0] - q[0]) + (y - e[1]) * (e[1] - q[1]) > 1) return false
  return true
}
export function walkRuns(objs: Obj[], /** true where nothing may be built */ taken: (x: number, y: number) => boolean = () => false): Run[] {
  const roads = objs.filter(o => o.t === 'road' && !o.hidden); if (!roads.some(o => walkOf(o) > 0)) return []
  const R = roads.map(o => { const P = roadLine(o, roads); return { o, P, w: o.d.w / 2, k: walkOf(o), loop: isLoop(P) } }).filter(q => q.P.length > 1), out: Run[] = []
  R.forEach((r, i) => {
    if (!r.k) return; const F = frames(r.P), xs = r.P.map(q => q[0]), ys = r.P.map(q => q[1]), m = r.w + r.k, Q = R.filter((q, j) => j !== i && q.P.some((_, z) => { const a = q.P[z], b = q.P[z + 1] ?? a, e = q.w + q.k + m; return Math.max(a[0], b[0]) > Math.min(...xs) - e && Math.min(a[0], b[0]) < Math.max(...xs) + e && Math.max(a[1], b[1]) > Math.min(...ys) - e && Math.min(a[1], b[1]) < Math.max(...ys) + e })).map(q => ({ ...q, W: q.w + (q.k && R.indexOf(q) < i ? q.k : 0) }))
    for (const side of [1, -1] as const) {
      if (r.o.d.wside === (side > 0 ? 'right' : 'left')) continue
      const at = (j: number, t: number) => { const a = F[j], b = F[Math.min(F.length - 1, j + 1)], g = (d: number): XY => [a.p[0] + (b.p[0] - a.p[0]) * t + side * d * (a.nx + (b.nx - a.nx) * t), a.p[1] + (b.p[1] - a.p[1]) * t + side * d * (a.ny + (b.ny - a.ny) * t)]; return { a: g(r.w - 1), b: g(r.w + r.k), l: a.l + (b.l - a.l) * t } }
      const free = (j: number, t: number) => { const q = at(j, t); for (const u of [0, .5, 1]) { const x = q.a[0] + (q.b[0] - q.a[0]) * u, y = q.a[1] + (q.b[1] - q.a[1]) * u; if (taken(x, y) || Q.some(z => beside(x, y, z.P, z.W, z.loop))) return false } return true }
      // inside a sharp corner the rows would run into each other: the one in the corner itself is enough
      const add = (q: Run['rows'][0]) => { if (nearest(q.b[0], q.b[1], r.P).d > m - 1.5) run.push(q) }; let run: Run['rows'] = [], was = free(0, 0); const end = () => { if (run.length > 1 && run[run.length - 1].l - run[0].l > 12) out.push({ o: r.o.id, side, loop: r.loop && run[0].l === 0 && run[run.length - 1].l === F[F.length - 1].l, rows: run }); run = [] }; if (was) add(at(0, 0))
      for (let j = 0; j + 1 < F.length; j++) {
        const n = Math.max(1, Math.ceil((F[j + 1].l - F[j].l) / 20)); let t0 = 0
        for (let s = 1; s <= n; s++) { const t = s / n, ok = free(j, t); if (ok !== was) { let a = t0, b = t; for (let k = 0; k < 6; k++) { const c = (a + b) / 2; if (free(j, c) === was) a = c; else b = c } if (was) { add(at(j, a)); end() } else { run = []; add(at(j, b)) }; was = ok } t0 = t }
        if (was) add(at(j, 1))
      }
      end()
    }
  }); return out
}
/** quick answer to: is a pavement here? */
export function walkGrid(runs: Run[]) {
  const C = 128, M = new Map<string, XY[][]>(); for (const r of runs) for (let i = 0; i + 1 < r.rows.length; i++) { const A = r.rows[i], B = r.rows[i + 1], q = [A.a, A.b, B.b, B.a], xs = q.map(v => v[0]), ys = q.map(v => v[1]); for (let x = Math.floor(Math.min(...xs) / C); x <= Math.max(...xs) / C; x++) for (let y = Math.floor(Math.min(...ys) / C); y <= Math.max(...ys) / C; y++) { const k = x + ',' + y; M.get(k)?.push(q) ?? M.set(k, [q]) } }
  return (x: number, y: number) => { for (const q of M.get(Math.floor(x / C) + ',' + Math.floor(y / C)) ?? []) { let p = 0, n = 0; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (c > 0) p++; else if (c < 0) n++ } if (!p || !n) return true } return false }
}
/** the visible side of a patch: its normal is row direction x column direction */
function face(sh: string, rows: PVert[][], n: [number, number, number]) { const a = rows[0][0], b = rows[1][0], c = rows[0][rows[0].length - 1], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; if ((u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] < 0) rows.reverse(); return new Patch(sh, rows, 8) }
export function walkPatches(o: Obj, runs: Run[], z: (x: number, y: number) => number): Patch[] {
  const W = walkOf(o), look = WALKS.find(q => q.sh === o.d.wtex) ?? WALKS[0], out: Patch[] = [], V = (p: XY, h: number, u: number, v: number): PVert => [p[0], p[1], h, u, v, 255, 255, 255, 255], KL = 134, E = 7
  for (const r of runs) {
    if (r.o !== o.id) continue; const R = r.rows.map(q => { const d = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) || 1, e: XY = [q.a[0] + (q.b[0] - q.a[0]) * E / d, q.a[1] + (q.b[1] - q.a[1]) * E / d]; return { ...q, e, za: z(...q.a) + RISE, zb: z(...q.b) + RISE } })
    for (let i = 0; i + 1 < R.length; i += 12) {
      const S = R.slice(i, i + 13), q = S[0], d = [q.b[0] - q.a[0], q.b[1] - q.a[1], 0] as [number, number, number], back: [number, number, number] = [-d[0], -d[1], 0], up: [number, number, number] = [0, 0, 1]
      out.push(face(KERB, S.map(s => [V(s.a, s.za - RISE - 10, s.l / KL, .11), V(s.a, s.za, s.l / KL, .012)]), back), face(KERB, S.map(s => [V(s.a, s.za, s.l / KL, .012), V(s.e, s.za, s.l / KL, .11)]), up))
      out.push(face(look.sh, S.map(s => [0, .5, 1].map(c => V([s.e[0] + (s.b[0] - s.e[0]) * c, s.e[1] + (s.b[1] - s.e[1]) * c], s.za + (s.zb - s.za) * c, ...walkUV(look, s.l, c, W)))), up), face(KERB, S.map(s => [V(s.b, s.zb - RISE - 14, s.l / KL, .11), V(s.b, s.zb, s.l / KL, .012)]), d))
    }
    if (!r.loop) for (const [s, t] of [[R[0], R[1]], [R[R.length - 1], R[R.length - 2]]]) { const n: [number, number, number] = [s.a[0] - t.a[0], s.a[1] - t.a[1], 0]; out.push(face(KERB, [[V(s.a, s.za - RISE - 12, 0, .11), V(s.a, s.za, 0, .012)], [V(s.b, s.zb - RISE - 12, W / KL, .11), V(s.b, s.zb, W / KL, .012)]], n)) }
  }
  return out
}
