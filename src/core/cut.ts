/** A piece of an original map: everything of the world inside a box. It can be taken out, moved, turned, copied and get other pictures.
 *  The stock file keeps its layout: what leaves is switched off where it lies, what goes elsewhere is copied into a solid part of its own, with its light. */
import type { Bsp } from './bsp.ts'
import { cornersOf, dot, stretchOf, type V3 } from './mapfile.ts'
import type { Obj } from './schema.ts'
import { turnBy } from './turn.ts'
import { layParts } from './fill.ts'
export type Box = [number, number, number, number, number, number]
/** the middle of the foot of the piece at home, and its size */
export interface CutD { c: V3; sw: number; sl: number; sh: number; /** the ground inside goes too */ earth?: boolean; gone?: boolean; /** old picture -> new picture */ swap?: Record<string, string> }
export const cutBox = (d: Record<string, any>): Box => [d.c[0] - d.sw / 2 - 1, d.c[1] - d.sl / 2 - 1, d.c[2] - 1, d.c[0] + d.sw / 2 + 1, d.c[1] + d.sl / 2 + 1, d.c[2] + d.sh + 1]
export const EARTH = /(^|\/)(ground|road|terrain)\/|@(grass|dirt(?!y)|mud(?!dy))|cobbl|^sky\/|water/i
/** says nothing about the world: the sky, the joints between rooms, triggers */
const NEVER = /^sky\/|^common\/(hint|skip|portal|areaportal|trigger|aitrig|origin|lightgrid|water)|water/i
const inB = (b: Box, x: number, y: number, z: number) => x >= b[0] && y >= b[1] && z >= b[2] && x <= b[3] && y <= b[4] && z <= b[5]
export const inside = (b: Box, l: ArrayLike<number>, i: number) => inB(b, l[i], l[i + 1], l[i + 2])
export const takes = (sh: string, earth?: boolean) => !NEVER.test(sh) && (!!earth || !EARTH.test(sh))
const key = (d: Record<string, any>) => [...cutBox(d), d.earth ? 1 : 0].join()
/** the same place of the original map */
export const sameCut = (a: Obj, b: Obj) => key(a.d) === key(b.d)
/** nothing about it differs from the original map */
export const athome = (o: Obj) => !o.d.gone && stretchOf(o.d).every(v => v === 1) && !o.d.pitch && !o.d.roll && !(o.yaw % 360) && o.p.every((v, i) => Math.abs(v - o.d.c[i]) < .05) && !Object.values(o.d.swap ?? {}).some(Boolean)
export interface Cuts { /** boxes whose content leaves the map */ out: { box: Box; earth: boolean; /** false: the open place stays open */ fill?: boolean }[]; /** pieces that stand somewhere, each one a solid part */ put: Obj[] }
/** what a project does to its original map. A piece that is still in its place shows that the others with its box are copies.
 *  `held`: pieces that must be parts of their own because an event moves or hides them */
export function cutsOf(objs: Obj[], held: (o: Obj) => boolean = () => false): Cuts {
  const L = objs.filter(o => o.t === 'cut' && !o.hidden && Array.isArray(o.d.c)), still = (o: Obj) => athome(o) && !held(o), home = new Set(L.filter(still).map(o => key(o.d))), seen = new Set<string>(), out: Cuts['out'] = []
  for (const o of L) { const k = key(o.d); if (home.has(k) || seen.has(k)) continue; seen.add(k); out.push({ box: cutBox(o.d), earth: !!o.d.earth, ...(o.d.fill === false ? { fill: false } : {}) }) }
  return { out, put: L.filter(o => !o.d.gone && !still(o)) }
}
/** does this triangle leave the map? */
export const leaves = (C: Cuts['out'], sh: string, p: ArrayLike<number>, a: number, b: number, c: number) => C.some(q => inside(q.box, p, a) && inside(q.box, p, b) && inside(q.box, p, c) && takes(sh, q.earth))

