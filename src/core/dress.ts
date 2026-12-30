/** Stock buildings were made to be seen from one side: what the player could not reach was left undrawn. Standing free on another
 *  map that is a hole. Here every undrawn face that can be seen from outside gets the wall or roof next to it. */
import { Brush, CAULK, Patch, cornersOf, cross, dot, planeOf, sub, uvParams, uvVectors, box, Xf, type Face, type Prim, type V3 } from './mapfile.ts'
type Box = [number, number, number, number, number, number]
interface Solid { q: Brush; pl: [V3, number][]; b: Box }
interface Flat { p: V3[]; n: V3; d: number; b: Box }
const boxOf = (l: V3[]): Box => { const b: Box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const p of l) for (let k = 0; k < 3; k++) { if (p[k] < b[k]) b[k] = p[k]; if (p[k] > b[k + 3]) b[k + 3] = p[k] } return b }
const unit = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
const add = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const slab = (b: Box, o: V3, d: V3, far: number) => { let a = 0, e = far; for (let k = 0; k < 3; k++) { if (Math.abs(d[k]) < 1e-9) { if (o[k] < b[k] || o[k] > b[k + 3]) return false; continue } let x = (b[k] - o[k]) / d[k], y = (b[k + 3] - o[k]) / d[k]; if (x > y) [x, y] = [y, x]; if (x > a) a = x; if (y < e) e = y; if (a > e) return false } return true }
const inTri = (t: Flat, p: V3, slack = .5) => { for (let j = 0; j < 3; j++) { const e = sub(t.p[(j + 1) % 3], t.p[j]), s = dot(cross(t.n, e), sub(p, t.p[j])) / (Math.hypot(...e) || 1); if (s > slack) return false } return true }

