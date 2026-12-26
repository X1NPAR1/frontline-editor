/** The building generator: every wall is divided into parts (wall, window, door ...), every room is furnished. */
import { Brush, box, prism, planeOf, CAULK, caulked } from './mapfile.ts'
import type { Sides, V3 } from './mapfile.ts'
import type { L, Obj } from './schema.ts'
import { slab } from './world.ts'
import { furnishRoom, furnitureBox } from './rooms.ts'
import type { Placed } from './rooms.ts'
export { furnitureBox }

import { BURNT, MARK, addFire, addSmoke, floorMark, noRuin, pile, plug, rng } from './ruin.ts'
import type { Ruin } from './ruin.ts'
import { dress, winEff } from './windows.ts'
import type { WinSpot } from './windows.ts'
import { Patch } from './mapfile.ts'
export interface Kit { l: L; side: 'us' | 'uk' | 'ru'; out: string; base: string; trim: string; corner?: string; inn: string[]; floor: string; ceil: string; roof: string; door: string; shut: string; beams?: boolean }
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
  chateau: { l: ['Konak', 'Manor'], side: 'uk', out: 'austria/walls/rock@chateauwall_ext1', base: 'germany/walls/rock@dam_cutstonewall1', trim: COL, corner: COL, inn: ['austria/walls/plaster@chateauwall_flat', P1], floor: PQ, ceil: PL, roof: 'germany/roof/rock@slate_shinglesblue', door: 'austria/doors/wood@chateau_exteriordoor', shut: SH + 'shutter_g' },
  stalinbrick: { l: ['Stalingrad tuğlası', 'Stalingrad brick'], side: 'ru', out: NW + 'brick@damagedwall1_p1', base: 'russia/walls/concrete@stalin1', trim: GR, inn: [PL, P4], floor: BR, ceil: PL, roof: 'belgium/roofs/concrete@bunker_roof', door: ND + 'woodendoor1_burned', shut: SH + 'shutter_old1' },
  stalin: { l: ['Sovyet betonu', 'Soviet concrete'], side: 'ru', out: 'russia/walls/concrete@stalin1_brt', base: 'russia/walls/concrete@stalin1', trim: COL, corner: COL, inn: [P2, PL, P4], floor: PQ, ceil: PL, roof: 'belgium/roofs/concrete@bunker_roof', door: ND + 'door_4stnplaster', shut: SH + 'shutter4b' },
  shack: { l: ['İzba (ahşap)', 'Izba (wood)'], side: 'ru', out: 'russia/walls/wood@shackwall1wtorn', base: 'russia/walls/concrete@stalin1', trim: BM, corner: BM, inn: [BD], floor: BD, ceil: BD, roof: 'belgium/roofs/snow@rooftop_tt2', door: 'belgium/doors/wood@winterdoor_rustic1', shut: SH + 'shutter4b', beams: true },
  redfactory: { l: ['Fabrika tuğlası', 'Factory brick'], side: 'ru', out: NW + 'brick@red1_wtorn1', base: 'belgium/walls/concrete@exterior_holwall1', trim: GR, corner: BT, inn: [NW + 'brick@red1_wtorn1'], floor: GR, ceil: GR, roof: n + 'roof/metal@tinroof_desat', door: 'industrial/wood@factorydoor', shut: SH + 'shutter_old1' },
  berlin: { l: ['Berlin sıvası', 'Berlin plaster'], side: 'ru', out: 'belgium/walls/concrete@exterior_holwall1', base: 'belgium/walls/concrete@extbunkerwall2_dusted', trim: COL, corner: COL, inn: [P3, P1, PL], floor: PQ, ceil: PL, roof: n + 'roof/brick@tileroof1', door: ND + 'door_4stnplaster', shut: SH + 'shutter_g' },
}
export const kit = (k: string) => KITS[k] ?? KITS.stone
export const FLOOR_H = 136, WALL_T = 12
/** how far a door leaf reaches into its frame */
const LAP = .4
export const bays = (len: number) => Math.max(1, Math.floor((len - 40) / 112))
/** parts of a wall */
export const BAYS: { id: number; l: L }[] = [{ id: 0, l: ['Duvar', 'Wall'] }, { id: 1, l: ['Pencere', 'Window'] }, { id: 2, l: ['Kapı', 'Door'] }, { id: 4, l: ['Vitrin', 'Shop window'] }, { id: 5, l: ['Kapalı kepenk', 'Closed shutters'] }, { id: 6, l: ['Geniş kapı', 'Wide gate'] }, { id: 7, l: ['Tahtalı pencere', 'Boarded window'] }, { id: 3, l: ['Yıkık', 'Broken'] }]
export const DOORS: [string, L][] = [['open', ['F ile açılır', 'Opens with F']], ['kick', ['Tekmeyle açılır', 'Kicked open']], ['break', ['Ateşle ya da patlamayla kırılır', 'Breaks when shot or blown up']], ['both', ['F ile açılır, ateşle de kırılır', 'Opens with F and breaks when shot']], ['bomb', ['Bomba kurulup patlatılır', 'Blown open with a planted bomb']], ['locked', ['Kilitli (senaryo açar)', 'Locked (scenario opens it)']], ['none', ['Kapısız boşluk', 'No door']]]
export const DOORLOOKS: string[] = [...['barndoor1', 'door_4stnplaster', 'door_paned', 'grndoor_win', 'wooddoor1', 'wooddoor4', 'woodendoor1', 'woodendoor1_green', 'woodendoor1_burned', 'trenchdoor'].map(q => ND + q), 'industrial/metal@armoreddoor1', 'industrial/metal@bunkerdoor1', 'industrial/wood@factorydoor', 'global_use/wood@door1ver2', 'global_use/wood@shedoor_outer', 'denmark/doors/metal@hoteldenmark_doorext1a', 'denmark/doors/wood@harbor_warehousedoor1', 'belgium/doors/wood@winterdoor_rustic1', 'belgium/doors/wood@winterdoor_broke1', 'belgium/doors/metal@hdsnowy_doorext1a', 'austria/doors/metal@celldoor', 'austria/doors/metal@chateau_heavydoor', 'austria/doors/wood@chateau_exteriordoor', 'austria/doors/wood@chateau_dngndoor1', 'reichstag/wood@reichstag_door1', 'reichstag/wood@reichstag_door2']

