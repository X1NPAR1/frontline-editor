/** Buildings of every country: windows in the size and with the frames the missions of that country use, dressed fronts and rooms.
 *  A house without `wst` and `rich` stays the plain one of the earlier versions. */
import type { Finish } from './finish.ts'
import type { L, Obj } from './schema.ts'

const NW = 'normandy/windows/', FW = 'industrial/glass_nosight@fwindow', BEAM = 'normandy/trim/wood@trim_beam1', STONE = 'normandy/trim/rock@windowborder_7', TAN = 'normandy/trim/rock@exteriortrim_tan1', CON = 'normandy/floors/concrete@grayconc1', BRK = 'normandy/trim/brick@bricktrim2_altworn', DARK = 'normandy/trim/wood@molding_drk1', PIPE = 'industrial/metal@sewerpipe_lead2'
export interface WinKind { l: L; /** half the width, lower and upper edge above the floor */ hw: number; lo: number; hi: number; /** the pane of a closed one, see PANES */ pane: string; leaf?: string; head: 'stone' | 'cornice' | 'brick' | 'carved' | 'beam' | 'steel'; trim: string }
export const WINKINDS: Record<string, WinKind> = {
  ru_flat: { l: ['Sovyet apartmanı', 'Soviet flats'], hw: 32, lo: 30, hi: 116, pane: 'oldbroken', head: 'stone', trim: CON },
  ru_civic: { l: ['Sovyet resmî binası', 'Soviet public building'], hw: 36, lo: 28, hi: 112, pane: 'steel', head: 'cornice', trim: TAN },
  ru_factory: { l: ['Sovyet fabrikası, çelik çerçeve', 'Soviet factory, steel frame'], hw: 42, lo: 34, hi: 118, pane: 'steelbroken', head: 'steel', trim: CON },
  ru_izba: { l: ['İzba, oymalı çerçeve', 'Izba, carved frame'], hw: 20, lo: 38, hi: 98, pane: 'frost', leaf: 'blue', head: 'carved', trim: 'normandy/trim/wood@trim_strip2' },
  us_farm: { l: ['Normandiya evi, kahverengi panjur', 'Normandy house, brown shutters'], hw: 24, lo: 34, hi: 106, pane: 'curtain', leaf: 'brown', head: 'beam', trim: BEAM },
  us_town: { l: ['Normandiya kasabası, yeşil panjur', 'Normandy town, green shutters'], hw: 24, lo: 30, hi: 110, pane: 'curtain', leaf: 'dkgreen', head: 'stone', trim: STONE },
  uk_house: { l: ['İngiliz bölgesi, beyaz ızgaralı panjur', 'British sector, white slatted shutters'], hw: 28, lo: 26, hi: 114, pane: 'curtain', leaf: 'white', head: 'brick', trim: BRK },
  uk_sash: { l: ['Sürgülü ahşap pencere', 'Wooden sash window'], hw: 26, lo: 32, hi: 110, pane: 'wood', head: 'brick', trim: BRK },
  uk_dam: { l: ['Yüksek dar pencere', 'Tall narrow window'], hw: 26, lo: 24, hi: 114, pane: 'dark', head: 'cornice', trim: 'germany/trim/rock@dam_trim2' },
  de_house: { l: ['Alman evi, mavi gri panjur', 'German house, blue grey shutters'], hw: 26, lo: 32, hi: 114, pane: 'dark', leaf: 'blue', head: 'stone', trim: STONE },
  de_camp: { l: ['Kışla, dört camlı', 'Barracks, four panes'], hw: 30, lo: 40, hi: 104, pane: 'square', leaf: 'old', head: 'beam', trim: BEAM },
}
type Fam = 'city' | 'brick' | 'works' | 'wood' | 'plaster'
/** what goes with a wall: window, kind of front, papers and boards of the rooms */
interface Dress { win: string; fam: Fam; inn: string[]; /** boards along the foot of the walls */ skirt?: string; crown?: string; curtain?: boolean }
const PB = 'normandy/walls/plaster@', PV = 'russia/pavlov/plaster@', DK = 'denmark/walls/plaster@', PP = 'normandy/walls/paper@', BOARD = 'normandy/floors/wood@barnboard1', INSET = 'reichstag/wood@inset_panel', MID = 'austria/trim/plaster@chateauwall_midtrim'
const DRESS: Record<string, Dress> = {
  stone: { win: 'us_farm', fam: 'plaster', inn: [PP + 'fleur_wcoldpapr1', PB + 'basewall_common2', PP + 'strip_wcoldpapr1tan'], skirt: BOARD, curtain: true }, village: { win: 'us_farm', fam: 'plaster', inn: [PB + 'basewall_common2d', PP + 'strip_oldpapr1tan'], skirt: BOARD, curtain: true },
  white: { win: 'us_town', fam: 'plaster', inn: [PP + 'fleur_wcoldpapr2', PP + 'strip_wcoldpapr1tan', PB + 'basewall_common2'], skirt: BOARD, curtain: true }, brick: { win: 'us_town', fam: 'brick', inn: [PP + 'strip_wcoldpapr1tan', PP + 'fleur_wcoldpapr1', PB + 'basewall_common2'], skirt: BOARD, curtain: true },
  redbrick: { win: 'us_town', fam: 'brick', inn: [PB + 'basewall_peach2', PP + 'strip_oldpapr1tan'], skirt: BOARD, curtain: true }, wood: { win: 'de_camp', fam: 'wood', inn: [BOARD] },
  churchbrick: { win: 'uk_house', fam: 'brick', inn: [DK + 'wallpaper2', PP + 'strip_wcoldpapr1tan', PB + 'basewall_peach2'], skirt: BOARD, crown: MID, curtain: true }, brick2: { win: 'uk_sash', fam: 'brick', inn: [PB + 'wall3_base2', PB + 'basewall_common2'], skirt: BOARD },
  tudor: { win: 'uk_sash', fam: 'plaster', inn: [PB + 'tudorwall1e', PB + 'basewall_common2'], curtain: true }, dam: { win: 'uk_dam', fam: 'city', inn: ['austria/walls/plaster@chatea_brwallflat', 'austria/walls/plaster@chateauwall_flat'], crown: MID }, barracks: { win: 'de_camp', fam: 'wood', inn: [BOARD] }, hut: { win: 'de_camp', fam: 'wood', inn: ['austria/walls/wood@barracksext_siding2slat'] },
  chateau: { win: 'uk_dam', fam: 'city', inn: ['austria/walls/plaster@chateauwall_flat', 'austria/walls/paper@wallpaper_goldchateau'], skirt: INSET, crown: MID, curtain: true },
  stalinbrick: { win: 'ru_flat', fam: 'brick', inn: [PV + 'pavlov_int2fsml', PV + 'weatheredwall_yellow', PV + 'pavlov_int1fsml'] }, stalin: { win: 'ru_civic', fam: 'city', inn: [DK + 'hotelwall_general', PV + 'pavlov_int1fsml', PV + 'weatheredwall_yellow'], skirt: INSET, crown: DARK },
  shack: { win: 'ru_izba', fam: 'wood', inn: ['russia/walls/wood@shackwall1wtorn', BOARD] }, redfactory: { win: 'ru_factory', fam: 'works', inn: ['normandy/walls/brick@red1_wtorn1'] }, berlin: { win: 'ru_flat', fam: 'city', inn: [DK + 'wallpaper2', DK + 'hotelwall_general', PB + 'orng_plstrwtwsh'], skirt: INSET, crown: DARK },
}
export const dressOf = (style: string) => DRESS[style]
/** the kind of window a house has; null: the plain opening of the earlier versions */
export function winKind(o: Obj): WinKind | null { const w = o.d.wst; if (!w || o.d.style === 'concrete' || o.d.style === 'field') return null; return WINKINDS[w] ?? WINKINDS[DRESS[o.d.style]?.win ?? 'us_town'] }
/** the opening of a window in a part of a wall `bw` wide */
export function winDim(o: Obj, bw: number): { hw: number; lo: number; hi: number } { const k = winKind(o); return k ? { hw: Math.min(k.hw, Math.floor(bw / 2 - 12)), lo: k.lo, hi: k.hi } : { hw: 22, lo: 38, hi: 102 } }
/** the choices for the panel */
export const WINSTS: [string, L][] = [['auto', ['Binaya uygun', 'As the building needs']], ...Object.entries(WINKINDS).map(([k, w]): [string, L] => [k, w.l]), ['', ['Sade çerçeve', 'Plain frame']]]

