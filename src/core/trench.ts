/** Trenches: a drawn line is dug into the ground, its sides are held by wickerwork, planks or stone. Where two of them meet the way between them is open. */
import { isLoop, nearest } from './lines.ts'
import { Patch, Xf, convex, prism } from './mapfile.ts'
import type { Brush, PVert, V3 } from './mapfile.ts'
import { heldRoad } from './roadcut.ts'
import { gapReach, heldSide } from './earthgap.ts'
import type { Gap } from './earthgap.ts'
import { digGround } from './groundcut.ts'
import type { Dig } from './groundcut.ts'
import type { Cov } from './covers.ts'
import type { L, Obj } from './schema.ts'
type XY = [number, number]
type Quad = [XY, XY, XY, XY]
/** the looks of the sides */
export const TRLOOK: Record<string, { l: L; side: string; k: number; beam: string; post: string }> = {
  weave: { l: ['Örme dal', 'Wickerwork'], side: 'normandy/uniques/wood@woventrench1a', k: .2, beam: 'normandy/floors/wood@barnboard1rd_flat', post: 'normandy/floors/wood@barnboard1rd_flat' },
  plank: { l: ['Tahta kaplama', 'Planks'], side: 'normandy/floors/wood@barnboard1rd_flat', k: .25, beam: 'normandy/floors/wood@barnboard1rd_flat', post: 'normandy/floors/wood@barnboard1rd_flat' },
  stone: { l: ['Taş örme', 'Stone'], side: 'germany/walls/rock@dam_cutstonewall1', k: .25, beam: 'germany/walls/rock@dam_cutstonewall1', post: '' },
  earth: { l: ['Çıplak toprak', 'Bare earth'], side: 'normandy/ground/dirt@trench_goundalt1', k: .25, beam: '', post: '' } }