/** pictures of doors whose handle is on the left; on all others it is on the right or in the middle */
const LEFT = /door_4stnplaster|armoreddoor1|grndoor_win|trenchdoor|\/wood@woodendoor1/
/** a point where an open leaf stands or swings against whoever is there, on either side of the wall */
export const underLeaf = (D: Door[], o: V3, r = 24): boolean => D.some(d => { if (Math.abs(o[2] - d.mid[2]) > 40) return false; const len = 2 * Math.hypot(d.mid[0] - d.hinge[0], d.mid[1] - d.hinge[1]); return [95, -95].some(a => { const f = (d.leaf + a) * Math.PI / 180, x = o[0] - d.hinge[0], y = o[1] - d.hinge[1], k = Math.max(0, Math.min(len, x * Math.cos(f) + y * Math.sin(f))); return Math.hypot(x - k * Math.cos(f), y - k * Math.sin(f)) < r }) })
/** pictures that show both leaves of a double door: each leaf gets its half */
export const PAIR = /barndoor1|door_paned|factorydoor|harbor_warehousedoor1|chateau_heavydoor|chateau_dngndoor1/
/** the handle belongs on the side away from the hinge, seen from the front as well as from behind. So the two leaves of a double door have theirs in the middle */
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
const lenOf = (u: Unit, s: number) => s % 2 ? u.l : u.w
export function bayOf(o: Obj, side: number, fl: number, bay: number, pre = ''): number {
  const v = o.d.bays?.[`${pre}${side}-${fl}-${bay}`], u = units(o)[pre ? 1 : 0]; if (!u) return 0
  const k = bays(lenOf(u, side)), a = units(o)[1]
  if (!pre && a && (o.d.annex as Annex).side === side && fl < a.fl) { // the wall shared with the extension
    const len = side % 2 ? u.l - 24 : u.w, c = -len / 2 + (bay + .5) * len / k, m = side % 2 ? a.y : a.x, h = lenOf(a, side) / 2; if (Math.abs(c - m) < h + 30) { if (v === 0 || v === 2) return v; const mid = Math.round((m + len / 2) / (len / k) - .5); return bay === Math.max(0, Math.min(k - 1, mid)) ? 2 : 0 } }
  if (v !== undefined) return v
  const mid = Math.floor(k / 2), con = o.d.style === 'concrete'
  if (pre) return side === (u.skip + 2) % 4 ? 1 : fl === 0 && side === 0 && bay === mid ? 2 : bay % 2 ? 0 : 1
  if (fl === 0 && side === 0 && bay === mid) return 2
  if (con) return fl === 0 && side !== 2 && k > 1 ? 1 : 0
  if (side === 0) return 1
  if (fl === 0 && side === 2 && bay === k - 1 && !(o.d.stairs && o.d.fl > 1)) return 2
  if (side === 2) return bay % 2 ? 0 : 1
  return fl === 0 && side === 3 && bay === 0 && o.d.stairs && o.d.fl > 1 ? 2 : bay % 2 ? 1 : 0
}
export interface Door { key: string; prims: Brush[]; hinge: V3; mid: V3; leaf: number; kind: string; size: [V3, V3]; /** the leaf does not stay on its hinges: it is blown off */ off?: boolean }
export interface House { prims: Brush[]; doors: Door[]; /** doorways without a door */ gaps: { key: string; size: [V3, V3] }[]; nodes: V3[]; /** the nodes that only fill the rooms; the others are doorways and stairs */ fill: Set<V3>; covers: { o: V3; yaw: number; cls: string; out?: boolean }[]; props: Placed[]; lights: { p: V3; power: number; color: string }[]; ruin: Ruin; /** windows, also the shut ones */ wins: WinSpot[] }
export const USES: Record<string, { l: L; f: string[][] }> = { // rooms per floor, the last row repeats
  home: { l: ['Ev', 'Home'], f: [['living', 'kitchen', 'study'], ['bedroom', 'bath', 'bedroom'], ['bedroom', 'store', 'study']] }, cafe: { l: ['Kafe', 'Café'], f: [['cafe', 'kitchen', 'store'], ['bedroom', 'living', 'bath']] }, shop: { l: ['Dükkân', 'Shop'], f: [['shop', 'store', 'office'], ['living', 'bedroom', 'kitchen']] },
  office: { l: ['Ofis / karargâh', 'Office / HQ'], f: [['office', 'radio', 'study'], ['study', 'office', 'store']] }, barracks: { l: ['Kışla', 'Barracks'], f: [['barracks', 'store', 'office'], ['barracks', 'barracks', 'store']] }, store: { l: ['Depo', 'Warehouse'], f: [['store', 'office', 'store']] }, workshop: { l: ['Atölye', 'Workshop'], f: [['workshop', 'store', 'office'], ['office', 'store', 'store']] },
  church: { l: ['Kilise', 'Church'], f: [['nave']] }, school: { l: ['Okul', 'School'], f: [['school', 'office', 'store'], ['school', 'study', 'store']] }, hospital: { l: ['Hastane', 'Hospital'], f: [['ward', 'office', 'bath'], ['ward', 'ward', 'store']] }, manor: { l: ['Konak', 'Manor'], f: [['hall', 'study', 'kitchen'], ['bedroom', 'study', 'bath']] }, radio: { l: ['Telsiz odası', 'Radio post'], f: [['radio', 'barracks', 'store'], ['office', 'store', 'store']] }, russian: { l: ['Sovyet deposu', 'Soviet store'], f: [['russtore', 'office', 'russtore'], ['barracks', 'russtore', 'office']] }, empty: { l: ['Boş', 'Empty'], f: [[]] },
}
const rngOf = (s: number) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }

