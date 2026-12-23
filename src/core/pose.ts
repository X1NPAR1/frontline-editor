/** Skeletal posing: bones of a soldier, a clip and a time -> moved vertices. */
import { qmul, qrot } from './xmodel.ts'
import type { Q4, V3, XModel } from './xmodel.ts'
import type { XAnim } from './xanim.ts'
export type Pose = Map<string, { p: V3; r: Q4 }>
const at = (f: number[], t: number) => { let i = 0; while (i + 1 < f.length && f[i + 1] <= t) i++; const j = Math.min(i + 1, f.length - 1), d = f[j] - f[i]; return [i, j, d > 0 ? Math.min(1, Math.max(0, (t - f[i]) / d)) : 0] as const }
export function pose(m: XModel, a: XAnim | null, frame: number): Pose {
  const T = new Map(a?.tracks.map(t => [t.name.toLowerCase(), t]) ?? []), out: Pose = new Map(), w: { p: V3; r: Q4 }[] = []
  m.bones.forEach((b, i) => {
    const t = T.get(b.name.toLowerCase()); let r: Q4 = b.rot, p: V3 = b.pos
    if (t?.rot.length) { const [x, y, k] = at(t.rf, frame), A = t.rot[x], B = t.rot[y], q = A.map((v, c) => v + (B[c] - v) * k) as Q4, l = Math.hypot(...q) || 1; r = q.map(v => v / l) as Q4 }
    if (t?.pos.length) { const [x, y, k] = at(t.pf, frame); p = t.pos[x].map((v, c) => b.pos[c] + v + (t.pos[y][c] - v) * k) as V3 }
    const o = b.parent >= 0 ? w[b.parent] : null, g = o ? { r: qmul(o.r, r), p: ((v: V3) => [o.p[0] + v[0], o.p[1] + v[1], o.p[2] + v[2]] as V3)(qrot(o.r, p)) } : { r, p }
    w[i] = g; out.set(b.name.toLowerCase(), g)
  })
  return out
}
/** attached parts (head, helmet, gear) follow the bones of the same name on the body */
export function skin(m: XModel, P: Pose): { pos: Float32Array[]; nrm: Float32Array[] } {
  const root = m.bones[0]?.name.toLowerCase(), base = root ? P.get(root) : undefined, M: { p: V3; r: Q4 }[] = []
  m.bones.forEach((b, i) => { const g = P.get(b.name.toLowerCase()); if (g) { M[i] = g; return } const o = b.parent >= 0 ? M[b.parent] : base ?? { p: [0, 0, 0] as V3, r: [0, 0, 0, 1] as Q4 }, v = qrot(o.r, b.pos); M[i] = { r: qmul(o.r, b.rot), p: [o.p[0] + v[0], o.p[1] + v[1], o.p[2] + v[2]] } })
  const pos: Float32Array[] = [], nrm: Float32Array[] = []
  for (const s of m.surfs) {
    const p = new Float32Array(s.pos.length), n = new Float32Array(s.nrm.length), k = Math.max(1, Math.round(s.bone.length / (s.pos.length / 3)))
    for (let v = 0; v < s.pos.length / 3; v++) for (let c = 0; c < k; c++) {
      const b = s.bone[v * k + c], w = s.weight[v * k + c]; if (!w) continue; const B = m.bones[b], g = M[b]; if (!g) { for (let i = 0; i < 3; i++) { p[v * 3 + i] += s.pos[v * 3 + i] * w; n[v * 3 + i] += s.nrm[v * 3 + i] * w } continue }
      const ir: Q4 = [-B.wrot[0], -B.wrot[1], -B.wrot[2], B.wrot[3]], l = qrot(ir, [s.pos[v * 3] - B.wpos[0], s.pos[v * 3 + 1] - B.wpos[1], s.pos[v * 3 + 2] - B.wpos[2]]), q = qrot(g.r, l), nn = qrot(g.r, qrot(ir, [s.nrm[v * 3], s.nrm[v * 3 + 1], s.nrm[v * 3 + 2]]))
      for (let i = 0; i < 3; i++) { p[v * 3 + i] += (q[i] + g.p[i]) * w; n[v * 3 + i] += nn[i] * w }
    }
    pos.push(p); nrm.push(n)
  }
  return { pos, nrm }
}