export const TRFLOOR = 'normandy/ground/dirt@trench_goundalt1', TREDGE = 'normandy/ground/dirt_earthbase', BOARD = 'normandy/floors/wood@barnboard1rd_flat'
/** thickness of the sides, how far the hole goes under their top */
const WALL = 8, UNDER = 4, SLOPE = .42, /** so far from its open end the floor turns into the ground */ MOUTH = 96
/** one straight piece: corners left and right of its start, right and left of its end; heights of its floor and of the ground at the corners */
export interface Piece { o: Obj; q: Quad; a: XY; b: XY; za: number; zb: number; /** ground at the four corners */ top: [number, number, number, number]; /** length up to it */ s: number; first: boolean; last: boolean; box: [number, number, number, number] }
export interface Trench { o: Obj; half: number; P: Piece[]; len: number; /** a wall at its start and at its end */ cap: [boolean, boolean]; /** hangs on another one there */ joined: [boolean, boolean] }
const sub = (a: XY, b: XY): XY => [a[0] - b[0], a[1] - b[1]], dotp = (a: XY, b: XY) => a[0] * b[0] + a[1] * b[1], unit = (a: XY): XY => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l] }, mix = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** the part of the way a to b that lies in a convex shape, as two numbers between 0 and 1 */
export function through(a: XY, b: XY, Q: XY[], grow = 0): [number, number] | null {
  let t0 = 0, t1 = 1; for (let i = 0; i < Q.length; i++) { const p = Q[i], d = unit(sub(Q[(i + 1) % Q.length], p)), n: XY = [d[1], -d[0]], k = dotp(n, p) + grow, u = dotp(n, a) - k, v = dotp(n, b) - k; if (u > 0 && v > 0) return null; if (u > 0) t0 = Math.max(t0, u / (u - v)); else if (v > 0) t1 = Math.min(t1, u / (u - v)) }
  return t1 - t0 > 1e-6 ? [t0, t1] : null
}
/** a shape that is taken out of the ground */
const digOf = (Q: XY[]): Dig => { const x = Q.reduce((s, q) => s + q[0], 0) / Q.length, y = Q.reduce((s, q) => s + q[1], 0) / Q.length; return { x, y, yaw: 0, w: 0, l: 0, poly: Q } }
const inside = (x: number, y: number, p: Piece, grow = 0) => x >= p.box[0] - grow - .01 && y >= p.box[1] - grow - .01 && x <= p.box[2] + grow + .01 && y <= p.box[3] + grow + .01 && p.q.every((a, i) => { const d = unit(sub(p.q[(i + 1) % 4], a)); return (x - a[0]) * d[1] - (y - a[1]) * d[0] <= grow + .01 })
const floorIn = (p: Piece, x: number, y: number) => { const d = sub(p.b, p.a), t = Math.max(0, Math.min(1, dotp(sub([x, y], p.a), d) / (dotp(d, d) || 1))); return p.za + (p.zb - p.za) * t }
/** height of the floor at a place, null where there is no trench */
export function floorAt(T: Trench[], x: number, y: number, grow = 0): number | null { for (const t of T) for (const p of t.P) if (inside(x, y, p, grow)) return floorIn(p, x, y); return null }
/** a drawn trench, or a road with held sides */
export const isTrench = (o: Obj) => o.t === 'trench' || heldRoad(o)
const asTrench = (o: Obj): Obj => o.t === 'trench' ? o : { ...o, t: 'trench', d: { look: o.d.held, w: o.d.w + 2 * (o.d.line === 'kerbroad' ? o.d.walk || 64 : o.d.walk ?? 0), deep: o.d.sunk || 52, start: o.d.start, end: o.d.end, cv: o.d.cv } }
/** all trenches of a map. `line`: the drawn way of one, `bare`: the ground without them */
export function trenchesOf(objs: Obj[], line: (o: Obj) => XY[], bare: (x: number, y: number) => number): Trench[] {
  const L = objs.filter(o => isTrench(o) && !o.hidden).map(o => { let P = line(o).filter((q, i, a) => !i || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 1); if (o.d.closed && P.length > 2 && !isLoop(P)) P = [...P, P[0]]; P = P.filter((q, i, a) => { if (!i || i === a.length - 1) return true; const u = unit(sub(q, a[i - 1])), v = unit(sub(a[i + 1], q)); return dotp(u, v) < .99999 }) /* points on a straight way say nothing */; const q = asTrench(o); return { o: q, P, half: Math.max(24, (q.d.w ?? 88) / 2) } }).filter(q => q.P.length > 1), out: Trench[] = []
  // an end beside another trench runs into it
  const ends = L.map(q => isLoop(q.P) ? [null, null] : [0, q.P.length - 1].map(i => { const e = q.P[i]; let best: { p: XY; tip: boolean; half: number } | null = null, d = 1e9; for (const w of L) { if (w === q) continue; const n = nearest(e[0], e[1], w.P); if (n.d < w.half + 56 && n.d < d) { d = n.d; best = { p: n.p as XY, half: w.half, tip: !isLoop(w.P) && [w.P[0], w.P[w.P.length - 1]].some(z => Math.hypot(z[0] - n.p[0], z[1] - n.p[1]) < w.half) } } } return best }))
  L.forEach(({ o, P: P0, half }, k) => {
    let P = P0; const loop = isLoop(P), J = ends[k], deep = Math.max(24, Math.min(240, o.d.deep ?? 52)), ramp = [0, 1].map(i => !loop && !J[i] && (o.d[i ? 'end' : 'start'] ?? 'ramp') === 'ramp')
    const reach = (Q: XY[], j: typeof J[0]): XY[] => { if (!j) return Q; const e = Q[Q.length - 1], b = Q[Q.length - 2], far = Math.hypot(j.p[0] - e[0], j.p[1] - e[1]), R: XY[] = far < 1 ? Q : dotp(sub(j.p, b), sub(e, b)) > 0 && Math.abs(unit(sub(e, b))[0] * (j.p[1] - b[1]) - unit(sub(e, b))[1] * (j.p[0] - b[0])) < 24 || far < half ? [...Q.slice(0, -1), j.p] : [...Q, j.p]; if (!j.tip || R.length < 2) return R; const u = R[R.length - 1], d = unit(sub(u, R[R.length - 2])); return [...R.slice(0, -1), [u[0] + d[0] * j.half, u[1] + d[1] * j.half]] }
    P = reach(P, J[1]); P = reach([...P].reverse(), J[0]).reverse()
    const N = P.length, D = P.slice(1).map((q, i) => unit(sub(q, P[i]))), S = [0]; for (let i = 1; i < N; i++) S.push(S[i - 1] + Math.hypot(...sub(P[i], P[i - 1]))); const len = S[N - 1]
    // direction to the left at each corner, longer so that the width stays
    const left = P.map((_, i): { n: XY; back: number } => { const u = D[i - 1] ?? (loop ? D[N - 2] : D[0]), v = D[i] ?? (loop ? D[0] : D[N - 2]), a: XY = [-u[1], u[0]], b: XY = [-v[1], v[0]], m = unit([a[0] + b[0], a[1] + b[1]]), c = Math.max(.45, dotp(m, b)); return { n: [m[0] / c, m[1] / c], back: half * Math.sqrt(Math.max(0, 1 / c ** 2 - 1)) } })
    interface St { p: XY; n: XY; s: number }
    const st: St[][] = D.map((d, i) => { const l = S[i + 1] - S[i], a = left[i].back + 6, b = l - left[i + 1].back - 6, R: St[] = [{ p: P[i], n: left[i].n, s: S[i] }], m = Math.ceil((b - a) / 40); if (b > a) for (let j = 0; j <= m; j++) { const t = a + (b - a) * j / Math.max(1, m); if (t > 1 && t < l - 1) R.push({ p: [P[i][0] + d[0] * t, P[i][1] + d[1] * t], n: [-d[1], d[0]], s: S[i] + t }) } R.push({ p: P[i + 1], n: left[i + 1].n, s: S[i + 1] }); return R })
    const way = (s: number): XY => { let i = 0; while (i < N - 2 && S[i + 1] < s) i++; return mix(P[i], P[i + 1], Math.max(0, Math.min(1, (s - S[i]) / (S[i + 1] - S[i] || 1)))) }, ground = (s: number) => { let z = 0; for (const e of [-90, -45, 0, 45, 90]) { const t = loop ? (s + e + len) % len : Math.max(0, Math.min(len, s + e)), q = way(t); z += bare(...q) } z /= 5; const v = Math.max(ramp[0] ? 1 - s / MOUTH : 0, ramp[1] ? 1 - (len - s) / MOUTH : 0, 0); return v ? z + (bare(...way(s)) - z) * v : z }
    // the floors of those already there count where they cross
    const fix: [number, number][] = []; for (const R of st) for (const q of R) for (const e of [0, 1, -1]) { const z = floorAt(out, q.p[0] + q.n[0] * half * e, q.p[1] + q.n[1] * half * e); if (z !== null) { fix.push([q.s, z]); break } }
    const floor = (s: number) => { let up = 1; if (ramp[0]) up = Math.min(up, s * SLOPE / deep); if (ramp[1]) up = Math.min(up, (len - s) * SLOPE / deep); let z = ground(s) - deep * Math.max(0, up), d = 1e9, f = 0; for (const [a, b] of fix) if (Math.abs(a - s) < d) { d = Math.abs(a - s); f = b } d = Math.max(0, d - 44); if (d < 160) { const t = 1 - d / 160; z += (f - z) * t * t * (3 - 2 * t) } return z }
    const pc: Piece[] = [], side = (q: St, e: number): XY => [q.p[0] + q.n[0] * half * e, q.p[1] + q.n[1] * half * e]
    for (const R of st) { const V = R.map(q => { const l = side(q, 1), r = side(q, -1); return { q, l, r, z: floor(q.s), gl: bare(...l), gr: bare(...r) } })
      for (let i = 0; i < V.length - 1;) { let j = i + 1; const fits = (e: number) => { const A = V[i], B = V[e]; if (B.q.s - A.q.s > 512) return false; for (let m = i + 1; m < e; m++) { const t = (V[m].q.s - A.q.s) / (B.q.s - A.q.s); for (const k of ['z', 'gl', 'gr'] as const) if (Math.abs(A[k] + (B[k] - A[k]) * t - V[m][k]) > .6) return false } return true }; while (j + 1 < V.length && fits(j + 1)) j++
        const A = V[i], B = V[j], q: Quad = [A.l, A.r, B.r, B.l], X = q.map(v => v[0]), Y = q.map(v => v[1]); pc.push({ o, q, a: A.q.p, b: B.q.p, za: A.z, zb: B.z, top: [A.gl, A.gr, B.gr, B.gl], s: A.q.s, first: false, last: false, box: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)] }); i = j } }
    if (!pc.length) return; pc[0].first = !loop; pc[pc.length - 1].last = !loop; out.push({ o, half, P: pc, len, cap: [!loop && !ramp[0], !loop && !ramp[1]], joined: [!!J[0], !!J[1]] })
  }); return out
}
/** what is taken out of the ground: all pieces, a little wider than the way so that no gap stays behind the sides */
export function trenchDigs(T: Trench[]): Dig[] {
  return T.flatMap(t => t.P.map(p => { const [a, b, c, d] = p.q, f = (t.half + UNDER) / t.half, w = (m: XY, q: XY): XY => [m[0] + (q[0] - m[0]) * f, m[1] + (q[1] - m[1]) * f], u = unit(sub(p.b, p.a)), e0 = p.first && t.cap[0] ? UNDER : 0, e1 = p.last && t.cap[1] ? UNDER : 0, o = (q: XY, k: number): XY => [q[0] + u[0] * k, q[1] + u[1] * k]; return digOf([o(w(p.a, a), -e0), o(w(p.a, b), -e0), o(w(p.b, c), e1), o(w(p.b, d), e1)]) }))
}
/** a flat stretch of side, seen from the way: from a to b, the earth is on the left of it */
interface Side { a: XY; b: XY; /** how much longer the back is, for each unit of depth */ sa: number; sb: number; za: number; zb: number; ta: number; tb: number; /** a corner of the way or of an opening */ ca: boolean; cb: boolean; s: number }
export function sidesOf(T: Trench[], k: number): Side[] {
  const t = T[k], out: Side[] = [], others = T.flatMap((w, i) => i === k ? [] : w.P)
  const put = (a: XY, b: XY, na: XY, nb: XY, za: number, zb: number, ta: number, tb: number, s: number, ca: boolean, cb: boolean) => {
    const L = Math.hypot(...sub(b, a)); if (L < .5) return; const u = unit(sub(b, a)), n: XY = [-u[1], u[0]], lean = (v: XY) => { const d = dotp(v, n); return d > .2 ? dotp(v, u) / d : 0 }
    let R: [number, number][] = [[0, 1]]; for (const w of others) { const c = through(a, b, w.q, -.01); if (c) R = R.flatMap(([x, y]) => { const o: [number, number][] = []; if (c[0] > x + 1e-6) o.push([x, Math.min(y, c[0])]); if (c[1] < y - 1e-6) o.push([Math.max(x, c[1]), y]); return o.filter(z => z[1] - z[0] > 1e-6) }) }
    for (const [x, y] of R) { if ((y - x) * L < 1) continue; const m = (p: number, q: number, v: number) => p + (q - p) * v; out.push({ a: mix(a, b, x), b: mix(a, b, y), sa: x ? 0 : lean(na), sb: y < 1 ? 0 : lean(nb), za: m(za, zb, x), zb: m(za, zb, y), ta: m(ta, tb, x), tb: m(ta, tb, y), ca: x > 0 || ca, cb: y < 1 || cb, s: s + x * L }) } }
  t.P.forEach((p, i) => { const [la, ra, rb, lb] = p.q, back = (m: XY, q: XY) => sub(q, m), turn = (j: number) => { const q = t.P[j]; return !!q && dotp(unit(sub(q.b, q.a)), unit(sub(p.b, p.a))) < .985 }
    put(la, lb, back(p.a, la), back(p.b, lb), p.za, p.zb, p.top[0], p.top[3], p.s, p.first || turn(i - 1), p.last || turn(i + 1)); put(rb, ra, back(p.b, rb), back(p.a, ra), p.zb, p.za, p.top[2], p.top[1], p.s, p.last || turn(i + 1), p.first || turn(i - 1))
    const u = unit(sub(p.b, p.a)); if (p.first && t.cap[0]) put(ra, la, [-u[0], -u[1]], [-u[0], -u[1]], p.za, p.za, p.top[1], p.top[0], 0, false, false); if (p.last && t.cap[1]) put(lb, rb, u, u, p.zb, p.zb, p.top[3], p.top[2], 0, false, false) })
  return out
}
export interface Built { solid: Brush[]; floor: Patch[]; /** thin earth on the ground beside it, fading out */ edge: Patch[] }
/** a beam whose top and bottom follow the ground */
const slab = (P: XY[], z: number[], thick: number, sh: string, k: number): Brush => { const t = () => [0, 0, 0, k, k, 0, 0, 0], v = (i: number, d = 0): V3 => [P[i][0], P[i][1], z[i] - d]; return convex([{ v: [v(0), v(1), v(2)], sh, t: t() }, { v: [v(2, thick), v(1, thick), v(0, thick)], sh, t: t() }, ...P.map((_, i) => { const j = (i + 1) % P.length; return { v: [v(i, thick), v(j, thick), v(j)] as V3[], sh, t: t() } })]) }
/** the brushes of one side; `posts` keeps those that stand already */
function sideBrushes(s: Side, look: typeof TRLOOK[string], solid: Brush[], posts: [number, number][]) {
    const L = Math.hypot(...sub(s.b, s.a)), yaw = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]) * 180 / Math.PI, z = Math.min(s.za, s.zb), X = new Xf(yaw, [s.a[0], s.a[1], z]), h = [s.ta - z, s.tb - z], cap = look.beam ? 0 : -.5, H = Math.max(s.ta - s.za, s.tb - s.zb); if (H < 3) return
    const at = (x: number, y: number): XY => [Math.max(-WALL, Math.min(L + WALL, x === 0 ? s.sa * y : L + s.sb * y)), y]
    solid.push(prism([at(0, 0), at(L, 0), at(L, WALL), at(0, WALL)], -10, [h[0] + cap, h[1] + cap, h[1] + cap, h[0] + cap], { side: look.side, bottom: 'common/caulk', ends: [look.side, look.side, 'common/caulk', look.side] }, look.k).moved(X))
    if (look.beam) solid.push(slab([at(0, -2), at(L, -2), at(L, WALL + 2), at(0, WALL + 2)], [h[0] + 3, h[1] + 3, h[1] + 3, h[0] + 3], 4.5, look.beam, look.k).moved(X))
    if (!look.post) return
    const n = Math.max(1, Math.round(L / 150)); for (let i = 0; i <= n; i++) { if (!i && !s.ca || i === n && !s.cb) { if (i || (s.s % 300) > 2) continue } const x = Math.max(0, Math.min(L, L * i / n)), f = x / L, top = h[0] + (h[1] - h[0]) * f, low = (s.za + (s.zb - s.za) * f) - z; if (top - low < 14) continue; const p = X.pt([x, 0, 0]); if (posts.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 20)) continue; posts.push([p[0], p[1]]); solid.push(prism([[x - 3.5, -3.5], [x + 3.5, -3.5], [x + 3.5, 3.5], [x - 3.5, 3.5]], low - 6, top + 6, look.post, .25).moved(X)) }
}
export function trenchPrims(T: Trench[], k: number, bare: (x: number, y: number) => number, digs = trenchDigs(T)): Built {
  const t = T[k], look = TRLOOK[t.o.d.look] ?? TRLOOK.weave, solid: Brush[] = [], posts: [number, number][] = []
  for (const s of sidesOf(T, k)) sideBrushes(s, look, solid, posts)
  const before = trenchDigs([]).concat(T.slice(0, k).flatMap(w => w.P.map(p => digOf(p.q)))), V = (p: XY, z: number, a = 255): PVert => [p[0], p[1], z, p[0] / 256, -p[1] / 256, 255, 255, 255, a], floor: Patch[] = [], edge: Patch[] = []
  for (const p of t.P) {
    const [a, b, c, d] = p.q, len = Math.hypot(...sub(p.b, p.a)), w = (m: XY, q: XY): XY => mix(m, q, (t.half + 1) / t.half), rows: PVert[][] = []
    // Where one walks out the floor lies on the ground across its whole width: on a slope the ground is higher on one side than on the other, and a level floor left a black gap there
    const e0 = t.P[0].first && !t.cap[0] && !t.joined[0], e1 = t.P[t.P.length - 1].last && !t.cap[1] && !t.joined[1], near = (f: number) => { const s = p.s + len * f; return Math.max(e0 ? 1 - s / MOUTH : 0, e1 ? 1 - (t.len - s) / MOUTH : 0, 0) }, open = near(0) > 0 || near(1) > 0, cols = open ? [-1, -.5, 0, .5, 1] : [-1, 0, 1]
    const F = [0, 1]; for (let k = 1, n = Math.max(1, Math.ceil(len / 128)); k < n; k++) F.push(k / n); if (open) for (const s of [16, 32, 48, 64, 80, MOUTH]) for (const q of [e0 ? s : -1, e1 ? t.len - s : -1]) { const f = (q - p.s) / len; if (q >= 0 && f > .02 && f < .98) F.push(f) } F.sort((x, y) => x - y)
    const row = (f: number, on = 0, sink = 0) => cols.map(k => { const m = mix(p.a, p.b, f), L = mix(w(p.a, a), w(p.b, d), f), R = mix(w(p.a, b), w(p.b, c), f), u = unit(sub(p.b, p.a)), q = k < 0 ? mix(m, L, -k) : mix(m, R, k), x = q[0] + u[0] * on, y = q[1] + u[1] * on, g = bare(x, y), flat = p.za + (p.zb - p.za) * f, v = near(f), e = v * v * (3 - 2 * v); return V([x, y], open ? Math.min(flat + (g - flat) * e, Math.max(g, flat - 40)) - sink : flat) })
    if (e0 && p.first) rows.push(row(0, -10, 1)); for (const f of F.filter((v, i) => !i || v - F[i - 1] > 1e-4)) rows.push(row(f)); if (e1 && p.last) rows.push(row(1, 10, 1)); floor.push(new Patch(TRFLOOR, rows, 8).up())
    // too low for a side: earth from the floor to the ground beside it
    if (open) for (const k of [0, cols.length - 1]) { const S = rows.map((r, i) => { const v = r[k], m = r[(cols.length - 1) / 2], u = unit([v[0] - m[0], v[1] - m[1]]), x = v[0] + u[0] * 9, y = v[1] + u[1] * 9, g = bare(x, y); return { v, o: V([x, y], g + .4), low: g - v[2] < 14 } }); for (let i = 0; i + 1 < S.length; i++) if (S[i].low && S[i + 1].low) floor.push(new Patch(TRFLOOR, [[S[i].v, S[i].o], [S[i + 1].v, S[i + 1].o]], 8).up()) }
    // boards to walk on
    if (t.o.d.floor === 'boards') { const l = Math.hypot(...sub(p.b, p.a)), yaw = Math.atan2(p.b[1] - p.a[1], p.b[0] - p.a[0]) * 180 / Math.PI, m = Math.max(1, Math.round(l / 200)), lo = Math.min(p.za, p.zb), X = new Xf(yaw, [p.a[0], p.a[1], lo]), W = Math.min(20, t.half - 12); for (let i = 0; i < m; i++) { const x0 = l * i / m + 1, x1 = l * (i + 1) / m - 1, za = p.za - lo + (p.zb - p.za) * x0 / l + 2, zb = p.za - lo + (p.zb - p.za) * x1 / l + 2; if (x1 - x0 > 8 && !T.slice(0, k).some(q => q.P.some(r => { const c = X.pt([(x0 + x1) / 2, 0, 0]); return inside(c[0], c[1], r) }))) solid.push(slab([[x0, -W], [x1, -W], [x1, W], [x0, W]], [za, zb, zb, za], 4, BOARD, .25).moved(X)) } }
  }
  // the earth that was thrown out, thinner and thinner away from the edge
  const lift = (x: number, y: number) => { let z = bare(x, y); for (const q of [-20, 20]) z = Math.max(z, bare(x + q, y) - 3, bare(x, y + q) - 3); return z + 1.6 }
  if (t.o.d.spoil !== false) for (const s of sidesOf(T, k)) {
    const L = Math.hypot(...sub(s.b, s.a)), u = unit(sub(s.b, s.a)), v: XY = [-u[1], u[0]], n = Math.max(1, Math.ceil(L / 48)), out = [WALL - 2, 26, 60], rows: PVert[][] = []
    for (let i = 0; i <= n; i++) rows.push(out.map((d, j) => { const e = L * i / n + (s.sa * (1 - i / n) + s.sb * i / n) * d, x = s.a[0] + u[0] * e + v[0] * d, y = s.a[1] + u[1] * e + v[1] * d; return V([x, y], lift(x, y), [255, 190, 0][j]) })); edge.push(new Patch(TREDGE, rows, 8).up())
  }
  // the way out of it
  for (const e of [0, 1]) { const p = t.P[e ? t.P.length - 1 : 0]; if (!(e ? p.last : p.first) || t.cap[e]) continue; const u = unit(sub(p.b, p.a)), g = e ? 1 : -1, c = e ? p.b : p.a, L0 = e ? p.q[3] : p.q[0], R0 = e ? p.q[2] : p.q[1], rows = [0, 34, 80].map((d, i) => [1.3, 1, .5, 0, -.5, -1, -1.3].map((f, j) => { const m = f >= 0 ? mix(c, L0, f) : mix(c, R0, -f), x = m[0] + u[0] * d * g, y = m[1] + u[1] * d * g; return V([x, y], lift(x, y), j === 0 || j === 6 ? 0 : [255, 170, 0][i]) })); edge.push(new Patch(TREDGE, rows, 8).up()) }
  return { solid, floor: digGround(floor, before), edge: digGround(edge, digs) }
}
/** points along the middle, and places to fire from along both sides */
export function trenchNodes(T: Trench[], k: number): { way: V3[]; covers: Cov[] } {
  const t = T[k], way: V3[] = [], covers: Cov[] = [], side = t.o.d.cv?.side ?? 'both'; let next = 0
  for (const p of t.P) { const l = Math.hypot(...sub(p.b, p.a)); for (; next <= p.s + l; next += 112) { const q = mix(p.a, p.b, (next - p.s) / l), z = floorAt(T, q[0], q[1]); if (z !== null) way.push([q[0], q[1], z]) } }
  const e = t.P[t.P.length - 1]; if (e.last && t.len - (next - 112) > 40) way.push([e.b[0], e.b[1], floorAt(T, e.b[0], e.b[1]) ?? e.zb]);
  sidesOf(T, k).forEach((s, i) => { const L = Math.hypot(...sub(s.b, s.a)), u = unit(sub(s.b, s.a)), n: XY = [-u[1], u[0]], m = Math.floor((L - 24) / 104); for (let j = 0; j <= m; j++) { const x = m ? 26 + (L - 52) * (j + (i % 2 ? .25 : 0)) / Math.max(1, m) : L / 2; if (L < 40 || x > L - 20) continue; const f = x / L, z = s.za + (s.zb - s.za) * f, h = s.ta + (s.tb - s.ta) * f - z; if (h > 62 && (!j || j === m)) for (const e of [0, 1]) if (m ? e === (j ? 1 : 0) : true) { const X = e ? L - 15 : 15; covers.push({ cls: 'node_cover_' + (e ? 'left' : 'right'), o: [s.a[0] + u[0] * X - n[0] * 17, s.a[1] + u[1] * X - n[1] * 17, s.za + (s.zb - s.za) * X / L], yaw: (Math.atan2(n[1], n[0]) * 180 / Math.PI + 360) % 360, side }) } if (h < 26 || h > 62) continue; covers.push({ cls: 'node_cover_' + (h <= 40 ? 'crouch' : 'stand'), o: [s.a[0] + u[0] * x - n[0] * 19, s.a[1] + u[1] * x - n[1] * 19, z], yaw: (Math.atan2(n[1], n[0]) * 180 / Math.PI + 360) % 360, side }) } })
  return { way, covers }
}
/** what is wrong with a trench */
export function trenchFaults(T: Trench[], k: number): ('shut' | 'sharp' | 'short')[] {
  const t = T[k], o: ('shut' | 'sharp' | 'short')[] = [], deep = Math.max(...t.P.map(p => Math.max(p.top[0] - p.za, p.top[3] - p.zb)))
  if (deep < (t.o.d.deep ?? 52) * .7) o.push('short')
  // over all that hang together: is there a way out?
  const seen = new Set([k]), Q = [k]; let out = false; for (const i of Q) { const a = T[i]; if (a.P.some(p => p.first && !a.cap[0] || p.last && !a.cap[1])) out = true; T.forEach((b, j) => { if (!seen.has(j) && a.P.some(p => b.P.some(r => p.box[0] < r.box[2] && p.box[2] > r.box[0] && p.box[1] < r.box[3] && p.box[3] > r.box[1] && ([0, 1, 2, 3].some(c => !!through(p.q[c], p.q[(c + 1) % 4], r.q)))))) { seen.add(j); Q.push(j) } }) } if (!out && deep > 20) o.push('shut')
  for (let i = 0; i + 1 < t.P.length; i++) { const a = unit(sub(t.P[i].b, t.P[i].a)), b = unit(sub(t.P[i + 1].b, t.P[i + 1].a)); if (dotp(a, b) < -.35) { o.push('sharp'); break } } return o
}
/** The way behind a broken wall: what holds the earth to its left and right, and what lies on the ground there */
export function gapPrims(L: Gap[], g: { bare(x: number, y: number): number }, low: (x: number, y: number) => number): { solid: Brush[]; edge: Patch[] } {
  const solid: Brush[] = [], edge: Patch[] = []
  for (const q of L) {
    const at = (u: number, v: number): XY => [q.x - q.s * u + q.c * v, q.y + q.c * u + q.s * v], up = (u: number, v: number) => { const p = at(u, v); return g.bare(...p) - low(...p) }
    const { k, end } = gapReach(q, g, low); if (end < 16) continue
    if (heldSide(q.side)) { const look = TRLOOK[q.side] ?? TRLOOK.weave, posts: [number, number][] = []
      for (const n of [-1, 1]) { const V: { p: XY; z: number; t: number; v: number }[] = []; for (let v = 4; v <= end + 16; v += 12) { const p = at(n * q.half, k * v), e = at(n * (q.half + q.run + 5), k * v), z = low(...p); V.push({ p, z, t: Math.max(z, g.bare(...e)), v }) }
        const P: [typeof V[0], typeof V[0]][] = []; for (let i = 0; i < V.length - 1;) { let j = i + 1; const fits = (e: number) => { for (let m = i + 1; m < e; m++) { const f = (m - i) / (e - i); if (Math.abs(V[i].t + (V[e].t - V[i].t) * f - V[m].t) > 1.2 || Math.abs(V[i].z + (V[e].z - V[i].z) * f - V[m].z) > .8) return false } return true }; while (j + 1 < V.length && fits(j + 1)) j++; P.push([V[i], V[j]]); i = j }
        // seen from the way the earth is on the left: along it on one side, back on the other
        P.forEach(([a, b], i) => { const turn = n * k < 0, [s, e] = turn ? [b, a] : [a, b], out = unit(sub(at(n * (q.half + 1), 0), at(n * q.half, 0))), d = unit(sub(e.p, s.p)), left = dotp([-d[1], d[0]], out) > 0, [x, y] = left ? [s, e] : [e, s]; sideBrushes({ a: x.p, b: y.p, sa: 0, sb: 0, za: x.z, zb: y.z, ta: x.t, tb: y.t, ca: i === 0 && x === a, cb: i === 0 && y === a, s: a.v }, look, solid, posts) }) } }
    if (q.path) { const W = heldSide(q.side) ? (q.half - 1) / (q.path === 'earth' ? 1.12 : 1) : q.half * .85, stop = (() => { if (q.ramp) for (let v = 24; v < end; v += 8) if (up(0, k * v) >= up(q.half + q.run + 6, k * v) - 2) return v; return end + 34 })(), m = Math.ceil((stop + 26) / 12), hard = q.path !== 'earth', sh = q.path === 'boards' ? BOARD : q.path === 'stone' ? 'normandy/floors/rock@cobbl_patrn1a' : 'normandy/ground/dirt_oldpacked', cols = hard ? [-1, -.5, 0, .5, 1] : [-1.12, -.8, -.3, .3, .8, 1.12], rows: PVert[][] = []
      for (let i = 0; i <= m; i++) { const v = -26 + (stop + 26) * i / m; rows.push(cols.map((c, j) => { const p = at(c * W, k * v), z = Math.max(g.bare(...p), low(...p)); return [p[0], p[1], z + 3.2, c * W / 128, v / 128, 255, 255, 255, hard ? 255 : j === 0 || j === cols.length - 1 || i === 0 || i === m ? 0 : 255] as PVert })) } for (let i = 0; i < m; i += 12) edge.push(new Patch(sh, rows.slice(i, i + 13), 8).up()) }
  } return { solid, edge }
}
