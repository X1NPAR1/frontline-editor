/** How far a door can turn before it would stand inside a wall, a cupboard or a stair. */
import { planeOf } from './mapfile.ts'
import type { Brush, V3 } from './mapfile.ts'
export interface Leaf { tg: string; hinge: V3; mid: V3; leaf: number; /** how far it is meant to open */ max?: number }
export const FULL = 95
export interface Solid { P: [V3, number][]; lo: V3; hi: V3 }
export const solids = (l: Brush[]): Solid[] => l.flatMap(b => { if (b.faces.some(f => /origin|trigger|hint|skip/.test(f.sh))) return []; const v = b.verts(); if (v.length < 4) return []; const c = [0, 1, 2].map(i => v.reduce((s, q) => s + q[i], 0) / v.length); return [{ P: b.faces.map(f => { const [n, d] = planeOf(f.p); return n[0] * c[0] + n[1] * c[1] + n[2] * c[2] > d ? [[-n[0], -n[1], -n[2]], -d] : [n, d] }) as [V3, number][], lo: [0, 1, 2].map(i => Math.min(...v.map(q => q[i]))) as V3, hi: [0, 1, 2].map(i => Math.max(...v.map(q => q[i]))) as V3 }] })
export const hitAt = (S: Solid[], x: number, y: number, z: number) => S.some(s => x > s.lo[0] && x < s.hi[0] && y > s.lo[1] && y < s.hi[1] && z > s.lo[2] && z < s.hi[2] && s.P.every(([n, d]) => n[0] * x + n[1] * y + n[2] * z < d - .3))
/** degrees to the left (sign 1) or right (-1) */
export function room(S: Solid[], d: Leaf, sign: 1 | -1): number {
  const full = d.max ?? FULL
  const len = Math.hypot(d.mid[0] - d.hinge[0], d.mid[1] - d.hinge[1]) * 2, near = S.filter(s => s.lo[0] < d.hinge[0] + len && s.hi[0] > d.hinge[0] - len && s.lo[1] < d.hinge[1] + len && s.hi[1] > d.hinge[1] - len && s.lo[2] < d.mid[2] + 96 && s.hi[2] > d.mid[2] + 10)
  // where the frame itself is while the door is shut the leaf has no wood: the arch over a cell door stops nothing
  const at = (a: number, r: number, w: number, z: number) => { const f = (d.leaf + a) * Math.PI / 180, c = Math.cos(f), q = Math.sin(f); return hitAt(near, d.hinge[0] + c * r - q * w, d.hinge[1] + q * r + c * w, d.mid[2] + z) }, frame = new Map<string, boolean>(), arch = (r: number, z: number) => { const k = r + ',' + z; if (!frame.has(k)) frame.set(k, at(0, r, 0, z)); return frame.get(k)! }
  for (let a = 15; a <= full; a += 4) { for (let r = 11; r < len; r = r + 5 < len ? r + 5 : r < len - .6 ? len - .5 : len) for (const w of [-1.6, 1.6]) for (const z of [12, 34, 56, 78, 94]) if (at(sign * a, r, w, z) && !arch(r, z)) return Math.max(0, a - 5) }
  return full
}
