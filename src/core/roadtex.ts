/** Every road look of the game, and how its picture lies: along which side the road runs, whether it spans the road once, and which edge is baked in. */
import type { L } from './schema.ts'
export type RG = 'soft' | 'dirt' | 'stone' | 'asphalt' | 'snow' | 'walk'
export interface RoadLook {
  sh: string; l: L; g: RG
  /** the side of the picture that runs along the road */ a: 'u' | 'v'
  /** the picture spans the road once; its length for each width */ fit?: number
  /** or it repeats after so many units */ tile?: number
  /** only half a road is painted: where its outer edge is, 0 or 1 */ half?: 0 | 1
  /** share of the picture at an edge that is grass or snow bank: left out between kerbs */ crop?: number
  /** our own soft-edged material over the picture */ own?: string; surf?: string
}
const S = (sh: string, tr: string, en: string): RoadLook => ({ sh, l: [tr, en], g: 'soft', a: 'v', tile: 256 })
export const ROADS: RoadLook[] = [
  S('normandy/ground/dirt_oldpacked', 'Sıkışmış toprak', 'Packed dirt'), S('normandy/ground/dirt_earthbase', 'Çıplak toprak', 'Bare earth'), S('normandy/ground/a_grass1b', 'Çim', 'Grass'), S('russia/ground/brickrubble1_russia', 'Tuğla moloz', 'Brick rubble'), S('belgium/ground/snow_1024lightfill', 'Kar', 'Snow'), { ...S('normandy/road/asphalt_road01', 'Yumuşak kenarlı asfalt', 'Asphalt with soft edges'), fit: 1, tile: undefined }, S('fe/ground_rock', 'Kaya', 'Rock'), S('fe/ground_stones', 'Taşlı toprak', 'Stony earth'), S('fe/ground_gravel', 'Çakıl', 'Gravel'), S('fe/ground_cobble', 'Eski taş', 'Old stone'),
  { sh: 'normandy/ground/dirt@road_normndy1', l: ['Çimen kenarlı toprak yol', 'Dirt road with grass edges'], g: 'dirt', a: 'v', fit: 1, crop: .16, own: 'fe/road_normandy', surf: 'dirt' },
  { sh: 'normandy/uniques/decal_clampx@dirtroad', l: ['Tekerlek izli köy yolu', 'Country road with ruts'], g: 'dirt', a: 'v', fit: 2, crop: .2, own: 'fe/road_ruts', surf: 'dirt' },
  { sh: 'normandy/ground/dirt_clampx@road_normandyextended', l: ['Bir yanı çimen toprak yol', 'Dirt road, grass on one side'], g: 'dirt', a: 'v', fit: 2, crop: .16, own: 'fe/road_onegrass', surf: 'dirt' },
  { sh: 'normandy/ground/dirt_clampx@road_groundborder', l: ['Çimensiz izli toprak yol', 'Rutted dirt road'], g: 'dirt', a: 'v', fit: 2, crop: .06, own: 'fe/road_plain', surf: 'dirt' },
  { sh: 'normandy/road/decal_clampy@dirtpath', l: ['Kızıl toprak yol', 'Red earth track'], g: 'dirt', a: 'u', fit: 1, crop: .22, own: 'fe/road_red', surf: 'dirt' },
  { sh: 'austria/unique/dirt_clampy@roadrev1', l: ['Koyu toprak yol', 'Dark dirt road'], g: 'dirt', a: 'u', fit: 2, crop: .03, own: 'fe/road_dark', surf: 'dirt' },
  { sh: 'austria/ground/gravel@ausroad', l: ['Geniş dağ yolu', 'Wide mountain road'], g: 'dirt', a: 'u', fit: 1, half: 0, crop: .36, own: 'fe/road_mountain', surf: 'gravel' },
  { sh: 'normandy/ground/gravel@lp_brecourttrans', l: ['Çimen kenarlı çakıl yol', 'Gravel road with grass edges'], g: 'dirt', a: 'u', fit: 2, half: 0, crop: .5, own: 'fe/road_gravelgrass', surf: 'gravel' },
  { sh: 'global_use/gravel@unpavedroad1_flat', l: ['İnce çakıl', 'Fine gravel'], g: 'dirt', a: 'v', tile: 128, own: 'fe/road_gravel', surf: 'gravel' },
  { sh: 'global_use/gravel@unpavedroad1_base', l: ['Toprak kenarlı çakıl', 'Gravel with earth edges'], g: 'dirt', a: 'v', fit: 1, half: 0, crop: .25, own: 'fe/road_gravelearth', surf: 'gravel' },
  { sh: 'russia/decals/decal@path', l: ['Taşlı patika', 'Stony path'], g: 'dirt', a: 'v', fit: 1, crop: .3, own: 'fe/road_path', surf: 'dirt' },
  { sh: 'normandy/floors/rock@cobbl_patrn1a', l: ['Kemer desenli parke taşı', 'Cobbles in arcs'], g: 'stone', a: 'v', tile: 151 },
  { sh: 'normandy/road/brick@cobbleroad_clean', l: ['Temiz parke taşı', 'Clean cobbles'], g: 'stone', a: 'v', tile: 256 }, { sh: 'normandy/road/brick@cobbleroad_dusty', l: ['Tozlu parke taşı', 'Dusty cobbles'], g: 'stone', a: 'v', tile: 256 }, { sh: 'normandy/road/brick@cobbleroad_2dusty', l: ['Çok tozlu parke taşı', 'Very dusty cobbles'], g: 'stone', a: 'v', tile: 256 },
  { sh: 'normandy/floors/rock@fresh_cobble', l: ['Kırmızı iri taş', 'Large red stones'], g: 'stone', a: 'v', tile: 132 }, { sh: 'austria/floors/brick@manor_cobblestone', l: ['Kahverengi parke', 'Brown cobbles'], g: 'stone', a: 'v', tile: 128 }, { sh: 'normandy/floors/rock@oldrock', l: ['Çapraz taş döşeme', 'Diagonal stone slabs'], g: 'stone', a: 'v', tile: 128 },
  { sh: 'normandy/floors/concrete@grayconc1', l: ['Beton', 'Concrete'], g: 'stone', a: 'v', tile: 256 }, { sh: 'normandy/floors/wood@barnboard1', l: ['Tahta (enine)', 'Boards laid across'], g: 'stone', a: 'u', tile: 128 },
  { sh: 'normandy/road/asphalt@road01', l: ['Asfalt', 'Asphalt'], g: 'asphalt', a: 'v', fit: 1 }, { sh: 'normandy/road/asphalt@striperoad01', l: ['Asfalt (koyu izli)', 'Asphalt with dark tracks'], g: 'asphalt', a: 'v', fit: 1 },
  { sh: 'austria/road/asphalt_clampx@afroad_base', l: ['Çatlak asfalt', 'Cracked asphalt'], g: 'asphalt', a: 'v', fit: 1, crop: .1, own: 'fe/road_cracked', surf: 'asphalt' }, { sh: 'austria/road/asphalt_clampx@afroad_dirt', l: ['Toprak kenarlı asfalt', 'Asphalt with earth edges'], g: 'asphalt', a: 'v', fit: 1, crop: .12, own: 'fe/road_asphdirt', surf: 'asphalt' },
  { sh: 'austria/road/asphalt_clampx@afroad_grass', l: ['Çimen kenarlı asfalt', 'Asphalt with grass edges'], g: 'asphalt', a: 'v', fit: 1, crop: .12, own: 'fe/road_asphgrass', surf: 'asphalt' }, { sh: 'austria/road/asphalt_clampx@afroad_grassdirt', l: ['Bir yanı çimen asfalt', 'Asphalt, grass on one side'], g: 'asphalt', a: 'v', fit: 1, crop: .12, own: 'fe/road_asphboth', surf: 'asphalt' },
  { sh: 'belgium/ground/snow@1024lightfill_road', l: ['Karlı yol', 'Snowy road'], g: 'snow', a: 'u', fit: 1, crop: .1, own: 'fe/road_snow', surf: 'snow' }, { sh: 'belgium/ground/snow@road', l: ['Kar yığını kenarlı yol', 'Road between snow banks'], g: 'snow', a: 'u', fit: 1, crop: .16, own: 'fe/road_snowbank', surf: 'snow' }, { sh: 'belgium/ground/decal@1024alpharoad', l: ['Yumuşak kenarlı kar yolu', 'Snow road with soft edges'], g: 'snow', a: 'u', fit: 1, crop: .12, own: 'fe/road_snowsoft', surf: 'snow' },
  { sh: 'belgium/floors/brick_clampy@cobblestonesnow', l: ['Karlı parke taşı', 'Cobbles with snow'], g: 'snow', a: 'u', fit: 1, half: 1, crop: .08 }, { sh: 'belgium/ground/snow@footpath_solid', l: ['Ezilmiş kar', 'Trodden snow'], g: 'snow', a: 'v', tile: 128, own: 'fe/road_trodden', surf: 'snow' }, { sh: 'belgium/decals/decal@lightfootpath', l: ['Kar patikası', 'Path in the snow'], g: 'snow', a: 'v', fit: 1, crop: .3, own: 'fe/road_snowpath', surf: 'snow' },
]
export const ROADG: [RG, L][] = [['dirt', ['Toprak ve çakıl', 'Earth and gravel']], ['stone', ['Taş ve parke', 'Stone and cobbles']], ['asphalt', ['Asfalt', 'Asphalt']], ['snow', ['Karlı', 'Snow']], ['soft', ['Zemine karışan', 'Blends into the ground']]]
export const KERB = 'normandy/floors/concrete@oldwrn1_curb'
/** what a pavement can be laid with */
export const WALKS: RoadLook[] = [
  { sh: KERB, l: ['Eski beton', 'Old concrete'], g: 'walk', a: 'u', fit: 1.6, half: 1 }, { sh: 'global_use/concrete@sidewalk', l: ['Büyük plaka', 'Large slabs'], g: 'walk', a: 'v', tile: 128 }, { sh: 'global_use/concrete@sidewalk_base', l: ['Açık beton', 'Light concrete'], g: 'walk', a: 'v', tile: 128 },
  { sh: 'global_use/concrete@sidewalk_moss', l: ['Yosunlu plaka', 'Mossy slabs'], g: 'walk', a: 'v', fit: 1 }, { sh: 'global_use/concrete@sidewalk_trimmoss', l: ['Dışı çimenli', 'Grass on the outside'], g: 'walk', a: 'u', fit: 2, half: 0 }, { sh: 'normandy/floors/rock@cobbl_patrn1a', l: ['Parke taşı', 'Cobbles'], g: 'walk', a: 'v', tile: 151 }, { sh: 'normandy/floors/rock@oldrock', l: ['Çapraz taş', 'Diagonal stone'], g: 'walk', a: 'v', tile: 128 }, { sh: 'belgium/ground/snow@sidewalk_snow', l: ['Karlı', 'Snowy'], g: 'walk', a: 'v', fit: 1 },
  { sh: 'normandy/floors/rock@fresh_cobble', l: ['Kırmızı iri taş', 'Large red stones'], g: 'walk', a: 'v', tile: 132 }, { sh: 'germany/floors/rock@damwalkway1', l: ['Ortası taş döşeli', 'Stones along the middle'], g: 'walk', a: 'v', fit: 1 }, { sh: 'austria/floors/brick@manor_cobblestone', l: ['Kahverengi parke', 'Brown cobbles'], g: 'walk', a: 'v', tile: 128 },
  { sh: 'normandy/floors/rock@stonework_plaza1', l: ['Yelpaze taş', 'Stone fans'], g: 'walk', a: 'v', tile: 128 }, { sh: 'austria/floors/rock@floor_granite1', l: ['Granit karo', 'Granite tiles'], g: 'walk', a: 'v', tile: 128 }, { sh: 'normandy/floors/concrete@grayconc1', l: ['Düz beton', 'Plain concrete'], g: 'walk', a: 'v', tile: 256 },
  { sh: 'global_use/gravel@unpavedroad1_flat', l: ['Çakıl', 'Gravel'], g: 'walk', a: 'v', tile: 128 }, { sh: 'normandy/floors/wood@barnboard1', l: ['Tahta', 'Boards'], g: 'walk', a: 'u', tile: 128 },
]
/** the material of the picture with a soft edge, by its own name */
export const OWNROAD: Record<string, RoadLook> = Object.fromEntries(ROADS.filter(q => q.own).map(q => [q.own!, q]))
const BY = new Map(ROADS.map(q => [q.sh.toLowerCase(), q]))
/** any picture can be a road; the names of the game tell how an unknown one lies */
export function roadLook(sh: string, turn = false): RoadLook {
  const n = sh.toLowerCase(), k = BY.get(n), q: RoadLook = k ?? { sh, l: [sh, sh], g: 'stone', a: /clampy@/.test(n) ? 'u' : 'v', ...(/clamp[xy]@/.test(n) ? { fit: 1 } : { tile: 256 }) }
  return turn ? { ...q, a: q.a === 'u' ? 'v' : 'u' } : q
}
/** place in the picture: s units along the road, c from -1 (left edge) to 1, W the width; between kerbs the baked edge is left out */
export function roadUV(q: RoadLook, s: number, c: number, W: number, kerb = false): [number, number] {
  let a: number, l: number
  if (q.fit) { const m = kerb ? q.crop ?? 0 : 0, t = Math.min(1, Math.abs(c)); a = q.half === undefined ? m + (1 - 2 * m) * (Math.max(-1, Math.min(1, c)) + 1) / 2 : q.half ? t * (1 - m) : m + (1 - m) * (1 - t); a = .004 + a * .992; l = s / ((q.half === undefined ? W : W / 2) * q.fit) } else { a = c * W / 2 / q.tile!; l = s / q.tile! }
  return q.a === 'u' ? [l, a] : [a, l]
}
/** the same for a pavement: c from 0 at the kerb to 1 at the outer side */
export function walkUV(q: RoadLook, s: number, c: number, W: number): [number, number] {
  if (q.sh === KERB) return [s / (W * 1.6), .13 + c * .86]
  if (!q.fit) return q.a === 'u' ? [s / q.tile!, c * W / q.tile!] : [c * W / q.tile!, s / q.tile!]
  const a = .004 + .992 * (q.half === 0 ? 1 - c : c), l = s / (W * q.fit); return q.a === 'u' ? [l, a] : [a, l]
}
