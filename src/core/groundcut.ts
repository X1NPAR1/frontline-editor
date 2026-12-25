/** Ground painted with caulk: squares that are not drawn but still carry whoever walks there. */
import { Patch, prism } from './mapfile.ts'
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
export function brushSquares(T: Terrain, x: number, y: number, r: number, off: boolean): number[] | undefined {
  const S = new Set(T.cut ?? []), n = S.size; for (const k of squaresAt(T, x, y, r)) off ? S.delete(k) : S.add(k)
  return S.size === n ? undefined : [...S].sort((a, b) => a - b)
}
export function squaresAt(T: Terrain, x: number, y: number, r: number): number[] {
  const o: number[] = [], c = sqAt(T, x, y); if (c >= 0) o.push(c)
  for (let a = x - r; a <= x + r + SQ; a += SQ) for (let b = y - r; b <= y + r + SQ; b += SQ) { const k = sqAt(T, a, b); if (k < 0 || k === c) continue; const [u, v] = sqPos(T, k); if (Math.hypot(u + SQ / 2 - x, v + SQ / 2 - y) <= r) o.push(k) }
  return o
}
/** the same squares on a map of another size */
export function moveSquares(a: Terrain, b: Terrain): number[] | undefined { const L = (a.cut ?? []).map(k => { const [x, y] = sqPos(a, k); return sqAt(b, x + SQ / 2, y + SQ / 2) }).filter(k => k >= 0); return L.length ? L : undefined }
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
  if (!T.cut?.length) return P
  const C = new Set(T.cut), out: Patch[] = [], laid = new Set<string>()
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
    const key = (u: number, v: number) => `${Math.round((x[u] + x[u + 1]) / 2)} ${Math.round((y[v] + y[v + 1]) / 2)}`, fresh = rects(nu, nv, (u, v) => cut(u, v) && !laid.has(key(u, v))); for (const r of fresh) { part(CAULK, r); for (let u = r[0]; u < r[2]; u++) for (let v = r[1]; v < r[3]; v++) laid.add(key(u, v)) }
  } return out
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
