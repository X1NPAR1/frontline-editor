/** The inside of a house drawn by hand: inner walls with doorways, rooms, stairs and furniture.
 *  Everything is kept in the coordinates of the main building (centre 0,0), so it moves and is saved with the house. */
import type { L } from './schema.ts'
import { insideOf } from './cellarshape.ts'
import { RUGNAMES } from './rugs.ts'

/** a hole in an inner wall; `n` never changes, the door settings of the house are found with it. `win` is a hatch nobody walks through */
export interface Hole { n: number; at: number; w: number; k: 'way' | 'win'; /** the room behind is not made: a locked door is seen here all the same */ fake?: boolean }
/** runs along x or along y, `c` is where it stands on the other axis */
export interface PWall { id: number; dir: 'x' | 'y'; c: number; a: number; b: number; holes: Hole[]; /** beside the way down into a cellar: made by the program, its number does not count */ own?: boolean; /** pictures of its two sides: towards smaller and towards larger x or y */ skin?: [string, string]; /** never kept: doorways that lead into a room that is not made, `e` is the side one can stand on, 0 none */ blind?: { h: Hole; e: -1 | 0 | 1 }[] }
/** settings of the room this point lies in */
export interface PRoom { x: number; y: number; use?: string; wall?: string; floor?: string; ceil?: string; /** panelling along the walls: a texture, or `none` */ dado?: string; lamp?: boolean; /** the stairwell of a cellar: made by the program */ own?: boolean; /** what it was before its furniture was taken over by hand */ was?: string; /** nothing is made inside: no floor to stand on, no lamp, no way in; from everywhere else it looks like a closed room */ shut?: boolean; /** the user gave the room a name of its own */ name?: string }
/** `w`, `l`, `h`, `sh`: a board or rug instead of a model */
export interface PItem { id: number; m: string; x: number; y: number; z: number; yaw: number; w?: number; l?: number; h?: number; sh?: string; tilt?: number; /** a raised floor: how wide its steps are, at which end of the front, and whether a railing stands on its edge */ sw?: number; sa?: 'l' | 'm' | 'r' | 'b'; rail?: boolean; /** false: a high one without its steps */ st?: boolean; /** put into another position by hand: higher than the floor, turned onto its side; `seat`: it lies on the stairs and follows them */ lay?: boolean; up?: number; roll?: number; seat?: boolean }
export interface PFloor { walls: PWall[]; rooms: PRoom[]; items: PItem[] }
/** stands along the outer wall `s` (0 front, 1 right, 2 back, 3 left), begins at `a` */
export interface PStair { s: number; a: number; flip?: boolean; /** depth of one step */ run?: number; /** how wide the steps are */ w?: number; /** how far from the outer wall they stand */ off?: number; /** straight, back again over a landing, or round a corner */ shape?: 'u' | 'l'; /** walls right beside them, as seen by who climbs up */ wl?: boolean; wr?: boolean; wb?: boolean }
export interface Plan { floors: PFloor[]; stair: PStair | null }

/** half the thickness of an inner wall, height of a doorway, depth of the stairs */
export const HALF = 4, WAY_H = 104, STAIR_D = 52, GRID = 8, MINWALL = 32
export const emptyFloor = (): PFloor => ({ walls: [], rooms: [], items: [] })
export const nextNo = (p: Plan): number => 1 + Math.max(0, ...p.floors.flatMap(f => [...f.walls.filter(w => !w.own).flatMap(w => [w.id, ...w.holes.map(h => h.n)]), ...f.items.map(i => i.id)]))
export const snap = (v: number, g = GRID) => Math.round(v / g) * g

