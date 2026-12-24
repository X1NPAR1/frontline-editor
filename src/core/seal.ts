/** Buildings nobody goes into: what cannot be seen from outside is painted with caulk and left out. */
import { Brush, CAULK, Patch, dot } from './mapfile.ts'
import type { Prim, V3 } from './mapfile.ts'

const THRU = /masked|blend|glass@|decal|clip|trigger|origin|hint|curtain/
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
/** faces nobody can see from outside become caulk, flat pieces there are left out */
export function hideInside(prims: Prim[]): { prims: Prim[]; sees: (p: V3) => boolean; hidden: number } {
  const see = outlook(prims); let hidden = 0
  const out = prims.filter(b => { if (!(b instanceof Patch)) return true; const v = b.rows.flat(), p = v.map(q => [q[0], q[1], q[2]] as V3), on = p.some(q => see([q[0], q[1], q[2] + .5], null)) || p.length > 0 && see([0, 1, 2].map(k => p.reduce((s, q) => s + q[k], 0) / p.length) as V3, null); if (!on) hidden++; return on }).map(b => {
    if (!(b instanceof Brush)) return b; const P = b.planes(), v = b.verts(); let any = false
    const F = b.faces.map((f, i) => { if (/^(common|sky)\//.test(f.sh)) return f; const [n, d] = P[i], w = v.filter(q => Math.abs(dot(n, q) - d) < .15); if (w.length < 3 || spread(w, n).some(q => see(q, n, b))) return f; any = true; hidden++; return { p: f.p, sh: CAULK, t: [...f.t] } })
    if (!any) return b; const q = new Brush(F); q.detail = b.detail; q.fit = b.fit; q.lvl = b.lvl; return q
  })
  return { prims: out, sees: p => see(p, null), hidden }
}
