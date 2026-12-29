/** Which faces of a building lie under the mouse, and the marks that turn them into caulk (see caulked() in mapfile.ts). */
import { Brush } from './mapfile.ts'
import type { Mark, Prim, V3 } from './mapfile.ts'
const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: readonly number[], b: readonly number[]): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export interface FaceRef { pl: [V3, number][]; i: number; n: V3; d: number; /** corners in order around it */ v: V3[]; c: V3 }
/** every face that can be seen */
export function facesIn(prims: Prim[]): FaceRef[] {
  const out: FaceRef[] = []
  for (const b of prims) {
    if (!(b instanceof Brush) || b.shut || b.smash) continue; const pl = b.planes() as [V3, number][], V = b.verts()
    b.faces.forEach((f, i) => {
      if (/^(common|sky)\//.test(f.sh)) return; const [n, d] = pl[i], w = V.filter(q => Math.abs(dot(q, n) - d) < .06).filter((q, k, L) => !L.slice(0, k).some(r => Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2]) < .05)); if (w.length < 3) return
      const c = [0, 1, 2].map(k => w.reduce((s, q) => s + q[k], 0) / w.length) as V3, a = w[0].map((x, k) => x - c[k]), l = Math.hypot(...a), u = a.map(x => x / l), e = cross(n, u), ang = (q: V3) => Math.atan2(dot(q, e) - dot(c, e), dot(q, u) - dot(c, u)); w.sort((p, q) => ang(p) - ang(q)); out.push({ pl, i, n, d, v: w, c })
    })
  }
  return out
}
/** the same rule by which marks find their faces */
const holds = (f: FaceRef, m: Mark) => dot(f.n, m.n) > .98 && Math.abs(dot(f.n, m.p) - f.d) < 1.2 && f.pl.every((q, j) => j === f.i || dot(q[0], m.p) <= q[1] + 1.5)
export const under = (F: FaceRef[], p: V3, n: V3) => F.filter(f => holds(f, { p, n } as Mark))
export const inked = (F: FaceRef[], marks: Mark[]) => F.filter(f => marks.some(m => holds(f, m)))
const meets = (a: FaceRef, b: FaceRef) => { for (const [f, g] of [[a, b], [b, a]]) for (let i = 0; i < f.v.length; i++) { const p = f.v[i], q = f.v[(i + 1) % f.v.length], e = cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], f.n), l = Math.hypot(...e); if (l < .01) continue; const k = dot(e, p) / l; if (Math.min(...g.v.map(v => dot(e, v) / l)) > k + .6) return false } return true }
/** the whole side: all pieces in the same plane that touch each other */
export function side(F: FaceRef[], from: FaceRef[]): FaceRef[] {
  const got = new Set(from), Q = [...from]; if (!from.length) return []; const L = F.filter(f => dot(f.n, from[0].n) > .999 && Math.abs(f.d - from[0].d) < .6)
  while (Q.length) { const a = Q.pop()!; for (const b of L) if (!got.has(b) && meets(a, b)) { got.add(b); Q.push(b) } }
  return [...got]
}
export const ink = (marks: Mark[], f: FaceRef[]): Mark[] => [...marks, ...f.filter(q => !marks.some(m => holds(q, m))).map(q => ({ p: q.c.map(v => Math.round(v * 100) / 100) as V3, n: q.n.map(v => Math.round(v * 1e4) / 1e4) as V3 }) as Mark)]
export const wash = (marks: Mark[], f: FaceRef[]): Mark[] => marks.filter(m => !f.some(q => holds(q, m)))
