/** What the workshop does with the shape of a cellar: every step gives the changed settings, so undo works by itself. `o` is the cellar as a house of its own (cellarOf). */
import type { L, Obj } from './schema.ts'
import type { PItem, PRoom, PWall, Plan, Rect } from './plan.ts'
import { HALF, nextNo, snap } from './plan.ts'
import { layOf } from './house.ts'
import { OFF, OWN2, TIGHT, joint, partHit, under, wrong } from './cellarshape.ts'
import { HOLEW, addHole, fullPlan, roomAt, setRoom, withPlan } from './planedit.ts'

export type PartKind = 'room' | 'open' | 'tunnel'
export const TUNNEL = 96
/** the plan with its walls as one sees them: ends that lie close to the outer wall reach it. Without this a gap opens there as soon as the cellar grows */
export const seenPlan = (o: Obj): Plan => { const p = fullPlan(o), W = layOf(withPlan(o, p)).floors[0].walls; return { ...p, floors: [{ ...p.floors[0], walls: W.map(({ blind, ...w }) => ({ ...w, holes: [...w.holes, ...(blind ?? []).map(b => b.h)] })) }] } }
/** the settings a step changes */
export interface Shape { main?: Rect; more: Rect[]; plan: Plan; dset?: Record<string, any> }
type Fail = L
/** the parts as they are, the first one is the place below the house */
export const partsIn = (o: Obj): Rect[] => o.d.area ?? [under(o.d.hw ?? o.d.w, o.d.hl ?? o.d.l)]
const need = (o: Obj): Rect | null => o.d.need ?? null
const near = (v: number, l: number[], r = 20) => l.reduce((m, q) => Math.abs(q - v) < Math.abs(m - v) && Math.abs(q - v) <= r ? q : m, Math.abs(snap(v) - v) <= r ? snap(v) : v)
/** the sides of the other parts a side may snap to */
const sides = (P: Rect[], skip: number, k: 0 | 1) => P.flatMap((r, i) => i === skip ? [] : [r[k], r[k + 2]])
const stick = (v: number, l: number[]) => { const q = l.filter(q => Math.abs(q - v) <= 20).sort((a, b) => Math.abs(a - v) - Math.abs(b - v))[0]; return q ?? near(v, []) }
export const settings = (o: Obj, P: Rect[], plan: Plan): Shape => { const b = under(o.d.hw ?? o.d.w, o.d.hl ?? o.d.l), m = P[0], own = m.some((v, i) => Math.abs(v - b[i]) > .5) || !!o.d.main; return { main: own ? m : undefined, more: P.slice(1), plan } }
/** the cellar with a new shape, as it will be after the step */
export const reshaped = (o: Obj, P: Rect[], plan: Plan = o.d.plan): Obj => ({ ...o, d: { ...o.d, plan, area: P, hw: o.d.hw ?? o.d.w, hl: o.d.hl ?? o.d.l, w: 2 * (Math.max(...P.map(r => Math.max(-r[0], r[2]))) + 12), l: 2 * (Math.max(...P.map(r => Math.max(-r[1], r[3]))) + 12) } })

