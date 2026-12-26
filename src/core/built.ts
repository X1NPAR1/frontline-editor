/** Furniture the game has no model for: put together from a few blocks. Like the models it looks along +x with its back to -x. */
import { box, convex, type Brush, type V3 } from './mapfile.ts'
import type { Placed } from './world.ts'
/** x, y, z from and to, picture; `true`: the picture is stretched over it once */
type Block = [number, number, number, number, number, number, string, boolean?]
/** a lying barrel: x from and to, middle y and z, radius */
interface Cask { cask: [number, number, number, number, number]; sh: string; end: string }
type Part = Block | Cask
const W = 'normandy/floors/wood@barnboard1', TOP = 'denmark/trim/wood@hotel_desktop', SIDE = 'denmark/trim/wood@hotel_deskside', RIM = 'denmark/trim/wood@hoteldesk_toptrim', DARK = 'normandy/trim/wood@molding_drk1'
const GREY = 'industrial/metal@flatgrey', IRON = 'battleship/metal@grey', WHITE = 'battleship/metal@wall_white1', BLACK = 'common/blackish', BROWN = 'global_use/cloth@gencarpet_brwn', RED = 'global_use/cloth@gencarpet_red', HAY = 'normandy/ground/wood@hay_pile', BRICK = 'normandy/walls/brick@redbrick1'
/** stands for the wood of the house */
const BOARD = '*'
const legs = (x0: number, x1: number, y: number, h: number, sh: string, d = 3): Block[] => [x0, x1 - d].flatMap(x => [-y, y - d].map((q): Block => [x, q, 0, x + d, q + d, h, sh]))
const cot = (sheet: string, blanket: string, frame: string): Part[] => [[-40, -17, 0, -38, 17, 38, frame], [38, -17, 0, 40, 17, 28, frame], [-38, -16, 10, 38, 16, 13, frame], [-38, -15.5, 13, 38, 15.5, 19, sheet], [-14, -16.5, 13, 37.5, 16.5, 20, blanket], [-36, -11, 19, -23, 11, 22.5, WHITE]]
/** shelves of the given heights between two sides */
const shelves = (d: number, y: number, h: number, at: number[], sh: string, more: Part[] = []): Part[] => [[-d, -y, 0, d, 2 - y, h, sh], [-d, y - 2, 0, d, y, h, sh], ...at.map((z): Block => [-d, 2 - y, z, d, y - 2, z + 2, sh]), ...more]
const goods = (z: number, l: [number, number, number][], sh: string[]): Block[] => l.map(([a, b, h], i) => [-7 + i % 2, a, z, 7 - i % 2, b, z + h, sh[i % sh.length]])
const BOXES = ['crates/wood@tancrate1a_np', 'crates/wood@greencrate1a_np', 'crates/wood@cratepile1a_np']
const BOOKS = [BROWN, SIDE, GREY]