/** draws a box on the wall: u along it, v out of it, z above the floor. `crop`: this part of the picture as a whole on the box */
export type Put = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, sh: string, crop?: [number, number, number, number]) => void
/** sill, sides and head on the outside */
export function winTrim(k: WinKind, c: number, hw: number, lo: number, hi: number, put: Put) {
  const T = k.trim, side = (w: number, d: number) => { put(c - hw - w, c - hw, 0, d, lo, hi, T); put(c + hw, c + hw + w, 0, d, lo, hi, T) }, sill = (e: number, d: number, sh = T) => put(c - hw - e, c + hw + e, 0, d, lo - 5, lo, sh)
  switch (k.head) {
    case 'stone': sill(6, 4); side(5, 1.4); put(c - hw - 9, c + hw + 9, 0, 2, hi, hi + 9, T); put(c - 5, c + 5, 0, 3.4, hi - 1, hi + 11, T); break
    case 'cornice': sill(8, 5); for (const e of [-1, 1]) put(c + e * (hw + 2) - 4, c + e * (hw + 2) + 4, 0, 3.4, lo - 11, lo - 5, T); side(6, 2); put(c - hw - 6, c + hw + 6, 0, 2.4, hi, hi + 6, T); put(c - hw - 10, c + hw + 10, 0, 6, hi + 6, hi + 10, T); break
    case 'brick': sill(5, 3.4, STONE); put(c - hw - 7, c + hw + 7, 0, 1.2, hi, hi + 11, T); break
    case 'carved': sill(8, 3); side(6, 1.8); put(c - hw - 10, c + hw + 10, 0, 2.4, hi, hi + 4, T); put(c - hw - 3, c + hw + 3, 0, 2, hi + 4, hi + 9, T); put(c - hw / 2, c + hw / 2, 0, 1.6, hi + 9, hi + 14, T); put(c - hw - 3, c + hw + 3, 0, 1.6, lo - 11, lo - 5, T); break
    case 'beam': sill(6, 4); side(4, 1.6); put(c - hw - 12, c + hw + 12, 0, 2.6, hi, hi + 9, T); break
    case 'steel': sill(4, 3); put(c - hw - 8, c + hw + 8, 0, 1.6, hi, hi + 8, T); break
  }
}
export interface Bay { u0: number; u1: number; c: number; /** half of what is open or covered by shutters */ clear: number; hw: number; lo: number; hi: number; open: boolean; first: boolean; last: boolean; f: number; top: boolean; /** ends of the wall that go round a corner */ side: number; key: string; wall: string; trim: string; door: boolean; sill: boolean; roof: boolean; pipe: boolean; kind: WinKind | null; /** a storey with a wall of its own is dressed like that wall */ fam?: 'brick' | 'wood' | 'plaster' }
/** the front of a part of a wall, on one floor `H` high */
export function front(o: Obj, b: Bay, H: number, put: Put) {
  const D0 = DRESS[o.d.style]; if (!D0) return; const D = b.fam ? { ...D0, fam: b.fam as Fam } : D0; const z0 = b.f ? 0 : 15, z1 = b.top && b.roof ? H - 8 : H - 7, free = b.c - b.clear - b.u0, pier = (w: number, d: number, sh: string, cap = '') => { if (b.first || free < w / 2 + 3) return; put(b.u0 - w / 2, b.u0 + w / 2, 0, d, z0, z1, sh); if (cap) { put(b.u0 - w / 2 - 2, b.u0 + w / 2 + 2, 0, d + 1.6, z1 - 6, z1, cap); if (!b.f) put(b.u0 - w / 2 - 2, b.u0 + w / 2 + 2, 0, d + 1.6, z0, z0 + 7, cap) } }
  const band = (lo: number, hi: number, d: number, sh: string) => { if (b.open && !(b.lo >= hi || b.hi <= lo)) { put(b.u0, b.c - b.hw - 1, 0, d, lo, hi, sh); put(b.c + b.hw + 1, b.u1, 0, d, lo, hi, sh) } else put(b.u0, b.u1, 0, d, lo, hi, sh) }
  if (D.fam === 'city') { pier(12, 2.4, TAN, TAN); if (b.top && b.roof) { put(b.u0, b.u1, 0, 3, H - 14, H - 8, 'global_use/concrete@fancy_trim1'); put(b.u0, b.u1, 0, 6, H - 8, H - 3, TAN) } else if (!b.top) put(b.u0, b.u1, 0, 3.6, H - 5, H - 1, TAN) }
  if (D.fam === 'brick') { const ru = o.d.style === 'stalinbrick', T = ru ? CON : BRK; if (b.kind && !b.door) band(b.lo - 5, b.lo - .5, 1.6, ru ? CON : STONE); if (ru) { pier(14, 2.2, CON); if (b.top && b.roof) put(b.u0, b.u1, 0, 5, H - 8, H - 2, CON) } else if (b.top && b.roof) for (let i = 0, n = Math.round((b.u1 - b.u0) / 28), w = (b.u1 - b.u0) / n; i < n; i++) put(b.u0 + w * (i + .25), b.u0 + w * (i + .75), 0, 2.4, H - 13, H - 8, T) }
  if (D.fam === 'works') { pier(16, 4, b.wall, CON); if (b.top && b.roof) put(b.u0, b.u1, 0, 3, H - 14, H - 8, BRK) }
  if (D.fam === 'wood') { pier(6, 1.6, BEAM); if (b.top && b.roof) put(b.u0, b.u1, 0, 2, H - 13, H - 8, BEAM) }
  if (D.fam === 'plaster' && !b.first && free > 8 && b.top && b.roof) put(b.u0 - 4, b.u0 + 4, 0, 9, H - 14, H - 8, BEAM) // ends of the roof beams
  if (b.pipe && b.u1 - 30 > b.c + b.clear + 4) { const u = b.u1 - 26; put(u - 2.5, u + 2.5, 2.4, 7.4, b.f ? 0 : 4, H, PIPE); put(u - 4, u + 4, 0, 8.4, H * .55, H * .55 + 3, PIPE); if (!b.f) put(u - 2.5, u + 2.5, 5, 13, 0, 6, PIPE) }
  if (b.door && b.f === 0) { const w = b.hw + 16; if (D.fam === 'city') { for (const e of [-1, 1]) put(b.c + e * (b.hw + 11) - 5, b.c + e * (b.hw + 11) + 5, 0, 4, 0, 106, TAN); put(b.c - w - 4, b.c + w + 4, 0, 7, 106, 114, TAN); put(b.c - w - 8, b.c + w + 8, 0, 11, 114, 118, TAN) } else { const T = D.fam === 'works' ? CON : BEAM; put(b.c - w, b.c + w, 0, 26, 113, 116, T); for (const e of [-1, 1]) { put(b.c + e * (w - 5) - 2, b.c + e * (w - 5) + 2, 0, 20, 109, 113, T); put(b.c + e * (w - 5) - 2, b.c + e * (w - 5) + 2, 0, 3, 94, 109, T) } } }
}
/** the same wall seen from the room; v counts from the inner face into the room */
export function room(o: Obj, b: Bay, a: number, e: number, H: number, put: Put, curtain = true) {
  const D = DRESS[o.d.style]; if (!D) return; const cut = (lo: number, hi: number, d: number, sh: string, crop?: boolean) => { const S = b.open && b.lo < hi && b.hi > lo ? [[a, b.c - b.hw - (b.door ? 6 : 1)], [b.c + b.hw + (b.door ? 6 : 1), e]] : [[a, e]]; for (const [x, y] of S) if (y - x > 2) put(x, y, 0, d, lo, hi, sh, crop ? [0, Math.max(1, Math.round((y - x) / 34)) / 2, 0, 1] : undefined) }
  if (D.skirt) { const h = Math.min(32, b.open && !b.door ? Math.max(24, b.lo - 3) : 32); cut(6, h, .8, D.skirt, D.skirt === INSET); cut(h, h + 2.5, 1.6, DARK) }
  if (D.crown) put(a, e, 0, 2.4, H - 16, H - 10, D.crown)
  if (b.open && !b.door && b.kind) { if (b.lo > 20) put(b.c - b.hw - 4, b.c + b.hw + 4, 0, 4, b.lo - 2.5, b.lo, D.fam === 'city' ? TAN : BEAM); if (D.curtain && curtain) { const w = Math.min(14, b.hw * .5); put(b.c - b.hw - 5, b.c - b.hw - 5 + w, .6, 1.4, b.lo + 2, b.hi + 5, 'normandy/windows/cloth_blend@curtains2', [.02, .4, 0, 1]); put(b.c + b.hw + 5 - w, b.c + b.hw + 5, .6, 1.4, b.lo + 2, b.hi + 5, 'normandy/windows/cloth_blend@curtains2', [.6, .98, 0, 1]); put(b.c - b.hw - 9, b.c + b.hw + 9, .4, 1.8, b.hi + 4.5, b.hi + 6.5, DARK) } }
}
/** a wall of a room with its panelling and cornice, between x0 and x1; `top` is the height of the ceiling */
export function roomFin(b: Bay, F: Finish, x0: number, x1: number, top: number, put: Put, curtain = true) {
  const cut = (lo: number, hi: number, d: number, sh: string, fit?: number) => { const e = b.door ? 6 : 1, S = b.open && b.lo < hi && b.hi > lo ? [[x0, Math.min(x1, b.c - b.hw - e)], [Math.max(x0, b.c + b.hw + e), x1]] : [[x0, x1]]; for (const [x, y] of S) if (y - x > 2) put(x, y, 0, d, lo, hi, sh, fit ? [0, Math.max(.25, Math.round((y - x) / fit * 4) / 4), 0, 1] : undefined) }
  if (F.dado) { const h = Math.min(F.dh ?? 30, b.open && !b.door && b.lo > 22 && b.lo < 60 ? b.lo - 3 : 99); cut(6, h, .8, F.dado, F.fit); cut(h, h + 2.5, 1.6, F.rail!) }
  if (F.crown) put(x0, x1, 0, 3, top - 7, top, F.crown, [0, Math.max(1, Math.round((x1 - x0) / 32)), 0, 1])
  if (b.open && !b.door && b.kind && b.c > x0 && b.c < x1) {
    if (b.lo > 20) put(b.c - b.hw - 4, b.c + b.hw + 4, 0, 4, b.lo - 2.5, b.lo, F.rail ?? BEAM)
    if (F.curtain && curtain) { const w = Math.min(14, b.hw * .5), C = 'normandy/windows/cloth_blend@curtains2'; put(b.c - b.hw - 5, b.c - b.hw - 5 + w, 2.6, 3.4, b.lo + 2, b.hi + 5, C, [.02, .4, 0, 1]); put(b.c + b.hw + 5 - w, b.c + b.hw + 5, 2.6, 3.4, b.lo + 2, b.hi + 5, C, [.6, .98, 0, 1]); put(b.c - b.hw - 9, b.c + b.hw + 9, 2.4, 3.8, b.hi + 4.5, b.hi + 6.5, DARK) }
  }
}
/** boards round a window on the inside */
export function casing(c: number, hw: number, lo: number, hi: number, put: Put, sh: string) { put(c - hw - 4.5, c - hw, 0, 1.8, lo, hi, sh); put(c + hw, c + hw + 4.5, 0, 1.8, lo, hi, sh); put(c - hw - 6, c + hw + 6, 0, 2.3, hi, hi + 5, sh); put(c - hw - 6, c + hw + 6, 0, 4.4, lo - 2.5, lo, sh) }
