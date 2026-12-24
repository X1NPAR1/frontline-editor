/** A part of a wall that breaks. The user draws its outline on a face; here it is cut out of whatever stands there and turned into loose pieces.
 *  In the space of the object x points out of the wall, y runs along it and z up; the outline is a list of [y, z]. */
import { Brush, T0, Xf, box, dot, planeOf } from './mapfile.ts'
import type { Face, Prim, V3 } from './mapfile.ts'
import type { Obj } from './schema.ts'
import { simplify } from './lines.ts'
export type UV = [number, number]
/** ready outlines, w wide and h high around the middle */
export function holeShape(k: string, w: number, h: number): UV[] {
  if (k === 'rect') return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]
  const R = [1, .86, .97, .8, 1, .88, .95, .82, 1, .9, .96, .84], n = R.length
  return R.map((r, i) => { const a = (i + .5) / n * Math.PI * 2; return [Math.round(Math.cos(a) * r * w / 2), Math.round(Math.sin(a) * r * h / 2)] })
}
export const outlineBox = (P: UV[]) => { const x = P.map(q => q[0]), y = P.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] }
/** what the pen drew becomes a clean outline on a 4 unit net; null when it is too small to be a hole */
export function outline(raw: UV[]): UV[] | null {
  if (raw.length < 3) return null; const ring = [...raw, raw[0]] as UV[], far = ring.reduce((b, q, i) => Math.hypot(q[0] - raw[0][0], q[1] - raw[0][1]) > Math.hypot(ring[b][0] - raw[0][0], ring[b][1] - raw[0][1]) ? i : b, 0)
  let P = [...simplify(ring.slice(0, far + 1), 5).slice(0, -1), ...simplify(ring.slice(far), 5).slice(0, -1)].map(q => [Math.round(q[0] / 4) * 4, Math.round(q[1] / 4) * 4] as UV)
  P = P.filter((q, i) => { const a = P[(i + P.length - 1) % P.length]; return q[0] !== a[0] || q[1] !== a[1] }); if (P.length < 3) return null
  const b = outlineBox(P); return b[2] - b[0] < 16 || b[3] - b[1] < 16 ? null : P
}
/** upright slices with straight sides; every slice is convex */
export function slices(P: UV[], step: number): { a: number; b: number; q: [number, number, number, number][] }[] {
  const [x0, , x1] = outlineBox(P), n = Math.max(1, Math.round((x1 - x0) / step)), all = [...new Set([...P.map(q => q[0]), ...Array.from({ length: n + 1 }, (_, i) => Math.round(x0 + (x1 - x0) * i / n))])].sort((a, b) => a - b), X: number[] = []
  for (const x of all) { if (!X.length || x - X[X.length - 1] >= 6) X.push(x) } if (x1 - X[X.length - 1] > 0) { if (X.length > 2) X[X.length - 1] = x1; else X.push(x1) }
  const cut = (x: number) => { const o: number[] = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (a[0] === b[0]) continue; if (x >= Math.min(a[0], b[0]) && x < Math.max(a[0], b[0])) o.push(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])) } return o.sort((a, b) => a - b) }
  const o: ReturnType<typeof slices> = []
  for (let i = 0; i + 1 < X.length; i++) {
    const a = X[i], b = X[i + 1], m = cut((a + b) / 2 + .01), l = cut(a + .02), r = cut(b - .02), q: [number, number, number, number][] = []
    for (let k = 0; k + 1 < m.length; k += 2) { const same = l.length === m.length && r.length === m.length, v = (same ? [l[k], r[k], l[k + 1], r[k + 1]] : [m[k], m[k], m[k + 1], m[k + 1]]).map(Math.round) as [number, number, number, number]; for (const [lo, hi] of [[0, 2], [1, 3]]) if (v[hi] - v[lo] < 4) v[hi] = v[lo] + 4; q.push(v) }
    o.push({ a, b, q })
  }
  return o
}
/** the part of a brush behind a plane, null when next to nothing is left */
export function clip(b: Brush, n: V3, d: number, sh: string): Brush | null {
  const v = b.verts(), s = v.map(p => dot(n, p) - d); if (Math.max(...s) < .1) return b; if (Math.min(...s) > -.6) return null
  const u: V3 = Math.abs(n[2]) > .9 ? [1, 0, 0] : [0, 0, 1], k = dot(u, n), t: V3 = [u[0] - n[0] * k, u[1] - n[1] * k, u[2] - n[2] * k], l = Math.hypot(...t), e: V3 = [t[0] / l * 64, t[1] / l * 64, t[2] / l * 64], w: V3 = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]], o: V3 = [n[0] * d, n[1] * d, n[2] * d]
  let f: Face = { p: [o, [o[0] + e[0], o[1] + e[1], o[2] + e[2]], [o[0] + w[0], o[1] + w[1], o[2] + w[2]]], sh, t: T0() }; if (dot(planeOf(f.p)[0], n) < 0) f = { ...f, p: [f.p[0], f.p[2], f.p[1]] }
  const r = new Brush([...b.faces, f]); r.detail = b.detail; r.lvl = b.lvl; return tidy(r)
}
/** drops faces that no longer touch the brush and brushes without a body */
function tidy(b: Brush): Brush | null { const v = b.verts(); if (v.length < 4) return null; const pl = b.planes(), keep = b.faces.filter((_, i) => v.filter(p => Math.abs(dot(pl[i][0], p) - pl[i][1]) < .15).length > 2); if (keep.length < 4) return null; b.faces = keep; for (const [n] of pl) { const s = v.map(p => dot(n, p)); if (Math.max(...s) - Math.min(...s) < .8) return null } return b }
export interface Breach { prims: Prim[]; pieces: { c: V3; prims: Brush[] }[]; hit: Brush | null; sh: string }
/** cuts the outline of `o` (standing at `at`) out of a list of brushes */
export function breach(list: Prim[], o: Obj, at: V3): Breach {
  const X = new Xf(o.yaw, at), P = o.d.pts as UV[], D = o.d.depth ?? 32, [y0, z0, y1, z1] = outlineBox(P), size = Math.max(26, Math.sqrt((y1 - y0) * (z1 - z0) / 14)), S = slices(P, size), out: Prim[] = [], loose = new Map<string, Brush[]>(), votes = new Map<string, number>()
  const pl = (n: V3, d: number): [V3, number] => { const m = X.vec(n); return [m, d + dot(m, at)] }, xn = X.vec([1, 0, 0]), span = (v: V3[], n: V3) => { const s = v.map(p => dot(n, p)); return [Math.min(...s), Math.max(...s)] }
  let front = -1e9, back = 1e9
  for (const q of list) {
    if (!(q instanceof Brush) || q.faces.some(f => /^(sky|sfx)\//.test(f.sh) || f.sh === 'common/origin')) { out.push(q); continue }
    const v = q.verts(), L = v.map(p => { const e: V3 = [p[0] - at[0], p[1] - at[1], p[2] - at[2]]; return [dot(e, xn), dot(e, X.vec([0, 1, 0])), e[2]] as V3 }), B = [0, 1, 2].map(i => span(L, [+(i === 0), +(i === 1), +(i === 2)] as V3))
    // floors, ceilings and the ground stay whole
    const slab = B[2][1] - B[2][0] < 24 && B[0][1] - B[0][0] > 72 && B[1][1] - B[1][0] > 40
    if (!v.length || slab || B[0][1] < -D + .5 || B[0][0] > 7.5 || B[1][1] < y0 + .5 || B[1][0] > y1 - .5 || B[2][1] < z0 + .5 || B[2][0] > z1 - .5) { out.push(q); continue }
    const pls = q.planes(), face = q.faces.map((f, i) => ({ f, k: Math.abs(dot(pls[i][0], xn)) })).filter(x => !/^common\//.test(x.f.sh)).sort((a, b) => b.k - a.k)[0]?.f.sh, sh = face ?? 'common/caulk'
    let rest: Brush | null = q; const cut = (n: V3, d: number) => { if (!rest) return; const [m, e] = pl(n, d), away = clip(rest, [-m[0], -m[1], -m[2]], -e, sh); if (away && away !== rest) { out.push(away); rest = clip(rest, m, e, sh) } else if (away) { out.push(away); rest = null } }
    cut([1, 0, 0], 8); cut([-1, 0, 0], D); cut([0, -1, 0], -S[0].a); cut([0, 1, 0], S[S.length - 1].b); if (!rest) continue
    let got = false
    for (const s of S) {
      if (!rest) break; const [m, e] = pl([0, 1, 0], s.b), [m2, e2] = pl([0, -1, 0], -s.b); let col: Brush | null = clip(rest, m, e, sh); rest = clip(rest, m2, e2, sh)
      for (const [la, lb, ha, hb] of s.q) {
        if (!col) break; const w = s.b - s.a, edge = (a: number, b: number, up: number): [V3, number] => { const l = Math.hypot(w, b - a), n: V3 = [0, -(b - a) / l * up, w / l * up]; return pl(n, n[1] * s.a + n[2] * a) }
        const [ln, ld] = edge(la, lb, -1), [hn, hd] = edge(ha, hb, 1), under = clip(col, [-ln[0], -ln[1], -ln[2]], -ld, sh); if (under) out.push(under)
        const above: Brush | null = clip(col, [-hn[0], -hn[1], -hn[2]], -hd, sh); let mid = clip(col, ln, ld, sh); mid = mid && clip(mid, hn, hd, sh); col = above
        // the loose part is broken up into rows
        for (let r = Math.floor((Math.min(la, lb) - z0) / size); mid; r++) { const zz = z0 + (r + 1) * size, [n, d] = pl([0, 0, 1], zz), low: Brush | null = zz > Math.max(ha, hb) - 8 ? mid : clip(mid, n, d, sh); mid = low === mid ? null : clip(mid, [-n[0], -n[1], -n[2]], -d, sh); if (low) { got = true; const k = Math.floor(((s.a + s.b) / 2 - y0) / size) + ' ' + r; (loose.get(k) ?? loose.set(k, []).get(k)!).push(low) } }
      }
      if (col) out.push(col)
    }
    if (got && face) { votes.set(sh, (votes.get(sh) ?? 0) + (B[1][1] - B[1][0]) * (B[2][1] - B[2][0])); front = Math.max(front, Math.min(8, B[0][1])); back = Math.min(back, Math.max(-D, B[0][0])) }
  }
  const pieces = [...loose.values()].filter(l => l.some(b => b.faces.some(f => !/^common\//.test(f.sh)))).map(prims => { const v = prims.flatMap(b => b.verts()); return { c: [0, 1, 2].map(i => Math.round((Math.min(...v.map(p => p[i])) + Math.max(...v.map(p => p[i]))) / 2)) as V3, prims } })
  return { prims: pieces.length ? out : list, pieces, hit: pieces.length ? box(back - 3, y0, z0, front + 3, y1, z1, 'common/trigger').moved(X) : null, sh: [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '' }
}
/** holes and windows hang on a wall */
export const hangs = (o: Obj) => o.t === 'brk' || o.t === 'window'
/** holes move and turn with the wall they were drawn on */
export function carryHoles(a: Obj[], b: Obj[]): Obj[] {
  if (a === b || !b.some(o => hangs(o) && o.d.host)) return b; const was = new Map(a.map(o => [o.id, o])), now = new Map(b.map(o => [o.id, o]))
  let any = false; const out = b.map(o => {
    if (!hangs(o) || !o.d.host) return o; const h0 = was.get(o.d.host), h1 = now.get(o.d.host), me = was.get(o.id); if (!h0 || !h1 || h0 === h1 || me !== o || h0.p === h1.p && h0.yaw === h1.yaw) return o
    const f = (h1.yaw - h0.yaw) * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), x = o.p[0] - h0.p[0], y = o.p[1] - h0.p[1], r = (v: number) => Math.round(v * 100) / 100; any = true
    return { ...o, yaw: r(((o.yaw + h1.yaw - h0.yaw) % 360 + 360) % 360), p: [r(h1.p[0] + x * c - y * s), r(h1.p[1] + x * s + y * c), r(o.p[2] + h1.p[2] - h0.p[2])] as Obj['p'] }
  })
  return any ? out : b
}
