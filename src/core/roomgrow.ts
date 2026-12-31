/** Pulling one side of one room of a cellar: only this room changes. Outwards it gets a part of its own under the ground, inwards the piece of wall beside it moves. */
import type { L, Obj } from './schema.ts'
import type { PRoom, PWall, Plan, Rect, Region } from './plan.ts'
import { HALF, MINWALL, layFloor, nextNo, snap } from './plan.ts'
import { OWN2, insideOf, partHit, stretches } from './cellarshape.ts'
import { partsIn, pullSide, reshaped, seenPlan, settings, tidyPlan } from './cellaredit.ts'
import type { Shape } from './cellaredit.ts'

/** what a neighbour and the room itself keep at least */
const KEEP = 48
const MIXED: L = ['Bu kenarın bir bölümü dışarı, bir bölümü başka yere bakıyor. Öbür kenardan çek.', 'One part of this side faces outwards, another part does not. Pull another side.']
const EDGE: L = ['Burası bodrumun dış duvarı. Odayı küçültmek için içine duvar çiz.', 'This is the outer wall of the cellar. Draw a wall inside to make the room smaller.']
const STAIRW: L = ['Bu duvar merdivene ait, yerinden oynamaz.', 'This wall belongs to the stairs and stays.']
const FULL: L = ['Orada yer yok.', 'There is no room there.']
const isL = (v: Shape | L): v is L => Array.isArray(v)
const look = (o: Obj, P: Rect[], plan: Plan) => { const q = reshaped(o, P, plan); return layFloor(plan.floors[0], q.d.w / 2 - 12, q.d.l / 2 - 12, null, P) }
const over = (a: Rect, b: Rect) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))