export type Rect = [number, number, number, number]
export interface Strip { x0: number; y0: number; x1: number; y1: number; dir: 'x' | 'y'; c: number; a: number; b: number; wall: PWall }
export interface Region { i: number; cells: Rect[]; area: number; set: PRoom; /** the biggest clear rectangle, without the stairs */ best: Rect }
export interface Floor { walls: PWall[]; strips: Strip[]; regions: Region[]; items: PItem[]; at(x: number, y: number): Region | null }

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
/** walls inside the house as it is now: ends near the outer wall touch it, pieces in one line become one */
export function tidyWalls(l: PWall[], iw: number, il: number): PWall[] {
  const out: PWall[] = []
  for (const w of l) {
    const i = w.dir === 'x' ? iw : il, k = w.dir === 'x' ? il : iw; if (Math.abs(w.c) > k - 20) continue
    let a = clamp(Math.min(w.a, w.b), -i, i), b = clamp(Math.max(w.a, w.b), -i, i); if (a < -i + 14) a = -i; if (b > i - 14) b = i; if (b - a < MINWALL) continue
    const same = out.find(q => q.dir === w.dir && Math.abs(q.c - w.c) < 2 * HALF && q.a <= b && q.b >= a)
    if (same) { same.a = Math.min(same.a, a); same.b = Math.max(same.b, b); same.holes = [...same.holes, ...w.holes]; if (!same.skin && w.skin) same.skin = w.skin } else out.push({ ...w, a, b, holes: [...w.holes] })
  }
  for (const w of out) { const H: Hole[] = []; for (const h of [...w.holes].sort((p, q) => p.at - q.at)) { const s = Math.min(h.w, w.b - w.a - 16); if (s < 40) continue; const at = clamp(h.at, w.a + 8 + s / 2, w.b - 8 - s / 2); if (H.some(q => Math.abs(q.at - at) < (q.w + s) / 2 + 8)) continue; H.push({ ...h, at, w: s }) } w.holes = H }
  return out
}
/** how the walls meet: one runs through, the other one ends at its side */
export function strips(W: PWall[]): Strip[] {
  const X = W.filter(w => w.dir === 'x'), out: Strip[] = [], Y = W.filter(w => w.dir === 'y').map(w => {
    let { a, b } = w; for (const h of X) { if (h.a - HALF > w.c || h.b + HALF < w.c) continue; const through = h.a < w.c - HALF && h.b > w.c + HALF; if (Math.abs(a - h.c) <= 8) a = through ? h.c + HALF : h.c - HALF; else if (Math.abs(b - h.c) <= 8) b = through ? h.c - HALF : h.c + HALF } return { ...w, a, b, wall: w } })
  for (const w of Y) out.push({ dir: 'y', c: w.c, a: w.a, b: w.b, x0: w.c - HALF, x1: w.c + HALF, y0: w.a, y1: w.b, wall: w.wall })
  for (const w of X) {
    let P: [number, number][] = [[w.a, w.b]]; for (const v of Y) if (v.a < w.c + HALF - .1 && v.b > w.c - HALF + .1) P = P.flatMap(([a, b]): [number, number][] => v.c < a - HALF || v.c > b + HALF ? [[a, b]] : [[a, v.c - HALF], [v.c + HALF, b]].filter(q => q[1] - q[0] > .5) as [number, number][])
    for (const [a, b] of P) out.push({ dir: 'x', c: w.c, a, b, x0: a, x1: b, y0: w.c - HALF, y1: w.c + HALF, wall: w })
  }
  return out
}
const uniq = (l: number[]) => l.sort((a, b) => a - b).filter((v, i) => !i || v - l[i - 1] > .05)
/** only what of the walls stands inside the outline of a cellar */
function clipped(S: Strip[], P: Rect[]): Strip[] {
  return S.flatMap(s => { const k = s.dir === 'x' ? 0 : 1, cut = uniq([s.a, s.b, ...P.flatMap(r => [r[k], r[k + 2]]).filter(v => v > s.a && v < s.b)]), out: Strip[] = []
    for (let i = 0; i + 1 < cut.length; i++) { const m = (cut[i] + cut[i + 1]) / 2; if (!(k ? insideOf(P, s.c, m) : insideOf(P, m, s.c))) continue; const t = out.at(-1); if (t && t.b === cut[i]) t.b = cut[i + 1]; else out.push({ ...s, a: cut[i], b: cut[i + 1] }) }
    return out.map(q => k ? { ...q, y0: q.a, y1: q.b } : { ...q, x0: q.a, x1: q.b }) })
}
/** the walls and rooms of one storey; `keep` is where the stairs are: a room may hold them, its furniture may not stand there */
export function layFloor(f: PFloor | undefined, iw: number, il: number, keep: Rect | null = null, /** the outline of a cellar */ P: Rect[] | null = null): Floor {
  const walls = tidyWalls(f?.walls ?? [], iw, il), S = P ? clipped(strips(walls), P) : strips(walls), k = keep, xs = uniq([-iw, iw, ...(P ?? []).flatMap(r => [r[0], r[2]]), ...S.flatMap(s => [s.x0, s.x1]), ...(k ? [k[0], k[2]] : [])].map(v => clamp(v, -iw, iw))), ys = uniq([-il, il, ...(P ?? []).flatMap(r => [r[1], r[3]]), ...S.flatMap(s => [s.y0, s.y1]), ...(k ? [k[1], k[3]] : [])].map(v => clamp(v, -il, il)))
  const nx = xs.length - 1, ny = ys.length - 1, id = new Int32Array(nx * ny).fill(-1), mid = (l: number[], i: number) => (l[i] + l[i + 1]) / 2
  const solid = (x: number, y: number) => !!P && !insideOf(P, x, y) || S.some(s => x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1)
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (solid(mid(xs, i), mid(ys, j))) id[j * nx + i] = -2
  const regions: Region[] = []
  for (let c = 0; c < id.length; c++) { if (id[c] !== -1) continue; const n = regions.length, Q = [c]; id[c] = n; for (const q of Q) { const i = q % nx; for (const [d, ok] of [[1, i < nx - 1], [-1, i > 0], [nx, true], [-nx, true]] as [number, boolean][]) { const m = q + d; if (ok && m >= 0 && m < id.length && id[m] === -1) { id[m] = n; Q.push(m) } } }
    const cells = Q.map((q): Rect => [xs[q % nx], ys[Math.floor(q / nx)], xs[q % nx + 1], ys[Math.floor(q / nx) + 1]]), free = (i: number, j: number) => id[j * nx + i] === n && !(k && mid(xs, i) > k[0] && mid(xs, i) < k[2] && mid(ys, j) > k[1] && mid(ys, j) < k[3])
    let best: Rect = cells[0], top = 0; for (let i = 0; i < nx; i++) for (let e = i; e < nx; e++) { let from = -1; for (let j = 0; j <= ny; j++) { let ok = j < ny; for (let q = i; ok && q <= e; q++) ok = free(q, j); if (ok) { if (from < 0) from = j; const w = xs[e + 1] - xs[i], h = ys[j + 1] - ys[from], v = w * h * Math.min(1, Math.min(w, h) / 90); if (v > top) { top = v; best = [xs[i], ys[from], xs[e + 1], ys[j + 1]] } } else from = -1 } }
    regions.push({ i: n, cells, area: cells.reduce((s, q) => s + (q[2] - q[0]) * (q[3] - q[1]), 0), best, set: { x: 0, y: 0 } }) }
  const cell = (l: number[], v: number) => { let i = 0; while (i < l.length - 2 && v >= l[i + 1]) i++; return i }
  const at = (x: number, y: number) => x < -iw || x > iw || y < -il || y > il ? null : regions[id[cell(ys, y) * nx + cell(xs, x)]] ?? null
  for (const r of regions) r.set = { x: (r.best[0] + r.best[2]) / 2, y: (r.best[1] + r.best[3]) / 2 }
  const named = new Set<Region>(); for (const q of f?.rooms ?? []) { const r = at(q.x, q.y); if (r && !named.has(r)) { named.add(r); r.set = { ...q }; if (q.shut && k && r.cells.some(c => (c[0] + c[2]) / 2 > k[0] && (c[0] + c[2]) / 2 < k[2] && (c[1] + c[3]) / 2 > k[1] && (c[1] + c[3]) / 2 < k[3])) delete r.set.shut /* the stairs need their room */ } }
  // a doorway into a room that is not made is closed
  if (regions.some(r => r.set.shut)) for (const w of walls) { const B: NonNullable<PWall['blind']> = []; w.holes = w.holes.filter(h => { const S = [-1, 1].map(e => (w.dir === 'x' ? at(h.at, w.c + e * (HALF + 3)) : at(w.c + e * (HALF + 3), h.at))?.set.shut); if (!S[0] && !S[1]) return true; B.push({ h, e: S[0] && S[1] ? 0 : S[0] ? 1 : -1 }); return false }); if (B.length) w.blind = B }
  return { walls, strips: S, regions, items: f?.items ?? [], at }
}
/** the corner points of a stair drawn along the back wall, turned to the wall it belongs to */
export function frame(st: PStair, W: number, L: number): { W: number; L: number; pt(x: number, y: number): [number, number]; flip: boolean } {
  const k = st.flip ? -1 : 1
  return { W: st.s % 2 ? L : W, L: st.s % 2 ? W : L, flip: !!st.flip, pt: (x, y) => { const u = x * k; return st.s === 2 ? [u, y] : st.s === 0 ? [-u, -y] : st.s === 3 ? [-y, u] : [y, -u] } }
}
/** the way between the two flights of stairs with a landing */
export const EYE = 4
/** what stairs take along their wall and away from it */
export const sizeOf = (st: PStair, run = st.run ?? 11): { len: number; dep: number } => { const w = st.w ?? STAIR_D; return st.shape === 'u' ? { len: 8 * run + w, dep: 2 * w + EYE } : st.shape === 'l' ? { len: 8 * run + w, dep: w + 8 * run } : { len: 17 * run, dep: w } }
/** a piece of the stairs in the coordinates of `frame`: turned to the plan */
export function turned(st: PStair, W: number, L: number, r: Rect): Rect { const F = frame(st, W, L), a = F.pt(r[0], r[1]), b = F.pt(r[2], r[3]); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])] }
/** where the stairs really are, where a man steps on and where he steps off, all in the plan */
export function stairParts(st: PStair, W: number, L: number, t: number, room = 34): { body: Rect[]; foot: Rect; top: Rect; lane: [number, number][] } {
  const F = frame(st, W, L), run = st.run ?? 11, w = st.w ?? STAIR_D, { len, dep } = sizeOf(st, run), x0 = st.a, y1 = F.L - t - (st.off ?? 0), y0 = y1 - dep, T = (r: Rect) => turned(st, W, L, r), c = 8 * run
  if (st.shape === 'u') return { body: [T([x0 - 2, y0, x0 + len, y1])], foot: T([x0 - 2 - room, y1 - w, x0 - 2, y1]), top: T([x0 - 2 - room, y0, x0 - 2, y0 + w]), lane: [F.pt(x0, y1 - w / 2), F.pt(x0 + c + w / 2, y1 - w / 2), F.pt(x0 + c + w / 2, y0 + w / 2), F.pt(x0, y0 + w / 2)] }
  if (st.shape === 'l') return { body: [T([x0 - 2, y1 - w, x0 + len, y1]), T([x0 + c, y0, x0 + len, y1 - w])], foot: T([x0 - 2 - room, y1 - w, x0 - 2, y1]), top: T([x0 + c, y0 - room, x0 + len, y0]), lane: [F.pt(x0, y1 - w / 2), F.pt(x0 + c + w / 2, y1 - w / 2), F.pt(x0 + c + w / 2, y0)] }
  return { body: [T([x0 - 2, y0, x0 + len, y1])], foot: T([x0 - 2 - room, y0, x0 - 2, y1]), top: T([x0 + len, y0, x0 + len + room, y1]), lane: [F.pt(x0, y1 - w / 2), F.pt(x0 + len, y1 - w / 2)] }
}
/** the numbers from here on are walls that belong to the stairs: they go where the stairs go */
export const STAIRWALL = 960
/** the walls right beside the stairs on one storey. `back`: nobody steps off behind the last step here */
export function stairWalls(st: PStair, W: number, L: number, t: number, back: boolean): PWall[] {
  const F = frame(st, W, L), run = st.run ?? 11, w = st.w ?? STAIR_D, { len, dep } = sizeOf(st, run), x0 = st.a - 2, x1 = st.a + len, y1 = F.L - t - (st.off ?? 0), y0 = y1 - dep, c = st.a + 8 * run, out: PWall[] = []; let n = STAIRWALL
  const wall = (ax: number, ay: number, bx: number, by: number) => { const a = F.pt(ax, ay), b = F.pt(bx, by), dir = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) ? 'x' as const : 'y' as const, k = dir === 'x' ? 0 : 1; out.push({ id: n++, own: true, dir, c: a[1 - k], a: Math.min(a[k], b[k]), b: Math.max(a[k], b[k]), holes: [] }) }
  const far = st.flip ? st.wr : st.wl, near = st.flip ? st.wl : st.wr, behind = !!st.wb && (back || !!st.shape), e = x1 + 2 + HALF
  if (far && st.off) wall(x0, y1 + HALF, behind ? e : x1, y1 + HALF)
  if (near) { if (st.shape === 'l') { wall(x0, y1 - w - HALF, c - HALF, y1 - w - HALF); wall(c - HALF, y0, c - HALF, y1 - w - HALF) } else wall(x0, y0 - HALF, behind ? e : x1, y0 - HALF) }
  if (behind) wall(e, st.shape === 'l' ? y0 : near ? y0 - HALF : y0, e, far && st.off ? y1 + HALF : y1)
  return out
}
/** what the stairs take: the steps, and with `room` also the floor in front of and behind them */
export function stairRect(st: PStair, W: number, L: number, t: number, len: number, room = 0): Rect {
  const F = frame(st, W, L), S = sizeOf(st, len / 17), top = F.L - t - (st.off ?? 0), a = F.pt(st.a - 2 - room, top - S.dep - (room ? 4 : 0)), b = F.pt(st.a + S.len + room, top + (room && st.off ? 4 : 0)); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]
}
/** joins cells with the same key to as few rectangles as possible */
export function tiles(rects: Rect[], keyAt: (x: number, y: number) => string | null): { r: Rect; key: string }[] {
  const xs = uniq(rects.flatMap(r => [r[0], r[2]])), ys = uniq(rects.flatMap(r => [r[1], r[3]])), nx = xs.length - 1, ny = ys.length - 1, K: (string | null)[] = [], out: { r: Rect; key: string }[] = []
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) K.push(keyAt((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2))
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = K[j * nx + i]; if (k === null) continue; let e = i, f = j; while (e + 1 < nx && K[j * nx + e + 1] === k) e++; const row = (q: number) => { for (let x = i; x <= e; x++) if (K[q * nx + x] !== k) return false; return true }; while (f + 1 < ny && row(f + 1)) f++; for (let y = j; y <= f; y++) for (let x = i; x <= e; x++) K[y * nx + x] = null; out.push({ r: [xs[i], ys[j], xs[e + 1], ys[f + 1]], key: k }) }
  return out
}

