/** Light of a single thing: brighter, darker or in another colour. What a wall or a house shows is changed in the finished map, on the lit pages; a model carries its own light. */
import { Bsp } from './bsp.ts'
import { Brush } from './mapfile.ts'
import type { Prim, V3 } from './mapfile.ts'
import type { Obj } from './schema.ts'

export type RGB = [number, number, number]
/** where the light changes: inside a box, or on these solids */
export interface Tint { rgb: RGB; box?: number[]; hulls?: [V3, number][][] }
export const LUMS = ['prop', 'wall', 'block', 'house', 'building', 'cut']
/** the light the user gave a thing, as three factors; null: as it is */
export function lumOf(d: Record<string, any>): RGB | null {
  const k = typeof d.lum === 'number' && Number.isFinite(d.lum) ? Math.max(0, Math.min(3, d.lum)) : 1, c: RGB = /^#[0-9a-f]{6}$/i.test(d.lumc ?? '') ? [1, 3, 5].map(i => parseInt(d.lumc.slice(i, i + 2), 16) / 255) as RGB : [1, 1, 1]; const r = c.map(v => Math.round(v * k * 1000) / 1000) as RGB; return r.every(v => v === 1) ? null : r
}
export const hullsOf = (l: Prim[]): [V3, number][][] => l.map(q => { if (q instanceof Brush) return q.planes().map(([n, d]) => [n, d] as [V3, number]); const p = q.rows.flat(), f = (i: number, m: 1 | -1) => Math.max(...p.map(v => v[i] * m)); return [0, 1, 2].flatMap(i => [1, -1].map(m => [[0, 1, 2].map(k => k === i ? m : 0) as V3, f(i, m as 1 | -1)] as [V3, number])) })
/** the finished map with the light of some places changed */
export function tintMap(src: Uint8Array, T: Tint[]): Uint8Array {
  if (!T.length) return src; const out = new Uint8Array(src), b = new Bsp(out), v = b.v, vo = b.lump[7].off, io = b.lump[8].off, so = b.lump[6].off, lo = b.lump[1].off
  const boxes = T.map(t => { if (t.box) return t.box; const B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const h of t.hulls!) for (const [n, d] of h) for (let i = 0; i < 3; i++) if (Math.abs(n[i]) > .999) n[i] > 0 ? B[i + 3] = Math.max(B[i + 3], d + 1) : B[i] = Math.min(B[i], -d - 1); for (let i = 0; i < 3; i++) if (B[i] > B[i + 3]) { B[i] = -1e9; B[i + 3] = 1e9 } return B })
  // a hull without straight sides says nothing about its box
  T.forEach((t, k) => { if (t.hulls?.some(h => [0, 1, 2].some(i => [1, -1].some(m => !h.some(([n]) => n[i] * m > .999))))) boxes[k] = [-1e9, -1e9, -1e9, 1e9, 1e9, 1e9] })
  const lit = T.map(() => new Set<number>()), dots = T.map(() => new Set<number>())
  for (let s = 0; s < b.soups.length; s++) { const q = b.soups[s], lm = v.getInt16(so + s * 16 + 2, true); for (let k = 0; k + 2 < q.ni; k += 3) {
    const I = [0, 1, 2].map(j => q.fv + v.getUint16(io + (q.fi + k + j) * 2, true)), P = I.map(i => [0, 4, 8].map(c => v.getFloat32(vo + i * 44 + c, true))), m = [0, 1, 2].map(i => (P[0][i] + P[1][i] + P[2][i]) / 3)
    for (let t = 0; t < T.length; t++) { const B = boxes[t]; if (m.some((c, i) => c < B[i] || c > B[i + 3])) continue; if (T[t].hulls && !T[t].hulls!.some(h => h.every(([n, d]) => n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < d + .6))) continue
      if (lm < 0) { for (const i of I) dots[t].add(i); continue }
      const U = I.map(i => [v.getFloat32(vo + i * 44 + 20, true) * 512 - .5, v.getFloat32(vo + i * 44 + 24, true) * 512 - .5]), [a, c, e] = U, A = (c[0] - a[0]) * (e[1] - a[1]) - (e[0] - a[0]) * (c[1] - a[1]), sg = A < 0 ? -1 : 1, E = [[a, c], [c, e], [e, a]].map(([p, r]) => { const l = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1; return [p, -(r[1] - p[1]) / l * sg, (r[0] - p[0]) / l * sg] as [number[], number, number] })
      const x0 = Math.max(0, Math.ceil(Math.min(a[0], c[0], e[0]) - 1)), x1 = Math.min(511, Math.floor(Math.max(a[0], c[0], e[0]) + 1)), y0 = Math.max(0, Math.ceil(Math.min(a[1], c[1], e[1]) - 1)), y1 = Math.min(511, Math.floor(Math.max(a[1], c[1], e[1]) + 1))
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (E.every(([p, nx, ny]) => (x - p[0]) * nx + (y - p[1]) * ny >= -1)) lit[t].add(lm * 262144 + y * 512 + x) }
  } }
  T.forEach((t, k) => { for (const i of lit[k]) for (let c = 0; c < 3; c++) { const o = lo + i * 3 + c; out[o] = Math.min(255, Math.round(out[o] * t.rgb[c])) } for (const i of dots[k]) for (let c = 0; c < 3; c++) { const o = vo + i * 44 + 40 + c; out[o] = Math.min(255, Math.round(out[o] * t.rgb[c])) } }); return out
}
type K = Record<string, string>
/** The game takes the light of a model from the lamps around it and reads no light of its own for it. So a thing that is to be darker or redder gets a copy of its model with pictures in that light, made on the user's computer. */
export const lumTag = (rgb: number[]) => 'fe_l' + rgb.map(v => Math.round(Math.max(0, Math.min(3, v)) * 80).toString(16).padStart(2, '0')).join('')
export const lumModel = (m: string, rgb: number[]) => m.replace(/^(xmodel\/)?/, `$1${lumTag(rgb)}_`)
/** the material stands before the @ and stays */
export const lumSkin = (s: string, rgb: number[]) => /@/.test(s) ? s.replace('@', `@${lumTag(rgb)}_`) : lumTag(rgb) + '_' + s
export function lumEnts(E: K[]): K[] { return E.map(e => { if (!e.fe_lum) return e; const { fe_lum, ...k } = e; return k.model ? { ...k, model: lumModel(k.model, fe_lum.split(' ').map(Number)) } : k }) }
/** a picture of the game (dds) in another light; null: not one of the kinds the game uses */
export function lumDds(src: Uint8Array, rgb: number[]): Uint8Array | null {
  const out = new Uint8Array(src), v = new DataView(out.buffer), four = String.fromCharCode(...src.subarray(84, 88)); if (src.length < 128 || v.getUint32(0, true) !== 0x20534444) return null
  if (!/^DXT[1-5]$/.test(four)) { const bits = v.getUint32(88, true), M = [92, 96, 100].map(o => v.getUint32(o, true)); if (four !== '\0\0\0\0' || bits !== 24 && bits !== 32) return null; for (let o = 128; o + bits / 8 <= out.length; o += bits / 8) M.forEach((m, c) => { const k = m === 0xff0000 ? 2 : m === 0xff00 ? 1 : 0; out[o + k] = Math.min(255, Math.round(out[o + k] * rgb[c])) }); return out }
  const one = four === 'DXT1', put = (c: number) => Math.min(31, Math.round((c >> 11) * rgb[0])) << 11 | Math.min(63, Math.round((c >> 5 & 63) * rgb[1])) << 5 | Math.min(31, Math.round((c & 31) * rgb[2]))
  for (let o = 128 + (one ? 0 : 8); o + 8 <= out.length; o += one ? 8 : 16) {
    const a = v.getUint16(o, true), b = v.getUint16(o + 2, true); let x = put(a), y = put(b), I = v.getUint32(o + 4, true)
    // which of the two is larger tells how the block is read: that has to stay as it was
    if (one && a > b !== x > y) { if (x === y) I = 0; else { [x, y] = [y, x]; I = a > b ? (I ^ 0x55555555) >>> 0 : (I ^ (~(I >>> 1) & 0x55555555)) >>> 0 } }
    v.setUint16(o, x, true); v.setUint16(o + 2, y, true); v.setUint32(o + 4, I, true)
  } return out
}
/** pieces of a ready map with another light, where they are in the original */
export const cutTints = (L: Obj[], box: (d: any) => number[]): Tint[] => L.flatMap(o => { const rgb = o.t === 'cut' && !o.hidden && o.d.c ? lumOf(o.d) : null; return rgb ? [{ rgb, box: box(o.d) }] : [] })
