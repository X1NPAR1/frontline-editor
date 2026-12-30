/** A raised floor before a building, like the loading docks of the game: a flat top of its own look, held by walls, with steps on the sides that need them.
 *  Everything is around its middle; the ground is at 0. The front looks along -y. */
import { Brush, CAULK, box, prism } from './mapfile.ts'
import type { V3 } from './mapfile.ts'
import { houseDoors, houseRects } from './world.ts'
import type { Obj } from './schema.ts'
type R4 = [number, number, number, number]
/** how deep a step is, how high at most, and how far the walls go into uneven ground */
export const TREAD = 10, RISE = 8, ROOT = 96, WING = 8
export type Side = 'f' | 'b' | 'l' | 'r'
export const SIDES: Side[] = ['f', 'r', 'b', 'l']
export interface Flight { side: Side; /** along its side, from the middle */ at: number; w: number; n: number; run: number; /** middle of the edge, and the way out */ e: [number, number]; o: [number, number] }
/** where its steps are. A flight never sticks out over the end of its side */
export function flightsOf(d: Record<string, any>): Flight[] {
  const W = d.w / 2, D = d.l / 2, n = Math.max(1, Math.round(d.h / RISE)), wing = d.strail === false ? 0 : WING, S = String(d.stside ?? 'f'); if (S === 'none' || n < 2) return []
  return SIDES.filter(s => S.includes(s)).map(side => {
    const long = side === 'f' || side === 'b' ? W : D, w = Math.max(32, Math.min(+(d.stw ?? 64), long * 2 - wing * 2)), room = Math.max(0, long - w / 2 - wing), at = (d.stpos === 'a' ? -room : d.stpos === 'b' ? room : 0)
    const o: [number, number] = side === 'f' ? [0, -1] : side === 'b' ? [0, 1] : side === 'l' ? [-1, 0] : [1, 0], e: [number, number] = o[0] ? [o[0] * W, at] : [at, o[1] * D]
    return { side, at, w, n, run: (n - 1) * TREAD, e, o }
  })
}
/** a rectangle before a flight: `a`..`b` outwards from the edge, `u`..`v` along it */
const before = (f: Flight, a: number, b: number, u: number, v: number): R4 => f.o[0] ? [Math.min(f.e[0] + f.o[0] * a, f.e[0] + f.o[0] * b), f.e[1] + u, Math.max(f.e[0] + f.o[0] * a, f.e[0] + f.o[0] * b), f.e[1] + v] : [f.e[0] + u, Math.min(f.e[1] + f.o[1] * a, f.e[1] + f.o[1] * b), f.e[0] + v, Math.max(f.e[1] + f.o[1] * a, f.e[1] + f.o[1] * b)]
export function dockPrims(o: Obj): Brush[] {
  const d = o.d, W = d.w / 2, D = d.l / 2, h = d.h, seen = d.look !== 'hidden' && d.look !== 'caulk', sh = d.look === 'hidden' ? 'common/clip' : d.look === 'caulk' ? CAULK : d.tex, top = seen ? d.top || sh : sh, rim = seen && d.rim !== 'none' ? d.rim || top : '', T = d.texs ?? .25, out: Brush[] = [], F = flightsOf(d)
  const slab = (r: R4, z0: number, z1: number, side: string, t: string) => out.push(box(r[0], r[1], z0, r[2], r[3], z1, { side, top: t, bottom: CAULK }, T)), band = rim && h > 24 ? 8 : 0
  slab([-W, -D, W, D], -ROOT, h - band, sh, band ? CAULK : top); if (band) slab([-W, -D, W, D], h - band, h, rim, top)
  for (const f of F) {
    const r = h / f.n, a = f.w / 2; for (let i = 1; i < f.n; i++) slab(before(f, (i - 1) * TREAD, i * TREAD, -a, a), -ROOT, h - i * r, sh, top)
    // over the steps a slope nobody sees: people walk up it without jolts
    if (seen) { const q = before(f, 0, f.run + TREAD, -a, a), P: [number, number][] = [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]; out.push(prism(P, 0, P.map(p => Math.abs((p[0] - f.e[0]) * f.o[0] + (p[1] - f.e[1]) * f.o[1]) < 1 ? h : .01), 'common/clip')) }
    if (d.strail !== false) for (const s of [-1, 1]) { const [u, v] = s < 0 ? [-a - WING, -a] : [a, a + WING]; slab(before(f, 0, f.run, u, v), -ROOT, h - band, sh, band ? CAULK : top); if (band) slab(before(f, 0, f.run, u, v), h - band, h, rim, top) }
  }
  return out
}
/** ways for soldiers: over the top, and up and down every flight */
export function dockNodes(d: Record<string, any>): { o: V3; way: boolean; /** it stands on the ground, not on the floor */ low?: boolean }[] {
  const W = d.w / 2, D = d.l / 2, h = d.h, out: { o: V3; way: boolean; low?: boolean }[] = [], F = flightsOf(d), row = (H: number) => { const n = Math.max(1, Math.round((2 * H - 48) / 88)); return Array.from({ length: n }, (_, i) => n === 1 ? 0 : -H + 28 + (2 * H - 56) * i / (n - 1)) }
  for (const f of F) { const at = (k: number, z: number, low = false) => out.push({ o: [f.e[0] + f.o[0] * k, f.e[1] + f.o[1] * k, z], way: true, low }); at(-30, h); if (f.run > 40) at(f.run / 2, h * (1 - f.run / 2 / (f.run + TREAD)) + 1); at(f.run + TREAD + 30, 0, true) }
  for (const x of row(W)) for (const y of row(D)) out.push({ o: [x, y, h], way: false }); return out
}
/** The floor that lifts a house and leaves room before its door. `box`: what the house covers around its origin, `door`: where its door is, `more`: its other ways out, which get room too: nobody steps out into the air */
export function dockUnder(o: Obj, box4: R4 | null, door: [number, number] | null, h = 56, room = 128, more: [number, number][] = []): { p: [number, number, number]; yaw: number; d: Record<string, any> } {
  const R = o.t === 'house' ? houseRects(o) : [box4 ?? [-200, -200, 200, 200]], b = [Math.min(...R.map(q => q[0])) - 8, Math.min(...R.map(q => q[1])) - 8, Math.max(...R.map(q => q[2])) + 8, Math.max(...R.map(q => q[3])) + 8], q = door ?? (o.t === 'house' ? houseDoors.at(o)[0] : undefined) ?? [0, b[1]]
  const wall = (q: number[]) => { const far = [q[1] - b[1], b[2] - q[0], b[3] - q[1], q[0] - b[0]]; return far.indexOf(Math.min(...far)) }, s = wall(q), g = [...b], K = [1, 2, 3, 0]
  for (const e of new Set([s, ...(o.t === 'house' ? houseDoors.at(o) : more).map(wall)])) g[K[e]] += (e === 0 || e === 3 ? -1 : 1) * (e === s ? room : Math.min(room, 80))
  // turned so that its front looks where the door looks
  const cx = (g[0] + g[2]) / 2, cy = (g[1] + g[3]) / 2, a = o.yaw * Math.PI / 180, wide = s % 2 === 0, N = (v: number) => Math.round(v * 10) / 10
  return { p: [N(o.p[0] + cx * Math.cos(a) - cy * Math.sin(a)), N(o.p[1] + cx * Math.sin(a) + cy * Math.cos(a)), o.p[2]], yaw: (o.yaw + [0, 90, 180, 270][s]) % 360, d: { shape: 'dock', w: N(wide ? g[2] - g[0] : g[3] - g[1]), l: N(wide ? g[3] - g[1] : g[2] - g[0]), h } }
}
/** what stands in a house goes up with it */
export function lifted(objs: Obj[], home: Obj, box4: R4 | null, h: number): Obj[] {
  const R = home.t === 'house' ? houseRects(home) : [box4 ?? [-200, -200, 200, 200]], a = -home.yaw * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), on = (o: Obj) => { const x = o.p[0] - home.p[0], y = o.p[1] - home.p[1], u = x * c - y * s, v = x * s + y * c; return R.some(b => u > b[0] - 8 && u < b[2] + 8 && v > b[1] - 8 && v < b[3] + 8) }
  return objs.map(o => o === home || o.id === home.id || o.d.host === home.id || !['house', 'building', 'zone', 'wall', 'road', 'river', 'trench', 'edge', 'mount', 'bridge', 'plants', 'border', 'battle', 'coverzone'].includes(o.t) && on(o) ? { ...o, p: [o.p[0], o.p[1], Math.round((o.p[2] + h) * 10) / 10] as Obj['p'] } : o)
}
