/** Two pictures on the same place flicker, in the editor and in the game. Here every place of a stock building keeps one:
 *  first what the original map draws there, then the face that was dressed later. What is left of the other one is drawn as flat pieces. */
import { Brush, CAULK, Patch, cornersOf, dot, sub, cross, uvVectors, type Face, type Prim, type PVert, type V3 } from './mapfile.ts'
type P2 = [number, number]
interface Side { n: V3; d: number; ax: [number, number]; k: number; poly: P2[]; b: [number, number, number, number]; area: number; sh: string; rank: number; part: number; at: number; q: Brush | Patch; f?: Face; /** a triangle of a sheet, with its corners */ v?: PVert[] }
/** narrower pieces than this stop the compiler of the game */
const THIN = 1
const HIDDEN = /^(common|sky|sfx)\//
const areaOf = (p: P2[]) => { let a = 0; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - u[1] * v[0] } return a / 2 }
const round = (p: P2[]) => areaOf(p) < 0 ? p.slice().reverse() : p
/** the parts of a convex shape on both sides of the line a-b: [left, right] */
function split(p: P2[], a: P2, b: P2): [P2[], P2[]] {
  const L: P2[] = [], R: P2[] = [], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, f = (q: P2) => ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / l
  for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length], x = f(u), y = f(v); if (x >= -.02) L.push(u); if (x <= .02) R.push(u); if (x > .02 && y < -.02 || x < -.02 && y > .02) { const t = x / (x - y), c: P2 = [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; L.push(c); R.push(c) } }
  return [L, R]
}
/** what is common to two convex shapes that run the same way round */
export const common = (p: P2[], q: P2[]) => { let o = p; for (let i = 0; i < q.length && o.length > 2; i++) o = split(o, q[i], q[(i + 1) % q.length])[0]; return o.length > 2 ? o : [] }
/** a convex shape without another one: convex pieces */
export function without(p: P2[], q: P2[]): P2[][] { const out: P2[][] = []; let o = p; for (let i = 0; i < q.length && o.length > 2; i++) { const [l, r] = split(o, q[i], q[(i + 1) % q.length]); if (r.length > 2 && areaOf(r) > .5) out.push(r); o = l } return out }
const side = (n: V3, d: number, v: V3[], o: Pick<Side, 'sh' | 'rank' | 'at' | 'q' | 'f' | 'v'>): Side => {
  let m = 0; for (let k = 1; k < 3; k++) if (Math.abs(n[k]) > Math.abs(n[m]) + 1e-6) m = k; const ax = [0, 1, 2].filter(k => k !== m) as [number, number], poly = round(v.map(p => [p[ax[0]], p[ax[1]]] as P2)), X = poly.map(p => p[0]), Y = poly.map(p => p[1])
  return { n, d, ax, k: Math.abs(n[m]), poly, b: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], area: areaOf(poly) / Math.abs(n[m]), part: 0, ...o }
}
const unit = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
/** how far the first plane lies before the second in the middle of what both cover */
const gap = (a: Side, b: Side) => { const [i, j] = a.ax, m = 3 - i - j, x = (Math.max(a.b[0], b.b[0]) + Math.min(a.b[2], b.b[2])) / 2, y = (Math.max(a.b[1], b.b[1]) + Math.min(a.b[3], b.b[3])) / 2, z = (s: Side) => (s.d - s.n[i] * x - s.n[j] * y) / s.n[m]; return a.ax[0] !== b.ax[0] || a.ax[1] !== b.ax[1] ? 9 : (z(a) - z(b)) * a.n[m] }
const near = (a: Side, b: Side) => a.b[0] < b.b[2] - .1 && b.b[0] < a.b[2] - .1 && a.b[1] < b.b[3] - .1 && b.b[1] < a.b[3] - .1 && dot(a.n, b.n) > .9995 && Math.abs(gap(a, b)) < .3

