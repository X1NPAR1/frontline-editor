/** The way of a man who drags a wounded friend: he moves by animation, not by the path finding of the game, so the way round walls is worked out here. */
import type { V3 } from './mapfile.ts'
import type { Act, Obj, Project } from './schema.ts'

type Hit = (x: number, y: number, z: number, r?: number, step?: number, high?: number) => boolean
/** units he covers in a second */
export const DRAGSPEED = 12
/** can the two be dragged straight from here to there? */
export function clear(hit: Hit, a: V3, b: V3, r = 17): boolean {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / 10)); if (Math.abs(b[2] - a[2]) > Math.max(24, d * .85)) return false
  for (let i = 0; i <= n; i++) { const t = i / n; if (hit(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r, 20, 60)) return false } return true
}
/** the corners between a and b; [] is a straight line, null: there is no way */
export function dragWay(hit: Hit, nodes: V3[], a: V3, b: V3): V3[] | null {
  if (Math.abs(a[2] - b[2]) < 40 && clear(hit, a, b)) return []
  const S = 256, G = new Map<string, number[]>(), P = [a, b, ...nodes], key = (x: number, y: number) => Math.floor(x / S) + ',' + Math.floor(y / S); P.forEach((q, i) => { const k = key(q[0], q[1]), l = G.get(k); l ? l.push(i) : G.set(k, [i]) })
  const D = P.map(() => 1e9), from = P.map(() => -1), done = new Set<number>(), open = new Set([0]); D[0] = 0
  while (open.size) {
    let i = -1, m = 1e9; for (const k of open) { const e = D[k] + Math.hypot(P[k][0] - b[0], P[k][1] - b[1]); if (e < m) { m = e; i = k } } open.delete(i); done.add(i); if (i === 1) break
    const [cx, cy] = [Math.floor(P[i][0] / S), Math.floor(P[i][1] / S)]
    for (let x = cx - 1; x <= cx + 1; x++) for (let y = cy - 1; y <= cy + 1; y++) for (const j of G.get(x + ',' + y) ?? []) { if (done.has(j)) continue; const d = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1], P[j][2] - P[i][2]); if (d > S || D[i] + d >= D[j]) continue; if (!clear(hit, P[i], P[j], 16)) continue; D[j] = D[i] + d; from[j] = i; open.add(j) }
  }
  if (from[1] < 0) return null; const L: V3[] = [b]; for (let i = from[1]; i > 0; i = from[i]) L.unshift(P[i])
  // fewer corners: straight on as far as one can
  const out: V3[] = []; let at = a; for (let i = 0; i < L.length; i++) { let k = L.length - 1; while (k > i && !(L.slice(i, k + 1).every(q => Math.abs(q[2] - at[2]) < 16) && clear(hit, at, L[k]))) k--; at = L[k]; i = k; if (k < L.length - 1) out.push(at) } return out
}
/** every order to drag somebody, wherever it stands in the scenario */
export function dragsOf(p: Project): Act[] { const out: Act[] = [], seek = (v: any) => { if (Array.isArray(v)) v.forEach(seek); else if (v && typeof v === 'object') { if (v.t === 'drag' && v.a && !v.off) out.push(v); Object.values(v).forEach(seek) } }; seek(p.events); seek(p.scenes); seek(p.objs.map((o: Obj) => o.d.acts)); return out }
