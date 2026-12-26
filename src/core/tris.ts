/** Triangles of brushes and patches for the 3D view. Brush uv is in texels, patch uv is 0..1 per picture. */
import { Brush, Patch, dot, cross, sub, uvVectors } from './mapfile.ts'
import type { Prim, V3 } from './mapfile.ts'
export interface Batch { sh: string; texel: boolean; pos: number[]; nrm: number[]; uv: number[]; col?: number[] }
export function toBatches(prims: Prim[]): Batch[] {
  const M = new Map<string, Batch>(), get = (sh: string, texel: boolean) => { const k = sh + (texel ? '|t' : ''); let b = M.get(k); if (!b) M.set(k, b = { sh, texel, pos: [], nrm: [], uv: [], ...(texel ? {} : { col: [] }) }); return b }
  for (const q of prims) {
    if (q instanceof Brush) {
      const pl = q.planes(), v = q.verts()
      q.faces.forEach((f, i) => {
        if (/^(common|sky)\//.test(f.sh)) return
        const [n, d] = pl[i], c = v.filter(p => Math.abs(dot(n, p) - d) < .15); if (c.length < 3) return
        const m = [0, 1, 2].map(k => c.reduce((s, p) => s + p[k], 0) / c.length) as V3, a = sub(c[0], m), w = cross(n, a), ang = (p: V3) => { const e = sub(p, m); return Math.atan2(dot(e, w), dot(e, a)) }, s = c.map(p => [ang(p), p] as const).sort((x, y) => x[0] - y[0]).map(x => x[1]), [U, V, ou, ov] = uvVectors(n, f.t), whole = !!q.fit && Math.abs(n[2]) < .5, b = get(f.sh, !whole)
        if (whole) { const h: V3 = [-n[1], n[0], 0], us = c.map(p => dot(p, h)), a0 = Math.min(...us), wd = Math.max(...us) - a0 || 1, z1 = Math.max(...c.map(p => p[2])), hd = z1 - Math.min(...c.map(p => p[2])) || 1; for (let k = 1; k + 1 < s.length; k++) for (const p of [s[0], s[k], s[k + 1]]) { b.pos.push(...p); b.nrm.push(...n); b.uv.push(((u: number) => f.crop ? f.crop[0] + u * (f.crop[1] - f.crop[0]) : f.half === undefined ? u : (f.half + u) / 2)(f.mir ? 1 - (dot(p, h) - a0) / wd : (dot(p, h) - a0) / wd)); { const v = (z1 - p[2]) / hd; b.uv.push(f.crop ? f.crop[2] + v * (f.crop[3] - f.crop[2]) : v) } b.col!.push(1) } return }
        for (let k = 1; k + 1 < s.length; k++) for (const p of [s[0], s[k], s[k + 1]]) { b.pos.push(...p); b.nrm.push(...n); b.uv.push(dot(p, U) + ou, dot(p, V) + ov) }
      })
    } else {
      const b = get(q.sh, false), R = q.rows
      for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j + 1 < R[0].length; j++) {
        const A = R[i][j], B = R[i + 1][j], C = R[i][j + 1], D = R[i + 1][j + 1]
        for (const T of [[A, B, C], [B, D, C]]) { const e = [T[1][0] - T[0][0], T[1][1] - T[0][1], T[1][2] - T[0][2]] as V3, f = [T[2][0] - T[0][0], T[2][1] - T[0][1], T[2][2] - T[0][2]] as V3, n0 = cross(e, f), l = Math.hypot(...n0); if (l < 1e-6) continue; const n = [n0[0] / l, n0[1] / l, n0[2] / l]; for (const p of T) { b.pos.push(p[0], p[1], p[2]); b.nrm.push(...n); b.uv.push(p[3], p[4]); b.col!.push(p[8] / 255) } }
      }
    }
  }
  return [...M.values()]
}