/** what can be put into a room by hand. `on`: floor, on top of a table, or on the wall at this height */
export interface Furn { m: string; l: L; g: string; on?: 'top' | 'ceil' | number; big?: boolean }
export const FGROUPS: [string, L][] = [['plat', ['Yükselti', 'Raised floor']], ['sit', ['Oturma', 'Seats']], ['table', ['Masa', 'Tables']], ['bed', ['Yatak', 'Beds']], ['shelf', ['Dolap', 'Cupboards']], ['kitchen', ['Mutfak, banyo', 'Kitchen, bath']], ['army', ['Askerî', 'Military']], ['rug', ['Halı', 'Rugs']], ['flag', ['Bayrak, afiş', 'Flags, posters']], ['deco', ['Süs, ışık', 'Decoration']]]
const G = (g: string, l: [string, string, string, (Furn['on'])?][]): Furn[] => l.map(([m, tr, en, on]) => ({ m, l: [tr, en], g, ...(on !== undefined ? { on } : {}) }))
export const FURN: Furn[] = [
  ...G('sit', [['couch', 'Kanepe', 'Couch'], ['couch_victorian', 'Süslü kanepe', 'Fine couch'], ['highbackarmchair', 'Koltuk', 'Armchair'], ['plainchair', 'Sandalye', 'Chair'], ['chair_office', 'Ofis koltuğu', 'Office chair'], ['chair_utility', 'Basit sandalye', 'Plain stool'], ['bench', 'Bank', 'Bench'], ['pew', 'Sıra koltuk', 'Row bench'], ['ship_stool', 'Tabure', 'Stool'], ['barstool', 'Bar taburesi', 'Bar stool'], ['footstool', 'Puf', 'Footstool'], ['settle', 'Sırtlıklı tahta bank', 'Wooden settle'], ['plainchair_d', 'Kırık sandalye', 'Broken chair']]),
  ...G('table', [['longdiningtable', 'Uzun masa', 'Long table'], ['ovaldiningtable', 'Oval masa', 'Oval table'], ['smallfoldingtable', 'Küçük masa', 'Small table'], ['smallcoffeetable', 'Sehpa', 'Coffee table'], ['walltable1', 'Uzun konsol', 'Long side table'], ['walltable2', 'Komodin', 'Small side table'], ['desk_rolltop', 'Çalışma masası', 'Desk'], ['counter', 'Tezgâh', 'Counter'], ['reception', 'Karşılama masası', 'Reception desk'], ['workdesk', 'Büro masası', 'Office desk'], ['conftable', 'Toplantı masası', 'Meeting table'], ['messtable', 'Yemekhane masası', 'Mess table'], ['schooldesk', 'Okul sırası', 'School desk'], ['labbench', 'Laboratuvar masası', 'Lab bench'], ['lectern', 'Kürsü', 'Lectern'], ['nightstand', 'Yatak yanı sehpası', 'Bedside table'], ['roundtable', 'Yuvarlak masa', 'Round table'], ['workbench', 'Marangoz tezgâhı', 'Workbench'], ['billiard', 'Bilardo masası', 'Billiard table'], ['barcounter', 'Bar tezgâhı', 'Bar counter'], ['maptable', 'Harita masası', 'Map table']]),
  ...G('bed', [['fullbed', 'Çift kişilik yatak', 'Double bed'], ['canopybed', 'Perdeli yatak', 'Canopy bed'], ['bed_bunk', 'Ranza', 'Bunk bed'], ['stretcher', 'Sedye', 'Stretcher'], ['cot', 'Asker yatağı', 'Army cot'], ['plank', 'Hücre ranzası', 'Prison bunk'], ['bucket', 'Kova', 'Bucket'], ['cotwhite', 'Hastane yatağı', 'Hospital bed'], ['childbed', 'Çocuk yatağı', 'Child’s bed'], ['crib', 'Bebek beşiği', 'Crib'], ['mattress', 'Yer yatağı', 'Mattress on the floor'], ['campbunk', 'Kamp ranzası (üç katlı)', 'Camp bunk (three high)']]),
  ...G('shelf', [['armoir', 'Gardırop', 'Wardrobe'], ['dresser', 'Şifonyer', 'Dresser'], ['chinacabinet', 'Vitrinli dolap', 'China cabinet'], ['bookshelvewide', 'Geniş kitaplık', 'Wide bookcase'], ['bookshelvetall', 'Yüksek kitaplık', 'Tall bookcase'], ['bookshelveshort', 'Dar kitaplık', 'Narrow bookcase'], ['ship_locker1', 'Metal dolap', 'Locker'], ['clockgrandfathertall', 'Sarkaçlı saat', 'Grandfather clock'], ['filecab', 'Dosya dolabı', 'Filing cabinet'], ['locker', 'Soyunma dolabı', 'Tall locker'], ['rack', 'Depo rafı', 'Storage rack'], ['files', 'Arşiv rafı', 'File shelves'], ['winerack', 'Şarap rafı', 'Wine rack'], ['pigeonholes', 'Posta gözleri', 'Pigeonholes'], ['medcab', 'İlaç dolabı', 'Medicine cabinet'], ['coatrack', 'Portmanto', 'Coat rack'], ['chest', 'Sandık (çeyiz)', 'Chest'], ['wallshelf', 'Duvar rafı', 'Wall shelf', 56], ['radiocab', 'Radyolu dolap', 'Radio cabinet'], ['mirrorstand', 'Boy aynası', 'Standing mirror'], ['toolrack', 'Alet panosu', 'Tool board', 40], ['armoir_d', 'Kırık gardırop', 'Broken wardrobe'], ['bookshelveshort_d', 'Kırık kitaplık', 'Broken bookcase']]),
  ...G('kitchen', [['stove', 'Ocak', 'Stove'], ['sink', 'Lavabo', 'Sink'], ['preparingtable', 'Mutfak tezgâhı', 'Worktop'], ['plainrefrigerator', 'Buzdolabı', 'Refrigerator'], ['tub', 'Küvet', 'Bathtub'], ['toilet', 'Klozet', 'Toilet'], ['sink_industrial', 'Büyük evye', 'Large sink'], ['stove_industrial', 'Büyük ocak', 'Large stove'], ['partition', 'Tuvalet bölmesi', 'Toilet partition'], ['clothesline', 'Çamaşır ipi', 'Clothes line'], ['optable', 'Ameliyat masası', 'Operating table'], ['trolley', 'Tekerlekli sehpa', 'Trolley'], ['screen', 'Paravan', 'Folding screen'], ['potdeep', 'Tencere', 'Pot', 'top'], ['panlarge', 'Tava', 'Pan', 'top'], ['ironstove', 'Borulu soba', 'Iron stove with a pipe'], ['washstand', 'Ahşap lavabo dolabı', 'Wash stand'], ['urinal', 'Pisuvar', 'Urinal'], ['showerstall', 'Duş', 'Shower'], ['firewood', 'Odun yığını', 'Firewood'], ['potmedium', 'Küçük tencere', 'Small pot', 'top'], ['potsauce', 'Sos tenceresi', 'Saucepan', 'top'], ['pansmall', 'Küçük tava', 'Small pan', 'top'], ['bottle_beer', 'Bira şişesi', 'Beer bottle', 'top'], ['bottle_medicine', 'İlaç şişesi', 'Medicine bottle', 'top']]),
  ...G('army', [['crate_misc1', 'Sandık', 'Crate'], ['crate_misc2', 'Küçük sandık', 'Small crate'], ['crate_russianrifle', 'Rus tüfek sandığı', 'Russian rifle crate'], ['barrel_black1', 'Siyah varil', 'Black barrel'], ['barrel_tan', 'Bej varil', 'Tan barrel'], ['gunrack', 'Silahlık', 'Gun rack'], ['switchboard', 'Elektrik panosu', 'Switchboard'], ['generator', 'Jeneratör', 'Generator'], ['cage', 'Hücre parmaklığı', 'Cell bars'], ['cask', 'Fıçı', 'Cask'], ['haybale', 'Saman balyası', 'Hay bale'], ['manger', 'Yemlik', 'Manger'], ['stallside', 'Ahır bölmesi', 'Stall side'], ['german_radio1', 'Alman telsizi', 'German radio', 'top'], ['german_field_radio', 'Sahra telsizi', 'Field radio', 'top'], ['artillerymap2', 'Harita', 'Map', 'top'], ['phoneplain', 'Telefon', 'Telephone', 'top'], ['gascan', 'Benzin bidonu', 'Petrol can', 'top'], ['crate_misc_green1', 'Yeşil uzun sandık', 'Long green crate'], ['crate_misc_green2', 'Yeşil sandık', 'Green crate'], ['crate_misc_red1', 'Kırmızı uzun sandık', 'Long red crate'], ['crate_misc_red3', 'Kırmızı sandık', 'Red crate'], ['crate_champagne1', 'Şampanya kasası', 'Champagne crate'], ['crate_russianrifle_open', 'Açık tüfek sandığı', 'Open rifle crate'], ['crate_rus_misc1open', 'Açık mermi sandığı', 'Open ammo crate'], ['crate_ger_rola', 'Alman mermi sandığı', 'German ammo crate'], ['barrel_grey', 'Gri varil', 'Grey barrel'], ['barrel_green1', 'Yeşil varil', 'Green barrel'], ['barrel_benzin', 'Benzin varili', 'Petrol barrel'], ['barrels', 'Varil yığını', 'Stack of barrels'], ['sandbags_short', 'Kum torbası (kısa)', 'Sandbags (short)'], ['sandbags_long', 'Kum torbası (uzun)', 'Sandbags (long)'], ['sandbags_corner', 'Kum torbası (köşe)', 'Sandbags (corner)'], ['ship_console1', 'Kumanda paneli', 'Control console'], ['ship_console3', 'Kumanda paneli 2', 'Control console 2'], ['ship_deckbox2', 'Metal sandık', 'Metal box'], ['german_radio2', 'Büyük Alman telsizi', 'Large German radio', 'top'], ['equipment_russain_fieldphone', 'Sahra telefonu', 'Field telephone', 'top'], ['ammo_stielhandgranate1', 'El bombaları', 'Stick grenades', 'top'], ['haystack', 'Saman yığını', 'Haystack']]),
  { m: '#step', l: ['Tek basamak', 'Single step'], g: 'plat' }, { m: '#dais', l: ['Yüksek döşeme', 'Raised floor'], g: 'plat' }, { m: '#stage', l: ['Merdivenli yükselti', 'Platform with steps'], g: 'plat' }, { m: '#rail', l: ['Korkuluklu yükselti', 'Raised floor with a railing'], g: 'plat' },
  ...RUGNAMES.map(([m, l]): Furn => ({ m, l, g: 'rug' })),
  ...G('flag', [['flag_reich', 'Uzun Nazi bayrağı', 'Long Nazi banner', 14], ['flag_war', 'Uzun savaş bayrağı', 'Long war ensign', 14], ['flag_big', 'Geniş savaş bayrağı', 'Wide war ensign', 50], ['flag_soviet', 'Sovyet bayrağı', 'Soviet flag', 50], ['flag_stand', 'Ayaklı Nazi bayrağı', 'Nazi flag on a stand'], ['poster_arbeite', 'Afiş: işçi ve asker', 'Poster: worker and soldier', 42], ['poster_deutsch', 'Afiş: kartal', 'Poster: eagle', 42], ['poster_luftwaffe', 'Afiş: Luftwaffe', 'Poster: Luftwaffe', 42], ['poster_mitunfern', 'Afiş: bayraklar', 'Poster: banners', 42], ['poster_panzer', 'Afiş: tankçı', 'Poster: tank man', 42], ['poster_sieg', 'Afiş: bayraklı asker', 'Poster: soldier with a flag', 42], ['poster_vsturm', 'Afiş: Volkssturm', 'Poster: Volkssturm', 42], ['poster_waffen', 'Afiş: miğferli asker', 'Poster: soldier in a helmet', 42], ['poster_soviet', 'Afiş: Sovyet', 'Poster: Soviet', 42], ['sign_verboten', 'Tabela: girilmez', 'Sign: no entry', 72], ['sign_volt', 'Tabela: yüksek gerilim', 'Sign: high voltage', 72], ['sign_rauchen', 'Tabela: sigara içilmez', 'Sign: no smoking', 72], ['sign_ausgang', 'Tabela: çıkış', 'Sign: exit', 72], ['sign_feind', 'Tabela: düşman dinliyor', 'Sign: enemy listens', 72], ['wallmap', 'Duvar haritası', 'Wall map', 36]]),
  ...G('deco', [['lamp_plain_on', 'Lamba', 'Lamp', 'top'], ['lamp_ornate_on', 'Süslü lamba', 'Fine lamp', 'top'], ['lamp_desk_on', 'Masa lambası', 'Desk lamp', 'top'], ['light_lantern_on', 'Fener', 'Lantern', 'top'], ['vaseflowers', 'Çiçekli vazo', 'Vase of flowers', 'top'], ['bottle_wine', 'Şarap şişesi', 'Wine bottle', 'top'], ['bottles', 'Şişeler', 'Bottles', 'top'], ['bookopen', 'Açık kitap', 'Open book', 'top'], ['clocktablesimple', 'Masa saati', 'Table clock', 'top'], ['ovalpic1', 'Oval resim', 'Oval picture', 78], ['ovalpic2', 'Oval resim 2', 'Oval picture 2', 78], ['austriapicbg1', 'Küçük tablo', 'Small painting', 78], ['austriapicbg2', 'Küçük tablo 2', 'Small painting 2', 78], ['austriapicbg6', 'Büyük tablo', 'Large painting', 78], ['armorsuit', 'Şövalye zırhı', 'Suit of armour'], ['fireplace', 'Şömine', 'Fireplace'], ['piano', 'Piyano', 'Piano'], ['stage', 'Sahne', 'Stage'], ['noticeboard', 'İlan panosu', 'Notice board', 46], ['blackboard', 'Kara tahta', 'Blackboard'], ['walllightcrystal', 'Duvar lambası', 'Wall lamp', 82], ['walllightornate', 'Süslü duvar lambası', 'Fine wall lamp', 84], ['lamp_tiffany_on', 'Renkli camlı lamba', 'Stained glass lamp', 'top'], ['largecandleabre', 'Büyük şamdan', 'Large candlestick'], ['holophane_lamp', 'Ayaklı işaret lambası', 'Signal lamp on a tripod'], ['light_yardlight1', 'Bahçe lambası', 'Garden lamp'], ['chandalier', 'Avize', 'Chandelier', 'ceil'], ['light_ind_ceiling1on', 'Tavan lambası', 'Ceiling lamp', 'ceil'], ['light_cagelight_white_on', 'Kafesli tavan lambası', 'Caged ceiling lamp', 'ceil'], ['light_cagelight_red_on', 'Kırmızı tavan lambası', 'Red ceiling lamp', 'ceil'], ['light_ind_light1on', 'Fabrika duvar lambası', 'Factory wall lamp', 88], ['bookrow', 'Kitaplar', 'Books', 'top'], ['bookrow1lean', 'Yatık kitaplar', 'Leaning books', 'top'], ['booksingle', 'Tek kitap', 'Single book', 'top'], ['femalebuststatue', 'Kadın büstü', 'Bust', 'top'], ['eaglebust', 'Kartal heykeli', 'Eagle statue', 'top'], ['stalin_statue', 'Stalin heykeli', 'Statue of Stalin'], ['pedistals', 'Heykel ayağı', 'Pedestal'], ['microphone', 'Mikrofon', 'Microphone', 'top'], ['austriapic3', 'Büyük portre', 'Large portrait', 78], ['austriapic4', 'Büyük portre 2', 'Large portrait 2', 78], ['austriapicbg5', 'Orta tablo', 'Medium painting', 78], ['austriapicbg7', 'Geniş tablo', 'Wide painting', 78], ['austriapicbg8', 'Geniş tablo 2', 'Wide painting 2', 78], ['austriapicbg9', 'Geniş tablo 3', 'Wide painting 3', 78], ['ovalpic3', 'Oval resim 3', 'Oval picture 3', 78]])]
export { RUGS } from './rugs.ts'
