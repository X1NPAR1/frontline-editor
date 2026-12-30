/** The cellar of a house: a small building of its own below the ground floor, with its own rooms. One goes down on stairs between two walls with a door at the bottom, or through a hatch on a ladder. */
import { Brush, Xf, box } from './mapfile.ts'
import type { V3 } from './mapfile.ts'
import type { L, Obj } from './schema.ts'
import { hatchSides } from './hatch.ts'
import type { Dig } from './groundcut.ts'
import { HALF, STAIR_D, emptyFloor, frame, tiles } from './plan.ts'
import type { PFloor, PStair, PWall, Plan, Rect } from './plan.ts'
import { FLOOR_H, WALL_T } from './house.ts'
import { halfOf, partsOf } from './cellarshape.ts'

/** what the program puts into the plan of a cellar itself; numbers of the user's own things stay below */
export const OWN = 900
/** thickness of the ground floor above a cellar, height of its ceiling above its floor */
export const LID = 6, CEIL = 124
/** place in front of the first step, where the door opens */
export const FOOT = 60
export { LIDKEY } from './hatch.ts'
export type Bod = '' | 'stairs' | 'hatch'
/** stairs need room to go down and to step off at the top */
export const stairFits = (w: number, l: number): boolean => w >= 288 && l >= 224
export function bodOf(o: Obj): Bod { const k = o.t === 'house' && !o.d.noin && !o.d.cellar ? o.d.bod : ''; if (!k) return ''; return k === 'hatch' || !(o.d.plan ? stairFits(o.d.w, o.d.l) || stairFits(o.d.l, o.d.w) : stairFits(o.d.w, o.d.l)) ? 'hatch' : 'stairs' }

/** the hole in the ground floor */
export interface Pit { kind: 'stairs' | 'hatch'; rect: Rect; st?: PStair & { len: number } }

