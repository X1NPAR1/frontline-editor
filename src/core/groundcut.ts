/** Ground painted with caulk: squares that are not drawn but still carry whoever walks there. */
import { Patch, box, prism } from './mapfile.ts'
import { simplify } from './lines.ts'
import type { Brush, PVert } from './mapfile.ts'
import type { Terrain } from './schema.ts'
/** side of one square; half a cell of the ground */
export const SQ = 64
export const CAULK = 'common/caulk'
export const sqSide = (T: Terrain) => Math.round((T.n - 1) * T.cell / SQ)
/** number of the square at a place, -1 outside the map */
export function sqAt(T: Terrain, x: number, y: number) { const m = sqSide(T), h = m * SQ / 2, i = Math.floor((x + h) / SQ), j = Math.floor((y + h) / SQ); return i < 0 || j < 0 || i >= m || j >= m ? -1 : j * m + i }
/** the corner of a square with the smallest x and y */
export function sqPos(T: Terrain, k: number): [number, number] { const m = sqSide(T); return [(k % m) * SQ - m * SQ / 2, Math.floor(k / m) * SQ - m * SQ / 2] }
/** paints or cleans every square whose middle lies in the circle, and always the one under the middle */
export function brushSquares(T: Terrain, x: number, y: number, r: number, off: boolean, of: 'cut' | 'gone' = 'cut'): number[] | undefined {
  const S = new Set(T[of] ?? []), n = S.size; for (const k of squaresAt(T, x, y, r)) off ? S.delete(k) : S.add(k)
  return S.size === n ? undefined : [...S].sort((a, b) => a - b)
}
export function squaresAt(T: Terrain, x: number, y: number, r: number): number[] {
  const o: number[] = [], c = sqAt(T, x, y); if (c >= 0) o.push(c)
  for (let a = x - r; a <= x + r + SQ; a += SQ) for (let b = y - r; b <= y + r + SQ; b += SQ) { const k = sqAt(T, a, b); if (k < 0 || k === c) continue; const [u, v] = sqPos(T, k); if (Math.hypot(u + SQ / 2 - x, v + SQ / 2 - y) <= r) o.push(k) }
  return o
}
/** the same squares on a map of another size */
export function moveSquares(a: Terrain, b: Terrain, of: 'cut' | 'gone' = 'cut'): number[] | undefined { const L = (a[of] ?? []).map(k => { const [x, y] = sqPos(a, k); return sqAt(b, x + SQ / 2, y + SQ / 2) }).filter(k => k >= 0); return L.length ? L : undefined }
/** whole rectangles out of a field of yes and no */
function rects(nu: number, nv: number, on: (u: number, v: number) => boolean): [number, number, number, number][] {
  const used = new Uint8Array(nu * nv), out: [number, number, number, number][] = [], free = (u: number, v: number) => !used[v * nu + u] && on(u, v)
  for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) {
    if (!free(u, v)) continue; let a = u + 1, b = v + 1; while (a < nu && free(a, v)) a++; for (; b < nv; b++) { let ok = true; for (let i = u; i < a; i++) if (!free(i, b)) { ok = false; break } if (!ok) break }
    for (let j = v; j < b; j++) for (let i = u; i < a; i++) used[j * nu + i] = 1; out.push([u, v, a, b])
  } return out
}
/** takes the painted squares out of the ground and lays caulk of the same shape in their place */
export function cutGround(P: Patch[], T: Terrain): Patch[] {
  if (!T.cut?.length && !T.gone?.length) return P
  const no = new Set(T.gone ?? []), C = new Set([...(T.cut ?? []), ...no]), out: Patch[] = [], laid = new Set<string>()
  for (const q of P) {
    const R = q.rows, X = R.map(r => r[0][0]), Y = R[0].map(v => v[1]), hit = (x: number, y: number) => C.has(sqAt(T, x, y))
    // which steps have to be halved so that no step is longer than a square
    const fine = (L: number[]) => { const o: [number, number][] = []; for (let i = 0; i + 1 < L.length; i++) { const k = Math.max(1, Math.round(Math.abs(L[i + 1] - L[i]) / SQ)); for (let j = 0; j < k; j++) o.push([i, j / k]) } o.push([L.length - 2, 1]); return o }
    const U = fine(X), V = fine(Y), at = (L: number[], [i, f]: [number, number]) => L[i] + (L[i + 1] - L[i]) * f, x = U.map(u => at(X, u)), y = V.map(v => at(Y, v))
    const cut = (u: number, v: number) => hit((x[u] + x[u + 1]) / 2, (y[v] + y[v + 1]) / 2); let any = false
    for (let u = 0; u + 1 < x.length && !any; u++) for (let v = 0; v + 1 < y.length; v++) if (cut(u, v)) { any = true; break } if (!any) { out.push(q); continue }
    // corners on the triangles the ground is made of
    const up = X[1] > X[0], right = Y[1] > Y[0], vert = (u: number, v: number): PVert => {
      const [i, f] = U[u], [j, g] = V[v], a = up ? f : 1 - f, b = right ? g : 1 - g, c = (s: number, t: number) => R[i + +(up ? s : 1 - s)][j + +(right ? t : 1 - t)], A = c(0, 0), B = c(1, 0), D = c(0, 1), E = c(1, 1)
      return A.map((_, k) => a + b <= 1 ? A[k] + (B[k] - A[k]) * a + (D[k] - A[k]) * b : E[k] + (D[k] - E[k]) * (1 - a) + (B[k] - E[k]) * (1 - b)).map((n, k) => k > 4 ? Math.round(n) : n) as PVert }
    const part = (sh: string, [a, b, c, d]: [number, number, number, number]) => { const l: PVert[][] = []; for (let u = a; u <= c; u++) { const r: PVert[] = []; for (let v = b; v <= d; v++) r.push(vert(u, v)); l.push(r) } out.push(new Patch(sh, l, q.res).up()) }
    const nu = x.length - 1, nv = y.length - 1; for (const r of rects(nu, nv, (u, v) => !cut(u, v))) part(q.sh, r)
    // the lowest layer comes first: only that one is replaced
    const key = (u: number, v: number) => `${Math.round((x[u] + x[u + 1]) / 2)} ${Math.round((y[v] + y[v + 1]) / 2)}`, fresh = rects(nu, nv, (u, v) => cut(u, v) && !no.has(sqAt(T, (x[u] + x[u + 1]) / 2, (y[v] + y[v + 1]) / 2)) && !laid.has(key(u, v))); for (const r of fresh) { part(CAULK, r); for (let u = r[0]; u < r[2]; u++) for (let v = r[1]; v < r[3]; v++) laid.add(key(u, v)) }
  } return out
}
/** Where many paints lie on top of each other, the lower ones hardly show. Names the squares of each layer of which less than `part` is seen; the lowest layer, on which one walks, always stays. */
function buried(P: Patch[], part: number): Map<Patch, Set<number>> {
  const at = new Map<string, { q: Patch; i: number; z: number; a: number[] }[]>(), out = new Map<Patch, Set<number>>()
  for (const q of P) { const R = q.rows, nv = R[0].length - 1; for (let u = 0; u + 1 < R.length; u++) for (let v = 0; v < nv; v++) { const C = [R[u][v], R[u + 1][v], R[u][v + 1], R[u + 1][v + 1]].sort((a, b) => a[0] - b[0] || a[1] - b[1]), k = `${C[0][0]} ${C[0][1]} ${C[3][0]} ${C[3][1]}`, e = { q, i: u * nv + v, z: C[0][2] + C[3][2], a: C.map(c => c[8] / 255) }; const l = at.get(k); if (l) l.push(e); else at.set(k, [e]) } }
  for (const l of at.values()) { if (l.length < 2) continue; l.sort((a, b) => a.z - b.z); const low = l.shift()!; if (!low.a.every(a => a === 1)) continue
    for (;;) { const over = [1, 1, 1, 1]; let worst = -1, least = part; for (let i = l.length; i-- > 0;) { const see = Math.max(...l[i].a.map((a, c) => a * over[c])); l[i].a.forEach((a, c) => { over[c] *= 1 - a }); if (see < least) { least = see; worst = i } }
      if (worst < 0) break; const [e] = l.splice(worst, 1); let s = out.get(e.q); if (!s) out.set(e.q, s = new Set()); s.add(e.i) } }
  return out
}
/** What is painted on the ground lies over it as a layer of its own. Where nothing of a layer can be seen it is left out: on a map with much paint that was a third of all faces, and the map tool can only take so many. `least`: the faintest paint that counts, of 255 */
export function seenGround(P: Patch[], least = 4, /** leaves out paint of which less than this share shows */ part = 0): Patch[] {
  const off = part ? buried(P, part) : null; return P.flatMap(q => {
    const R = q.rows, nu = R.length - 1, nv = R[0].length - 1, gone = off?.get(q), on = (u: number, v: number) => !gone?.has(u * nv + v) && Math.max(R[u][v][8], R[u + 1][v][8], R[u][v + 1][8], R[u + 1][v + 1][8]) > least; let n = 0; for (let u = 0; u < nu; u++) for (let v = 0; v < nv; v++) n += +on(u, v)
    return n === nu * nv ? [q] : n ? rects(nu, nv, on).map(([a, b, c, d]) => new Patch(q.sh, R.slice(a, c + 1).map(r => r.slice(b, d + 1)), q.res)) : []
  })
}
/** The game lets everything fall through a surface of caulk, so blocks with exactly the shape of the ground take its place. */
export function caulkFloor(q: Patch, slack = .02): Brush[] {
  const R = q.rows, up = R[1][0][0] > R[0][0][0], right = R[0][1][1] > R[0][0][1], nu = R.length - 1, nv = R[0].length - 1, V = (u: number, v: number) => R[up ? u : nu - u][right ? v : nv - v], out: Brush[] = []
  const put = (l: PVert[]) => out.push(prism(l.map(v => [v[0], v[1]] as [number, number]), Math.floor(Math.min(...l.map(v => v[2]))) - 16, l.map(v => v[2]), CAULK))
  const go = (a: number, b: number, c: number, d: number) => {
    const A = V(a, b), B = V(c, b), D = V(a, d), E = V(c, d), sx = (B[2] - A[2]) / (B[0] - A[0]), sy = (D[2] - A[2]) / (D[1] - A[1]); let flat = true
    for (let u = a; u <= c && flat; u++) for (let v = b; v <= d; v++) { const w = V(u, v); if (Math.abs(A[2] + (w[0] - A[0]) * sx + (w[1] - A[1]) * sy - w[2]) > slack) { flat = false; break } }
    if (flat) put([A, B, slack > .02 ? E.map((n, k) => k === 2 ? B[2] + D[2] - A[2] : n) as PVert : E, D]); else if (c - a === 1 && d - b === 1) { put([A, B, D]); put([B, E, D]) } else if (c - a >= d - b) { const m = (a + c) >> 1; go(a, b, m, d); go(m, b, c, d) } else { const m = (b + d) >> 1; go(a, b, c, m); go(a, m, c, d) }
  }; go(0, 0, nu, nv); return out
}
/** The game holds 65536 brush sides in all. On hills a large painted area would need more: far from everything the unseen floor may then be a little coarser. */
export const FLOORSIDES = 22000
export function caulkFloors(P: Patch[], busy: (x: number, y: number) => number, most = FLOORSIDES): Brush[] {
  const near = P.map(q => { const v = q.rows.flat(), X = v.map(a => a[0]), Y = v.map(a => a[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y); return busy((a + b) / 2, (c + d) / 2) - Math.hypot(b - a, d - c) / 2 < 500 }); let out: Brush[] = []
  for (const s of [.02, 1, 3, 8, 16, 32, 64, 128]) { out = P.flatMap((q, i) => caulkFloor(q, near[i] ? Math.min(s, 1) : s)); if (out.reduce((n, b) => n + b.faces.length, 0) <= most) break } return out
}
/** Takes the ground away inside turned rectangles, exactly along their sides: a cellar lies there. What is left of a cut square is laid as single triangles. */
export interface Dig { x: number; y: number; yaw: number; w: number; l: number; /** any convex shape in place of the rectangle, counter clockwise */ poly?: [number, number][] }
export function digGround(P: Patch[], digs: Dig[]): Patch[] {
  if (!digs.length) return P; const D = digs.map(q => { if (q.poly) { const r = Math.max(...q.poly.map(v => Math.hypot(v[0] - q.x, v[1] - q.y))); return { q, r, side: q.poly.map((v, i): [number, number, number] => { const w = q.poly![(i + 1) % q.poly!.length], l = Math.hypot(w[0] - v[0], w[1] - v[1]) || 1, a = (w[1] - v[1]) / l, b = -(w[0] - v[0]) / l; return [a, b, a * v[0] + b * v[1]] }) } } const f = q.yaw * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), r = Math.hypot(q.w, q.l) / 2, e: [number, number, number][] = [[c, s, q.w / 2], [-c, -s, q.w / 2], [-s, c, q.l / 2], [s, -c, q.l / 2]]; return { q, r, side: e.map(([a, b, h]): [number, number, number] => [a, b, a * q.x + b * q.y + h]) } }), out: Patch[] = []
  const mix = (a: PVert, b: PVert, t: number) => a.map((v, k) => { const n = v + (b[k] - v) * t; return k > 4 ? Math.round(n) : n }) as PVert
  for (const p of P) {
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9; for (const r of p.rows) for (const v of r) { if (v[0] < ax) ax = v[0]; if (v[0] > bx) bx = v[0]; if (v[1] < ay) ay = v[1]; if (v[1] > by) by = v[1] } const E = D.filter(d => ax < d.q.x + d.r && bx > d.q.x - d.r && ay < d.q.y + d.r && by > d.q.y - d.r); if (!E.length) { out.push(p); continue }
    const R = p.rows, nu = R.length - 1, nv = R[0].length - 1, hit = (u: number, v: number) => { const c = [R[u][v], R[u + 1][v], R[u + 1][v + 1], R[u][v + 1]]; return E.filter(d => d.side.every(([a, b, k]) => c.some(q => a * q[0] + b * q[1] < k - .01)) && Math.min(...c.map(q => q[0])) < d.q.x + d.r && Math.max(...c.map(q => q[0])) > d.q.x - d.r && Math.min(...c.map(q => q[1])) < d.q.y + d.r && Math.max(...c.map(q => q[1])) > d.q.y - d.r) }
    let any = false; for (let u = 0; u < nu && !any; u++) for (let v = 0; v < nv; v++) if (hit(u, v).length) { any = true; break } if (!any) { out.push(p); continue }
    for (const [a, b, c, d] of rects(nu, nv, (u, v) => !hit(u, v).length)) out.push(new Patch(p.sh, R.slice(a, c + 1).map(r => r.slice(b, d + 1)), p.res))
    for (let u = 0; u < nu; u++) for (let v = 0; v < nv; v++) { const H = hit(u, v); if (!H.length) continue
      let L: PVert[][] = [[R[u][v], R[u + 1][v], R[u][v + 1]], [R[u + 1][v], R[u + 1][v + 1], R[u][v + 1]]]
      for (const d of H) { const next: PVert[][] = []; for (let poly of L) for (const [a, b, k] of d.side) { // what lies outside this side stays, the rest goes on to the next side
            const s = poly.map(q => a * q[0] + b * q[1] - k), far: PVert[] = [], near: PVert[] = []
            poly.forEach((q, i) => { const j = (i + 1) % poly.length; if (s[i] >= 0) far.push(q); if (s[i] <= 0) near.push(q); if (s[i] * s[j] < 0) { const m = mix(q, poly[j], s[i] / (s[i] - s[j])); far.push(m); near.push(m) } })
            if (far.length > 2) next.push(far); poly = near; if (poly.length < 3) break } L = next }
      for (const l of L) for (let i = 1; i + 1 < l.length; i++) { const [a, b, c] = [l[0], l[i], l[i + 1]]; if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 1) continue; out.push(new Patch(p.sh, [[a, c], [b, c]], p.res).up()) } }
  } return out
}
/** is there no ground at a place; also for places outside the map, where the nearest square counts */
export function goneAt(T: Terrain): (x: number, y: number) => boolean {
  if (!T.gone?.length) return () => false; const S = new Set(T.gone), h = sqSide(T) * SQ / 2 - 1; return (x, y) => S.has(sqAt(T, Math.max(-h, Math.min(h, x)), Math.max(-h, Math.min(h, y))))
}
/** what lies on the ground (roads, water, the land far away) ends where the ground ends */
export function keepGround(P: Patch[], gone: (x: number, y: number) => boolean, all = true): Patch[] {
  const out: Patch[] = []; for (const q of P) {
    const R = q.rows, nu = R.length - 1, nv = R[0].length - 1, off = (u: number, v: number) => { const c = [R[u][v], R[u + 1][v], R[u + 1][v + 1], R[u][v + 1]], x = c.reduce((s, k) => s + k[0], 0) / 4, y = c.reduce((s, k) => s + k[1], 0) / 4; return gone(x, y) || all && c.some(k => gone(k[0] + (x - k[0]) * .2, k[1] + (y - k[1]) * .2)) }
    let any = false; for (let u = 0; u < nu && !any; u++) for (let v = 0; v < nv; v++) if (off(u, v)) { any = true; break } if (!any) { out.push(q); continue }
    for (const [a, b, c, d] of rects(nu, nv, (u, v) => !off(u, v))) out.push(new Patch(q.sh, R.slice(a, c + 1).map(r => r.slice(b, d + 1)), q.res))
  } return out
}
/** The line of the border: a square inside the map, or, where ground was erased, the shape of what is left. */
const rims = new WeakMap<object, [number, number][][]>()
export function rimPoints(T: Terrain, /** the way up to 0.20.1: strips beside the large part were left out */ old = false): [number, number][] {
  const w = rims.get(T) ?? []; if (!rims.has(T)) rims.set(T, w); return (w[+old] ??= rimOf(T, old)).map(q => [...q])
}
/** The squares of land the one large outline leaves out although a man can walk there, such as a road drawn beside the field: a narrow place gets its border closer to the edge. A way joins every such part to the rest. */
function strips(A: Set<number>, D: Float32Array, m: number, r0: number): Set<number> {
  const far = (S: Iterable<number>) => { const E = new Float32Array(m * m).fill(1e6); for (const k of S) E[k] = 0; const see = (i: number, j: number, k: number, a: number, b: number, c: number) => { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < m && v < m && E[v * m + u] + c < E[k]) E[k] = E[v * m + u] + c }
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const k = j * m + i; see(i, j, k, -1, 0, 1); see(i, j, k, 0, -1, 1); see(i, j, k, -1, -1, 1.414); see(i, j, k, 1, -1, 1.414) } for (let j = m - 1; j >= 0; j--) for (let i = m - 1; i >= 0; i--) { const k = j * m + i; see(i, j, k, 1, 0, 1); see(i, j, k, 0, 1, 1); see(i, j, k, 1, 1, 1.414); see(i, j, k, -1, 1, 1.414) } return E }
  // half the width of the land around every square: the largest circle on land that covers it
  const W = new Float32Array(m * m); for (const h of [2.5, 3.5, 4.5, 6, 8, 10, 13, 17, 22, 28]) { const C: number[] = []; for (let k = 0; k < m * m; k++) if (D[k] >= h) C.push(k); if (!C.length) break; const E = far(C); for (let k = 0; k < m * m; k++) if (D[k] && E[k] < h) W[k] = h }
  const inside = (k: number) => W[k] > 0 && D[k] * SQ - 32 >= Math.max(60, Math.min(700, W[k] * SQ * .5)), E = far(A), left = (k: number) => E[k] * SQ > r0 * 1.6 + 100, done = new Uint8Array(m * m), parts: number[][] = []
  const beside = (k: number): number[] => { const i = k % m, o: number[] = []; if (i) o.push(k - 1); if (i < m - 1) o.push(k + 1); if (k >= m) o.push(k - m); if (k < m * m - m) o.push(k + m); return o }
  for (let s = 0; s < m * m; s++) { if (done[s] || !inside(s)) continue; const Q = [s]; done[s] = 1; let n = 0; for (let q = 0; q < Q.length; q++) { if (left(Q[q])) n++; for (const k of beside(Q[q])) if (!done[k] && inside(k)) { done[k] = 1; Q.push(k) } } if (n >= 12) parts.push(Q) }
  if (!parts.length) return A
  const R = new Set(A); let open = parts.map(Q => ({ Q, half: Math.max(1.5, [...Q.map(k => D[k])].sort((a, b) => a - b)[Q.length >> 1] * .55) }))
  while (open.length) { // the nearest part first: the others may hang on it
    const C = new Float32Array(m * m).fill(1e9), from = new Int32Array(m * m).fill(-1), of = new Map<number, typeof open[0]>(); for (const o of open) for (const k of o.Q) of.set(k, o); const B: number[][] = [[]]; for (const k of R) { C[k] = 0; B[0].push(k) }
    let hit = -1; for (let c = 0; c < B.length && hit < 0; c++) for (const k of B[c] ?? []) { if (Math.floor(C[k]) !== c) continue; if (of.has(k)) { hit = k; break } for (const q of beside(k)) { if (D[q] < 1.5) continue; const n = C[k] + 1 + Math.floor(12 / D[q]); if (n < C[q]) { C[q] = n; from[q] = k; (B[n] ??= []).push(q) } } }
    if (hit < 0) break; const o = of.get(hit)!; o.Q.forEach(k => R.add(k))
    for (let k = hit; k >= 0; k = from[k]) { const r = Math.max(1, Math.min(o.half, D[k] * .5)), i = k % m, j = (k - i) / m; for (let b = -Math.ceil(r); b <= r; b++) for (let a = -Math.ceil(r); a <= r; a++) { const u = i + a, v = j + b; if (Math.hypot(a, b) <= r && u >= 0 && v >= 0 && u < m && v < m && D[v * m + u] > 1.2) R.add(v * m + u) } }
    open = open.filter(q => q !== o)
  } return R
}
function rimOf(T: Terrain, old: boolean): [number, number][] {
  const m = sqSide(T), h = m * SQ / 2, H = h - 700, plain: [number, number][] = [[-H, -H], [H, -H], [H, H], [-H, H]]; if (!T.gone?.length) return plain
  const D = new Float32Array(m * m).fill(1e6); for (const k of T.gone) D[k] = 0
  // how far every square is from nothing
  const see = (i: number, j: number, k: number, a: number, b: number, c: number) => { const u = i + a, v = j + b, d = u < 0 || v < 0 || u >= m || v >= m ? 0 : D[v * m + u]; if (d + c < D[k]) D[k] = d + c }
  for (let r = 0; r < 2; r++) { for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const k = j * m + i; if (!D[k]) continue; see(i, j, k, -1, 0, 1); see(i, j, k, 0, -1, 1); see(i, j, k, -1, -1, 1.414); see(i, j, k, 1, -1, 1.414) } for (let j = m - 1; j >= 0; j--) for (let i = m - 1; i >= 0; i--) { const k = j * m + i; if (!D[k]) continue; see(i, j, k, 1, 0, 1); see(i, j, k, 0, 1, 1); see(i, j, k, 1, 1, 1.414); see(i, j, k, -1, 1, 1.414) } }
  const left = m * m - T.gone.length, part = (r: number): Set<number> => { let best = new Set<number>(); const done = new Uint8Array(m * m); for (let s = 0; s < m * m; s++) { if (done[s] || D[s] * SQ - 32 < r) continue; const c = new Set([s]), Q = [s]; done[s] = 1; while (Q.length) { const k = Q.pop()!, i = k % m, j = (k - i) / m; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, q = v * m + u; if (u < 0 || v < 0 || u >= m || v >= m || done[q] || D[q] * SQ - 32 < r) continue; done[q] = 1; c.add(q); Q.push(q) } } if (c.size > best.size) best = c } return best }
  // a narrow shape gets a border closer to its edge
  let A = new Set<number>(), r0 = 0; for (const r of [700, 560, 440, 320, 220, 130, 60]) { A = part(r); r0 = r; if (A.size > left * .45) break } if (A.size < 9) return plain
  const big = A; if (!old) A = strips(A, D, m, r0); const narrow = A !== big
  // once round the outside of it, with the land on the left
  const next = new Map<string, [number, number][]>(), put = (a: [number, number], b: [number, number]) => { const k = a.join(); (next.get(k) ?? next.set(k, []).get(k)!).push(b) }
  for (const k of A) { const i = k % m, j = (k - i) / m, on = (u: number, v: number) => u >= 0 && v >= 0 && u < m && v < m && A.has(v * m + u); if (!on(i, j - 1)) put([i, j], [i + 1, j]); if (!on(i + 1, j)) put([i + 1, j], [i + 1, j + 1]); if (!on(i, j + 1)) put([i + 1, j + 1], [i, j + 1]); if (!on(i - 1, j)) put([i, j + 1], [i, j]) }
  let ring: [number, number][] = [], most = 0; while (next.size) { const s = next.keys().next().value as string, L: [number, number][] = [s.split(',').map(Number) as [number, number]]; let d = [0, 0]; for (;;) { const c = L[L.length - 1], k = c.join(), o = next.get(k); if (!o) break; let n = 0; if (o.length > 1) n = o.findIndex(q => (q[0] - c[0]) * -d[1] + (q[1] - c[1]) * d[0] > 0); const b = o.splice(Math.max(0, n), 1)[0]; if (!o.length) next.delete(k); d = [b[0] - c[0], b[1] - c[1]]; L.push(b); if (b.join() === s) break } let a = 0; for (let i = 0; i + 1 < L.length; i++) a += L[i][0] * L[i + 1][1] - L[i + 1][0] * L[i][1]; if (a > most) { most = a; ring = L } }
  const P = ring.slice(0, -1).map(q => [q[0] * SQ - h, q[1] * SQ - h] as [number, number]); if (P.length < 4) return plain
  // start at a corner: the point farthest from the middle, and the one farthest from that
  const far = (x: number, y: number) => P.reduce((b, q, i) => Math.hypot(q[0] - x, q[1] - y) > Math.hypot(P[b][0] - x, P[b][1] - y) ? i : b, 0), mid = [0, 1].map(i => P.reduce((s, q) => s + q[i], 0) / P.length), a = far(mid[0], mid[1]), Q = [...P.slice(a), ...P.slice(0, a)], b = Q.reduce((b, q, i) => Math.hypot(q[0] - Q[0][0], q[1] - Q[0][1]) > Math.hypot(Q[b][0] - Q[0][0], Q[b][1] - Q[0][1]) ? i : b, 0)
  if (narrow) for (const tol of [58, 76, 100]) { const R = [...simplify(Q.slice(0, b + 1), tol).slice(0, -1), ...simplify([...Q.slice(b), Q[0]], tol).slice(0, -1)] as [number, number][]; if (R.length > 2 && (R.length <= 110 || tol === 100)) return R.map(q => [Math.round(q[0]), Math.round(q[1])]) }
  for (const tol of [76, 100, 140, 200, 320]) { const R = [...simplify(Q.slice(0, b + 1), tol).slice(0, -1), ...simplify([...Q.slice(b), Q[0]], tol).slice(0, -1)] as [number, number][]; if (R.length > 2 && (R.length <= 48 || tol === 320)) return R.map(q => [Math.round(q[0]), Math.round(q[1])]) } return plain
}
/** a border that still has the shape the program gave it goes along when the ground changes */
export function followRim<T extends { t: string; p: number[]; yaw: number; locked?: boolean; d: Record<string, any> }>(objs: T[], a: Terrain, b: Terrain): T[] {
  let was: string[] | null = null; return objs.map(o => { if (o.t !== 'edge' || o.locked || o.yaw || o.p[0] || o.p[1] || o.d.bend) return o; was ??= [JSON.stringify(rimPoints(a)), JSON.stringify(rimPoints(a, true))]; return was.includes(JSON.stringify(o.d.pts)) ? { ...o, d: { ...o.d, pts: rimPoints(b) } } : o })
}
