/** Buildings of the ready maps. Every map has a family of its own: walls, roofs, windows and trades that belong to that place.
 *  A shape says what a building is for and how it is cut; a look says what it is made of. Both are only settings of the house generator,
 *  so every one of them can be opened in the workshop, has rooms with furniture and can be changed. */
import { KITS, bays } from './house.ts'
import { TIMBER } from './skin.ts'
import type { L } from './schema.ts'

type D = Record<string, any>
interface Look { /** walls of the ground floor and what stands inside */ s: string; up?: string; gable?: string; roof?: string; win: string; pitch?: number; hip?: boolean; bare?: boolean }
interface Shape { l: L; fl: number; use: string[]; roof: string; /** most it takes of the place, wide and deep */ w: number; l0: number; d?: (n: number, w: number, l: number) => D }

const SH = 'normandy/roof/wood@shingles', SL = 'normandy/roof/rock@slate_shingles1', BLUE = 'germany/roof/rock@slate_shinglesblue', TILE = 'normandy/roof/brick@tileroof1', PAN = 'normandy/roof/plaster@rooftile2', TIN = 'normandy/roof/metal@tinroof_desat', SNOW = 'belgium/roofs/snow@rooftop_tt2', SNOW1 = 'belgium/roofs/snow@rooftop_tt1', GER = 'germany/roof/rock@slateroof1'
const BOARDS = 'russia/walls/wood@shackwall1wtorn', SIDING = 'austria/walls/wood@siding_camp', of = (k: string) => KITS[k].out
/** windows of a shop in the whole front, the door in the middle */
const front = (n: number, k = 4): D => { const b: D = {}, m = n >> 1; for (let i = 0; i < n; i++) b[`0-0-${i}`] = i === m ? 2 : k; return { bays: b } }
const gates = (n: number, at: number[]): D => ({ bays: Object.fromEntries(at.filter(i => i < n).map(i => [`0-0-${i}`, 6])) })
const wing = (side: number, w: number, l: number, fl: number, roof: string) => ({ side, w: Math.max(160, Math.round(w / 16) * 16), l: Math.max(160, Math.round(l / 16) * 16), fl, roof })