/** pulls side k (0 left, 1 below, 2 right, 3 above) of the room at this point to v */
export function pullRoom(o: Obj, x: number, y: number, k: number, v: number): (Shape & { at: [number, number] }) | L {
  const P = partsIn(o).map(r => [...r] as Rect), plan = seenPlan(o), F = look(o, P, plan), R = F.at(x, y); if (!R || R.set.own) return STAIRW
  const B = R.best, ax = (k % 2) as 0 | 1, la = 1 - ax, sg = k < 2 ? -1 : 1, s0 = B[la], s1 = B[la + 2], old = B[k], own = plan.floors[0].walls.filter(w => w.id >= OWN2)
  const pt = (along: number, side: number): [number, number] => ax ? [side, along] : [along, side], outside = (c: number) => [s0 + 1, (s0 + s1) / 2, s1 - 1].map(s => !insideOf(P, ...pt(c, s)))
  /** the named rooms keep their names, also when the place where the name lies went to another room */
  const named = (Q: Rect[], p: Plan): Plan => { const N = look(o, Q, p), rooms = F.regions.filter(r => plan.floors[0].rooms.some(q => F.at(q.x, q.y) === r)).flatMap((r): PRoom[] => { const n = [...N.regions].sort((a, b) => over(b.best, r.best) - over(a.best, r.best))[0]; return n ? [{ ...r.set, x: (n.best[0] + n.best[2]) / 2, y: (n.best[1] + n.best[3]) / 2 }] : [] }); return { ...p, floors: [{ ...p.floors[0], rooms }] } }
  const end = (Q: Rect[], p: Plan): Shape & { at: [number, number] } => { const N = look(o, Q, p), n = [...N.regions].sort((a, b) => over(b.best, B) - over(a.best, B))[0]; return { ...settings(o, Q, tidyPlan(named(Q, p))), at: [(n.best[0] + n.best[2]) / 2, (n.best[1] + n.best[3]) / 2] } }
  /** nothing but this room changed */
  const alone = (Q: Rect[], p: Plan) => { const N = look(o, Q, p); return N.regions.length === F.regions.length && F.regions.every(r => r === R || N.regions.some(n => Math.abs(n.area - r.area) < 2 && over(n.best, r.best) > .98 * (r.best[2] - r.best[0]) * (r.best[3] - r.best[1]))) }
  const line = F.strips.filter(s => s.dir === (ax ? 'x' : 'y') && Math.abs(s.c - old - sg * HALF) < 1 && s.b > s0 + 1 && s.a < s1 - 1), wall = line[0]?.wall, far = outside(old + sg * (wall ? 2 * HALF + 2 : 2))
  if (far.every(Boolean)) { // the outer wall: the room gets a part of its own
    const e = old + (wall ? sg * 2 * HALF : 0), i = P.findIndex(r => Math.abs(r[k] - e) < 1 && r[la] > s0 - 9 && r[la + 2] < s1 + 9 && r[la] < s0 + 9 && r[la + 2] > s1 - 9), to = v + (wall ? sg * 2 * HALF : 0); if (wall?.own) return STAIRW
    if (i >= 0) { const q = pullSide(o, i, k, to); if (isL(q)) return q; let Q = [q.main ?? P[0], ...q.more]; const p = { ...q.plan, floors: [{ ...q.plan.floors[0], walls: [...q.plan.floors[0].walls, ...own] }] }; if (i && Q.some((r, j) => j !== i && r[0] <= Q[i][0] && r[1] <= Q[i][1] && r[2] >= Q[i][2] && r[3] >= Q[i][3])) Q = Q.filter((_, j) => j !== i); return alone(Q, p) ? end(Q, p) : FULL }
    if (sg * (to - e) <= 0) return EDGE; if (wall) return MIXED
    // as far as the next part of the cellar lets it, with a wall between
    const n = snap(to), strip = (c: number): Rect => { const r = [0, 0, 0, 0] as Rect; r[la] = s0 - 7; r[la + 2] = s1 + 7; r[k] = c; r[(k + 2) % 4] = old + sg * .6; return r }, stops = [n, ...P.filter(r => partHit(strip(n), r)).map(r => r[(k + 2) % 4] - sg * 12)].filter(c => sg * (c - old) >= 8).sort((a, b) => sg * (b - a))
    for (const c of stops) { const r = [...B] as Rect; r[k] = c; const Q = [...P, r], q = reshaped(o, Q, plan), S = settings(q, Q, plan); if (alone(Q, plan)) { const w = checked(Q); return w ?? { ...end(Q, plan), main: S.main ?? (o.d.main ? P[0] : undefined) } } } return FULL
  }
  // a room that reaches beyond the others: its own part moves together with the wall beside the neighbour
  const mine = far.some(Boolean) || line.length && (line[0].a > s0 + 9 || line.at(-1)!.b < s1 - 9) ? P.findIndex(r => Math.abs(r[k] - old) < 1 && Math.abs(r[la] - s0) < 9 && Math.abs(r[la + 2] - s1) < 9) : -2
  if (mine === -1 || !wall) return MIXED; if (wall.own) return STAIRW; const i0 = Math.max(s0, Math.min(...line.map(q => q.a))), i1 = Math.min(s1, Math.max(...line.map(q => q.b)))
  // an inner wall: only the piece beside this room moves, the walls at its ends grow or shrink with it
  const c = wall.c, dir = wall.dir, W = F.walls.map(({ blind, ...w }): PWall => ({ ...w, holes: [...w.holes, ...(blind ?? []).map(b => b.h)] })), me = W.find(w => w.id === wall.id)!, para = F.strips.filter(s => s.dir === dir && s.wall.id !== wall.id && s.b > s0 + 1 && s.a < s1 - 1)
  let nc = snap(v + sg * HALF); if (nc === c) return FULL
  const block = [...para.filter(s => sg * (s.c - c) > 1).map(s => s.c - sg * HALF), ...[i0 + 1, (i0 + i1) / 2, i1 - 1].map(s => { const t = stretches(P, ax ? 'y' : 'x', s).find(q => c >= q[0] && c <= q[1]); return t ? t[sg > 0 ? 1 : 0] : c })].reduce((m, q) => sg * (q - m) < 0 ? q : m, sg * 1e9), top = block - sg * (KEEP + HALF), low = B[(k + 2) % 4] + sg * (KEEP + HALF)
  if (sg * (nc - top) > 0) nc = sg * (top - c) > 0 ? top : c; if (sg * (nc - low) < 0) nc = sg * (low - c) < 0 ? low : c; if (Math.abs(nc - c) < 1) return FULL
  const L0 = s0 - HALF, L1 = s1 + HALF, side = (at: number) => W.find(w => w.dir !== dir && Math.abs(w.c - at) < 1.5 && w.a <= c + 9 && w.b >= c - 9), Y = [side(L0), side(L1)]; let id = nextNo(plan); const rest: PWall[] = []
  if (Y[0] && L0 - me.a >= MINWALL) rest.push({ ...me, id: id++, b: L0, holes: me.holes.filter(h => h.at < L0) }); if (Y[1] && me.b - L1 >= MINWALL) rest.push({ ...me, id: id++, a: L1, holes: me.holes.filter(h => h.at > L1) })
  me.a = Math.max(me.a, Y[0] ? L0 : s0); me.b = Math.min(me.b, Y[1] ? L1 : s1); me.holes = me.holes.filter(h => h.at > s0 && h.at < s1); me.c = nc
  for (const w of W) { if (w.dir === dir || w.own) continue; const e0 = Math.abs(w.a - c) <= 8, e1 = Math.abs(w.b - c) <= 8, edge = Y.includes(w)
    if (edge) { // it reaches the moved wall, and stays where other walls still lean on it
      const lean = [...rest, ...W.filter(q => q.dir === dir && q !== me && q !== w)].filter(q => q.a <= w.c + 9 && q.b >= w.c - 9).map(q => q.c), need = [nc, ...lean.filter(q => (q - nc) * (q - c) <= 0)]
      if (e0) w.a = Math.min(...need); else if (e1) w.b = Math.max(...need); if (nc < w.a) w.a = nc; if (nc > w.b) w.b = nc }
    else if (w.c > s0 && w.c < s1) { if (e0 && w.b - nc >= MINWALL) w.a = nc; else if (e1 && nc - w.a >= MINWALL) w.b = nc } }
  const p: Plan = { ...plan, floors: [{ ...plan.floors[0], walls: [...W, ...rest] }] }, Q = P.map(r => [...r] as Rect); if (mine >= 0) Q[mine][k] = nc - sg * HALF; const N = look(o, Q, p); if (N.regions.length !== F.regions.length) return FULL; return end(Q, p)
}
const checked = (P: Rect[]): L | null => P.length > 16 ? ['Bir bodrumda en çok 16 bölüm olur.', 'A cellar can have 16 parts at most.'] : null
/** the side of a room near a point */
export function roomSide(r: Region, x: number, y: number, e: number): number | null { const b = r.best, D = [Math.abs(x - b[0]), Math.abs(y - b[1]), Math.abs(x - b[2]), Math.abs(y - b[3])], s = [0, 1, 2, 3].filter(s => D[s] < e && (s % 2 ? x > b[0] - e && x < b[2] + e : y > b[1] - e && y < b[3] + e)).sort((p, q) => D[p] - D[q])[0]; return s ?? null }
