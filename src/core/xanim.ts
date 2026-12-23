/** CoD1 xanim (version 14) reader. The layout was worked out from the stock files; every one of them parses to the last byte. */
import { Bin } from './bin.ts'
import type { Q4, V3 } from './xmodel.ts'
export interface Track { name: string; rf: number[]; rot: Q4[]; pf: number[]; pos: V3[] }
export interface XAnim { frames: number; fps: number; loop: boolean; tracks: Track[]; delta: { rf: number[]; yaw: Q4[]; pf: number[]; pos: V3[] }; notes: { name: string; time: number }[] }

export function parseXAnim(b: Uint8Array): XAnim {
  const r = new Bin(b); if (r.u16() !== 14) throw new Error('xanim version')
  const frames = r.u16(), nb = r.u16(), fl = r.u8(), fps = r.u16()
  const all = frames + (fl & 1) // a looping clip stores one closing key
  const idx = (n: number) => n >= all ? Array.from({ length: n }, (_, i) => i) : Array.from({ length: n }, () => all > 256 ? r.u16() : r.u8())
  const rot = (simple: boolean): [number[], Q4[]] => {
    const n = r.u16(); if (!n) return [[], []]
    const f = n === 1 ? [0] : idx(n), q: Q4[] = []
    for (let i = 0; i < n; i++) {
      const x = simple ? 0 : r.i16() / 32767, y = simple ? 0 : r.i16() / 32767, z = r.i16() / 32767, w = Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z))
      let c: Q4 = [x, y, z, w]; const p = q[i - 1]
      if (p && p[0] * c[0] + p[1] * c[1] + p[2] * c[2] + p[3] * c[3] < 0) c = c.map(v => -v) as Q4
      q.push(c)
    }
    return [f, q]
  }
  const trans = (): [number[], V3[]] => { const n = r.u16(); if (!n) return [[], []]; const f = n === 1 ? [0] : idx(n), p: V3[] = []; for (let i = 0; i < n; i++) p.push([r.f32(), r.f32(), r.f32()]); return [f, p] }
  const d: XAnim['delta'] = { rf: [], yaw: [], pf: [], pos: [] }
  if (fl & 2) { [d.rf, d.yaw] = rot(true); [d.pf, d.pos] = trans() }
  const nB = Math.ceil(nb / 8), A = Array.from({ length: nB }, () => r.u8()), B = Array.from({ length: nB }, () => r.u8()), bit = (a: number[], i: number) => !!(a[i >> 3] >> (i & 7) & 1)
  const names = Array.from({ length: nb }, () => r.str())
  const tracks = names.map((name, i) => { const [rf, ro] = rot(bit(B, i)), [pf, pos] = trans(); return { name, rf, rot: ro, pf, pos } })
  const notes = Array.from({ length: r.u8() }, () => { const name = r.str(); return { name, time: r.u16() / Math.max(1, frames) } })
  if (r.left) throw new Error('bytes left ' + r.left)
  return { frames, fps, loop: !!(fl & 1), tracks, delta: d, notes }
}