const SHAPES: Record<string, Shape> = {
  cottage: { l: ['Küçük ev', 'Cottage'], fl: 1, use: ['home', 'family'], roof: 'gable', w: 416, l0: 304, d: () => ({ rooms: 1, pitch: 1.1 }) },
  narrow: { l: ['Dar yüksek ev', 'Tall narrow house'], fl: 3, use: ['family', 'home'], roof: 'gable', w: 336, l0: 368, d: () => ({ rooms: 1, pitch: 1.15 }) },
  house: { l: ['İki katlı ev', 'Two-storey house'], fl: 2, use: ['family', 'home', 'manor'], roof: 'gable', w: 544, l0: 368, d: () => ({ rooms: 2 }) },
  winged: { l: ['Yan kanatlı ev', 'House with a wing'], fl: 2, use: ['family', 'manor'], roof: 'gable', w: 448, l0: 352, d: (_n, w) => ({ rooms: 2, annex: wing(1, Math.min(256, w - 448), 256, 1, 'gable') }) },
  backhouse: { l: ['Arka odalı ev', 'House with a back room'], fl: 2, use: ['family', 'home'], roof: 'gable', w: 416, l0: 320, d: (_n, _w, l) => ({ rooms: 1, annex: wing(2, 256, Math.min(224, l - 320), 1, 'shed') }) },
  farm: { l: ['Çiftlik evi', 'Farmhouse'], fl: 2, use: ['family'], roof: 'gable', w: 560, l0: 352, d: (_n, _w, l) => ({ rooms: 2, annex: wing(2, 320, Math.min(288, l - 352), 1, 'gable') }) },
  shop: { l: ['Dükkân', 'Shop'], fl: 2, use: ['shop', 'post'], roof: 'gable', w: 480, l0: 352, d: n => ({ rooms: 1, ...front(n) }) },
  corner: { l: ['Üç katlı dükkân', 'Three-storey shop'], fl: 3, use: ['shop', 'bar', 'restaurant'], roof: 'hip', w: 512, l0: 384, d: n => ({ rooms: 1, fh0: 152, ...front(n) }) },
  cafe: { l: ['Kafe', 'Café'], fl: 2, use: ['cafe', 'bar'], roof: 'hip', w: 512, l0: 352, d: n => ({ rooms: 1, ...front(n) }) },
  inn: { l: ['Han', 'Inn'], fl: 3, use: ['hotel'], roof: 'hip', w: 704, l0: 416, d: () => ({ rooms: 2, fh0: 160 }) },
  hall: { l: ['Resmî bina', 'Public building'], fl: 2, use: ['townhall', 'post', 'library', 'clinic', 'police'], roof: 'hip', w: 640, l0: 400, d: () => ({ rooms: 2, fh0: 168 }) },
  row: { l: ['Sıra ev', 'Terraced house'], fl: 2, use: ['family', 'home', 'office'], roof: 'gable', w: 704, l0: 320, d: () => ({ rooms: 3 }) },
  tallrow: { l: ['Üç katlı sıra ev', 'Tall terraced house'], fl: 3, use: ['family', 'office'], roof: 'gable', w: 640, l0: 336, d: () => ({ rooms: 2 }) },
  school: { l: ['Okul', 'School'], fl: 2, use: ['school'], roof: 'hip', w: 704, l0: 416, d: () => ({ rooms: 2, fh0: 152 }) },
  barn: { l: ['Ahır', 'Barn'], fl: 1, use: ['barn'], roof: 'gable', w: 640, l0: 400, d: n => ({ rooms: 1, open: true, fh0: 168, chimney: false, shutters: false, ...gates(n, [n >> 1]) }) },
  shed: { l: ['Araba deposu', 'Cart shed'], fl: 1, use: ['garage', 'workshop'], roof: 'shed', w: 432, l0: 304, d: n => ({ rooms: 0, chimney: false, shutters: false, ...gates(n, [0, 2]) }) },
  hut: { l: ['Yatakhane', 'Sleeping hut'], fl: 1, use: ['dorm', 'barracks'], roof: 'gable', w: 800, l0: 288, d: () => ({ rooms: 2, shutters: false, pitch: .6 }) },
  depot: { l: ['Depo', 'Depot'], fl: 1, use: ['store'], roof: 'gable', w: 832, l0: 432, d: n => ({ rooms: 1, open: true, fh0: 184, chimney: false, shutters: false, pitch: .55, ...gates(n, [1, n - 2]) }) },
  works: { l: ['Atölye', 'Works hall'], fl: 1, use: ['workshop', 'garage', 'power'], roof: 'gable', w: 896, l0: 576, d: n => ({ rooms: 1, open: true, fh0: 216, chimney: false, shutters: false, pitch: .45, ...gates(n, [n >> 1]) }) },
  flats: { l: ['Apartman', 'Block of flats'], fl: 4, use: ['family', 'home'], roof: 'parapet', w: 640, l0: 416, d: () => ({ rooms: 3, chimney: false, shutters: false }) },
  court: { l: ['Avlulu apartman', 'Block with a back wing'], fl: 3, use: ['family', 'office'], roof: 'parapet', w: 704, l0: 400, d: (_n, _w, l) => ({ rooms: 3, chimney: false, shutters: false, annex: wing(2, 320, Math.min(304, l - 400), 2, 'flat') }) },
  shotflats: { l: ['Vurulmuş apartman', 'Shelled flats'], fl: 3, use: ['home', 'office'], roof: 'none', w: 640, l0: 416, d: n => ({ rooms: 0, rub: 1, burn: 'some', hsmoke: 'light', damage: 3, chimney: false, shutters: false, bays: { '0-0-0': 3, [`0-1-${n - 1}`]: 3, '1-0-1': 3 } }) },
  burnt: { l: ['Yanmış ev', 'Burnt-out house'], fl: 2, use: ['home', 'shop'], roof: 'none', w: 480, l0: 368, d: () => ({ rooms: 1, rub: 1, burn: 'full', hsmoke: 'light', damage: 3, chimney: false, shutters: false, bays: { '0-0-0': 3 } }) },
  ruin: { l: ['Yıkık ev', 'Ruined house'], fl: 2, use: ['home', 'family'], roof: 'none', w: 448, l0: 336, d: () => ({ rooms: 1, rub: 1, burn: 'some', damage: 3, chimney: false, bays: { '0-0-0': 3 } }) },
}
/** what stood on a plot of the first ready maps, and what is built there now. Second shape: every other map */
const PLOT: Record<string, [string, string]> = {
  carride_8: ['house', 'winged'], carride_20: ['narrow', 'narrow'], carride_19: ['cottage', 'narrow'], carride_11: ['inn', 'hall'], carride_23: ['inn', 'inn'], carride_6: ['farm', 'winged'], carride_7: ['shop', 'winged'], carride_9: ['row', 'cottage'], carride_17: ['winged', 'house'],
  pathfinder_1: ['farm', 'farm'], pathfinder_3: ['winged', 'farm'], brecourt_5: ['barn', 'house'], brecourt_7: ['cottage', 'shed'], brecourt_8: ['barn', 'barn'], powcamp_1: ['hut', 'barn'], powcamp_18: ['shed', 'cottage'], powcamp_22: ['hut', 'hut'], powcamp_14: ['hut', 'hut'],
  pegasusnight_1: ['house', 'cafe'], pegasusnight_2: ['backhouse', 'farm'], pegasusnight_3: ['inn', 'row'], pegasusday_1: ['backhouse', 'backhouse'], pegasusday_2: ['narrow', 'cottage'], burnville_1: ['row', 'shop'], burnville_3: ['cottage', 'house'], burnville_7: ['cottage', 'cottage'],
  powcamp_5: ['hall', 'hut'], powcamp_6: ['hut', 'cottage'], powcamp_8: ['hut', 'hut'], powcamp_10: ['hut', 'cottage'], powcamp_11: ['hut', 'hut'], powcamp_12: ['cottage', 'cottage'], powcamp_19: ['barn', 'hut'], powcamp_20: ['depot', 'hut'], powcamp_21: ['hall', 'hut'], powcamp_23: ['hut', 'hut'], powcamp_24: ['cottage', 'hut'],
  school: ['school', 'school'], bank: ['shop', 'row'], ruina: ['ruin', 'burnt'], ruinb: ['ruin', 'ruin'], manor: ['hall', 'backhouse'], broken: ['burnt', 'ruin'],
  tankdrivetown_2: ['narrow', 'shop'], tankdrivetown_6: ['corner', 'backhouse'], tankdrivetown_7: ['tallrow', 'row'], tankdrivetown_10: ['hall', 'corner'], tankdrivetown_12: ['shop', 'narrow'], tankdrivetown_13: ['tallrow', 'inn'], tankdrivetown_14: ['narrow', 'cafe'], tankdrivetown_16: ['row', 'tallrow'], tankdrivetown_18: ['cafe', 'tallrow'], tankdrivetown_20: ['cafe', 'shop'], tankdrivetown_21: ['backhouse', 'corner'],
  redsquare_13: ['flats', 'court'], redsquare_17: ['inn', 'school'], stalingrad_5: ['shotflats', 'shotflats'], stalingrad_1: ['court', 'flats'], trainstation_4: ['court', 'depot'], trainstation_6: ['flats', 'hall'], trainstation_15: ['hall', 'court'], trainstation_16: ['court', 'flats'],
  factory_7: ['works', 'works'], factory_9: ['shotflats', 'burnt'], factory_13: ['shed', 'works'], railyard_1: ['works', 'works'], railyard_8: ['depot', 'depot'], railyard_12: ['shed', 'depot'], railyard_14: ['shed', 'depot'],
}
/** the families. The first look is the common one of the place, the last one the odd house out */
const FAMILY: Record<string, Look[]> = {
  us_tas_kopru: [{ s: 'stone', roof: SH + '1_lrg', win: 'us_farm' }, { s: 'village', up: of('white'), roof: TILE, win: 'us_town' }, { s: 'stone', gable: BOARDS, roof: SL + 'moss', win: 'us_farm', pitch: 1.1 }, { s: 'white', roof: PAN, win: 'us_town' }],
  us_citli_tarlalar: [{ s: 'village', roof: TILE, win: 'us_farm' }, { s: 'stone', up: TIMBER, gable: TIMBER, roof: SH + '2_lrg', win: 'us_farm', pitch: 1.1 }, { s: 'village', gable: SIDING, roof: SH + '3_lrg', win: 'us_farm' }],
  us_kanal_kasabasi: [{ s: 'brick', roof: SL, win: 'us_town', pitch: 1 }, { s: 'white', roof: TILE, win: 'us_town' }, { s: 'redbrick', up: of('white'), roof: PAN, win: 'uk_sash' }, { s: 'dam', up: of('brick'), roof: BLUE, win: 'uk_dam' }, { s: 'brick', up: TIMBER, gable: TIMBER, roof: TILE, win: 'uk_sash' }],
  us_kis_orman_koyu: [{ s: 'stone', up: SIDING, gable: SIDING, roof: SNOW, win: 'uk_sash', pitch: 1.15 }, { s: 'stone', roof: SNOW1, win: 'us_farm' }, { s: 'village', up: TIMBER, gable: TIMBER, roof: SNOW, win: 'us_farm', pitch: 1.1 }],
  us_kis_siper_hatti: [{ s: 'wood', roof: SNOW, win: 'uk_sash', pitch: 1.1, bare: true }, { s: 'stone', up: BOARDS, gable: BOARDS, roof: SNOW, win: 'uk_sash', pitch: 1.15 }],
  us_kis_kasaba: [{ s: 'brick', roof: SNOW1, win: 'us_town', pitch: 1 }, { s: 'dam', up: of('white'), roof: SNOW, win: 'uk_dam' }, { s: 'redbrick', roof: SNOW1, win: 'uk_sash' }, { s: 'brick', up: TIMBER, gable: TIMBER, roof: SNOW, win: 'uk_sash', pitch: 1.1 }],
  ru_nehir_izba: [{ s: 'shack', roof: SH + '3_lrg', win: 'ru_izba', pitch: 1.15 }, { s: 'wood', roof: TIN, win: 'ru_izba', pitch: .9 }],
  ru_yikik_meydan: [{ s: 'stalin', win: 'ru_civic', roof: TIN }, { s: 'stalinbrick', up: of('stalin'), win: 'ru_flat', roof: TIN }, { s: 'berlin', win: 'ru_flat', roof: TIN }],
  ru_fabrika: [{ s: 'redfactory', win: 'ru_factory', roof: TIN }, { s: 'stalinbrick', win: 'ru_flat', roof: TIN }, { s: 'redfactory', up: of('stalin'), win: 'ru_flat', roof: TIN }],
  ru_kis_sehir: [{ s: 'stalinbrick', win: 'ru_flat', roof: SNOW1 }, { s: 'berlin', win: 'ru_civic', roof: SNOW1 }, { s: 'stalin', up: of('stalinbrick'), win: 'ru_flat', roof: SNOW1 }],
  ru_kis_izba: [{ s: 'shack', roof: SNOW, win: 'ru_izba', pitch: 1.2 }, { s: 'wood', roof: SNOW1, win: 'ru_izba', pitch: 1 }],
  ru_kis_gar: [{ s: 'redfactory', win: 'ru_factory', roof: SNOW1 }, { s: 'stalinbrick', win: 'ru_flat', roof: SNOW1 }, { s: 'stalin', win: 'ru_civic', roof: SNOW }],
  uk_celik_kopru: [{ s: 'churchbrick', roof: BLUE, win: 'uk_house' }, { s: 'white', roof: TILE, win: 'uk_house' }, { s: 'churchbrick', up: of('white'), roof: PAN, win: 'uk_house' }],
  uk_liman: [{ s: 'brick2', roof: BLUE, win: 'uk_sash' }, { s: 'dam', up: of('brick2'), roof: GER, win: 'uk_sash' }, { s: 'brick2', up: of('white'), roof: BLUE, win: 'uk_sash', pitch: 1 }, { s: 'churchbrick', up: SIDING, gable: SIDING, roof: GER, win: 'uk_sash' }],
  uk_hava_alani: [{ s: 'barracks', roof: TIN, win: 'de_camp', bare: true }, { s: 'brick2', roof: BLUE, win: 'uk_sash' }],
  uk_golde_malikane: [{ s: 'tudor', roof: SH + '4_lrg', win: 'uk_sash', pitch: 1.15 }, { s: 'dam', up: TIMBER, gable: TIMBER, roof: SL + 'moss', win: 'uk_sash', pitch: 1.1 }],
}
const num = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
export const ownShapes = () => Object.keys(SHAPES)
export const ownPlots = () => Object.keys(PLOT)
/** the building of this map for a plot. `w`, `l`: room along the street and away from it. `k`: the how manieth on this map, so neighbours differ */
export function ownHouse(map: string, plot: string, w: number, l: number, k: number): { l: L; d: D } {
  const maps = Object.keys(FAMILY), F = FAMILY[map], P = PLOT[plot]; if (!F || !P) throw new Error(`no building for ${map} ${plot}`)
  const h = num(map + plot), S = SHAPES[P[maps.indexOf(map) % 2]], look = F[(h + k) % F.length], K = KITS[look.s], g = (v: number) => Math.floor(v / 16) * 16
  const W = g(Math.min(S.w, w)), Lg = g(Math.min(S.l0, l)), x = S.d?.(bays(W), g(w), g(l)) ?? {}, up = look.up && !['works', 'depot'].includes(P[maps.indexOf(map) % 2]) ? look.up : ''
  if (x.annex && (x.annex.side === 1 ? W + x.annex.w > w : Lg + x.annex.l > l)) delete x.annex
  const roof = S.roof === 'hip' && look.pitch ? 'gable' : S.roof, skin: Record<string, string> = {}
  if (up) for (let f = 1; f < S.fl; f++) skin['f' + f] = up
  if (look.gable) skin.gable = look.gable; else if (up) skin.gable = S.fl > 1 ? up : K.out
  return { l: S.l, d: { style: look.s, w: W, l: Lg, fl: S.fl, roof, use: S.use[(h >> 5) % S.use.length], rooms: 1, stairs: S.fl > 1, shutters: !look.bare, chimney: true, damage: 0, rich: 'y', fin: 'y', wglass: 'some', wst: look.win, roofsh: look.roof ?? '', ...(look.pitch ? { pitch: look.pitch } : {}), ...(Object.keys(skin).length ? { skin } : {}), ...x } }
}
/** a church in the stone of the place: a high nave and a tower over the door */
export function ownChurch(map: string): { l: L; d: D } {
  const s: Record<string, string> = { us_tas_kopru: 'stone', us_kanal_kasabasi: 'dam', us_kis_orman_koyu: 'village', ru_kis_izba: 'shack' }, look = FAMILY[map]?.[0], st = s[map] ?? look?.s ?? 'dam'
  return { l: ['Kilise', 'Church'], d: { style: st, w: 432, l: map === 'us_kanal_kasabasi' ? 624 : 704, fl: 1, fh0: 232, roof: 'gable', turn: false, use: 'church', rooms: 0, stairs: false, open: true, pitch: 1.3, shutters: false, chimney: false, damage: 0, rich: 'y', fin: 'y', wglass: 'some', wst: st === 'shack' ? 'ru_izba' : 'uk_dam', roofsh: look?.roof ?? '', annex: { side: 0, w: 208, l: 208, fl: 2, roof: 'hip' } } }
}
