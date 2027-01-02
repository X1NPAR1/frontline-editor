/** Buildings nobody goes into: what cannot be seen from outside is painted with caulk and left out. */
import { box, Brush, CAULK, Patch, dot } from './mapfile.ts'
import { bareFaces, seenBlocks, sighted, THRU } from './sighted.ts'
import type { Prim, V3 } from './mapfile.ts'
import type { Obj } from './schema.ts'

/** What was found out about a building, so that it need not be looked at again: a building that did not change gives the same answer.
 *  Looking at one from all sides takes a second or two; a town has dozens of them. */
export interface Found { /** pieces left out */ gone: number[]; /** faces that became caulk */ bare: [number, number[]][]; hidden: number }
export type Kept = Found | number[][]
export const kept = new Map<string, Kept>()
/** work given to other threads (src/main/sealpool.ts); without them everything is done here */
export const helpers: { /** houses that will be asked for soon */ ahead?: (l: { o: Obj; fill: boolean }[]) => void; /** waits until this house is done */ wait?: (id: string) => void } = {}
const MOST = 1500
const keep = (k: string, v: Kept) => { kept.delete(k); kept.set(k, v); if (kept.size > MOST) kept.delete(kept.keys().next().value!) }, recall = (k: string) => { const v = kept.get(k); if (v) { kept.delete(k); kept.set(k, v) } return v }
/** two numbers of 53 bits out of the shape and the surfaces of all pieces */
export function keyOf(prims: Prim[]): string {
  let a = 0xdeadbeef, b = 0x41c6ce57, c = 0x9e3779b9, d = 0x7f4a7c15; const F = new Float64Array(1), W = new Uint32Array(F.buffer)
  const mix = (x: number) => { a = Math.imul(a ^ x, 2654435761); b = Math.imul(b ^ x, 1597334677); c = Math.imul(c ^ x, 3266489909) ^ a >>> 15; d = Math.imul(d ^ x, 668265263) ^ b >>> 13 }, num = (x: number) => { F[0] = x; mix(W[0]); mix(W[1]) }, str = (s: string) => { mix(s.length); for (let i = 0; i < s.length; i++) mix(s.charCodeAt(i)) }
  for (const q of prims) if (q instanceof Brush) { mix(q.faces.length); for (const f of q.faces) { str(f.sh); for (const p of f.p) for (const x of p) num(x) } } else if (q instanceof Patch) { mix(-q.rows.length); str(q.sh); for (const l of q.rows) for (const p of l) { num(p[0]); num(p[1]); num(p[2]) } } else mix(7)
  return [a, b, c, d].map(x => (x >>> 0).toString(36)).join('.')
}

