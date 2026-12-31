/** The building generator: every wall is divided into parts (wall, window, door ...), every room is furnished. */
import { Brush, box, convex, cross, dot, prism, planeOf, sub, uvVectors, CAULK, caulked } from './mapfile.ts'
import type { Sides, V3 } from './mapfile.ts'
import type { L, Obj } from './schema.ts'
import { dadoTop, finishOf, isGrand } from './finish.ts'
import { FLOOR_H, STEPS, floorAt, hOf, zOf } from './storey.ts'
import { RAIL, deckAt, onEdge, isPlat, platParts, railParts, railRuns, sizeOfPlat } from './step.ts'
import type { Finish } from './finish.ts'
import type { Sink } from './skin.ts'
import { buried, gableOf, inOf, isStone, isTimber, outOf, sinkOf } from './skin.ts'
import { houseDoors, houseRects, slab } from './world.ts'
import { BUILT, builtBrushes, rugBrushes } from './built.ts'
import { furnishRoom, furnitureBox, lieUp } from './rooms.ts'
import type { Placed } from './rooms.ts'
import { EYE, HALF, STAIR_D, WAY_H, emptyFloor, frame, layFloor, sizeOf, stairParts, stairRect, stairWalls, tiles } from './plan.ts'
import type { PFloor, PItem, PStair, PWall, Plan, Rect, Region } from './plan.ts'
export { furnitureBox }

import { dressOf, front, room, casing, roomFin, winDim, winKind, winTrim } from './facade.ts'
import type { Bay, Put as Lay } from './facade.ts'
import { LEAVES } from './windows.ts'
import { BURNT, MARK, addFire, addSmoke, floorMark, noRuin, pile, plug, rng } from './ruin.ts'
import type { Ruin } from './ruin.ts'
import { dress, onShut, smashes, winBox, winEff, winTop } from './windows.ts'
import type { WinSpot } from './windows.ts'
import { Patch } from './mapfile.ts'
import { Xf } from './mapfile.ts'
import { CEIL, FOOT, LID, LIDKEY, bodOf, cellarOf, hatchRect, lidOf, rungs } from './cellar.ts'
import { hatchSides, lidState } from './hatch.ts'
import { legKind, liftOf, stepsOf, stepsRun } from './legs.ts'
import type { Pit } from './cellar.ts'
import { LOWCEIL, LOWTOP, RING, insideOf } from './cellarshape.ts'
export interface Kit { l: L; side: 'us' | 'uk' | 'ru'; out: string; base: string; trim: string; corner?: string; inn: string[]; floor: string; ceil: string; roof: string; door: string; shut: string; beams?: boolean; /** what stands around inner doorways */ frame?: string }
const n = 'normandy/', NW = n + 'walls/', NF = n + 'floors/', ND = n + 'doors/wood@', NT = n + 'trim/', BM = NT + 'wood@trim_beam1', ST = NT + 'wood@trim_strip2', COL = NT + 'rock@column1unsat', BT = NT + 'brick@bricktrim2_altworn', PL = NW + 'plaster@basewall_common2', SH = n + 'windows/wood@', GR = NF + 'concrete@grayconc1', BD = NF + 'wood@barnboard1', BR = NF + 'wood@barnboard1rd', PQ = 'austria/floors/wood@chateauflr_parquet', HF = 'denmark/floors/wood@hotel_floor1'
const P1 = NW + 'paper@fleur_wcoldpapr1', P2 = NW + 'paper@strip_wcoldpapr1tan', P3 = NW + 'paper@fleur_wcoldpapr2', P4 = NW + 'paper@strip_oldpapr1tan'
export const KITS: Record<string, Kit> = {
  stone: { l: ['Normandiya taşı', 'Normandy stone'], side: 'us', out: NW + 'rock@normandy_wtorn1', base: NW + 'rock@normndy_extvillage1', trim: BM, corner: COL, inn: [P1, PL, P2], floor: BD, ceil: PL, roof: n + 'roof/wood@shingles1', door: ND + 'wooddoor1', shut: SH + 'shutter_old1', beams: true },
  village: { l: ['Köy taşı', 'Village stone'], side: 'us', out: NW + 'rock@normndy_extvillage1', base: NW + 'rock@normandy_wtorn1', trim: BM, corner: COL, inn: [PL, P4], floor: BR, ceil: PL, roof: n + 'roof/brick@tileroof1', door: ND + 'woodendoor1', shut: SH + 'shutter4b', beams: true },
  white: { l: ['Beyaz badana', 'Whitewash'], side: 'us', out: NW + 'concrete@dirtywhite_wallwthrd', base: NW + 'rock@normndy_extvillage1', trim: ST, corner: COL, inn: [P3, P2, PL], floor: BD, ceil: PL, roof: n + 'roof/wood@shingles1', door: ND + 'woodendoor1_green', shut: SH + 'shutter_g' },
  brick: { l: ['Eski tuğla', 'Weathered brick'], side: 'us', out: NW + 'brick@wtornwall_lg1b', base: NW + 'rock@normndy_extvillage1', trim: ST, corner: BT, inn: [P2, P1, PL], floor: BR, ceil: PL, roof: n + 'roof/brick@tileroof1', door: ND + 'door_paned', shut: SH + 'shutter4b' },
  redbrick: { l: ['Kırmızı tuğla', 'Red brick'], side: 'us', out: NW + 'brick@redbrick1', base: NW + 'rock@normndy_extvillage1', trim: COL, corner: COL, inn: [P4, P3, PL], floor: BD, ceil: PL, roof: n + 'roof/rock@slate_shingles1moss', door: ND + 'grndoor_win', shut: SH + 'shutter_old1' },
  wood: { l: ['Ahşap ahır', 'Wooden barn'], side: 'us', out: 'austria/walls/wood@siding_camp', base: NW + 'rock@normndy_extvillage1', trim: BM, inn: [BD], floor: BD, ceil: BD, roof: n + 'roof/metal@tinroof_desat', door: ND + 'barndoor1', shut: SH + 'shutter_old1', beams: true },
  concrete: { l: ['Beton sığınak', 'Concrete bunker'], side: 'us', out: 'belgium/walls/concrete@bunkerext', base: 'belgium/walls/concrete@bunkerext', trim: GR, inn: [GR], floor: GR, ceil: GR, roof: 'belgium/roofs/concrete@bunker_roof', door: 'industrial/metal@bunkerdoor1', shut: SH + 'shutter_old1' },
  churchbrick: { l: ['İngiliz tuğlası', 'English brick'], side: 'uk', out: NW + 'brick@churchwall2', base: 'germany/walls/rock@dam_cutstonewall1', trim: COL, corner: COL, inn: [P2, P4, PL], floor: HF, ceil: PL, roof: 'germany/roof/rock@slate_shinglesblue', door: ND + 'door_paned', shut: SH + 'shutter_g' },
  brick2: { l: ['Liman tuğlası', 'Harbour brick'], side: 'uk', out: NW + 'brick@brick2', base: BT, trim: ST, inn: [PL, P2], floor: GR, ceil: PL, roof: 'germany/roof/rock@slate_shinglesblue', door: 'denmark/doors/wood@harbor_warehousedoor1', shut: SH + 'shutter_old1' },
  tudor: { l: ['Ahşap kirişli ev', 'Half-timbered'], side: 'uk', out: NW + 'plaster@tudorwall1b', base: 'germany/walls/rock@damface2', trim: BM, corner: BM, inn: [P3, P1, PL], floor: HF, ceil: PL, roof: n + 'roof/wood@shingles1', door: ND + 'wooddoor4', shut: SH + 'shutter4b', beams: true },
  dam: { l: ['Baraj taşı', 'Cut stone'], side: 'uk', out: 'germany/walls/rock@dam_cutstonewall1', base: 'germany/walls/rock@damface2', trim: COL, corner: COL, inn: [PL, 'austria/walls/plaster@chateauwall_flat'], floor: 'austria/floors/rock@marblefloor_chateau', ceil: PL, roof: 'germany/roof/rock@slate_shinglesblue', door: 'austria/doors/wood@chateau_exteriordoor', shut: SH + 'shutter_g' },
  barracks: { l: ['Kışla tahtası', 'Barracks boards'], side: 'uk', out: 'austria/walls/wood@barracksext_siding2mldy', base: GR, trim: ST, inn: [BD], floor: BR, ceil: BD, roof: n + 'roof/metal@tinroof_desat', door: ND + 'wooddoor4', shut: SH + 'shutter_old1', beams: true },
  hut: { l: ['Kamp barakası (koyu tahta)', 'Camp hut (dark boards)'], side: 'uk', out: 'russia/walls/wood@shackwall1', base: 'russia/walls/wood@shackwall1wtorn', trim: BM, inn: ['austria/walls/wood@barracksext_siding2slat'], floor: BR, ceil: n + 'ceiling/wood@rooflattice1flat', roof: n + 'roof/metal@tinroof_desat', door: ND + 'trenchdoor', shut: 'austria/trim/wood@shutter_camp', beams: true },
  chateau: { l: ['Konak', 'Manor'], side: 'uk', out: 'austria/walls/rock@chateauwall_ext1', base: 'germany/walls/rock@dam_cutstonewall1', trim: COL, corner: COL, inn: ['austria/walls/plaster@chateauwall_flat', P1], floor: PQ, ceil: PL, roof: 'germany/roof/rock@slate_shinglesblue', door: 'austria/doors/wood@chateau_exteriordoor', shut: SH + 'shutter_g' },
  field: { l: ['Cephe sığınağı', 'Field bunker'], side: 'us', out: 'belgium/walls/concrete@bunkerext', base: 'belgium/walls/concrete@bunkerext', trim: 'belgium/walls/concrete@bunkerext', frame: 'belgium/trim/metal@bunker_doorframe', inn: ['belgium/walls/concrete@bunkerext'], floor: 'industrial/concrete@fctry_concfloor1', ceil: 'belgium/ceiling/concrete@ceiling_bunker', roof: 'belgium/roofs/concrete@bunker_roof', door: 'industrial/metal@armoreddoor1', shut: SH + 'shutter_old1' },
  stalinbrick: { l: ['Stalingrad tuğlası', 'Stalingrad brick'], side: 'ru', out: NW + 'brick@damagedwall1_p1', base: 'russia/walls/concrete@stalin1', trim: GR, inn: [PL, P4], floor: BR, ceil: PL, roof: 'belgium/roofs/concrete@bunker_roof', door: ND + 'woodendoor1_burned', shut: SH + 'shutter_old1' },
  stalin: { l: ['Sovyet betonu', 'Soviet concrete'], side: 'ru', out: 'russia/walls/concrete@stalin1_brt', base: 'russia/walls/concrete@stalin1', trim: COL, corner: COL, inn: [P2, PL, P4], floor: PQ, ceil: PL, roof: 'belgium/roofs/concrete@bunker_roof', door: ND + 'door_4stnplaster', shut: SH + 'shutter4b' },
  shack: { l: ['İzba (ahşap)', 'Izba (wood)'], side: 'ru', out: 'russia/walls/wood@shackwall1wtorn', base: 'russia/walls/concrete@stalin1', trim: BM, corner: BM, inn: [BD], floor: BD, ceil: BD, roof: 'belgium/roofs/snow@rooftop_tt2', door: 'belgium/doors/wood@winterdoor_rustic1', shut: SH + 'shutter4b', beams: true },
  redfactory: { l: ['Fabrika tuğlası', 'Factory brick'], side: 'ru', out: NW + 'brick@red1_wtorn1', base: 'belgium/walls/concrete@exterior_holwall1', trim: GR, corner: BT, inn: [NW + 'brick@red1_wtorn1'], floor: GR, ceil: GR, roof: n + 'roof/metal@tinroof_desat', door: 'industrial/wood@factorydoor', shut: SH + 'shutter_old1' },
  berlin: { l: ['Berlin sıvası', 'Berlin plaster'], side: 'ru', out: 'belgium/walls/concrete@exterior_holwall1', base: 'belgium/walls/concrete@extbunkerwall2_dusted', trim: COL, corner: COL, inn: [P3, P1, PL], floor: PQ, ceil: PL, roof: n + 'roof/brick@tileroof1', door: ND + 'door_4stnplaster', shut: SH + 'shutter_g' },
}
export const kit = (k: string) => KITS[k] ?? KITS.stone
export { FLOOR_H }
export const WALL_T = 12
/** how far a door leaf reaches into its frame */
const LAP = .4, BASE_H = FLOOR_H
/** room a man needs around a machine gun: with less the game narrows its arc until he lets go of it */
const GUNROOM = 68
export const bays = (len: number) => Math.max(1, Math.floor((len - 40) / 112))
/** parts of a wall */
export const BAYS: { id: number; l: L }[] = [{ id: 0, l: ['Duvar', 'Wall'] }, { id: 1, l: ['Pencere', 'Window'] }, { id: 2, l: ['Kapı', 'Door'] }, { id: 4, l: ['Vitrin', 'Shop window'] }, { id: 5, l: ['Kapalı panjur', 'Closed shutters'] }, { id: 6, l: ['Geniş kapı', 'Wide gate'] }, { id: 7, l: ['Tahtalı pencere', 'Boarded window'] }, { id: 3, l: ['Yıkık', 'Broken'] }]
export const DOORS: [string, L][] = [['open', ['F ile açılır', 'Opens with F']], ['kick', ['Tekmeyle açılır', 'Kicked open']], ['break', ['Ateşle ya da patlamayla kırılır', 'Breaks when shot or blown up']], ['both', ['F ile açılır, ateşle de kırılır', 'Opens with F and breaks when shot']], ['bomb', ['Bomba kurulup patlatılır', 'Blown open with a planted bomb']], ['locked', ['Kilitli, istersen bir olay açar', 'Locked, an event can open it']], ['none', ['Kapısız boşluk', 'No door']]]
export const DOORLOOKS: string[] = [...['barndoor1', 'door_4stnplaster', 'door_paned', 'grndoor_win', 'wooddoor1', 'wooddoor4', 'woodendoor1', 'woodendoor1_green', 'woodendoor1_burned', 'trenchdoor'].map(q => ND + q), 'industrial/metal@armoreddoor1', 'industrial/metal@bunkerdoor1', 'industrial/wood@factorydoor', 'global_use/wood@door1ver2', 'global_use/wood@shedoor_outer', 'denmark/doors/metal@hoteldenmark_doorext1a', 'denmark/doors/wood@harbor_warehousedoor1', 'belgium/doors/wood@winterdoor_rustic1', 'belgium/doors/wood@winterdoor_broke1', 'belgium/doors/metal@hdsnowy_doorext1a', 'austria/doors/metal@celldoor', 'austria/doors/metal@chateau_heavydoor', 'austria/doors/wood@chateau_exteriordoor', 'austria/doors/wood@chateau_dngndoor1', 'reichstag/wood@reichstag_door1', 'reichstag/wood@reichstag_door2']

/** pictures of doors whose handle is on the left; on all others it is on the right or in the middle */
const LEFT = /door_4stnplaster|armoreddoor1|grndoor_win|trenchdoor|\/wood@woodendoor1/
/** a point where an open leaf stands or swings against whoever is there, on either side of the wall */
export const underLeaf = (D: Door[], o: V3, r = 24): boolean => D.some(d => { if (Math.abs(o[2] - d.mid[2]) > 40) return false; const len = 2 * Math.hypot(d.mid[0] - d.hinge[0], d.mid[1] - d.hinge[1]); return [95, -95].some(a => { const f = (d.leaf + a) * Math.PI / 180, x = o[0] - d.hinge[0], y = o[1] - d.hinge[1], k = Math.max(0, Math.min(len, x * Math.cos(f) + y * Math.sin(f))); return Math.hypot(x - k * Math.cos(f), y - k * Math.sin(f)) < r }) })
/** the barred door of a prison cell, cut out of its picture: one sees and shoots through the bars. The picture has an arch on top: what stands beside it belongs to the wall */
export const CELLDOOR = 'austria/doors/metal@celldoor', BARS = 'austria/transparents/metal_masked@ironfence1a', DOORIRON = 'industrial/metal@blackpipe'
const ARCH: [number, number][] = [[0, 59.9], [1.03, 63.42], [2.62, 68.23], [5.62, 73.03], [9.75, 76.88], [14.62, 79.76], [22.12, 81.68], [25.88, 81.68], [33.38, 79.76], [38.25, 76.88], [42.38, 73.03], [45.38, 68.23], [46.97, 63.42], [48, 59.9]]
/** along the wall, across it, up */
type Put = (a: number, v: number, z: number) => V3
/** a plate standing in the wall, its outline given along the wall and up */
function plate2(L: [number, number][], v0: number, v1: number, at: Put, sh: string, edge = sh): Brush {
  const c = L.reduce((s, q) => [s[0] + q[0] / L.length, s[1] + q[1] / L.length], [0, 0]), mid = at(c[0], (v0 + v1) / 2, c[1])
  const face = (v: V3[], sh: string) => { const [n, d] = planeOf([v[0], v[2], v[1]]); return { v: n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] < d ? v : [...v].reverse(), sh } }
  return convex([face(L.map(q => at(q[0], v0, q[1])), sh), face(L.map(q => at(q[0], v1, q[1])), sh), ...L.map((q, i) => { const r = L[(i + 1) % L.length]; return face([at(q[0], v0, q[1]), at(r[0], v0, r[1]), at(r[0], v1, r[1]), at(q[0], v1, q[1])], edge) })])
}
/** the leaf between a0 and a1; `full` is the plain leaf, already hung: it knows which way round the picture is */
export function cellLeaf(full: Brush, a0: number, a1: number, z: number, at: Put): Brush[] {
  const k = (a1 - a0) / 48, R: Brush[] = [], sides = full.faces.map(f => ({ f, n: planeOf(f.p)[0] })).filter(q => Math.abs(q.n[2]) < .5), along = at(1, 0, 0), o = at(0, 0, 0)
  const cut = (L: [number, number][], v = 1.5, sh = CELLDOOR) => {
    const b = plate2(L.map(q => [a0 + q[0] * k, z + q[1] * k]), -v, v, at, sh, sh === CELLDOOR ? DOORIRON : 'common/nodraw'), us = L.map(q => q[0]), zs = L.map(q => q[1]), u0 = Math.min(...us) / 48, u1 = Math.max(...us) / 48, t0 = 1 - Math.max(...zs) / 82, t1 = 1 - Math.min(...zs) / 82
    for (const f of b.faces) { if (f.sh !== sh) continue; const [n] = planeOf(f.p), w = sides.find(q => q.n[0] * n[0] + q.n[1] * n[1] > .9), up = -n[1] * (along[0] - o[0]) + n[0] * (along[1] - o[1]) > 0; f.mir = !!w?.f.mir; f.crop = up !== f.mir ? [u0, u1, t0, t1] : [1 - u1, 1 - u0, t0, t1] }
    b.fit = [(u1 - u0) * 48 * k, (t1 - t0) * 82 * k]; R.push(b)
  }
  const Q = (u0: number, u1: number, z0: number, z1: number): [number, number][] => [[u0, z0], [u1, z0], [u1, z1], [u0, z1]]
  cut(Q(0, 48, 0, 29)); cut(Q(0, 14, 29, 58)); cut(Q(34, 48, 29, 58)); cut(Q(14, 34, 29, 32)); cut(Q(14, 34, 55, 58)); cut([[0, 58], [48, 58], ...[...ARCH].reverse()])
  const g = plate2(Q(14, 34, 32, 55).map(q => [a0 + q[0] * k, z + q[1] * k]), -.5, .5, at, BARS, 'common/nodraw'); for (const f of g.faces) if (f.sh === BARS) f.t = [0, 0, 0, .125, .25, 0, 0, 0, 0]; R.push(g); return R
}
/** the wall over the arch of such a door, up to the top of the doorway */
export function cellArch(a0: number, a1: number, z: number, top: number, half: number, at: Put, sh: string): Brush[] {
  const k = (a1 - a0) / 48, P = ARCH.map(([u, v]): [number, number] => [a0 + u * k, z + v * k + .4]); return P.slice(1).map((q, i) => plate2([P[i], q, [q[0], top], [P[i][0], top]], -half, half, at, sh))
}
/** pictures that show both leaves of a double door: each leaf gets its half */
export const PAIR = /barndoor1|door_paned|factorydoor|harbor_warehousedoor1|chateau_heavydoor|chateau_dngndoor1/
/** the handle belongs on the side away from the hinge, seen from the front as well as from behind. So the two leaves of a double door have theirs in the middle */
/** a straight piece of wood between two points; `u` and `v` are half its thickness, square to its length and to each other */
export function bar(a: V3, b: V3, u: V3, v: V3, sh: string): Brush {
  const c = (p: V3, i: number, j: number): V3 => [0, 1, 2].map(k => p[k] + i * u[k] + j * v[k]) as V3, m = [0, 1, 2].map(k => (a[k] + b[k]) / 2) as V3, R: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  const F = [R.map(q => c(a, ...q)), R.map(q => c(b, ...q)), ...R.map((q, i) => { const w = R[(i + 1) % 4]; return [c(a, ...q), c(b, ...q), c(b, ...w), c(a, ...w)] })]
  return convex(F.map(l => ({ v: dot(cross(sub(l[1], l[0]), sub(l[2], l[0])), sub(l[0], m)) < 0 ? [...l].reverse() : l, sh })))
}
export function hang(b: Brush, hinge: V3, two = false): Brush {
  const v = b.verts(), m = [0, 1].map(k => (Math.min(...v.map(p => p[k])) + Math.max(...v.map(p => p[k]))) / 2)
  for (const f of b.faces) { const [n] = planeOf(f.p); if (Math.abs(n[2]) > .5) continue; const right = (hinge[0] - m[0]) * -n[1] + (hinge[1] - m[1]) * n[0] > 0; if (two && PAIR.test(f.sh)) f.half = right ? 1 : 0; else f.mir = right !== LEFT.test(f.sh) }
  return b
}

