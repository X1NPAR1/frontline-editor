/** Furnishes one room: things stand together as people put them, along the walls and in the middle.
 *  Doors, windows that men shoot from and the way between them always stay free. */
import type { V3 } from './mapfile.ts'
import type { Placed } from './world.ts'
export type { Placed }
/** back, front, half width, height; models look along +x with their back to -x */
export const F: Record<string, [number, number, number, number]> = { armoir: [-8, 10, 24, 73], bed_bunk: [-40, 40, 18, 73], bookshelveshort: [-7, 7, 18, 76], bookshelvetall: [-8, 8, 18, 84], bookshelvewide: [-8, 8, 42, 85], chair_office: [-16, 16, 16, 52], chair_utility: [-12, 12, 11, 37], chinacabinet: [-10, 10, 14, 86], clockgrandfathertall: [-9, 3, 7, 88], couch: [-19, 16, 46, 46], desk_rolltop: [-12, 12, 29, 39], dresser: [-19, 11, 32, 46], fullbed: [-52, 52, 42, 52], canopybed: [-41, 41, 34, 89], highbackarmchair: [-23, 23, 23, 52], longdiningtable: [-25, 25, 58, 35], ovaldiningtable: [-29, 27, 46, 33], plainchair: [-16, 16, 13, 46], plainrefrigerator: [0, 26, 20, 74], preparingtable: [-9, 25, 41, 38], sink: [-14, 14, 18, 47], sink_industrial: [-20, 20, 64, 47], smallcoffeetable: [-21, 21, 21, 24], smallfoldingtable: [-28, 28, 37, 31], stove: [-13, 13, 31, 72], toilet: [-25, 13, 13, 42], tub: [-39, 39, 21, 32], walltable1: [-8, 15, 29, 36], walltable2: [-8, 15, 29, 36], crate_misc1: [-14, 14, 24, 27], crate_misc2: [-13, 13, 13, 26], crate_champagne1: [-7, 7, 13, 15], barrel_black1: [-14, 14, 14, 44], barrel_tan: [-14, 14, 14, 44], barrel_grey: [-14, 14, 14, 44], ship_locker1: [0, 31, 22, 31], couch_victorian: [-25, 14, 40, 48], femalebuststatue: [-6, 6, 5, 23], armorsuit: [-9, 10, 15, 75], pedistals: [-7, 9, 8, 44], stretcher: [-50, 50, 15, 12], crate_rus_misc1: [-6, 6, 11, 9], crate_russianrifle: [-8, 8, 23, 11], crate_ger_rola: [-8, 8, 18, 11], largecandleabre: [-16, 16, 16, 80], counter: [-10, 10, 62, 42] }
/** the room a piece of furniture takes: x, y, z from and to */
export const furnitureBox = (p: Placed): number[] | null => { const g = F[p.model]; if (!g) return null; const r = p.ang[1] * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), X = [g[0], g[1]].flatMap(a => [-g[2], g[2]].map(b => [a * c - b * s, a * s + b * c])), x = X.map(q => q[0]), y = X.map(q => q[1]); return [p.p[0] + Math.min(...x), p.p[0] + Math.max(...x), p.p[1] + Math.min(...y), p.p[1] + Math.max(...y), p.p[2], p.p[2] + g[3]] }

/** model, distance from the wall (null: back against it), sideways, turned by, height above the floor (over 0: lies on something) */
type It = [m: string, out: number | null, lat: number, r?: number, z?: number]
/** things that belong together; `rug` and `shelf` are drawn as thin boards: out from, to, half width */
interface Set { i: It[]; at?: 'mid' | 'corner'; rug?: [number, number, number]; shelf?: number; art?: boolean; /** may stand under a window that is not needed */ low?: boolean }
interface Room { /** tried in this order; of every list the first that fits is taken */ wall: Set[][]; mid?: 'dining' | 'table' | 'cafe' | 'rows' | 'map' | 'crates' | 'racks'; art?: string[]; rug?: string; crate?: string[]; n?: number; /** for bigger rooms */ more?: Set[][] }

const back = (m: string, r = 0) => { const g = F[m], q = r * Math.PI / 180, c = Math.cos(q), s = Math.sin(q); return Math.min(...[g[0], g[1]].flatMap(a => [-g[2], g[2]].map(b => a * c - b * s))) }
const wide = (m: string, r = 0) => { const g = F[m], q = r * Math.PI / 180, c = Math.cos(q), s = Math.sin(q); return Math.max(...[g[0], g[1]].flatMap(a => [-g[2], g[2]].map(b => Math.abs(a * s + b * c)))) }
/** side by side along the wall */
const row = (l: (string | [string, number])[], gap = 3): It[] => { const q = l.map(e => typeof e === 'string' ? [e, 0] as const : e), w = q.map(([m, r]) => wide(m, r)), all = w.reduce((s, x) => s + 2 * x, 0) + gap * (l.length - 1); let a = -all / 2; return q.map(([m, r], i) => { a += w[i]; const o: It = [m, null, a, r]; a += w[i] + gap; return o }) }
const on = (l: It[], k: number, ...top: [string, number, number, number?][]): It[] => [...l, ...top.map(([m, dx, dy, r]) => [m, (l[k][1] ?? 2.5 - back(l[k][0], l[k][3])) + dx, l[k][2] + dy, r ?? 0, F[l[k][0]][3]] as It)]
const one = (m: string, ...top: [string, number, number, number?][]): Set[] => [{ i: on([[m, null, 0]], 0, ...top), at: F[m][3] > 60 ? 'corner' : undefined }]

