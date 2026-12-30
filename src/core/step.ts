/** Raised floors in the rooms: a single step, a dais, a stage with steps before it, or a room half with a railing and narrow steps at one place. They are things on the drawing (`#step` ...), so they are moved and turned like furniture. */
import type { PItem, Rect } from './plan.ts'
import type { V3 } from './mapfile.ts'
import type { Obj } from './schema.ts'
import { floorAt, zOf } from './storey.ts'
export const PLATS: Record<string, { w: number; l: number; h: number }> = { '#step': { w: 96, l: 48, h: 8 }, '#dais': { w: 160, l: 120, h: 16 }, '#stage': { w: 224, l: 176, h: 40 }, '#rail': { w: 224, l: 176, h: 36 } }
/** a railing: how high, how thick, how far apart the posts stand */
export const RAIL = { h: 36, t: 4, every: 36 }
/** a man walks up this high without steps; above it steps are cut into the front */
export const WALKUP = 16, HIGHPLAT = 48, TREAD = 12
export const isPlat = (i: { m: string }): boolean => i.m in PLATS
export const sizeOfPlat = (i: PItem) => ({ w: i.w ?? PLATS[i.m].w, l: i.l ?? PLATS[i.m].l, h: Math.max(4, Math.min(HIGHPLAT, i.h ?? PLATS[i.m].h)) })
/** how many steps, the raised floor itself counts as the last one */
export const stepsOf = (h: number): number => h > WALKUP ? Math.ceil(h / 8) : 1
/** high, and somebody took its steps away: only its sheer edge is left */
export const bare = (i: PItem): boolean => i.st === false && sizeOfPlat(i).h > WALKUP
const cuts = (i: PItem): number => bare(i) ? 1 : stepsOf(sizeOfPlat(i).h)
/** the shortest one that still has room to stand behind its steps */
export const depthFor = (h: number): number => h > WALKUP ? (stepsOf(h) - 1) * TREAD + 40 : 16
/** `at(u, d)`: u along the front from the middle, d from the front edge backwards */
function frameOf(i: PItem) { const a = (Math.round(i.yaw / 90) * 90 - 90) * Math.PI / 180, fx = Math.round(Math.cos(a)), fy = Math.round(Math.sin(a)), { l } = sizeOfPlat(i); return { at: (u: number, d: number): [number, number] => [i.x + fx * (l / 2 - d) - fy * u, i.y + fy * (l / 2 - d) + fx * u], back: (x: number, y: number) => l / 2 - ((x - i.x) * fx + (y - i.y) * fy), along: (x: number, y: number) => (y - i.y) * fx - (x - i.x) * fy } }
/** where the steps are cut in: from here to there along the front. Narrow ones stand at one end or in the middle */
export function stepSpan(i: PItem): [number, number] { const { w, h } = sizeOfPlat(i), s = i.sw ?? (i.m === '#rail' ? 64 : 0), a = i.sa ?? 'm'; if (bare(i)) return [w / 2, w / 2]; if (h <= WALKUP || !s || s > w - 12) return [-w / 2, w / 2]; const n = Math.max(40, s); return a === 'l' ? [-w / 2, n - w / 2] : a === 'r' ? [w / 2 - n, w / 2] : [-n / 2, n / 2] }
/** all the places with steps: `b` has a narrow one at either end of the front */
export function stepSpans(i: PItem): [number, number][] { const { w, h } = sizeOfPlat(i), s = i.sw ?? (i.m === '#rail' ? 64 : 0); if (i.sa !== 'b' || bare(i) || h <= WALKUP || !s || s > w - 12) return [stepSpan(i)]; const n = Math.min(Math.max(40, s), w / 2 - 8); return [[-w / 2, n - w / 2], [w / 2 - n, w / 2]] }
/** what is left of the front between the steps */
const gaps = (i: PItem): [number, number][] => { const { w } = sizeOfPlat(i), out: [number, number][] = []; let x = -w / 2; for (const [a, b] of stepSpans(i)) { if (a > x) out.push([x, a]); x = b } if (x < w / 2) out.push([x, w / 2]); return out }
export const hasRail = (i: PItem): boolean => i.rail ?? i.m === '#rail'
const box = (a: [number, number], b: [number, number]): Rect => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]
export interface PlatParts { /** steps and floor, each a box from the ground up */ rows: { r: Rect; h: number }[]; /** the smooth ways up for men: corners round the clock against it, with their heights */ slopes: { q: [number, number][]; h: number[] }[]; /** the sides nobody walks over */ sides: Rect[] }
export function platParts(i: PItem): PlatParts {
  const { w, l, h } = sizeOfPlat(i), n = cuts(i), F = frameOf(i), run = (n - 1) * TREAD, SP = n > 1 ? stepSpans(i) : [], G = n > 1 ? gaps(i) : [], rows: PlatParts['rows'] = SP.flatMap(([a, b]) => Array.from({ length: n - 1 }, (_, k) => ({ r: box(F.at(a, k * TREAD), F.at(b, (k + 1) * TREAD)), h: h * (k + 1) / n }))); rows.push({ r: box(F.at(-w / 2, run), F.at(w / 2, l)), h }); for (const [a, b] of G) rows.push({ r: box(F.at(a, 0), F.at(b, run)), h })
  if (n === 1) return { rows, slopes: [], sides: bare(i) ? [box(F.at(-w / 2, 0), F.at(w / 2, 2)), box(F.at(-w / 2, 0), F.at(-w / 2 + 2, l)), box(F.at(w / 2 - 2, 0), F.at(w / 2, l)), box(F.at(-w / 2, l - 2), F.at(w / 2, l))] : [] }
  const slopes = SP.map(([a, b]) => { let q: [number, number][] = [F.at(a, -TREAD), F.at(b, -TREAD), F.at(b, run), F.at(a, run)], z = [0, 0, h, h]; if (q.reduce((s, p, k) => { const e = q[(k + 1) % 4]; return s + p[0] * e[1] - e[0] * p[1] }, 0) < 0) { q = q.reverse(); z = z.reverse() } return { q, h: z } })
  const cheek = G.flatMap(([a, b]) => [box(F.at(a, 0), F.at(b, 2)), ...(b < w / 2 ? [box(F.at(b - 2, 0), F.at(b, run))] : []), ...(a > -w / 2 ? [box(F.at(a, 0), F.at(a + 2, run))] : [])])
  return { rows, slopes, sides: [...cheek, box(F.at(-w / 2, 0), F.at(-w / 2 + 2, l)), box(F.at(w / 2 - 2, 0), F.at(w / 2, l)), box(F.at(-w / 2, l - 2), F.at(w / 2, l))] }
}
/** how much higher the floor is at this place */
export function deckAt(l: PItem[], x: number, y: number): number {
  let z = 0; for (const i of l) { if (!isPlat(i)) continue; const s = sizeOfPlat(i), sw = Math.abs(Math.round(i.yaw / 90)) % 2, a = (sw ? s.l : s.w) / 2, b = (sw ? s.w : s.l) / 2, n = cuts(i); if (n > 1) { const F = frameOf(i), d = F.back(x, y), u = F.along(x, y); if (stepSpans(i).some(([e0, e1]) => u >= e0 && u <= e1) && d >= -TREAD && d <= s.l) z = Math.max(z, Math.min(s.h, (d + TREAD) / (n * TREAD) * s.h)); else if (Math.abs(u) <= s.w / 2 && d >= 0 && d <= s.l) z = Math.max(z, s.h) } else if (Math.abs(x - i.x) <= a && Math.abs(y - i.y) <= b) z = Math.max(z, s.h) }
  return z
}
/** the parts of the edge that need a railing: not at the steps, not along a wall, not where a floor of the same height goes on. Each is a strip on the edge */
export function railRuns(i: PItem, all: PItem[], wall: (x: number, y: number) => boolean): Rect[] {
  if (!hasRail(i)) return []; const { w, l, h } = sizeOfPlat(i), n = cuts(i), F = frameOf(i), run = (n - 1) * TREAD, SP = n > 1 ? stepSpans(i) : [], T = RAIL.t, L = -w / 2, R = w / 2, s0 = SP.some(q => q[0] <= L) ? run : 0, s1 = SP.some(q => q[1] >= R) ? run : 0, E = all.filter(q => q !== i && isPlat(q)), out: Rect[] = []
  // from, to, and the way out of the platform there
  const edge = (p: [number, number], q: [number, number], o: [number, number]) => {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]), N = Math.max(1, Math.round(len / 4)), at = (k: number, e: number) => F.at(p[0] + (q[0] - p[0]) * k / N + o[0] * e, p[1] + (q[1] - p[1]) * k / N + o[1] * e), open = Array.from({ length: N }, (_, k) => { const m = at(k + .5, 5); return !wall(m[0], m[1]) && deckAt(E, m[0], m[1]) < h - 4 })
    for (let k = 0; k < N; k++) { if (!open[k]) continue; let e = k; while (e + 1 < N && open[e + 1]) e++; if ((e + 1 - k) * len / N > 10) out.push(box(at(k, 0), at(e + 1, -T))); k = e }
  }
  if (bare(i)) edge([L, 0], [R, 0], [0, -1]); edge([L, l], [R, l], [0, 1]); edge([L, s0], [L, l], [-1, 0]); edge([R, s1], [R, l], [1, 0]); if (n > 1) for (const [a, b] of gaps(i)) { edge([a, 0], [b, 0], [0, -1]); if (b < R) edge([b, 0], [b, run], [1, 0]); if (a > L) edge([a, 0], [a, run], [-1, 0]) }
  return out
}
/** posts and the bar on them */
export function railParts(r: Rect, z: number): { r: Rect; z0: number; z1: number }[] {
  const T = RAIL.t, x = r[2] - r[0] >= r[3] - r[1], len = x ? r[2] - r[0] : r[3] - r[1], n = Math.max(1, Math.round((len - T) / RAIL.every)), S = 3, m = (T - S) / 2, out: { r: Rect; z0: number; z1: number }[] = [{ r, z0: z + RAIL.h - 3, z1: z + RAIL.h }]
  for (let k = 0; k <= n; k++) { const a = m + (len - T) * k / n; out.push({ r: x ? [r[0] + a, r[1] + m, r[0] + a + S, r[3] - m] : [r[0] + m, r[1] + a, r[2] - m, r[1] + a + S], z0: z, z1: z + RAIL.h - 3 }) } return out
}
/** nobody can stand here: the edge of a raised floor, or the railing on it, goes through the man */
export function onEdge(l: PItem[], x: number, y: number, r = 15): boolean {
  if (!l.some(isPlat)) return false; const z = deckAt(l, x, y), rail = l.some(i => isPlat(i) && hasRail(i))
  return [-r, 0, r].some(a => [-r, 0, r].some(b => { const d = deckAt(l, x + a, y + b) - z; return d > 18 || rail && d < -18 }))
}
/** a place on the floor of a house, put onto the raised floor that lies there */
export function raised(o: Obj, n: V3): V3 {
  const f = floorAt(o, n[2] + 8); if (Math.abs(n[2] - zOf(o, f)) > 3) return n; const P = f < 0 ? o.d.base?.plan : o.d.plan, l = (P?.floors?.[Math.max(0, f)]?.items ?? []) as PItem[], h = l.some(isPlat) ? deckAt(l, n[0], n[1]) : 0; return h ? [n[0], n[1], n[2] + h + .5] : n
}