export interface Annex { side: number; w: number; l: number; fl: number; roof: string; off?: number }
/** one block of the building in its own coordinates */
interface Unit { pre: string; x: number; y: number; w: number; l: number; fl: number; roof: string; skip: number }
export function units(o: Obj): Unit[] {
  const U: Unit[] = [{ pre: '', x: 0, y: 0, w: o.d.w, l: o.d.l, fl: o.d.fl, roof: o.d.roof, skip: -1 }], a: Annex | undefined = o.d.annex
  if (a?.w) { const s = a.side, k = a.off ?? 0; U.push({ pre: 'a', x: s % 2 ? (s === 1 ? 1 : -1) * (o.d.w + a.w) / 2 : k, y: s % 2 ? k : (s === 2 ? 1 : -1) * (o.d.l + a.l) / 2, w: a.w, l: a.l, fl: Math.min(a.fl, 4), roof: a.roof, skip: (s + 2) % 4 }) }
  return U
}
/** the two styles of bare concrete: no frames, no shutters, low wide windows */
export const isConc = (style: string): boolean => style === 'concrete' || style === 'field'
/** goes the house up or down on stairs */
const flights = (o: Obj): boolean => !!o.d.stairs && o.d.fl > 1 || bodOf(o) === 'stairs'
const lenOf = (u: Unit, s: number) => s % 2 ? u.l : u.w
export function bayOf(o: Obj, side: number, fl: number, bay: number, pre = ''): number {
  const k = bayRaw(o, side, fl, bay, pre), q = sinkOf(o); if (!q || !k && fl !== 1) return k; const u = units(o)[pre ? 1 : 0]; if (!u) return k
  const n = bays(lenOf(u, side)), len = side % 2 ? u.l - 24 : u.w, at = (b: number, e = 0): number => { const c = -len / 2 + (b + .5 + e) * len / n, [x, y] = side === 0 ? [c, -u.l / 2] : side === 1 ? [u.w / 2, c] : side === 2 ? [c, u.l / 2] : [-u.w / 2, c]; return buried(o, u.x + x, u.y + y) - zOf(o, fl) }
  // the way out onto the earth: a door in the upper storey, where no stairs are
  if (!pre && fl === 1 && side === q.s && k !== 2 && Math.abs(q.h - hOf(o, 0)) <= 16 && !o.d.bays?.[`${side}-1-${bay}`] && o.d.sinkdoor !== false && o.d.fl > 1 && !(o.d.annex?.w && o.d.annex.side === side && o.d.annex.fl > 1)) { const m = Math.floor(n / 2), L = Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(a - m) - Math.abs(b - m)), own = L.some(i => [2, 6].includes(o.d.bays?.[`${side}-1-${i}`])), to = own ? -1 : L.find(i => !behindStairs(o, u, side, 0, -len / 2 + (i + .5) * len / n, 40) && !behindStairs(o, u, side, 1, -len / 2 + (i + .5) * len / n, 40)); if (to === bay) return 2 }
  // every way in below lies under the earth: one opens at the free side
  if (!pre && !fl && side === (q.s + 2) % 4 && k !== 2 && k !== 6 && freeDoor(o, u, q) === bay) return 2
  if (!k || !pre && o.d.annex?.w && o.d.annex.side === side && fl < o.d.annex.fl && k === 2) return k
  const h = Math.max(at(bay), at(bay, .3), at(bay, -.3)); return h > (k === 2 || k === 6 ? 14 : k === 4 ? 20 : 26) ? 0 : k
}
function freeDoor(o: Obj, u: Unit, q: Sink): number {
  if (o.d.annex?.w && o.d.annex.side === (q.s + 2) % 4) return -1
  for (let s = 0; s < 4; s++) { if (s === q.s || o.d.annex?.w && o.d.annex.side === s) continue; const n = bays(lenOf(u, s)), len = s % 2 ? u.l - 24 : u.w; for (let b = 0; b < n; b++) { const k = bayRaw(o, s, 0, b); if (k !== 2 && k !== 6) continue; const c = (e: number) => -len / 2 + (b + .5 + e) * len / n, h = (e: number) => s === 0 ? buried(o, c(e), -u.l / 2) : s === 1 ? buried(o, u.w / 2, c(e)) : s === 2 ? buried(o, c(e), u.l / 2) : buried(o, -u.w / 2, c(e)); if (Math.max(h(0), h(.3), h(-.3)) <= 14) return -1 } }
  const s = (q.s + 2) % 4, n = bays(lenOf(u, s)), len = s % 2 ? u.l - 24 : u.w, m = Math.floor(n / 2); return Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(a - m) - Math.abs(b - m)).find(i => o.d.bays?.[`${s}-0-${i}`] === undefined && !behindStairs(o, u, s, 0, -len / 2 + (i + .5) * len / n, 40)) ?? -1
}
/** a door of an upper storey that opens onto the earth beside the house */
const onEarth = (o: Obj, u: Unit, p: V3, f: number) => f > 0 && Math.abs(buried(o, p[0], p[1]) - zOf(o, f)) <= 16
function bayRaw(o: Obj, side: number, fl: number, bay: number, pre = ''): number {
  if (o.d.cellar) return 0
  const v = o.d.bays?.[`${pre}${side}-${fl}-${bay}`], u = units(o)[pre ? 1 : 0]; if (!u) return 0
  const k = bays(lenOf(u, side)), a = units(o)[1]
  if (!pre && a && (o.d.annex as Annex).side === side && fl < a.fl) { // the wall shared with the extension
    const len = side % 2 ? u.l - 24 : u.w, c = -len / 2 + (bay + .5) * len / k, m = side % 2 ? a.y : a.x, h = lenOf(a, side) / 2; if (Math.abs(c - m) < h + 30) { if (v === 0 || v === 2) return v; const mid = Math.round((m + len / 2) / (len / k) - .5); return bay === Math.max(0, Math.min(k - 1, mid)) ? 2 : 0 } }
  if (pre && side === u.skip) return 0 // above the roof of the house: a plain wall
  if (v !== undefined) return v
  const mid = Math.floor(k / 2), con = isConc(o.d.style)
  if (pre) return side === (u.skip + 2) % 4 ? 1 : fl === 0 && side === 0 && bay === mid ? 2 : bay % 2 ? 0 : 1
  if (fl === 0 && side === 0 && bay === mid) return 2
  if (con) return o.d.style === 'field' ? fl === o.d.fl - 1 ? 1 : 0 : fl === 0 && side !== 2 && k > 1 ? 1 : 0
  if (side === 0) return 1
  if (fl === 0 && side === 2 && bay === k - 1 && !flights(o)) return 2
  if (side === 2) return bay % 2 ? 0 : 1
  return fl === 0 && side === 3 && bay === 0 && flights(o) ? 2 : bay % 2 ? 1 : 0
}
export interface Door { key: string; prims: Brush[]; hinge: V3; mid: V3; leaf: number; kind: string; size: [V3, V3]; /** the leaf does not stay on its hinges: it is blown off */ off?: boolean; /** a hatch in the floor: it turns up */ lid?: boolean; /** the hatch before its turn, and the turn */ raw?: Brush[]; turn?: number; /** belongs to the cellar */ deep?: boolean }
export interface House { prims: Brush[]; doors: Door[]; /** doorways without a door */ gaps: { key: string; size: [V3, V3] }[]; nodes: V3[]; /** the nodes that only fill the rooms; the others are doorways and stairs */ fill: Set<V3>; covers: { o: V3; yaw: number; cls: string; out?: boolean }[]; props: Placed[]; /** furniture made of blocks */ built: Placed[]; lights: { p: V3; power: number; color: string }[]; ruin: Ruin; /** windows, also the shut ones */ /** sides of raised floors nobody walks over */ edges?: number[][]; wins: WinSpot[]; /** what the generator put into a room of a drawn house */ auto?: { f: number; r: number; props: Placed[]; slabs: { b: number[]; sh: string }[] }[] }
export const USES: Record<string, { l: L; f: string[][] }> = { // rooms per floor, the last row repeats
  home: { l: ['Ev', 'Home'], f: [['living', 'kitchen', 'study'], ['bedroom', 'bath', 'bedroom'], ['bedroom', 'store', 'study']] }, cafe: { l: ['Kafe', 'Café'], f: [['cafe', 'kitchen', 'store'], ['bedroom', 'living', 'bath']] }, shop: { l: ['Dükkân', 'Shop'], f: [['shop', 'store', 'office'], ['living', 'bedroom', 'kitchen']] },
  office: { l: ['Ofis / karargâh', 'Office / HQ'], f: [['office', 'radio', 'study'], ['study', 'office', 'store']] }, barracks: { l: ['Kışla', 'Barracks'], f: [['barracks', 'mess', 'armoury'], ['barracks', 'washroom', 'guard']] }, store: { l: ['Depo', 'Warehouse'], f: [['store', 'office', 'store']] }, workshop: { l: ['Atölye', 'Workshop'], f: [['workshop', 'store', 'office'], ['office', 'store', 'store']] },
  dorm: { l: ['Yatakhane', 'Dormitory'], f: [['dorm', 'mess', 'washroom'], ['dorm', 'dorm', 'wc']] }, hotel: { l: ['Otel', 'Hotel'], f: [['lobby', 'restaurant', 'galley'], ['bedroom', 'bath', 'bedroom']] }, restaurant: { l: ['Lokanta', 'Restaurant'], f: [['restaurant', 'galley', 'cellar'], ['living', 'bedroom', 'bath']] }, bar: { l: ['Meyhane', 'Tavern'], f: [['bar', 'cellar', 'kitchen'], ['bedroom', 'living', 'bath']] },
  police: { l: ['Karakol', 'Police station'], f: [['guard', 'cells', 'office'], ['office', 'archive', 'dorm']] }, prison: { l: ['Hapishane', 'Prison'], f: [['cells', 'guard', 'wc'], ['cells', 'cells', 'archive']] }, townhall: { l: ['Belediye', 'Town hall'], f: [['lobby', 'meeting', 'archive'], ['office', 'study', 'archive']] }, command: { l: ['Komuta merkezi', 'Command post'], f: [['command', 'radio', 'guard'], ['office', 'armoury', 'dorm']] }, armoury: { l: ['Cephanelik', 'Armoury'], f: [['armoury', 'store', 'guard'], ['armoury', 'workshop', 'store']] },
  post: { l: ['Postane', 'Post office'], f: [['post', 'archive', 'office'], ['living', 'bedroom', 'kitchen']] }, library: { l: ['Kütüphane', 'Library'], f: [['library', 'archive', 'study'], ['library', 'study', 'archive']] }, clinic: { l: ['Klinik', 'Clinic'], f: [['waiting', 'exam', 'pharmacy'], ['surgery', 'ward', 'washroom']] }, cinema: { l: ['Sinema', 'Cinema'], f: [['cinema', 'lobby', 'store'], ['office', 'store', 'store']] },
  barn: { l: ['Ahır', 'Barn'], f: [['barn', 'store', 'barn'], ['attic', 'attic', 'store']] }, garage: { l: ['Garaj', 'Garage'], f: [['garage', 'workshop', 'office'], ['store', 'office', 'store']] }, power: { l: ['Elektrik santrali', 'Power house'], f: [['power', 'workshop', 'office'], ['office', 'store', 'archive']] }, family: { l: ['Aile evi', 'Family home'], f: [['living', 'kitchen', 'music'], ['bedroom', 'kids', 'bath'], ['attic', 'study', 'attic']] },
  church: { l: ['Kilise', 'Church'], f: [['nave']] }, school: { l: ['Okul', 'School'], f: [['school', 'staff', 'mess'], ['school', 'library', 'lab']] }, hospital: { l: ['Hastane', 'Hospital'], f: [['ward', 'exam', 'waiting'], ['ward', 'surgery', 'pharmacy']] }, manor: { l: ['Konak', 'Manor'], f: [['hall', 'study', 'kitchen'], ['bedroom', 'study', 'bath']] }, radio: { l: ['Telsiz odası', 'Radio post'], f: [['radio', 'barracks', 'store'], ['office', 'store', 'store']] }, russian: { l: ['Sovyet deposu', 'Soviet store'], f: [['russtore', 'office', 'russtore'], ['barracks', 'russtore', 'office']] }, empty: { l: ['Boş', 'Empty'], f: [[]] },
}
const rngOf = (s: number) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }

/** Local coordinates: centre of the main floor at 0,0,0. Side 0 faces -y (front), 1 +x, 2 +y, 3 -x. */
const outDoors = new WeakMap<Obj, [number, number][]>()
/** outer doors and gates at the level of the ground */
houseDoors.at = o => { let l = outDoors.get(o); if (l) return l; const h = buildHouse(o), R = houseRects(o), C = [...h.doors.filter(d => !d.deep && !d.lid).map(d => d.mid), ...h.gaps.map(q => q.size[0].map((v, i) => (v + q.size[1][i]) / 2) as V3)]; l = C.filter(c => c[2] > -40 && c[2] < 110 && R.some(r => Math.min(Math.abs(c[0] - r[0]), Math.abs(c[0] - r[2])) < 20 && c[1] > r[1] - 20 && c[1] < r[3] + 20 || Math.min(Math.abs(c[1] - r[1]), Math.abs(c[1] - r[3])) < 20 && c[0] > r[0] - 20 && c[0] < r[2] + 20)).map(c => [c[0], c[1]]); outDoors.set(o, l); return l }
export function buildHouse(o: Obj, cull = true): House { const h = houseParts(o, cull); return o.d.caulk?.length ? { ...h, prims: caulked(h.prims, o.d.caulk) } : h }
const kept = new WeakMap<object, House>()
/** the same house for reading only: where it stands changes nothing of it, so it is not built again while it is moved */
export const readHouse = (o: Obj): House => { let h = kept.get(o.d); if (!h) kept.set(o.d, h = buildHouse(o)); return h }
/** a house nobody goes into: same front, empty inside, doors that never open */
function shell(o: Obj): Obj {
  const bay: Record<string, number> = {}, U = units(o); for (const [i, u] of U.entries()) for (let s = 0; s < 4; s++) if (s !== u.skip) for (let f = 0; f < u.fl; f++) for (let b = 0; b < bays(lenOf(u, s)); b++) bay[`${i ? 'a' : ''}${s}-${f}-${b}`] = bayOf(o, s, f, b, i ? 'a' : '')
  const dset: Record<string, any> = {}; for (const [k, v] of Object.entries(o.d.dset ?? {}) as [string, any][]) if (!k.startsWith('i-')) dset[k] = { look: v.look, kind: 'locked' }
  return { ...o, d: { ...o.d, plan: undefined, bays: bay, rooms: 0, stairs: false, use: 'empty', fin: '', sink: '', skin: Object.fromEntries(Object.entries(o.d.skin ?? {}).filter(([k]) => !/^i[wfc]/.test(k))), lamps: false, rub: 0, hfire: 0, open: false, dkind: 'locked', dset } }
}
function houseParts(o: Obj, cull: boolean): House {
  if (o.d.noin) {
    const h = houseParts({ ...shell(o), d: { ...shell(o).d, noin: 0, winset: Object.fromEntries(buildHouse({ ...shell(o), d: { ...shell(o).d, noin: 0 } }, false).wins.map(q => [q.key, winEff(o, q)])) } }, cull), U = units(o), out = (p: V3) => !U.some(u => Math.abs(p[0] - u.x) < u.w / 2 - 2 && Math.abs(p[1] - u.y) < u.l / 2 - 2 && p[2] < zOf(o, u.fl))
    for (const d of h.doors) for (const b of d.prims) { b.lvl = Math.max(0, floorAt(o, d.mid[2] + 12)); h.prims.push(b) } return { ...h, doors: [], gaps: [], nodes: h.nodes.filter(out), covers: h.covers.filter(c => c.out), props: h.props.filter(q => out(q.p)), lights: h.lights.filter(q => out(q.p)) }
  }
  if ((o.d.fin || inOf(o, 'iw', 0) || Object.keys(o.d.skin ?? {}).some(k => /^i[wfc]/.test(k))) && !o.d.plan && !o.d.cellar && !isConc(o.d.style)) o = { ...o, d: { ...o.d, plan: planOf(o) } }
  const H: House = { prims: [], doors: [], gaps: [], nodes: [], fill: new Set(), covers: [], props: [], built: [], lights: [], ruin: noRuin(), wins: [] }
  for (const u of units(o)) unit(o, u, H)
  if (bodOf(o)) sink(H, buildHouse(cellarOf(o, pitOf(o)), false))
  const Q = H.ruin.heaps, clear = (p: V3) => !Q.some(q => Math.abs(q.z - p[2]) < 40 && Math.hypot(q.x - p[0], q.y - p[1]) < q.r + 16); if (Q.length) { H.nodes = H.nodes.filter(clear); H.covers = H.covers.filter(c => clear(c.o)) }
  H.covers = H.covers.filter(c => !underLeaf(H.doors, c.o, 20))
  H.prims.push(...H.ruin.prims); H.props.push(...H.ruin.props); H.lights.push(...H.ruin.lights)
  if (cull) hideInner(H.prims)
  return H
}
/** puts the cellar under the house */
function sink(H: House, c: House) {
  const x = new Xf(0, [0, 0, -FLOOR_H]), D = <T extends { p: V3 }>(q: T): T => ({ ...q, p: x.pt(q.p) }), low = (b: Brush) => { const q = b.moved(x); q.lvl = -1; return q }
  H.prims.push(...c.prims.map(b => { const q = low(b); q.deck = b.deck; return q })); if (c.edges) (H.edges ??= []).push(...c.edges.map(q => [...q.slice(0, 4), q[4] - FLOOR_H, q[5] - FLOOR_H])); for (const n of c.nodes) { const q = x.pt(n); H.nodes.push(q); if (c.fill.has(n)) H.fill.add(q) }
  H.doors.push(...c.doors.map(d => ({ ...d, key: 'b' + d.key, prims: d.prims.map(low), hinge: x.pt(d.hinge), mid: x.pt(d.mid), size: d.size.map(v => x.pt(v)) as [V3, V3], deep: true }))); H.gaps.push(...c.gaps.map(d => ({ key: 'b' + d.key, size: d.size.map(v => x.pt(v)) as [V3, V3] })))
  H.covers.push(...c.covers.map(q => ({ ...q, o: x.pt(q.o) }))); H.props.push(...c.props.map(D)); H.built.push(...c.built.map(D)); H.lights.push(...c.lights.map(D)); H.ruin.prims.push(...c.ruin.prims.map(low)); H.ruin.props.push(...c.ruin.props.map(D))
}
/** Faces that lie wholly against another solid piece are never seen. Leaving them out keeps the map light: the engine takes 65536 corners per texture. */
export function hideInner(l: Brush[]) {
  const B = l.map(b => { const v = b.verts(); return { P: b.planes(), v, lo: [0, 1, 2].map(k => Math.min(...v.map(q => q[k]))), hi: [0, 1, 2].map(k => Math.max(...v.map(q => q[k]))), see: b.faces.some(f => /common\/ladder|glass|window|masked|clip|trigger|water|curtain|lace/.test(f.sh)) } })
  // the boxes in one row of numbers: nearly every pair is told apart by them
  const N = l.length, X = new Float64Array(N * 6); B.forEach((o, j) => { for (let k = 0; k < 3; k++) { X[j * 6 + k] = o.see ? 1e9 : o.lo[k] - .1; X[j * 6 + 3 + k] = o.hi[k] + .1 } })
  l.forEach((b, i) => { const me = B[i]; b.faces.forEach((f, k) => {
    if (/^common/.test(f.sh)) return; const [n, d] = me.P[k], w = me.v.filter(q => Math.abs(q[0] * n[0] + q[1] * n[1] + q[2] * n[2] - d) < .05).map(q => q.map((c, j) => c + n[j] * .06)); if (w.length < 3) return
    let a0 = 1e9, a1 = 1e9, a2 = 1e9, b0 = -1e9, b1 = -1e9, b2 = -1e9; for (const q of w) { if (q[0] < a0) a0 = q[0]; if (q[0] > b0) b0 = q[0]; if (q[1] < a1) a1 = q[1]; if (q[1] > b1) b1 = q[1]; if (q[2] < a2) a2 = q[2]; if (q[2] > b2) b2 = q[2] }
    for (let j = 0, x = 0; j < N; j++, x += 6) if (X[x] <= a0 && X[x + 1] <= a1 && X[x + 2] <= a2 && X[x + 3] >= b0 && X[x + 4] >= b1 && X[x + 5] >= b2 && j !== i && w.every(q => B[j].P.every(([m, e]) => q[0] * m[0] + q[1] * m[1] + q[2] * m[2] - e < .03))) { f.sh = CAULK; break }
  }) })
}
/** Where the stairs stand. They stay inside one room, so the inner walls can run on to the outer wall; `cuts` may be moved a little for that. */
function flight(o: Obj, u: Unit, cuts: number[], stair: boolean, steps: number): { run: number; sx0: number; foot: number } {
  const pre = !u.pre && bodOf(o) === 'stairs' ? FOOT + 2 : 0, W = u.w / 2, old = Math.max(-W + WALL_T + (pre || 40), -steps * 11 / 2 - 20), alone = () => ({ run: pre ? [11, 10, 9].find(q => old + steps * q <= W - WALL_T - 40) ?? 9 : 11, sx0: old, foot: 26 }); if (!stair || !cuts.length) return alone()
  const rooms = () => { const e = [-W + WALL_T - 4, ...cuts, W - WALL_T + 4]; return e.slice(1).map((x, i) => [e[i] + 4, x - 4]) }
  const fit = () => { for (const [run, gap] of [[11, 44], [10, 44], [9, 44], [9, 36]]) { const sl = steps * run, c = rooms().filter(([a, b]) => b - a >= sl + gap + Math.max(gap, pre)).map(([a, b]) => Math.min(Math.max(old, a + Math.max(gap, pre)), b - gap - sl)).sort((a, b) => Math.abs(a - old) - Math.abs(b - old)); if (c.length) return { run, sx0: c[0], foot: gap > 40 ? 26 : 18 } } return null }
  let r = fit(); if (r) return r
  // every room is too narrow: push the walls of the widest one apart, as far as the windows and doors allow
  const nf = bays(u.w), bw = u.w / nf, need = steps * 9 + 73 + (pre && pre - 36), side = (x: number, d: number) => { const b = Math.round((x + W) / bw) - (d < 0 ? 1 : 0); let h = 0; for (const s of [0, 2]) for (let f = 0; f < u.fl; f++) h = Math.max(h, ({ 0: 0, 2: 26, 4: 46, 6: 48 } as Record<number, number>)[bayOf(o, s, f, b, u.pre)] ?? 22); return Math.max(0, bw / 2 - Math.min(h, bw / 2 - 6) - 8) }
  for (const [i, [a, b]] of rooms().map((q, i) => [i, q] as const).sort((p, q) => q[1][1] - q[1][0] - p[1][1] + p[1][0])) {
    const lo = i ? side(cuts[i - 1], -1) : 0, hi = i < cuts.length ? side(cuts[i], 1) : 0, miss = need - (b - a); if (lo + hi < miss) continue
    const l = Math.min(lo, Math.max(miss / 2, miss - hi)); if (i) cuts[i - 1] -= l; if (i < cuts.length) cuts[i] += miss - l; r = fit(); if (r) return r
  }
  // a very small house: the wall that is in the way goes
  while (!r && cuts.length) { cuts.splice(cuts.reduce((m, x, i) => Math.abs(x - old - steps * 5) < Math.abs(cuts[m] - old - steps * 5) ? i : m, 0), 1); r = cuts.length ? fit() : alone() }
  return r!
}
/** the automatic inner walls and the stairs of a block */
function innerOf(o: Obj, u: Unit) {
  const stair = !u.pre && (!!o.d.stairs && u.fl > 1 && u.w >= 256 && u.l >= 224 || bodOf(o) === 'stairs'), steps = STEPS, nf = bays(u.w), bw0 = u.w / nf, want = u.pre ? 0 : Math.min(o.d.rooms ?? 0, nf - 1), cuts: number[] = []
  for (let i = 1; i <= want; i++) { const q = Math.round(nf * i / (want + 1)); const x = -u.w / 2 + q * bw0; if (q > 0 && q < nf && !cuts.includes(x)) cuts.push(x) }
  return { stair, steps, cuts, ...flight(o, u, cuts, stair, steps) }
}
/** length of a flight of stairs in a drawn house: a bit steeper where the wall is short */
export const stairRun = (o: Obj, s: number): number => { const len = (s % 2 ? o.d.l : o.d.w) - 2 * WALL_T; return len >= 17 * 11 + 90 ? 11 : 9 }
export const stairLen = (o: Obj, s: number, run = stairRun(o, s)): number => run * 17
/** where the stairs of a drawn house may begin on this wall, or null when it is too short */
export const stairSpan = (o: Obj, s: number, run = stairRun(o, s), st?: PStair | null): [number, number] | null => { if (st?.shape && bodOf(o) !== 'stairs') { const S = sizeOf(st, run), h = (s % 2 ? o.d.l : o.d.w) / 2 - WALL_T, a = 44 - h, b = h - S.len; return b < a || S.dep + 44 > (s % 2 ? o.d.w : o.d.l) - 2 * WALL_T ? null : [a, b] } const h = (s % 2 ? o.d.l : o.d.w) / 2 - WALL_T, m = run < 10 ? 36 : 44, a = -h + (bodOf(o) === 'stairs' ? FOOT + 2 : m), b = h - m - stairLen(o, s, run); return b < a - 8 || (s % 2 ? o.d.w : o.d.l) < 200 ? null : [Math.min(a, b), Math.max(a, b)] }
/** stairs to the cellar in a drawn house that has none yet: along the first wall that is long enough and has no door behind them */
function ownStair(o: Obj): NonNullable<Plan['stair']> | null {
  const W = o.d.w / 2, D = o.d.l / 2, F = layFloor((o.d.plan as Plan).floors[0], W - WALL_T, D - WALL_T, null); let first: NonNullable<Plan['stair']> | null = null
  for (const s of [2, 0, 3, 1]) for (const flip of [false, true]) { const c = stairSpan(o, s) ?? stairSpan(o, s, 9), run = stairSpan(o, s) ? stairRun(o, s) : 9; if (!c) continue
    for (const a of [c[0], c[1], (c[0] + c[1]) / 2]) { const st = { s, a, run, ...(flip ? { flip } : {}) }, z = stairRect(st, W, D, WALL_T, run * 17, 34); first ??= st; if (F.strips.some(q => q.x0 < z[2] && q.x1 > z[0] && q.y0 < z[3] && q.y1 > z[1])) continue
      if (![0, 1, 2, 3].some(e => openings({ ...o, d: { ...o.d, bod: '' } }, e, 0).some(q => { if (q.k !== 2 && q.k !== 6) return false; const r = e % 2 ? [e === 1 ? W - 60 : -W, q.c - q.hw, e === 1 ? W : -W + 60, q.c + q.hw] : [q.c - q.hw, e ? D - 60 : -D, q.c + q.hw, e ? D : -D + 60]; return r[0] < z[2] && r[2] > z[0] && r[1] < z[3] && r[3] > z[1] }))) return st } }
  return first
}
/** the plan as it is built: the stairs only where they fit */
export function stairOf(o: Obj): (NonNullable<Plan['stair']> & { run: number }) | null { const down = bodOf(o) === 'stairs', st = (o.d.plan as Plan | undefined)?.stair ?? (down ? ownStair(o) : null); if (!st || o.d.fl < 2 && !down) return null; let run = st.run ?? stairRun(o, st.s), c = stairSpan(o, st.s, run, st); if (!c) c = stairSpan(o, st.s, run = 9, st); if (!c) return null
  const { off: o0, shape, ...r } = st, deep = (st.s % 2 ? o.d.w : o.d.l) - 2 * WALL_T - sizeOf(st, run).dep - (shape === 'l' ? 44 : 0), off = down || !o0 ? 0 : stairOff(Math.min(o0, deep))
  return { ...r, run, a: Math.max(c[0], Math.min(c[1], st.a)), ...(off ? { off } : {}), ...(shape && !down ? { shape } : {}) } }