const SOFA: Set[] = [
  { i: [['couch', null, 0], ['smallcoffeetable', 72, 0], ['bookopen', 68, -8, 30, 24], ['vaseflowers', 76, 6, 0, 24], ['highbackarmchair', 80, 56, -110], ['highbackarmchair', 80, -56, 110]], at: 'mid', rug: [26, 118, 62], art: true },
  { i: [['couch', null, 0], ['smallcoffeetable', 72, 0], ['bookopen', 68, -8, 30, 24], ['bottle_wine', 78, 8, 0, 24], ['highbackarmchair', 80, 56, -110]], at: 'mid', rug: [26, 112, 58], art: true }, { i: [['couch', null, 0], ['smallcoffeetable', 72, 0], ['vaseflowers', 72, 0, 0, 24]], at: 'mid', rug: [26, 108, 52], art: true }, { i: [['couch', null, 0]], at: 'mid', art: true }]
const CHIMNEY: Set[] = [{ i: [['highbackarmchair', 36, -66, 35], ['walltable1', null, 0], ['lamp_plain_on', 12, 0, 0, 36], ['booksingle', 14, 16, 40, 36], ['highbackarmchair', 36, 66, -35]] }, { i: [['walltable1', null, 0], ['lamp_plain_on', 12, 0, 0, 36], ['highbackarmchair', 36, 66, -35]] }, ...one('walltable1', ['lamp_plain_on', 0, 0])]
const BED: Set[] = [
  { i: [['fullbed', null, 0], ['walltable2', null, 75], ['walltable2', null, -75], ['lamp_ornate_on', 12, 75, 0, 36], ['clocktablesimple', 12, -72, 20, 36], ['bookopen', 14, -86, 40, 36]], at: 'mid', rug: [30, 128, 62], art: true },
  { i: [['fullbed', null, 0], ['walltable2', null, 75], ['lamp_ornate_on', 12, 75, 0, 36]], rug: [30, 122, 58], art: true }, { i: [['fullbed', null, 0], ['walltable2', null, -75], ['lamp_ornate_on', 12, -75, 0, 36]], art: true }, { i: [['fullbed', null, 0]], at: 'corner', art: true }]
const DESK: Set[] = [{ i: [['desk_rolltop', null, 0], ['lamp_desk_on', 10, 18, 0, 39], ['bookopen', 18, -4, 10, 39], ['chair_office', 46, 0, 172]], at: 'mid', art: true }, { i: [['desk_rolltop', null, 0], ['lamp_desk_on', 10, 18, 0, 39]], art: true }]
const DESKS: Set[] = [{ i: [['desk_rolltop', null, -42], ['desk_rolltop', null, 42], ['lamp_desk_on', 10, -60, 0, 39], ['phoneplain', 12, 26, 0, 39], ['bookopen', 18, 46, 10, 39], ['chair_office', 46, -42, 172], ['chair_office', 46, 42, 190]], at: 'mid', art: true }, ...DESK]
const BOOKS: Set[] = [{ i: row(['bookshelvetall', 'bookshelvewide', 'bookshelvetall'], 1), at: 'mid' }, { i: row(['bookshelvewide', 'bookshelvetall'], 1), at: 'corner' }, { i: row(['bookshelvewide']), at: 'corner' }, { i: row(['bookshelvetall']), at: 'corner' }]
const COOK: Set[] = (() => { const pots = (l: It[], s: number, p: number) => on(on(l, s, ['potmedium', 1, -14, 40], ['panlarge', 1, 13, 200]).map(q => q[0] === 'potmedium' || q[0] === 'panlarge' ? [q[0], q[1], q[2], q[3], 48] as It : q), p, ['potdeep', 8, -26], ['bottles', 6, 24]); return [
  { i: pots(row(['plainrefrigerator', 'preparingtable', 'sink', 'stove'], 2), 3, 1), low: true }, { i: pots(row(['stove', 'sink', 'preparingtable'], 2), 0, 2), low: true }, { i: pots(row(['stove', 'preparingtable'], 2), 0, 1), low: true }, { i: row(['stove', 'sink'], 2), low: true }] })()