const at3 = (v: DataView, o: number): V3 => [v.getFloat32(o, true), v.getFloat32(o + 4, true), v.getFloat32(o + 8, true)]
/** the solids of the world that lie wholly in the box. Long ones that reach out of it stay */
export function brushesIn(b: Bsp, box: Box, earth?: boolean): number[] {
  const M = b.models[0], out: number[] = []
  for (let i = M.fb; i < M.fb + M.nb; i++) { const s = b.sideBox(i); if (!inB(box, s[0], s[1], s[2]) || !inB(box, s[3], s[4], s[5])) continue; const n = b.faces(i).map(f => f.sh); if (n.some(x => NEVER.test(x)) || !earth && n.some(x => EARTH.test(x))) continue; out.push(i) }
  return out
}
/** the solid terrain and round shapes in the box, by their place in the list */
export function patchesIn(b: Bsp, box: Box, earth?: boolean): number[] {
  const v = b.v, o = b.lump[24].off, vo = b.lump[25].off, n = v.getInt32(b.lump[27].off + 36, true), so = b.lump[23].off, out: number[] = [] // the world names its shapes in a list of their own
  for (const i of new Set(Array.from({ length: n }, (_, k) => v.getInt32(so + k * 4, true)))) { const e = o + i * 16; if (!takes(b.shaders[v.getUint16(e, true)] ?? '', earth)) continue; const flat = v.getUint16(e + 2, true) === 1, k = flat ? v.getUint16(e + 4, true) : v.getUint16(e + 4, true) * v.getUint16(e + 6, true), f = v.getInt32(e + (flat ? 8 : 12), true); let ok = k > 0; for (let j = 0; ok && j < k; j++) ok = inB(box, ...at3(v, vo + (f + j) * 12)); if (ok) out.push(i) }
  return out
}
/** a plane of a piece that was made larger or smaller; both seen from the middle of its foot */
export function pulled(n: V3, d: number, k: V3): [V3, number] { if (k[0] === 1 && k[1] === 1 && k[2] === 1) return [n, d]; const m = n.map((v, i) => v / k[i]) as V3, l = Math.hypot(...m); return [m.map(v => v / l) as V3, d / l] }
/** the planes of the solids of a piece where it stands now */
export function solidsAt(b: Bsp, o: Obj): [V3, number][][] {
  const T = turnBy(o.yaw, o.d.pitch ?? 0, o.d.roll ?? 0, 0, 0), c = o.d.c as V3, K = stretchOf(o.d)
  return brushesIn(b, cutBox(o.d), o.d.earth).filter(i => !b.faces(i).some(f => /clipplayer|clipmonster|clipmissile|clipfoliage/.test(f.sh))).map(i => b.faces(i).map(f => { const [m, e] = pulled(f.n, f.d - dot(f.n, c), K), n = T.map(r => dot(r as V3, m)) as V3; return [n, e + dot(n, o.p as V3)] as [V3, number] }))
}
/** the path points of the original map in a box */
export const pointsIn = (b: Bsp, d: Record<string, any>) => { const x = cutBox(d); return b.ents.filter(e => /^node_/.test(e.classname ?? '') && e.origin && inB(x, ...e.origin.split(' ').map(Number) as V3)) }
/** drawn triangles of the world in the box: per surface the places of their first corner in the index list */
export function facesIn(b: Bsp, box: Box, earth?: boolean): { s: number; k: number[] }[] {
  const M = b.models[0], v = b.v, vo = b.lump[7].off, io = b.lump[8].off, out: { s: number; k: number[] }[] = []
  for (let s = M.fs; s < M.fs + M.ns; s++) {
    const q = b.soups[s]; if (!takes(b.shaders[q.sh] ?? '', earth)) continue; const ok = new Uint8Array(q.nv); let any = false; for (let i = 0; i < q.nv; i++) if (inB(box, ...at3(v, vo + (q.fv + i) * 44))) { ok[i] = 1; any = true } if (!any) continue
    const k: number[] = []; for (let i = 0; i + 2 < q.ni; i += 3) if ([0, 1, 2].every(j => ok[v.getUint16(io + (q.fi + i + j) * 2, true)])) k.push(q.fi + i); if (k.length) out.push({ s, k })
  }
  return out
}
/** what the piece is made of, its most used picture first */
export function lookOf(b: Bsp, box: Box, earth?: boolean): { sh: string; n: number }[] { const m = new Map<string, number>(); for (const q of facesIn(b, box, earth)) { const n = b.shaders[b.soups[q.s].sh]; if (!/^common\//.test(n)) m.set(n, (m.get(n) ?? 0) + q.k.length) } return [...m].map(([sh, n]) => ({ sh, n })).sort((x, y) => y.n - x.n) }

const bytes = (n: number) => { const a = new Uint8Array(n); return { a, v: new DataView(a.buffer) } }
const DETAIL = 0x8000000
/** changes the lumps of the stock file; returns how many parts were added, in the order of `C.put` */
/** also the ground laid over open places: those parts come after them and stand where they were made */
export function cutLumps(b: Bsp, L: Uint8Array[], C: Cuts): number {
  if (!C.out.length && !C.put.length) return 0
  const view = (i: number) => new DataView(L[i].buffer, L[i].byteOffset, L[i].byteLength), cat = (i: number, l: Uint8Array[]) => { if (l.length) L[i] = new Uint8Array(Buffer.concat([L[i], ...l])) }, v = b.v
  // everything is read from the untouched file, so the order of the pieces does not matter
  const names = new Map<string, number>(), more: Uint8Array[] = []; const n0 = b.shaders.length
  const add = (name: string, like: number, dead = false) => { const k = (dead ? '!' : '') + name; let i = names.get(k); if (i !== undefined) return i; const e = bytes(72); if (!dead) e.a.set(L[0].subarray(like * 72 + 64, like * 72 + 72), 64); const s = 'textures/' + name; for (let c = 0; c < Math.min(63, s.length); c++) e.a[c] = s.charCodeAt(c); i = n0 + more.length; more.push(e.a); names.set(k, i); return i }
  const parts = C.put.map(o => part(b, o, (sh, like) => { const to = o.d.swap?.[sh]; if (!to) return like; const have = b.shaders.indexOf(to); return have >= 0 ? have : add(to, like) }, { pl: 0 })); parts.push(...layParts(b, C.out))
  // --- what leaves
  let wall = false; const ix = view(8), br = view(4), pc = view(24)
  for (const q of C.out) {
    for (const f of facesIn(b, q.box, q.earth)) for (const k of f.k) { const a = ix.getUint16(k * 2, true); ix.setUint16(k * 2 + 2, a, true); ix.setUint16(k * 2 + 4, a, true) }
    const dead = add('common/nodraw', 0, true)
    for (const i of brushesIn(b, q.box, q.earth)) { const m = br.getUint16(i * 4 + 2, true); if (m < n0 && !(v.getUint32(b.lump[0].off + m * 72 + 68, true) & DETAIL)) wall = true; br.setUint16(i * 4 + 2, dead, true) }
    for (const i of patchesIn(b, q.box, q.earth)) pc.setUint16(i * 16, dead, true)
  }
  // a wall that hid what is behind it is gone: from everywhere everything may be seen
  if (wall && L[28].length > 8) L[28].fill(255, 8)
  // --- what stands elsewhere
  let pl = L[2].length / 16, vx = L[7].length / 44, id = L[8].length / 2, sp = L[6].length / 16, bn = L[4].length / 4, pn = L[24].length / 16, ls = L[23].length / 4, cv = L[25].length / 12, ci = L[26].length / 2; const P: Uint8Array[][] = Array.from({ length: 33 }, () => [])
  for (const q of parts) {
    const M = bytes(48); q.lo.forEach((x, c) => M.v.setFloat32(c * 4, x - 1, true)); q.hi.forEach((x, c) => M.v.setFloat32(12 + c * 4, x + 1, true)); [sp, q.soups.length, ls, q.patches.length, bn, q.brushes.length].forEach((x, k) => M.v.setInt32(24 + k * 4, x, true)); P[27].push(M.a)
    for (const s of q.soups) { const e = bytes(16); e.v.setInt16(0, s.sh, true); e.v.setInt16(2, s.lm, true); e.v.setInt32(4, vx, true); e.v.setInt16(8, s.vert.length / 44, true); e.v.setUint16(10, s.idx.length, true); e.v.setInt32(12, id, true); P[6].push(e.a); P[7].push(s.vert); P[8].push(new Uint8Array(Uint16Array.from(s.idx).buffer)); vx += s.vert.length / 44; id += s.idx.length; sp++ }
    for (const x of q.brushes) { const h = bytes(4); h.v.setUint16(0, x.sides.length, true); h.v.setUint16(2, x.sh, true); P[4].push(h.a); const S = bytes(x.sides.length * 8); x.sides.forEach((f, k) => { if (k < 6) S.v.setFloat32(k * 8, f.d, true); else { const e = bytes(16); f.n!.forEach((c, j) => e.v.setFloat32(j * 4, c, true)); e.v.setFloat32(12, f.d, true); P[2].push(e.a); S.v.setInt32(k * 8, pl++, true) } S.v.setInt32(k * 8 + 4, f.sh, true) }); P[3].push(S.a); bn++ }
    for (const x of q.patches) { const e = bytes(16); e.a.set(x.head); if (x.idx) { e.v.setInt32(8, cv, true); e.v.setInt32(12, ci, true); P[26].push(x.idx); ci += x.idx.length / 2 } else e.v.setInt32(12, cv, true); P[24].push(e.a); P[25].push(x.vert); cv += x.vert.length / 12; const r = bytes(4); r.v.setInt32(0, pn++, true); P[23].push(r.a); ls++ }
  }
  P.forEach((l, i) => cat(i, l)); cat(0, more); return parts.length
}
export interface Part { lo: V3; hi: V3; soups: { sh: number; lm: number; vert: Uint8Array; idx: number[] }[]; brushes: { sh: number; sides: { n?: V3; d: number; sh: number }[] }[]; patches: { head: Uint8Array; vert: Uint8Array; idx: Uint8Array | null }[] }
/** a copy of what is in the box, around the middle of its foot */
function part(b: Bsp, o: Obj, pic: (sh: string, like: number) => number, _: { pl: number }): Part {
  const K = stretchOf(o.d), same = K.every(v => v === 1), box = cutBox(o.d), c = o.d.c as V3, v = b.v, src = new Uint8Array(v.buffer, v.byteOffset, v.byteLength), lo: V3 = [1e9, 1e9, 1e9], hi: V3 = [-1e9, -1e9, -1e9], grow = (p: ArrayLike<number>) => { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]) } }
  const near = (d: DataView, off: number) => { const p = at3(d, off).map((x, i) => (x - c[i]) * K[i]); grow(p); p.forEach((x, i) => d.setFloat32(off + i * 4, x, true)) }
  const soups = facesIn(b, box, o.d.earth).map(q => {
    const s = b.soups[q.s], m = new Map<number, number>(), idx: number[] = []; for (const k of q.k) for (let j = 0; j < 3; j++) { const i = v.getUint16(b.lump[8].off + (k + j) * 2, true); let n = m.get(i); if (n === undefined) m.set(i, n = m.size); idx.push(n) }
    const vert = new Uint8Array(m.size * 44); for (const [i, n] of m) { const a = b.lump[7].off + (s.fv + i) * 44; vert.set(src.subarray(a, a + 44), n * 44) } const d = new DataView(vert.buffer); for (let n = 0; n < m.size; n++) { near(d, n * 44); if (!same) pulled(at3(d, n * 44 + 28), 0, K)[0].forEach((x, i) => { if (Number.isFinite(x)) d.setFloat32(n * 44 + 28 + i * 4, x, true) }) }
    return { sh: pic(b.shaders[s.sh], s.sh), lm: v.getInt16(b.lump[6].off + q.s * 16 + 2, true), vert, idx }
  })
  const brushes = brushesIn(b, box, o.d.earth).map(i => {
    const s = b.sideBox(i); grow([0, 1, 2].map(i => (s[i] - c[i]) * K[i])); grow([0, 1, 2].map(i => (s[i + 3] - c[i]) * K[i])); const so = b.lump[3].off + b.firstSide[i] * 8
    return { sh: v.getUint16(b.lump[4].off + i * 4 + 2, true), sides: b.faces(i).map((f, k) => { const sh = v.getInt32(so + k * 8 + 4, true); return k < 6 ? { d: (v.getFloat32(so + k * 8, true) - c[k >> 1]) * K[k >> 1], sh } : (([n, d]) => ({ n, d, sh }))(pulled(f.n, f.d - dot(f.n, c), K)) }) }
  })
  const po = b.lump[24].off, patches = patchesIn(b, box, o.d.earth).map(i => {
    const e = po + i * 16, head = src.slice(e, e + 16), flat = v.getUint16(e + 2, true) === 1, n = flat ? v.getUint16(e + 4, true) : v.getUint16(e + 4, true) * v.getUint16(e + 6, true), f = b.lump[25].off + v.getInt32(e + (flat ? 8 : 12), true) * 12, vert = src.slice(f, f + n * 12), d = new DataView(vert.buffer); for (let k = 0; k < n; k++) near(d, k * 12)
    const g = b.lump[26].off + v.getInt32(e + 12, true) * 2; return { head, vert, idx: flat ? src.slice(g, g + v.getUint16(e + 6, true) * 2) : null }
  })
  if (lo[0] > hi[0]) { lo.fill(0); hi.fill(0) } return { lo, hi, soups, brushes, patches }
}