/** stairs stand at the outer wall or far enough from it that a man gets past */
export const stairOff = (v: number): number => v < 24 ? 0 : Math.max(44, v)
/** the walls, rooms and things of every storey of a drawn house */
export function layOf(o: Obj) { const P = o.d.plan as Plan, st = stairOf(o), down = bodOf(o) === 'stairs', keep: Rect | null = o.d.cellar ? o.d.cellar.rect ?? null : st ? stairRect(st, o.d.w / 2, o.d.l / 2, WALL_T, st.run * 17) : null; return { st, keep, floors: Array.from({ length: o.d.fl }, (_, f) => layFloor(st && P.stair && f < o.d.fl - 1 && (st.wl || st.wr || st.wb) ? beside(P.floors[f], stairWalls(st, o.d.w / 2, o.d.l / 2, WALL_T, !f && !down)) : P.floors[f], o.d.w / 2 - WALL_T, o.d.l / 2 - WALL_T, keep && (f || o.d.fl > 1 || bodOf(o)) ? keep : null, o.d.area ?? null)) } }
/** the walls beside the stairs join the others; one the user drew in the same line moves the last bit up to the stairs */
function beside(F: PFloor | undefined, S: PWall[]): PFloor { const f = F ?? emptyFloor(); return { ...f, walls: [...f.walls.map(w => { const q = S.find(q => q.dir === w.dir && Math.abs(q.c - w.c) < 2 * HALF && q.a <= w.b && q.b >= w.a); return q ? { ...w, c: q.c } : w }), ...S] } }
const SHUT = new WeakMap<object, Set<string>>()
/** does this part of the front belong to a room that is not made inside? */
export function shutBay(o: Obj, key: string): boolean {
  const P = o.d.plan as Plan | undefined; if (o.t !== 'house' || !P?.floors.some(f => f.rooms.some(r => r.shut)) || !/^\d/.test(key)) return false; let S = SHUT.get(o.d)
  if (!S) { S = new Set(); const L = layOf(o), W = o.d.w / 2 - WALL_T - 1, D = o.d.l / 2 - WALL_T - 1; L.floors.forEach((F, f) => { for (let s = 0; s < 4; s++) { const len = s % 2 ? o.d.l - 2 * WALL_T : o.d.w, n = bays(lenOf(units(o)[0], s)); for (let b = 0; b < n; b++) { const c = Math.max(-(s % 2 ? D : W), Math.min(s % 2 ? D : W, -len / 2 + (b + .5) * len / n)); if (F.at(s === 1 ? W : s === 3 ? -W : c, s === 0 ? -D : s === 2 ? D : c)?.set.shut) S!.add(`${s}-${f}-${b}`) } } }); SHUT.set(o.d, S) }
  return S.has(key)
}
onShut(shutBay)
/** the present automatic inside as a drawing, so it can be changed by hand */
export function planOf(o: Obj): Plan {
  if (o.d.plan) return o.d.plan; const u = units(o)[0], q = innerOf(o, u), L = u.l / 2, t = WALL_T, use = USES[o.d.use ?? 'home'] ?? USES.home, y1 = q.stair ? L - t - 52 : L - t; let id = 100
  const floors = Array.from({ length: u.fl }, (_, f): PFloor => { const row = use.f[Math.min(f, use.f.length - 1)], xs = [-u.w / 2 + t, ...q.cuts, u.w / 2 - t], g = q.stair ? y1 - 4 : Math.min(L - t - 30, 30)
    return { ...emptyFloor(), walls: q.cuts.map((c, j) => ({ id: id++, dir: 'y' as const, c, a: -L + t, b: L - t, holes: [{ n: j, at: g - 28, w: 56, k: 'way' as const }] })), rooms: xs.slice(1).map((x, i) => ({ x: (x + xs[i]) / 2, y: (-L + t + y1) / 2, use: row.length ? row[i % row.length] : 'empty' })) } })
  return { floors, stair: q.stair && (u.fl > 1 && o.d.stairs || bodOf(o) === 'stairs') ? { s: 2, a: q.sx0, run: q.run } : null }
}
/** openings of the outer wall: middle, half width and kind */
/** a window behind the stairs would show their steps, or lie dark under them: there is wall instead */
export function behindStairs(o: Obj, u: Unit, s: number, f: number, c: number, hw: number): boolean {
  if (u.pre || f > u.fl - 2 && !(f === 0 && bodOf(o) === 'stairs')) return false; if (o.d.plan) { const st = stairOf(o); if (!st) return false; const W = o.d.w / 2 - WALL_T, D = o.d.l / 2 - WALL_T; return stairParts(st, o.d.w / 2, o.d.l / 2, WALL_T).body.some(k => [k[1] + D, W - k[2], D - k[3], k[0] + W][s] < 14 && (s % 2 ? c + hw > k[1] + 6 && c - hw < k[3] - 6 : c + hw > k[0] + 6 && c - hw < k[2] - 6)) }
  const q = s === 2 ? innerOf(o, u) : null; return !!q?.stair && c + hw > q.sx0 + 3 * q.run && c - hw < q.sx0 + q.steps * q.run
}
/** the hole in the ground floor that leads to the cellar */
export function pitOf(o: Obj): Pit | null {
  const k = bodOf(o); if (!k) return null; const W = o.d.w / 2, D = o.d.l / 2, lay = o.d.plan ? layOf(o) : null, q = innerOf(o, units(o)[0])
  if (k === 'stairs') { const st = lay ? lay.st : { s: 2, a: q.sx0, run: q.run }; if (st) { const len = st.run! * 17; return { kind: k, rect: stairRect(st, W, D, WALL_T, len), st: { ...st, len } } } }
  return { kind: 'hatch', rect: hatchRect(o, hatchNo(o), o.d.bodx, o.d.body) }
}
/** the settings as they are shown: the place the program chose for the hatch stands in its two fields */
export function shownD(o: Obj): Record<string, any> { if (o.t !== 'house' || o.d.bod !== 'hatch' || o.d.noin || o.d.bodx !== undefined && o.d.body !== undefined) return o.d; const r = pitOf(o)?.rect; return r ? { ...o.d, bodx: Math.round((r[0] + r[2]) / 2), body: Math.round((r[1] + r[3]) / 2) } : o.d }
/** where a hatch would be in the way: walls, stairs and the places before outer doors */
export function hatchNo(o: Obj): Rect[] {
  const W = o.d.w / 2, D = o.d.l / 2, lay = layOf(o.d.plan ? o : { ...o, d: { ...o.d, plan: planOf(o) } }) /* the same place before and after the house is drawn */
  const no: Rect[] = [...lay.floors[0].strips.map(s => [s.x0, s.y0, s.x1, s.y1] as Rect), ...(lay.keep ? [lay.keep] : [])]
  for (const s of [0, 1, 2, 3]) for (const v of openings(o, s, 0)) if ([2, 3, 6].includes(v.k)) { const a = v.c - v.hw - 6, b = v.c + v.hw + 6; no.push(s % 2 ? [s === 1 ? W - 84 : -W, a, s === 1 ? W : -W + 84, b] : [a, s ? D - 84 : -D, b, s ? D : -D + 84]) }
  return no
}

