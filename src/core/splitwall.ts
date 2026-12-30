/** A wall drawn in one go is one thing. A part of it can be taken out: it becomes a wall of its own with its own settings,
 *  and the rest stays as it was. */
import { distToLine, linePts, rawPts } from './world.ts'
import type { HandCov } from './covers.ts'
import type { Obj, Project } from './schema.ts'
type XY = [number, number]
/** the line of a wall in the world with its first point at the end again when it is closed; a bend is laid out in short straight pieces */
export function wallWay(o: Obj): { P: number[][]; S: number[]; loop: boolean; bent: boolean } {
  const bent = (o.d.bend ?? 0) > 0 && (o.d.pts?.length ?? 0) > 2, P: number[][] = (bent ? linePts(o) : rawPts(o)).map(q => [...q]), loop = !!o.d.closed && P.length > 2
  if (loop) P.push([...P[0]]); const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
  return { P, S, loop, bent }
}
/** how far along the wall the nearest place is */
export function wayAt(o: Obj, x: number, y: number): { s: number; d: number } { const { P, S } = wallWay(o), [d, i, t] = distToLine(x, y, P as XY[]); return { d, s: S[i] + (S[i + 1] - S[i]) * t } }
/** the stretch between two corners that lies at a place */
export function partAt(o: Obj, s: number): [number, number] {
  const { S, bent } = wallWay(o), len = S[S.length - 1]; let K = S; if (bent) K = [0, ...rawPts(o).slice(1, o.d.closed ? undefined : -1).map(q => wayAt(o, q[0], q[1]).s), len].sort((a, b) => a - b)
  for (let i = 0; i + 1 < K.length; i++) if (K[i + 1] - K[i] > 1 && s <= K[i + 1] + 1e-6) return [K[i], K[i + 1]]
  return [0, len]
}
/** points of the wall between two places on it; `cut` says which of its ends are no corner */
export function wayPart(o: Obj, a: number, b: number): number[][] {
  const { P, S } = wallWay(o), at = (s: number): number[] => { let i = 0; while (i < S.length - 2 && S[i + 1] < s) i++; const t = (s - S[i]) / (S[i + 1] - S[i] || 1); return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t] }
  return [at(a), ...P.filter((_, i) => S[i] > a + 1 && S[i] < b - 1), at(b)]
}
const MIN = 24
/** why this part cannot be taken out, or the new project and the id of the part */
export function splitWall(p: Project, id: string, a: number, b: number): { p: Project; id: string } | null {
  const o = p.objs.find(q => q.id === id); if (!o || o.t !== 'wall' || (o.d.pts?.length ?? 0) < 2) return null
  const { S, loop, bent } = wallWay(o), len = S[S.length - 1], corner = (s: number) => S.some(v => Math.abs(v - s) < 1); if (a > b) [a, b] = [b, a]; a = Math.max(0, a); b = Math.min(len, b)
  if (!loop || a > 0 || b < len) { if (a < MIN) a = 0; if (len - b < MIN) b = len } if (b - a < MIN || b - a > len - 1) return null
  // what stays: one piece when it is a ring or the part lay at an end
  const rest: [number, number][][] = loop ? [[...(b < len ? [[b, len] as [number, number]] : []), ...(a > 0 ? [[0, a] as [number, number]] : [])]] : [...(a > 0 ? [[[0, a] as [number, number]]] : []), ...(b < len ? [[[b, len] as [number, number]]] : [])]
  let next = p.next; const kin = o.d.kin || o.id, r1 = (v: number) => Math.round(v * 100) / 100, { own, ...cv } = (o.d.cv ?? {}) as { own?: HandCov[] }
  const make = (R: [number, number][], keep: boolean): Obj => {
    const W: number[][] = []; for (const [s, e] of R) { const Q = wayPart(o, s, e); if (W.length) Q.shift(); W.push(...Q) }
    const c = W[0], pts = W.map(q => [r1(q[0] - c[0]), r1(q[1] - c[1]), ...q.slice(2)]), ends = [R[0][0], R[R.length - 1][1]], plain = [...(!corner(ends[0]) ? [0] : []), ...(!corner(ends[1]) ? [pts.length - 1] : [])]
    const n: Obj = { ...o, id: keep ? o.id : 'o' + next++, p: [r1(c[0]), r1(c[1]), o.p[2]], yaw: 0, d: { ...o.d, pts, closed: false, bend: bent ? 0 : o.d.bend, ...(bent ? { joined: true } : {}), shape: '', kin, plain } }; if (!plain.length) delete n.d.plain
    // the places for soldiers that were set by hand stay where they are
    if (own && !bent) { const T = wallWay(n), L: HandCov[] = []; for (const q of own) { const i = parseInt(q.f), g = q.f.slice(-1), l = S[i + 1] - S[i]; if (!(l > 0)) continue; const s = S[i] + l * (g === 'a' ? 1 - q.t : q.t); let u = -1, sum = 0; for (const [x, y] of R) { if (s >= x - .01 && s <= y + .01) u = sum + s - x; sum += y - x } if (u < 0) continue; let j = 0; while (j < T.S.length - 2 && T.S[j + 1] < u) j++; const t = Math.max(0, Math.min(1, (u - T.S[j]) / (T.S[j + 1] - T.S[j] || 1))); L.push({ ...q, f: j + g, t: g === 'a' ? 1 - t : t }) } n.d.cv = { ...cv, own: L } } else if (own) n.d.cv = cv
    return n
  }
  const part = make([[a, b]], false), left = rest.map((R, i) => make(R, i === 0)), all = [...left, part], near = (q: Obj, x: number, y: number) => distToLine(x, y, rawPts(q) as XY[])[0]
  if (o.name) part.name = ''
  // broken places and lamps go with the piece they are on
  const objs = p.objs.flatMap(q => q.id === id ? all : q.d.host === id ? [{ ...q, d: { ...q.d, host: all.reduce((m, w) => near(w, q.p[0], q.p[1]) < near(m, q.p[0], q.p[1]) - .01 ? w : m).id } }] : [q])
  return { p: { ...p, next, objs }, id: part.id }
}
