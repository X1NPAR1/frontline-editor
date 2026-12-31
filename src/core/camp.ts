/** Things for a camp that the game has no model for: flags on poles and walls, posters, signs, a watchtower, a sentry box, a road barrier.
 *  Everything looks along +x; what hangs on a wall has the wall at x = 0. */
import { T0, box, prism, Xf, type Brush, type Sides, type V3 } from './mapfile.ts'
import { POSTERS, SIGNS, isCloth } from './flags.ts'
import type { L, Obj } from './schema.ts'
const WOOD = 'normandy/trim/wood@trim_beam1', BOARD = 'normandy/floors/wood@barnboard1rd', DARK = 'russia/walls/wood@shackwall1', STRIPE = 'german/wood@guardpost1', TIN = 'normandy/roof/metal@tinroof_desat', STONE = 'normandy/floors/concrete@grayconc1', IRON = 'battleship/metal@grey', NODRAW = 'common/nodraw'
export interface Look { id: string; l: L; g: 'flag' | 'poster' | 'sign' | 'camp'; /** hangs on a wall: how wide and high */ wall?: [number, number]; /** what it is made with */ sh?: string; /** half its depth and width on the ground */ foot?: [number, number]; /** height of a pole or a deck */ h?: number }
const banner = (id: string, l: L, sh: string, w: number, h: number): Look => ({ id, l, g: 'flag', wall: [w, h], sh })
export const LOOKS: Look[] = [
  banner('reich', ['Uzun Nazi bayrağı (duvara)', 'Long Nazi banner (wall)'], 'fe/flag_reich', 64, 128), banner('war', ['Uzun savaş bayrağı (duvara)', 'Long war ensign (wall)'], 'fe/flag_war', 64, 128), banner('wide', ['Geniş savaş bayrağı (duvara)', 'Wide war ensign (wall)'], 'fe/flag_big', 128, 64),
  banner('torn', ['Yırtık savaş bayrağı (duvara)', 'Torn war ensign (wall)'], 'fe/flag_torn', 128, 64), banner('soviet', ['Sovyet bayrağı (duvara)', 'Soviet flag (wall)'], 'fe/flag_soviet', 96, 64),
  { id: 'pole', l: ['Direkte Alman bayrağı', 'German flag on a pole'], g: 'flag', sh: 'fe/flag_big', h: 288, foot: [10, 10] }, { id: 'polesoviet', l: ['Direkte Sovyet bayrağı', 'Soviet flag on a pole'], g: 'flag', sh: 'fe/flag_soviet', h: 288, foot: [10, 10] },
  { id: 'postreich', l: ['Direkte uzun Nazi bayrağı', 'Nazi banner on a post'], g: 'flag', sh: 'fe/flag_reich', h: 192, foot: [8, 8] }, { id: 'postwar', l: ['Direkte uzun savaş bayrağı', 'War banner on a post'], g: 'flag', sh: 'fe/flag_war', h: 192, foot: [8, 8] },
  ...POSTERS.map(([k, l]): Look => ({ id: 'p_' + k, l, g: 'poster', wall: [72, 72], sh: 'fe/poster_' + k })),
  ...SIGNS.map(([k, l, sh, w, h]): Look => ({ id: 's_' + k, l, g: 'sign', wall: [w, h], sh })),
  { id: 'tower', l: ['Nöbet kulesi (merdivenli)', 'Watchtower (with a ladder)'], g: 'camp', h: 200, foot: [64, 60] }, { id: 'sentry', l: ['Nöbetçi kulübesi', 'Sentry box'], g: 'camp', foot: [22, 24] },
  { id: 'bar', l: ['Yol bariyeri, kapalı', 'Road barrier, down'], g: 'camp', foot: [8, 90] }, { id: 'barup', l: ['Yol bariyeri, açık', 'Road barrier, up'], g: 'camp', foot: [8, 20] }, { id: 'post', l: ['Çizgili direk', 'Striped post'], g: 'camp', foot: [5, 5] },
]
export const lookOf = (d: Record<string, any>): Look => LOOKS.find(q => q.id === d.look) ?? LOOKS[0]
const size = (d: Record<string, any>) => Math.max(.4, Math.min(3, (Number(d.sz) || 100) / 100))
/** hangs on a wall, unless it was given posts of its own */
export const onWall = (d: Record<string, any>): boolean => { const q = lookOf(d); return !!q.wall && !(q.g === 'sign' && d.stand === 'y') }
/** width and height of what hangs */
export const hangSize = (d: Record<string, any>): [number, number] => { const w = lookOf(d).wall ?? [40, 40], k = size(d); return [w[0] * k, w[1] * k] }
export const topOf = (d: Record<string, any>): number => { const q = lookOf(d); return q.wall ? hangSize(d)[1] + (onWall(d) ? 0 : 60) : q.id === 'tower' ? (Number(d.h) || q.h!) + 130 : q.h ? Number(d.h) || q.h : 110 }
const oct = (r: number, x = 0, y = 0): [number, number][] => Array.from({ length: 8 }, (_, i) => [x + Math.cos((i + .5) * Math.PI / 4) * r, y + Math.sin((i + .5) * Math.PI / 4) * r])
/** one picture on the side that looks along +x; the other sides are not drawn */
export function sheet(x: number, y0: number, z0: number, y1: number, z1: number, sh: string, thick = .4): Brush {
  const side: Sides = isCloth(sh) ? { side: NODRAW, ends: [NODRAW, sh, NODRAW, NODRAW], top: NODRAW, bottom: NODRAW } : { side: WOOD, ends: [WOOD, sh, WOOD, WOOD], top: WOOD, bottom: WOOD }, b = box(x, y0, z0, x + thick, y1, z1, side); b.fit = [y1 - y0, z1 - z0]
  for (const f of b.faces) if (f.sh !== sh) f.t = T0(); return b
}
/** a flag in the wind: some pieces that stand a little aslant to each other */
function wave(sh: string, y: number, z0: number, w: number, h: number): Brush[] {
  const n = 6, out: Brush[] = [], at = (i: number) => Math.sin(i / n * Math.PI * 2) * w * .045 * Math.min(1, i / 2)
  for (let i = 0; i < n; i++) { const a: V3 = [at(i), y + w * i / n, 0], c: V3 = [at(i + 1), y + w * (i + 1) / n, 0], l = Math.hypot(c[0] - a[0], c[1] - a[1]), b = sheet(0, 0, z0, l, z0 + h, sh, .3); for (const f of b.faces) if (f.sh === sh) f.crop = [i / n, (i + 1) / n, 0, 1]; out.push(b.moved(new Xf(-Math.atan2(c[0] - a[0], c[1] - a[1]) * 180 / Math.PI, a))) }
  return out
}
export function campPrims(o: Pick<Obj, 'd'>, shown = false): Brush[] {
  const q = lookOf(o.d), k = size(o.d), out: Brush[] = [], B = (a: number, b: number, c: number, d: number, e: number, f: number, m: Sides) => { const r = box(a, b, c, d, e, f, m); out.push(r); return r }
  if (q.wall) {
    const [w, h] = hangSize(o.d), y = w / 2
    if (!onWall(o.d)) { const z = 58; for (const e of [-1, 1]) B(-2.5, e * y * .72 - 2, -20, .5, e * y * .72 + 2, z + h - 2, WOOD); B(.5, -y, z, 1.5, y, z + h, WOOD); out.push(sheet(1.5, -y, z, y, z + h, q.sh!)); return out }
    if (q.g === 'flag') { B(.6, -y - 3, h - 2.5, 3.1, y + 3, h, WOOD); out.push(sheet(1.4, -y, 0, y, h - 1, q.sh!)); return out }
    out.push(sheet(.3, -y, 0, y, h, q.sh!, isCloth(q.sh!) ? .3 : 1)); return out
  }
  if (q.g === 'flag') {
    const h = Number(o.d.h) || q.h!; if (q.id.startsWith('post')) { const w = 48 * k, l = Math.min(96 * k, h - 40); out.push(prism(oct(2.6), -24, h, WOOD)); B(-7, -7, -20, 7, 7, 8, STONE); B(3, -w / 2 - 3, h - 12, 5.4, w / 2 + 3, h - 9.6, WOOD); B(-1, -1, h - 12, 3, 1, h - 9.6, WOOD); out.push(sheet(4, -w / 2, h - 11 - l, w / 2, h - 11, q.sh!)); return out }
    const w = (q.id === 'polesoviet' ? 84 : 112) * k, l = 56 * k; out.push(prism(oct(3.2), -24, h, WOOD), prism(oct(5), h, h + 5, IRON), prism(oct(10), -20, 10, STONE), ...wave(q.sh!, 3.4, h - 8 - l, w, l)); return out
  }
  if (q.id === 'post') { const b = B(-4, -4, -20, 4, 4, 48, STRIPE); void b; return out }
  if (q.id === 'sentry') {
    B(-22, -24, 0, 22, 24, 4, BOARD); B(-22, -24, 4, -19, 24, 92, DARK); for (const e of [-1, 1]) B(-19, e > 0 ? 21 : -24, 4, 22, e > 0 ? 24 : -21, 92, DARK); B(19, -21, 80, 22, 21, 92, DARK); for (const e of [-1, 1]) { const b = B(22, e > 0 ? 18 : -24, 0, 23.5, e > 0 ? 24 : -18, 92, STRIPE); b.fit = [6, 92]; for (const f of b.faces) f.crop = [0, .5, 0, 3] }
    out.push(prism([[-30, -30], [30, -30], [30, 30], [-30, 30]], 92, [94, 94, 100, 100].map((_, i) => i === 1 || i === 2 ? 95 : 104), TIN)); return out
  }
  if (q.id === 'bar' || q.id === 'barup') {
    const w = 176 * k; B(-6, -w / 2 - 12, -20, 6, -w / 2, 40, STRIPE); if (q.id === 'bar') { B(-6, w / 2, -20, 6, w / 2 + 8, 34, STRIPE); const n = Math.round(w / 32); for (let i = 0; i < n; i++) { const b = B(-2.5, -w / 2 + w * i / n, 34, 2.5, -w / 2 + w * (i + 1) / n, 39, 'german/wood@minefield_gap'); b.fit = [w / n, 5]; } B(-5, -w / 2 - 36, 30, 5, -w / 2 - 14, 43, IRON); B(-2.5, -w / 2 - 16, 34, 2.5, -w / 2, 39, WOOD) }
    else { const n = Math.round(w / 32), t = new Xf(0, [0, -w / 2 - 6, 40], 0); for (let i = 0; i < n; i++) { const b = box(6, -2.5, w * i / n - 6, 11, 2.5, w * (i + 1) / n - 6, 'german/wood@minefield_gap'); out.push(b.moved(t)) } B(4, -w / 2 - 13, 12, 13, -w / 2 + 1, 32, IRON) }
    return out
  }
  // the watchtower: four posts, a deck with a rail, a roof, and a ladder on the back
  const H = Number(o.d.h) || q.h!, R = 52, P = 4
  for (const x of [-1, 1]) for (const y of [-1, 1]) { B(x * (R - 6) - P, y * (R - 6) - P, -24, x * (R - 6) + P, y * (R - 6) + P, H + 92, WOOD); B(x * (R - 6) - 8, y * (R - 6) - 8, -20, x * (R - 6) + 8, y * (R - 6) + 8, 6, STONE) }
  for (const e of [-1, 1]) { B(-R, e * (R - 6) - 3, H - 14, R, e * (R - 6) + 3, H - 6, WOOD); for (const z of [H * .34, H * .68]) { B(-R + 10, e * (R - 6) - 2, z, R - 10, e * (R - 6) + 2, z + 6, WOOD); B(e * (R - 6) - 2, -R + 10, z, e * (R - 6) + 2, R - 10, z + 6, WOOD) } }
  B(-R - 4, -R - 4, H - 6, R + 4, R + 4, H, BOARD)
  // boards round the deck, with a gap where the ladder comes up
  for (const [a, b, c, d] of [[-R, -R, R, -R + 3], [-R, R - 3, R, R], [R - 3, -R + 3, R, R - 3], [-R, -R + 3, -R + 3, -20], [-R, 20, -R + 3, R - 3]]) B(a, b, H, c, d, H + 40, DARK)
  out.push(prism([[-R - 14, -R - 14], [0, -R - 14], [0, R + 14], [-R - 14, R + 14]], H + 90, [H + 92, H + 122, H + 122, H + 92], TIN), prism([[0, -R - 14], [R + 14, -R - 14], [R + 14, R + 14], [0, R + 14]], H + 90, [H + 122, H + 92, H + 92, H + 122], TIN))
  const lx = -R - 9, x = new Xf(0, [lx, 0, 0]); for (const b of ladder(H, shown)) out.push(b.moved(x)); return out
}
/** a man climbs on its brush, and steps onto the deck */
const ladder = (h: number, shown: boolean): Brush[] => { const out = [/* wider than the rails and before them: a player who touches a rail first cannot climb */ shown ? box(-1, -10, 0, 1, 10, h, 'common/caulk') : box(-2.5, -14, 0, 2.5, 14, h, 'common/ladder')]; for (const s of [-1, 1]) out.push(box(-1.5, s * 10 - 1.5, -10, 1.5, s * 10 + 1.5, h + 5, WOOD)); for (let z = 10; z < h; z += 14) out.push(box(-1, -9, z, 1, 9, z + 2, WOOD)); return out }
/** the box it takes, from back to front and from side to side */
export const campBox = (d: Record<string, any>): [number, number, number, number] => { const q = lookOf(d), k = size(d); if (q.wall) { const y = hangSize(d)[0] / 2; return [-3, -y, 6, y] } if (q.id === 'pole' || q.id === 'polesoviet') return [-10, -10, 10, (q.id === 'pole' ? 112 : 84) * k + 6]; if (q.id === 'bar') return [-8, -88 * k - 36, 8, 88 * k + 8]; const f = q.foot ?? [20, 20]; return [-f[0], -f[1], f[0], f[1]] }