/** the box of what was clicked. `all`: with everything that touches it, so a wall becomes the whole house */
export function findPiece(b: Bsp, p: V3, all: boolean): Box | null {
  const R = 2600, near = (x: Box) => x[0] < p[0] + R && x[3] > p[0] - R && x[1] < p[1] + R && x[4] > p[1] - R, L: { x: Box; on: number; leaf?: boolean }[] = [], M = b.models[0]
  for (let i = M.fb; i < M.fb + M.nb; i++) {
    const x = b.sideBox(i) as Box; if (!near(x)) continue; const f = b.faces(i); if (f.some(q => NEVER.test(q.sh) || EARTH.test(q.sh)) || f.every(q => /^common\//.test(q.sh)) || x[3] - x[0] > 2400 || x[4] - x[1] > 2400) continue
    let on = 1e9; if (inB([x[0] - 2, x[1] - 2, x[2] - 2, x[3] + 2, x[4] + 2, x[5] + 2], ...p)) { const far = Math.max(...f.map(q => dot(q.n, p) - q.d)); if (Math.abs(far) < 1.5) on = Math.abs(far) + (f.some(q => !/^common\//.test(q.sh) && Math.abs(dot(q.n, p) - q.d) < 1.5) ? 0 : 1) }
    L.push({ x: cornersOf(f.map(q => [q.n, q.d] as [V3, number])).reduce((a, q) => q.reduce((r, w, k) => { r[k] = Math.min(r[k], w); r[k + 3] = Math.max(r[k + 3], w); return r }, a), [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] as Box), on })
  }
  // what is drawn without a solid of its own: roofs, rounded shapes, trees
  for (let s = M.fs; s < M.fs + M.ns; s++) { const n = b.shaders[b.soups[s].sh] ?? ''; if (/^common\//.test(n) || !takes(n)) continue; const leaf = /fol?iage|tree|ivy|bush|decal|wire/i.test(n); for (const x of clumps(b, s, near)) if (x.x[3] - x.x[0] < 2400 && x.x[4] - x.x[1] < 2400) L.push({ x: x.x, on: x.hit(p) + 3, leaf }) }
  let first = -1; for (let i = 0; i < L.length; i++) if (L[i].on < 6 && (first < 0 || L[i].on < L[first].on)) first = i; if (first < 0) return null
  const r = [...L[first].x] as Box, wide = (x: Box) => { for (let k = 0; k < 3; k++) { r[k] = Math.min(r[k], x[k]); r[k + 3] = Math.max(r[k + 3], x[k + 3]) } }
  if (all) { const h = house(L.filter(q => !q.leaf).map(q => q.x), p); if (h) { wide(h) } }
  return r.map(v => Math.round(v * 10) / 10 + 0) as Box
}
/** a house is where things reach high above their foot over more than the width of a wall: garden walls and pavements join houses but are not part of them */
function house(L: Box[], p: V3): Box | null {
  const S = 32, N = 82, X = p[0] - S * N / 2, Y = p[1] - S * N / 2, lo = new Float32Array(N * N).fill(1e9), hi = new Float32Array(N * N).fill(-1e9), each = (x: Box, f: (i: number) => void) => { for (let a = Math.max(0, Math.floor((x[0] + 1 - X) / S)); a <= Math.min(N - 1, Math.floor((x[3] - 1 - X) / S)); a++) for (let c = Math.max(0, Math.floor((x[1] + 1 - Y) / S)); c <= Math.min(N - 1, Math.floor((x[4] - 1 - Y) / S)); c++) f(a + c * N) }
  const near = L.filter(x => x[2] < p[2] + 500 && x[5] > p[2] - 500); for (const x of near) each(x, i => { lo[i] = Math.min(lo[i], x[2]); hi[i] = Math.max(hi[i], x[5]) })
  // under a roof there may be nothing but ground, so the foot is looked for around it too
  const low = (from: Float32Array, step: number) => from.map((_, i) => { let m = 1e9; const a = step === 1 ? i % N : Math.floor(i / N); for (let k = Math.max(-6, -a); k <= Math.min(6, N - 1 - a); k++) m = Math.min(m, from[i + k * step]); return m }), foot = low(low(lo, 1), N)
  const tall = (i: number) => hi[i] - foot[i] > 128, at = (a: number, c: number) => a >= 0 && c >= 0 && a < N && c < N && tall(a + c * N), core = new Uint8Array(N * N)
  for (let a = 0; a < N; a++) for (let c = 0; c < N; c++) { let ok = true; for (let e = -1; ok && e < 2; e++) for (let f = -1; ok && f < 2; f++) ok = at(a + e, c + f); if (ok) core[a + c * N] = 1 }
  const m = Math.floor(N / 2); let s = -1, best = 1e9; for (let a = m - 4; a <= m + 4; a++) for (let c = m - 4; c <= m + 4; c++) if (core[a + c * N]) { const d = Math.hypot(a - m, c - m); if (d < best) { best = d; s = a + c * N } } if (s < 0) return null
  const Q = [s], seen = new Uint8Array(N * N); seen[s] = 1; const r: Box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; while (Q.length) { const i = Q.pop()!, a = i % N, c = (i - a) / N; r[0] = Math.min(r[0], a - 1); r[1] = Math.min(r[1], c - 1); r[3] = Math.max(r[3], a + 2); r[4] = Math.max(r[4], c + 2); for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = a + e + (c + f) * N; if (core[q] && !seen[q]) { seen[q] = 1; Q.push(q) } } }
  // the squares are rough: what lies in them gives the true edges
  const b: Box = [X + r[0] * S - 8, Y + r[1] * S - 8, -1e9, X + r[3] * S + 8, Y + r[4] * S + 8, 1e9], out: Box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const x of near) if (x[0] >= b[0] && x[1] >= b[1] && x[3] <= b[3] && x[4] <= b[4]) for (let k = 0; k < 3; k++) { out[k] = Math.min(out[k], x[k]); out[k + 3] = Math.max(out[k + 3], x[k + 3]) }
  return out[0] < out[3] ? out : null
}
/** connected triangles of one surface */
function clumps(b: Bsp, s: number, near: (x: Box) => boolean): { x: Box; hit: (p: V3) => number }[] {
  const q = b.soups[s], v = b.v, vo = b.lump[7].off + q.fv * 44, io = b.lump[8].off + q.fi * 2, P = Array.from({ length: q.nv }, (_, i) => at3(v, vo + i * 44)), whole: Box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const p of P) for (let k = 0; k < 3; k++) { whole[k] = Math.min(whole[k], p[k]); whole[k + 3] = Math.max(whole[k + 3], p[k]) } if (!near(whole)) return []
  const up = P.map((_, i) => i), top = (i: number): number => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }, same = new Map<string, number>(); P.forEach((p, i) => { const k = p.map(Math.round).join(), j = same.get(k); if (j === undefined) same.set(k, i); else up[top(i)] = top(j) })
  const T: number[][] = []; for (let i = 0; i + 2 < q.ni; i += 3) { const t = [0, 1, 2].map(j => v.getUint16(io + (i + j) * 2, true)); T.push(t); up[top(t[1])] = top(t[0]); up[top(t[2])] = top(t[0]) }
  const G = new Map<number, number[][]>(); for (const t of T) { const k = top(t[0]); (G.get(k) ?? G.set(k, []).get(k)!).push(t) }
  return [...G.values()].map(l => { const x: Box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const t of l) for (const i of t) for (let k = 0; k < 3; k++) { x[k] = Math.min(x[k], P[i][k]); x[k + 3] = Math.max(x[k + 3], P[i][k]) }
    return { x, hit: p => { if (!inB([x[0] - 2, x[1] - 2, x[2] - 2, x[3] + 2, x[4] + 2, x[5] + 2], ...p)) return 1e9; let best = 1e9; for (const t of l) { const [A, B, C] = t.map(i => P[i]), e = [0, 1, 2].map(k => B[k] - A[k]), f = [0, 1, 2].map(k => C[k] - A[k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], g = Math.hypot(...n); if (g < 1e-3) continue; const w = p.map((z, k) => z - A[k]), d = Math.abs(dot(n as V3, w as V3) / g); if (d > 2.5) continue; const dd = dot(e as V3, e as V3), ff = dot(f as V3, f as V3), df = dot(e as V3, f as V3), we = dot(w as V3, e as V3), wf = dot(w as V3, f as V3), D = dd * ff - df * df, a = (ff * we - df * wf) / D, c = (dd * wf - df * we) / D; if (a > -.02 && c > -.02 && a + c < 1.02) best = Math.min(best, d) } return best } } })
}
