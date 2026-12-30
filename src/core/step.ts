/** Raised floors in the rooms: a single step, a dais, or a stage with steps before it. They are things on the drawing (`#step` ...), so they are moved and turned like furniture. */
import type { PItem, Rect } from './plan.ts'
import type { V3 } from './mapfile.ts'
import type { Obj } from './schema.ts'
import { floorAt, zOf } from './storey.ts'
export const PLATS: Record<string, { w: number; l: number; h: number }> = { '#step': { w: 96, l: 48, h: 8 }, '#dais': { w: 160, l: 120, h: 16 }, '#stage': { w: 224, l: 176, h: 40 } }
/** a man walks up this high without steps; above it steps are cut into the front */
export const WALKUP = 16, HIGHPLAT = 48, TREAD = 12
export const isPlat = (i: { m: string }): boolean => i.m in PLATS
export const sizeOfPlat = (i: PItem) => ({ w: i.w ?? PLATS[i.m].w, l: i.l ?? PLATS[i.m].l, h: Math.max(4, Math.min(HIGHPLAT, i.h ?? PLATS[i.m].h)) })
/** how many steps, the raised floor itself counts as the last one */
export const stepsOf = (h: number): number => h > WALKUP ? Math.ceil(h / 8) : 1
/** the shortest one that still has room to stand behind its steps */
export const depthFor = (h: number): number => h > WALKUP ? (stepsOf(h) - 1) * TREAD + 40 : 16
/** `at(u, d)`: u along the front from the middle, d from the front edge backwards */
function frameOf(i: PItem) { const a = (Math.round(i.yaw / 90) * 90 - 90) * Math.PI / 180, fx = Math.round(Math.cos(a)), fy = Math.round(Math.sin(a)), { l } = sizeOfPlat(i); return { at: (u: number, d: number): [number, number] => [i.x + fx * (l / 2 - d) - fy * u, i.y + fy * (l / 2 - d) + fx * u], back: (x: number, y: number) => l / 2 - ((x - i.x) * fx + (y - i.y) * fy) } }
const box = (a: [number, number], b: [number, number]): Rect => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]
export interface PlatParts { /** steps and floor, each a box from the ground up */ rows: { r: Rect; h: number }[]; /** the smooth way up for men: corners round the clock against it, with their heights */ slope: { q: [number, number][]; h: number[] } | null; /** the sides nobody walks over */ sides: Rect[] }
export function platParts(i: PItem): PlatParts {
  const { w, l, h } = sizeOfPlat(i), n = stepsOf(h), F = frameOf(i), run = (n - 1) * TREAD, rows = Array.from({ length: n - 1 }, (_, k) => ({ r: box(F.at(-w / 2, k * TREAD), F.at(w / 2, (k + 1) * TREAD)), h: h * (k + 1) / n })); rows.push({ r: box(F.at(-w / 2, run), F.at(w / 2, l)), h })
  if (n === 1) return { rows, slope: null, sides: [] }
  let q: [number, number][] = [F.at(-w / 2, -TREAD), F.at(w / 2, -TREAD), F.at(w / 2, run), F.at(-w / 2, run)], z = [0, 0, h, h]; if (q.reduce((s, p, k) => { const e = q[(k + 1) % 4]; return s + p[0] * e[1] - e[0] * p[1] }, 0) < 0) { q = q.reverse(); z = z.reverse() }
  return { rows, slope: { q, h: z }, sides: [box(F.at(-w / 2, 0), F.at(-w / 2 + 2, l)), box(F.at(w / 2 - 2, 0), F.at(w / 2, l)), box(F.at(-w / 2, l - 2), F.at(w / 2, l))] }
}
/** how much higher the floor is at this place */
export function deckAt(l: PItem[], x: number, y: number): number {
  let z = 0; for (const i of l) { if (!isPlat(i)) continue; const s = sizeOfPlat(i), sw = Math.abs(Math.round(i.yaw / 90)) % 2, a = (sw ? s.l : s.w) / 2, b = (sw ? s.w : s.l) / 2, n = stepsOf(s.h); if (n > 1) { const d = frameOf(i).back(x, y), u = Math.abs(sw ? y - i.y : x - i.x); if (u <= s.w / 2 && d >= -TREAD && d <= s.l) z = Math.max(z, Math.min(s.h, (d + TREAD) / (n * TREAD) * s.h)) } else if (Math.abs(x - i.x) <= a && Math.abs(y - i.y) <= b) z = Math.max(z, s.h) }
  return z
}
/** a place on the floor of a house, put onto the raised floor that lies there */
export function raised(o: Obj, n: V3): V3 {
  const f = floorAt(o, n[2] + 8); if (Math.abs(n[2] - zOf(o, f)) > 3) return n; const P = f < 0 ? o.d.base?.plan : o.d.plan, l = (P?.floors?.[Math.max(0, f)]?.items ?? []) as PItem[], h = l.some(isPlat) ? deckAt(l, n[0], n[1]) : 0; return h ? [n[0], n[1], n[2] + h + .5] : n
}