type Solid = { P: [V3, number][]; lo: number[]; hi: number[]; b: Prim }
const S = Math.SQRT1_2, DIRS: V3[] = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, c = Math.cos(a), s = Math.sin(a); DIRS.push([c * .995, s * .995, .1]); if (i % 2) DIRS.push([c * S, s * S, S], [c * S, s * S, -S]) } DIRS.push([0, 0, 1], [.2, .1, .97], [-.1, -.2, .97])
/** tells whether a point can be seen from far away, past the solid parts */
export function outlook(prims: Prim[]) {
  const L: Solid[] = []; for (const b of prims) if (b instanceof Brush && !b.faces.some(f => THRU.test(f.sh))) { const v = b.verts(); if (v.length > 3) L.push({ P: b.planes(), b, lo: [0, 1, 2].map(k => Math.min(...v.map(q => q[k]))), hi: [0, 1, 2].map(k => Math.max(...v.map(q => q[k]))) }) }
  let last: Solid | null = null
  const hits = (s: Solid, p: V3, d: V3) => {
    let a = .01, b = 1e5; for (let k = 0; k < 3; k++) { if (Math.abs(d[k]) < 1e-9) { if (p[k] < s.lo[k] || p[k] > s.hi[k]) return false; continue } let x = (s.lo[k] - p[k]) / d[k], y = (s.hi[k] - p[k]) / d[k]; if (x > y) [x, y] = [y, x]; if (x > a) a = x; if (y < b) b = y; if (a > b) return false }
    a = .01; b = 1e5; for (const [n, e] of s.P) { const v = dot(n, d), h = e - dot(n, p); if (Math.abs(v) < 1e-9) { if (h < 0) return false; continue } const t = h / v; if (v < 0) { if (t > a) a = t } else if (t < b) b = t; if (a > b) return false } return b > .05
  }
  return (p: V3, n: V3 | null, own?: Prim): boolean => {
    for (const d of DIRS) { if (n && dot(d, n) < .05) continue; if (last && last.b !== own && hits(last, p, d)) continue; let free = true; for (const s of L) if (s.b !== own && s !== last && hits(s, p, d)) { free = false; last = s; break } if (free) return true }
    if (n) { let free = true; for (const s of L) if (s.b !== own && hits(s, p, n)) { free = false; break } return free } return false
  }
}
/** points spread over a face: near the corners and every 56 units between */
function spread(v: V3[], n: V3): V3[] {
  const m = [0, 1, 2].map(k => v.reduce((s, q) => s + q[k], 0) / v.length) as V3, up = (p: V3): V3 => [p[0] + n[0] * .3, p[1] + n[1] * .3, p[2] + n[2] * .3], R = [up(m)]
  for (const q of v) { const l = Math.hypot(q[0] - m[0], q[1] - m[1], q[2] - m[2]), k = Math.min(5, Math.ceil(l / 56)); for (let i = 1; i <= k; i++) { const f = i === k ? Math.max(.5, 1 - 2 / (l || 1)) : i / k; R.push(up([m[0] + (q[0] - m[0]) * f, m[1] + (q[1] - m[1]) * f, m[2] + (q[2] - m[2]) * f])) } } return R
}
/** points close to the edges a face shares with one that is seen: the side of a window opening shows a strip of one unit before the pane begins */
function rim(w: V3[], n: V3, P: [V3, number][], seen: number[]): V3[] {
  const R: V3[] = [], m = [0, 1, 2].map(k => w.reduce((s, q) => s + q[k], 0) / w.length) as V3
  for (const i of seen) { const [u, d] = P[i], E = w.filter(q => Math.abs(dot(u, q) - d) < .15); if (E.length < 2 || Math.abs(dot(u, n)) > .99) continue
    let a = E[0], b = E[1], l = 0; for (const p of E) for (const q of E) { const x = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (x > l) { l = x; a = p; b = q } } if (l < 1) continue
    const e = [0, 1, 2].map(k => (b[k] - a[k]) / l) as V3, v: V3 = [m[0] - a[0], m[1] - a[1], m[2] - a[2]], c = dot(v, e), t = [0, 1, 2].map(k => v[k] - e[k] * c), h = Math.hypot(...t); if (h < .1) continue
    for (let x = Math.min(2, l / 2); x < l; x += 9) R.push([0, 1, 2].map(k => a[k] + e[k] * x + t[k] / h * Math.min(.5, h / 2) + n[k] * .1) as V3) } return R
}
/** faces nobody can see from outside become caulk, flat pieces there are left out */
export function hideInside(prims: Prim[]): { prims: Prim[]; sees: (p: V3) => boolean; hidden: number; key: string } {
  const key = keyOf(prims), old = recall(key) as Found | undefined; let see: ReturnType<typeof outlook> | null = null; const sees = (p: V3) => (see ??= outlook(prims))(p, null)
  if (old) { const gone = new Set(old.gone), bare = new Map(old.bare); return { key, sees, hidden: old.hidden, prims: prims.flatMap((b, i) => { if (gone.has(i)) return []; const s = bare.get(i); return s && b instanceof Brush ? [caulkOn(b, s)] : [b] }) } }
  const q = hide(prims), at = new Map(prims.map((b, i) => [b, i])), left = new Set<Prim>(), bare: [number, number[]][] = []
  for (const b of q.prims) { const w = q.was.get(b) ?? b, i = at.get(w)!; left.add(w); if (w !== b) { const s = (b as Brush).faces.flatMap((f, k) => f !== (w as Brush).faces[k] ? [k] : []); if (s.length) bare.push([i, s]) } }
  keep(key, { gone: prims.flatMap((b, i) => left.has(b) ? [] : [i]), bare, hidden: q.hidden }); return { key, sees, hidden: q.hidden, prims: q.prims }
}
const caulkOn = (b: Brush, s: number[]) => { const q = new Brush(b.faces.map((f, i) => s.includes(i) ? { p: f.p, sh: CAULK, t: [...f.t] } : f)); q.detail = b.detail; q.fit = b.fit; q.lvl = b.lvl; q.shut = b.shut; q.smash = b.smash; return q }
function hide(prims: Prim[]): { prims: Prim[]; was: Map<Prim, Brush>; hidden: number } {
  const see = outlook(prims), drawn = sighted(prims), was = new Map<Prim, Brush>(); let hidden = 0
  const out = prims.filter(b => { if (!(b instanceof Patch)) return true; const v = b.rows.flat(), p = v.map(q => [q[0], q[1], q[2]] as V3), on = p.some(q => see([q[0], q[1], q[2] + .5], null)) || p.length > 0 && see([0, 1, 2].map(k => p.reduce((s, q) => s + q[k], 0) / p.length) as V3, null); if (!on) hidden++; return on }).map(b => {
    if (!(b instanceof Brush)) return b; const P = b.planes(), v = b.verts(); let any = false
    const face = (i: number) => { const [n, d] = P[i]; return v.filter(q => Math.abs(dot(n, q) - d) < .15) }, open = b.faces.map((f, i) => { if (/^(common|sky)\//.test(f.sh)) return false; const w = face(i), n = P[i][0]; return w.length < 3 || drawn(b, i) || spread(w, n).some(q => see(q, n, b)) }), first = open.flatMap((q, i) => q ? [i] : [])
    const F = b.faces.map((f, i) => { if (/^(common|sky)\//.test(f.sh)) return f; const n = P[i][0]; if (open[i] || first.length && rim(face(i), n, P, first).some(q => see(q, n, b))) return f; any = true; hidden++; return { p: f.p, sh: CAULK, t: [...f.t] } })
    if (!any) return b; const q = new Brush(F); q.detail = b.detail; q.fit = b.fit; q.lvl = b.lvl; q.shut = b.shut; q.smash = b.smash; was.set(q, b); return q
  })
  // the last look: what still shows bare gets its own surface back; behind glass there may be more
  for (let k = 0; k < 4; k++) { let n = 0; for (const [q, s] of bareFaces(out, was)) { const b = was.get(q); if (b) for (const i of s) if (b.faces[i].sh !== CAULK) { (q as Brush).faces[i] = b.faces[i]; hidden--; if (THRU.test(b.faces[i].sh)) n++ } } if (!n) break }
  return { prims: out, was, hidden }
}
/** Fills what nobody can see from outside with a few large blocks of caulk: nothing is drawn behind them and the game does not look into the building. */
export function fillInside(prims: Prim[], sees: (p: V3) => boolean, most = 60, /** the key `hideInside` gave for this building */ key = ''): Brush[] {
  const k = key && `${key}f${most}`, old = k ? recall(k) as number[][] | undefined : undefined; if (old) return old.map(q => box(q[0], q[1], q[2], q[3], q[4], q[5], CAULK))
  const L = fill(prims, sees, most); if (k) keep(k, L.map(b => { const v = b.verts(); return [0, 1, 2].map(i => Math.round(Math.min(...v.map(q => q[i])))).concat([0, 1, 2].map(i => Math.round(Math.max(...v.map(q => q[i]))))) })); return L
}
function fill(prims: Prim[], sees: (p: V3) => boolean, most: number): Brush[] {
  const L = prims.filter((b): b is Brush => b instanceof Brush && !b.faces.some(f => /clip|trigger|origin|hint/.test(f.sh))), V = L.flatMap(b => b.verts()); if (V.length < 8) return []
  const C = 16, lo = [0, 1, 2].map(k => Math.floor(Math.min(...V.map(v => v[k])) / C) * C), n = [0, 1, 2].map(k => Math.max(1, Math.ceil((Math.max(...V.map(v => v[k])) - lo[k]) / C))), at = (i: number, j: number, k: number) => (k * n[1] + j) * n[0] + i; if (n[0] * n[1] * n[2] > 4e5) return []
  // 1: something stands here, 2: open air that reaches the outside, 0: closed in
  const G = new Uint8Array(n[0] * n[1] * n[2])
  for (const b of L) { const v = b.verts(), P = b.planes(), a = [0, 1, 2].map(k => Math.max(0, Math.floor((Math.min(...v.map(q => q[k])) - lo[k]) / C))), e = [0, 1, 2].map(k => Math.min(n[k] - 1, Math.floor((Math.max(...v.map(q => q[k])) - .01 - lo[k]) / C))); for (let k = a[2]; k <= e[2]; k++) for (let j = a[1]; j <= e[1]; j++) for (let i = a[0]; i <= e[0]; i++) { if (G[at(i, j, k)]) continue; const m: V3 = [lo[0] + (i + .5) * C, lo[1] + (j + .5) * C, lo[2] + (k + .5) * C]; if (P.every(([u, d]) => dot(u, m) - d < (Math.abs(u[0]) + Math.abs(u[1]) + Math.abs(u[2])) * C / 2 - .05)) G[at(i, j, k)] = 1 } }
  const Q: number[][] = [], put = (i: number, j: number, k: number) => { if (i < 0 || j < 0 || k < 0 || i >= n[0] || j >= n[1] || k >= n[2] || G[at(i, j, k)]) return; G[at(i, j, k)] = 2; Q.push([i, j, k]) }
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) if (!i || !j || k === n[2] - 1 || i === n[0] - 1 || j === n[1] - 1) put(i, j, k)
  while (Q.length) { const [i, j, k] = Q.pop()!; put(i + 1, j, k); put(i - 1, j, k); put(i, j + 1, k); put(i, j - 1, k); put(i, j, k + 1); put(i, j, k - 1) }
  const out: Brush[] = [], free = (i: number, j: number, k: number) => G[at(i, j, k)] === 0
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { if (!free(i, j, k)) continue
    let a = i + 1, b = j + 1, c = k + 1; while (a < n[0] && free(a, j, k)) a++; const row = (y: number, z: number) => { for (let x = i; x < a; x++) if (!free(x, y, z)) return false; return true }; while (b < n[1] && row(b, k)) b++; const slab = (z: number) => { for (let y = j; y < b; y++) if (!row(y, z)) return false; return true }; while (c < n[2] && slab(c)) c++
    for (let z = k; z < c; z++) for (let y = j; y < b; y++) for (let x = i; x < a; x++) G[at(x, y, z)] = 3
    const m: V3 = [lo[0] + (i + a) / 2 * C, lo[1] + (j + b) / 2 * C, lo[2] + (k + c) / 2 * C]; if ((a - i) * (b - j) * (c - k) < 8 || sees(m)) continue; out.push(box(lo[0] + i * C, lo[1] + j * C, lo[2] + k * C, lo[0] + a * C, lo[1] + b * C, lo[2] + c * C, CAULK)) }
  const size = (b: Brush) => { const v = b.verts(); return [0, 1, 2].reduce((s, k) => s * (Math.max(...v.map(q => q[k])) - Math.min(...v.map(q => q[k]))), 1) }
  // a block that shows through broken glass or a crack would be a hole in the world: it is left out
  let keep = out.map(b => [size(b), b] as const).sort((a, b) => b[0] - a[0]).slice(0, most).map(q => q[1])
  for (let i = 0; i < 4 && keep.length; i++) { const seen = seenBlocks([...prims, ...keep], new Set(keep)); if (!seen.size) break; keep = keep.filter(b => !seen.has(b)) } return keep
}