export const BUILT: Record<string, Part[]> = {
  counter: [[-8, -62, 0, 8, 62, 39, BOARD], [-10, -62, 39, 10, 62, 42, BOARD]],
  reception: [[-12, -62, 0, 10, 62, 38, SIDE], [-14, -64, 38, 14, 64, 42, TOP], [10, -62, 0, 11, 62, 5, DARK]],
  plank: [[0, -40, 18, 17, 40, 20, W], [1, -38, 0, 16, -36, 18, W], [1, 36, 0, 16, 38, 18, W], [1, -36, 5, 16, 36, 7, W]],
  bucket: [{ cask: [-6, 6, 0, 6, 6], sh: IRON, end: IRON }],
  cot: cot(WHITE, BROWN, IRON), cotwhite: cot(WHITE, WHITE, IRON),
  childbed: [[-34, -16, 0, -32, 16, 34, W], [32, -16, 0, 34, 16, 24, W], [-32, -16, 8, 32, -14, 18, W], [-32, 14, 8, 32, 16, 18, W], [-32, -14, 10, 32, 14, 17, WHITE], [-10, -14, 17, 31.5, 14, 18.5, RED], [-30, -9, 17, -19, 9, 20, WHITE]],
  schooldesk: [[4, -24, 27, 22, 24, 30, W], [20, -23, 8, 21.5, 23, 27, W], [6, -23, 0, 18, -21, 27, DARK], [6, 21, 0, 18, 23, 27, DARK], [-20, -24, 15, -8, 24, 17, W], [-22, -24, 24, -20, 24, 33, W], [-21, -23, 0, -9, -21, 15, DARK], [-21, 21, 0, -9, 23, 15, DARK], [-22, -23, 15, -20, -21, 24, DARK], [-22, 21, 15, -20, 23, 24, DARK]],
  blackboard: [[0, -50, 36, 1.6, 50, 88, DARK], [1.6, -47, 39, 2.2, 47, 85, BLACK], [1.6, -47, 36, 5, 47, 37.5, DARK]],
  noticeboard: [[0, -31, 0, 1, 31, 42, DARK], [1, -29, 2, 1.5, 29, 40, 'global_use/wood@corkboard'], [1.5, -22, 22, 1.8, -10, 36, WHITE], [1.5, -5, 14, 1.8, 7, 30, WHITE], [1.5, 13, 20, 1.8, 24, 35, WHITE]],
  filecab: [[-12, -10, 0, 11.4, 10, 52, GREY], ...[2, 14.5, 27, 39.5].flatMap((z): Block[] => [[11.4, -9, z, 12, 9, z + 11.5, IRON], [12, -3, z + 7, 12.8, 3, z + 8.5, DARK]])],
  locker: [[-10, -12, 0, 9.4, 12, 72, GREY], [9.4, -11, 3, 10, -.4, 70, IRON], [9.4, .4, 3, 10, 11, 70, IRON]],
  rack: shelves(9, 38, 80, [6, 30, 54, 78], BOARD, [...goods(8, [[-34, -12, 15], [-9, 10, 12], [13, 34, 17]], BOXES), ...goods(32, [[-32, -6, 12], [2, 20, 15]], BOXES), ...goods(56, [[-20, 2, 11], [8, 32, 14]], BOXES)]),
  files: shelves(8, 38, 86, [3, 24, 45, 66, 84], BOARD, [5, 26, 47, 68].flatMap((z, k) => goods(z, k % 2 ? [[-35, -15, 14], [-14, 9, 13], [11, 34, 14]] : [[-34, -4, 13], [-2, 14, 15], [18, 35, 13]], BOOKS))),
  winerack: [...shelves(8, 40, 74, [4, 21, 38, 55, 72], W), ...[6, 23, 40, 57].flatMap((z, k) => [-30, -15, 0, 15, 30].filter((_, i) => (i + k) % 4 !== 3).map((y): Cask => ({ cask: [-6, 7, y, z + 5, 4.5], sh: 'global_use/metal@barrel_olivedrab', end: BLACK })))],
  cask: [{ cask: [-24, 24, 0, 22, 17], sh: W, end: DARK }, { cask: [-17, -14, 0, 22, 17.6], sh: IRON, end: IRON }, { cask: [14, 17, 0, 22, 17.6], sh: IRON, end: IRON }, [-16, -14, 0, -10, 14, 9, W], [10, -14, 0, 16, 14, 9, W]],
  pigeonholes: [[-7, -42, 0, 7, 42, 30, SIDE], [-7, -42, 30, -6, 42, 82, W], ...[-42, -28.4, -14.8, -1, 12.8, 26.4, 40].map((y): Block => [-6, y, 30, 6, y + 2, 82, W]), ...[43, 56, 69, 82].map((z): Block => [-6, -42, z, 6, 42, z + 1.2, W]), ...([[-24, 30], [3, 30], [17, 43], [-38, 44], [-10, 57], [30, 57], [-24, 70], [4, 70]] as const).map(([y, z]): Block => [-5, y, z + 1.2, 5, y + 8, z + 5, WHITE])],
  gunrack: [[-8, -40, 0, 8, 40, 5, BOARD], [-8, -40, 5, -6, 40, 58, BOARD], [-6, -40, 34, 0, 40, 37, DARK], [-8, -42, 0, 6, -40, 60, BOARD], [-8, 40, 0, 6, 42, 60, BOARD]],
  messtable: [[-14, -62, 28, 14, 62, 30.5, W], [-11, -52, 0, 11, -49, 28, W], [-11, 49, 0, 11, 52, 28, W], ...[-34, 23].flatMap((x): Block[] => [[x, -60, 15, x + 11, 60, 17, W], [x + 1, -50, 0, x + 10, -47, 15, W], [x + 1, 47, 0, x + 10, 50, 15, W]])],
  conftable: [[-34, -78, 28, 34, 78, 31, TOP], [-32, -76, 25, 32, 76, 28, SIDE], [-16, -54, 0, 16, -46, 25, DARK], [-16, 46, 0, 16, 54, 25, DARK]],
  bench: [[-8, -36, 15, 8, 36, 17.5, W], [-6, -30, 0, 6, -27, 15, W], [-6, 27, 0, 6, 30, 15, W]],
  pew: [[-6, -44, 15, 10, 44, 17.5, W], [-9, -44, 12, -6, 44, 38, W], [-8, -44, 0, 9, -41, 15, W], [-8, 41, 0, 9, 44, 15, W]],
  optable: [[-37, -14, 31, 37, 14, 35, WHITE], [-37, -11, 35, -24, 11, 37.5, WHITE], [-6, -6, 3, 6, 6, 31, IRON], [-20, -11, 0, 20, 11, 3, IRON]],
  trolley: [...legs(-10, 10, 15, 32, IRON, 1.5), [-10, -15, 32, 10, 15, 33.5, WHITE], [-10, -15, 11, 10, 15, 12, WHITE]],
  screen: [[-1.5, -38, 0, 1.5, -36, 68, IRON], [-1.5, 36, 0, 1.5, 38, 68, IRON], [-1.5, -13, 0, 1.5, -11, 68, IRON], [-1.5, 11, 0, 1.5, 13, 68, IRON], [-.6, -36, 10, .6, -13, 66, WHITE], [-.6, -11, 10, .6, 11, 66, WHITE], [-.6, 13, 10, .6, 36, 66, WHITE]],
  medcab: [[-9, -18, 0, 7.6, 18, 72, WHITE], [7.6, -17, 4, 8.4, -.5, 30, IRON], [7.6, .5, 4, 8.4, 17, 30, IRON], [7.6, -17, 33, 8.4, -.5, 70, 'global_use/glass@windowmultipaned', true], [7.6, .5, 33, 8.4, 17, 70, 'global_use/glass@windowmultipaned', true], [8.4, -3.5, 48, 9, -1.5, 54, BLACK]],
  labbench: [[-15, -56, 33, 15, 56, 36, WHITE], [-12, -54, 0, 12, -30, 33, W], [-12, 30, 0, 12, 54, 33, W]],
  partition: [[-32, -1.2, 9, 32, 1.2, 76, WHITE], [-32, -1.5, 0, -30, 1.5, 9, IRON], [30, -1.5, 0, 32, 1.5, 80, IRON]],
  clothesline: [[-1.5, -52, 0, 1.5, -49, 78, W], [-1.5, 49, 0, 1.5, 52, 78, W], [-10, -52, 0, 10, -49, 3, W], [-10, 49, 0, 10, 52, 3, W], [-.3, -49, 74, .3, 49, 74.6, BLACK], [-.6, -44, 34, .6, -12, 75, WHITE], [-.6, -7, 42, .6, 17, 75, WHITE], [-.6, 22, 38, .6, 44, 75, BROWN]],
  cage: [[0, -46, 94, 86, 46, 97, IRON], ...[0, 48].flatMap((z): Block[] => [[0, -46, z, 84, -44, z + 2, IRON], [0, 44, z, 84, 46, z + 2, IRON]]), ...[14, 28, 42, 56, 70].flatMap((x): Block[] => [-46, 44].map((y): Block => [x, y, 2, x + 1.5, y + 2, 94, IRON])), ...[-46, -36, -27, -18, 18, 27, 36, 44].map((y): Block => [84, y, 0, 86, y + 2, 94, IRON]), [84, -44, 48, 86, -16, 50, IRON], [84, 18, 48, 86, 44, 50, IRON], [84, -16, 78, 86, 18, 80, IRON]],
  stage: [[0, -84, 0, 40, 84, 8, W], [0, -74, 30, 1, 74, 112, WHITE], [1, -84, 8, 5, -66, 118, RED], [1, 66, 8, 5, 84, 118, RED], [1, -84, 112, 6, 84, 124, RED]],
  lectern: [[-9, -13, 0, 7, 13, 40, SIDE], [-12, -15, 40, 10, 15, 43, TOP]],
  switchboard: [[0, -33, 0, 11, 33, 84, IRON], [11, -31, 30, 11.6, 0, 80, 'industrial/metal@electricpanel3', true], [11, 0, 30, 11.6, 31, 80, 'industrial/metal@electricpanel4', true], [11, -31, 4, 11.5, 31, 26, GREY]],
  generator: [[-32, -17, 0, 32, 17, 6, IRON], [-28, -13, 6, 6, 13, 34, 'industrial/metal@rivitpanels1'], { cask: [6, 28, 0, 20, 13], sh: GREY, end: IRON }, [-20, -4, 34, -14, 2, 46, 'industrial/metal@blackpipe'], [-8, -8, 34, 2, 8, 38, IRON]],
  haybale: [[-12, -21, 0, 12, 21, 18, HAY]],
  manger: [[-13, -46, 0, 13, -43, 28, W], [-13, 43, 0, 13, 46, 28, W], [-13, -43, 10, -11, 43, 28, W], [11, -43, 10, 13, 43, 24, W], [-11, -43, 10, 11, 43, 12, W], [-11, -43, 12, 11, 43, 23, HAY]],
  stallside: [[-42, -2, 0, -38, 2, 54, W], [38, -2, 0, 42, 2, 54, W], [-38, -1, 8, 38, 1, 22, W], [-38, -1, 27, 38, 1, 40, W]],
  fireplace: [[0, -34, 0, 14, -20, 44, BRICK], [0, 20, 0, 14, 34, 44, BRICK], [0, -20, 32, 14, 20, 44, BRICK], [0, -20, 0, 1.5, 20, 32, BLACK], [0, -37, 44, 18, 37, 48, DARK], [0, -34, 0, 24, 34, 2, BRICK], { cask: [5, 9, -4, 6, 3.4], sh: W, end: W }, [0, -24, 48, 9, 24, 124, BRICK]],
  piano: [[-13, -30, 0, 2, 30, 50, DARK], [2, -30, 24, 13, 30, 28, DARK], [3, -27, 28, 11, 27, 28.6, WHITE], [2, -30, 0, 11, -27, 24, DARK], [2, 27, 0, 11, 30, 24, DARK]],
  workdesk: [[-15, -34, 27, 15, 34, 30, TOP], [-13, -32, 0, 13, -14, 27, SIDE], [-13, 14, 0, 13, 32, 27, SIDE], [12, -14, 8, 13, 14, 27, SIDE]],
}
const spans = (l: Part[]): number[] => l.reduce((r, p) => { const b = Array.isArray(p) ? p : (([a, b, y, z, q]) => [a, y - q, z - q, b, y + q, z + q])(p.cask); return [Math.min(r[0], b[0] as number), Math.min(r[1], b[1] as number), Math.max(r[2], b[3] as number), Math.max(r[3], b[4] as number), Math.max(r[4], b[5] as number)] }, [9e9, 9e9, -9e9, -9e9, 0])
/** back, front, half width, height, like the models have it */
export const BUILTSIZE: Record<string, [number, number, number, number]> = Object.fromEntries(Object.entries(BUILT).map(([k, l]) => { const b = spans(l); return [k, [b[0], b[2], Math.max(-b[1], b[3]), b[4]]] }))
/** the blocks of one piece; it stands square, turned by quarters */
export function builtBrushes(p: Pick<Placed, 'model' | 'p' | 'ang'>, board: string): Brush[] {
  const k = ((Math.round(p.ang[1] / 90) % 4) + 4) % 4, [X, Y, Z] = p.p, at = (x: number, y: number): [number, number] => k === 0 ? [X + x, Y + y] : k === 1 ? [X - y, Y + x] : k === 2 ? [X - x, Y - y] : [X + y, Y - x]
  return (BUILT[p.model] ?? []).map(q => {
    if (Array.isArray(q)) { const a = at(q[0], q[1]), b = at(q[3], q[4]), o = box(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Z + q[2], Math.max(a[0], b[0]), Math.max(a[1], b[1]), Z + q[5], q[6] === BOARD ? board : q[6]); if (q[7]) o.fit = [q[4] - q[1], q[5] - q[2]]; return o }
    const [a0, a1, y, z, r] = q.cask, m = at(0, y), e = at(a0, y), g = at(a1, y), ax = k % 2, lo = Math.min(e[ax], g[ax]), hi = Math.max(e[ax], g[ax]), pt = (i: number, a: number): V3 => { const w = (i + .5) * Math.PI / 4, u = Math.cos(w) * r, v = Math.sin(w) * r; return ax ? [m[0] + v, a, Z + z + u] : [a, m[1] + u, Z + z + v] }, N = [0, 1, 2, 3, 4, 5, 6, 7]
    return convex([{ v: N.map(i => pt(i, hi)), sh: q.end }, { v: [...N].reverse().map(i => pt(i, lo)), sh: q.end }, ...N.map(i => ({ v: [pt(i, lo), pt(i + 1, lo), pt(i + 1, hi), pt(i, hi)], sh: q.sh }))])
  })
}
