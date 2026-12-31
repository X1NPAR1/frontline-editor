/** Pictures offered first for walls, floors, ceilings and roofs, each with a name one can understand. Only names: the pictures are read from the game of the user. */
import type { L } from './schema.ts'
export type Pic = [sh: string, l: L]
const n = 'normandy/', a = 'austria/', d = 'denmark/', b = 'belgium/', r = 'russia/', G = 'global_use/cloth@'
export const ROOFPICS: Pic[] = [
  [n + 'roof/brick@tileroof1', ['Kırmızı kiremit', 'Red tiles']], [n + 'roof/plaster@rooftile2', ['Kahverengi kiremit', 'Brown tiles']], ['germany/roof/rock@slate_shinglesblue', ['Mavi arduvaz', 'Blue slate']], ['germany/roof/rock@slateroof1', ['Gri arduvaz', 'Grey slate']],
  [n + 'roof/rock@slate_shingles1', ['Koyu arduvaz', 'Dark slate']], [n + 'roof/rock@slate_shingles1moss', ['Yosunlu arduvaz', 'Mossy slate']], [n + 'roof/wood@shingles1', ['Tahta kiremit', 'Wooden shingles']], [n + 'roof/wood@shingles1_lrg', ['İri tahta kiremit', 'Large shingles']],
  [n + 'roof/wood@shingles2_lrg', ['Gri tahta kiremit', 'Grey shingles']], [n + 'roof/wood@shingles3_lrg', ['Eski tahta kiremit', 'Old shingles']], [n + 'roof/metal@tinroof_desat', ['Oluklu sac', 'Corrugated tin']], ['industrial/metal@corrugatedrusty', ['Paslı sac', 'Rusty tin']],
  ['industrial/metal@corrugatedsteel', ['Çelik sac', 'Steel sheet']], [b + 'roofs/concrete@bunker_roof', ['Beton', 'Concrete']], [b + 'roofs/snow@rooftop_tt1', ['Karlı çatı', 'Snow']], [n + 'floors/wood@barnboard1', ['Düz tahta', 'Boards']],
]
export const WALLPICS: Pic[] = [
  [n + 'walls/concrete@dirtywhite_wallbase', ['Beyaz sıva', 'White plaster']], [n + 'walls/plaster@basewall_common2', ['Krem sıva', 'Cream plaster']], [n + 'walls/plaster@basewall_peach2', ['Şeftali sıva', 'Peach plaster']], [n + 'walls/plaster@orng_plstrwtwsh', ['Turuncu sıva', 'Orange plaster']],
  [n + 'walls/plaster@stnplasterwall1drk', ['Koyu sıva', 'Dark plaster']], [n + 'walls/paper@fleur_oldpapr1', ['Çiçekli kâğıt', 'Flowered paper']], [n + 'walls/paper@strip_oldpapr1tan', ['Çizgili kâğıt', 'Striped paper']], [d + 'walls/plaster@wallpaper2', ['Desenli kâğıt', 'Patterned paper']],
  [d + 'walls/plaster@denmarkwallpaper1', ['Yeşil kâğıt', 'Green paper']], [a + 'walls/paper@wallpaper_goldchateau', ['Altın kâğıt', 'Gold paper']], [a + 'walls/plaster@chateauwall_flat', ['Konak duvarı', 'Manor wall']], [d + 'walls/plaster@hotelwall_general', ['Otel duvarı', 'Hotel wall']],
  [a + 'walls/wood@barracksext_siding2slat', ['Açık tahta', 'Light boards']], [r + 'walls/wood@shackwall1', ['Koyu tahta', 'Dark boards']], [n + 'walls/wood@siding_gray', ['Gri tahta', 'Grey boards']], [n + 'walls/wood@slatwall_dirty', ['Kirli çıta', 'Dirty slats']],
  [n + 'walls/brick@redbrick1', ['Kırmızı tuğla', 'Red brick']], [n + 'walls/brick@brick2', ['Eski tuğla', 'Old brick']], [n + 'walls/brick@drkred_brick', ['Koyu tuğla', 'Dark brick']], [n + 'walls/rock@ext_graystone', ['Gri taş', 'Grey stone']],
  [n + 'walls/rock@normndy_extvillage1', ['Köy taşı', 'Village stone']], ['germany/walls/rock@dam_cutstonewall1', ['Kesme taş', 'Cut stone']], [b + 'walls/concrete@bunkerint', ['Sığınak betonu', 'Bunker concrete']], [r + 'walls/concrete@stalin1', ['Beton', 'Concrete']],
]
export const FLOORPICS: Pic[] = [
  [n + 'floors/wood@barnboard1', ['Tahta', 'Boards']], [n + 'floors/wood@barnboard1rd', ['Koyu tahta', 'Dark boards']], [d + 'floors/wood@hotel_floor1', ['Cilalı tahta', 'Polished boards']], [a + 'floors/wood@chateauflr_parquet', ['Parke', 'Parquet']],
  [a + 'floors/wood@chateaufloor_1', ['Konak parkesi', 'Manor parquet']], [a + 'floors/brick@tilefloor_cotta1', ['Kırmızı karo', 'Red tiles']], [a + 'floors/rock@marbledfloor1', ['Mermer', 'Marble']], [a + 'floors/rock@marbletile2', ['Mermer karo', 'Marble tiles']],
  [n + 'floors/concrete@ornatefloor1', ['Desenli karo', 'Ornate tiles']], [b + 'floors/concrete@bunkertile1', ['Sığınak karosu', 'Bunker tiles']], [n + 'floors/concrete@grayconc1', ['Gri beton', 'Grey concrete']], [n + 'floors/concrete@oldwrn1', ['Eski beton', 'Worn concrete']],
  [n + 'floors/rock@stonework_plaza1', ['Taş döşeme', 'Flagstones']], [n + 'floors/rock@fresh_cobble', ['Arnavut taşı', 'Cobbles']], [a + 'floors/cloth@carpeting_chateaured', ['Kırmızı halı', 'Red carpet']], [G + 'gencarpet_brwn', ['Kahverengi halı', 'Brown carpet']], [n + 'floors/grass@hay_floor', ['Saman', 'Hay']],
]
export const CEILPICS: Pic[] = [
  [a + 'ceiling/plaster@chateau_whitemain', ['Beyaz alçı', 'White plaster']], [d + 'ceiling/plaster@hallway_ceiling', ['Koridor tavanı', 'Hallway ceiling']], [n + 'walls/plaster@basewall_common2', ['Krem sıva', 'Cream plaster']], [n + 'ceiling/wood@rooflattice1flat', ['Kirişli tahta', 'Boards with beams']],
  [n + 'floors/wood@barnboard1rd', ['Koyu tahta', 'Dark boards']], [b + 'ceiling/concrete@bunkerceiling2', ['Beton', 'Concrete']], [b + 'ceiling/concrete@ceiling_bunker', ['Sığınak tavanı', 'Bunker ceiling']],
]
export const PICS = { roof: ROOFPICS, wall: WALLPICS, floor: FLOORPICS, ceil: CEILPICS } as const
export type Pics = keyof typeof PICS
const N = new Map(Object.values(PICS).flat().map(q => [q[0], q[1]] as const))
export const picName = (sh: string): L | undefined => N.get(sh)