/** walls on both sides of the stairs and the door at their foot */
export function well(st: PStair & { len: number }, w: number, l: number, /** the cellar may go on behind the stairs */ shaped = false): PWall[] {
  const F = frame(st, w / 2, l / 2), t = WALL_T, back = F.L - t, wide = st.w ?? STAIR_D, side = back - wide - HALF, x1 = st.a + st.len + HALF + 2, edge = -F.W + t, far = st.a - FOOT - HALF, ahead = far - edge > 84, x0 = ahead ? far : edge; let n = OWN
  const wall = (ax: number, ay: number, bx: number, by: number, hole?: [number, number, number]): PWall => {
    const a = F.pt(ax, ay), b = F.pt(bx, by), dir = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) ? 'x' as const : 'y' as const, k = dir === 'x' ? 0 : 1, h = hole && F.pt(hole[0], hole[1])
    return { id: n++, own: true, dir, c: a[1 - k], a: Math.min(a[k], b[k]), b: Math.max(a[k], b[k]), holes: h ? [{ n: OWN, at: h[k], w: hole[2], k: 'way' }] : [] } }
  const mid = back - wide / 2
  return [wall(x0, side, x1, side, ahead ? undefined : [(edge + st.a) / 2, side, Math.min(48, st.a - edge - 14)]), ...(ahead ? [wall(x0, side, x0, back, [x0, mid, 42])] : []), wall(x1, side, x1, back), ...(shaped ? [wall(x0 - (ahead ? 0 : HALF), back + HALF, x1, back + HALF), ...(ahead ? [] : [wall(edge - HALF, side, edge - HALF, back + HALF)])] : [])]
}
/** where the way down needs its place: this much always belongs to the cellar */
export function needOf(pit: Pit | null, w: number, l: number): Rect | null {
  if (!pit) return null; const r = pit.rect; if (!pit.st) return [Math.max(-w / 2 + WALL_T, r[0] - 48), Math.max(-l / 2 + WALL_T, r[1] - 36), Math.min(w / 2 - WALL_T, r[2] + 48), Math.min(l / 2 - WALL_T, r[3] + 36)]
  const F = frame(pit.st, w / 2, l / 2), a = F.pt(Math.max(-F.W + WALL_T, pit.st.a - FOOT - 2 * HALF - 72), F.L - WALL_T - (pit.st.w ?? STAIR_D) - 2 * HALF - 72), b = F.pt(Math.min(F.W - WALL_T, pit.st.a + pit.st.len + 2 * HALF + 2), F.L - WALL_T)
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]
}
/** rooms and furniture of a new cellar: two or three rooms like those of the bunkers in the game */
export function firstPlan(w: number, l: number, pit: Pit | null): PFloor {
  const iw = w / 2 - WALL_T, il = l / 2 - WALL_T, f = emptyFloor(), r = pit?.rect; if (iw < 110 || il < 90) return { ...f, rooms: [{ x: 0, y: 0, use: 'store' }] }
  // one wall across the longer way, clear of the stairs or the hatch
  const long = iw >= il, m = long ? iw : il, o = long ? il : iw, busy: [number, number] | null = r ? long ? [r[0] - 80, r[2] + 40] : [r[1] - 80, r[3] + 40] : null, c = [0, m * .3, -m * .3, m * .45, -m * .45].map(v => Math.round(v / 8) * 8).find(v => !busy || pit!.kind === 'hatch' && (v < busy[0] + 30 || v > busy[1]) || pit!.kind === 'stairs' && Math.abs(v) < m - 90)
  if (c === undefined || m < 150) return { ...f, rooms: [{ x: 0, y: 0, use: 'store' }] }
  // with stairs the wall ends at the stairwell
  let a = -o, b = o; if (pit?.kind === 'stairs') { const s = pit.st!.s, across = long ? s === 0 || s === 2 : s === 1 || s === 3; if (across) { const u = well(pit.st!, w, l)[0]; if (c < u.a - 1 || c > u.b + 1) { /* beside the stairwell: up to the outer wall */ } else if (s === 2 || s === 1) b = o - (pit.st!.w ?? STAIR_D) - 2 * HALF; else a = -o + (pit.st!.w ?? STAIR_D) + 2 * HALF } else return { ...f, rooms: [{ x: 0, y: 0, use: 'barracks' }] } }
  const at = Math.round((a + b) / 2 - (b - a) * .2), room = (e: number, use: string) => ({ x: long ? c + e * 40 : (a + b) / 2, y: long ? (a + b) / 2 : c + e * 40, use })
  return { walls: [{ id: 1, dir: long ? 'y' : 'x', c, a, b, holes: [{ n: 2, at, w: 56, k: 'way' }] }], rooms: [room(-1, 'barracks'), room(1, 'store')], items: [] }
}
/** the cellar as a house without windows; everything the workshop can do works on it */
export function cellarOf(o: Obj, pit: Pit | null): Obj {
  const b: Record<string, any> = o.d.base ?? {}, f0: PFloor = b.plan?.floors?.[0] ?? firstPlan(o.d.w, o.d.l, pit), area = partsOf(b, o.d.w, o.d.l, needOf(pit, o.d.w, o.d.l)), own = pit?.st ? well(pit.st, o.d.w, o.d.l, !!area) : [], F = pit?.st ? frame(pit.st, o.d.w / 2, o.d.l / 2) : null, foot = F ? F.pt(pit!.st!.a - 20, F.L - WALL_T - (pit!.st!.w ?? STAIR_D) / 2) : null
  const dset: Record<string, any> = { [`i-0-${2}`]: { kind: o.d.ins ?? 'open' }, ...b.dset }; if (own.length && !dset[`i-0-${OWN}`]?.kind) dset[`i-0-${OWN}`] = { ...dset[`i-0-${OWN}`], kind: o.d.ins ?? 'open' }
  const plan: Plan = { floors: [{ ...f0, walls: [...f0.walls.filter(w => w.id < OWN), ...own], rooms: [...(foot ? [{ x: foot[0], y: foot[1], use: 'empty', own: true }] : []), ...f0.rooms.filter(r => !r.own)] }], stair: null }
  return { id: o.id + '#b', t: 'house', name: o.name, p: o.p, yaw: o.yaw, d: { style: 'field', seed: o.d.seed, lamps: true, dkind: o.d.ins ?? 'open', dturn: o.d.dturn, ...b, need: needOf(pit, o.d.w, o.d.l), ...(area ? (([a, c]) => ({ area, w: 2 * (a + WALL_T), l: 2 * (c + WALL_T), hw: o.d.w, hl: o.d.l }))(halfOf(area)) : { w: o.d.w, l: o.d.l }), fl: 1, roof: 'flat', use: 'empty', rooms: 0, stairs: false, chimney: false, shutters: false, damage: 0, plan, dset, cellar: pit ? { kind: pit.kind, rect: pit.rect, ...(pit.kind === 'hatch' ? { side: hatchSides(o.d).lad, look: o.d.bodlk } : {}) } : { kind: '', rect: null } } }
}
/** what is kept of a changed cellar */
export function keepCellar(d: Record<string, any>): Record<string, any> {
  const { w: _w, l: _l, fl: _f, cellar: _c, roof: _r, bays: _b, area: _a, need: _n, hw: _hw, hl: _hl, ...k } = d, F = d.plan?.floors?.[0] as PFloor | undefined
  if (F) { const at = F.walls.filter(w => w.id < OWN); k.plan = { floors: [{ ...F, walls: at, rooms: F.rooms.filter(r => !r.own) }], stair: null } } return k
}
/** where the ground has to be taken away: under the whole house, just inside its base */
export const digsOf = (l: Obj[]): Dig[] => l.filter(o => !o.hidden && bodOf(o)).map(o => ({ x: o.p[0], y: o.p[1], yaw: o.yaw, w: o.d.w + 4, l: o.d.l + 4 }))
/** a place for the hatch: near a corner, clear of walls, stairs and doors */
export function hatchRect(o: Obj, no: Rect[], x?: number, y?: number): Rect {
  const h = 27, W = o.d.w / 2 - WALL_T - h - 3, D = o.d.l / 2 - WALL_T - h - 3, R = (a: number, b: number): Rect => [a - h, b - h, a + h, b + h], lim = (v: number, m: number) => Math.round(Math.max(-m, Math.min(m, v)))
  if (x !== undefined && y !== undefined) return R(lim(x, W), lim(y, D)); let best: Rect | null = null, bd = 1e9
  for (let a = -W; a <= W + .1; a += Math.max(8, W / 12)) for (let b = -D; b <= D + .1; b += Math.max(8, D / 12)) { const r = R(Math.round(a), Math.round(b)); if (no.some(q => r[0] < q[2] + 6 && r[2] > q[0] - 6 && r[1] < q[3] + 6 && r[3] > q[1] - 6)) continue; const d = Math.hypot(a + W, b - D); if (d < bd) { bd = d; best = r } }
  return best ?? R(0, 0)
}
/** turned round the middle of the hatch by quarters */
const quarter = (r: Rect, n: number, l: Brush[]): Brush[] => { if (!n) return l; const x = (r[0] + r[2]) / 2, y = (r[1] + r[3]) / 2, a = new Xf(0, [-x, -y, 0]), b = new Xf(n * 90, [x, y, 0]); return l.map(q => q.moved(a).moved(b)) }
/** the ladder below a hatch: two strong rails with rungs. Without a turn it stands on the right and one climbs looking along +x */
export function rungs(r: Rect, side = 0, look = ''): Brush[] {
  const x = r[2] - 1, y = (r[1] + r[3]) / 2, m = look === 'iron' ? 'battleship/metal@grey' : 'normandy/trim/wood@trim_beam1', out = [/* wider than the rails and before them: whoever climbs beside the middle must not hang on a rail */ box(x - 4.6, y - 17, 0, x, y + 17, FLOOR_H, 'common/ladder')]
  for (const s of [-1, 1]) out.push(box(x - 3.6, y + s * 13 - 1.8, 0, x - .2, y + s * 13 + 1.8, FLOOR_H - 4, m)); for (let z = 9; z < FLOOR_H - 8; z += 12) out.push(box(x - 3, y - 11.2, z, x - .8, y + 11.2, z + 2.4, m)); return quarter(r, side, out)
}
/** the lid lies in the floor; its hinges are on the side away from the ladder */
export function lidOf(r: Rect, sh: string, /** the side of the hinges */ side = 2): { /** as it lies in the floor */ prims: Brush[]; /** with the hinges on the left, as the script turns it */ raw: Brush[]; turn: number; hinge: V3; mid: V3 } {
  const g = .4, m = 'industrial/metal@blackpipe', y = (r[1] + r[3]) / 2, b = box(r[0] + g, r[1] + g, -3, r[2] - g, r[3] - g, .6, { side: m, top: sh, bottom: sh }); b.fit = undefined; const h = (r[2] - r[0]) / 2, mx = (r[0] + r[2]) / 2, n = (side + 2) % 4, A = [[-1, 0], [0, -1], [1, 0], [0, 1]][n]
  const raw = [b, box(r[2] - 12, y - 7, .6, r[2] - 10, y + 7, 2.4, m), box(r[0] + 1, r[1] + 6, .6, r[0] + 4, r[1] + 14, 1.8, m), box(r[0] + 1, r[3] - 14, .6, r[0] + 4, r[3] - 6, 1.8, m)]; return { prims: quarter(r, n, raw), raw, turn: n * 90, hinge: [mx + A[0] * h, y + A[1] * h, 0], mid: [mx, y, 0] }
}
/** something with a hole in it: what is left of a rectangle */
export const around = (r: Rect, hole: Rect | null): Rect[] => tiles([r, ...(hole ? [hole] : [])], (x, y) => hole && x > hole[0] && x < hole[2] && y > hole[1] && y < hole[3] ? null : 'a').map(q => q.r)
/** the house with something changed in its cellar */
export const setCellar = (o: Obj, pit: Pit | null, d: Record<string, any>): Obj => ({ ...o, d: { ...o.d, base: keepCellar({ ...cellarOf(o, pit).d, ...d }) } })
export const CELLARNAME: L = ['Bodrum', 'Cellar']