/** where a place of a triangle lies on its picture */
function onTri(t: PVert[], i: number, j: number) { const [a, b, c] = t, x1 = b[i] - a[i], y1 = b[j] - a[j], x2 = c[i] - a[i], y2 = c[j] - a[j], D = x1 * y2 - x2 * y1 || 1; return (v: V3): P2 => { const x = v[i] - a[i], y = v[j] - a[j], p = (x * y2 - x2 * y) / D, q = (x1 * y - x * y1) / D; return [a[3] + (b[3] - a[3]) * p + (c[3] - a[3]) * q, a[4] + (b[4] - a[4]) * p + (c[4] - a[4]) * q] } }
/** finds what may lie on the same place without looking at everything */
class Map2 {
  m = new Map<string, Side[]>()
  cells(s: Side) { const o: string[] = [], a = s.n.findIndex((_, k) => !s.ax.includes(k)), g = s.n[a] < 0 ? '-' : '+'; for (let x = Math.floor(s.b[0] / 160); x <= Math.floor(s.b[2] / 160); x++) for (let y = Math.floor(s.b[1] / 160); y <= Math.floor(s.b[3] / 160); y++) o.push(a + g + x + ',' + y); return o }
  add(s: Side) { for (const k of this.cells(s)) { const l = this.m.get(k); l ? l.push(s) : this.m.set(k, [s]) } }
  /** in the order they were put in, each one once */
  at(s: Side, ok: (t: Side) => boolean) { const C = this.cells(s), R = new Set<Side>(); for (const k of C) for (const t of this.m.get(k) ?? []) if (!R.has(t) && ok(t) && near(s, t)) R.add(t); return [...R] }
}
/** `alpha`: 0 whole, 1 with holes, 2 blended over what is behind it. `stock`: the triangles the original map draws.
 *  Nothing that was given is changed and the pieces keep their order; new ones come last. */