/** Local coordinates: centre of the main floor at 0,0,0. Side 0 faces -y (front), 1 +x, 2 +y, 3 -x. */
export function buildHouse(o: Obj, cull = true): House { const h = houseParts(o, cull); return o.d.caulk?.length ? { ...h, prims: caulked(h.prims, o.d.caulk) } : h }
/** a house nobody goes into: same front, empty inside, doors that never open */
function shell(o: Obj): Obj {
  const bay: Record<string, number> = {}, U = units(o); for (const [i, u] of U.entries()) for (let s = 0; s < 4; s++) if (s !== u.skip) for (let f = 0; f < u.fl; f++) for (let b = 0; b < bays(lenOf(u, s)); b++) bay[`${i ? 'a' : ''}${s}-${f}-${b}`] = bayOf(o, s, f, b, i ? 'a' : '')
  const dset: Record<string, any> = {}; for (const [k, v] of Object.entries(o.d.dset ?? {}) as [string, any][]) if (!k.startsWith('i-')) dset[k] = { look: v.look, kind: 'locked' }
  return { ...o, d: { ...o.d, bays: bay, rooms: 0, stairs: false, use: 'empty', lamps: false, rub: 0, hfire: 0, open: false, dkind: 'locked', dset } }
}
function houseParts(o: Obj, cull: boolean): House {
  if (o.d.noin) {
    const h = houseParts({ ...shell(o), d: { ...shell(o).d, noin: 0, winset: Object.fromEntries(buildHouse({ ...shell(o), d: { ...shell(o).d, noin: 0 } }, false).wins.map(q => [q.key, winEff(o, q)])) } }, cull), U = units(o), out = (p: V3) => !U.some(u => Math.abs(p[0] - u.x) < u.w / 2 - 2 && Math.abs(p[1] - u.y) < u.l / 2 - 2 && p[2] < u.fl * FLOOR_H)
    for (const d of h.doors) for (const b of d.prims) { b.lvl = Math.max(0, Math.floor((d.mid[2] + 12) / FLOOR_H)); h.prims.push(b) } return { ...h, doors: [], gaps: [], nodes: h.nodes.filter(out), covers: h.covers.filter(c => c.out), props: h.props.filter(q => out(q.p)), lights: h.lights.filter(q => out(q.p)) }
  }
  const H: House = { prims: [], doors: [], gaps: [], nodes: [], fill: new Set(), covers: [], props: [], lights: [], ruin: noRuin(), wins: [] }
  for (const u of units(o)) unit(o, u, H)
  const Q = H.ruin.heaps, clear = (p: V3) => !Q.some(q => Math.abs(q.z - p[2]) < 40 && Math.hypot(q.x - p[0], q.y - p[1]) < q.r + 16); if (Q.length) { H.nodes = H.nodes.filter(clear); H.covers = H.covers.filter(c => clear(c.o)) }
  H.covers = H.covers.filter(c => !underLeaf(H.doors, c.o, 20))
  H.prims.push(...H.ruin.prims); H.props.push(...H.ruin.props); H.lights.push(...H.ruin.lights)
  if (cull) hideInner(H.prims)
  return H
}
/** Faces that lie wholly against another solid piece are never seen. Leaving them out keeps the map light: the engine takes 65536 corners per texture. */
export function hideInner(l: Brush[]) {
  const B = l.map(b => { const v = b.verts(); return { P: b.planes(), v, lo: [0, 1, 2].map(k => Math.min(...v.map(q => q[k]))), hi: [0, 1, 2].map(k => Math.max(...v.map(q => q[k]))), see: b.faces.some(f => /glass|window|masked|clip|trigger|water|curtain|lace/.test(f.sh)) } })
  l.forEach((b, i) => { const me = B[i]; b.faces.forEach((f, k) => {
    if (/^common/.test(f.sh)) return; const [n, d] = me.P[k], w = me.v.filter(q => Math.abs(q[0] * n[0] + q[1] * n[1] + q[2] * n[2] - d) < .05).map(q => q.map((c, j) => c + n[j] * .06)); if (w.length < 3) return
    const lo = [0, 1, 2].map(j => Math.min(...w.map(q => q[j]))), hi = [0, 1, 2].map(j => Math.max(...w.map(q => q[j])))
    if (B.some((o, j) => j !== i && !o.see && o.lo[0] <= lo[0] + .1 && o.lo[1] <= lo[1] + .1 && o.lo[2] <= lo[2] + .1 && o.hi[0] >= hi[0] - .1 && o.hi[1] >= hi[1] - .1 && o.hi[2] >= hi[2] - .1 && w.every(q => o.P.every(([m, e]) => q[0] * m[0] + q[1] * m[1] + q[2] * m[2] - e < .03)))) f.sh = CAULK
  }) })
}
/** Where the stairs stand. They stay inside one room, so the inner walls can run on to the outer wall; `cuts` may be moved a little for that. */
function flight(o: Obj, u: Unit, cuts: number[], stair: boolean, steps: number): { run: number; sx0: number; foot: number } {
  const W = u.w / 2, old = Math.max(-W + WALL_T + 40, -steps * 11 / 2 - 20); if (!stair || !cuts.length) return { run: 11, sx0: old, foot: 26 }
  const rooms = () => { const e = [-W + WALL_T - 4, ...cuts, W - WALL_T + 4]; return e.slice(1).map((x, i) => [e[i] + 4, x - 4]) }
  const fit = () => { for (const [run, gap] of [[11, 44], [10, 44], [9, 44], [9, 36]]) { const sl = steps * run, c = rooms().filter(([a, b]) => b - a >= sl + 2 * gap).map(([a, b]) => Math.min(Math.max(old, a + gap), b - gap - sl)).sort((a, b) => Math.abs(a - old) - Math.abs(b - old)); if (c.length) return { run, sx0: c[0], foot: gap > 40 ? 26 : 18 } } return null }
  let r = fit(); if (r) return r
  // every room is too narrow: push the walls of the widest one apart, as far as the windows and doors allow
  const nf = bays(u.w), bw = u.w / nf, need = steps * 9 + 73, side = (x: number, d: number) => { const b = Math.round((x + W) / bw) - (d < 0 ? 1 : 0); let h = 0; for (const s of [0, 2]) for (let f = 0; f < u.fl; f++) h = Math.max(h, ({ 0: 0, 2: 26, 4: 46, 6: 48 } as Record<number, number>)[bayOf(o, s, f, b, u.pre)] ?? 22); return Math.max(0, bw / 2 - Math.min(h, bw / 2 - 6) - 8) }
  for (const [i, [a, b]] of rooms().map((q, i) => [i, q] as const).sort((p, q) => q[1][1] - q[1][0] - p[1][1] + p[1][0])) {
    const lo = i ? side(cuts[i - 1], -1) : 0, hi = i < cuts.length ? side(cuts[i], 1) : 0, miss = need - (b - a); if (lo + hi < miss) continue
    const l = Math.min(lo, Math.max(miss / 2, miss - hi)); if (i) cuts[i - 1] -= l; if (i < cuts.length) cuts[i] += miss - l; r = fit(); if (r) return r
  }
  // a very small house: the wall that is in the way goes
  while (!r && cuts.length) { cuts.splice(cuts.reduce((m, x, i) => Math.abs(x - old - steps * 5) < Math.abs(cuts[m] - old - steps * 5) ? i : m, 0), 1); r = cuts.length ? fit() : { run: 11, sx0: old, foot: 26 } }
  return r!
}
function unit(o: Obj, u: Unit, H: House) {
  const M0 = kit(o.d.style), burn: string = o.d.burn ?? 'none', M = burn === 'full' ? { ...M0, floor: BURNT } : M0, R2 = rng((o.d.seed ?? 7) * 1409 + (u.pre ? 17 : 0)), rmat = o.d.rubm || (/brick/.test(M0.out) ? 'brick' : /concrete|plaster/.test(M0.out) ? 'grey' : 'stone'), wins: V3[] = [], spots: V3[] = [], W = u.w / 2, L = u.l / 2, N = u.fl, t = WALL_T, bunker = o.d.style === 'concrete', X = u.x, Y = u.y, dmg: number = o.d.damage ?? 0, R = rngOf((o.d.seed ?? 7) * 977 + (u.pre ? 31 : 0)), roof = o.d.roofsh || M.roof
  let lvl = -1; const put = (b: Brush) => { b.lvl = lvl >= 0 ? lvl : Math.max(0, Math.floor((Math.min(...b.faces.flatMap(f => f.p.map(q => q[2]))) + 12) / FLOOR_H)); if (b.faces.length === 6 && b.faces.some(f => f.sh.includes('trim/wood@trim'))) { const q = b.verts(), e = (k: number) => Math.max(...q.map(v => v[k])) - Math.min(...q.map(v => v[k])); if (e(2) > 1.6 * Math.max(e(0), e(1))) for (const f of b.faces) if (f.sh.includes('trim/wood@trim')) f.t[2] = 90 } H.prims.push(b); return b }, B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: Sides) => put(box(X + x0, Y + y0, z0, X + x1, Y + y1, z1, m))
  /** box on a wall: u along it, v from the outer face outwards */
  const flat = (s: number, u0: number, u1: number, v0: number, v1: number): [number, number, number, number] => s === 0 ? [u0, -L - v1, u1, -L - v0] : s === 1 ? [W + v0, u0, W + v1, u1] : s === 2 ? [u0, L + v0, u1, L + v1] : [-W - v1, u0, -W - v0, u1]
  const sb = (s: number, u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, m: Sides) => { if (u1 - u0 < .4 || z1 - z0 < .4) return null; const c = flat(s, u0, u1, v0, v1); return B(c[0], c[1], z0, c[2], c[3], z1, m) }
  const at = (s: number, a: number, v: number, z: number): V3 => { const c = flat(s, a, a, v, v); return [X + c[0], Y + c[1], z] }
  B(-W - 4, -L - 4, -40, W + 4, L + 4, 0, { side: M.base, top: M.floor })
  const stair = !u.pre && o.d.stairs && N > 1 && u.w >= 256 && u.l >= 224, rise = 8, steps = Math.round(FLOOR_H / rise), sy0 = L - t - 52, sy1 = L - t
  // inner walls stand between two parts of the front, so they never cut a window
  const nf = bays(u.w), bw0 = u.w / nf, want = u.pre ? 0 : Math.min(o.d.rooms ?? 0, nf - 1), cuts: number[] = []
  for (let i = 1; i <= want; i++) { const q = Math.round(nf * i / (want + 1)); const x = -W + q * bw0; if (q > 0 && q < nf && !cuts.includes(x)) cuts.push(x) }
  const { run, sx0, foot } = flight(o, u, cuts, stair, steps), sl = steps * run, sx1 = sx0 + sl
  const roomAt = (x: number) => cuts.filter(c => x > c).length, corner = [Math.floor(R() * 2), Math.floor(R() * 2)], broken = (s: number, a: number, len: number, f: number) => { if (dmg < 1 || f < N - 1) return 0; const e = s === 0 ? !corner[1] : s === 2 ? !!corner[1] : s === 1 ? !!corner[0] : !corner[0]; if (!e) return 0; const d = (s % 2 ? corner[1] : corner[0]) ? len / 2 - a : a + len / 2; return d < dmg * 96 ? 1 - d / (dmg * 96) : 0 }
  const busy: number[][] = [] // floor, x0, y0, x1, y1 kept free
  for (let f = 0; f < N; f++) {
    const z = f * FLOOR_H
    for (let s = 0; s < 4; s++) {
      if (s === u.skip) continue
      const len = s % 2 ? u.l - 2 * t : u.w, k0 = bays(lenOf(u, s)), bw = len / k0
      const inn = (a: number) => M.inn[((s % 2 ? (s === 1 ? cuts.length : 0) : roomAt(a)) + f) % M.inn.length]
      // a piece of the wall is cut where a room ends inside, or where the extension ends outside: every room keeps its own wallpaper
      const ex = !u.pre && o.d.annex?.w && o.d.annex.side === s && f < o.d.annex.fl ? units(o)[1] : null, em = ex ? s % 2 ? ex.y : ex.x : 0, eh = ex ? lenOf(ex, s) / 2 - t : 0, seams = [...(s % 2 ? [] : cuts), ...(ex ? [em - eh, em + eh] : [])].sort((a, b) => a - b)
      const wb = (u0: number, u1: number, z0: number, z1: number, sill = false) => { const S = [u0, ...seams.filter(q => q > u0 + .5 && q < u1 - .5), u1]; for (let q = 0; q + 1 < S.length; q++) { const mid = (S[q] + S[q + 1]) / 2, i = inn(mid), room = ex && Math.abs(mid - em) < eh, x = room ? M.inn[f % M.inn.length] : M.out, e: [string, string, string, string] = s === 0 ? [x, M.trim, i, M.trim] : s === 1 ? [M.trim, x, M.trim, i] : s === 2 ? [i, M.trim, x, M.trim] : [M.trim, i, M.trim, x]; sb(s, S[q], S[q + 1], -t, 0, z + z0, z + z1, { side: M.out, ends: e, top: sill ? M.trim : M.out, bottom: M.trim }); if (room && z0 === 0) sb(s, S[q], S[q + 1], 0, 1, z, z + 6, M.trim) } }
      // the side walls leave room for the thickness of the wall across their ends; an extension has none where it meets the house, so they run on to it
      if (u.pre && s % 2 && u.skip % 2 === 0) {
        const e = u.skip === 2 ? 1 : -1, a = Math.min(e * len / 2, e * (len / 2 + t)), q = a + t, g = broken(s, e * len / 2, len, f), h = g > 0 ? Math.max(10, (1 - g) * 120 - 14) : FLOOR_H
        wb(a, q, 0, h); if (!bunker) { if (f === 0) sb(s, a, q, 0, 2, -8, 15, M.base); if (h === FLOOR_H) { if (f < N - 1) sb(s, a, q, 0, 2, z + FLOOR_H - 7, z + FLOOR_H, M.trim); sb(s, a, q, -t - 1, -t, z, z + 6, M.trim) } } if (f === N - 1 && u.roof !== 'none' && h === FLOOR_H) sb(s, a, q, 0, 4, z + FLOOR_H - 8, z + FLOOR_H, M.trim)
      }
      for (let b = 0; b < k0; b++) {
        const u0 = -len / 2 + b * bw, u1 = u0 + bw, c = (u0 + u1) / 2, key = `${u.pre}${s}-${f}-${b}`; let k = bayOf(o, s, f, b, u.pre)
        const ws = winEff(o, { key, hole: 12 }), wyaw = [270, 0, 90, 180][s]; if (k === 5) { H.wins.push({ key, p: at(s, c, 0, z + 38), yaw: wyaw, w: 44, h: 64, hole: 12 }); if (ws.shut && ws.shut !== 'closed') k = 1 }
        const shared = !u.pre && o.d.annex?.w && o.d.annex.side === s && f < o.d.annex.fl && (k === 0 || k === 2) && Math.abs(c - (s % 2 ? units(o)[1].y : units(o)[1].x)) < lenOf(units(o)[1], s) / 2 + 30
        const br = Math.max(broken(s, u0, len, f), broken(s, u1, len, f))
        if (br > 0) { // shot-up wall with a stepped top
          const q = 5; for (let i = 0; i < q; i++) { const a = u0 + bw * i / q, g = broken(s, a + bw / q / 2, len, f), h = g > 0 ? Math.max(10, (1 - g) * 120 - 14 + R() * 28) : FLOOR_H; wb(a, a + bw / q, 0, Math.min(FLOOR_H, h)) }
          if (f === 0 || br > .6) { const p = at(s, c, 26, 0); heap(p[0], p[1], 34 + R() * 20) } continue
        }
        // base, bands and skirting
        if (!shared) { const e0 = b === 0 && s % 2 === 0 ? 2 : 0, e1 = b === k0 - 1 && s % 2 === 0 ? 2 : 0; if (f === 0 && ![2, 3, 6].includes(k) && !bunker) sb(s, u0 - e0, u1 + e1, 0, 2, -8, 15, M.base); if (f < N - 1 && !bunker) sb(s, u0 - e0, u1 + e1, 0, 2, z + FLOOR_H - 7, z + FLOOR_H, M.trim); if (f === N - 1 && u.roof !== 'none') sb(s, u0 - e0 * 2, u1 + e1 * 2, 0, 4, z + FLOOR_H - 8, z + FLOOR_H, M.trim) }
        if (![2, 3, 6].includes(k) && !bunker) sb(s, u0 + (s % 2 ? 0 : b === 0 ? t : 0), u1 - (s % 2 ? 0 : b === k0 - 1 ? t : 0), -t - 1, -t, z, z + 6, M.trim)
        if (k === 0) { wb(u0, u1, 0, FLOOR_H); continue }
        if (k === 3) { const q = 5; for (let i = 0; i < q; i++) wb(u0 + bw * i / q, u0 + bw * (i + 1) / q, 0, i === 0 || i === q - 1 ? 84 + R() * 40 : 8 + R() * 10); wb(u0, u1, 124, FLOOR_H); if (f === 0) { const p = at(s, c, 30, 0); heap(p[0], p[1], 40) } continue }
        if (k === 5) { wb(u0, u1, 0, FLOOR_H); surround(c, 22, 38, 102); for (const e of [-1, 1]) { const q = sb(s, Math.min(c, c + e * 22), Math.max(c, c + e * 22), 0, 1.4, z + 38, z + 102, M.shut); if (q) q.fit = [22, 64] } continue }
        const door = k === 2, gate = k === 6, hw = gate ? Math.min(48, bw / 2 - 6) : door ? 26 : k === 4 ? Math.min(46, bw / 2 - 6) : bunker ? 34 : 22, lo = door || gate ? 0 : k === 4 ? 24 : bunker ? 44 : 38, hi = gate ? 118 : door ? 100 : k === 4 ? 104 : bunker ? 68 : 102
        wb(u0, c - hw, 0, FLOOR_H); wb(c + hw, u1, 0, FLOOR_H); wb(c - hw, c + hw, hi, FLOOR_H); if (lo) wb(c - hw, c + hw, 0, lo, true)
        if (!bunker && !shared) surround(c, hw, lo, hi)
        { // men stand beside a door on both sides of the wall, and behind windows
          const face = [270, 0, 90, 180][s], ey = s % 2 ? [0, 1] : [1, 0], side = (yaw: number, e: number) => { const r = yaw * Math.PI / 180; return -Math.sin(r) * ey[0] * -e + Math.cos(r) * ey[1] * -e > 0 ? 'left' : 'right' }
          if (door || gate) for (const e of [-1, 1]) { const far = e < 0 || gate || (o.d.dset?.[key]?.two ?? PAIR.test(o.d.dset?.[key]?.look || M.door)) ? 34 : 17, end = len / 2 - 14, a = Math.max(-end, Math.min(end, c + e * (hw + far))) /* clear of the open leaf */; if (Math.abs(a - c) < hw + (far > 17 ? 26 : 17) || s % 2 === 0 && cuts.some(x => Math.abs(x - a) < 20)) continue; H.covers.push({ o: at(s, a, -t - 18, z), yaw: face, cls: side(face, e) }); if (f === 0 && !shared) H.covers.push({ o: at(s, a, 19, z), yaw: (face + 180) % 360, cls: side((face + 180) % 360, e), out: true }) }
          else if (k !== 7 && !(ws.pane && ws.pane !== 'none') && ws.shut !== 'closed') H.covers.push({ o: at(s, c, -t - 18, z), yaw: face, cls: lo < 30 ? 'crouch' : 'stand' })
        }
        if (!door && !gate && !shared) { wins.push(at(s, c, 6, z + hi - 8)); if (burn !== 'none' && !bunker && (burn === 'full' || R2() < .5)) { const q = (a: number, h: number, i: number, j: number) => [...at(s, a, .7, z + h), i, j, 255, 255, 255, 255] as any, w = hw + 16; H.ruin.marks.push(new Patch(MARK, s === 0 || s === 3 ? [[q(c - w, hi + 8, 0, .5), q(c - w, FLOOR_H - 9, 0, 1)], [q(c + w, hi + 8, 1, .5), q(c + w, FLOOR_H - 9, 1, 1)]] : [[q(c + w, hi + 8, 0, .5), q(c + w, FLOOR_H - 9, 0, 1)], [q(c - w, hi + 8, 1, .5), q(c - w, FLOOR_H - 9, 1, 1)]], 8)) } }
        if (!door && !gate && !bunker) { // sash: bars only above eye level so soldiers can shoot out
          const v0 = -7, v1 = -5; sb(s, c - hw, c + hw, v0, v1, z + hi - 3, z + hi, M.trim); sb(s, c - hw, c - hw + 2, v0, v1, z + lo, z + hi, M.trim); sb(s, c + hw - 2, c + hw, v0, v1, z + lo, z + hi, M.trim); sb(s, c - hw, c + hw, v0, v1, z + hi - 24, z + hi - 22, M.trim); for (const e of k === 4 ? [-15, 15] : [0]) sb(s, c + e - 1, c + e + 1, v0, v1, z + hi - 22, z + hi - 3, M.trim)
          if (k === 4) sb(s, c - hw - 4, c + hw + 4, 0, 3.5, z + hi + 6, z + hi + 24, M.trim)
          if (k === 7) for (const [a, h] of [[lo + 6, 9], [lo + 26, 8], [hi - 14, 9]]) sb(s, c - hw - 6, c + hw + 6, 0, 1.2, z + a, z + a + h, 'normandy/floors/wood@barnboard1')
          if (bayOf(o, s, f, b, u.pre) !== 5) H.wins.push({ key, p: at(s, c, 0, z + lo), yaw: wyaw, w: 2 * hw, h: hi - lo, hole: 12 })
          if (ws.pane || ws.shut && ws.shut !== 'none') for (const q of dress({ key, p: at(s, c, 0, z + lo), yaw: wyaw, w: 2 * hw, h: hi - lo, hole: 12 }, ws)) put(q)
          if (k === 1 && o.d.shutters && !ws.shut && bw / 2 > 50) for (const e of [-1, 1]) { const a = c + e * 28, q = sb(s, Math.min(a, a + e * 20), Math.max(a, a + e * 20), 0, 1.4, z + lo, z + hi, M.shut); if (q) q.fit = [20, 64] }
        }
        if (door || gate) {
          const own = o.d.dset?.[key]?.kind || o.d.dkind
          if (own === 'blocked' && !shared) { // rubble and beams in the doorway, nobody gets through
            const p = at(s, c, -t / 2, z), wd = gate ? 74 : 52, a = at(s, c - hw, -t, 0), q = at(s, c + hw, 0, 0); pile(H.ruin, p[0], p[1], z, s % 2 ? 46 : wd, s % 2 ? wd : 46, 58 + R2() * 14, rmat, R2, { burnt: burn !== 'none', base: f ? 0 : 14 }); H.ruin.prims.push(plug(a, q, z, z + hi)); busy.push([f, ...rect(at(s, c - wd, -t, 0), at(s, c + wd, -t - 50, 0))])
            for (const e of [-1, 1]) H.ruin.props.push({ model: burn !== 'none' ? 'wood_largebeam_burned' : 'wood_largebeam', p: at(s, c, e * 7 - t / 2, z + 60), ang: [e * 38, s % 2 ? 90 : 0, 0], scale: 1, solid: false }); continue
          }
          const inside = at(s, c, -40 - t, z), out = at(s, c, 34, z), md = at(s, c, -t / 2, z); H.nodes.push(inside, md); if (f === 0 || shared) H.nodes.push(out)
          busy.push([f, ...rect(at(s, c - hw - 6, -t, 0), at(s, c + hw + 6, -t - 74, 0))])
          if (f === 0 && !shared && !bunker) sb(s, c - hw - 10, c + hw + 10, 4, 30, -24, -3, M.base)
          if (f > 0 && !shared) { sb(s, c - 52, c + 52, 0, 44, z - 8, z, { side: M.trim, top: M.floor }); for (const e of [-50, -25, 0, 25, 50]) sb(s, c + e - 1.5, c + e + 1.5, 40, 43, z, z + 38, M.trim); sb(s, c - 52, c + 52, 39, 44, z + 38, z + 41, M.trim); for (const e of [-1, 1]) { sb(s, c + e * 50.5 - 1.5, c + e * 50.5 + 1.5, 0, 40, z + 38, z + 41, M.trim); sb(s, c + e * 38 - 3, c + e * 38 + 3, 0, 36, z - 16, z - 8, M.trim) } H.nodes.push(at(s, c, 22, z)) }
          const set = o.d.dset?.[key] ?? {}, twoOf = gate || !!(set.two ?? PAIR.test(set.look || M.door)), kind = set.kind || (o.d.doors === false ? 'none' : o.d.dkind ?? 'open')
          if (kind === 'none' || shared && !set.kind) H.gaps.push({ key, size: [at(s, c - hw, 14, z), at(s, c + hw, -t - 14, z + hi)] })
          else for (const e of twoOf ? [-1, 1] : [1]) { const two = twoOf
            const look = set.look || M.door, a = two && e > 0 ? c + .1 : c - hw - LAP, bb = two && e < 0 ? c - .1 : c + hw + LAP, cc = flat(s, a, bb, -7, -4), q = box(X + cc[0], Y + cc[1], z + .2, X + cc[2], Y + cc[3], z + hi + LAP, look); q.fit = [bb - a, hi]
            const hu = two && e > 0 ? bb : a, dir = two && e > 0 ? 180 : 0, h = at(s, hu, -5.5, z + 50); hang(q, h, two); H.doors.push({ key: two ? key + (e < 0 ? 'l' : 'r') : key, prims: [q], hinge: h, mid: at(s, (a + bb) / 2, -5.5, z), leaf: (s % 2 ? 90 : 0) + dir, kind, ...((kind === 'locked' || kind === 'bomb') && (set.dfall ?? o.d.dfall ?? 'fly') !== 'swing' ? { off: true } : {}), size: [at(s, a - 2, 14, z), at(s, bb + 2, -t - 14, z + hi)] })
          }
        }
      }
      function surround(c: number, hw: number, lo: number, hi: number) { if (lo) sb(s, c - hw - 7, c + hw + 7, 0, 4, z + lo - 5, z + lo, M.trim); sb(s, c - hw - 5, c - hw, 0, 1.6, z + lo, z + hi, M.trim); sb(s, c + hw, c + hw + 5, 0, 1.6, z + lo, z + hi, M.trim); sb(s, c - hw - 8, c + hw + 8, 0, 2.6, z + hi, z + hi + 7, M.trim) }
    }
    if (o.d.quoins !== false && M.corner && !bunker) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      if (u.skip === (a < 0 ? 3 : 1) || u.skip === (b < 0 ? 0 : 2)) continue; if (dmg && f === N - 1 && (a > 0) === !!corner[0] && (b > 0) === !!corner[1]) continue
      for (let i = 0, zz = z + (f ? 0 : 15); zz < z + FLOOR_H - 8; i++, zz += 20) { const p = i % 2 ? 20 : 13, q = i % 2 ? 13 : 20, x0 = a < 0 ? -W - 1.3 : W - p, y0 = b < 0 ? -L - 1.3 : L - q; B(x0, b < 0 ? y0 : L - 10, zz + .6, x0 + p + 1.3, b < 0 ? -L + 10 : L + 1.3, Math.min(zz + 19.4, z + FLOOR_H - 8), M.corner); B(a < 0 ? -W - 1.3 : W - 10, y0, zz + .6, a < 0 ? -W + 10 : W + 1.3, y0 + q + 1.3, Math.min(zz + 19.4, z + FLOOR_H - 8), M.corner) }
    }
    // inner walls with a doorway: open, or with a door of its own
    for (const [j, x] of cuts.entries()) {
      const g1 = stair ? sy0 - 4 : Math.min(L - t - 30, 30), g0 = g1 - 56, m = (y0: number, y1: number, z0: number, z1: number) => { if (y1 - y0 > 1) B(x - 4, y0, z + z0, x + 4, y1, z + z1, { side: M.trim, ends: [M.trim, M.inn[(roomAt(x + 1) + f) % M.inn.length], M.trim, M.inn[(roomAt(x - 1) + f) % M.inn.length]] }) }
      m(-L + t, g0, 0, FLOOR_H - 10); m(g0, g1, 104, FLOOR_H - 10); m(g1, L - t, 0, FLOOR_H - 10)
      for (const [a, b] of [[g0 - 5, g0], [g1, g1 + 4]]) B(x - 5, a, z, x + 5, b, z + 104, M.trim); B(x - 5, g0 - 5, z + 104, x + 5, g1 + 4, z + 110, M.trim)
      { const key = `i-${f}-${j}`, set = o.d.dset?.[key] ?? {}, size: [V3, V3] = [[X + x - 14, Y + g0, z], [X + x + 14, Y + g1, z + 104]]
        if (!set.kind || set.kind === 'none' || set.kind === 'blocked') H.gaps.push({ key, size })
        else {
          const look = set.look || M.door, two = !!(set.two ?? PAIR.test(look)), gm = (g0 + g1) / 2
          for (const e of two ? [-1, 1] : [0]) { const y0 = e > 0 ? gm + .1 : g0 - LAP, y1 = e < 0 ? gm - .1 : g1 + LAP, h: V3 = [X + x, Y + (e > 0 ? g1 - 1 : g0 + 1), z + 50], q = box(X + x - 1.5, Y + y0, z + .2, X + x + 1.5, Y + y1, z + 104 + LAP, look); q.fit = [y1 - y0, 104]; hang(q, h, two); H.doors.push({ key: e ? key + (e < 0 ? 'l' : 'r') : key, prims: [q], hinge: h, mid: [X + x, Y + (e ? (y0 + y1) / 2 : gm), z], leaf: e > 0 ? 270 : 90, kind: set.kind, size: e ? [[size[0][0], Y + y0, z], [size[1][0], Y + y1, z + 104]] : size }) } } }
      for (const e of [-1, 1]) for (const v of [-1, 1]) { const y = v < 0 ? g0 - 34 : g1 + 34; if (y > -L + t + 16 && y < (stair ? sy0 - 22 : L - t - 16)) H.covers.push({ o: [X + x + e * 22, Y + y, z], yaw: e < 0 ? 0 : 180, cls: e * v > 0 ? 'left' : 'right' }) } // both rooms can hold the doorway
      H.nodes.push([X + x, Y + (g0 + g1) / 2, z], [X + x - 40, Y + (g0 + g1) / 2, z], [X + x + 40, Y + (g0 + g1) / 2, z]); busy.push([f, X + x - 70, Y + g0 - 4, X + x + 70, Y + g1 + 8])
    }
    // the floor above and the stairs
    const zz = z + FLOOR_H - 10, m = { side: M.ceil, top: M.floor, bottom: M.ceil }, I = [-W + t, -L + t, W - t, L - t]
    if (f < N - 1) {
      if (!stair) B(I[0], I[1], zz, I[2], I[3], z + FLOOR_H, m)
      else {
        B(I[0], I[1], zz, I[2], sy0, z + FLOOR_H, m); B(I[0], sy0, zz, sx0 - 2, I[3], z + FLOOR_H, m); if (sx1 < I[2]) B(sx1, sy0, zz, I[2], I[3], z + FLOOR_H, m)
        for (let i = 0; i < steps; i++) B(sx0 + i * run, sy0 + 2, z + Math.max(0, i * rise - 16), sx0 + (i + 1) * run, sy1, z + (i + 1) * rise, { side: M.trim, top: M.floor, bottom: M.ceil })
        // an upper flight only gets a thin slope, or it would take the head room of the flight below
        { const q: [number, number][] = [[X + sx0 - 11, Y + sy0 + 2], [X + sx1, Y + sy0 + 2], [X + sx1, Y + sy1], [X + sx0 - 11, Y + sy1]]; put(f ? slab(q, [z - 8, z + FLOOR_H - 8, z + FLOOR_H - 8, z - 8], 8, 'common/clip') : prism(q, z, [z, z + FLOOR_H, z + FLOOR_H, z], 'common/clip')) }
        put(prism([[X + sx0, Y + sy0], [X + sx1, Y + sy0], [X + sx1, Y + sy0 + 2], [X + sx0, Y + sy0 + 2]], z, [z + rise, z + FLOOR_H, z + FLOOR_H, z + rise], { side: M.ceil, top: M.trim, bottom: M.ceil }))
        for (let i = 2; i < steps - 2; i += 3) B(sx0 + i * run + 4, sy0 + 3, z + (i + 1) * rise, sx0 + i * run + 6, sy0 + 5, z + (i + 1) * rise + 32, M.trim)
        { const a = 2 * run, h = (d: number) => z + 38 + d / sl * (FLOOR_H - 4) /* the rail leaves both ends free, so men can turn there */; put(slab([[X + sx0 + a, Y + sy0 + 2], [X + sx1 - a, Y + sy0 + 2], [X + sx1 - a, Y + sy0 + 6], [X + sx0 + a, Y + sy0 + 6]], [h(a), h(sl - a), h(sl - a), h(a)], 3, M.trim)) }
        B(sx0, sy0 - 3, z + FLOOR_H + 34, sx1 - 40, sy0, z + FLOOR_H + 37, M.trim); for (let x = sx0; x <= sx1 - 42; x += 18) B(x, sy0 - 2.5, z + FLOOR_H, x + 2, sy0 - .5, z + FLOOR_H + 34, M.trim)
        // the short side behind the first step: open to the floor below, unless the next flight starts there
        if (f + 1 === N - 1) { const x = Math.max(sx0 - 3, I[0]); B(x, sy0 - 3, z + FLOOR_H + 34, x + 3, sy1, z + FLOOR_H + 37, M.trim); for (let y = sy0 + 13; y < sy1 - 6; y += 13) B(x + .5, y, z + FLOOR_H, x + 2.5, y + 2, z + FLOOR_H + 34, M.trim) }
        const ym = (sy0 + sy1) / 2, wall = Math.min(W - t, ...cuts.filter(c => c > sx1).map(c => c - 5)), top = sx1 + Math.min(22, (wall - sx1) / 2) /* the middle of the landing: beside the next flight there is just room for one man */, up = (d: number) => (d * sl + 11) / (sl + 11) + .015 /* just over the slope */; for (const [x, y, h] of [[sx0 - foot, ym, 0], [sx0 + sl * .33, ym, up(.33)], [sx0 + sl * .67, ym, up(.67)], [top, ym, 1], [top, sy0 - 40, 1]]) H.nodes.push([X + x, Y + y, z + FLOOR_H * h])
        busy.push([f, X + sx0 - 60, Y + sy0 - 36, X + sx0 + 40, Y + sy1], [f, X + sx0 - 4, Y + sy0 - 2, X + sx1, Y + sy1], [f + 1, X + sx0 - 10, Y + sy0 - 6, X + W, Y + sy1], [f + 1, X + sx1 - 40, Y + sy0 - 60, X + W, Y + sy1])
      }
      if (M.beams) for (let y = -L + 60; y < (stair ? sy0 : L) - 30; y += 84) B(-W + t, y - 4, zz - 7, W - t, y + 4, zz, M.trim)
    } else if (u.roof !== 'none' && u.roof !== 'flat' && !o.d.open && dmg < 2) B(I[0], I[1], z + FLOOR_H - 8, I[2], I[3], z + FLOOR_H, { side: M.ceil, bottom: M.ceil, top: CAULK })
    for (let x = -W + 60; x <= W - 60; x += 84) for (let y = -L + 60; y <= (stair ? sy0 - 34 : L - 60); y += 84) { const n: V3 = [X + x, Y + y, z]; H.nodes.push(n); H.fill.add(n) }
    if (f === N - 1 && dmg > 1) { const a = (corner[0] ? 1 : -1) * (W - 70), b = (corner[1] ? 1 : -1) * (L - 60); if (!stair || b < 0) { heap(X + a, Y + b, 44, z); busy.push([f, X + a - 50, Y + b - 50, X + a + 50, Y + b + 50]) } }
    wreck(f, z, stair ? sy0 - 6 : L - t); furnish(f, z, stair ? sy0 - 6 : L - t)
  }
  if (!u.pre || !o.d.annex?.w) burnOn(); else burnOn(true)
  lvl = 99; roofs()

  /** heaps in the rooms and soot on the floors */
  function wreck(f: number, z: number, y1: number) {
    const n: number = o.d.rub ?? 0, xs = [-W + t, ...cuts, W - t], y0 = -L + t; if (!n && burn === 'none' && !o.d.hfire) return
    for (let r = 0; r + 1 < xs.length; r++) {
      const x0 = xs[r] + 6, x1 = xs[r + 1] - 6, tryAt = (m: number): V3 | null => { for (let i = 0; i < 24; i++) { const x = x0 + m + R2() * Math.max(0, x1 - x0 - 2 * m), y = y0 + m + R2() * Math.max(0, y1 - y0 - 2 * m), a = [X + x - m, Y + y - m, X + x + m, Y + y + m]; if (!busy.some(b => b[0] === f && a[0] < b[3] && a[2] > b[1] && a[1] < b[4] && a[3] > b[2])) return [X + x, Y + y, z] } return null }
      for (let i = 0; i < n; i++) { const m = 30 + n * 4 + R2() * 8, p = tryAt(m); if (!p) continue; const h = 10 + n * 6 + R2() * 8; pile(H.ruin, p[0], p[1], z, m, m * .9, h, rmat, R2, { burnt: burn !== 'none' }); busy.push([f, p[0] - m, p[1] - m, p[0] + m, p[1] + m]); spots.push([p[0], p[1], z + h]) }
      if (burn !== 'none') for (let i = 0; i < (burn === 'full' ? 3 : 2); i++) { const w = Math.min(150, x1 - x0, y1 - y0) * (.7 + R2() * .3), x = x0 + w / 2 + R2() * (x1 - x0 - w), y = y0 + w / 2 + R2() * (y1 - y0 - w); H.ruin.marks.push(floorMark(X + x, Y + y, z + .5 + i * .15 + r * .05, w, w)) }
      if (o.d.hfire) { const p = tryAt(18); if (p) { spots.push(p); busy.push([f, p[0] - 18, p[1] - 18, p[0] + 18, p[1] + 18]) } }
    }
  }
  function burnOn(small = false) {
    const n: number = o.d.hfire ?? 0; for (let i = 0; i < (small ? Math.min(1, n) : n) && spots.length; i++) { const p = spots[(i * 3 + Math.floor(R2() * 2)) % spots.length], k = i < spots.length ? 0 : 14; addFire(H.ruin, [p[0] + k * (R2() - .5), p[1] + k * (R2() - .5), p[2] + 2], o.d.hfk) }
    if (!small && o.d.hsmoke && o.d.hsmoke !== 'none') { const top = u.roof === 'none' || dmg > 1; if (top) addSmoke(H.ruin, [X + (corner[0] ? 1 : -1) * W * .5, Y + (corner[1] ? 1 : -1) * L * .5, N * FLOOR_H - 20], o.d.hsmoke); const l = wins.filter(w => w[2] > (N - 1) * FLOOR_H); for (let i = 0; i < (top ? 1 : 2) && l.length; i++) { const [w] = l.splice(Math.floor(R2() * l.length), 1); H.ruin.fires.push({ p: w, fx: 'smoke/windowsmoke_col1', every: .3 }) } }
  }
  function heap(x: number, y: number, r: number, z = 0) { pile(H.ruin, x, y, z, r * 1.1, r * .95, r * .55, rmat, R2, { burnt: burn !== 'none', base: z ? 0 : 14 }) }
  function roofs() {
    const top = N * FLOOR_H, m0 = u.skip
    if (u.roof === 'none') return
    if (u.roof === 'flat' || u.roof === 'parapet' || bunker) {
      B(-W - (bunker ? 6 : 0), -L - (bunker ? 6 : 0), top, W + (bunker ? 6 : 0), L + (bunker ? 6 : 0), top + 12, { side: M.trim, top: roof, bottom: M.ceil })
      if (u.roof === 'parapet') for (let s = 0; s < 4; s++) { if (s === m0) continue; const len = lenOf(u, s), k = Math.ceil(len / 64); for (let i = 0; i < k; i++) { const a = -len / 2 + len * i / k, b = a + len / k, g = broken(s, (a + b) / 2, len, N - 1); const h = g > 0 ? 4 + R() * 14 : 34; sb(s, a, b, -10, 0, top + 12, top + 12 + h, M.out); if (!g) sb(s, a, b, -12, 2, top + 46, top + 51, M.trim) } }
      return
    }
    const ov = 16, P = (q: [number, number][]) => q.map(p => [X + p[0], Y + p[1]] as [number, number]), sl8 = (q: [number, number][], z: number[]) => { let a = 0; q.forEach((p, i) => { const r = q[(i + 1) % q.length]; a += p[0] * r[1] - r[0] * p[1] }); const Q = a > 0 ? q : [...q].reverse(), Z = a > 0 ? z : [...z].reverse(); put(slab(P(Q), Z, 7, roof)) }
    if (u.roof === 'hip') {
      const A = Math.max(W, L), S = Math.min(W, L), long = W >= L, rh = S * (o.d.pitch ?? .75) * (u.pre && N > 2 ? 1.6 : 1), e = top - rh * ov / S, r = A - S, m = (a: number, b: number): [number, number] => long ? [a, b] : [b, a]
      for (const s of [-1, 1]) { sl8(r > 1 ? [m(-A - ov, s * (S + ov)), m(A + ov, s * (S + ov)), m(r, 0), m(-r, 0)] : [m(-A - ov, s * (S + ov)), m(A + ov, s * (S + ov)), m(0, 0)], r > 1 ? [e, e, top + rh, top + rh] : [e, e, top + rh]); sl8([m(s * (A + ov), -S - ov), m(s * (A + ov), S + ov), m(s * r, 0)], [e, e, top + rh]) }
      chimney(top + rh); return
    }
    if (u.roof === 'shed') { // high side at the main house or at the back
      const s = m0 < 0 ? 2 : m0, h = lenOf(u, (s + 1) % 4) * .3, hi = top + h, along = lenOf(u, s) / 2 + 8, dep = lenOf(u, (s + 1) % 4), c = (a: number, v: number): [number, number] => { const q = flat(s, a, a, v, v); return [q[0], q[1]] }, z = top - h * ov / dep
      sl8([c(-along, 0), c(along, 0), c(along, -dep - ov), c(-along, -dep - ov)], [hi, hi, z, z])
      for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const a = -dep * i / 6, b = -dep * (i + 1) / 6, q = [c(e * (along - 8), a), c(e * (along - 8), b), c(e * (along - 8 - t), b), c(e * (along - 8 - t), a)]; let w = 0; q.forEach((p, j) => { const r = q[(j + 1) % 4]; w += p[0] * r[1] - r[0] * p[1] }); const za = hi - h * i / 6, zb = hi - h * (i + 1) / 6, Z = [za, zb, zb, za]; if (zb - top < 1 && za - top < 1) continue; put(prism(P(w > 0 ? q : [...q].reverse()), top - 1, w > 0 ? Z : [...Z].reverse(), M.out)) }
      if (m0 < 0) sb(s, -W, W, -t, 0, top, hi - 1, M.out)
      return
    }
    const long = m0 >= 0 ? m0 % 2 === 1 : o.d.turn ? W < L : W >= L, A = long ? W : L, S = long ? L : W, rh = S * (o.d.pitch ?? .8), m = (a: number, b: number): [number, number] => long ? [a, b] : [b, a], e = top - rh * ov / S, k = Math.max(3, Math.round(2 * A / 90)), open = (s: number, i: number) => { if (!dmg) return false; const c = long ? corner[0] : corner[1], v = long ? corner[1] : corner[0], j = c ? k - 1 - i : i; return j < dmg + (s > 0 === !!v ? 0 : -1) }
    const end = (s: number) => m0 >= 0 && (long ? (s > 0 ? 1 : 3) : (s > 0 ? 2 : 0)) === m0 ? 0 : 12, a0 = -A - end(-1), a1 = A + end(1)
    for (const s of [-1, 1]) for (let i = 0; i < k; i++) { const x0 = a0 + (a1 - a0) * i / k, x1 = a0 + (a1 - a0) * (i + 1) / k; if (!open(s, i)) sl8([m(x0, s * (S + ov)), m(x1, s * (S + ov)), m(x1, 0), m(x0, 0)], [e, e, top + rh, top + rh]) }
    if (dmg || o.d.open) for (const s of [-1, 1]) for (let i = 0; i <= k; i++) { if (!o.d.open && !open(s, Math.min(i, k - 1)) && !open(s, Math.max(0, i - 1))) continue; const x = a0 + (a1 - a0) * i / k, x0 = Math.max(-A + 2, Math.min(A - 6, x - 2)); const q: [number, number][] = [m(x0, s * S), m(x0 + 4, s * S), m(x0 + 4, 0), m(x0, 0)]; let w = 0; q.forEach((p, j) => { const r = q[(j + 1) % 4]; w += p[0] * r[1] - r[0] * p[1] }); const Z = [top - 6, top - 6, top + rh - 6, top + rh - 6]; put(slab(P(w > 0 ? q : [...q].reverse()), w > 0 ? Z : [...Z].reverse(), 5.5, M.trim)) }
    if (!dmg) { const q = m(a0, -4), r = m(a1, 4); B(Math.min(q[0], r[0]), Math.min(q[1], r[1]), top + rh + 3, Math.max(q[0], r[0]), Math.max(q[1], r[1]), top + rh + 9, M.trim) }
    for (const s of [-1, 1]) {
      if (!end(s)) continue; if (dmg && (long ? !!corner[0] : !!corner[1]) === s > 0) continue
      const x0 = s < 0 ? -A : A - t, x1 = x0 + t, v = (x: number, y: number, z: number): V3 => { const c = m(x, y); return [X + c[0], Y + c[1], z] }, g = (a: V3, b: V3, c: V3, sh: string) => ({ p: (long ? [a, c, b] : [a, b, c]) as [V3, V3, V3], sh, t: [0, 0, 0, .25, .25, 0, 0, 0, 0] }), T = (x: number) => [v(x, -S, top), v(x, S, top), v(x, 0, top + rh)], p = T(x0), q = T(x1)
      put(new Brush([g(p[0], p[2], p[1], M.out), g(q[0], q[1], q[2], M.out), g(p[0], p[1], q[1], CAULK), g(p[0], q[0], q[2], CAULK), g(q[1], p[1], p[2], CAULK)]))
      if (rh > 90 && !u.pre) { const sd = long ? (s > 0 ? 1 : 3) : (s > 0 ? 2 : 0), zc = top + rh * .3; sb(sd, -15, 15, 0, 1.6, zc - 3, zc + 37, M.trim); const w = sb(sd, -12, 12, 1.6, 2.2, zc, zc + 34, M.shut); if (w) w.fit = [24, 34] }
    }
    chimney(top + rh)
    function chimney(_z: number) { chim(_z) }
  }
  function chimney(z: number) { chim(z) }
  function chim(z: number) { if (!o.d.chimney || u.pre || dmg > 1) return; const x = W * .55, top = N * FLOOR_H; B(x - 16, -12, top - 4, x + 16, 14, z + 34, { side: NW + 'brick@redbrick1', top: M.trim }); B(x - 20, -16, z + 34, x + 20, 18, z + 40, M.trim); for (const e of [-8, 8]) B(x + e - 4, -3, z + 40, x + e + 4, 5, z + 52, { side: NW + 'brick@redbrick1', top: M.trim }) }

  function furnish(f: number, z: number, yb: number) {
    const use = USES[o.d.use ?? 'home'] ?? USES.home, row = use.f[Math.min(f, use.f.length - 1)], xs = [-W + t, ...cuts, W - t], q = R()
    for (let r = 0; r + 1 < xs.length; r++) {
      const x0 = xs[r] + (r ? 4 : 0), x1 = xs[r + 1] - (r + 2 < xs.length ? 4 : 0), y0 = -L + t, y1 = yb, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, kind = row[(u.pre ? row.length - 1 : r) % Math.max(1, row.length)]
      if (o.d.lamps !== false) { const lz = z + FLOOR_H - 26 - (M.beams && f < N - 1 ? 7 : 0); if (!(dmg > 1 && f === N - 1) && u.roof !== 'none' && !(o.d.open && f === N - 1)) { H.props.push({ model: 'light_hangingbulb_on', p: [X + cx, Y + cy, lz], ang: [0, 0, 0], scale: 1, solid: false }); H.lights.push({ p: [X + cx, Y + cy, z + 92], power: Math.min(420, 150 + (x1 - x0 + y1 - y0) * .35), color: '#ffdcae' }) } else for (const e of x1 - x0 > 260 ? [-.25, .25] : [0]) H.lights.push({ p: [X + cx + (x1 - x0) * e, Y + cy, z + 104], power: 190, color: '#d8dce6' }) }
      if (!kind || o.d.furn === false) continue
      const S: [number, number, number][][] = [[], [], [], []]
      for (let s = 0; s < 4; s++) {
        const ext = s === 0 || (s === 2 && !stair) || (s === 1 && r + 2 === xs.length) || (s === 3 && r === 0); if (s === 2 && stair) continue
        const lo = s % 2 ? y0 : x0, hi = s % 2 ? y1 : x1; if (!ext) { S[s].push([lo, hi, 120]); continue }
        const len = s % 2 ? u.l - 2 * t : u.w, k = bays(lenOf(u, s)), bw = len / k; for (let b = 0; b < k; b++) { const a = Math.max(lo, -len / 2 + b * bw), e = Math.min(hi, -len / 2 + (b + 1) * bw), v = s === u.skip ? 2 : bayOf(o, s, f, b, u.pre); if (e - a < 1) continue; if (Math.max(broken(s, a, len, f), broken(s, e, len, f)) > 0 || v === 3) { S[s].push([a, e, 0]); continue }
          const c = -len / 2 + (b + .5) * bw, hw = v === 0 || v === 5 ? 0 : v === 6 ? 54 : v === 2 ? 32 : v === 4 ? 52 : 30, h = v === 2 || v === 6 ? 0 : v === 4 ? 24 : 37; if (!hw) S[s].push([a, e, 120]); else { if (c - hw > a) S[s].push([a, c - hw, 120]); S[s].push([Math.max(a, c - hw), Math.min(e, c + hw), h]); if (c + hw < e) S[s].push([c + hw, e, 120]) } }
      }
      const inside = (p: V3) => Math.abs(p[2] - z) < 3 && p[0] > X + x0 && p[0] < X + x1 && p[1] > Y + y0 && p[1] < Y + y1, st = H.covers.filter(c => !c.out && inside(c.o)), win = st.filter(c => /stand|crouch/.test(c.cls))
      const room = furnishRoom(kind, { x0: X + x0, y0: Y + y0, x1: X + x1, y1: Y + y1, z, busy: busy.filter(b => b[0] === f).map(b => b.slice(1)), rnd: R, board: M.trim.includes('wood') ? M.trim : BM, stand: st.map(c => ({ p: [c.o[0], c.o[1]], soft: win.length > 2 && win.indexOf(c) % 3 === 2 })), ways: H.nodes.filter(n => !H.fill.has(n) && inside(n)).map(n => [n[0], n[1]]),
        high: (s, a, b) => { const d = s % 2 ? Y : X, q = S[s].filter(v => v[1] > a - d + .5 && v[0] < b - d - .5); return q.length ? Math.min(...q.map(v => v[2])) : 0 } })
      H.props.push(...room.props); H.covers.push(...room.covers); for (const q of room.slabs) put(box(q.b[0], q.b[1], q.b[2], q.b[3], q.b[4], q.b[5], q.sh))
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
  const read = (key: string) => { const n = key.match(/^i-(\d+)-(\d+)$/); if (n) return { g: 'i' + n[1], b: +n[2], f: +n[1], a: '', s: ['İç', 'Inner'], e: '' }; const m = key.match(/^(a?)(\d)-(\d+)-(\d+)([lr]?)$/)!; return { g: m[1] + m[2] + '-' + m[3], b: +m[4], f: +m[3], a: m[1], s: S[+m[2]], e: m[5] } }, R = D.map(d => read(d.key)), all = new Map<string, number[]>()
  for (const r of R) { const l = all.get(r.g) ?? all.set(r.g, []).get(r.g)!; if (!l.includes(r.b)) l.push(r.b) } for (const l of all.values()) l.sort((a, b) => a - b)
  return D.map((d, i) => { const r = R[i], l = all.get(r.g)!, n = l.length > 1 ? ' ' + (l.indexOf(r.b) + 1) : ''; return { ...d, l: [`${r.a ? 'Ek bina, ' + r.s[0].toLocaleLowerCase('tr') : r.s[0]} kapı${n}${r.f ? `, ${r.f}. kat` : ''}${r.e ? r.e === 'l' ? ' sol kanat' : ' sağ kanat' : ''}`, `${r.a ? 'Extension, ' + r.s[1].toLowerCase() : r.s[1]} door${n}${r.f ? `, floor ${r.f}` : ''}${r.e ? r.e === 'l' ? ' left leaf' : ' right leaf' : ''}`] as L } })
}
const rect = (a: V3, b: V3) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]