/** where a drawn rectangle comes to lie: its sides meet the sides of the cellar, and what is already cellar is left out */
export function fitPart(o: Obj, a: [number, number], b: [number, number], kind: PartKind, wide = TUNNEL): Rect {
  const P = partsIn(o); let r: Rect
  if (kind === 'tunnel') { const x = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]), k = x ? 0 : 1, c = snap(a[1 - k]), p = stick(Math.min(a[k], b[k]), sides(P, -1, k as 0 | 1)), q = stick(Math.max(a[k], b[k]), sides(P, -1, k as 0 | 1)); r = x ? [p, c - wide / 2, q, c + wide / 2] : [c - wide / 2, p, c + wide / 2, q] }
  else { const X = sides(P, -1, 0), Y = sides(P, -1, 1); r = [stick(Math.min(a[0], b[0]), X), stick(Math.min(a[1], b[1]), Y), stick(Math.max(a[0], b[0]), X), stick(Math.max(a[1], b[1]), Y)] }
  for (const q of P) { if (!partHit(r, q)) continue; const cut: [number, number, number][] = [[0, q[2], q[2] - r[0]], [2, q[0], r[2] - q[0]], [1, q[3], q[3] - r[1]], [3, q[1], r[3] - q[1]]], best = cut.sort((s, t) => s[2] - t[2])[0]; r = [...r] as Rect; r[best[0]] = best[1] }
  return r
}
/** a new part. A room gets walls with a door towards the cellar, a wide place and a tunnel stay open */
export function addPart(o: Obj, r: Rect, kind: PartKind): (Shape & { i: number }) | Fail {
  if (r[2] - r[0] < 1 || r[3] - r[1] < 1) return TIGHT; const P = [...partsIn(o), r], w = wrong(P); if (w) return w; let q = reshaped(o, P, seenPlan(o)), dset: Record<string, any> | undefined
  if (kind === 'room') {
    let door = false
    for (const [s, t] of partsIn(o).map(t => [t, joint(r, t)] as const).sort((a, b) => b[1] - a[1])) { if (t < 16) continue
      const x = Math.abs(s[2] - r[0]) < 1 ? r[0] + HALF : Math.abs(s[0] - r[2]) < 1 ? r[2] - HALF : null, c = x ?? (Math.abs(s[3] - r[1]) < 1 ? r[1] + HALF : r[3] - HALF), dir = x !== null ? 'y' as const : 'x' as const, k = dir === 'x' ? 0 : 1, a = Math.max(r[k], s[k]), b = Math.min(r[k + 2], s[k + 2]), p = fullPlan(q), id = nextNo(p)
      q = withPlan(q, { ...p, floors: [{ ...p.floors[0], walls: [...p.floors[0].walls, { id, dir, c, a, b, holes: [] }] }] }); if (door || b - a < HOLEW.door + 20) continue; const h = addHole(q, 0, id, (a + b) / 2, HOLEW.door); if ('plan' in h) { door = true; q = withPlan(q, h.plan); dset = { ...(o.d.dset ?? {}), [`i-0-${h.n}`]: { kind: 'open' } } } }
    const m: [number, number] = [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]; if (roomAt(q, 0, ...m)) q = withPlan(q, setRoom(q, 0, ...m, { use: 'store' }))
  }
  return { ...settings(o, P, tidyPlan(q.d.plan)), i: P.length - 1, ...(dset ? { dset } : {}) }
}
/** the walls of the way down are made anew every time */
export const tidyPlan = (p: Plan): Plan => ({ ...p, floors: p.floors.map(f => ({ ...f, walls: f.walls.filter(w => w.id < OWN2), rooms: f.rooms.filter(r => !r.own) })) })
const inR = (r: Rect, x: number, y: number, e = 1) => x > r[0] - e && x < r[2] + e && y > r[1] - e && y < r[3] + e
/** pulls one side of a part (0 left, 1 below, 2 right, 3 above); the walls that stand along it come along */
export function pullSide(o: Obj, i: number, k: number, v: number): Shape | Fail {
  const P = partsIn(o).map(r => [...r] as Rect), r = P[i]; if (!r) return OFF; const old = r[k], ax = (k % 2) as 0 | 1; let n = stick(v, sides(P, i, ax)); const z = i ? null : need(o)
  n = k < 2 ? Math.min(n, r[k + 2] - 64) : Math.max(n, r[k - 2] + 64); if (z) n = k < 2 ? Math.min(n, z[k]) : Math.max(n, z[k]); r[k] = n
  const p = seenPlan(o), dir = ax ? 'x' : 'y', walls = p.floors[0].walls.map((w): PWall => w.id >= OWN2 ? w : w.dir === dir && Math.abs(w.c - (old + (k < 2 ? HALF : -HALF))) < 3 && w.a > r[1 - ax] - 9 && w.b < r[3 - ax] + 9 ? { ...w, c: w.c + n - old }
    : w.dir !== dir && w.c > r[1 - ax] && w.c < r[3 - ax] ? { ...w, a: Math.abs(w.a - old) < 10 ? w.a + n - old : w.a, b: Math.abs(w.b - old) < 10 ? w.b + n - old : w.b } : w)
  const w = wrong(P); return w ?? settings(o, P, tidyPlan({ ...p, floors: [{ ...p.floors[0], walls }] }))
}
/** moves a part with everything in it */
export function movePart(o: Obj, i: number, dx: number, dy: number): Shape | Fail {
  const P = partsIn(o).map(r => [...r] as Rect), r = P[i]; if (!i || !r) return OFF; const to = (k: 0 | 1, d: number) => { const S = sides(P, i, k), a = stick(r[k] + d, S), b = stick(r[k + 2] + d, S), hitA = S.includes(a), hitB = S.includes(b); return hitB && !hitA ? b - r[k + 2] : a - r[k] }
  const x = to(0, dx), y = to(1, dy), old = [...r] as Rect; P[i] = [r[0] + x, r[1] + y, r[2] + x, r[3] + y]; if (P.some((q, j) => j !== i && partHit(P[i], q, 9))) return ['Burası dolu. Yanına koy.', 'This place is taken. Put it beside.']; const w = wrong(P); if (w) return w
  const p = seenPlan(o), others = partsIn(o).filter((_, j) => j !== i), own = (a: number, b: number) => inR(old, a, b) && !others.some(q => inR(q, a, b, -1)), f = p.floors[0]
  return settings(o, P, tidyPlan({ ...p, floors: [{ walls: f.walls.map((q): PWall => { const m = (q.a + q.b) / 2; if (q.id >= OWN2 || !(q.dir === 'x' ? own(m, q.c) : own(q.c, m))) return q; const [u, v] = q.dir === 'x' ? [x, y] : [y, x]; return { ...q, c: q.c + v, a: q.a + u, b: q.b + u, holes: q.holes.map(h => ({ ...h, at: h.at + u })) } }), rooms: f.rooms.map((q): PRoom => own(q.x, q.y) ? { ...q, x: q.x + x, y: q.y + y } : q), items: f.items.map((q): PItem => own(q.x, q.y) ? { ...q, x: q.x + x, y: q.y + y } : q) }] }))
}
/** takes a part away with what stands in it; the place below the house goes back to its first size */
export function dropPart(o: Obj, i: number): Shape | Fail {
  const P = partsIn(o), old = P[i], L0 = i ? P.filter((_, j) => j !== i) : [under(o.d.hw ?? o.d.w, o.d.hl ?? o.d.l), ...P.slice(1)], w = wrong(L0); if (w) return w === OFF ? ['Başka bir bölüm buna bağlı. Önce onu sil ya da taşı.', 'Another part is joined to this one. Delete or move that first.'] : w
  const p = seenPlan(o), f = p.floors[0], gone = (x: number, y: number) => !!i && inR(old, x, y) && !L0.some(q => inR(q, x, y, -1)); return { ...settings({ ...o, d: { ...o.d, main: i ? o.d.main : undefined } }, L0, tidyPlan({ ...p, floors: [{ walls: f.walls.filter(q => { const m = (q.a + q.b) / 2; return !(q.dir === 'x' ? gone(m, q.c) : gone(q.c, m)) }), rooms: f.rooms.filter(q => !gone(q.x, q.y)), items: f.items.filter(q => !gone(q.x, q.y)) }] })) }
}