const LOCKERS: Set[] = [{ i: row(['ship_locker1', 'ship_locker1', 'ship_locker1'], 1) }, { i: row(['ship_locker1', 'ship_locker1'], 1) }, { i: row(['ship_locker1']) }]
const CAB: Set[] = [{ i: row(['chinacabinet', 'chinacabinet'], 1), at: 'corner' }, ...one('chinacabinet')]
const SIDE = (m = 'lamp_plain_on'): Set[] => one('walltable1', [m, 0, 0])
const BUNK = (n: number): Set => ({ i: Array.from({ length: n * 2 - 1 }, (_, k) => k % 2 ? 'ship_locker1' : 'bed_bunk').reduce<It[]>((l, m, k) => [...l, [m, null, (k - n + 1) * 42]], []) })
const BUNKS: Set[] = [4, 3, 2, 1].map(BUNK)
const WARDS: Set[] = [5, 4, 3, 2, 1].map(n => ({ i: Array.from({ length: n }, (_, k): It[] => [['bed_bunk', null, (k - (n - 1) / 2) * 104], ...(k < n - 1 ? [['walltable2', null, (k - (n - 1) / 2) * 104 + 52], [k % 2 ? 'lamp_plain_on' : 'bottle_medicine', 12, (k - (n - 1) / 2) * 104 + 45, 0, 36], ['bottle_medicine', 14, (k - (n - 1) / 2) * 104 + 60, 0, 36]] as It[] : [])]).flat(), low: true }))
const BAR = (back2: string[]): Set[] => [{ i: [...row(back2, 1), ['counter', 72, -63], ['counter', 72, 63], ['bottles', 72, -90, 10, 42], ['bottle_wine', 74, -40, 0, 42], ['bottle_wine', 70, 34, 0, 42], ['phoneplain', 72, 96, 0, 42]], at: 'mid' }, { i: [...row(back2.slice(0, 1), 1), ['counter', 72, 0], ['bottles', 72, -30, 10, 42], ['bottle_wine', 74, 26, 0, 42]], at: 'mid' }, { i: row(back2.slice(0, 1)), at: 'corner' }]
/** a stack: two or three below, fewer above */
const STACK = (m: string, n: number, top = true): Set => { const h = F[m][3]; return { i: [...Array.from({ length: n }, (_, k) => [m, null, (k - (n - 1) / 2) * (2 * F[m][2] + 1.5), k % 2 ? 3 : -2] as It), ...(top ? Array.from({ length: n - 1 }, (_, k) => [m, 2.5 - F[m][0] + 1, (k - (n - 2) / 2) * (2 * F[m][2] + 1.5) + 1, 1.5 - k * 3, h] as It) : [])], at: 'corner' } }
const STACKS = (m: string): Set[] => [STACK(m, 3), STACK(m, 2), STACK(m, 1, false)]
const BARRELS = (a: string, b: string): Set[] => [{ i: [[a, null, 0], [b, null, 30], [a, 46, 14]], at: 'corner' }, { i: [[a, null, 0], [b, null, 30]], at: 'corner' }, { i: [[a, null, 0]], at: 'corner' }]
const RADIO: Set[] = [{ i: [['walltable1', null, -31], ['walltable2', null, 31], ['german_radio1', 10, -42, 0, 36], ['german_radio1', 10, -14, 0, 36], ['german_field_radio', 12, 22, 0, 36], ['lamp_desk_on', 10, 48, 0, 36], ['chair_office', 48, -28, 176], ['chair_office', 48, 32, 188]], at: 'mid', art: true }, { i: [['walltable1', null, 0], ['german_radio1', 10, -14, 0, 36], ['phoneplain', 14, 16, 0, 36], ['chair_office', 48, 0, 176]], art: true }]
const BENCH: Set[] = [{ i: on(on(row(['preparingtable', 'preparingtable'], 1), 0, ['lamp_desk_on', 0, -28], ['gascan', 12, 18]).map(q => q[0] === 'gascan' ? [q[0], q[1], q[2], q[3], 57] as It : q), 1, ['crate_misc2', 6, 20]), shelf: 62, low: true, at: 'mid' }, { i: on(row(['preparingtable']), 0, ['lamp_desk_on', 0, -28]), shelf: 30, low: true }]
const OVAL = ['ovalpic1', 'ovalpic2', 'ovalpic3'], SMALLART = ['austriapicbg1', 'austriapicbg2', 'austriapicbg5'], BIGART = ['austriapicbg6', 'austriapicbg7', 'austriapicbg8', 'austriapicbg9']
const CORNER: Set[] = [{ i: [['highbackarmchair', 40, 0, 40], ['walltable2', null, 66], ['lamp_tiffany_on', 12, 66, 0, 36]], at: 'corner' }, { i: [['highbackarmchair', 32, 0, 0]] }]
const NOOK: Set[] = [{ i: [['smallfoldingtable', 34, 0, 0], ['plainchair', 34, 58, 270], ['plainchair', 34, -56, 90], ['vaseflowers', 34, 4, 0, 31]], at: 'mid', art: true }, { i: [['smallfoldingtable', 34, 0, 0], ['plainchair', 34, 58, 270], ['bottle_wine', 34, 4, 0, 31]] }]
const BENCHES: Set[] = [{ i: row(['plainchair', 'plainchair', 'plainchair'], 5), low: true }, { i: row(['plainchair', 'plainchair'], 5), low: true }]
const RUG = 'global_use/cloth@intcarpet_t1', RED = 'austria/floors/cloth@carpeting_chateaured'
export const ROOMS: Record<string, Room> = {
  living: { wall: [SOFA, BOOKS.slice(2), CHIMNEY, one('clockgrandfathertall'), CAB, SIDE('vaseflowers')], mid: 'dining', art: OVAL, rug: RUG, n: 7, more: [CORNER, one('dresser', ['lamp_ornate_on', -4, 14], ['bookrow', -4, -12]), BOOKS.slice(3)] },
  kitchen: { wall: [COOK, CAB, STACKS('crate_misc2'), SIDE('bottles')], mid: 'table', art: OVAL, more: [NOOK, one('chinacabinet'), one('walltable2', ['potdeep', 0, 8], ['potmedium', 0, -10]), BARRELS('barrel_tan', 'barrel_tan').slice(1)] },
  bedroom: { wall: [BED, one('armoir'), one('dresser', ['lamp_plain_on', -4, 16], ['clocktablesimple', -4, -12]), CHIMNEY.slice(1), one('armoir')], art: OVAL, rug: RUG, n: 5, more: [NOOK, CORNER, SIDE('vaseflowers'), BOOKS.slice(3)] },
  bath: { wall: [[{ i: [['tub', null, 0, 90]], at: 'corner', low: true }], one('sink'), one('toilet'), one('walltable2', ['bottle_medicine', 0, 6], ['vaseflowers', 0, -10])], more: [one('armoir'), BENCHES.slice(1), one('dresser', ['bottle_medicine', -4, 8])] },
  study: { wall: [DESK, BOOKS, CHIMNEY, one('clockgrandfathertall'), BOOKS.slice(2), one('pedistals', ['femalebuststatue', 0, 0])], art: SMALLART, rug: RUG, mid: 'map', more: [CORNER, SIDE('bookrow'), BOOKS.slice(1)] },
  office: { wall: [DESKS, LOCKERS, BOOKS.slice(1), SIDE('phoneplain'), DESK], mid: 'map', art: SMALLART, more: [DESK, LOCKERS.slice(1), BENCHES, BOOKS.slice(2), STACKS('crate_ger_rola')] },
  cafe: { wall: [BAR(['chinacabinet', 'bookshelvewide', 'chinacabinet']), SIDE('vaseflowers'), one('clockgrandfathertall'), [{ i: on(row(['crate_champagne1', 'crate_champagne1']), 0), at: 'corner' }]], mid: 'cafe', art: OVAL, more: [NOOK, NOOK, CAB, one('dresser', ['bottles', -4, 8], ['bottle_wine', -4, -10])] },
  shop: { wall: [BAR(['bookshelvewide', 'bookshelvewide', 'bookshelvetall']), [{ i: row(['bookshelvewide', 'bookshelvewide'], 1) }, ...BOOKS.slice(2)], CAB, STACKS('crate_misc2'), BOOKS.slice(2)], mid: 'racks', more: [STACKS('crate_champagne1'), BARRELS('barrel_tan', 'barrel_grey').slice(1), [{ i: row(['bookshelvewide', 'bookshelvewide'], 1) }, ...BOOKS.slice(2)], SIDE('vaseflowers')] },
  barracks: { wall: [BUNKS, BUNKS, STACKS('crate_misc1'), SIDE('light_lantern_on')], mid: 'table', n: 4, more: [one('armoir'), LOCKERS, BENCHES, STACKS('crate_ger_rola'), BARRELS('barrel_grey', 'barrel_grey').slice(1)] },
  store: { wall: [STACKS('crate_misc1'), BARRELS('barrel_black1', 'barrel_tan'), STACKS('crate_misc2'), STACKS('crate_misc1'), BARRELS('barrel_grey', 'barrel_black1'), [STACK('crate_champagne1', 3), STACK('crate_champagne1', 2)], STACKS('crate_misc1')], mid: 'crates', crate: ['crate_misc1'], n: 7 },
  workshop: { wall: [BENCH, [...one('sink_industrial')], BARRELS('barrel_black1', 'barrel_grey'), LOCKERS, STACKS('crate_misc1'), BENCH.slice(1), STACKS('crate_misc2')], mid: 'crates', crate: ['crate_misc1'] },
  radio: { wall: [RADIO, LOCKERS.slice(1), STACKS('crate_misc1'), DESK, STACKS('crate_ger_rola')], mid: 'map', art: SMALLART, more: [RADIO.slice(1), BARRELS('barrel_black1', 'barrel_grey').slice(1), BENCHES, BOOKS.slice(3)] },
  nave: { wall: [] },
  school: { wall: [one('bookshelvewide'), BOOKS.slice(3), SIDE('vaseflowers')], mid: 'rows', art: SMALLART, n: 3, more: [LOCKERS, BOOKS.slice(3), BENCHES] },
  ward: { wall: [WARDS, WARDS, one('armoir'), one('sink'), [{ i: [['stretcher', null, 0, 90], ['stretcher', 17.5, 0, 88, 12]], at: 'corner', low: true }]], n: 5, more: [SIDE('bottle_medicine'), CAB, LOCKERS.slice(1), BENCHES] },
  hall: { wall: [[{ i: [['couch_victorian', null, 0], ['armorsuit', null, 66], ['armorsuit', null, -66]], at: 'mid', art: true }, { i: [['couch_victorian', null, 0]], art: true }], [{ i: [['walltable1', null, 0], ['lamp_ornate_on', 12, 0, 0, 36], ['pedistals', null, 46], ['femalebuststatue', 10, 46, 0, 44], ['pedistals', null, -46], ['femalebuststatue', 10, -46, 0, 44]], art: true }, ...SIDE('lamp_ornate_on')], one('clockgrandfathertall'), BOOKS, CHIMNEY.slice(1)], mid: 'dining', art: BIGART, rug: RED, more: [CORNER, [{ i: [['armorsuit', null, 0]] }], SIDE('vaseflowers'), [{ i: [['armorsuit', null, 0]] }]] },
  russtore: { wall: [STACKS('crate_russianrifle'), STACKS('crate_rus_misc1'), BARRELS('barrel_black1', 'barrel_grey'), STACKS('crate_russianrifle'), STACKS('crate_misc2'), STACKS('crate_misc1')], mid: 'crates', crate: ['crate_misc1'] },
}