/** half the width of a window in concrete: a field bunker has one long slit */
/** the piece of wall a window sits in, for moving it by hand; `dir`: seen from outside the wall runs to the right (1) or to the left. Null: its size cannot be changed */
export function winRoom(o: Obj, key: string): { bw: number; fh: number; top: number; dir: 1 | -1; hw: number; lo: number; hi: number; dx: number } | null {
  const m = /^(a?)(\d)-(\d+)-(\d+)$/.exec(key), u = m && units(o)[m[1] ? 1 : 0]; if (o.t !== 'house' || !m || !u || o.d.style === 'concrete' || o.d.style === 'field') return null; const s = +m[2], f = +m[3], len = lenOf(u, s) - (s % 2 ? 2 * WALL_T : 0); if (![1, 5, 7].includes(bayOf(o, s, f, +m[4], m[1]))) return null
  const bw = len / bays(lenOf(u, s)), { hw, lo, hi, dx } = winBox(o, bw, key); return { bw, fh: hOf(o, f), top: winTop(o, f), dir: s < 2 ? 1 : -1, hw, lo, hi, dx }
}
const slitHw = (o: Obj, bw: number) => o.d.style === 'field' ? Math.max(24, bw / 2 - 10) : 34
export function openings(o: Obj, s: number, f: number): { b: number; c: number; hw: number; k: number; lo?: number }[] {
  const u = units(o)[0], len = s % 2 ? u.l - 2 * WALL_T : u.w, k0 = bays(lenOf(u, s)), bw = len / k0, bunker = isConc(o.d.style), wd = winDim(o, bw).hw
  return Array.from({ length: k0 }, (_, b) => { const k0_ = bayOf(o, s, f, b), k = [1, 4, 5, 7].includes(k0_) && behindStairs(o, u, s, f, -len / 2 + (b + .5) * bw, wd) ? 0 : k0_, W1 = winBox(o, bw, `${s}-${f}-${b}`), own = W1.own && (k === 1 || k === 7), hw = own ? W1.hw : k === 0 || k === 5 ? 0 : k === 3 ? bw / 2 - 6 : k === 6 ? Math.min(48, bw / 2 - 6) : k === 2 ? 26 : k === 4 ? Math.min(46, bw / 2 - 6) : bunker ? slitHw(o, bw) : wd; return { b, c: -len / 2 + (b + .5) * bw + (own ? W1.dx : 0), hw, k, ...(own ? { lo: W1.lo } : {}) } }).filter(q => q.hw > 0)
}
function unit(o: Obj, u: Unit, H: House) {
  let FLOOR_H = BASE_H /* the storey that is being built */, under = 0; const K0 = kit(o.d.style), rich = !!o.d.rich && !!dressOf(o.d.style), WK = winKind(o), fined = !!o.d.fin && !isConc(o.d.style) && !o.d.cellar, annexUse = (f: number) => { const r = (USES[o.d.use ?? 'home'] ?? USES.home).f, q = r[Math.min(f, r.length - 1)]; return q[q.length - 1] ?? 'empty' }, AF = (f: number): Finish => { const q = finishOf(o.d.style, annexUse(f), (o.d.seed ?? 7) + f, K0.ceil); return { ...q, dh: dadoTop(zOf(o, f), q.dh ?? 30), wall: inOf(o, 'iw', f) || q.wall, floor: inOf(o, 'if', f) || q.floor, ceil: inOf(o, 'ic', f) || q.ceil } }, M1 = rich ? { ...K0, inn: dressOf(o.d.style).inn } : K0, M0 = fined && u.pre ? { ...M1, inn: Array.from({ length: Math.max(1, u.fl) }, (_, f) => AF(f).wall), floor: AF(0).floor, ceil: AF(0).ceil } : M1, burn: string = o.d.burn ?? 'none', M = burn === 'full' ? { ...M0, floor: BURNT } : M0, R2 = rng((o.d.seed ?? 7) * 1409 + (u.pre ? 17 : 0)), rmat = o.d.rubm || (/brick/.test(M0.out) ? 'brick' : /concrete|plaster/.test(M0.out) ? 'grey' : 'stone'), wins: V3[] = [], spots: V3[] = [], W = u.w / 2, L = u.l / 2, N = u.fl, t = WALL_T, bunker = isConc(o.d.style), field = o.d.style === 'field', deep = !!o.d.cellar, pit = u.pre ? null : pitOf(o), X = u.x, Y = u.y, dmg: number = o.d.damage ?? 0, R = rngOf((o.d.seed ?? 7) * 977 + (u.pre ? 31 : 0)), roof = u.pre && o.d.aroofsh || o.d.roofsh || M.roof, legs = legKind(o.d), /** the ground, seen from the floor */ low0 = legs ? -(liftOf(o) + 6) : 0
  let lvl = -1; const put = (b: Brush) => { b.lvl = lvl >= 0 ? lvl : Math.max(pit ? -1 : 0, floorAt(o, Math.min(...b.faces.flatMap(f => f.p.map(q => q[2]))) + 12)); if (b.faces.length === 6 && b.faces.some(f => f.sh.includes('trim/wood@trim'))) { const q = b.verts(), e = (k: number) => Math.max(...q.map(v => v[k])) - Math.min(...q.map(v => v[k])); if (e(2) > 1.6 * Math.max(e(0), e(1))) for (const f of b.faces) if (f.sh.includes('trim/wood@trim')) f.t[2] = 90 } H.prims.push(b); return b }, B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: Sides) => put(box(X + x0, Y + y0, z0, X + x1, Y + y1, z1, m))
  /** box on a wall: u along it, v from the outer face outwards */
  const flat = (s: number, u0: number, u1: number, v0: number, v1: number): [number, number, number, number] => s === 0 ? [u0, -L - v1, u1, -L - v0] : s === 1 ? [W + v0, u0, W + v1, u1] : s === 2 ? [u0, L + v0, u1, L + v1] : [-W - v1, u0, -W - v0, u1]
  const sb = (s: number, u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, m: Sides) => { if (u1 - u0 < .4 || z1 - z0 < .4) return null; const c = flat(s, u0, u1, v0, v1); return B(c[0], c[1], z0, c[2], c[3], z1, m) }
  const at = (s: number, a: number, v: number, z: number): V3 => { const c = flat(s, a, a, v, v); return [X + c[0], Y + c[1], z] }
  // inner walls stand between two parts of the front, so they never cut a window
  const lay = !u.pre && o.d.plan ? layOf(o) : null, fins = new Map<Region, Finish>()
  // what the user chose for the room goes before what he chose for the storey, and that before what suits the room
  if (lay && !deep) lay.floors.forEach((F, f) => F.regions.forEach(g => { const q = fined ? finishOf(o.d.style, g.set.use ?? '', g.i + f + (o.d.seed ?? 7), M.ceil) : null, own = g.set.dado, d = own === 'none' ? undefined : own || (g.set.wall ? undefined : q?.dado); if (q) fins.set(g, { ...q, dado: d, dh: dadoTop(zOf(o, f), q.dh ?? 34), fit: own && own !== q.dado ? undefined : q.fit, rail: d ? q.rail ?? M.trim : undefined }); g.set = { ...g.set, wall: g.set.wall || inOf(o, 'iw', f) || q?.wall, floor: g.set.floor || inOf(o, 'if', f) || q?.floor, ceil: g.set.ceil || inOf(o, 'ic', f) || (q && q.ceil !== M.ceil ? q.ceil : undefined) } }))
  if (lay) lay.floors.forEach(F => F.regions.forEach(g => { if (g.set.shut) { fins.delete(g); if (dmg < 1) g.set = { ...g.set, wall: CAULK, floor: CAULK, ceil: CAULK } } }))
  const inner = lay ? { stair: !!lay.st, steps: STEPS, cuts: [] as number[], run: lay.st?.run ?? 11, sx0: lay.st?.a ?? 0, foot: 26 } : innerOf(o, u), { stair, steps, cuts, run, sx0, foot } = inner
  // the stairs are thought of as standing at the back wall and then turned to their own wall
  const SF = lay?.st ? frame(lay.st, W, L) : { W, L, flip: false, pt: (x: number, y: number): [number, number] => [x, y] }, off = lay?.st?.off ?? 0, sy1 = SF.L - t - off, sy0 = sy1 - (lay?.st?.w ?? STAIR_D), stS = lay ? off || !lay.st ? -1 : lay.st.s : 2, BODY: Rect[] = lay?.st ? stairParts(lay.st, W, L, t).body : lay?.keep ? [lay.keep] : [], inHole = (x: number, y: number) => BODY.some(q => x > q[0] && x < q[2] && y > q[1] && y < q[3]), sl = steps * run, sx1 = sx0 + sl, hole = lay?.keep ?? null
  const area = (o.d.area ?? null) as Rect[] | null
  if (area) { /* made below */ } else if (pit) { // a thin floor with the way down in it
    lvl = 0; for (const [a, b, c, d] of [[-W - 4, -L - 4, W + 4, -L], [-W - 4, L, W + 4, L + 4], [-W - 4, -L, -W, L], [W, -L, W + 4, L]]) B(a, b, o.d.base?.main || o.d.base?.more?.length ? LOWCEIL - FLOOR_H : -40, c, d, -LID, { side: M.base, top: M.floor })
    const F = lay?.floors[0], h = pit.rect; for (const q of tiles([[-W - 4, -L - 4, W + 4, L + 4], h, ...(F?.regions.filter(q => q.set.floor).flatMap(q => q.cells) ?? [])], (x, y) => x > h[0] && x < h[2] && y > h[1] && y < h[3] ? null : F?.at(x, y)?.set.floor || '')) B(q.r[0], q.r[1], -LID, q.r[2], q.r[3], 0, { side: M.trim, top: q.key || M.floor, bottom: CAULK }); lvl = -1
  } else if (legs) stilts()
  else if (lay?.floors[0].regions.some(q => q.set.floor)) { // every room its own floor
    B(-W - 4, -L - 4, -40, W + 4, L + 4, -8, { side: M.base, top: CAULK }); for (const [a, b, c, d] of [[-W - 4, -L - 4, W + 4, -L + t], [-W - 4, L - t, W + 4, L + 4], [-W - 4, -L + t, -W + t, L - t], [W - t, -L + t, W + 4, L - t]]) B(a, b, -8, c, d, 0, { side: M.base, top: M.floor })
    const F = lay.floors[0]; for (const q of tiles([[-W + t, -L + t, W - t, L - t], ...F.regions.filter(q => q.set.floor).flatMap(q => q.cells)], (x, y) => F.at(x, y)?.set.floor || '')) B(q.r[0], q.r[1], -8, q.r[2], q.r[3], 0, { side: M.base, top: q.key || M.floor })
  } else B(-W - 4, -L - 4, -40, W + 4, L + 4, 0, { side: M.base, top: M.floor })
  const style = (f: number, q: Region | null | undefined) => q?.set.wall || M.inn[((q?.i ?? 0) + f) % M.inn.length]
  const roomAt = (x: number) => cuts.filter(c => x > c).length, corner = [Math.floor(R() * 2), Math.floor(R() * 2)], broken = (s: number, a: number, len: number, f: number) => { if (dmg < 1 || f < N - 1) return 0; const e = s === 0 ? !corner[1] : s === 2 ? !!corner[1] : s === 1 ? !!corner[0] : !corner[0]; if (!e) return 0; const d = (s % 2 ? corner[1] : corner[0]) ? len / 2 - a : a + len / 2; return d < dmg * 96 ? 1 - d / (dmg * 96) : 0 }
  const busy: number[][] = [] // floor, x0, y0, x1, y1 kept free
  const low = pit?.kind === 'stairs' ? -1 : 0, stairUp = stair && N > 1 && (lay ? !!(o.d.plan as Plan).stair : !!o.d.stairs)
  if (low) flightAt(-1, -FLOOR_H)
  if (pit?.kind === 'hatch') { const [a, b, c, d] = pit.rect, x = lidOf(pit.rect, o.d.bodsh || 'battleship/metal@grey_rivits', hatchSides(o.d).hin); busy.push([0, X + a - 44, Y + b - 30, X + c + 44, Y + d + 30]); lvl = 0; H.doors.push({ key: LIDKEY, prims: x.prims, hinge: x.hinge, mid: x.mid, leaf: 0, raw: x.raw, turn: x.turn, kind: ['shut', 'wide'].includes(lidState(o.d)) ? 'locked' : 'open', size: [[a, b, -6], [c, d, 6]], lid: true }); lvl = -1 }
  if (deep && o.d.cellar.rect) { const [a, b, c, d] = o.d.cellar.rect; if (o.d.cellar.kind === 'hatch') { busy.push([0, a - 40, b - 30, c + 40, d + 30]); for (const q of rungs(o.d.cellar.rect, o.d.cellar.side ?? 0, o.d.cellar.look)) put(q) } else busy.push([0, a - 60, b, c, d]) }
  for (let f = 0; f < N; f++) {
    const z = zOf(o, f); FLOOR_H = hOf(o, f); under = z
    if (area) shell2(); else for (let s = 0; s < 4; s++) {
      const open = s === u.skip && f < o.d.fl // the wall of the house closes this side
      const len = s % 2 ? u.l - 2 * t : u.w, k0 = bays(lenOf(u, s)), bw = len / k0
      const LF = lay?.floors[f], by = (a: number): Region | null => { const c = flat(s, a, a, -t - 2, -t - 2); return LF!.at(Math.max(-W + t + 1, Math.min(W - t - 1, c[0])), Math.max(-L + t + 1, Math.min(L - t - 1, c[1]))) }
      const inn = (a: number) => LF ? style(f, by(a)) : M.inn[((s % 2 ? (s === 1 ? cuts.length : 0) : roomAt(a)) + f) % M.inn.length]
      // a piece of the wall is cut where a room ends inside, or where the extension ends outside: every room keeps its own wallpaper
      const ex = !u.pre && o.d.annex?.w && o.d.annex.side === s && f < o.d.annex.fl ? units(o)[1] : null, em = ex ? s % 2 ? ex.y : ex.x : 0, eh = ex ? lenOf(ex, s) / 2 - t : 0, seams = [...(LF ? LF.strips.filter(q => s === 0 ? q.y0 < -L + t + 1 : s === 1 ? q.x1 > W - t - 1 : s === 2 ? q.y1 > L - t - 1 : q.x0 < -W + t + 1).map(q => s % 2 ? (q.y0 + q.y1) / 2 : (q.x0 + q.x1) / 2) : s % 2 ? [] : cuts), ...(ex ? [em - eh, em + eh] : [])].sort((a, b) => a - b)
      const OUT = outOf(o, u.pre, f, s, M.out)
      const wb = (u0: number, u1: number, z0: number, z1: number, sill = false) => { const S = [u0, ...seams.filter(q => q > u0 + .5 && q < u1 - .5), u1]; for (let q = 0; q + 1 < S.length; q++) { const mid = (S[q] + S[q + 1]) / 2, w = !fined || bunker ? null : u.pre ? AF(f) : LF && by(mid) ? fins.get(by(mid)!) : null, cut = w?.dado ? (w.dh ?? 30) + 2.5 : 0; if (cut && z0 < cut - 1 && z1 > cut + 1 && z0 === 0) { wb(S[q], S[q + 1], 0, cut); wb(S[q], S[q + 1], cut, z1, sill); continue } const i = inn(mid), room = ex && Math.abs(mid - em) < eh, x = room ? fined ? AF(f).wall : M.inn[f % M.inn.length] : OUT, e: [string, string, string, string] = s === 0 ? [x, M.trim, i, M.trim] : s === 1 ? [M.trim, x, M.trim, i] : s === 2 ? [i, M.trim, x, M.trim] : [M.trim, i, M.trim, x]; sb(s, S[q], S[q + 1], -t, 0, z + z0, z + z1, { side: OUT, ends: e, top: sill ? M.trim : OUT, bottom: M.trim }); if (room && z0 === 0) sb(s, S[q], S[q + 1], 0, 1, z, z + 6, M.trim) } }
      // the side walls leave room for the thickness of the wall across their ends; an extension has none where it meets the house, so they run on to it
      if (open) { // only where the extension is wider than the house
        const off = s % 2 ? u.y : u.x, e = (s % 2 ? o.d.l : o.d.w) / 2, a = -len / 2, b = len / 2; if (-e - off > a) wb(a, Math.min(b, -e - off), 0, FLOOR_H); if (e - off < b) wb(Math.max(a, e - off), b, 0, FLOOR_H); continue
      }
      if (u.pre && s % 2 && u.skip % 2 === 0 && f < o.d.fl) {
        const e = u.skip === 2 ? 1 : -1, a = Math.min(e * len / 2, e * (len / 2 + t)), q = a + t, g = broken(s, e * len / 2, len, f), h = g > 0 ? Math.max(10, (1 - g) * 120 - 14) : FLOOR_H
        wb(a, q, 0, h); if (!bunker) { if (f === 0) sb(s, a, q, 0, 2, -8, legs ? 2 : 15, legs ? M.trim : M.base); if (h === FLOOR_H) { if (f < N - 1) sb(s, a, q, 0, 2, z + FLOOR_H - 7, z + FLOOR_H, M.trim); sb(s, a, q, -t - 1, -t, z, z + 6, M.trim) } } if (f === N - 1 && u.roof !== 'none' && h === FLOOR_H) sb(s, a, q, 0, 4, z + FLOOR_H - 8, z + FLOOR_H, M.trim)
      }
      const leaf = WK?.leaf ? LEAVES.find(q => q.id === WK.leaf)! : null, lay2 = (v: 1 | -1): Lay => (a, e, v0, v1, z0, z1, sh, crop) => { const q = v > 0 ? sb(s, a, e, v0, v1, z + z0, z + z1, sh) : sb(s, a, e, -t - v1, -t - v0, z + z0, z + z1, sh); if (q && crop) { q.fit = [e - a, z1 - z0]; for (const f of q.faces) f.crop = crop } }, put1 = lay2(1), put2 = lay2(-1)
      for (let b = 0; b < k0; b++) {
        const u0 = -len / 2 + b * bw, u1 = u0 + bw, key = `${u.pre}${s}-${f}-${b}`, WD = winBox(o, bw, key); let c = (u0 + u1) / 2, k = bayOf(o, s, f, b, u.pre); if ([1, 4, 5, 7].includes(k) && behindStairs(o, u, s, f, c, WD.hw)) k = 0; if (k === 1 || k === 5 || k === 7) c += WD.dx
        const dead = !u.pre && shutBay(o, key); if (dead && k === 3) k = 0; const ws = winEff(o, { key, hole: 12 }), wyaw = [270, 0, 90, 180][s]; if (k === 5) { H.wins.push({ key, p: at(s, c, 0, z + WD.lo), yaw: wyaw, w: 2 * WD.hw, h: WD.hi - WD.lo, hole: 12 }); if (ws.shut && (ws.shut !== 'closed' || ws.move)) k = 1 }
        const shared = !u.pre && o.d.annex?.w && o.d.annex.side === s && f < o.d.annex.fl && (k === 0 || k === 2) && Math.abs(c - (s % 2 ? units(o)[1].y : units(o)[1].x)) < lenOf(units(o)[1], s) / 2 + 30
        const br = Math.max(broken(s, u0, len, f), broken(s, u1, len, f))
        if (br > 0) { // shot-up wall with a stepped top
          const q = 5; for (let i = 0; i < q; i++) { const a = u0 + bw * i / q, g = broken(s, a + bw / q / 2, len, f), h = g > 0 ? Math.max(10, (1 - g) * 120 - 14 + R() * 28) : FLOOR_H; wb(a, a + bw / q, 0, Math.min(FLOOR_H, h)) }
          if (f === 0 || br > .6) { const p = at(s, c, 26, 0); heap(p[0], p[1], 34 + R() * 20, low0) } continue
        }
        // base, bands and skirting
        if (!shared) { const e0 = b === 0 && s % 2 === 0 ? 2 : 0, e1 = b === k0 - 1 && s % 2 === 0 ? 2 : 0; if (f === 0 && ![2, 3, 6].includes(k) && !bunker) sb(s, u0 - e0, u1 + e1, 0, 2, -8, legs ? 2 : 15, legs ? M.trim : M.base); if (f < N - 1 && !bunker) sb(s, u0 - e0, u1 + e1, 0, 2, z + FLOOR_H - 7, z + FLOOR_H, M.trim); if (f === N - 1 && u.roof !== 'none' && !deep) sb(s, u0 - e0 * 2, u1 + e1 * 2, 0, 4, z + FLOOR_H - 8, z + FLOOR_H, M.trim) }
        if (![2, 3, 6].includes(k) && !bunker) sb(s, u0 + (s % 2 ? 0 : b === 0 ? t : 0), u1 - (s % 2 ? 0 : b === k0 - 1 ? t : 0), -t - 1, -t, z, z + 6, M.trim)
        const lw = WK && leaf && o.d.shutters && !ws.shut && k === 1 ? Math.min(WD.hw, bw / 2 - WD.hw - 9 - Math.abs(WD.dx)) : 0
        if (rich && !shared && !bunker && k !== 3) {
          const hw = k === 0 ? 0 : k === 2 ? 26 : k === 6 ? Math.min(48, bw / 2 - 6) : k === 4 ? Math.min(46, bw / 2 - 6) : WD.hw, dr = k === 2 || k === 6
          const B0: Bay = { u0, u1, c, hw, clear: k ? hw + (lw >= 12 ? lw + 7 : 8) : 0, lo: dr ? 0 : k === 4 ? 24 : WD.lo, hi: k === 6 ? 118 : k === 2 ? 100 : k === 4 ? 104 : WD.hi, open: k !== 0, first: b === 0, last: b === k0 - 1, f, top: f === N - 1, side: s, key, wall: OUT, ...(OUT === M.out ? {} : { fam: /brick@/.test(OUT) ? 'brick' as const : isTimber(OUT) && !/tudor/.test(OUT) ? 'wood' as const : 'plaster' as const }), trim: M.trim, door: dr, sill: k !== 0 && !dr, roof: u.roof !== 'none', pipe: b === k0 - 1 && s % 2 === 0 && !dmg && u.roof !== 'none' && !u.pre, kind: k === 1 || k === 5 || k === 7 ? WK : null }
          front(o, B0, FLOOR_H, put1); const E = k === 5 ? { ...B0, open: false } : B0, a = u0 + (s % 2 ? 0 : b === 0 ? t : 0), e = u1 - (s % 2 ? 0 : b === k0 - 1 ? t : 0); if (!fined && !dead && !(inner.stair && s === stS)) room(o, E, a, e, FLOOR_H, put2, !ws.cur)
        }
        if (fined && !bunker && k !== 3 && !(inner.stair && s === stS)) { // every room its panelling, cut where a wall inside meets the front
          const hw = k === 0 || k === 5 ? 0 : k === 2 ? 26 : k === 6 ? Math.min(48, bw / 2 - 6) : k === 4 ? Math.min(46, bw / 2 - 6) : WD.hw, dr = k === 2 || k === 6, a = u0 + (s % 2 ? 0 : b === 0 ? t : 0), e = u1 - (s % 2 ? 0 : b === k0 - 1 ? t : 0), S = [a, ...seams.filter(q => q > a + 2 && q < e - 2), e], top = f < N - 1 ? FLOOR_H - 10 : u.roof === 'flat' || u.roof === 'parapet' ? FLOOR_H : FLOOR_H - 8
          const q: Bay = { u0, u1, c, hw, clear: 0, lo: dr ? 0 : k === 4 ? 24 : WD.lo, hi: k === 6 ? 118 : k === 2 ? 100 : k === 4 ? 104 : WD.hi, open: hw > 0, first: false, last: false, f, top: false, side: s, key, wall: '', trim: M.trim, door: dr, sill: false, roof: false, pipe: false, kind: k === 1 || k === 7 ? WK : null }
          for (let i = 0; i + 1 < S.length; i++) { const g = LF ? by((S[i] + S[i + 1]) / 2) : null, F = u.pre ? AF(f) : g && fins.get(g); if (F) roomFin(q, F, S[i], S[i + 1], top, put2, !ws.pane && !ws.shut && !ws.cur) }
        }
        const sill = (k === 1 || k === 7) && !bunker && !dead && !(inner.stair && s === stS) && (fined && ws.shut !== 'closed' || smashes(ws.pane)); if (sill) casing(c, WD.hw, WD.lo, WD.hi, put2, fined && isGrand(o.d.style) ? 'denmark/trim/wood@hotel_desktop' : BM)
        if (o.d.skin && f > 0 && !shared && !isStone(OUT) && isStone(outOf(o, u.pre, f - 1, s, M.out))) for (let i = 0, n = Math.max(1, Math.round(bw / 40)); i < n; i++) sb(s, u0 + bw * (i + .5) / n - 3.5, u0 + bw * (i + .5) / n + 3.5, 0, 7, z - 14, z - 7, BM) // ends of the beams the timber storey stands on
        if (k === 0) { wb(u0, u1, 0, deep ? FLOOR_H - LID : FLOOR_H); continue }
        if (k === 3) { const q = 5; for (let i = 0; i < q; i++) wb(u0 + bw * i / q, u0 + bw * (i + 1) / q, 0, i === 0 || i === q - 1 ? 84 + R() * 40 : 8 + R() * 10); wb(u0, u1, 124, FLOOR_H); if (f === 0) { const p = at(s, c, 30, 0); heap(p[0], p[1], 40, low0) } continue }
        if (k === 5 && WK) { wb(u0, u1, 0, FLOOR_H); winTrim(WK, c, WD.hw, WD.lo, WD.hi, put1); const L5 = leaf ?? LEAVES[8]; if (L5.pair) put1(c - WD.hw, c + WD.hw, 0, 1.4, WD.lo, WD.hi, L5.sh, [0, 1, 0, 1]); else for (const e of [-1, 1]) put1(Math.min(c, c + e * WD.hw), Math.max(c, c + e * WD.hw), 0, 1.4, WD.lo, WD.hi, L5.sh, [0, 1, 0, 1]); continue }
        if (k === 5) { wb(u0, u1, 0, FLOOR_H); surround(c, WD.hw, WD.lo, WD.hi); for (const e of [-1, 1]) { const q = sb(s, Math.min(c, c + e * WD.hw), Math.max(c, c + e * WD.hw), 0, 1.4, z + WD.lo, z + WD.hi, M.shut); if (q) q.fit = [WD.hw, WD.hi - WD.lo] } continue }
        const door = k === 2, gate = k === 6, hw = gate ? Math.min(48, bw / 2 - 6) : door ? 26 : k === 4 ? Math.min(46, bw / 2 - 6) : bunker ? slitHw(o, bw) : WD.hw, lo = door || gate ? 0 : k === 4 ? 24 : bunker ? field ? 46 : 44 : WD.lo, hi = gate ? 118 : door ? 100 : k === 4 ? 104 : bunker ? field ? 82 : 68 : WD.hi, nat = !!WK && !door && !gate && k !== 4
        wb(u0, c - hw, 0, FLOOR_H); wb(c + hw, u1, 0, FLOOR_H); wb(c - hw, c + hw, hi, FLOOR_H); if (lo) wb(c - hw, c + hw, 0, lo, true)
        if (nat && !shared) winTrim(WK!, c, hw, lo, hi, put1); else if (!bunker && !shared) surround(c, hw, lo, hi)
        { // men stand beside a door on both sides of the wall, and behind windows
          const face = [270, 0, 90, 180][s], ey = s % 2 ? [0, 1] : [1, 0], side = (yaw: number, e: number) => { const r = yaw * Math.PI / 180; return -Math.sin(r) * ey[0] * -e + Math.cos(r) * ey[1] * -e > 0 ? 'left' : 'right' }
          if (dead) { /* nobody is in there */ } else if (door || gate) for (const e of [-1, 1]) { const far = e < 0 || gate || (o.d.dset?.[key]?.two ?? PAIR.test(o.d.dset?.[key]?.look || M.door)) ? 34 : 17, end = len / 2 - 14, a = Math.max(-end, Math.min(end, c + e * (hw + far))) /* clear of the open leaf */; if (Math.abs(a - c) < hw + (far > 17 ? 26 : 17) || s % 2 === 0 && cuts.some(x => Math.abs(x - a) < 20)) continue; H.covers.push({ o: at(s, a, -t - 18, z), yaw: face, cls: side(face, e) }); if (f === 0 && !shared && low0 > -64) H.covers.push({ o: at(s, a, 19, low0), yaw: (face + 180) % 360, cls: side((face + 180) % 360, e), out: true }) }
          else if (k !== 7 && !(ws.pane && ws.pane !== 'none' && !smashes(ws.pane)) && (ws.shut !== 'closed' || ws.move) && (!WD.own || lo - deckIn(f, at(s, c, -t - 20, z)) < 54 && hi - deckIn(f, at(s, c, -t - 20, z)) > 68)) H.covers.push({ o: at(s, c, -t - (sill ? 20.5 : 18), z), yaw: face, cls: lo - deckIn(f, at(s, c, -t - 20, z)) < 30 ? 'crouch' : 'stand' }) /* a sill inside keeps a man a little further from the wall */
        }
        if (!door && !gate && !shared) { wins.push(at(s, c, 6, z + hi - 8)); if (burn !== 'none' && !bunker && (burn === 'full' || R2() < .5)) { const q = (a: number, h: number, i: number, j: number) => [...at(s, a, .7, z + h), i, j, 255, 255, 255, 255] as any, w = hw + 16; H.ruin.marks.push(new Patch(MARK, s === 0 || s === 3 ? [[q(c - w, hi + 8, 0, .5), q(c - w, FLOOR_H - 9, 0, 1)], [q(c + w, hi + 8, 1, .5), q(c + w, FLOOR_H - 9, 1, 1)]] : [[q(c + w, hi + 8, 0, .5), q(c + w, FLOOR_H - 9, 0, 1)], [q(c - w, hi + 8, 1, .5), q(c - w, FLOOR_H - 9, 1, 1)]], 8)) } }
        if (!door && !gate && !bunker) { // sash: bars only above eye level so soldiers can shoot out
          const v0 = -7, v1 = -5; /* a window is there as a whole or not at all: without a pane only the opening and its frame */ if (!nat || o.d.fin && (!ws.pane || ws.pane === 'none') && ws.shut !== 'closed') { sb(s, c - hw, c + hw, v0, v1, z + hi - 3, z + hi, M.trim); sb(s, c - hw, c - hw + 2, v0, v1, z + lo, z + hi, M.trim); sb(s, c + hw - 2, c + hw, v0, v1, z + lo, z + hi, M.trim); sb(s, c - hw, c + hw, v0, v1, z + hi - 24, z + hi - 22, M.trim); for (const e of k === 4 ? [-15, 15] : [0]) sb(s, c + e - 1, c + e + 1, v0, v1, z + hi - 22, z + hi - 3, M.trim) }
          if (k === 4) sb(s, c - hw - 4, c + hw + 4, 0, 3.5, z + hi + 6, z + hi + 24, M.trim)
          if (k === 7) for (const [a, h] of [[lo + 6, 9], [lo + 26, 8], [hi - 14, 9]]) sb(s, c - hw - 6, c + hw + 6, 0, 1.2, z + a, z + a + h, 'normandy/floors/wood@barnboard1')
          if (bayOf(o, s, f, b, u.pre) !== 5) H.wins.push({ key, p: at(s, c, 0, z + lo), yaw: wyaw, w: 2 * hw, h: hi - lo, hole: 12 })
          if (ws.pane || ws.shut && ws.shut !== 'none' || ws.cur && !bunker) for (const q of dress({ key, p: at(s, c, 0, z + lo), yaw: wyaw, w: 2 * hw, h: hi - lo, hole: 12 }, ws)) put(q)
          if (nat && lw >= 12) for (const e of [-1, 1]) { const a = c + e * (hw + 6), q0 = Math.min(a, a + e * lw), h = e < 0 ? 0 : .5; put1(q0, q0 + lw, 0, 1.4, lo, hi, leaf!.sh, leaf!.pair ? [h, h + .5, 0, 1] : [0, 1, 0, 1]) }
          if (!nat && k === 1 && o.d.shutters && !ws.shut && bw / 2 > 50) for (const e of [-1, 1]) { const a = c + e * (hw + 6), l = Math.min(20, bw / 2 - hw - 8 - Math.abs(WD.dx)); if (l < 8) continue; const q = sb(s, Math.min(a, a + e * l), Math.max(a, a + e * l), 0, 1.4, z + lo, z + hi, M.shut); if (q) q.fit = [20, hi - lo] }
        }
        if (door || gate) {
          const own = o.d.dset?.[key]?.kind || o.d.dkind
          if (own === 'blocked' && !shared) { // rubble and beams in the doorway, nobody gets through
            const p = at(s, c, -t / 2, z), wd = gate ? 74 : 52, a = at(s, c - hw, -t, 0), q = at(s, c + hw, 0, 0); pile(H.ruin, p[0], p[1], z, s % 2 ? 46 : wd, s % 2 ? wd : 46, 58 + R2() * 14, rmat, R2, { burnt: burn !== 'none', base: f ? 0 : 14 }); H.ruin.prims.push(plug(a, q, z, z + hi)); busy.push([f, ...rect(at(s, c - wd, -t, 0), at(s, c + wd, -t - 50, 0))])
            for (const e of [-1, 1]) H.ruin.props.push({ model: burn !== 'none' ? 'wood_largebeam_burned' : 'wood_largebeam', p: at(s, c, e * 7 - t / 2, z + 60), ang: [e * 38, s % 2 ? 90 : 0, 0], scale: 1, solid: false }); continue
          }
          const inside = at(s, c, -40 - t, z), out = legs && f === 0 && !shared ? at(s, c, stepsRun(-low0) + 26, low0) : at(s, c, 34, z), md = at(s, c, -t / 2, z); if (!dead) H.nodes.push(inside, md); const earth = onEarth(o, u, out, f); if (!dead && (f === 0 || shared || earth)) H.nodes.push(out)
          busy.push([f, ...rect(at(s, c - hw - 6, -t, 0), at(s, c + hw + 6, -t - 74, 0))])
          if (legs && f === 0 && !shared) steps1(s, c, hw + 8, !dead); else if (f === 0 && !shared && !bunker) sb(s, c - hw - 10, c + hw + 10, 4, 30, -24, -3, M.base)
          if (earth) sb(s, c - hw - 10, c + hw + 10, 4, 30, z - 24, z - 1, M.base)
          if (f > 0 && !shared && !earth) { sb(s, c - 52, c + 52, 0, 44, z - 8, z, { side: M.trim, top: M.floor }); for (const e of [-50, -25, 0, 25, 50]) sb(s, c + e - 1.5, c + e + 1.5, 40, 43, z, z + 38, M.trim); sb(s, c - 52, c + 52, 39, 44, z + 38, z + 41, M.trim); for (const e of [-1, 1]) { sb(s, c + e * 50.5 - 1.5, c + e * 50.5 + 1.5, 0, 40, z + 38, z + 41, M.trim); sb(s, c + e * 38 - 3, c + e * 38 + 3, 0, 36, z - 16, z - 8, M.trim) } if (!dead) H.nodes.push(at(s, c, 22, z)) }
          const set = o.d.dset?.[key] ?? {}, twoOf = gate || !!(set.two ?? PAIR.test(set.look || M.door)), kind = dead ? 'locked' : set.kind || (o.d.doors === false ? 'none' : o.d.dkind ?? 'open')
          if (kind === 'none' || shared && !set.kind && !dead) H.gaps.push({ key, size: [at(s, c - hw, 14, z), at(s, c + hw, -t - 14, z + hi)] })
          else for (const e of twoOf ? [-1, 1] : [1]) { const two = twoOf
            const look = set.look || M.door, a = two && e > 0 ? c + .1 : c - hw - LAP, bb = two && e < 0 ? c - .1 : c + hw + LAP, cc = flat(s, a, bb, -7, -4), q = box(X + cc[0], Y + cc[1], z + .2, X + cc[2], Y + cc[3], z + hi + LAP, look); q.fit = [bb - a, hi]
            const hu = two && e > 0 ? bb : a, dir = two && e > 0 ? 180 : 0, h = at(s, hu, -5.5, z + 50); hang(q, h, two); H.doors.push({ key: two ? key + (e < 0 ? 'l' : 'r') : key, prims: [q], hinge: h, mid: at(s, (a + bb) / 2, -5.5, z), leaf: (s % 2 ? 90 : 0) + dir, kind, ...((kind === 'locked' || kind === 'bomb') && !dead && (set.dfall ?? o.d.dfall ?? 'fly') !== 'swing' ? { off: true } : {}), size: [at(s, a - 2, 14, z), at(s, bb + 2, -t - 14, z + hi)] })
          }
        }
      }
      function surround(c: number, hw: number, lo: number, hi: number) { if (lo) sb(s, c - hw - 7, c + hw + 7, 0, 4, z + lo - 5, z + lo, M.trim); sb(s, c - hw - 5, c - hw, 0, 1.6, z + lo, z + hi, M.trim); sb(s, c + hw, c + hw + 5, 0, 1.6, z + lo, z + hi, M.trim); sb(s, c - hw - 8, c + hw + 8, 0, 2.6, z + hi, z + hi + 7, M.trim) }
    }
    if (o.d.quoins !== false && M.corner && !bunker) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      if (u.skip === (a < 0 ? 3 : 1) || u.skip === (b < 0 ? 0 : 2)) continue; if (dmg && f === N - 1 && (a > 0) === !!corner[0] && (b > 0) === !!corner[1]) continue
      if (o.d.skin && !isStone(outOf(o, u.pre, f, b < 0 ? 0 : 2, M.out))) { B(a < 0 ? -W - 1.3 : W - 9, b < 0 ? -L - 1.3 : L - 9, z + (f ? 0 : legs ? 2 : 15), a < 0 ? -W + 9 : W + 1.3, b < 0 ? -L + 9 : L + 1.3, z + FLOOR_H - 8, BM); continue }
      for (let i = 0, zz = z + (f ? 0 : legs ? 2 : 15); zz < z + FLOOR_H - 8; i++, zz += 20) { const p = i % 2 ? 20 : 13, q = i % 2 ? 13 : 20, x0 = a < 0 ? -W - 1.3 : W - p, y0 = b < 0 ? -L - 1.3 : L - q; B(x0, b < 0 ? y0 : L - 10, zz + .6, x0 + p + 1.3, b < 0 ? -L + 10 : L + 1.3, Math.min(zz + 19.4, z + FLOOR_H - 8), M.corner); B(a < 0 ? -W - 1.3 : W - 10, y0, zz + .6, a < 0 ? -W + 10 : W + 1.3, y0 + q + 1.3, Math.min(zz + 19.4, z + FLOOR_H - 8), M.corner) }
    }
    if (lay) drawn(f, z)
    // inner walls with a doorway: open, or with a door of its own
    for (const [j, x] of cuts.entries()) {
      const g1 = stair ? sy0 - 4 : Math.min(L - t - 30, 30), g0 = g1 - 56, m = (y0: number, y1: number, z0: number, z1: number) => { if (y1 - y0 > 1) B(x - 4, y0, z + z0, x + 4, y1, z + z1, { side: M.trim, ends: [M.trim, M.inn[(roomAt(x + 1) + f) % M.inn.length], M.trim, M.inn[(roomAt(x - 1) + f) % M.inn.length]] }) }
      m(-L + t, g0, 0, FLOOR_H - 10); m(g0, g1, 104, FLOOR_H - 10); m(g1, L - t, 0, FLOOR_H - 10)
      for (const [a, b] of [[g0 - 5, g0], [g1, g1 + 4]]) B(x - 5, a, z, x + 5, b, z + 104, M.trim); B(x - 5, g0 - 5, z + 104, x + 5, g1 + 4, z + 110, M.trim)
      { const key = `i-${f}-${j}`, set = o.d.dset?.[key] ?? {}, size: [V3, V3] = [[X + x - 14, Y + g0, z], [X + x + 14, Y + g1, z + 104]]
        if (!set.kind || set.kind === 'none' || set.kind === 'blocked') H.gaps.push({ key, size })
        else {
          const look = set.look || M.door, two = !!(set.two ?? PAIR.test(look)), gm = (g0 + g1) / 2
          for (const e of two ? [-1, 1] : [0]) { const y0 = e > 0 ? gm + .1 : g0 - LAP, y1 = e < 0 ? gm - .1 : g1 + LAP, h: V3 = [X + x, Y + (e > 0 ? g1 - 1 : g0 + 1), z + 50], q = box(X + x - 1.5, Y + y0, z + .2, X + x + 1.5, Y + y1, z + 104 + LAP, look); q.fit = [y1 - y0, 104]; hang(q, h, two); const cell = look === CELLDOOR && !two, at: Put = (a, v, zz) => [X + x + v, a, zz]; if (cell) H.prims.push(...cellArch(Y + g0, Y + g1, z, z + 104, 4, at, M.trim)); H.doors.push({ key: e ? key + (e < 0 ? 'l' : 'r') : key, prims: cell ? cellLeaf(q, Y + g0, Y + g1, z + .2, at) : [q], hinge: h, mid: [X + x, Y + (e ? (y0 + y1) / 2 : gm), z], leaf: e > 0 ? 270 : 90, kind: set.kind, size: e ? [[size[0][0], Y + y0, z], [size[1][0], Y + y1, z + 104]] : size }) } } }
      for (const e of [-1, 1]) for (const v of [-1, 1]) { const y = v < 0 ? g0 - 34 : g1 + 34; if (y > -L + t + 16 && y < (stair ? sy0 - 22 : L - t - 16)) H.covers.push({ o: [X + x + e * 22, Y + y, z], yaw: e < 0 ? 0 : 180, cls: e * v > 0 ? 'left' : 'right' }) } // both rooms can hold the doorway
      H.nodes.push([X + x, Y + (g0 + g1) / 2, z], [X + x - 40, Y + (g0 + g1) / 2, z], [X + x + 40, Y + (g0 + g1) / 2, z]); busy.push([f, X + x - 70, Y + g0 - 4, X + x + 70, Y + g1 + 8])
    }
    // the floor above and the stairs
    const zz = z + FLOOR_H - 10, m = { side: M.ceil, top: M.floor, bottom: M.ceil }, bare = u.pre && f < o.d.fl ? u.skip : -1, I = [-W + (bare === 3 ? 0 : t), -L + (bare === 0 ? 0 : t), W - (bare === 1 ? 0 : t), L - (bare === 2 ? 0 : t)] // where there is no wall the floor runs on to the house
    if (area) { lvl = 1; lid2(); lvl = -1 } else if (deep) { const F = lay!.floors[f], h: Rect | null = o.d.cellar.rect; for (const q of tiles([[-W + t, -L + t, W - t, L - t], ...(h ? [h] : []), ...F.regions.filter(q => q.set.ceil).flatMap(q => q.cells)], (x, y) => h && x > h[0] && x < h[2] && y > h[1] && y < h[3] ? null : F.at(x, y)?.set.ceil || '')) B(q.r[0], q.r[1], CEIL, q.r[2], q.r[3], FLOOR_H - LID, { side: M.trim, bottom: q.key || M.ceil, top: CAULK }) }
    else if (f < N - 1) {
      if (lay) { const up = lay.floors[f + 1], dn = lay.floors[f]; plate(f, zz, z + FLOOR_H, (x, y) => dn.at(x, y)?.set.ceil || '', (x, y) => up.at(x, y)?.set.floor || '') } else if (!stairUp) B(I[0], I[1], zz, I[2], I[3], z + FLOOR_H, m)
      else { B(I[0], I[1], zz, I[2], sy0, z + FLOOR_H, m); B(I[0], sy0, zz, sx0 - 2, I[3], z + FLOOR_H, m); if (sx1 < I[2]) B(sx1, sy0, zz, I[2], I[3], z + FLOOR_H, m) }
      if (stairUp) flightAt(f, z)
      lvl = f + 1 // the beams go with the floor above, so they do not hide the rooms when the house is open
      if (M.beams && lay) for (let y = -L + 60; y < L - 30; y += 84) for (const [x0, x1] of hole && y + 6 > hole[1] && y - 6 < hole[3] ? [[-W + t, hole[0] - 4], [hole[2] + 4, W - t]] : [[-W + t, W - t]]) { if (x1 - x0 > 20) B(x0, y - 4, zz - 7, x1, y + 4, zz, M.trim) }
      else if (M.beams) for (let y = -L + 60; y < (stair ? sy0 : L) - 30; y += 84) B(-W + t, y - 4, zz - 7, W - t, y + 4, zz, M.trim)
      lvl = -1
    } else if (lay && lay.floors[f].regions.some(q => q.set.ceil) && u.roof !== 'none' && !o.d.open && dmg < (['flat', 'parapet'].includes(u.roof) ? 1 : 2)) plate(f, z + FLOOR_H - 8, z + FLOOR_H, (x, y) => lay.floors[f].at(x, y)?.set.ceil || '', () => CAULK, true)
    else if (u.roof !== 'none' && u.roof !== 'flat' && !o.d.open && dmg < (u.roof === 'gable' ? 2 : 1)) B(I[0], I[1], z + FLOOR_H - 8, I[2], I[3], z + FLOOR_H, { side: M.ceil, bottom: M.ceil, top: CAULK })
    if (lay) rest(f, z); else for (let x = -W + 60; x <= W - 60; x += 84) for (let y = -L + 60; y <= (stair ? sy0 - 34 : L - 60); y += 84) { const n: V3 = [X + x, Y + y, z]; H.nodes.push(n); H.fill.add(n) }
    if (f === N - 1 && dmg > 1) { const a = (corner[0] ? 1 : -1) * (W - 70), b = (corner[1] ? 1 : -1) * (L - 60); if (lay ? !hole || a + 50 < hole[0] || a - 50 > hole[2] || b + 50 < hole[1] || b - 50 > hole[3] : !stair || b < 0) { heap(X + a, Y + b, 44, z); busy.push([f, X + a - 50, Y + b - 50, X + a + 50, Y + b + 50]) } }
    const y1 = stair ? sy0 - 6 : L - t, xs = [-W + t, ...cuts, W - t]; wreck(f, z, lay ? lay.floors[f].regions.filter(q => q.area > 8000 && !q.set.shut).map(q => q.best) : xs.slice(1).map((x, i): Rect => [xs[i], -L + t, x, y1])); if (lay) fill(f, z); else furnish(f, z, y1)
  }
  if (!u.pre || !o.d.annex?.w) burnOn(); else burnOn(true)
  lvl = 99; roofs()

  // ---- a drawn inside
  /** the stairs from this storey to the next one */
  function flightAt(f: number, z: number) {
    if (lay?.st?.shape) { bentFlight(f, z); return }
    const zz = z + FLOOR_H - 10, rise = FLOOR_H / steps, e1 = off ? 2 : 0, nearW = !!lay?.st && !!(lay.st.flip ? lay.st.wl : lay.st.wr) && f >= 0, farW = !!lay?.st && !!(lay.st.flip ? lay.st.wr : lay.st.wl) && f >= 0
    for (let i = 0; i < steps; i++) RB(sx0 + i * run, sy0 + 2, z + (f > low ? Math.max(0, i * rise - 16) : 0) /* the lowest flight is closed below */, sx0 + (i + 1) * run, sy1 - e1, z + (i + 1) * rise, { side: M.trim, top: M.floor, bottom: M.ceil })
    // an upper flight only gets a thin slope, or it would take the head room of the flight below
    // it runs exactly over the edges of the steps. Steeper than 45 degrees nobody walks up a slope: there men take the bare steps
    if (rise <= run) { const [q, h] = RP([[sx0 - run, sy0 + 2], [sx1 - run, sy0 + 2], [sx1 - run, sy1], [sx0 - run, sy1]], [0, FLOOR_H, FLOOR_H, 0]); put(f > low ? slab(q, h.map(v => z - 8 + v), 8, 'common/clip') : prism(q, z, h.map(v => z + v), 'common/clip')) }
    for (const y of off ? [sy0, sy1 - 2] : [sy0]) { const [q, h] = RP([[sx0, y], [sx1, y], [sx1, y + 2], [sx0, y + 2]], [z + rise, z + FLOOR_H, z + FLOOR_H, z + rise]); put(prism(q, z, h, { side: fined ? isGrand(o.d.style) ? 'denmark/trim/wood@hotel_desktop' : 'normandy/floors/wood@barnboard1rd' : M.ceil, top: M.trim, bottom: M.ceil })) }
    if (f === low) RB(sx1, sy0, z, sx1 + 2, sy1, zz, { side: M.trim, top: M.trim })
    if (o.d.srail !== false) { // the railing
    for (const y of [...(nearW ? [] : [sy0]), ...(off && !farW ? [sy1 - 8] : [])]) {
    for (let i = 2; i < steps - 2; i += 3) RB(sx0 + i * run + 4, y + 3, z + (i + 1) * rise, sx0 + i * run + 6, y + 5, z + (i + 1) * rise + 32, M.trim)
    { const a = 2 * run, h = (d: number) => z + 38 + d / sl * (FLOOR_H - 4) /* the rail leaves both ends free, so men can turn there */; const [q, g] = RP([[sx0 + a, y + 2], [sx1 - a, y + 2], [sx1 - a, y + 6], [sx0 + a, y + 6]], [h(a), h(sl - a), h(sl - a), h(a)]); put(slab(q, g, 3, M.trim)) }
    }
    if (!walled(f + 1, sx0, sy0 - 3, sx1 - 40, sy0)) { RB(sx0, sy0 - 3, z + FLOOR_H + 34, sx1 - 40, sy0, z + FLOOR_H + 37, M.trim); for (let x = sx0; x <= sx1 - 42; x += 18) RB(x, sy0 - 2.5, z + FLOOR_H, x + 2, sy0 - .5, z + FLOOR_H + 34, M.trim) }
    if (off) fence(f + 1, z + FLOOR_H, sx0, sy1, sx1, sy1 + 3)
    // the short side behind the first step: open to the floor below, unless the next flight starts there
    if ((!stairUp || f + 1 === N - 1) && !walled(f + 1, sx0 - 3, sy0, sx0, sy1)) { const x = Math.max(sx0 - 3, -SF.W + t); RB(x, sy0 - 3, z + FLOOR_H + 34, x + 3, sy1, z + FLOOR_H + 37, M.trim); for (let y = sy0 + 13; y < sy1 - 6; y += 13) RB(x + .5, y, z + FLOOR_H, x + 2.5, y + 2, z + FLOOR_H + 34, M.trim) }
    }
    const ym = (sy0 + sy1) / 2, wall = Math.min(SF.W - t, ...(lay ? across(f + 1) : cuts).filter(c => c > sx1).map(c => c - 5)), top = sx1 + Math.min(22, (wall - sx1) / 2) /* the middle of the landing: beside the next flight there is just room for one man */, up = (d: number) => Math.min(1, d + 1 / steps) + .015 /* just over the slope */; for (const [x, y, h] of [[sx0 - (pit?.kind === 'stairs' && f < 0 ? Math.max(foot, 38) /* the middle of the small landing: nearer to the slope the game finds no way on */ : foot), ym, 0], ...(f < 0 || FLOOR_H > 216 && run < 10 ? [.33, .67] : FLOOR_H > 216 ? [.25, .5, .75] : [.45]).map(d => [sx0 + sl * d, ym, up(d)]) /* between two points in the middle of a high flight the game finds its way down only: one is enough up to 216, above that three */, [top, ym, 1], [top, sy0 - 40, 1]]) H.nodes.push([...RQ(x, y), z + FLOOR_H * h])
    const E = lay ? Math.min(sx1 + 64, SF.W) : W; busy.push([f, ...RR(sx0 - 60, sy0 - 36, sx0 + 40, sy1)], [f, ...RR(sx0 - 4, sy0 - 2, sx1, sy1)], [f + 1, ...RR(sx0 - 10, sy0 - 6, E, sy1)], [f + 1, ...RR(sx1 - 40, sy0 - 60, E, sy1)])
  }
  /** does an inner wall stand where this railing would go? */
  function walled(fl: number, x0: number, y0: number, x1: number, y1: number): boolean { const F = lay?.floors[fl]; if (!F) return false; const r = RR(x0, y0, x1, y1), q: Rect = [r[0] - X, r[1] - Y, r[2] - X, r[3] - Y], along = q[2] - q[0] > q[3] - q[1] ? 0 : 1; return F.strips.some(s => { const v: Rect = [s.x0, s.y0, s.x1, s.y1]; return v[1 - along] < q[3 - along] + 2 && v[3 - along] > q[1 - along] - 2 && Math.min(v[2 + along], q[2 + along]) - Math.max(v[along], q[along]) > (q[2 + along] - q[along]) / 2 }) }
  /** a level railing round the opening of the stairs, 3 wide */
  function fence(fl: number, z: number, x0: number, y0: number, x1: number, y1: number) {
    if (o.d.srail === false || walled(fl, x0, y0, x1, y1)) return; const al = x1 - x0 > y1 - y0, lim = SF.W - t, deepL = SF.L - t; if (al ? y1 > deepL + .5 : x0 < -lim - .5 || x1 > lim + .5) return
    RB(x0, y0, z + 34, x1, y1, z + 37, M.trim); const n = Math.max(1, Math.round((al ? x1 - x0 : y1 - y0) / 18)); for (let i = 0; i <= n; i++) { const a = (al ? x0 : y0) + ((al ? x1 - x0 : y1 - y0) - 2) * i / n; if (al) RB(a, y0 + .5, z, a + 2, y1 - .5, z + 34, M.trim); else RB(x0 + .5, a, z, x1 - .5, a + 2, z + 34, M.trim) }
  }
  /** stairs with a landing: eight steps, a landing as the ninth, eight steps back or round the corner */
  function bentFlight(f: number, z: number) {
    const st = lay!.st!, U = st.shape === 'u', w = st.w ?? STAIR_D, rise = FLOOR_H / steps, c = sx0 + 8 * run, xe = c + w, y1 = sy1, ya = y1 - w, yb = U ? ya - EYE - w : ya - 8 * run, up = f > low, m = { side: M.trim, top: M.floor, bottom: M.ceil }, lo = (i: number) => z + (up ? Math.max(0, i * rise - 16) : 0), hi = (i: number) => z + (i + 1) * rise
    const nearW = !!(st.flip ? st.wl : st.wr), farW = !!(st.flip ? st.wr : st.wl) && !!off, atEnd = xe > SF.W - t - 14, backW = !!st.wb || atEnd
    for (let i = 0; i < 8; i++) RB(sx0 + i * run, ya, lo(i), sx0 + (i + 1) * run, y1, hi(i), m)
    RB(c, U ? yb : ya, lo(8), xe, y1, hi(8), m)
    for (let j = 0; j < 8; j++) if (U) RB(c - (j + 1) * run, yb, lo(9 + j), c - j * run, yb + w, hi(9 + j), m); else RB(c, ya - (j + 1) * run, lo(9 + j), xe, ya - j * run, hi(9 + j), m)
    // men walk on slopes through the edges of the steps
    const slope = (q: [number, number][], h: number[], th: number, sh: Sides, solid: boolean) => { const [p, g] = RP(q, h); put(solid ? prism(p, z, g.map(v => z + v), sh) : slab(p, g.map(v => z + v - th), th, sh as string)) }, sq = (a: number, b: number, d: number, e: number): [number, number][] => [[a, b], [d, b], [d, e], [a, e]], r9 = 9 * rise
    if (rise <= run) slope(sq(sx0 - run, ya, c, y1), [0, r9, r9, 0], 8, 'common/clip', !up)
    if (rise > run) { /* bare steps */ } else if (U) slope(sq(c - 7 * run, yb, c + run, yb + w), [FLOOR_H, r9, r9, FLOOR_H], 8, 'common/clip', !up); else slope(sq(c, ya - 7 * run, xe, ya + run), [FLOOR_H, FLOOR_H, r9, r9], 8, 'common/clip', !up)
    if (U) slope(sq(sx0, yb + w, c, ya), [rise, r9, r9, rise], 14, M.trim, !up)
    if (o.d.srail !== false) {
      // `h`: height of the steps at both ends; the rail runs 34 above them
      const rail = (x0: number, y0: number, x1: number, y1: number, h0: number, h1: number) => { const al = x1 - x0 > y1 - y0, n = Math.max(1, Math.round((al ? x1 - x0 : y1 - y0) / 30)), d = al ? [h0, h1, h1, h0] : [h0, h0, h1, h1]; slope(sq(x0, y0, x1, y1), d.map(v => v + 37), 3, M.trim, false); for (let i = 0; i <= n; i++) { const k = .04 + .92 * i / n, a = al ? x0 + (x1 - x0) * k - 1 : (x0 + x1) / 2 - 1, b = al ? (y0 + y1) / 2 - 1 : y0 + (y1 - y0) * k - 1, h = h0 + (h1 - h0) * k; RB(a, b, z + h - (h0 === h1 ? 0 : rise), a + 2, b + 2, z + h + 34.5 - Math.abs(h1 - h0) / Math.max(x1 - x0, y1 - y0), M.trim) } }
      if (U) {
        rail(sx0 + run, yb + w - 4, c, yb + w, 16 * rise, r9)
        if (!nearW) { rail(sx0 + run, yb + 1, c, yb + 4, 16 * rise, r9); rail(c, yb + 1, xe, yb + 4, r9, r9) }
      } else { if (!nearW) { rail(sx0 + run, ya + 1, c - 2, ya + 4, rise * 2, r9 - rise * .2); rail(c + 1, yb + run, c + 4, ya - 2, 16 * rise, r9 + rise * .2) } if (!backW) rail(xe - 4, yb + run, xe - 1, ya, 16 * rise, r9) }
      if (!backW) rail(xe - 4, U ? yb + 4 : ya, xe - 1, y1 - 4, r9, r9)
      if (off && !farW) { rail(sx0 + run, y1 - 4, c, y1 - 1, rise * 2, r9); rail(c, y1 - 4, xe, y1 - 1, r9, r9) }
      // round the opening in the floor above
      const Z = z + FLOOR_H, F = f + 1, last = !stairUp || F === N - 1
      if (U) { fence(F, Z, sx0, yb - 3, xe, yb); if (last) fence(F, Z, sx0 - 5, ya - 2, sx0 - 2, y1) } else { fence(F, Z, sx0, ya - 3, c, ya); fence(F, Z, c - 3, yb, c, ya - 3); if (last) fence(F, Z, sx0 - 5, ya, sx0 - 2, y1) }
      if (!atEnd) fence(F, Z, xe, yb, xe + 3, y1); if (off) fence(F, Z, sx0, y1, xe, y1 + 3)
    }
    const am = y1 - w / 2, xm = c + w / 2, bm = yb + w / 2, e = rise * .3; for (const [x, y, h] of U ? [[sx0 - run - 18, am, 0], [c - 4 * run, am, 5 * rise + e], [xm, am, r9], [xm, bm, r9], [c - 3 * run, bm, 13 * rise + e], [sx0 - 30, bm, FLOOR_H], [sx0 - 34, yb - 34, FLOOR_H]] : [[sx0 - run - 18, am, 0], [c - 4 * run, am, 5 * rise + e], [xm, am, r9], [xm, ya - 3 * run, 13 * rise + e], [xm, yb - 26, FLOOR_H]]) if (h < FLOOR_H || roomFor(f + 1, [...RQ(x, y), 0], 13)) H.nodes.push([...RQ(x, y), z + h])
    const Q = stairParts(st, W, L, t, 44), add = (fl: number, r: Rect) => busy.push([fl, X + r[0], Y + r[1], X + r[2], Y + r[3]]); for (const r of [...Q.body, Q.foot]) add(f, r); for (const r of [...Q.body, Q.top]) add(f + 1, r)
  }
  function RB(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: Sides) { const a = SF.pt(x0, y0), b = SF.pt(x1, y1); return B(Math.min(a[0], b[0]), Math.min(a[1], b[1]), z0, Math.max(a[0], b[0]), Math.max(a[1], b[1]), z1, m) }
  function RQ(x: number, y: number): [number, number] { const p = SF.pt(x, y); return [X + p[0], Y + p[1]] }
  function RR(x0: number, y0: number, x1: number, y1: number): number[] { const a = RQ(x0, y0), b = RQ(x1, y1); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])] }
  /** a turned outline with its heights; a mirrored one is read backwards so it still goes round the same way */
  function RP(q: [number, number][], h: number[]): [[number, number][], number[]] { const p = q.map(v => RQ(v[0], v[1])); return SF.flip ? [p.reverse(), [...h].reverse()] : [p, h] }
  /** inner walls that stand across the way behind the last step, measured along the stairs */
  function across(fl: number): number[] { return lay!.floors.slice(fl, fl + 1).flatMap(F => F.strips.flatMap(q => { const inv = (p: [number, number]) => { const o0 = SF.pt(0, 0), ex = SF.pt(1, 0), ey = SF.pt(0, 1); return [(p[0] - o0[0]) * (ex[0] - o0[0]) + (p[1] - o0[1]) * (ex[1] - o0[1]), (p[0] - o0[0]) * (ey[0] - o0[0]) + (p[1] - o0[1]) * (ey[1] - o0[1])] }; const a = inv([q.x0, q.y0]), b = inv([q.x1, q.y1]), lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]); return hi > sy0 + .5 && lo < sy1 - .5 ? [Math.min(a[0], b[0]) + HALF] : [] })) }
  /** the slab between two storeys, or the last ceiling: every room has its own look above and below */
  function plate(f: number, z0: number, z1: number, below: (x: number, y: number) => string, above: (x: number, y: number) => string, last = false) {
    const cells: Rect[] = [[-W + t, -L + t, W - t, L - t], ...[f, ...(last ? [] : [f + 1])].flatMap(i => lay!.floors[i].regions.filter(q => q.set.ceil || q.set.floor).flatMap(q => q.cells))]; if (stairUp && !last) cells.push(...BODY)
    for (const q of tiles(cells, (x, y) => stairUp && !last && inHole(x, y) ? null : below(x, y) + '|' + above(x, y))) { const [dn, up] = q.key.split('|'); B(q.r[0], q.r[1], z0, q.r[2], q.r[3], z1, { side: M.ceil, bottom: dn || M.ceil, top: up || M.floor }) }
  }
  /** a cellar of any shape: its floor and the walls round it. Every room keeps its own wall, also where two of them meet at one side */
  function shell2() {
    const F = lay!.floors[0], P = area!, wide = P.map((r): Rect => [r[0] - RING, r[1] - RING, r[2] + RING, r[3] + RING]), all = [...wide, ...P, ...F.strips.map((s): Rect => [s.x0, s.y0, s.x1, s.y1]), home2()]
    for (const q of tiles([...wide, ...F.regions.filter(q => q.set.floor).flatMap(q => q.cells)], (x, y) => insideOf(wide, x, y) ? F.at(x, y)?.set.floor || '' : null)) B(q.r[0], q.r[1], -16, q.r[2], q.r[3], 0, { side: M.trim, top: q.key || M.floor, bottom: CAULK })
    const see = (x: number, y: number, a: number, b: number) => { for (const k of [3, 7, 11, 14]) { const r = F.at(x + a * k, y + b * k); if (r) return style(0, r); if (insideOf(P, x + a * k, y + b * k)) break } return CAULK }, H = home2()
    for (const q of tiles(all, (x, y) => insideOf(wide, x, y) && !insideOf(P, x, y) ? [see(x, y, 0, -1), see(x, y, 1, 0), see(x, y, 0, 1), see(x, y, -1, 0), insideOf([H], x, y) ? FLOOR_H - LID : LOWTOP].join('|') : null)) { const e = q.key.split('|'); B(q.r[0], q.r[1], 0, q.r[2], q.r[3], +e[4], { side: CAULK, ends: [e[0], e[1], e[2], e[3]], top: CAULK, bottom: CAULK }) }
  }
  /** the floor of the house above, seen from the cellar: only below it the ceiling may lie high */
  function home2(): Rect { return [-o.d.hw / 2 - 4, -o.d.hl / 2 - 4, o.d.hw / 2 + 4, o.d.hl / 2 + 4] }
  /** its ceiling: high below the house, lower below the open ground */
  function lid2() {
    const F = lay!.floors[0], P = area!, h: Rect | null = o.d.cellar.rect, H = home2(), K: Rect = [H[0] + 4, H[1] + 4, H[2] - 4, H[3] - 4]
    for (const q of tiles([...P, H, K, ...(h ? [h] : []), ...F.regions.filter(q => q.set.ceil).flatMap(q => q.cells)], (x, y) => !insideOf(P, x, y) || h && x > h[0] && x < h[2] && y > h[1] && y < h[3] ? null : (insideOf([K], x, y) ? 'h|' : insideOf([H], x, y) ? 'n|' : 'l|') + (F.at(x, y)?.set.ceil || ''))) { const [k, c] = q.key.split('|'); if (k === 'n') continue /* the edge of the floor above lies here */; B(q.r[0], q.r[1], k === 'h' ? CEIL : LOWCEIL, q.r[2], q.r[3], k === 'h' ? FLOOR_H - LID : LOWTOP, { side: M.trim, bottom: c || M.ceil, top: k === 'h' ? CAULK : M.out }) }
  }
  function lowAt(x: number, y: number) { return Math.abs(x) > o.d.hw / 2 || Math.abs(y) > o.d.hl / 2 }
  /** one lamp does not light a long passage or a room with corners: every part of it that is far from the first one gets its own */
  function moreLamps(g: Region, cx: number, cy: number, z: number) {
    const F = lay!.floors[0], L: [number, number][] = [[cx, cy]]
    for (const r of area!) { const w = r[2] - r[0], l = r[3] - r[1], n = Math.max(1, Math.round(w / 420)), m = Math.max(1, Math.round(l / 420)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = r[0] + w * (i + .5) / n, y = r[1] + l * (j + .5) / m
      if (F.at(x, y) !== g || !roomFor(0, [X + x, Y + y, z], 20) || L.some(q => Math.hypot(q[0] - x, q[1] - y) < 230)) continue; L.push([x, y]); H.props.push({ model: 'light_hangingbulb_on', p: [X + x, Y + y, z + FLOOR_H - 28 - (lowAt(x, y) ? CEIL - LOWCEIL : 0)], ang: [0, 0, 0], scale: 1, solid: false }); H.lights.push({ p: [X + x, Y + y, z + 92], power: Math.min(360, 150 + (w / n + l / m) * .35), color: '#ffdcae' }) } }
  }
  function drawn(f: number, z: number) {
    const F = lay!.floors[f], top = deep ? CEIL : f < N - 1 ? FLOOR_H - 10 : u.roof === 'flat' || u.roof === 'parapet' || bunker ? FLOOR_H : FLOOR_H - 8, xb = [...new Set(F.regions.flatMap(q => q.cells.flatMap(c => [c[0], c[2]])))], yb = [...new Set(F.regions.flatMap(q => q.cells.flatMap(c => [c[1], c[3]])))]
    for (const q of F.strips) {
      const al = q.dir === 'x', look = (a: number, e: number) => q.wall.skin?.[e < 0 ? 0 : 1] || style(f, F.at(al ? a : q.c + e * (HALF + 1), al ? q.c + e * (HALF + 1) : a)), P = (a0: number, a1: number, v0: number, v1: number, z0: number, z1: number, m: Sides): Brush | null => a1 - a0 > .4 && z1 - z0 > .4 ? al ? B(a0, q.c + v0, z + z0, a1, q.c + v1, z + z1, m) : B(q.c + v0, a0, z + z0, q.c + v1, a1, z + z1, m) : null
      const cut = (al ? xb : yb).filter(v => v > q.a + .5 && v < q.b - .5), skirt: [number, number][] = []
      const wall = (a0: number, a1: number, z0: number, z1: number) => { if (a1 - a0 < .5) return; const S = [a0, ...cut.filter(v => v > a0 + .5 && v < a1 - .5).sort((x, y) => x - y), a1], J: [number, number, string, string][] = []; for (let i = 0; i + 1 < S.length; i++) { const m = (S[i] + S[i + 1]) / 2, lo = look(m, -1), hi = look(m, 1), l = J.at(-1); if (l && l[2] === lo && l[3] === hi) l[1] = S[i + 1]; else J.push([S[i], S[i + 1], lo, hi]) }
        for (const [a, b, lo, hi] of J) { const H2 = z0 || !fins.size ? [] : [...new Set([-1, 1].flatMap(e => { const w = fins.get(F.at(al ? (a + b) / 2 : q.c + e * (HALF + 2), al ? q.c + e * (HALF + 2) : (a + b) / 2)!); return w?.dado ? [(w.dh ?? 30) + 2.5] : [] }))].filter(v => v < z1 - 1).sort((x, y) => x - y), Z = [z0, ...H2, z1]; for (let i = 0; i + 1 < Z.length; i++) P(a, b, -HALF, HALF, Z[i], Z[i + 1], { side: M.trim, ends: al ? [lo, M.trim, hi, M.trim] : [M.trim, hi, M.trim, lo] }) } if (z0 === 0) skirt.push([a0, a1]) }
      const holes = q.wall.holes.filter(h => h.at - h.w / 2 >= q.a - .5 && h.at + h.w / 2 <= q.b + .5); let at0 = q.a
      for (const h of holes) {
        const g0 = h.at - h.w / 2, g1 = h.at + h.w / 2, lo = h.k === 'win' ? 40 : 0; wall(at0, g0, 0, top); at0 = g1; wall(g0, g1, WAY_H, top); if (lo) wall(g0, g1, 0, lo)
        for (const [a, b] of [[g0 - 5, g0], [g1, g1 + 5]]) P(a, b, -5, 5, lo, WAY_H, M.frame ?? M.trim); P(g0 - 5, g1 + 5, -5, 5, WAY_H, WAY_H + 6, M.frame ?? M.trim); if (lo) { P(g0 - 5, g1 + 5, -9, 9, lo - 3, lo, M.trim); continue }
        const pt = (a: number, v: number): V3 => al ? [X + a, Y + q.c + v, z] : [X + q.c + v, Y + a, z], key = `i-${f}-${h.n}`, set = o.d.dset?.[key] ?? {}, p0 = pt(g0, -14), p1 = pt(g1, 14), size: [V3, V3] = [p0, [p1[0], p1[1], z + WAY_H]]
        if (!set.kind || set.kind === 'none') H.gaps.push({ key, size })
        else if (set.kind === 'blocked') { const p = pt(h.at, 0); pile(H.ruin, p[0], p[1], z, al ? h.w : 46, al ? 46 : h.w, 58 + R2() * 14, rmat, R2, { burnt: burn !== 'none', base: 0 }); H.ruin.prims.push(plug(pt(g0, -4), pt(g1, 4), z, z + WAY_H)); busy.push([f, ...rect(pt(g0 - 10, -50), pt(g1 + 10, 50))]); H.gaps.push({ key, size }); continue }
        else {
          const sh = set.look || M.door, two = !!(set.two ?? (h.w > 64 || PAIR.test(sh))), gm = h.at
          for (const e of two ? [-1, 1] : [0]) { const y0 = e > 0 ? gm + .1 : g0 - LAP, y1 = e < 0 ? gm - .1 : g1 + LAP, a = pt(y0, -1.5), b = pt(y1, 1.5), hp = pt(e > 0 ? g1 - 1 : g0 + 1, 0), hi: V3 = [hp[0], hp[1], z + 50], k = box(a[0], a[1], z + .2, b[0], b[1], z + WAY_H + LAP, sh); k.fit = [y1 - y0, WAY_H]; hang(k, hi, two); const s0 = pt(y0, -14), s1 = pt(y1, 14), cell = sh === CELLDOOR && !two, at: Put = (a, v, zz) => { const q = pt(a, v); return [q[0], q[1], zz] }; if (cell) H.prims.push(...cellArch(g0, g1, z, z + WAY_H, HALF, at, look(g0 - 2, -1))); H.doors.push({ key: e ? key + (e < 0 ? 'l' : 'r') : key, prims: cell ? cellLeaf(k, g0, g1, z + .2, at) : [k], hinge: hi, mid: pt(e ? (y0 + y1) / 2 : gm, 0), leaf: (al ? 0 : 90) + (e > 0 ? 180 : 0), kind: set.kind, size: e ? [s0, [s1[0], s1[1], z + WAY_H]] : size }) } }
        // both rooms can hold the doorway, where there is a wall to stand at
        for (const e of [-1, 1]) for (const v of [-1, 1]) { const a = v < 0 ? g0 - 34 : g1 + 34; if (a < q.a + 6 || a > q.b - 6 || holes.some(w => w !== h && Math.abs(w.at - a) < w.w / 2 + 17)) continue; const c = pt(a, e * 22), yaw = al ? e < 0 ? 90 : 270 : e < 0 ? 0 : 180; if (roomFor(f, c, 16)) H.covers.push({ o: c, yaw, cls: (al ? -e : e) * v > 0 ? 'left' : 'right' }) }
        H.nodes.push(pt(h.at, 0)); for (const e of [-1, 1]) for (const d of [40, 26]) if (roomFor(f, pt(h.at, e * d), 14)) { H.nodes.push(pt(h.at, e * d)); break }
        busy.push([f, ...rect(pt(g0 - 4, -70), pt(g1 + 4, 70))])
      }
      wall(at0, q.b, 0, top)
      // a door into a room that is not made: the wall stays whole, the locked door is laid on the side one sees
      for (const { h, e } of q.wall.blind ?? []) {
        const g0 = h.at - h.w / 2, g1 = h.at + h.w / 2; if (!h.fake || !e || g0 < q.a - .5 || g1 > q.b + .5) continue; const set = o.d.dset?.[`i-${f}-${h.n}`] ?? {}, sh = h.k === 'win' ? M.shut : set.look || M.door, two = h.k === 'win' || !!(set.two ?? (h.w > 64 || PAIR.test(sh))), lo = h.k === 'win' ? 40 : 0, D = (d: number): [number, number] => e > 0 ? [HALF, HALF + d] : [-HALF - d, -HALF], [v0, v1] = D(4.2), [d0, d1] = D(3), fr = M.frame ?? M.trim
        for (const [a, b] of [[g0 - 5, g0], [g1, g1 + 5]]) P(a, b, v0, v1, lo, WAY_H, fr); P(g0 - 5, g1 + 5, v0, v1, WAY_H, WAY_H + 6, fr); if (lo) P(g0 - 5, g1 + 5, ...D(8), lo - 3, lo, M.trim)
        for (const k of two ? [-1, 1] : [0]) { const a = k > 0 ? h.at + .1 : g0, b = k < 0 ? h.at - .1 : g1, l = P(a, b, d0, d1, lo + .2, WAY_H, sh); if (!l) continue; l.fit = [b - a, WAY_H - lo]; const u = k > 0 ? g1 - 1 : g0 + 1; hang(l, al ? [X + u, Y + q.c, z + 50] : [X + q.c, Y + u, z + 50], two) }
        const T = e > 0 ? 70 : 0, U = e > 0 ? 0 : -70, m = al ? [X + g0 - 4, Y + q.c + U, X + g1 + 4, Y + q.c + T] : [X + q.c + U, Y + g0 - 4, X + q.c + T, Y + g1 + 4]; busy.push([f, m[0], m[1], m[2], m[3]])
      }
      for (const [a, b] of skirt) for (const e of [-1, 1]) { const g = (v: number) => F.at(al ? v : q.c + e * (HALF + 2), al ? q.c + e * (HALF + 2) : v), S = [a, ...cut.filter(v => v > a + .5 && v < b - .5).sort((x, y) => x - y), b]; for (let i = 0; i + 1 < S.length; i++) if (g((S[i] + S[i + 1]) / 2) && !g((S[i] + S[i + 1]) / 2)!.set.shut) P(S[i] + (holes.some(h => Math.abs(h.at + h.w / 2 - S[i]) < 1) ? 5 : 0), S[i + 1] - (holes.some(h => Math.abs(h.at - h.w / 2 - S[i + 1]) < 1) ? 5 : 0), e > 0 ? HALF : -HALF - 1, e > 0 ? HALF + 1 : -HALF, 0, 6, M.trim) }
      if (fins.size) for (const e of [-1, 1]) { // panelling and cornice go round the whole room
        const g = (v: number) => F.at(al ? v : q.c + e * (HALF + 2), al ? q.c + e * (HALF + 2) : v), parts = (a: number, b: number) => { const S = [a, ...cut.filter(v => v > a + .5 && v < b - .5).sort((x, y) => x - y), b]; return S.slice(1).map((v, i) => [S[i], v, fins.get(g((S[i] + v) / 2)!)] as [number, number, Finish | undefined]).filter(v => v[2] && v[1] - v[0] > 2) }, on = (a: number, b: number, d: number, z0: number, z1: number, sh: string, fit = 0) => { const k = P(a, b, e > 0 ? HALF : -HALF - d, e > 0 ? HALF + d : -HALF, z0, z1, { side: sh }); if (k && fit) { k.fit = [b - a, z1 - z0]; for (const w of k.faces) w.crop = [0, Math.max(.25, Math.round((b - a) / fit * 4) / 4), 0, 1] } }
        for (const [a, b] of skirt) for (const [x0, x1, w] of parts(a, b)) if (w!.dado) { const l = holes.some(h => Math.abs(h.at + h.w / 2 - x0) < 1) ? 5 : 0, r = holes.some(h => Math.abs(h.at - h.w / 2 - x1) < 1) ? 5 : 0, h = w!.dh ?? 30; on(x0 + l, x1 - r, .8, 6, h, w!.dado, w!.fit); on(x0 + l, x1 - r, 1.6, h, h + 2.5, w!.rail!) }
        for (const [x0, x1, w] of parts(q.a, q.b)) if (w!.crown) on(x0, x1, 3, top - 7, top, w!.crown, 32)
      }
    }
    H.covers = H.covers.filter(c => c.out || Math.abs(c.o[2] - z) > 4 || roomFor(f, c.o, 14) && !onEdge(lay!.floors[f].items, c.o[0] - X, c.o[1] - Y))
  }
  /** how high the raised floor at this place is */
  function deckIn(f: number, p: V3): number { const l = lay?.floors[f]?.items; return l?.length ? deckAt(l, p[0] - X, p[1] - Y) : 0 }
  /** a man fits here, clear of walls and stairs */
  function roomFor(f: number, p: V3, r: number): boolean { const x = p[0] - X, y = p[1] - Y; return (!area || insideOf(area, x, y, r - 2)) && x > -W + t + r - 2 && x < W - t - r + 2 && y > -L + t + r - 2 && y < L - t - r + 2 && !lay!.floors[f].strips.some(q => x > q.x0 - r && x < q.x1 + r && y > q.y0 - r && y < q.y1 + r) && !BODY.some(h => x > h[0] - r && x < h[2] + r && y > h[1] - r && y < h[3] + r) }
  /** path points that only fill the rooms: at least one in every room */
  function rest(f: number, z: number) {
    for (const g of lay!.floors[f].regions) { if (g.set.shut) continue; let n = 0; const add = (x: number, y: number) => { const p: V3 = [X + x, Y + y, z]; if (!roomFor(f, p, 17)) return; n++; H.nodes.push(p); H.fill.add(p) }
      for (let x = -W + 60; x <= W - 60; x += 84) for (let y = -L + 60; y <= L - 60; y += 84) if (lay!.floors[f].at(x, y) === g) add(x, y); if (!n) add((g.best[0] + g.best[2]) / 2, (g.best[1] + g.best[3]) / 2) }
  }
  /** models go onto the list, what is made of blocks is built at once. Nothing of it stands around a machine gun */
  function furnished(l: Placed[], hand = false) {
    const G = hand ? [] : ([...(o.d.guns ?? []), ...(o.d.gaps ?? [])] as number[][]).filter(q => l.some(p => q[2] > p.p[2] - 60 && q[2] < p.p[2] + 95)), near = (b: number[]) => G.some(q => Math.hypot(q[0] - Math.max(b[0], Math.min(b[1], q[0])), q[1] - Math.max(b[2], Math.min(b[3], q[1]))) < (q[3] ?? GUNROOM))
    if (G.length) { const off = l.flatMap(p => { const b = furnitureBox(p); return b && p.p[2] - under < 110 && near(b) && b[5] - b[4] > 8 ? [b] : [] }); l = l.filter(p => { const b = furnitureBox(p); return !(b && off.some(q => q.every((v, i) => v === b[i]))) && !off.some(b => p.p[0] > b[0] && p.p[0] < b[1] && p.p[1] > b[2] && p.p[1] < b[3] && p.p[2] >= b[4] - 1 && p.p[2] < b[5] + 40) }) }
    for (const q of l) if (BUILT[q.model]) { H.built.push(q); for (const b of builtBrushes(q, M.trim.includes('wood') ? M.trim : BM)) put(b) } else H.props.push(q)
  }
  /** lamps, furniture and the things put down by hand */
  function fill(f: number, z: number) {
    const F = lay!.floors[f], mine: Placed[] = []
    for (const q of F.items) {
      if (Math.abs(q.x) > W - t || Math.abs(q.y) > L - t || area && !insideOf(area, q.x, q.y) || F.at(q.x, q.y)?.set.shut || (f || low || deep) && q.z < 60 && inHole(q.x, q.y)) continue; const up = isPlat(q) ? 0 : deckAt(F.items, q.x, q.y), p: V3 = [X + q.x, Y + q.y, z + q.z + up + (q.lay ? q.up ?? 0 : 0)]
      if (isPlat(q)) { const P = platParts(q), top = q.sh || F.at(q.x, q.y)?.set.floor || M.floor; for (const r of P.rows) put(box(X + r.r[0], Y + r.r[1], z, X + r.r[2], Y + r.r[3], z + r.h, { side: M.trim, top, bottom: CAULK })).deck = true; for (const s of P.slopes) put(prism(s.q.map(v => [X + v[0], Y + v[1]]), z, s.h.map(v => z + v), 'common/clip')).deck = true; for (const r of P.sides) (H.edges ??= []).push([X + r[0], X + r[2], Y + r[1], Y + r[3], z, z + sizeOfPlat(q).h]); const zr = z + sizeOfPlat(q).h; for (const r of railRuns(q, F.items, (x, y) => Math.abs(x) > W - t - 1 || Math.abs(y) > L - t - 1 || !!area && !insideOf(area, x, y) || F.strips.some(v => x > v.x0 - 1 && x < v.x1 + 1 && y > v.y0 - 1 && y < v.y1 + 1))) { (H.edges ??= []).push([X + r[0], X + r[2], Y + r[1], Y + r[3], z, zr + RAIL.h]); for (const e of railParts(r, zr)) put(box(X + e.r[0], Y + e.r[1], e.z0, X + e.r[2], Y + e.r[3], e.z1, BM)).deck = true } const s = sizeOfPlat(q), sw = Math.abs(Math.round(q.yaw / 90)) % 2, a = (sw ? s.l : s.w) / 2 + 6, b = (sw ? s.w : s.l) / 2 + 6; busy.push([f, p[0] - a, p[1] - b, p[0] + a, p[1] + b]); continue }
      if (q.m[0] === '#') { for (const b of rugBrushes(q, p, M.trim)) put(b).deck = up > 0 && (q.h ?? .5) < 19; continue }
      if (BUILT[q.m]) { const it: Placed = { model: q.m, p, ang: [0, (q.yaw % 360 + 360) % 360, 0], scale: 1, solid: q.z < 60 && !/^(flag_(?!stand)|poster_|sign_|wall)/.test(q.m) }, b = furnitureBox(it)!; furnished([it], true); if (it.solid) { mine.push(it); busy.push([f, b[0], b[2], b[1], b[3]]) } continue }
      p[2] += lieUp(q); const it: Placed = { model: q.m, p, ang: [q.tilt ?? 0, q.yaw, q.lay ? q.roll ?? 0 : 0], scale: 1, solid: false }, b = furnitureBox(it); it.solid = !!b && q.z < 60 && b[5] - b[4] > 8 && (q.z < 1 || /crate/.test(q.m)); H.props.push(it); if (it.solid && b![4] < z + 60) { mine.push(it); busy.push([f, b![0], b![2], b![1], b![3]]) }
    }
    const taken = mine.filter(q => q.p[2] < z + 20 + deckAt(F.items, q.p[0] - X, q.p[1] - Y)).map(q => furnitureBox(q)!); H.covers = H.covers.filter(c => c.out || Math.abs(c.o[2] - z) > 4 || !taken.some(b => c.o[0] > b[0] - 14 && c.o[0] < b[1] + 14 && c.o[1] > b[2] - 14 && c.o[1] < b[3] + 14))
    for (const g of F.regions) {
      if (g.area < 2500 || g.set.shut) continue; const [x0, y0, x1, y1] = g.best, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, kind = g.set.use ?? 'empty', dark = u.roof === 'none' || (o.d.open || dmg > 1) && f === N - 1
      if (o.d.lamps !== false && g.set.lamp !== false) { const lz = z + FLOOR_H - (deep ? 28 : 26) - (area && lowAt(cx, cy) ? CEIL - LOWCEIL : 0) - (M.beams && f < N - 1 ? 7 : 0); if (area) moreLamps(g, cx, cy, z); if (!dark) { H.props.push({ model: 'light_hangingbulb_on', p: [X + cx, Y + cy, lz], ang: [0, 0, 0], scale: 1, solid: false }); H.lights.push({ p: [X + cx, Y + cy, z + 92], power: Math.min(420, 150 + (x1 - x0 + y1 - y0) * .35), color: '#ffdcae' }) } else H.lights.push({ p: [X + cx, Y + cy, z + 104], power: 190, color: '#d8dce6' }) }
      if (kind === 'empty' || o.d.furn === false) continue
      const inside = (p: V3) => Math.abs(p[2] - z) < 3 && p[0] > X + x0 && p[0] < X + x1 && p[1] > Y + y0 && p[1] < Y + y1, st = H.covers.filter(c => !c.out && inside(c.o)), win = st.filter(c => /stand|crouch/.test(c.cls))
      const open = [0, 1, 2, 3].map(s => f < u.fl ? [...openings(o, s, f).map(q => [q.c - q.hw, q.c + q.hw, q.k === 2 || q.k === 6 || q.k === 3 ? 0 : q.k === 4 ? 24 : q.lo ?? 37]), ...Array.from({ length: bays(lenOf(u, s)) }, (_, b) => { const len = s % 2 ? u.l - 2 * t : u.w, bw = len / bays(lenOf(u, s)), a = -len / 2 + b * bw; return broken(s, a, len, f) > 0 || broken(s, a + bw, len, f) > 0 ? [a, a + bw, 0] : null }).filter(Boolean) as number[][]] : [])
      const room = furnishRoom(kind, { wide: !!o.d.cellar, x0: X + x0, y0: Y + y0, x1: X + x1, y1: Y + y1, z, busy: busy.filter(b => b[0] === f).map(b => b.slice(1)), rnd: R, board: M.trim.includes('wood') ? M.trim : BM, stand: st.map(c => ({ p: [c.o[0], c.o[1]], soft: win.length > 2 && win.indexOf(c) % 3 === 2 })), ways: H.nodes.filter(n => !H.fill.has(n) && inside(n)).map(n => [n[0], n[1]]),
        high: (s, a, b) => { const d = s % 2 ? Y : X, a0 = a - d, b0 = b - d, e = s === 0 ? y0 : s === 1 ? x1 : s === 2 ? y1 : x0, edge = s % 2 ? W - t : L - t; if (Math.abs(Math.abs(e) - edge) < 1) { const q = open[s].filter(v => v[1] > a0 + .5 && v[0] < b0 - .5); return q.length ? Math.min(...q.map(v => v[2])) : 120 }
          const W2 = F.strips.filter(q => (q.dir === 'x') === !(s % 2) && Math.abs(q.c - e) < HALF + 1 && q.b > a0 && q.a < b0); if (!W2.length || Math.min(...W2.map(q => q.a)) > a0 + 2 || Math.max(...W2.map(q => q.b)) < b0 - 2) return 0; return W2.some(q => q.wall.holes.some(h => h.at + h.w / 2 > a0 && h.at - h.w / 2 < b0)) ? 0 : 120 } })
      furnished(room.props); H.covers.push(...room.covers); for (const q of room.slabs) put(box(q.b[0], q.b[1], q.b[2], q.b[3], q.b[4], q.b[5], q.sh)); (H.auto ??= []).push({ f, r: g.i, props: room.props, slabs: room.slabs })
      const full = room.props.filter(q => q.solid && q.p[2] < z + 20).map(q => furnitureBox(q)!); H.covers = H.covers.filter(c => !st.includes(c) || !full.some(b => c.o[0] > b[0] - 14 && c.o[0] < b[1] + 14 && c.o[1] > b[2] - 14 && c.o[1] < b[3] + 14))
      if (kind === 'nave') { for (let y = y0 + 90; y < y1 - 150; y += 58) for (const e of [-1, 1]) { const a = e < 0 ? x0 + 14 : cx + 34, b = e < 0 ? cx - 34 : x1 - 14, W2 = 'normandy/floors/wood@barnboard1'; if (b - a < 40) continue; B(a, y, z + 15, b, y + 15, z + 18, W2); B(a, y - 3, z + 12, b, y, z + 38, W2); for (const q of [a, b - 3]) B(q, y, z, q + 3, y + 15, z + 15, W2) } }
    }
  }
  /** heaps in the rooms and soot on the floors */
  function wreck(f: number, z: number, at4: Rect[]) {
    const n: number = o.d.rub ?? 0; if (!n && burn === 'none' && !o.d.hfire) return
    for (const [r, [xa, y0, xb, y1]] of at4.entries()) {
      const x0 = xa + 6, x1 = xb - 6, tryAt = (m: number): V3 | null => { for (let i = 0; i < 24; i++) { const x = x0 + m + R2() * Math.max(0, x1 - x0 - 2 * m), y = y0 + m + R2() * Math.max(0, y1 - y0 - 2 * m), a = [X + x - m, Y + y - m, X + x + m, Y + y + m]; if (!busy.some(b => b[0] === f && a[0] < b[3] && a[2] > b[1] && a[1] < b[4] && a[3] > b[2])) return [X + x, Y + y, z] } return null }
      for (let i = 0; i < n; i++) { const m = 30 + n * 4 + R2() * 8, p = tryAt(m); if (!p) continue; const h = 10 + n * 6 + R2() * 8; pile(H.ruin, p[0], p[1], z, m, m * .9, h, rmat, R2, { burnt: burn !== 'none' }); busy.push([f, p[0] - m, p[1] - m, p[0] + m, p[1] + m]); spots.push([p[0], p[1], z + h]) }
      if (burn !== 'none') for (let i = 0; i < (burn === 'full' ? 3 : 2); i++) { const w = Math.min(150, x1 - x0, y1 - y0) * (.7 + R2() * .3), x = x0 + w / 2 + R2() * (x1 - x0 - w), y = y0 + w / 2 + R2() * (y1 - y0 - w); H.ruin.marks.push(floorMark(X + x, Y + y, z + .5 + i * .15 + r * .05, w, w)) }
      if (o.d.hfire) { const p = tryAt(18); if (p) { spots.push(p); busy.push([f, p[0] - 18, p[1] - 18, p[0] + 18, p[1] + 18]) } }
    }
  }
  function burnOn(small = false) {
    const n: number = o.d.hfire ?? 0; for (let i = 0; i < (small ? Math.min(1, n) : n) && spots.length; i++) { const p = spots[(i * 3 + Math.floor(R2() * 2)) % spots.length], k = i < spots.length ? 0 : 14; addFire(H.ruin, [p[0] + k * (R2() - .5), p[1] + k * (R2() - .5), p[2] + 2], o.d.hfk) }
    if (!small && o.d.hsmoke && o.d.hsmoke !== 'none') { const top = u.roof === 'none' || dmg > 1; if (top) addSmoke(H.ruin, [X + (corner[0] ? 1 : -1) * W * .5, Y + (corner[1] ? 1 : -1) * L * .5, zOf(o, N) - 20], o.d.hsmoke); const l = wins.filter(w => w[2] > zOf(o, N - 1)); for (let i = 0; i < (top ? 1 : 2) && l.length; i++) { const [w] = l.splice(Math.floor(R2() * l.length), 1); H.ruin.fires.push({ p: w, fx: 'smoke/windowsmoke_col1', every: .3 }) } }
  }
  function heap(x: number, y: number, r: number, z = 0) { pile(H.ruin, x, y, z, r * 1.1, r * .95, r * .55, rmat, R2, { burnt: burn !== 'none', base: z ? 0 : 14 }) }
  /** the corner that was hit has no roof any more: its edge runs as far as the broken wall below it, in uneven steps */
  function tear() { const r = rng((o.d.seed ?? 1) * 31 + 7), A = dmg * 96, n = Math.max(3, dmg * 4), sx = corner[0] ? 1 : -1, sy = corner[1] ? 1 : -1; return { A, sx, sy, step: A / n, ext: Array.from({ length: n }, (_, i) => i ? Math.max(10, A * Math.pow(1 - i / n, .62) * (.84 + r() * .26)) : A) } }
  function torn(q: [number, number][], z: number[]) {
    const T = tear(), out: { p: [number, number][]; z: number[] }[] = [], [a, b, c] = ((): [number, number, number] => { let i = 2; const x = (k: number) => q[k][0] - q[0][0], y = (k: number) => q[k][1] - q[0][1]; while (i < q.length - 1 && Math.abs(x(1) * y(i) - x(i) * y(1)) < 1) i++; const D = x(1) * y(i) - x(i) * y(1), u = ((z[1] - z[0]) * y(i) - (z[i] - z[0]) * y(1)) / D, v = (x(1) * (z[i] - z[0]) - x(i) * (z[1] - z[0])) / D; return [u, v, z[0] - u * q[0][0] - v * q[0][1]] })(); type P2 = [number, number][]
    const cut = (p: P2, ax: 0 | 1, at: number, keep: 1 | -1): P2 => { const r: P2 = []; p.forEach((v, i) => { const w = p[(i + 1) % p.length], d = (v[ax] - at) * keep, e = (w[ax] - at) * keep; if (d >= 0) r.push(v); if (d * e < 0) { const k = d / (d - e); r.push([v[0] + (w[0] - v[0]) * k, v[1] + (w[1] - v[1]) * k]) } }); return r }
    const add = (p: P2) => { const r = p.filter((v, i) => { const w = p[(i + 1) % p.length]; return Math.hypot(v[0] - w[0], v[1] - w[1]) > .5 }); let s = 0; r.forEach((v, i) => { const w = r[(i + 1) % r.length]; s += v[0] * w[1] - w[0] * v[1] }); if (r.length > 2 && s > 60) out.push({ p: r, z: r.map(v => a * v[0] + b * v[1] + c) }) }
    const Y1 = (i: number) => T.sy * (L - T.step * i), keep = (v: number): 1 | -1 => v > 0 ? 1 : -1; add(cut(q, 1, Y1(T.ext.length), keep(-T.sy)))
    T.ext.forEach((e, i) => { let p = cut(q, 1, Y1(i + 1), keep(T.sy)); if (i) p = cut(p, 1, Y1(i), keep(-T.sy)); add(cut(p, 0, T.sx * (W - e), keep(-T.sx))) }); return out
  }
  /** beams that stick out under the broken edge */
  function spars(z: number) { const T = tear(), r = rng((o.d.seed ?? 1) * 17 + 3); T.ext.forEach((e, i) => { if (i % 2 === 0 || e < 40) return; const y = T.sy * (L - T.step * (i + .5)), x = T.sx * (W - e), to = x + T.sx * Math.min(e - 14, 18 + r() * 40); B(Math.min(x - T.sx * 30, to), y - 3, z, Math.max(x - T.sx * 30, to), y + 3, z + 7, M.trim) }) }
  function roofs() {
    if (deep) return
    const top = zOf(o, N), m0 = u.skip, over = !!u.pre && N > o.d.fl, level = !!u.pre && N >= o.d.fl
    if (u.roof === 'none') return
    if (u.roof === 'flat' || u.roof === 'parapet' || bunker) {
      const e = field ? 12 : bunker ? 6 : 0; const th = field ? 22 : 12; if (!dmg) B(-W - e, -L - e, top, W + e, L + e, top + th, { side: M.trim, top: roof, bottom: M.ceil }); else { for (const q of torn([[-W - e, -L - e], [W + e, -L - e], [W + e, L + e], [-W - e, L + e]], [0, 0, 0, 0])) put(prism(q.p.map(v => [X + v[0], Y + v[1]] as [number, number]), top, top + th, { side: M.trim, top: roof, bottom: M.ceil })); spars(top - 7) }
      if (u.roof === 'parapet') for (let s = 0; s < 4; s++) { if (s === m0 && !over) continue; const len = lenOf(u, s), k = Math.ceil(len / 64); for (let i = 0; i < k; i++) { const a = -len / 2 + len * i / k, b = a + len / k, g = broken(s, (a + b) / 2, len, N - 1); const h = g > 0 ? 4 + R() * 14 : 34; if (g > .08) continue; sb(s, a, b, -10, 0, top + 12, top + 12 + h, outOf(o, u.pre, N - 1, s, M.out)); if (!g) sb(s, a, b, -12, 2, top + 46, top + 51, M.trim) } }
      return
    }
    const ov = 16, P = (q: [number, number][]) => q.map(p => [X + p[0], Y + p[1]] as [number, number]), sl8 = (q: [number, number][], z: number[]) => { let a = 0; q.forEach((p, i) => { const r = q[(i + 1) % q.length]; a += p[0] * r[1] - r[0] * p[1] }); const Q = a > 0 ? q : [...q].reverse(), Z = a > 0 ? z : [...z].reverse(); for (const v of dmg && u.roof !== 'gable' ? torn(Q, Z) : [{ p: Q, z: Z }]) put(clad(slab(P(v.p), v.z, 7, roof))) }
    if (u.roof === 'hip') {
      const A = Math.max(W, L), S = Math.min(W, L), long = W >= L, rh = S * (o.d.pitch ?? .75) * (u.pre && N > 2 ? 1.6 : 1), e = top - rh * ov / S, r = A - S, m = (a: number, b: number): [number, number] => long ? [a, b] : [b, a]
      for (const s of [-1, 1]) { sl8(r > 1 ? [m(-A - ov, s * (S + ov)), m(A + ov, s * (S + ov)), m(r, 0), m(-r, 0)] : [m(-A - ov, s * (S + ov)), m(A + ov, s * (S + ov)), m(0, 0)], r > 1 ? [e, e, top + rh, top + rh] : [e, e, top + rh]); sl8([m(s * (A + ov), -S - ov), m(s * (A + ov), S + ov), m(s * r, 0)], [e, e, top + rh]) }
      if (dmg) spars(top - 7); chimney(top + rh); return
    }
    if (u.roof === 'shed') { // high side at the main house or at the back
      const s = m0 < 0 ? 2 : m0, h = lenOf(u, (s + 1) % 4) * .3, hi = top + h, along = lenOf(u, s) / 2 + 8, dep = lenOf(u, (s + 1) % 4), c = (a: number, v: number): [number, number] => { const q = flat(s, a, a, v, v); return [q[0], q[1]] }, z = top - h * ov / dep
      sl8([c(-along, 0), c(along, 0), c(along, -dep - ov), c(-along, -dep - ov)], [hi, hi, z, z])
      for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const a = -dep * i / 6, b = -dep * (i + 1) / 6, q = [c(e * (along - 8), a), c(e * (along - 8), b), c(e * (along - 8 - t), b), c(e * (along - 8 - t), a)]; let w = 0; q.forEach((p, j) => { const r = q[(j + 1) % 4]; w += p[0] * r[1] - r[0] * p[1] }); const za = hi - h * i / 6, zb = hi - h * (i + 1) / 6, Z = [za, zb, zb, za]; if (zb - top < 1 && za - top < 1) continue; put(prism(P(w > 0 ? q : [...q].reverse()), top - 1, w > 0 ? Z : [...Z].reverse(), gableOf(o, u.pre, N - 1, (s + 1) % 4, M.out))) }
      if (dmg) spars(top - 7); if (m0 < 0 || level) sb(s, -along + 8, along - 8, -t, 0, top, hi - 1, gableOf(o, u.pre, N - 1, s, M.out))
      return
    }
    const long = m0 >= 0 ? m0 % 2 === 1 : o.d.turn ? W < L : W >= L, A = long ? W : L, S = long ? L : W, rh = S * (o.d.pitch ?? .8), m = (a: number, b: number): [number, number] => long ? [a, b] : [b, a], e = top - rh * ov / S, k = Math.max(3, Math.round(2 * A / 90)), open = (s: number, i: number) => { if (!dmg) return false; const c = long ? corner[0] : corner[1], v = long ? corner[1] : corner[0], j = c ? k - 1 - i : i; return j < dmg + (s > 0 === !!v ? 0 : -1) }
    const end = (s: number) => !over && m0 >= 0 && (long ? (s > 0 ? 1 : 3) : (s > 0 ? 2 : 0)) === m0 ? 0 : 12, a0 = -A - end(-1), a1 = A + end(1)
    for (const s of [-1, 1]) for (let i = 0; i < k; i++) { const x0 = a0 + (a1 - a0) * i / k, x1 = a0 + (a1 - a0) * (i + 1) / k; if (!open(s, i)) sl8([m(x0, s * (S + ov)), m(x1, s * (S + ov)), m(x1, 0), m(x0, 0)], [e, e, top + rh, top + rh]) }
    if (dmg || o.d.open) for (const s of [-1, 1]) for (let i = 0; i <= k; i++) { if (!o.d.open && !open(s, Math.min(i, k - 1)) && !open(s, Math.max(0, i - 1))) continue; const x = a0 + (a1 - a0) * i / k, x0 = Math.max(-A + 2, Math.min(A - 6, x - 2)); const q: [number, number][] = [m(x0, s * S), m(x0 + 4, s * S), m(x0 + 4, 0), m(x0, 0)]; let w = 0; q.forEach((p, j) => { const r = q[(j + 1) % 4]; w += p[0] * r[1] - r[0] * p[1] }); const Z = [top - 6, top - 6, top + rh - 6, top + rh - 6]; put(slab(P(w > 0 ? q : [...q].reverse()), w > 0 ? Z : [...Z].reverse(), 5.5, M.trim)) }
    if (!dmg) { const q = m(a0, -4), r = m(a1, 4); B(Math.min(q[0], r[0]), Math.min(q[1], r[1]), top + rh + 3, Math.max(q[0], r[0]), Math.max(q[1], r[1]), top + rh + 9, M.trim) }
    for (const s of [-1, 1]) {
      if (!end(s) && !level) continue; if (dmg && (long ? !!corner[0] : !!corner[1]) === s > 0) continue
      const x0 = s < 0 ? -A : A - t, x1 = x0 + t, v = (x: number, y: number, z: number): V3 => { const c = m(x, y); return [X + c[0], Y + c[1], z] }, g = (a: V3, b: V3, c: V3, sh: string) => ({ p: (long ? [a, c, b] : [a, b, c]) as [V3, V3, V3], sh, t: [0, 0, 0, .25, .25, 0, 0, 0, 0] }), T = (x: number) => [v(x, -S, top), v(x, S, top), v(x, 0, top + rh)], p = T(x0), q = T(x1)
      const GB = gableOf(o, u.pre, N - 1, long ? (s > 0 ? 1 : 3) : (s > 0 ? 2 : 0), M.out); put(new Brush([g(p[0], p[2], p[1], GB), g(q[0], q[1], q[2], GB), g(p[0], p[1], q[1], CAULK), g(p[0], q[0], q[2], CAULK), g(q[1], p[1], p[2], CAULK)]))
      if (rh > 90 && !u.pre) { const sd = long ? (s > 0 ? 1 : 3) : (s > 0 ? 2 : 0), zc = top + rh * .3; sb(sd, -15, 15, 0, 1.6, zc - 3, zc + 37, M.trim); const w = sb(sd, -12, 12, 1.6, 2.2, zc, zc + 34, M.shut); if (w) w.fit = [24, 34] }
    }
    chimney(top + rh)
    function chimney(_z: number) { chim(_z) }
  }
  /** the covering lies as on a real roof: its rows run level, the top of the picture looks to the ridge, and a steep slope does not pull it long */
  function clad(b: Brush): Brush {
    const k = .25 * Math.max(.25, Math.min(4, (o.d.roofk ?? 100) / 100)), ok = o.d.rooft === 'y'; if (!ok && k === .25) return b
    const pl = b.planes(), top = b.verts().reduce((a, q) => q[2] > a[2] ? q : a)
    b.faces.forEach((f, i) => {
      if (f.sh !== roof) return; f.t[3] = f.t[4] = k; const [n] = pl[i], h = Math.hypot(n[0], n[1]); if (!ok || h < .02 || Math.abs(n[2]) < .05) return
      const up = n[2] > 0 ? 1 : -1, x = n[0] * up, y = n[1] * up /* downhill */, wide = Math.abs(n[2]) >= Math.max(Math.abs(n[0]), Math.abs(n[1])); let best = 0, lead = -1e9
      if (wide) { for (const a of [0, 90, 180, 270]) { const [, V] = uvVectors(n, [0, 0, a, k, k]), q = V[0] * x + V[1] * y; if (q > lead) { lead = q; best = a } } f.t[2] = best; f.t[4] = k * Math.abs(n[2]) } else f.t[4] = k * h
      const [, V] = uvVectors(n, f.t); f.t[1] = -(V[0] * top[0] + V[1] * top[1] + V[2] * top[2])
    }); return b
  }
  /** what holds a lifted floor: posts on stones with beams across, or a skirt of boards */
  function stilts() {
    const PO = NT + 'wood@trim_beam1', SK = 'russia/walls/wood@shackwall1wtorn', deep0 = low0 - 34; lvl = 0
    const F = lay?.floors[0]; if (!F?.regions.some(q => q.set.floor)) B(-W - 4, -L - 4, -8, W + 4, L + 4, 0, { side: M.trim, top: M.floor, bottom: BR })
    else { for (const [a, b, c, d] of [[-W - 4, -L - 4, W + 4, -L + t], [-W - 4, L - t, W + 4, L + 4], [-W - 4, -L + t, -W + t, L - t], [W - t, -L + t, W + 4, L - t]]) B(a, b, -8, c, d, 0, { side: M.trim, top: M.floor, bottom: BR }); for (const q of tiles([[-W + t, -L + t, W - t, L - t], ...F.regions.filter(q => q.set.floor).flatMap(q => q.cells)], (x, y) => F.at(x, y)?.set.floor || '')) B(q.r[0], q.r[1], -8, q.r[2], q.r[3], 0, { side: M.trim, top: q.key || M.floor, bottom: BR }) }
    if (legs === 'boards') { for (let s = 0; s < 4; s++) { if (s === u.skip) continue; const e = lenOf(u, s) / 2 + (s % 2 ? 0 : 4); sb(s, -e, e, 0, 4, deep0, -12, SK); const g = e + (s % 2 ? 0 : 2); sb(s, -g, g, 0, 6, -12, -8, M.trim) } lvl = -1; return }
    const nx = Math.max(1, Math.ceil(u.w / 116)), ny = Math.max(1, Math.ceil(u.l / 116)), px = (i: number) => -W + 6 + (2 * W - 12) * i / nx, py = (j: number) => -L + 6 + (2 * L - 12) * j / ny
    for (let j = 0; j <= ny; j++) B(-W - 2, py(j) - 5, -18, W + 2, py(j) + 5, -8, PO)
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const x = px(i), y = py(j), rim = i === 0 || j === 0 || i === nx || j === ny; B(x - 4.5, y - 4.5, low0 + (rim ? 3 : -34), x + 4.5, y + 4.5, -18, PO); if (rim) B(x - 8, y - 8, deep0, x + 8, y + 8, low0 + 3, GR) }
    // boards aslant between the outer posts, so that a high house does not look as if it would fall over
    if (low0 < -56) for (let s = 0; s < 4; s++) { if (s === u.skip) continue; const n = s % 2 ? ny : nx, q = s % 2 ? py : px; for (let i = 0; i < n; i += 2) brace(s, q(i) + 4, q(i + 1) - 4, low0 + 8, -20) }
    lvl = -1
    function brace(s: number, a: number, b: number, z0: number, z1: number) {
      const on = (u: number, v: number, z: number): V3 => { const c = flat(s, u, u, v, v); return [X + c[0], Y + c[1], z] }, w = 3
      for (const [c, d, v] of [[z0, z1, -5], [z1, z0, -7]]) { const o = on(a, 0, 0), q = on(a, 1, 0); put(bar(on(a, v, c), on(b, v, d), [q[0] - o[0], q[1] - o[1], 0], [0, 0, w], PO)) }
    }
  }
  /** wooden steps from a door down to the ground, wider towards the foot; men find their way over the points on them */
  function steps1(s: number, c: number, hw: number, ways: boolean) {
    const S = stepsOf(-low0), WD = BR, z = (i: number) => -i * S.rise, half = (i: number) => hw + Math.min(12, i * 2.5), v0 = (i: number) => i ? S.first + (i - 1) * S.tread : 0, v1 = (i: number) => S.first + i * S.tread, big = -low0 > 60; lvl = 0
    for (let i = 0; i < S.n; i++) {
      const h = half(i); sb(s, c - h, c + h, i ? v0(i) - 1 : 0, v1(i) + 1, z(i) - 2.5, z(i), WD)
      for (const e of hw > 44 ? [-1, 0, 1] : [-1, 1]) sb(s, c + e * (h - 3) - 2, c + e * (h - 3) + 2, v0(i), v1(i), low0 - 20, z(i) - 2.5, WD)
      if (ways && i && Math.floor(v1(i) / 52) > Math.floor(v0(i) / 52)) H.nodes.push(at(s, c, (v0(i) + v1(i)) / 2, z(i)))
    }
    if (big) for (const e of [-1, 1]) { const p = (i: number) => at(s, c + e * (half(i) - 2), (v0(i) + v1(i)) / 2, z(i)), Q = [0, Math.floor((S.n - 1) / 2), S.n - 1].filter((v, i, l) => l.indexOf(v) === i)
      for (const i of Q) { const m = (v0(i) + v1(i)) / 2, u = c + e * (half(i) - 2); sb(s, u - 1.5, u + 1.5, m - 1.5, m + 1.5, z(i), z(i) + 34, WD) }
      for (let k = 0; k + 1 < Q.length; k++) { const a = p(Q[k]), b = p(Q[k + 1]), t = s % 2 ? [0, 1.6] : [1.6, 0]; put(bar([a[0], a[1], a[2] + 35.5], [b[0], b[1], b[2] + 35.5], [t[0], t[1], 0], [0, 0, 1.5], WD)) } }
    lvl = -1
  }
  function chimney(z: number) { chim(z) }
  function chim(z: number) { if (!o.d.chimney || u.pre || dmg > 1) return; const x = W * .55, top = zOf(o, N); B(x - 16, -12, top - 4, x + 16, 14, z + 34, { side: NW + 'brick@redbrick1', top: M.trim }); B(x - 20, -16, z + 34, x + 20, 18, z + 40, M.trim); for (const e of [-8, 8]) B(x + e - 4, -3, z + 40, x + e + 4, 5, z + 52, { side: NW + 'brick@redbrick1', top: M.trim }) }

  function furnish(f: number, z: number, yb: number) {
    const use = USES[o.d.use ?? 'home'] ?? USES.home, row = use.f[Math.min(f, use.f.length - 1)], xs = [-W + t, ...cuts, W - t], q = R()
    for (let r = 0; r + 1 < xs.length; r++) {
      const x0 = xs[r] + (r ? 4 : 0), x1 = xs[r + 1] - (r + 2 < xs.length ? 4 : 0), y0 = -L + t, y1 = yb, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, kind = row[(u.pre ? row.length - 1 : r) % Math.max(1, row.length)]
      if (o.d.lamps !== false) { const lz = z + FLOOR_H - (deep ? 28 : 26) - (M.beams && f < N - 1 ? 7 : 0); if (!(dmg > 1 && f === N - 1) && u.roof !== 'none' && !(o.d.open && f === N - 1)) { H.props.push({ model: 'light_hangingbulb_on', p: [X + cx, Y + cy, lz], ang: [0, 0, 0], scale: 1, solid: false }); H.lights.push({ p: [X + cx, Y + cy, z + 92], power: Math.min(420, 150 + (x1 - x0 + y1 - y0) * .35), color: '#ffdcae' }) } else for (const e of x1 - x0 > 260 ? [-.25, .25] : [0]) H.lights.push({ p: [X + cx + (x1 - x0) * e, Y + cy, z + 104], power: 190, color: '#d8dce6' }) }
      if (!kind || o.d.furn === false) continue
      const S: [number, number, number][][] = [[], [], [], []]
      for (let s = 0; s < 4; s++) {
        const ext = s === 0 || (s === 2 && !stair) || (s === 1 && r + 2 === xs.length) || (s === 3 && r === 0); if (s === 2 && stair) continue
        const lo = s % 2 ? y0 : x0, hi = s % 2 ? y1 : x1; if (!ext) { S[s].push([lo, hi, 120]); continue }
        const len = s % 2 ? u.l - 2 * t : u.w, k = bays(lenOf(u, s)), bw = len / k; for (let b = 0; b < k; b++) { const a = Math.max(lo, -len / 2 + b * bw), e = Math.min(hi, -len / 2 + (b + 1) * bw), v = s === u.skip && f < o.d.fl ? 2 : bayOf(o, s, f, b, u.pre); if (e - a < 1) continue; if (Math.max(broken(s, a, len, f), broken(s, e, len, f)) > 0 || v === 3) { S[s].push([a, e, 0]); continue }
          const c = -len / 2 + (b + .5) * bw, hw = v === 0 || v === 5 ? 0 : v === 6 ? 54 : v === 2 ? 32 : v === 4 ? 52 : 30, h = v === 2 || v === 6 ? 0 : v === 4 ? 24 : 37; if (!hw) S[s].push([a, e, 120]); else { if (c - hw > a) S[s].push([a, c - hw, 120]); S[s].push([Math.max(a, c - hw), Math.min(e, c + hw), h]); if (c + hw < e) S[s].push([c + hw, e, 120]) } }
      }
      const inside = (p: V3) => Math.abs(p[2] - z) < 3 && p[0] > X + x0 && p[0] < X + x1 && p[1] > Y + y0 && p[1] < Y + y1, st = H.covers.filter(c => !c.out && inside(c.o)), win = st.filter(c => /stand|crouch/.test(c.cls))
      const room = furnishRoom(kind, { wide: !!o.d.cellar, x0: X + x0, y0: Y + y0, x1: X + x1, y1: Y + y1, z, busy: busy.filter(b => b[0] === f).map(b => b.slice(1)), rnd: R, board: M.trim.includes('wood') ? M.trim : BM, stand: st.map(c => ({ p: [c.o[0], c.o[1]], soft: win.length > 2 && win.indexOf(c) % 3 === 2 })), ways: H.nodes.filter(n => !H.fill.has(n) && inside(n)).map(n => [n[0], n[1]]),
        high: (s, a, b) => { const d = s % 2 ? Y : X, q = S[s].filter(v => v[1] > a - d + .5 && v[0] < b - d - .5); return q.length ? Math.min(...q.map(v => v[2])) : 0 } })
      furnished(room.props); H.covers.push(...room.covers); for (const q of room.slabs) put(box(q.b[0], q.b[1], q.b[2], q.b[3], q.b[4], q.b[5], q.sh))
      // a window whose place is taken by furniture is no cover any more
      const full = room.props.filter(q => q.solid && q.p[2] < z + 20).map(q => furnitureBox(q)!); H.covers = H.covers.filter(c => !st.includes(c) || !full.some(b => c.o[0] > b[0] - 14 && c.o[0] < b[1] + 14 && c.o[1] > b[2] - 14 && c.o[1] < b[3] + 14))
      if (kind === 'nave') { // benches on both sides of the aisle, altar and cross at the far end
        const wd = M.trim.includes('rock') ? 'normandy/wood@wood_plain1' : M.trim, W2 = 'normandy/floors/wood@barnboard1'; void wd
        for (let y = y0 + 90; y < y1 - 150; y += 58) for (const e of [-1, 1]) { const a = e < 0 ? x0 + 14 : cx + 34, b = e < 0 ? cx - 34 : x1 - 14; if (b - a < 40) continue; B(a, y, z + 15, b, y + 15, z + 18, W2); B(a, y - 3, z + 12, b, y, z + 38, W2); for (const q of [a, b - 3]) B(q, y, z, q + 3, y + 15, z + 15, W2) }
        B(x0 + 8, y1 - 104, z, x1 - 8, y1 - 2, z + 7, { side: M.base, top: M.floor }); B(cx - 44, y1 - 62, z + 7, cx + 44, y1 - 34, z + 44, { side: M.base, top: W2 }); B(cx - 4, y1 - 6, z + 70, cx + 4, y1 - 2, z + 136, W2); B(cx - 22, y1 - 6, z + 108, cx + 22, y1 - 2, z + 116, W2)
        for (const e of [-1, 1]) H.props.push({ model: 'LargeCandleabre', p: [X + cx + e * 66, Y + y1 - 48, z + 7], ang: [0, 0, 0], scale: 1, solid: false }); H.lights.push({ p: [X + cx, Y + y1 - 70, z + 96], power: 220, color: '#ffc98a' })
      }
    }
  }
}
const seen = new WeakMap<object, { key: string; kind: string; gap?: boolean }[]>()
/** doors of a building with a readable name, for the lists in the scenario; empty doorways are marked as gaps */
export function doorsOf(o: Obj): { key: string; l: L; kind: string; gap?: boolean }[] {
  let D = seen.get(o.d); if (!D) { const h = buildHouse(o); seen.set(o.d, D = [...h.doors.map(d => ({ key: d.key, kind: d.kind })), ...h.gaps.map(d => ({ key: d.key, kind: 'none', gap: true }))]) } const S: L[] = [['Ön', 'Front'], ['Sağ', 'Right'], ['Arka', 'Back'], ['Sol', 'Left']]
  // one door on a side has no number: "Front door"; several are counted from the left
  const read = (key0: string) => { const deep = key0[0] === 'b', key = deep ? key0.slice(1) : key0; if (key === LIDKEY) return { g: 'lid', b: 0, f: 0, a: '', s: S[0], e: '', lid: true, deep }; const n = key.match(/^i-(\d+)-(\d+)([lr]?)$/); if (n) return { g: (deep ? 'b' : '') + 'i' + n[1], b: +n[2], lid: false, deep, f: +n[1], a: '', s: ['İç', 'Inner'], e: n[3] }; const m = key.match(/^(a?)(\d)-(\d+)-(\d+)([lr]?)$/)!; return { g: m[1] + m[2] + '-' + m[3], b: +m[4], lid: false, deep, f: +m[3], a: m[1], s: S[+m[2]], e: m[5] } }, R = D.map(d => read(d.key)), all = new Map<string, number[]>()
  for (const r of R) { const l = all.get(r.g) ?? all.set(r.g, []).get(r.g)!; if (!l.includes(r.b)) l.push(r.b) } for (const l of all.values()) l.sort((a, b) => a - b)
  return D.map((d, i) => { const r = R[i], l = all.get(r.g)!, n = l.length > 1 ? ' ' + (l.indexOf(r.b) + 1) : ''; if (r.lid) return { ...d, l: ['Bodrum kapağı', 'Cellar hatch'] as L }; if (r.deep) return { ...d, l: r.b >= 900 ? ['Bodrum girişinin kapısı', 'Door to the cellar'] as L : [`Bodrum, iç kapı${n}${r.e ? r.e === 'l' ? ' sol kanat' : ' sağ kanat' : ''}`, `Cellar, inner door${n}${r.e ? r.e === 'l' ? ' left leaf' : ' right leaf' : ''}`] as L }; return { ...d, l: [`${r.a ? 'Ek bina, ' + r.s[0].toLocaleLowerCase('tr') : r.s[0]} kapı${n}${r.f ? `, ${r.f}. kat` : ''}${r.e ? r.e === 'l' ? ' sol kanat' : ' sağ kanat' : ''}`, `${r.a ? 'Extension, ' + r.s[1].toLowerCase() : r.s[1]} door${n}${r.f ? `, floor ${r.f}` : ''}${r.e ? r.e === 'l' ? ' left leaf' : ' right leaf' : ''}`] as L } })
}
const rect = (a: V3, b: V3) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]
