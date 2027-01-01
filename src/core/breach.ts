/** A part of a wall that breaks. The user draws its outline on a face; here it is cut out of whatever stands there and turned into loose pieces.
 *  In the space of the object x points out of the wall, y runs along it and z up; the outline is a list of [y, z]. */
import { onto, wallNear } from './gate.ts'
import { Brush, Patch, T0, Xf, box, cross, dot, planeOf, prism, sub } from './mapfile.ts'
import type { Face, Prim, PVert, V3 } from './mapfile.ts'
import type { Obj } from './schema.ts'
import { simplify } from './lines.ts'
import { rng } from './ruin.ts'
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
/** a hole that reaches the ground but has a round bottom: 64 units of it go down flat, else a tank gets through and no soldier does (he climbs 18) */
export function walkable(P: UV[]): UV[] {
  const [y0, z0, y1, z1] = outlineBox(P); if (y1 - y0 < 72 || z1 - z0 < 76) return P
  const cross = (y: number) => { const o: number[] = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (a[0] !== b[0] && y >= Math.min(a[0], b[0]) && y < Math.max(a[0], b[0])) o.push(a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0])) } return o.sort((a, b) => a - b) }
  const Y: number[] = []; for (let y = Math.ceil((y0 + 4) / 4) * 4; y < y1 - 3; y += 4) Y.push(y); const C = new Map(Y.map(y => [y, cross(y)])), W = 64
  const at = Y.filter(y => y + W <= y1 - 4).map(y => { const q = Y.filter(v => v >= y && v <= y + W).map(v => C.get(v)!); return { y, ok: q.every(c => c.length === 2 && c[1] - z0 >= 74), h: Math.max(...q.map(c => c[0] - z0)) } })
  if (at.some(q => q.ok && q.h <= 12)) return P; const w = at.filter(q => q.ok).sort((a, b) => a.h - b.h)[0]; if (!w) return P
  const a = w.y, b = w.y + W, low = (q: UV) => q[0] >= a && q[0] <= b && Math.abs(q[1] - (cross(Math.min(b, Math.max(a, q[0] + .01)))[0] ?? 1e9)) < 6
  // round the outline so that it starts above; the bottom between a and b is one run of corners
  const s = P.findIndex(q => q[1] === z1), R = [...P.slice(s), ...P.slice(0, s)], right = R.reduce((k, q, i) => q[0] === y1 ? i : k, 0) < R.reduce((k, q, i) => q[0] === y0 ? i : k, 0)
  const keep = R.map((q, i) => ({ q, i })).filter(v => !low(v.q)), A: UV = [a, Math.round(cross(a)[0])], B: UV = [b, Math.round(cross(b)[0])], dip: UV[] = right ? [B, [b, z0], [a, z0], A] : [A, [a, z0], [b, z0], B]
  // the edge the first new corner lies on
  const first = right ? b : a, z = right ? B[1] : A[1]; let k = -1; for (let i = 0; i < R.length; i++) { const p = R[i], n = R[(i + 1) % R.length]; if (first >= Math.min(p[0], n[0]) && first <= Math.max(p[0], n[0]) && p[0] !== n[0] && Math.abs(p[1] + (n[1] - p[1]) * (first - p[0]) / (n[0] - p[0]) - z) < 2) { k = i; break } }
  if (k < 0) return P; const o = [...keep.filter(v => v.i <= k).map(v => v.q), ...dip, ...keep.filter(v => v.i > k).map(v => v.q)]
  return o.filter((q, i) => { const p = o[(i + o.length - 1) % o.length]; return q[0] !== p[0] || q[1] !== p[1] })
}
/** a broken edge is never straight: every side of the outline gets small teeth, the same ones each time */
export function ragged(P: UV[], size = 17): UV[] {
  const R = rng(Math.round(P.reduce((s, q, i) => s + (q[0] * 3 + q[1] * 7) * (i + 1), 0)) + P.length * 97), out: UV[] = []
  P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.min(12, Math.round(l / size)), nx = -(b[1] - a[1]) / (l || 1), ny = (b[0] - a[0]) / (l || 1); out.push(a); for (let k = 1; k < n; k++) { const t = (k + (R() - .5) * .5) / n, e = (R() * 2 - 1) * 5.5; out.push([Math.round(a[0] + (b[0] - a[0]) * t + nx * e), Math.round(a[1] + (b[1] - a[1]) * t + ny * e)]) } })
  return out.filter((q, i) => { const p = out[(i + out.length - 1) % out.length]; return q[0] !== p[0] || q[1] !== p[1] })
}
/** The edge as the ruins of the game have it: long uneven cracks with a step here and there, never a row of small teeth. The same outline always cracks the same way; the sill a man walks over and square holes stay as they are. */
export function crack(P: UV[]): UV[] {
  if (P.length < 6) return P; const [, z0] = outlineBox(P), ring = [...P, P[0]] as UV[], far = P.reduce((b, q, i) => Math.hypot(q[0] - P[0][0], q[1] - P[0][1]) > Math.hypot(P[b][0] - P[0][0], P[b][1] - P[0][1]) ? i : b, 0)
  const B = [...simplify(ring.slice(0, far + 1), 7).slice(0, -1), ...simplify(ring.slice(far), 7).slice(0, -1)]; if (B.length < 3) return P
  const len = B.reduce((t, a, i) => { const b = B[(i + 1) % B.length]; return t + Math.hypot(b[0] - a[0], b[1] - a[1]) }, 0), turn = Math.sign(B.reduce((t, a, i) => { const b = B[(i + 1) % B.length]; return t + a[0] * b[1] - a[1] * b[0] }, 0)) || 1, R = rng(Math.round(B.reduce((t, q, i) => t + (q[0] * 3 + q[1] * 7) * (i + 1), 0)) + B.length * 97), mid = Math.max(20, Math.min(54, len / 26)), out: UV[] = []
  B.forEach((a, i) => {
    const b = B[(i + 1) % B.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); out.push([Math.round(a[0]), Math.round(a[1])]); if (l < mid * 1.1 || Math.max(a[1], b[1]) < z0 + 12) return
    // a long piece and a short one take turns; the short ones are the steps where a block fell out
    const nx = (b[1] - a[1]) / l * turn, ny = -(b[0] - a[0]) / l * turn; let t = mid * (.5 + R() * .7), e = 0
    while (t < l - mid * .45) { const step = R() < .42 && t + 9 < l - mid * .3, n = Math.max(-2, Math.min(11, e + (R() * 2 - .85) * 9)), at = (d: number, o: number): UV => [Math.round(a[0] + (b[0] - a[0]) * d / l + nx * o), Math.round(a[1] + (b[1] - a[1]) * d / l + ny * o)]; out.push(at(t, step ? e : n)); if (step) { t += 5 + R() * 4; out.push(at(t, n)) } e = n; t += mid * (.45 + R() * 1.1) }
  })
  return out.filter((q, i) => { const p = out[(i + out.length - 1) % out.length]; return q[0] !== p[0] || q[1] !== p[1] })
}
/** a broken place with the edge it gets */
export const cracked = (o: Obj): Obj => o.d.pts?.length > 5 ? { ...o, d: { ...o.d, pts: crack(o.d.pts) } } : o
/** how far a break reaches out of the wall: eaves, sills, gutters and the roof over a door go with it */
export const FRONT = 48
/** what the inside of a broken wall is made of */
export function coreOf(sh: string, thick = 99): string {
  if (/metal@/.test(sh)) return sh; if (/wood|plank|shack|roof|shingle|tile/.test(sh)) return BOARD; if (/concrete@/.test(sh)) return 'global_use/concrete@wallcore1'
  if (/brick@/.test(sh) && /red|damagedwall|stalin|rd_/.test(sh)) return 'global_use/brick@brickcore'; if (/paper@|plaster@/.test(sh) && thick < 11) return CORE; return /^(a|common)\//.test(sh) ? sh : 'global_use/rock@stonecore'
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
const v3 = (p: PVert): V3 => [p[0], p[1], p[2]]
/** a flat shape behind a plane; what is left keeps its picture */
function clipFlat(v: PVert[], [n, d]: [V3, number]): PVert[] {
  const o: PVert[] = [], s = v.map(p => dot(n, v3(p)) - d)
  for (let i = 0; i < v.length; i++) { const j = (i + 1) % v.length, a = s[i], b = s[j]; if (a <= .02) o.push(v[i]); if (a > .02 && b < -.02 || a < -.02 && b > .02) { const t = a / (a - b); o.push(v[i].map((x, k) => x + (v[j][k] - x) * t) as PVert) } }
  return o.length > 2 ? o : []
}
const flip = ([n, d]: [V3, number]): [V3, number] => [[-n[0], -n[1], -n[2]], -d]
/** triangles of a flat shape; slivers would stop the compiler of the game */
function sheets(sh: string, v: PVert[]): Patch[] {
  const long = Math.max(...v.map((p, i) => Math.hypot(...sub(v3(p), v3(v[(i + 1) % v.length]))))), out: Patch[] = []; let all = 0
  for (let k = 1; k + 1 < v.length; k++) { const w = Math.hypot(...cross(sub(v3(v[k]), v3(v[0])), sub(v3(v[k + 1]), v3(v[0])))); all += w; if (w > 2) out.push(new Patch(sh, [[v[0], v[k]], [v[k + 1], v[k + 1]]])) }
  return all / 2 / long > .5 ? out : []
}
const trisOf = (q: Patch): PVert[][] => q.rows.slice(1).flatMap((_, r) => q.rows[r].slice(1).flatMap((_, c) => { const [a, b, e, g] = [q.rows[r][c], q.rows[r + 1][c], q.rows[r][c + 1], q.rows[r + 1][c + 1]]; return [[a, b, e], [b, g, e]] })).filter(t => Math.hypot(...cross(sub(v3(t[1]), v3(t[0])), sub(v3(t[2]), v3(t[0])))) > .5)
/** The picture of a wall or a floor may lie on it as sheets (oneface.ts): they break with it */
interface Skin { q: Patch; sh: string; T: PVert[][]; cut: boolean; B: number[][] }
export interface Breach { prims: Prim[]; pieces: { c: V3; prims: Prim[]; /** part of a floor: it drops */ floor?: boolean }[]; /** broken boards that lie below, unseen until then */ fallen: Brush[]; hit: Brush | null; sh: string }
const STUD = 'russia/walls/wood@shackwall1wtorn', CORE = 'global_use/wood@floorcore_dmg', BOARD = 'normandy/floors/wood@barnboard1rd', JOIST = 'normandy/trim/wood@trim_beam1', JEND = 'normandy/trim/wood@wood_end'
/** what stands on a floor and may not lose it */
export interface Stands { p: V3; r: number }
/** cuts the outline of `o` (standing at `at`) out of a list of brushes; `ground` tells which floors lie on the earth and stay whole */
export function breach(list: Prim[], o: Obj, at: V3, ground?: (x: number, y: number) => number, stands: Stands[] = []): Breach {
  const plain = o.d.beams === false, stud = plain ? '' : o.d.stud, tilt = +(o.d.pitch ?? 0), X = new Xf(o.yaw, at, tilt), zn = X.vec([0, 0, 1]), P = o.d.pts as UV[], D = o.d.depth ?? 32, [y0, z0, y1, z1] = outlineBox(P), size = Math.max(26, Math.sqrt((y1 - y0) * (z1 - z0) / 14)), S = slices(P, size), out: Prim[] = [], skins: Skin[] = [], loose = new Map<string, Prim[]>(), votes = new Map<string, number>()
  const pl = (n: V3, d: number): [V3, number] => { const m = X.vec(n); return [m, d + dot(m, at)] }, xn = X.vec([1, 0, 0]), span = (v: V3[], n: V3) => { const s = v.map(p => dot(n, p)); return [Math.min(...s), Math.max(...s)] }
  const local = (p: V3): V3 => { const e: V3 = [p[0] - at[0], p[1] - at[1], p[2] - at[2]]; return [dot(e, xn), dot(e, X.vec([0, 1, 0])), dot(e, zn)] }, boxOf = (l: V3[]) => [0, 1, 2].map(i => [Math.min(...l.map(p => p[i])), Math.max(...l.map(p => p[i]))])
  // a roof goes back as far as the outline is higher than its slope; the slope behind the ridge only a little
  const slope = (pls: [V3, number][], B: number[][]): number | null => { if (tilt || B[0][1] - B[0][0] < 40 || B[1][1] - B[1][0] < 40 || B[2][0] < z0 - 400) return null; let best = 0, nx = 0; for (const [n] of pls) { const u = dot(n, zn), x = dot(n, xn); if (u > .25 && u < .96 && u > best) { best = u; nx = x } } return best ? nx : null }
  const roofs = new Map<Prim, { D: number; nx: number; nz: number; d: number; th: number }>(); let rf = -1e9, rb = 1e9
  if (!tilt && o.d.roof !== false) {
    const L = list.flatMap(q => { if (!(q instanceof Brush) || q.faces.some(f => /^(sky|sfx|common)\//.test(f.sh) && f.sh !== 'common/caulk') || q.faces.every(f => /^common\//.test(f.sh))) return []; const v = q.verts(); if (!v.length) return []; const B = boxOf(v.map(local)); if (B[0][1] < -420 || B[0][0] > FRONT || B[1][1] < y0 + .5 || B[1][0] > y1 - .5 || B[2][1] < z0 + 24 || B[2][0] > z1 - .5 || B[0][1] > FRONT + 40) return []; const pls = q.planes() as [V3, number][], nx = slope(pls, B); return nx === null ? [] : [{ q, B, nx, pls }] })
    const near2 = L.filter(k => k.B[0][1] > -24), have = new Set(near2), touch = (a: number[][], b: number[][]) => [0, 1, 2].every(i => a[i][0] < b[i][1] + 5 && a[i][1] > b[i][0] - 5); for (let i = 0; i < near2.length; i++) for (const k of L) if (!have.has(k) && touch(k.B, near2[i].B)) { have.add(k); near2.push(k) }
    for (const k of near2) { const top = k.pls.filter(([n]) => dot(n, zn) > .25 && dot(n, zn) < .96).sort((a, b) => dot(b[0], zn) - dot(a[0], zn))[0], back = k.nx < -.15 ? Math.max(D, 44 - k.B[0][1]) : k.nx > .15 ? 420 : Math.max(D, 56); roofs.set(k.q, { D: back, nx: dot(top[0], xn), nz: dot(top[0], zn), d: top[1] - dot(top[0], at), th: top[1] - Math.min(...k.q.verts().map(v => dot(top[0], v))) }); if (back > -k.B[0][1]) { rf = Math.max(rf, Math.min(FRONT, k.B[0][1])); rb = Math.min(rb, Math.max(-back, k.B[0][0])) } }
  }
  const torn = new Map<Patch, Patch[]>(); let front = -1e9, back = 1e9; const floors: { q: Brush; at: number; lo: number; hi: number; x0: number; y0: number; y1: number }[] = [], near: { q: Brush; v: V3[]; B: number[][] }[] = []
  const skinOf = (q: Patch): Skin | null => { if (/^(sky|sfx|common)\//.test(q.sh)) return null; const B = boxOf(q.rows.flat().map(p => local(v3(p)))); return B[0][1] < Math.min(-D - 70, rb) || B[0][0] > Math.max(8, rf) || B[1][1] < y0 || B[1][0] > y1 || B[2][1] < z0 || B[2][0] > z1 ? null : { q, sh: q.sh, T: trisOf(q), cut: false, B } }
  // the picture that lies on the front of a brush without one of its own
  const worn = list.flatMap(q => q instanceof Patch ? skinOf(q) ?? [] : []).filter(k => k.B[0][1] - k.B[0][0] < 3), wears = (B: number[][]) => worn.filter(k => k.B[0][1] > B[0][0] - 1.5 && k.B[0][0] < B[0][1] + 1.5 && k.B[1][1] > B[1][0] + 1 && k.B[1][0] < B[1][1] - 1 && k.B[2][1] > B[2][0] + 1 && k.B[2][0] < B[2][1] - 1).sort((a, b) => Math.round(b.B[0][1] - a.B[0][1]) || (Math.min(b.B[1][1], B[1][1]) - Math.max(b.B[1][0], B[1][0])) * (Math.min(b.B[2][1], B[2][1]) - Math.max(b.B[2][0], B[2][0])) - (Math.min(a.B[1][1], B[1][1]) - Math.max(a.B[1][0], B[1][0])) * (Math.min(a.B[2][1], B[2][1]) - Math.max(a.B[2][0], B[2][0])))[0]?.sh
  const roofHit: { D: number; nx: number; nz: number; d: number; th: number }[] = []
  for (const q of list) {
    if (q instanceof Patch) { const k = skinOf(q); if (k) skins.push(k); out.push(q); continue }
    if (!(q instanceof Brush) || q.faces.some(f => /^(sky|sfx)\//.test(f.sh) || f.sh === 'common/origin')) { out.push(q); continue }
    const v = q.verts(), L = v.map(p => { const e: V3 = [p[0] - at[0], p[1] - at[1], p[2] - at[2]]; return [dot(e, xn), dot(e, X.vec([0, 1, 0])), dot(e, zn)] as V3 }), B = [0, 1, 2].map(i => span(L, [+(i === 0), +(i === 1), +(i === 2)] as V3))
    // floors, ceilings and the ground stay whole
    const slab = !tilt && B[2][1] - B[2][0] < 24 && B[0][1] - B[0][0] > 72 && B[1][1] - B[1][0] > 40
    if (ground && !tilt && v.length && B[0][1] > -120 && B[0][0] < 8 && B[1][1] > y0 - 20 && B[1][0] < y1 + 20 && !/^common\/(?!caulk)/.test(q.faces[0].sh)) near.push({ q, v, B })
    if (slab && ground && o.d.floor !== false && B[0][0] < 0 && B[0][1] > -D - 8 && B[1][1] > y0 + 4 && B[1][0] < y1 - 4) { const m = (B[2][0] + B[2][1]) / 2, w = v.reduce((a, p) => Math.max(a, ground(p[0], p[1])), -1e9); if (m > z0 + 3 && m < z1 - 3 && at[2] + B[2][0] > w + 40) floors.push({ q, at: out.length, lo: B[2][0], hi: B[2][1], x0: B[0][0], y0: B[1][0], y1: B[1][1] }) }
    // what sticks out of the wall goes with it, but not what stands on the ground before it
    const rf1 = roofs.get(q), deep = rf1?.D ?? D, out2 = rf1 || !tilt && o.d.out !== false && v.length && B[0][0] > -60 && B[0][0] < 9 && B[0][1] > 8 && B[0][1] < FRONT + 16 && B[2][0] > z0 + 16 ? FRONT + 20 : 8
    if (!v.length || slab || B[0][1] < -deep + .5 || B[0][0] > out2 - .5 || B[1][1] < y0 + .5 || B[1][0] > y1 - .5 || B[2][1] < z0 + .5 || B[2][0] > z1 - .5) { out.push(q); continue }
    const pls = q.planes(), face = q.faces.map((f, i) => ({ f, k: Math.abs(dot(pls[i][0], xn)) })).filter(x => !/^common\//.test(x.f.sh)).sort((a, b) => b.k - a.k)[0], own = face && face.k > .5 ? face.f.sh : wears(B) ?? face?.f.sh, sh = own ?? 'common/caulk'
    const rim = plain && !/^common\//.test(sh) ? sh : stud && !tilt ? CORE : rf1 || tilt ? coreOf(sh === 'common/caulk' ? sh : /metal@/.test(sh) ? sh : 'roof') : coreOf(sh, B[0][1] - B[0][0])
    let rest: Brush | null = q; const cut = (n: V3, d: number) => { if (!rest) return; const [m, e] = pl(n, d), away = clip(rest, [-m[0], -m[1], -m[2]], -e, rim); if (away && away !== rest) { out.push(away); rest = clip(rest, m, e, rim) } else if (away) { out.push(away); rest = null } }
    cut([1, 0, 0], out2); cut([-1, 0, 0], deep); cut([0, -1, 0], -S[0].a); cut([0, 1, 0], S[S.length - 1].b); if (!rest) continue
    let got = false
    for (const s of S) {
      if (!rest) break; const [m, e] = pl([0, 1, 0], s.b), [m2, e2] = pl([0, -1, 0], -s.b); let col: Brush | null = clip(rest, m, e, rim); rest = clip(rest, m2, e2, rim)
      for (const [la, lb, ha, hb] of s.q) {
        if (!col) break; const w = s.b - s.a, edge = (a: number, b: number, up: number): [V3, number] => { const l = Math.hypot(w, b - a), n: V3 = [0, -(b - a) / l * up, w / l * up]; return pl(n, n[1] * s.a + n[2] * a) }
        const [ln, ld] = edge(la, lb, -1), [hn, hd] = edge(ha, hb, 1), under = clip(col, [-ln[0], -ln[1], -ln[2]], -ld, rim); if (under) out.push(under)
        const above: Brush | null = clip(col, [-hn[0], -hn[1], -hn[2]], -hd, rim); let mid = clip(col, ln, ld, rim); mid = mid && clip(mid, hn, hd, rim); col = above
        // the loose part is broken up into rows
        for (let r = Math.floor((Math.min(la, lb) - z0) / size); mid; r++) { const zz = z0 + (r + 1) * size, [n, d] = pl([0, 0, 1], zz), low: Brush | null = zz > Math.max(ha, hb) - 8 ? mid : clip(mid, n, d, rim); mid = low === mid ? null : clip(mid, [-n[0], -n[1], -n[2]], -d, rim); if (low) { got = true; const k = Math.floor(((s.a + s.b) / 2 - y0) / size) + ' ' + r + (rf1 ? ' 1' : ''); (loose.get(k) ?? loose.set(k, []).get(k)!).push(low) } }
      }
      if (col) out.push(col)
    }
    if (got && rf1) { roofHit.push(rf1); votes.set(sh, (votes.get(sh) ?? 0) + 1); continue }
    if (got && own) { votes.set(sh, (votes.get(sh) ?? 0) + (B[1][1] - B[1][0]) * (B[2][1] - B[2][0])); front = Math.max(front, Math.min(8, B[0][1])); back = Math.min(back, Math.max(-D, B[0][0])) }
  }
  if (front < back) { front = 0; back = -Math.min(D, 12) }
  if (loose.size) skinWall()
  if (loose.size && stud && !tilt) studs()
  const drop: Breach['pieces'] = [], fallen: Brush[] = []; if (loose.size && floors.length) breakFloors()
  for (const k of skins) if (k.cut) torn.set(k.q, k.T.flatMap(t => sheets(k.sh, t)))
  /** the timbers a thin wall is nailed to: they stay when the plaster is gone, and go on into what is left above and below */
  function studs() {
    const gap = stud === 'wide' ? 72 : 34, t = back + (front - back) / 2, d = Math.min(4, Math.max(1.5, (front - back) / 2 - .8)), R = rng(P.length * 53 + Math.round(y1 - y0)), n = Math.floor((y1 - y0 - 12) / gap), y = (y0 + y1) / 2 - (n - 1) / 2 * gap
    for (let i = 0; i < Math.max(1, n); i++) { const a = Math.round(y + i * gap + (R() - .5) * 4), C: number[] = []; for (const e of [a - 3.5, a, a + 3.5]) P.forEach((p, k) => { const q = P[(k + 1) % P.length]; if (p[0] !== q[0] && e >= Math.min(p[0], q[0]) && e < Math.max(p[0], q[0])) C.push(p[1] + (q[1] - p[1]) * (e - p[0]) / (q[0] - p[0])) }); if (C.length < 2) continue
      const lo = Math.min(...C), hi = Math.max(...C); if (hi - lo > 14) out.push(box(t - d, a - 3.5, lo - 1, t + d, a + 3.5, hi + 1, STUD).moved(X)) }
  }
  /** the sheets on the wall: what lies in the outline goes to the loose part under it */
  function skinWall() {
    const keys = [...loose.keys()].map(k => k.split(' ').map(Number)), to = (c: number, r: number) => loose.get(keys.reduce((a, b) => Math.abs(b[0] - c) + Math.abs(b[1] - r) < Math.abs(a[0] - c) + Math.abs(a[1] - r) ? b : a).join(' '))!
    for (const k of skins) {
      const stay: PVert[][] = []; for (const t of k.T) {
        const L = t.map(p => local(v3(p))), b = boxOf(L), n = cross(sub(L[1], L[0]), sub(L[2], L[0])), up = Math.abs(n[2]) / Math.hypot(...n)
        const lean = !tilt && rb < 1e9 && up > .25 && up < .96; if (!tilt && !lean && up > .7 || (lean ? b[0][1] < rb - 1.5 || b[0][0] > rf + 1.5 : b[0][0] < back - 1.5 || b[0][1] > front + 1.5) || b[1][1] < y0 + .5 || b[1][0] > y1 - .5 || b[2][1] < z0 + .5 || b[2][0] > z1 - .5) { stay.push(t); continue }
        let rest = t, any = false; const mine: PVert[][] = [], split = (v: PVert[], p: [V3, number]) => { const away = clipFlat(v, flip(p)); if (away.length) mine.push(away); return clipFlat(v, p) }
        rest = split(rest, pl([0, -1, 0], -S[0].a)); rest = split(rest, pl([0, 1, 0], S[S.length - 1].b))
        for (const s of S) {
          if (!rest.length) break; let col = clipFlat(rest, pl([0, 1, 0], s.b)); rest = clipFlat(rest, pl([0, -1, 0], -s.b))
          for (const [la, lb, ha, hb] of s.q) {
            if (!col.length) break; const w = s.b - s.a, edge = (a: number, b: number, up: number): [V3, number] => { const l = Math.hypot(w, b - a), n: V3 = [0, -(b - a) / l * up, w / l * up]; return pl(n, n[1] * s.a + n[2] * a) }, hi = edge(ha, hb, 1); col = split(col, edge(la, lb, -1)); let mid = clipFlat(col, hi); col = clipFlat(col, flip(hi)); if (mid.length) any = true
            for (let r = Math.floor((Math.min(la, lb) - z0) / size); mid.length; r++) { const zz = z0 + (r + 1) * size, p = pl([0, 0, 1], zz), last = zz > Math.max(ha, hb) - 8, low = last ? mid : clipFlat(mid, p); mid = last ? [] : clipFlat(mid, flip(p)); if (low.length) to(Math.floor(((s.a + s.b) / 2 - y0) / size), r).push(...sheets(k.sh, low)) }
          }
          if (col.length) mine.push(col)
        }
        if (any) { k.cut = true; stay.push(...mine) } else stay.push(t)
      }
      k.T = stay
    }
  }
  // the timbers of a roof show in the hole: most rafters run through, some are snapped, battens stick out of the edge; until it breaks they lie under the loose part
  if (!plain && loose.size && (tilt || roofHit.length)) {
    const R = rng(Math.round(Math.abs(at[0] * 5 + at[1] * 3 + at[2])) + P.length * 71), done: number[] = []
    for (const k of tilt ? [null] : roofHit) {
      if (k && (k.nx < .2 || done.some(d => Math.abs(d - Math.atan2(k.nz, k.nx)) < .03))) continue; if (k) done.push(Math.atan2(k.nz, k.nx))
      // along the slope: where it starts for a height, and the frame the timbers are laid in
      const len = k ? Math.hypot(k.nx, k.nz) : 1, nx = k ? k.nx / len : 1, nz = k ? k.nz / len : 0, d = k ? k.d / len : 0, F = k ? new Xf(o.yaw, X.pt([nx * d, 0, nz * d]), -Math.atan2(nz, nx) * 180 / Math.PI) : X, cs = Math.abs(nx), low = k ? -k.th - .2 : back - .2, S1 = (z: number) => k ? (z - nz * d) / cs : z
      const spans = (y: number) => { const C: number[] = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if (p[0] !== q[0] && y >= Math.min(p[0], q[0]) && y < Math.max(p[0], q[0])) C.push(p[1] + (q[1] - p[1]) * (y - p[0]) / (q[0] - p[0])) }); return C.sort((a, b) => a - b) }
      const under = (y: number, z: number) => { const s1 = S1(z); if (!k) return true; const p = F.pt([-Math.min(3, k.th / 2), y, s1]); return list.some(q => roofs.has(q) && (q as Brush).planes().every(([n, e]) => dot(n, p) < e + .5)) }
      const beam = (ya: number, yb: number, sa: number, sb: number, x1: number, x0: number, snap: number, f = R() * 7) => out.push(snap ? prism([[x0, ya], [x1, ya], [x1, yb], [x0, yb]], sa, [sb, sb, sb - f, sb - f], JOIST).moved(F) : prism([[x0, ya], [x1, ya], [x1, yb], [x0, yb]], sa, sb, JOIST).moved(F))
      for (let y = Math.ceil((y0 + 10) / 42) * 42; y < y1 - 8; y += 42) { const C = spans(y + .01); for (let i = 0; i + 1 < C.length; i += 2) {
        // only as far as there is a roof over it
        let lo = C[i], hi = C[i + 1]; while (lo < hi - 8 && !under(y, lo + 4)) lo += 6; while (hi > lo + 8 && !under(y, hi - 4)) hi -= 6; if (hi - lo < 16) continue
        const a = S1(lo), b = S1(hi), m = R(); if (m < .55) beam(y - 2.5, y + 2.5, a - 8, b + 8, low, low - 6, 0); else if (m < .9) beam(y - 2.5, y + 2.5, a - 8, a + (b - a) * (.25 + R() * .4), low, low - 6, 1); else continue
      } }
      const zs = (v: number) => k ? v * cs + nz * d : v, lo = S1(z0), hi = S1(z1); let n = 0
      for (let v = Math.ceil(lo / 26) * 26; v < hi && n < 40; v += 26) { const z = zs(v), C: number[] = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if (p[1] !== q[1] && z >= Math.min(p[1], q[1]) && z < Math.max(p[1], q[1])) C.push(p[0] + (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1])) }); C.sort((a, b) => a - b)
        for (let i = 0; i + 1 < C.length; i += 2) { const w = C[i + 1] - C[i]; if (w < 30) continue; for (const e of [0, 1]) { const l = Math.min(w * .48, 6 + R() * R() * 62), ya = e ? C[i + 1] - l : C[i] - 4, yb = e ? C[i + 1] + 4 : C[i] + l; if (!under(e ? yb - 6 : ya + 6, z) || !under(e ? ya : yb, z)) continue; n++; out.push(box(low - .1, ya, v - 1.5, low + 1.3, yb, v + 1.5, JOIST).moved(F)) } } }
    }
  }
  const pieces: Breach['pieces'] = [...loose.values()].filter(l => l.some(b => b instanceof Patch || b.faces.some(f => !/^common\//.test(f.sh)))).map(prims => { const v = prims.flatMap(b => b instanceof Brush ? b.verts() : []); return { c: [0, 1, 2].map(i => Math.round((Math.min(...v.map(p => p[i])) + Math.max(...v.map(p => p[i]))) / 2)) as V3, prims } })
  /** the floors behind the wall break back in uneven strips, as the ruins of the game do; torn boards and joists stay in the edge */
  function breakFloors() {
    const FCORE = plain ? JOIST : CORE
    const R = rng(Math.round(Math.abs(at[0] * 3 + at[1] * 7 + at[2])) + P.length * 131), gone = new Map<number, Brush[]>()
    for (const zc of [...new Set(floors.map(f => Math.round((f.lo + f.hi) / 2 / 12)))]) {
      const F = floors.filter(f => Math.round((f.lo + f.hi) / 2 / 12) === zc), top = Math.max(...F.map(f => f.hi)), low = Math.min(...F.map(f => f.lo)), zm = (top + low) / 2, C: number[] = []
      P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if ((a[1] - zm) * (b[1] - zm) <= 0 && a[1] !== b[1]) C.push(a[0] + (b[0] - a[0]) * (zm - a[1]) / (b[1] - a[1])) }); if (C.length < 2) continue
      const a = Math.round(Math.min(...C)), b = Math.round(Math.max(...C)), w = b - a; if (w < 20) continue
      const n = Math.max(2, Math.round(w / 26)), deep = Math.max(26, Math.min(66, w * .42)), Y = Array.from({ length: n + 1 }, (_, i) => Math.round(a + w * i / n + (i && i < n ? (R() - .5) * 10 : 0)))
      // how far each strip breaks: most in the middle, never under something that stands there
      const reach = Y.slice(1).map((y1, i) => { const y0 = Y[i], t = ((y0 + y1) / 2 - a) / w * 2 - 1; let r = deep * (.38 + .62 * Math.sqrt(1 - t * t)) * (.74 + R() * .34); for (const s of stands) { const e: V3 = [s.p[0] - at[0], s.p[1] - at[1], s.p[2] - at[2]], x = dot(e, xn), y = dot(e, X.vec([0, 1, 0])); if (e[2] < top - 6 || e[2] > top + 40 || y < y0 - s.r || y > y1 + s.r || x > back + s.r) continue; r = Math.min(r, back - x - s.r - 2) } for (const { B } of near) if (B[2][0] > top - 3 && B[2][0] < top + 3 && B[2][1] - B[2][0] > 4 && B[0][0] < back - 12 /* not the lining of the wall */ && B[0][1] < back + 4 && B[1][1] > y0 && B[1][0] < y1) r = Math.min(r, back - B[0][1] - 2); return Math.max(0, r) })
      const stubs: Brush[] = [], fell: { y: number; r: number }[] = []
      reach.forEach((r, i) => {
        const y0 = Y[i], y1 = Y[i + 1], sl = r < 14 ? 0 : (R() - .5) * 16, E = [back - r - sl / 2, back - r + sl / 2] /* where it ends on either side */, l = Math.hypot(y1 - y0, E[1] - E[0]), nx: V3 = [-(y1 - y0) / l, (E[1] - E[0]) / l, 0], [en, ed] = pl(nx, nx[0] * E[0] + nx[1] * y0), [sa, da] = pl([0, -1, 0], -y0), [sb, db] = pl([0, 1, 0], y1), [sf, df] = pl([1, 0, 0], 8), got: Brush[] = []
        for (const f of F) {
          const next: Brush[] = []; for (const q of gone.get(f.at) ?? [f.q]) {
            let rest: Brush | null = q; const cut = (nn: V3, d: number, sh: string) => { if (!rest) return; const away = clip(rest, [-nn[0], -nn[1], -nn[2]], -d, sh); if (away) next.push(away); rest = away === rest ? null : clip(rest, nn, d, sh) }
            cut(sa, da, FCORE); cut(sb, db, FCORE); cut(sf, df, FCORE); cut(en, ed, FCORE); if (rest) got.push(rest)
          }
          gone.set(f.at, next)
        }
        if (!got.length) return
        // the picture of the floor goes with the strip
        const laid: Patch[] = []; for (const k of skins) { const stay: PVert[][] = []; let any = false; for (const t of k.T) {
          const L = t.map(p => local(v3(p))), b = boxOf(L); if (b[2][1] - b[2][0] > 2 || Math.min(Math.abs(b[2][0] - top), Math.abs(b[2][0] - low)) > 1.5 || b[1][1] < y0 + .2 || b[1][0] > y1 - .2 || b[0][1] < Math.min(...E) + .2) { stay.push(t); continue }
          let v = t; const mine: PVert[][] = []; for (const p of [[sa, da], [sb, db], [sf, df], [en, ed]] as [V3, number][]) { const away = clipFlat(v, flip(p)); if (away.length) mine.push(away); v = clipFlat(v, p) } if (v.length) { any = true; stay.push(...mine); laid.push(...sheets(k.sh, v)) } else stay.push(t) } if (any) { k.cut = true; k.T = stay } }
        const xe = (y: number) => E[0] + (E[1] - E[0]) * (y - y0) / (y1 - y0), whole = F.filter(f => f.y0 < y0 + 2 && f.y1 > y1 - 2).some(f => f.x0 < Math.min(...E) - 6)
        // boards stick out of the edge; until it breaks they are inside the loose part
        if (!plain && whole && r > 14) for (let y = y0 + 2; y < y1 - 5;) { const bw = 4 + R() * 4, e = Math.min(y1 - 1, y + bw), len = Math.min(r - 3, 4 + R() * R() * 26), x = xe(y), tip = 2 + R() * Math.min(8, len * .5), z = top - .6 - R() * .5; if (len > 5 && e - y > 2.5) stubs.push(prism([[x - 3, y], [x + len - (R() < .5 ? tip : 0), y], [x + len, (y + e) / 2 + (R() - .5) * 2], [x + len - tip, e], [x - 3, e]], z - 1.6, z, BOARD)); y = e + .6 + (R() < .25 ? 6 : 0) }
        if (!plain && whole && r > 18 && top - low > 6) { const y = (y0 + y1) / 2 - 2.5, len = Math.min(r - 4, 9 + R() * 20), x = xe(y); stubs.push(prism([[x - 4, y], [x + len, y], [x + len - 3, y + 5], [x - 4, y + 5]], low + .6, top - 2.8, { side: JOIST, ends: [JOIST, JEND, JOIST, JOIST] })) }
        // a long strip comes down in two parts
        const half = r > 38 ? pl([1, 0, 0], back - r * .45) : null, two = half ? [got.map(q => clip(q, half[0], half[1], FCORE)), got.map(q => clip(q, half[0].map(v => -v) as V3, -half[1], FCORE))] : [got]
        for (const g of two) { const l2 = g.filter((q): q is Brush => !!q); if (!l2.length) continue; const v = l2.flatMap(q => q.verts()), top2 = laid.flatMap(k => { const t = trisOf(k)[0]; const c = half ? clipFlat(t, g === two[0] ? half : flip(half)) : t; return c.length ? sheets(k.sh, c) : [] }); drop.push({ c: [0, 1, 2].map(k => Math.round((Math.min(...v.map(p => p[k])) + Math.max(...v.map(p => p[k]))) / 2)) as V3, prims: [...l2, ...top2], floor: true }) }
        if (!plain && r > 14) fell.push({ y: (y0 + y1) / 2, r })
      })
      out.push(...stubs.map(q => q.moved(X)))
      // what fell lies on the next floor below, or on the ground
      if (fell.length) { const under = (x: number, y: number) => { const p = X.pt([x, y, 0]); let z = ground!(p[0], p[1]); for (const { q, v, B } of near) { const t = B[2][1] + at[2]; if (t > z && B[2][1] < low - 30 && v.length && q.planes().every(([n, d]) => n[2] > .7 || n[0] * p[0] + n[1] * p[1] + n[2] * (t - 1) < d + .1)) z = t } return z - at[2] }
        for (const f of fell) for (let k = 0; k < 3; k++) { const x = back - 14 - R() * f.r * 1.3, y = f.y + (R() - .5) * 30, z = under(x, y), len = 9 + R() * 16, bw = 2 + R() * 2, t = R() * Math.PI, c = Math.cos(t), s = Math.sin(t), h = R() * 1.6; fallen.push(prism([[-len, -bw], [len - 3, -bw], [len, bw], [-len + 4, bw]].map(q => [x + q[0] * c - q[1] * s, y + q[0] * s + q[1] * c] as [number, number]), z - .5, z + 1.2 + h, BOARD).moved(X)) } }
    }
    for (const f of floors) { const i = out.indexOf(f.q); if (i >= 0 && gone.has(f.at)) out.splice(i, 1, ...gone.get(f.at)!) }
  }
  pieces.push(...drop)
  return { prims: pieces.length ? out.flatMap(q => torn.get(q as Patch) ?? [q]) : list, pieces, fallen, hit: pieces.length ? box(back - 3, y0, z0, front + 3, y1, z1, 'common/trigger').moved(X) : null, sh: [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '' }
}
/** a corner the outline goes around: where it is along the wall and how far the next wall is turned */
export interface Fold { y: number; turn: number }
export interface Panel { yaw: number; /** its foot, seen from the foot of the object */ off: [number, number]; pts: UV[] }
const upTo = (P: UV[], y: number, s: number): UV[] => P.flatMap((a, i) => { const b = P[(i + 1) % P.length], ia = (a[0] - y) * s <= 0, ib = (b[0] - y) * s <= 0, m: UV[] = ia !== ib ? [[y, a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0])]] : []; return ia ? [a, ...m] : m })
/** the outline of `o`, wall by wall: one drawn around a corner lies on two or three of them */
export function panels(o: Obj, over = false): Panel[] {
  const all = o.d.pts as UV[], [y0, , y1] = outlineBox(all), F = ((o.d.fold ?? []) as Fold[]).filter(f => f.y > y0 + 4 && f.y < y1 - 4).sort((a, b) => a.y - b.y).filter((f, i, l) => l.findIndex(q => (q.y > 0) === (f.y > 0)) === i); if (!F.length) return [{ yaw: o.yaw, off: [0, 0], pts: all }]
  const dir = (a: number): UV => [-Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)], u = dir(o.yaw), out: Panel[] = []; let base = all
  for (const f of F) {
    const s = f.y > 0 ? 1 : -1, yaw = ((o.yaw + f.turn) % 360 + 360) % 360, side = upTo(all, f.y, -s).map(q => [q[0] - f.y, q[1]] as UV); base = upTo(base, f.y, s)
    // what stands out at the corner, or the post in an inner one, goes with the wall it was drawn on
    if (over) { const k = f.turn * s > 0 ? 8 : Math.min(20, o.d.depth ?? 32); base = base.map(q => Math.abs(q[0] - f.y) < .01 ? [f.y + s * k, q[1]] : q) }
    out.push({ yaw, off: [u[0] * f.y, u[1] * f.y], pts: side })
  }
  return [{ yaw: o.yaw, off: [0, 0] as UV, pts: base }, ...out].filter(q => q.pts.length > 2)
}
/** cuts every wall the outline lies on; the largest part comes first */
export function breachAll(list: Prim[], o: Obj, at: V3, ground?: (x: number, y: number) => number, stands: Stands[] = []): { prims: Prim[]; parts: (Breach & { o: Obj; at: V3 })[] } {
  let prims = list; const parts = panels(cracked(o), true).map(q => { const a: V3 = [at[0] + q.off[0], at[1] + q.off[1], at[2]], me = { ...o, yaw: q.yaw, d: { ...o.d, pts: q.pts } }, r = breach(prims, me, a, ground, stands); prims = r.prims; return { ...r, o: me, at: a } }), size = (q: { o: Obj }) => { const b = outlineBox(q.o.d.pts); return (b[2] - b[0]) * (b[3] - b[1]) }
  return { prims, parts: parts.sort((a, b) => size(b) - size(a)) }
}
/** the highest thing with a flat top below a place, or null */
export function topUnder(list: Prim[]): (x: number, y: number, z: number) => number | null {
  const L = list.flatMap(q => { if (!(q instanceof Brush) || q.faces.every(f => /^(sky|sfx|common\/(?!clip))/.test(f.sh))) return []; const v = q.verts(); return v.length < 4 ? [] : [{ P: q.planes(), a: [0, 1].map(k => Math.min(...v.map(p => p[k]))), b: [0, 1, 2].map(k => Math.max(...v.map(p => p[k]))) }] })
  return (x, y, z) => { let t: number | null = null; for (const q of L) if (x > q.a[0] && x < q.b[0] && y > q.a[1] && y < q.b[1] && q.b[2] <= z && (t === null || q.b[2] > t) && q.P.every(([n, d]) => n[0] * x + n[1] * y + n[2] * (q.b[2] - .5) < d + .1)) t = q.b[2]; return t }
}
/** rubble at the foot of a hole that is there from the start; `floor` tells how high the ground is at a place, null where the stones would fall far */
export function stonesAt(o: Obj, at: V3, floor: (x: number, y: number) => number | null, sh: string): Brush[] {
  const [y0, z0, y1, z1] = outlineBox(o.d.pts), D = o.d.depth ?? 32, X = new Xf(o.yaw, at), R = rng(o.id.length * 31 + Math.round(y1 - y0)), out: Brush[] = [], k = Math.min(26, Math.round((y1 - y0) * Math.min(120, z1 - z0) / 900) + 4)
  for (let i = 0; i < k; i++) { const r = 4 + R() * R() * 13, x = -D - 26 + R() * (D + 60), y = y0 + R() * (y1 - y0), s = 4 + Math.floor(R() * 3), a0 = R() * 6, h = 4 + R() * 9, q = X.pt([x, y, 0]), z = floor(q[0], q[1]); if (z === null || z > at[2] + z0 + 6 || z < at[2] + z0 - 150) continue
    const b = prism(Array.from({ length: s }, (_, j) => { const a = a0 + j / s * Math.PI * 2, w = r * (.75 + .25 * Math.cos(j * 2.3 + a0)); return [q[0] + Math.cos(a) * w, q[1] + Math.sin(a) * w] as [number, number] }), z - 2, z + h, sh || 'normandy/walls/brick@redbrick1'); b.detail = true; out.push(b) }
  return out
}
/** does the leaf of a door hang in this hole, if only in part (the game takes such a door away as well); `m` is the middle of its foot */
export function inHole(o: Obj, at: V3, m: V3): boolean {
  if (+(o.d.pitch ?? 0) || !(o.d.pts?.length > 2)) return false
  return panels(cracked(o)).some(p => { const a = p.yaw * Math.PI / 180, dx = m[0] - at[0] - p.off[0], dy = m[1] - at[1] - p.off[1], x = dx * Math.cos(a) + dy * Math.sin(a), y = dy * Math.cos(a) - dx * Math.sin(a), z = m[2] - at[2]; if (x > 24 || x < -(o.d.depth ?? 32) - 12) return false
    return [30, 50, 75].some(h => { let n = false; const P = p.pts, v = z + h; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > v !== P[j][1] > v && y < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) n = !n; return n }) })
}
/** how far from the wall a triangle may lie to go with the outline: [behind, before], or null when it stays. `n` points out of its face; both in the space of the outline */
function reachOf(l: V3[], n: V3, D: number, z0: number, tilt: boolean): [number, number] | null {
  const a = Math.min(...l.map(v => v[0])), b = Math.max(...l.map(v => v[0])), u = Math.abs(n[2]), nx = n[2] < 0 ? -n[0] : n[0]
  if (!tilt && u > .25 && u < .96 && Math.max(...l.map(v => v[2])) > z0 + 24) { const k = nx < -.15 ? Math.max(D, 44 - b) : nx > .15 ? 420 : Math.max(D, 56); return b < -k + .5 || a > FRONT + 20 ? null : [k, FRONT + 20] }
  if (b > 8) return !tilt && a > -60 && a < 9 && b < FRONT + 16 && Math.min(...l.map(v => v[2])) > z0 + 16 ? [D, FRONT + 20] : null
  return a < -D - .5 ? null : [D, 8]
}
/** the part of some triangles that lies in the outline: what will break, to be painted on the screen */
export function taken(pos: ArrayLike<number>, idx: ArrayLike<number> | null, o: Obj, at: V3, room = 60000): number[] {
  const out: number[] = [], tilt = !!+(o.d.pitch ?? 0), D = o.d.depth ?? 32, n = idx ? idx.length : pos.length / 3
  for (const p of panels(cracked(o), true)) {
    const A: V3 = [at[0] + p.off[0], at[1] + p.off[1], at[2]], X = new Xf(p.yaw, A, +(o.d.pitch ?? 0)), S = slices(p.pts, 1e4), [y0, z0, y1, z1] = outlineBox(p.pts), ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => X.vec(v as V3))
    for (let i = 0; i + 2 < n && out.length < room; i += 3) {
      const l = [0, 1, 2].map(k => { const j = (idx ? idx[i + k] : i + k) * 3, e: V3 = [pos[j] - A[0], pos[j + 1] - A[1], pos[j + 2] - A[2]]; return [dot(e, ax[0]), dot(e, ax[1]), dot(e, ax[2])] as V3 })
      if (l.every(v => v[1] < y0) || l.every(v => v[1] > y1) || l.every(v => v[2] < z0) || l.every(v => v[2] > z1)) continue
      const m = cross(sub(l[1], l[0]), sub(l[2], l[0])), q = Math.hypot(...m); if (q < .01) continue; const R = reachOf(l, [m[0] / q, m[1] / q, m[2] / q], D, z0, tilt); if (!R) continue
      const V = clipFlat(clipFlat(l as any as PVert[], [[1, 0, 0], R[1]]), [[-1, 0, 0], R[0]]); if (V.length < 3) continue
      for (const s of S) { const w = s.b - s.a, col = clipFlat(clipFlat(V, [[0, -1, 0], -s.a]), [[0, 1, 0], s.b]); if (col.length < 3) continue
        for (const [la, lb, ha, hb] of s.q) { const e = (a: number, b: number, up: number): [V3, number] => { const h = Math.hypot(w, b - a), g: V3 = [0, -(b - a) / h * up, w / h * up]; return [g, g[1] * s.a + g[2] * a] }, t = clipFlat(clipFlat(col, e(la, lb, -1)), e(ha, hb, 1)); for (let k = 1; k + 1 < t.length; k++) for (const v of [t[0], t[k], t[k + 1]]) out.push(...X.pt(v3(v))) } }
    }
  }
  return out
}
/** the same hole in a building of the game, of which the editor only has triangles: for the picture on the screen */
export function cutBatches<T extends { sh: string; texel: boolean; pos: number[]; nrm: number[]; uv: number[]; col?: number[] }>(L: T[], o: Obj, at: V3): T[] {
  for (const p of panels(cracked(o), true)) {
    const A: V3 = [at[0] + p.off[0], at[1] + p.off[1], at[2]], X = new Xf(p.yaw, A, +(o.d.pitch ?? 0)), D = o.d.depth ?? 32, S = slices(p.pts, 1e4), low = outlineBox(p.pts)[1], ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(v => X.vec(v as V3)), loc = (q: V3): V3 => { const e = sub(q, A); return [dot(e, ax[0]), dot(e, ax[1]), dot(e, ax[2])] }
    let back = 0, top = 0, sh = ''; const area = new Map<string, number>()
    L = L.map(b => {
      const n: T = { ...b, pos: [], nrm: [], uv: [], ...(b.col ? { col: [] } : {}) }; let any = false
      for (let i = 0; i < b.pos.length / 9; i++) {
        const w = [0, 1, 2].map(k => [...b.pos.slice(i * 9 + k * 3, i * 9 + k * 3 + 3), b.uv[i * 6 + k * 2], b.uv[i * 6 + k * 2 + 1], b.col?.[i * 3 + k] ?? 1, 0, 0, 0] as PVert), l = w.map(v => loc(v3(v))), whole = () => { n.pos.push(...b.pos.slice(i * 9, i * 9 + 9)); n.nrm.push(...b.nrm.slice(i * 9, i * 9 + 9)); n.uv.push(...b.uv.slice(i * 6, i * 6 + 6)); if (b.col) n.col!.push(...b.col.slice(i * 3, i * 3 + 3)) }
        const m0 = cross(sub(l[1], l[0]), sub(l[2], l[0])), q0 = Math.hypot(...m0) || 1, Rc = reachOf(l, [m0[0] / q0, m0[1] / q0, m0[2] / q0], D, low, !!+(o.d.pitch ?? 0)); if (!Rc) { whole(); continue }
        const put = (v: PVert[]) => { for (let k = 1; k + 1 < v.length; k++) for (const q of [v[0], v[k], v[k + 1]]) { n.pos.push(q[0], q[1], q[2]); n.uv.push(q[3], q[4]); n.nrm.push(...b.nrm.slice(i * 9, i * 9 + 3)); if (b.col) n.col!.push(q[5]) } }
        let rest = w as PVert[], hit = false; const keep: PVert[][] = []
        const split = (v: PVert[], m: V3, d: number) => { const g = X.vec(m), e = d + dot(g, A), away = clipFlat(v, [[-g[0], -g[1], -g[2]], -e]); if (away.length) keep.push(away); return clipFlat(v, [g, e]) }
        rest = split(rest, [0, -1, 0], -S[0].a); if (rest.length) rest = split(rest, [-1, 0, 0], Rc[0]); if (rest.length) rest = split(rest, [1, 0, 0], Rc[1]); if (rest.length) rest = split(rest, [0, 1, 0], S[S.length - 1].b)
        for (const s of S) { if (!rest.length) break; const g = X.vec([0, 1, 0]), e = s.b + dot(g, A); let col = clipFlat(rest, [g, e]); rest = clipFlat(rest, [[-g[0], -g[1], -g[2]], -e]); const W = s.b - s.a
          for (const [la, lb, ha, hb] of s.q) { if (!col.length) break; const N = (a: number, c: number, u: number): [V3, number] => { const k = Math.hypot(W, c - a), m: V3 = [0, -(c - a) / k * u, W / k * u]; return [m, m[1] * s.a + m[2] * a] }; col = split(col, ...N(la, lb, -1)); if (!col.length) break; const [m, d] = N(ha, hb, 1), q = X.vec(m), f = d + dot(q, A); if (clipFlat(col, [q, f]).length) hit = true; col = clipFlat(col, [[-q[0], -q[1], -q[2]], -f]) }
          if (col.length) keep.push(col) }
        if (!hit) { whole(); continue } any = true; for (const v of keep) put(v)
        const c = cross(sub(l[1], l[0]), sub(l[2], l[0])), sz = Math.abs(c[0]); if (sz > 1 && Rc[0] === D && Rc[1] === 8) { back = Math.min(back, ...l.map(v => v[0])); const t = (area.get(b.sh) ?? 0) + sz; area.set(b.sh, t); if (t > top && b.texel) { top = t; sh = b.sh } }
      }
      return any ? n : b
    })
    // the inside of the wall in the edge of the hole
    const T = L.find(b => b.sh === sh && b.texel); if (T && back < -1) { const n: T = { ...T, sh: o.d.beams === false ? sh : o.d.stud ? CORE : coreOf(sh, -back), pos: [], nrm: [], uv: [], ...(T.col ? { col: [] } : {}) }; let run = 0; p.pts.forEach((a, i) => { const b = p.pts[(i + 1) % p.pts.length], w = Math.hypot(b[0] - a[0], b[1] - a[1]), m = X.vec([0, -(b[1] - a[1]) / (w || 1), (b[0] - a[0]) / (w || 1)]), q = [[0, a[0], a[1], run, 0], [0, b[0], b[1], run + w, 0], [back, b[0], b[1], run + w, back], [back, a[0], a[1], run, back]]
      for (const k of [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]) { n.pos.push(...X.pt(q[k].slice(0, 3) as V3)); n.nrm.push(...m); n.uv.push(q[k][3] * 4, q[k][4] * 4); n.col?.push(.8) } run += w }); L = [...L, n] }
  }
  return L
}
/** other sizes for an outline; its corners stay where they are */
export function stretch(d: Record<string, any>, kw: number, kh: number): { pts: UV[] } { const c = (d.fold as Fold[] | undefined)?.[0]?.y ?? 0; return { pts: (d.pts as UV[]).map(q => [Math.round(c + (q[0] - c) * kw), Math.round(q[1] * kh)]) } }
/** holes and windows hang on a wall */
export const hangs = (o: Obj) => o.t === 'brk' || o.t === 'window' || o.t === 'char' && o.d.on === 'wall' || (o.t === 'prop' || o.t === 'camp') && !!o.d.host
/** holes move and turn with the wall they were drawn on */
export function carryHoles(a: Obj[], b: Obj[]): Obj[] {
  if (a === b || !b.some(o => (hangs(o) || o.t === 'gate') && o.d.host)) return b; const was = new Map(a.map(o => [o.id, o])), now = new Map(b.map(o => [o.id, o]))
  let any = false; const out = b.map(o => {
    if (!hangs(o) && o.t !== 'gate' || !o.d.host) return o; const h0 = was.get(o.d.host), h1 = now.get(o.d.host), me = was.get(o.id); if (!h0 || !h1 || h0 === h1 || me !== o) return o
    // the wall was drawn anew under its gateway
    if (o.t === 'gate' && h0.p === h1.p && h0.yaw === h1.yaw) { if (h0.d.pts === h1.d.pts && h0.d.bend === h1.d.bend) return o; const w = wallNear([h1], o.p[0], o.p[1], 400); if (!w || w.d < .5) return o; any = true; return onto(o, w) }
    if (h0.p === h1.p && h0.yaw === h1.yaw) return o
    const f = (h1.yaw - h0.yaw) * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), x = o.p[0] - h0.p[0], y = o.p[1] - h0.p[1], r = (v: number) => Math.round(v * 100) / 100; any = true
    return { ...o, yaw: r(((o.yaw + h1.yaw - h0.yaw) % 360 + 360) % 360), p: [r(h1.p[0] + x * c - y * s), r(h1.p[1] + x * s + y * c), r(o.p[2] + h1.p[2] - h0.p[2])] as Obj['p'] }
  })
  return any ? out : b
}

/** What is loose casts no shadow when the light is made: the wall under eaves that can break would stand in the sun and give the place away. This unseen core of the part of `b` that reaches out over the wall (`X`: the drawn face) casts it. What lies behind the face gets none: the rafters laid bare later would be black. */
export function shade(b: Brush, X: Xf): Brush | null {
  const seen = b.faces.filter(f => !/^common\//.test(f.sh)); if (!seen.length || seen.some(f => /glass|window|lace|curtain|masked/i.test(f.sh))) return null
  const F: [V3, V3, V3] = [X.pt([2, 0, 0]), X.pt([2, 64, 0]), X.pt([2, 0, 64])], [n0, d0] = planeOf(F), out = X.vec([1, 0, 0]), face = (p: [V3, V3, V3]): Face => ({ p, sh: 'common/shadow', t: T0() })
  if (!b.verts().some(p => (dot(n0, p) - d0) * dot(n0, out) > 3)) return null
  const q = new Brush([...b.faces.map(f => face(f.p)), face(dot(n0, out) < 0 ? F : [F[0], F[2], F[1]])]); q.detail = true
  return q.verts().length >= 4 ? q : null
}