export interface Space {
  x0: number; y0: number; x1: number; y1: number; z: number
  /** height of the wall that is free there: 0 for doors and holes, about 47 under a window */
  high(side: number, a: number, b: number): number
  /** never to be stood on: x0, y0, x1, y1 */ busy: number[][]
  /** where men stand: windows and beside doors; `soft` ones may go */ stand: { p: [number, number]; soft: boolean }[]
  /** doors and stairs; whoever comes in at one of them gets to all the others */ ways: [number, number][]
  rnd: () => number; board: string
}
export interface Slab { b: number[]; sh: string; top?: string }
const S = 10, R = 17
export function furnishRoom(kind: string, q: Space): { props: Placed[]; slabs: Slab[]; covers: { o: V3; yaw: number; cls: string }[] } {
  const T = ROOMS[kind], props: Placed[] = [], slabs: Slab[] = [], covers: { o: V3; yaw: number; cls: string }[] = [], { x0, y0, x1, y1, z } = q; if (!T) return { props, slabs, covers }
  const used: number[][] = [...q.busy], solid: number[][] = [], stand = q.stand.filter(s => s.p[0] > x0 && s.p[0] < x1 && s.p[1] > y0 && s.p[1] < y1), nx = Math.floor((x1 - x0) / S) + 1, ny = Math.floor((y1 - y0) / S) + 1
  const cell = (p: readonly number[]) => Math.max(0, Math.min(ny - 1, Math.round((p[1] - y0) / S))) * nx + Math.max(0, Math.min(nx - 1, Math.round((p[0] - x0) / S)))
  /** the places that can be reached from the first door */
  const reach = (B: number[][]): (p: readonly number[]) => boolean => {
    const no = new Uint8Array(nx * ny), seen = new Uint8Array(nx * ny), wall = Math.ceil(R / S) - 1; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (i < wall || j < wall || i >= nx - wall || j >= ny - wall) no[j * nx + i] = 1
    for (const b of B) for (let j = Math.max(0, Math.ceil((b[1] - R - y0) / S)); j <= Math.min(ny - 1, Math.floor((b[3] + R - y0) / S)); j++) for (let i = Math.max(0, Math.ceil((b[0] - R - x0) / S)); i <= Math.min(nx - 1, Math.floor((b[2] + R - x0) / S)); i++) no[j * nx + i] = 1
    const near = (p: readonly number[]) => { const c = cell(p), i = c % nx, j = Math.floor(c / nx); let best = -1, d0 = 9; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= nx || y >= ny || no[y * nx + x]) continue; const d = a * a + b * b; if (d < d0) { d0 = d; best = y * nx + x } } return best }
    const s = near(q.ways[0] ?? [(x0 + x1) / 2, (y0 + y1) / 2]); if (s >= 0) { const Q = [s]; seen[s] = 1; for (const c of Q) { const i = c % nx; for (const [d, ok] of [[1, i < nx - 1], [-1, i > 0], [nx, true], [-nx, true]] as [number, boolean][]) { const n = c + d; if (ok && n >= 0 && n < no.length && !no[n] && !seen[n]) { seen[n] = 1; Q.push(n) } } } }
    return p => { const c = near(p); return c >= 0 && !!seen[c] }
  }
  const first = reach([]), goals = [...q.ways, ...stand.map(s => s.p)].filter(p => first(p)), gone = new Set<unknown>()
  const hits = (a: number[], b: number[], g: number) => a[0] < b[2] + g && a[2] > b[0] - g && a[1] < b[3] + g && a[3] > b[1] - g
  /** does all of it fit? then it stands there */
  const put = (l: Placed[], extra: { flat?: Slab[]; low?: boolean } = {}): boolean => {
    const B = l.filter(p => p.solid).map(p => { const b = furnitureBox(p)!; return [b[0], b[2], b[1], b[3], b[4], b[5]] }), G = B.filter(b => b[4] < z + 20)
    for (const b of G) { if (b[0] < x0 + .5 || b[1] < y0 + .5 || b[2] > x1 - .5 || b[3] > y1 - .5 || used.some(u => hits(b, u, 3))) return false
      if (b[5] > z + 30) for (const [s, near, lo, hi] of [[0, b[1] - y0, b[0], b[2]], [1, x1 - b[2], b[1], b[3]], [2, y1 - b[3], b[0], b[2]], [3, b[0] - x0, b[1], b[3]]] as const) if (near < 40 && q.high(s, lo, hi) < Math.min(118, b[5] - z)) return false }
    const lost = stand.filter(s => !gone.has(s) && G.some(b => hits(b, [s.p[0], s.p[1], s.p[0], s.p[1]], 17))); if (lost.some(s => !s.soft || !extra.low)) return false
    const at = reach([...solid, ...G]), off = new Set(lost.map(s => s.p)); if (goals.some(p => !off.has(p as [number, number]) && ![...gone].some(s => (s as { p: unknown }).p === p) && !at(p))) return false
    lost.forEach(s => gone.add(s)); used.push(...G); solid.push(...G); props.push(...l); slabs.push(...extra.flat ?? []); return true
  }
  const YAW = [90, 180, 270, 0], mk = (m: string, x: number, y: number, yaw: number, up = 0): Placed => ({ model: m, p: [x, y, z + up], ang: [0, (yaw % 360 + 360) % 360, 0], scale: 1, solid: !!F[m] && (up === 0 || /crate|stretcher/.test(m) && !/crate_misc2/.test(m) || /crate_misc2/.test(m) && up < 30) })
  const spin = Math.floor(q.rnd() * 4); let rugs = 0, arts = 0
  const wallSet = (V: Set[], k: number): boolean => {
    for (const s of V) {
      const w = Math.max(...s.i.filter(i => !i[4]).map(i => Math.abs(i[2]) + wide(i[0], i[3]))), c: [number, number, number][] = []
      for (let n = 0; n < 4; n++) { const d = (n + spin + k * 2) % 4, lo = d % 2 ? y0 : x0, hi = d % 2 ? y1 : x1, room = hi - lo - 2 * w - 4; if (room < 0) continue
        for (let e = 0; e <= room; e += 9) { const a = lo + 2 + w + e, off = Math.abs(a - (lo + hi) / 2) / Math.max(1, hi - lo); c.push([d, a, (s.at === 'mid' ? off * 5 : s.at === 'corner' ? (.5 - off) * 5 : off) + n * .7]) } if (room > 1) c.push([d, hi - 2 - w, (s.at === 'corner' ? 0 : 1.5) + n * .7]) }
      for (const [d, a] of c.sort((p, r) => p[2] - r[2])) {
        const r = YAW[d] * Math.PI / 180, co = Math.cos(r), si = Math.sin(r), bx = d === 1 ? x1 : d === 3 ? x0 : a, by = d === 0 ? y0 : d === 2 ? y1 : a, w2 = (o: number, l: number): [number, number] => [bx + o * co - l * si, by + o * si + l * co]
        const first = s.i.find(i => i[1] === null); if (first && q.high(d, a - w + 1, a + w - 1) < Math.min(118, F[first[0]][3])) { if (s.i.filter(i => !i[4] && i[1] === null).some(i => { const m = d === 0 || d === 1 ? -i[2] : i[2], e = wide(i[0], i[3]) - 1; return q.high(d, a + m - e, a + m + e) < Math.min(118, F[i[0]][3]) })) continue }
        const L = s.i.map(i => { const [x, y] = w2(i[1] ?? 2.5 - back(i[0], i[3]), i[2]); return mk(i[0], x, y, YAW[d] + (i[3] ?? 0) + (/chair/.test(i[0]) && !i[4] ? (q.rnd() - .5) * 16 : 0), i[4] ?? 0) }), flat: Slab[] = []
        const rect = (p: [number, number], v: [number, number], h0: number, h1: number, sh: string) => flat.push({ b: [Math.min(p[0], v[0]), Math.min(p[1], v[1]), z + h0, Math.max(p[0], v[0]), Math.max(p[1], v[1]), z + h1], sh })
        if (s.rug && T.rug && !rugs) rect(w2(s.rug[0], -s.rug[2]), w2(s.rug[1], s.rug[2]), 0, .5, T.rug)
        if (flat.some(f => f.b[0] < x0 + 2 || f.b[1] < y0 + 2 || f.b[3] > x1 - 2 || f.b[4] > y1 - 2)) flat.length = 0
        const rug = flat.length; if (s.shelf && q.high(d, a - s.shelf, a + s.shelf) > 100) { rect(w2(1, -s.shelf), w2(11, s.shelf), 72, 74, q.board); for (let e = -s.shelf + 14; e < s.shelf - 8; e += 26) { const [x, y] = w2(6, e); L.push(mk(e % 4 ? 'bottles' : 'bookrow', x, y, YAW[d], 74)) } }
        const ar = s.art && T.art && q.high(d, a - 46, a + 46) > 100 ? T.art[arts % T.art.length] : null; if (ar) { const [x, y] = w2(/oval/.test(ar) ? 3.2 : .3, 0); L.push(mk(ar, x, y, YAW[d], 78)) }
        if (put(L, { flat, low: s.low })) { if (rug) rugs++; if (ar) arts++; return true }
      }
    } return false
  }
  /** a group in the middle of the room, x and y from its centre; `turn` also tries it turned by 90 degrees */
  const isle = (l: It[], cx: number, cy: number, turn = false, slab?: [number, number, string]): boolean => { for (const t of turn ? (x1 - x0 > y1 - y0 ? [90, 0] : [0, 90]) : [0]) { const c = t ? 0 : 1, s = t ? 1 : 0, L = l.map(i => mk(i[0], cx + (i[1] ?? 0) * c - i[2] * s, cy + (i[1] ?? 0) * s + i[2] * c, t + (i[3] ?? 0) + (/chair/.test(i[0]) ? (q.rnd() - .5) * 18 : 0), i[4] ?? 0)), h = slab ? [slab[t ? 1 : 0], slab[t ? 0 : 1]] : null, flat = h && cx - h[0] > x0 + 2 && cx + h[0] < x1 - 2 && cy - h[1] > y0 + 2 && cy + h[1] < y1 - 2 ? [{ b: [cx - h[0], cy - h[1], z, cx + h[0], cy + h[1], z + .5], sh: slab![2] }] : []; if (put(L, { flat })) return true } return false }
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, WX = x1 - x0, WY = y1 - y0, spots: [number, number][] = []; for (const fy of [0, -.12, .12, -.24, .24]) for (const fx of [0, -.12, .12, -.24, .24]) spots.push([mx + fx * WX, my + fy * WY]); spots.sort((a, b) => Math.hypot(a[0] - mx, a[1] - my) - Math.hypot(b[0] - mx, b[1] - my))
  const some = (l: It[], turn = true, slab?: [number, number, string]) => spots.some(p => isle(l, p[0], p[1], turn, slab))
  const chairs = (m: string, d: number, ys: number[]): It[] => ys.flatMap(y => [[m, -d, y, 0], [m, d, y, 180]] as It[])
  const TABLE: It[] = [['smallfoldingtable', 0, 0], ['plainchair', -42, -14, 0], ['plainchair', 42, 14, 180], ['bottle_wine', 6, 12, 0, 31], ['light_lantern_on', -8, -14, 30, 31]]
  const middle = () => {
    if (T.mid === 'dining') { const big: It[] = [['longdiningtable', 0, 0], ...chairs('plainchair', 40, [-36, 0, 36]), [kind === 'hall' ? 'lamp_ornate_on' : 'vaseflowers', 0, 0, 0, 35], ['bottle_wine', 8, 30, 0, 35], ['bookopen', -8, -34, 60, 35]]
      if (WX * WY > (kind === 'hall' ? 40000 : 62000)) some(big, true, kind === 'hall' ? [82, 92, RED] : undefined) || some(TABLE) }
    else if (T.mid === 'table') { some([...TABLE, ['plainchair', 4, -52, 90], ['plainchair', -4, 54, 270]]) || some(TABLE) || some([['smallfoldingtable', 0, 0], ['bottle_wine', 6, 12, 0, 31]]) }
    else if (T.mid === 'map') { const M: It[] = [['longdiningtable', 0, 0], ['artillerymap2', -4, -8, 90, 36], ['phoneplain', 10, 40, 0, 35], ['lamp_desk_on', -10, 44, 0, 35], ['bookopen', 8, -38, 20, 35]]; WX * WY > 52000 && (some([...M, ['plainchair', -42, 14, 0], ['plainchair', 42, -16, 180]]) || some(M)) || some([['smallfoldingtable', 0, 0], ['artillerymap2', 0, 0, 0, 32], ['chair_office', -46, 0, 0]]) }
    else if (T.mid === 'cafe') { const nX = Math.max(1, Math.floor((WX - 60) / 140)), nY = Math.max(1, Math.floor((WY - 60) / 140)); for (let i = 0; i < nX; i++) for (let j = 0; j < nY; j++) { const x = x0 + WX * (i + .5) / nX, y = y0 + WY * (j + .5) / nY, l: It[] = [['smallfoldingtable', 0, 0], ['plainchair', -42, 0, 0], ['plainchair', 42, 0, 180], ['bottle_wine', 4, 10, 0, 31], [(i + j) % 2 ? 'bottle_beer' : 'vaseflowers', -6, -8, 0, 31]]; isle(l, x, y, true) || isle(l.slice(0, 2).concat(l.slice(3)), x, y, true) } }
    else if (T.mid === 'rows') { // desks look at the teacher's table
      const t: It[] = [['desk_rolltop', 0, 0, 180], ['bookopen', 0, 0, 0, 39], ['chair_office', -34, 0, 0]]; const along = WX >= WY, turned = (l: It[]): It[] => along ? l : l.map(([m, a, b, r, u]) => [m, -b, a ?? 0, (r ?? 0) + 90, u])
      const len = along ? WX : WY, wid = along ? WY : WX, pt = (a: number, b: number): [number, number] => along ? [x0 + a, y0 + b] : [x0 + b, y0 + a]; for (const f of [.5, .35, .65, .25, .75]) if (isle(turned(t), ...pt(64, wid * f))) break
      const pupil: It[] = [['smallfoldingtable', 0, 0], ['chair_utility', 40, -14, 180], ['chair_utility', 40, 16, 180], ['bookopen', 6, -14, 180, 31]], nb = Math.max(1, Math.floor((wid - 30) / 104)); for (let a = 156; a < len - 56; a += 98) for (let k = 0; k < nb; k++) for (const v of [0, 12, -12, 24, -24]) if (isle(turned(pupil), ...pt(a, wid * (k + .5) / nb + v))) break }
    else if (T.mid === 'racks') { const l: It[] = [['bookshelvewide', -8.5, 0, 180], ['bookshelvewide', 8.5, 0, 0]]; WX * WY > 60000 && some(l) || some([['smallfoldingtable', 0, 0], ['crate_misc2', 0, -10, 8, 31], ['vaseflowers', 4, 18, 0, 31]]) }
    else if (T.mid === 'crates') { const m = T.crate![0], four: It[] = [[m, -14.5, -25, 0], [m, 14.5, -25, 2], [m, -14.5, 25, 0], [m, 14.5, 25, -2], [m, -14, -24, 2, 27], [m, 14, 24, -2, 27]], two: It[] = [[m, 0, -25, 0], [m, 0, 25, 2], [m, 1, -14, 4, 27]]; if (WX * WY > 90000) { let n = 0; for (const p of [[-.24, -.2], [.24, .2], [.24, -.2], [-.24, .2]]) if (n < 2 + WX * WY / 200000 && isle(n % 2 ? two : four, mx + p[0] * WX, my + p[1] * WY, true)) n++; if (!n) some(two) } else some(two) }
  }
  // what the room is for comes first, then the table in the middle, then the rest
  const n = T.n ?? 6; let done = 0; T.wall.forEach((V, k) => { if (k === (T.mid === 'rows' ? 0 : 1)) middle(); if (done < n && wallSet(V, k)) done++ }); if (T.wall.length === 1) middle()
  if (WX * WY > 45000) (T.more ?? []).slice(0, Math.ceil(WX * WY / 26000)).forEach((V, k) => wallSet(V, T.wall.length + k))
  // chest-high things in the room are cover, on the sides where a man has room to stand
  const free = reach(solid); for (const p of props) { const g = F[p.model]; if (!p.solid || p.p[2] > z + 1 || !/counter|crate_misc1|bookshelvewide/.test(p.model)) continue; const b = furnitureBox(p)!, top = Math.max(b[5], ...props.filter(o => o.solid && o.p[2] > z + 1 && Math.hypot(o.p[0] - p.p[0], o.p[1] - p.p[1]) < 24).map(o => o.p[2] + F[o.model][3])) - z; if (top > 60 || g[3] < 20) continue
    for (const e of [0, 180]) { const f = (p.ang[1] + e) * Math.PI / 180, d = g[1] + 19, x = p.p[0] - Math.cos(f) * d, y = p.p[1] - Math.sin(f) * d; if (x < x0 + 16 || y < y0 + 16 || x > x1 - 16 || y > y1 - 16 || solid.some(u => hits([x, y, x, y], u, 15)) || !free([x, y]) || covers.some(c => Math.hypot(c.o[0] - x, c.o[1] - y) < 60)) continue; covers.push({ o: [x, y, z], yaw: ((p.ang[1] + e) % 360 + 360) % 360, cls: top > 38 ? 'stand' : 'crouch' }) } }
  // the counters are built, not models
  for (const p of props.filter(o => o.model === 'counter')) { const b = furnitureBox(p)!, sw = Math.abs(Math.sin(p.ang[1] * Math.PI / 180)) > .5; slabs.push({ b: [b[0] + 2, b[2] + (sw ? 2 : 0), z, b[1] - 2, b[3] - (sw ? 2 : 0), z + 39], sh: q.board }, { b: [b[0], b[2], z + 39, b[1], b[3], z + 42], sh: q.board }) }
  return { props: props.filter(o => o.model !== 'counter'), slabs, covers }
}