export function oneFace(prims: Prim[], alpha: (sh: string) => number, size: (sh: string) => [number, number], stock: { sh: string; p: number[] }[] = []): Prim[] {
  const out = prims.slice(), all: Side[] = [], more: Prim[] = []
  const H = new Map2(), put = (s: Side) => { all.push(s); H.add(s) }
  prims.forEach((q, at) => {
    if (q instanceof Brush) { const pl = q.planes() as [V3, number][], c = cornersOf(pl); q.faces.forEach((f, i) => { if (HIDDEN.test(f.sh) || alpha(f.sh) === 2) return; const [n, d] = pl[i], v = c.filter(p => Math.abs(dot(n, p) - d) < .15); if (v.length < 3) return; const m = [0, 1, 2].map(k => v.reduce((a, p) => a + p[k], 0) / v.length) as V3, a = sub(v[0], m), w = cross(n, a), g = (p: V3) => { const e = sub(p, m); return Math.atan2(dot(e, w), dot(e, a)) }; v.sort((x, y) => g(x) - g(y)); put(side(n, d, v, { sh: f.sh, rank: f.dressed ? 1 : 2, at, q, f })) }) }
    else if (q instanceof Patch && !HIDDEN.test(q.sh) && alpha(q.sh) !== 2) for (let r = 0; r + 1 < q.rows.length; r++) for (let c = 0; c + 1 < q.rows[r].length; c++) {
      const [a, b, e, g] = [q.rows[r][c], q.rows[r + 1][c], q.rows[r][c + 1], q.rows[r + 1][c + 1]]
      for (const w of [[a, b, e], [b, g, e]]) { const v = w.map(x => [x[0], x[1], x[2]] as V3), n0 = cross(sub(v[1], v[0]), sub(v[2], v[0])); if (Math.hypot(...n0) < .5) continue; const n = unit(n0); put(side(n, dot(n, v[0]), v, { sh: q.sh, rank: 3, at, q, v: w })) }
    }
  })
  // how much of its own picture the original map shows on a face: a face that lies under another one was cut there
  const T = new Map2(); for (const t of stock) { const v = [0, 3, 6].map(k => t.p.slice(k, k + 3) as V3), n0 = cross(sub(v[1], v[0]), sub(v[2], v[0])); if (Math.hypot(...n0) < .5) continue; for (const z of [1, -1]) { const n = unit(n0).map(x => x * z) as V3; T.add(side(n, dot(n, v[0]), v, { sh: t.sh, rank: 0, at: 0, q: null as any })) } }
  const rivals = (s: Side) => H.at(s, t => t.q !== s.q)
  for (const s of all) if (s.rank === 2) { let a = 0; for (const t of T.at(s, t => t.sh === s.sh)) a += areaOf(common(s.poly, t.poly)); s.part = Math.round(Math.min(1, a / s.k / s.area) * 20) }
  const over = (a: Side, b: Side) => (a.rank - b.rank || a.part - b.part || b.area - a.area || b.at - a.at) > 0, lift = new Map<Patch, V3>(), cut = new Map<Brush, Set<Face>>(), torn = new Map<Patch, Side[]>(), behind = new Set<Side>(), left = new Map<Side, Prim[]>()
  for (const s of all) {
    const L = rivals(s).filter(t => { const c = common(s.poly, t.poly); return c.length > 2 && areaOf(c) / s.k > 4 })
    if (s.q instanceof Patch && alpha(s.sh) === 1 && L.some(t => alpha(t.sh) === 0)) lift.set(s.q, s.n) // a grating on a wall stands before it
    const C = L.filter(t => over(t, s) && (alpha(t.sh) === 0 || t.sh === s.sh)); if (!C.length) continue
    let rest = [s.poly]; for (const t of C) rest = rest.flatMap(r => common(r, t.poly).length ? without(r, t.poly) : [r]); const every = rest; rest = rest.filter(r => { const X = r.map(p => p[0]), Y = r.map(p => p[1]); return areaOf(r) / Math.hypot(Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)) > THIN })
    // what is left moves to the height of what lies beside it, else a hair of light shows between the two
    const up = C.reduce((a, t) => { const g = gap(t, s); return Math.abs(g) > Math.abs(a) ? g : a }, 0), [w, h] = size(s.sh), [i, j] = s.ax, m = 3 - i - j, uv = s.v ? onTri(s.v, i, j) : (([U, V, ou, ov]) => (v: V3): P2 => [(dot(v, U) + ou) / w, (dot(v, V) + ov) / h])(uvVectors(s.n, s.f!.t)), bits: Prim[] = []
    const at = (p: P2, h = up): PVert => { const v: V3 = [0, 0, 0]; v[i] = p[0]; v[j] = p[1]; v[m] = (s.d - s.n[i] * p[0] - s.n[j] * p[1]) / s.n[m]; const t = uv(v); return [v[0] + s.n[0] * h, v[1] + s.n[1] * h, v[2] + s.n[2] * h, ...t, 255, 255, 255, 255] }
    const lay = (r: P2[], h: number) => { let c = r.map(p => at(p, h)); const v = c.map(p => [p[0], p[1], p[2]] as V3); let n: V3 = [0, 0, 0]; for (let k = 1; k + 1 < v.length; k++) { const e = cross(sub(v[k], v[0]), sub(v[k + 1], v[0])); n = [n[0] + e[0], n[1] + e[1], n[2] + e[2]] } if (dot(n, s.n) > 0) c = c.reverse()
      if (c.length === 4 && [0, 1, 2, 3].every(k => Math.hypot(...cross(sub(c[(k + 1) % 4].slice(0, 3) as V3, c[k].slice(0, 3) as V3), sub(c[(k + 2) % 4].slice(0, 3) as V3, c[k].slice(0, 3) as V3))) > 2)) bits.push(new Patch(s.sh, [[c[0], c[1]], [c[3], c[2]]]))
      else for (let k = 1; k + 1 < c.length; k++) if (Math.hypot(...cross(sub(c[k].slice(0, 3) as V3, c[0].slice(0, 3) as V3), sub(c[k + 1].slice(0, 3) as V3, c[0].slice(0, 3) as V3))) > 2) bits.push(new Patch(s.sh, [[c[0], c[k]], [c[k + 1], c[k + 1]]])) }
    for (const r of rest) lay(r, up)
    // sheets of the original map do not always meet: behind such a crack the covered face stays, a little further back
    if (every.length > rest.length) lay(s.poly, -.6 - .35 * (L.filter(t => behind.has(t)).length)), behind.add(s)
    if (s.q instanceof Patch) { left.set(s, bits); (torn.get(s.q) ?? torn.set(s.q, []).get(s.q)!).push(s); continue }
    more.push(...bits); const B = s.q; (cut.get(B) ?? cut.set(B, new Set()).get(B)!).add(s.f!)
  }
  // a sheet that lost a part: its other triangles stay as they are
  for (const s of all) if (s.q instanceof Patch && torn.has(s.q)) { if (left.has(s)) more.push(...left.get(s)!); else more.push(new Patch(s.sh, [[s.v![0], s.v![2]], [s.v![1], s.v![1]]])) }
  out.forEach((q, i) => {
    if (q instanceof Brush && cut.has(q)) { const g = cut.get(q)!, b = new Brush(q.faces.map(f => g.has(f) ? { p: f.p, sh: CAULK, t: [...f.t] } : f)); b.detail = q.detail; b.lvl = q.lvl; b.fit = q.fit; out[i] = b }
    else if (q instanceof Patch && lift.has(q)) { const n = lift.get(q)!; out[i] = new Patch(q.sh, q.rows.map(r => r.map(v => [v[0] + n[0] * .5, v[1] + n[1] * .5, v[2] + n[2] * .5, ...v.slice(3)] as PVert)), q.res) }
  })
  return [...out.filter(q => !torn.has(q as Patch)), ...more]
}
