/** The map tool of the game holds so many curved faces and stops at the next one. Original buildings bring thousands of them: every side
 *  of every pipe on the ship is one. When the room runs out, faces that touch are written as one longer sheet; nothing looks different. */
import { Patch, type Prim, type PVert } from './mapfile.ts'
export const CURVES = 8192
/** some room is left for what the tool adds by itself */
export const ROOM = 7900
/** faces of one sheet */
const LONG = 12
export const curvesOf = (l: Prim[]) => l.filter(q => q instanceof Patch).length
type Edge = [PVert, PVert]
const at = (p: PVert) => `${Math.round(p[0] * 8)},${Math.round(p[1] * 8)},${Math.round(p[2] * 8)}`, same = (a: PVert, b: PVert) => a.every((x, i) => Math.abs(x - b[i]) < (i < 3 ? .1 : .002))
/** a picture repeats: moved by whole pictures it looks the same */
const shift = (a: Edge, e: Edge) => [Math.round(e[0][3] - a[0][3]), Math.round(e[0][4] - a[0][4])]
const fits = (a: Edge, e: Edge) => { const [u, v] = shift(a, e); return [0, 1].every(i => { const c = [...a[i]] as PVert; c[3] += u; c[4] += v; return same(c, e[i]) }) }
/** the four sides in turn; each with the side across from it, both running the same way along the strip */
const sides = (q: Patch): { a: Edge; b: Edge }[] => { const [[p, r], [s, t]] = q.rows; return [{ a: [p, s], b: [r, t] }, { a: [r, p], b: [t, s] }, { a: [t, r], b: [s, p] }, { a: [s, t], b: [p, r] }] }
/** the tool stops at a triangle without a size: only faces that stay whole whichever way they are halved, in full units too */
const whole = (q: Patch) => { const [[p, r], [s, t]] = q.rows.map(w => w.map(v => v.slice(0, 3).map(Math.round) as number[])), big = (a: number[], b: number[], c: number[]) => { const u = b.map((x, i) => x - a[i]), v = c.map((x, i) => x - a[i]); return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) > 1.5 }; return big(p, r, t) && big(p, t, s) && big(p, r, s) && big(r, t, s) }
/** a new list, the same one when there is room; `order` of everything else stays */
export function joined(l: Prim[], room = ROOM): Prim[] {
  let left = curvesOf(l); if (left <= room) return l
  const small = l.filter((q): q is Patch => q instanceof Patch && q.rows.length === 2 && q.rows[0].length === 2 && whole(q)), open = new Map<string, { q: Patch; a: Edge; b: Edge }[]>(), used = new Set<Patch>(), out = new Map<Patch, Patch>()
  const key = (q: Patch, e: Edge) => `${q.sh} ${q.res} ${at(e[0])} ${at(e[1])}`
  for (const q of small) for (const s of sides(q)) if (at(s.a[0]) !== at(s.a[1])) { const k = key(q, s.a), w = open.get(k); if (w) w.push({ q, ...s }); else open.set(k, [{ q, ...s }]) }
  for (const q of small) {
    if (left <= room) break; if (used.has(q)) continue
    let best: { cols: Edge[]; own: Patch[] } | null = null
    for (const s of sides(q)) {
      const cols: Edge[] = [s.a, s.b], own = [q]
      while (own.length < LONG) { const e = cols[cols.length - 1], n = (open.get(key(q, e)) ?? []).find(w => !used.has(w.q) && !own.includes(w.q) && fits(w.a, e)); if (!n) break; const [u, v] = shift(n.a, e); cols.push(n.b.map(p => { const c = [...p] as PVert; c[3] += u; c[4] += v; return c }) as Edge); own.push(n.q) }
      if (own.length > (best?.own.length ?? 1)) best = { cols, own }
    }
    if (!best) continue
    best.own.forEach(w => used.add(w)); left -= best.own.length - 1; out.set(q, new Patch(q.sh, [best.cols.map(e => e[0]), best.cols.map(e => e[1])], q.res))
  }
  return l.flatMap(q => q instanceof Patch && used.has(q) ? out.get(q) ?? [] : [q])
}