export class Shell {
  solids: Solid[] = []; flats: Flat[] = []
  constructor(prims: Prim[]) {
    for (const q of prims) if (q instanceof Brush) { if (q.faces.every(f => /^(common|sky)\//.test(f.sh) && f.sh !== CAULK)) continue; const pl = q.planes() as [V3, number][], c = cornersOf(pl); if (c.length > 3) this.solids.push({ q, pl, b: boxOf(c) }) }
      else if (q instanceof Patch) for (let r = 0; r + 1 < q.rows.length; r++) for (let c = 0; c + 1 < q.rows[r].length; c++) { const v = [q.rows[r][c], q.rows[r][c + 1], q.rows[r + 1][c], q.rows[r + 1][c + 1]].map(x => [x[0], x[1], x[2]] as V3); for (const p of [[v[0], v[1], v[2]], [v[1], v[3], v[2]]] as [V3, V3, V3][]) { if (Math.hypot(...cross(sub(p[2], p[0]), sub(p[1], p[0]))) < .5) continue; const [n, d] = planeOf(p); this.flats.push({ p, n, d, b: boxOf(p) }) } }
  }
  within(p: V3, not?: Brush) { return this.solids.some(s => s.q !== not && p[0] > s.b[0] - .3 && p[0] < s.b[3] + .3 && p[1] > s.b[1] - .3 && p[1] < s.b[4] + .3 && p[2] > s.b[2] - .3 && p[2] < s.b[5] + .3 && s.pl.every(([n, d]) => dot(n, p) < d + .3)) }
  /** a drawn sheet lies on this place */
  papered(p: V3, n: V3) { return this.flats.some(t => p[0] > t.b[0] - 5 && p[0] < t.b[3] + 5 && p[1] > t.b[1] - 5 && p[1] < t.b[4] + 5 && p[2] > t.b[2] - 5 && p[2] < t.b[5] + 5 && Math.abs(dot(t.n, n)) > .8 && dot(t.n, p) - t.d > -5 && dot(t.n, p) - t.d < 5 && inTri(t, p, 1)) }
  /** nothing stands in the way for so far */
  free(o: V3, d: V3, far = 3000) {
    for (const s of this.solids) { if (!slab(s.b, o, d, far)) continue; let a = 0, e = far; for (const [n, k] of s.pl) { const c = dot(n, d), h = k - dot(n, o); if (Math.abs(c) < 1e-9) { if (h < 0) { e = -1; break } continue } const t = h / c; if (c < 0) { if (t > a) a = t } else if (t < e) e = t; if (a > e) break } if (a < e - .05) return false }
    for (const t of this.flats) { if (!slab([t.b[0] - .1, t.b[1] - .1, t.b[2] - .1, t.b[3] + .1, t.b[4] + .1, t.b[5] + .1], o, d, far)) continue; const c = dot(t.n, d); if (Math.abs(c) < 1e-6) continue; const k = (t.d - dot(t.n, o)) / c; if (k > .05 && k < far && inTri(t, add(o, d, k))) return false }
    return true
  }
  /** can somebody who walks about outside see this place? */
  seen(p: V3, n: V3) {
    const o = add(p, n, .6), D: V3[] = []
    if (n[2] < -.5) { if (p[2] < 70) return false; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) D.push([x, y, -.25]) }
    else { const f: V3 = Math.abs(n[2]) > .95 ? [0, 0, 0] : unit([n[0], n[1], 0]), s: V3 = [-f[1], f[0], 0]; if (Math.hypot(...f) < .5) D.push([1, 0, .5], [-1, 0, .5], [0, 1, .5], [0, -1, .5]); else for (const [a, z] of [[0, 0], [0, .35], [.7, .1], [-.7, .1]]) D.push([f[0] + s[0] * a, f[1] + s[1] * a, z]) }
    return D.some(d => { const u = unit(d); return dot(u, n) > 0 && this.free(o, u, u[2] < 0 ? Math.min(3000, p[2] / -u[2]) : 3000) })
  }
}
const spots = (c: V3[]): V3[] => { const m = [0, 1, 2].map(k => c.reduce((a, p) => a + p[k], 0) / c.length) as V3; return [m, ...c.map(p => add(p, sub(m, p), .12)), ...c.map(p => add(p, sub(m, p), .5))] }
/** places just inside each edge: of a long face often only a narrow strip stands out beside the next wall */
const rim = (c: V3[], n: V3, m: V3): V3[][] => { const a = unit(sub(c[0], m)), w = cross(n, a), g = (p: V3) => { const e = sub(p, m); return Math.atan2(dot(e, w), dot(e, a)) }, o = c.slice().sort((x, y) => g(x) - g(y)); return o.map((p, i) => { const q = o[(i + 1) % o.length], e = sub(q, p), l = Math.hypot(...e); if (l < 24) return []; let h = unit(cross(n, e)); if (dot(h, sub(m, p)) < 0) h = [-h[0], -h[1], -h[2]]; return [.12, .3, .5, .7, .88].map(t => add(add(p, e, t), h, 2.5)) }) }
/** snow lies, it does not hang on walls; a picture that does not repeat would be drawn out into stripes */
const SNOWY = /\/snow(_\w+)?@|clamp/i
const BAD = /window|door|glass|sign|poster|trim|curtain|shutter|shelf|paper|interior|decal|fabric|metal_|crate|barrel|book|paint(ing)?@|floor|ceil/i, ROOF = /roof|shingle|slate|tile/i

/** what was put right by hand after looking at every building; places are measured from its middle and its ground */
export interface Mend { /** models that hung on something of the mission itself */ lose?: string[]; /** roof sheets in these boxes were drawn from one side only and get a back */ back?: Box[]; /** the compiler does not take its dressed faces: left as it was */ plain?: boolean; /** pieces with their middle in these boxes belong to a neighbour */ drop?: Box[]; /** walls that were never built */ /** what those walls look like; empty: as the walls around them */ clad?: string; wall?: number[][]; /* six numbers, and a turn about the middle of the building */ /** one side is whole, the other was left out: axis, the good side, and where the middle runs */ half?: [0 | 1, 1 | -1, number] }
const midOf = (q: Prim): V3 => { const b = boxOf(q instanceof Brush ? q.verts() : q instanceof Patch ? q.rows.flat().map(v => [v[0], v[1], v[2]] as V3) : []); return [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2] }
/** the same piece on the other side of a line */
function flip(q: Prim, k: 0 | 1, at: number): Prim {
  const m = (v: V3): V3 => { const w = [...v] as V3; w[k] = 2 * at - w[k]; return w }, turn = (v: V3): V3 => { const w = [...v] as V3; w[k] = -w[k]; return w }
  if (q instanceof Patch) return new Patch(q.sh, q.rows.map(r => r.map(v => [...m([v[0], v[1], v[2]]), ...v.slice(3)] as typeof v)).reverse(), q.res)
  if (!(q instanceof Brush)) return q
  const b = new Brush(q.faces.map(f => {
    const p = [m(f.p[0]), m(f.p[2]), m(f.p[1])] as [V3, V3, V3]; if (/^(common|sky)\//.test(f.sh)) return { p, sh: f.sh, t: [...f.t] }
    const [n] = planeOf(f.p), [U, V, ou, ov] = uvVectors(n, f.t), U2 = turn(U), V2 = turn(V), [n2, d2] = planeOf(p)
    return { p, sh: f.sh, t: [...uvParams(n2, d2, U2, V2, dot(U, f.p[0]) + ou - dot(U2, p[0]), dot(V, f.p[0]) + ov - dot(V2, p[0])), ...f.t.slice(5)] }
  })); b.detail = q.detail; b.lvl = q.lvl; return b
}
/** the pieces of the building after these repairs; the order of those that stay does not change */
export function mend(prims: Prim[], h: Mend = {}, room?: [number, number]): Prim[] {
  // what reaches far out of the building is a sheet of the ground or of a neighbour
  if (room && !h.plain) prims = prims.filter(q => { const b = boxOf(q instanceof Brush ? q.verts() : q instanceof Patch ? q.rows.flat().map(v => [v[0], v[1], v[2]] as V3) : [[0, 0, 0]]); return b[0] > -room[0] - 90 && b[1] > -room[1] - 90 && b[3] < room[0] + 90 && b[4] < room[1] + 90 })
  const gone = (p: V3) => !!h.drop?.some(b => p.every((v, k) => v >= b[k] && v <= b[k + 3]))
  let out = h.drop ? prims.filter(q => !gone(midOf(q))) : prims.slice()
  if (h.half) { const [k, s, at] = h.half, far = new Set<Prim>(), twin: Prim[] = []; for (const q of out) { const v = q instanceof Brush ? q.verts() : q instanceof Patch ? q.rows.flat() : []; if (!v.length) continue; const l = v.map(p => (p[k] - at) * s), lo = Math.min(...l), hi = Math.max(...l); if (lo + hi < -1) far.add(q); else if (lo > -1 || hi + lo > 1 && hi + lo > (hi - lo) * .3) twin.push(flip(q, k, at)) } out = [...out.filter(q => !far.has(q)), ...twin] }
  for (const b of h.wall ?? []) { const w = box(b[0], b[1], b[2], b[3], b[4], b[5], h.clad ?? CAULK); w.detail = true; out.push(b[6] ? w.moved(new Xf(b[6], [0, 0, 0])) : w) }
  if (h.back) out.push(...out.filter((q): q is Patch => q instanceof Patch && ROOF.test(q.sh) && h.back!.some(b => midOf(q).every((v, k) => v >= b[k] && v <= b[k + 3]))).map(q => new Patch(q.sh, q.rows.map(r => r.map(v => [...v] as typeof v)).reverse(), q.res)))
  return out
}

/** returns how many faces it dressed */
export function dress(prims: Prim[], size: (sh: string) => [number, number]): number {
  const S = new Shell(prims), todo: { f: Face; n: V3; d: number; m: V3 }[] = [], have: { sh: string; t: number[]; n: V3; d: number; m: V3; a: number; out: boolean }[] = []
  for (const s of S.solids) s.q.faces.forEach((f, i) => {
    const [n, d] = s.pl[i], c = cornersOf(s.pl).filter(p => Math.abs(dot(n, p) - d) < .15); if (c.length < 3) return
    const P = spots(c), m = P[0], b = boxOf(c), e = [0, 1, 2].map(k => b[k + 3] - b[k]).sort((x, y) => y - x)
    if (f.sh === CAULK) { if (b[5] < 2) return; let k = 0; for (const p of P) if (p[2] > 1 && !S.within(add(p, n, .6), s.q) && !S.papered(p, n) && S.seen(p, n)) k++; if (k >= Math.max(1, P.length * .15) || rim(c, n, m).some(l => l.filter(p => p[2] > 1 && !S.within(add(p, n, .6), s.q) && !S.papered(p, n) && S.seen(p, n)).length > 1)) todo.push({ f, n, d, m }) }
    else if (!/^(common|sky|sfx)\//.test(f.sh) && e[1] > 20) have.push({ sh: f.sh, t: f.t, n, d, m, a: e[0] * e[1], out: !S.within(add(m, n, .6), s.q) && S.seen(m, n) })
  })
  // sheets of a roof or a wall that is no solid
  for (const q of prims) if (q instanceof Patch && !/^(common|sky|sfx)\//.test(q.sh)) {
    const [a, b] = q.rows[0], c = q.rows[1][0], P = [a, b, c].map(v => [v[0], v[1], v[2]] as V3) as [V3, V3, V3], e1 = sub(P[1], P[0]), e2 = sub(P[2], P[0]), x = dot(e1, e1), y = dot(e1, e2), z = dot(e2, e2), det = x * z - y * y; if (det < 40000) continue
    const [w, h] = size(q.sh), aff = (i: number, k: number): V3 => { const v1 = (b[i] - a[i]) * k, v2 = (c[i] - a[i]) * k, s = (v1 * z - v2 * y) / det, r = (v2 * x - v1 * y) / det; return [0, 1, 2].map(j => s * e1[j] + r * e2[j]) as V3 }, U = aff(3, w), V = aff(4, h); if (dot(U, U) < 1e-6 || dot(V, V) < 1e-6) continue
    let [n, d] = planeOf(P); if (n[2] < 0) { n = [-n[0], -n[1], -n[2]]; d = -d } if (n[2] < .25) continue
    have.push({ sh: q.sh, t: uvParams(n, d, U, V, 0, 0), n, d, m: [0, 1, 2].map(k => (P[0][k] + P[1][k] + P[2][k]) / 3) as V3, a: Math.sqrt(det), out: true })
  }
  for (const q of todo) {
    const up = q.n[2] > .25, down = q.n[2] < -.5; let best: typeof have[0] | null = null, w = 1e9
    for (const h of have) {
      const bad = BAD.test(h.sh) && !(up && ROOF.test(h.sh)) || !up && SNOWY.test(h.sh), same = dot(h.n, q.n)
      const c = Math.hypot(...sub(h.m, q.m)) + Math.abs(h.m[2] - q.m[2]) + (h.out ? 0 : 1200) + (bad ? 900 : 0) + (up !== h.n[2] > .25 ? 1500 : 0) + (down !== h.n[2] < -.5 ? 200 : 0) + (up && q.n[2] < .95 && !ROOF.test(h.sh) ? 700 : 0) + (!up && ROOF.test(h.sh) ? 900 : 0) + (same > .99 && Math.abs(h.d - q.d) < 2 ? -150 : 0) + (h.a < 3000 ? 200 : 0)
      if (c < w) { w = c; best = h }
    }
    if (!best) continue
    const [U, V, ou, ov] = uvVectors(best.n, best.t), h: V3 = Math.abs(q.n[2]) > .95 ? [1, 0, 0] : unit(cross([0, 0, 1], q.n)), v = unit(cross(q.n, h)), k = v[2] > 0 || Math.abs(q.n[2]) > .95 ? -1 : 1, su = Math.hypot(...U), sv = Math.hypot(...V)
    q.f.dressed = true; q.f.sh = best.sh; q.f.t = [...uvParams(q.n, q.d, [h[0] * su, h[1] * su, h[2] * su], [v[0] * k * sv, v[1] * k * sv, v[2] * k * sv], ou, ov), 0, 0, 0, 0]
  }
  return todo.length
}
