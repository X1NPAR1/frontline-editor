/** Sixty buildings in the look of the three campaigns. Each one is only a set of options for the generator, so everything stays editable. */
import { STARTS } from './planedit.ts'
import type { L } from './schema.ts'
import type { Hole, PItem, PRoom, PWall } from './plan.ts'
import { bays } from './house.ts'
import { RUBBLE, TIMBER } from './skin.ts'
/** as many windows and doors as fit on a wall */
const bayCount = (w: number) => bays(w)
export interface Preset { id: string; side: 'us' | 'uk' | 'ru' | 'de' | 'bunk' | 'camp'; l: L; d: Record<string, any> }
const P: Preset[] = [], add = (side: Preset['side'], id: string, tr: string, en: string, style: string, w: number, l: number, fl: number, roof: string, use: string, x: Record<string, any> = {}) => P.push({ id, side, l: [tr, en], d: { style, w, l, fl, roof, use, rooms: 1, stairs: fl > 1, shutters: true, chimney: true, damage: 0, seed: P.length * 7 + 3, ...(style === 'concrete' || style === 'field' ? {} : { rich: 'y', fin: 'y', wglass: 'some', wst: side === 'de' && ['white', 'brick', 'redbrick'].includes(style) ? 'de_house' : 'auto' }), ...x } })
const front = (n: number, k: number, o: Record<string, number> = {}) => { const b: Record<string, number> = {}; for (let i = 0; i < n; i++) b[`0-0-${i}`] = k; return { bays: { ...b, ...o } } }
// American campaign: Normandy and the Ardennes
add('de', 'de_farm', 'Alman çiftlik evi', 'German farmhouse', 'white', 544, 352, 2, 'hip', 'home', { rooms: 2, annex: { side: 1, w: 224, l: 240, fl: 1, roof: 'gable' } })
add('de', 'de_town', 'Alman kasaba evi', 'German town house', 'white', 368, 336, 3, 'gable', 'home', { pitch: 1 })
add('de', 'de_tavern', 'Birahane', 'Beer hall', 'white', 576, 400, 2, 'hip', 'cafe', { rooms: 0 })
add('de', 'de_shop', 'Alman dükkânı', 'German shop', 'brick', 400, 320, 3, 'gable', 'shop', {})
add('de', 'de_hq', 'Karargâh', 'Headquarters', 'redbrick', 704, 416, 2, 'hip', 'office', { rooms: 3 })
add('de', 'de_barracks', 'Alman kışlası', 'German barracks', 'wood', 800, 288, 1, 'gable', 'barracks', { rooms: 2, chimney: false })
add('de', 'de_camp', 'Kamp barakası', 'Camp hut', 'wood', 576, 240, 1, 'gable', 'barracks', { rooms: 0 })
add('de', 'de_bunker', 'Beton sığınak', 'Concrete bunker', 'concrete', 384, 320, 1, 'flat', 'barracks', { shutters: false, chimney: false })
add('de', 'de_post', 'Komuta sığınağı', 'Command bunker', 'concrete', 544, 416, 1, 'flat', 'office', { rooms: 2, shutters: false, chimney: false })
add('de', 'de_tower', 'Uçaksavar kulesi', 'Flak tower', 'concrete', 352, 352, 4, 'flat', 'store', { rooms: 0, shutters: false, chimney: false })
add('de', 'de_depot', 'Mühimmat deposu', 'Ammunition depot', 'concrete', 640, 384, 1, 'flat', 'store', { rooms: 1, shutters: false, chimney: false })
add('de', 'de_works', 'Silah fabrikası', 'Arms factory', 'redbrick', 880, 512, 2, 'shed', 'workshop', { rooms: 1, shutters: false })
add('de', 'de_garage', 'Tank garajı', 'Tank garage', 'brick', 704, 448, 1, 'flat', 'workshop', { rooms: 0, shutters: false, chimney: false })
add('de', 'de_station', 'İstasyon binası', 'Railway station', 'redbrick', 768, 352, 2, 'hip', 'office', { rooms: 2 })
add('de', 'de_school', 'Alman okulu', 'German school', 'redbrick', 736, 416, 2, 'hip', 'school', { rooms: 3 })
add('de', 'de_hospital', 'Askerî hastane', 'Military hospital', 'white', 800, 416, 2, 'hip', 'hospital', { rooms: 3 })
add('de', 'de_manor', 'Subay konağı', 'Officers\' manor', 'white', 704, 448, 2, 'hip', 'manor', { rooms: 3 })
/** A prison like those of the camp where Ingram was held and of the castle where Price was: a guard room, an iron double door, a corridor and barred cells on both sides */
function jail(cells: number, both: boolean, look: { wall: string; floor: string }) {
  const cw = 144, hall = 208, W2 = (hall + 8 + cells * (cw + 8) - 8) / 2, L2 = both ? 184 : 124, cy = both ? 0 : -60, walls: PWall[] = [], rooms: PRoom[] = [], items: PItem[] = [], dset: Record<string, any> = {}, x0 = -W2 + hall + 4; let n = 1
  const wall = (dir: 'x' | 'y', c: number, a: number, b: number, holes: Hole[] = []) => walls.push({ id: n++, dir, c, a, b, holes }), hole = (at: number, w: number, d: any): Hole => { const h: Hole = { n: n++, at, w, k: 'way' }; dset[`i-0-${h.n}`] = d; return h }, room = (x: number, y: number, use: string, x2: any = {}) => rooms.push({ x, y, use, ...look, ...x2 })
  wall('y', x0, -L2, L2, [hole(cy, 100, { look: 'austria/doors/metal@chateau_heavydoor', kind: 'open', two: true })]); room(-W2 + hall / 2, 0, 'guard'); room(W2 - 40, cy, 'empty', { lamp: true })
  for (const s of both ? [1, -1] : [1]) {
    const mid = (i: number) => x0 + 4 + cw / 2 + i * (cw + 8), c = cy + s * 64
    wall('x', c, x0, W2, Array.from({ length: cells }, (_, i) => hole(mid(i) - 30, 50, { look: 'austria/doors/metal@celldoor', kind: 'open', dturn: 100 })))
    for (let i = 0; i < cells; i++) { if (i) wall('y', mid(i) - cw / 2 - 4, s > 0 ? c : -L2, s > 0 ? L2 : c); room(mid(i), s * (L2 - 40), 'empty', { lamp: false }); items.push({ id: n++, m: 'plank', x: mid(i) + 14, y: s * L2, z: 0, yaw: s > 0 ? 270 : 90 }, { id: n++, m: 'bucket', x: mid(i) - cw / 2 + 14, y: s * (L2 - 14), z: 0, yaw: 0 }) }
  }
  return { w: 2 * (W2 + 12), l: 2 * (L2 + 12), plan: { floors: [{ walls, rooms, items }], stair: null }, dset }
}
const jailHouse = (id: string, tr: string, en: string, style: string, roof: string, cells: number, both: boolean, look: { wall: string; floor: string }) => {
  const { w, l, ...x } = jail(cells, both, look), bays: Record<string, number> = {}, k = (n: number) => bayCount(n); for (let i = 0; i < k(w); i++) bays[`0-0-${i}`] = bays[`2-0-${i}`] = 0; for (let i = 0; i < k(l); i++) { bays[`1-0-${i}`] = 0; bays[`3-0-${i}`] = i === Math.floor(k(l) / 2) ? 2 : 0 }
  add('de', id, tr, en, style, w, l, 1, roof, 'empty', { rooms: 0, stairs: false, shutters: false, chimney: false, bays, ...x })
}
jailHouse('de_prison', 'Hapishane (6 hücre)', 'Prison (6 cells)', 'dam', 'flat', 3, true, { wall: 'austria/walls/rock@chateauwall_ext1', floor: 'austria/floors/rock@floordirt_granite1' })
jailHouse('de_cells', 'Kamp hücreleri (2 hücre)', 'Camp cells (2 cells)', 'concrete', 'flat', 2, false, { wall: 'austria/walls/rock@chateau_bsmntwl2a', floor: 'austria/floors/rock@floordirt_granite1' })
add('de', 'de_flat', 'Şehir apartmanı', 'City apartment block', 'brick', 512, 384, 4, 'parapet', 'home', { rooms: 2 })
add('de', 'de_ruin', 'Bombalanmış apartman', 'Bombed apartment block', 'brick', 512, 384, 3, 'none', 'home', { rub: 2, burn: 'some', hfire: 2, hsmoke: 'heavy', damage: 3, chimney: false })
add('de', 'de_barn', 'Alman ahırı', 'German barn', 'wood', 560, 400, 1, 'gable', 'store', { rooms: 0, chimney: false })
add('us', 'us_farm', 'Çiftlik evi', 'Farmhouse', 'stone', 512, 336, 2, 'gable', 'home', { rooms: 2, annex: { side: 1, w: 224, l: 240, fl: 1, roof: 'gable' } })
add('us', 'us_cottage', 'Köy evi', 'Cottage', 'village', 384, 288, 1, 'gable', 'home', { pitch: 1 })
add('us', 'us_village', 'İki katlı köy evi', 'Village house', 'white', 400, 320, 2, 'gable', 'home')
add('us', 'us_town', 'Üç katlı kasaba evi', 'Tall town house', 'brick', 384, 352, 3, 'gable', 'home', { pitch: 1 })
add('us', 'us_cafe', 'Köşe kafesi', 'Corner café', 'redbrick', 512, 368, 2, 'hip', 'cafe', front(4, 4, { '0-0-2': 2 }))
add('us', 'us_bakery', 'Fırın', 'Bakery', 'white', 448, 336, 2, 'gable', 'shop', { ...front(3, 4, { '0-0-1': 2 }) })
add('us', 'us_shop', 'Bakkal', 'Grocery', 'brick', 400, 320, 2, 'parapet', 'shop', { ...front(3, 4, { '0-0-0': 2 }), chimney: false })
add('us', 'us_hotel', 'Otel', 'Hotel', 'white', 704, 416, 3, 'hip', 'home', { rooms: 3, bays: { '0-1-3': 2 } })
add('us', 'us_barn', 'Taş ahır', 'Stone barn', 'village', 576, 352, 1, 'gable', 'store', { rooms: 0, open: true, shutters: false, chimney: false, pitch: 1, bays: { '0-0-2': 6, '0-0-0': 0, '0-0-4': 0, '2-0-2': 6 } })
add('us', 'us_woodbarn', 'Ahşap ahır', 'Wooden barn', 'wood', 512, 384, 1, 'gable', 'store', { rooms: 0, open: true, shutters: false, chimney: false, pitch: 1.1, bays: { '0-0-2': 6, '0-0-0': 0, '0-0-3': 0 } })
add('us', 'us_stable', 'At ahırı', 'Stable', 'wood', 640, 256, 1, 'shed', 'store', { rooms: 3, shutters: false, chimney: false, bays: { '0-0-0': 6, '0-0-2': 6, '0-0-4': 6, '0-0-1': 0, '0-0-3': 0 } })
add('us', 'us_mayor', 'Belediye', 'Town hall', 'redbrick', 640, 416, 2, 'hip', 'office', { rooms: 2, shutters: false, bays: { '0-1-2': 2 }, annex: { side: 0, w: 176, l: 128, fl: 3, roof: 'hip' } })
add('us', 'us_school', 'Köy okulu', 'Village school', 'village', 640, 352, 2, 'gable', 'school', { rooms: 1, shutters: false })
add('us', 'us_aid', 'Yardım istasyonu', 'Aid station', 'white', 512, 368, 1, 'hip', 'hospital', { rooms: 1 })
add('us', 'us_garage', 'Garaj', 'Garage', 'brick', 480, 384, 1, 'parapet', 'workshop', { rooms: 0, shutters: false, chimney: false, bays: { '0-0-0': 6, '0-0-1': 6, '0-0-2': 1 } })
add('us', 'us_manor', 'Malikâne', 'Manor house', 'stone', 736, 416, 2, 'hip', 'manor', { rooms: 3, annex: { side: 3, w: 240, l: 320, fl: 2, roof: 'hip' } })
add('us', 'us_row', 'Sıra evler', 'Row of houses', 'redbrick', 832, 320, 2, 'gable', 'home', { rooms: 3, bays: { '0-0-0': 2, '0-0-2': 2, '0-0-4': 2, '0-0-3': 1, '0-0-6': 2 } })
add('us', 'us_ruin1', 'Vurulmuş ev', 'Shelled house', 'stone', 448, 336, 2, 'gable', 'home', { rub: 1, burn: 'some', hsmoke: 'light', damage: 2, shutters: false })
add('us', 'us_ruin2', 'Yıkık ev', 'Ruined house', 'brick', 512, 368, 2, 'none', 'home', { rub: 2, burn: 'some', dset: { '0-0-1': { kind: 'blocked' } }, damage: 3, shutters: false, chimney: false, bays: { '1-0-1': 3, '0-0-0': 3 } })
add('us', 'us_bunker', 'Kıyı sığınağı', 'Coastal bunker', 'concrete', 448, 352, 1, 'flat', 'radio', { rooms: 1, shutters: false, chimney: false })
// British campaign: Pegasus bridge, the dam, the airfield, the harbour
add('uk', 'uk_pegasus', 'Köprü kafesi', 'Bridge café', 'churchbrick', 480, 336, 2, 'gable', 'cafe', front(3, 4, { '0-0-1': 2 }))
add('uk', 'uk_control', 'Köprü kumanda evi', 'Bridge control house', 'brick2', 256, 256, 2, 'hip', 'radio', { rooms: 0, stairs: true, shutters: false })
add('uk', 'uk_tudor', 'Ahşap kirişli ev', 'Half-timbered house', 'tudor', 448, 352, 2, 'gable', 'home', { pitch: 1.1, rooms: 1 })
add('uk', 'uk_inn', 'Han', 'Inn', 'tudor', 640, 368, 2, 'gable', 'cafe', { pitch: 1, rooms: 2, annex: { side: 2, w: 288, l: 224, fl: 1, roof: 'gable' } })
add('uk', 'uk_terrace', 'Bitişik nizam evler', 'Terrace', 'churchbrick', 832, 320, 2, 'gable', 'home', { rooms: 3, bays: { '0-0-0': 2, '0-0-2': 2, '0-0-3': 1, '0-0-4': 2, '0-0-6': 2 } })
add('uk', 'uk_gate', 'Baraj kapı kulesi', 'Dam gate tower', 'dam', 320, 320, 3, 'parapet', 'office', { rooms: 0, stairs: true, shutters: false, chimney: false })
add('uk', 'uk_guard', 'Nöbetçi kulübesi', 'Guard house', 'dam', 288, 224, 1, 'hip', 'radio', { rooms: 0, shutters: false })
add('uk', 'uk_power', 'Santral binası', 'Power house', 'dam', 704, 448, 2, 'parapet', 'workshop', { rooms: 1, shutters: false, chimney: false, bays: { '0-0-0': 6, '0-0-5': 4 } })
add('uk', 'uk_barracks', 'Kışla barakası', 'Barrack hut', 'barracks', 736, 288, 1, 'gable', 'barracks', { rooms: 2, shutters: false, pitch: .6 })
add('uk', 'uk_mess', 'Yemekhane', 'Mess hall', 'barracks', 640, 352, 1, 'gable', 'cafe', { rooms: 1, shutters: false, pitch: .6, open: true })
add('uk', 'uk_hangar', 'Küçük hangar', 'Small hangar', 'barracks', 832, 640, 1, 'gable', 'workshop', { rooms: 0, open: true, shutters: false, chimney: false, pitch: .5, bays: { '0-0-2': 6, '0-0-3': 6, '0-0-4': 6 } })
add('uk', 'uk_tower', 'Uçuş kulesi', 'Control tower', 'brick2', 384, 352, 3, 'parapet', 'radio', { rooms: 1, shutters: false, chimney: false, bays: { '0-2-0': 4, '0-2-1': 4, '0-2-2': 4, '1-2-0': 4, '1-2-1': 4, '3-2-0': 4, '3-2-1': 4 } })
add('uk', 'uk_ware', 'Liman deposu', 'Harbour warehouse', 'brick2', 768, 448, 2, 'gable', 'store', { rooms: 1, shutters: false, chimney: false, pitch: .6, bays: { '0-0-1': 6, '0-0-3': 1, '0-0-4': 6 } })
add('uk', 'uk_port', 'Liman ofisi', 'Port office', 'brick2', 448, 352, 2, 'hip', 'office', { rooms: 1, shutters: false })
add('uk', 'uk_villa', 'Villa', 'Villa', 'chateau', 640, 416, 2, 'hip', 'manor', { rooms: 2, bays: { '0-1-2': 2 }, annex: { side: 1, w: 256, l: 288, fl: 1, roof: 'parapet' } })
add('uk', 'uk_lodge', 'Av köşkü', 'Hunting lodge', 'chateau', 448, 352, 1, 'gable', 'manor', { rooms: 1, pitch: 1.1 })
add('uk', 'uk_chapel', 'Şapel', 'Chapel', 'dam', 352, 576, 1, 'gable', 'church', { rooms: 0, open: true, pitch: 1.4, shutters: false, chimney: false, turn: false, annex: { side: 0, w: 192, l: 176, fl: 3, roof: 'hip' } })
add('uk', 'uk_station', 'Köy istasyonu', 'Country station', 'churchbrick', 704, 304, 1, 'hip', 'office', { rooms: 2, shutters: false, bays: { '0-0-1': 2, '0-0-4': 2, '0-0-2': 4 } })
add('uk', 'uk_radar', 'Radar binası', 'Radar post', 'concrete', 384, 384, 1, 'flat', 'radio', { rooms: 1, shutters: false, chimney: false })
add('uk', 'uk_ruin', 'Bombalanmış ev', 'Bombed house', 'churchbrick', 512, 352, 2, 'gable', 'home', { rub: 2, burn: 'some', hfire: 1, hsmoke: 'light', damage: 3, shutters: false, bays: { '0-0-0': 3 } })
// Soviet campaign: Stalingrad, Warsaw, Berlin
add('ru', 'ru_flat3', 'Üç katlı apartman', 'Three-storey flats', 'stalinbrick', 640, 416, 3, 'parapet', 'home', { rooms: 3, shutters: false, chimney: false })
add('ru', 'ru_flat4', 'Dört katlı apartman', 'Four-storey flats', 'stalin', 736, 448, 4, 'parapet', 'home', { rooms: 3, shutters: false, chimney: false })
add('ru', 'ru_pavlov', 'Savunulan apartman', 'Fortified flats', 'stalinbrick', 832, 416, 4, 'parapet', 'russian', { rooms: 3, shutters: false, chimney: false, damage: 2, bays: { '0-0-1': 7, '0-0-2': 7, '0-0-4': 7, '0-0-5': 3 } })
add('ru', 'ru_ruin1', 'Apartman yıkıntısı', 'Ruined flats', 'stalinbrick', 640, 416, 3, 'none', 'home', { rub: 3, burn: 'some', hsmoke: 'light', rooms: 2, damage: 3, shutters: false, chimney: false, bays: { '0-0-0': 3, '1-0-1': 3, '0-1-3': 3 } })
add('ru', 'ru_ruin2', 'Yanmış ev', 'Burnt-out house', 'stalin', 448, 352, 2, 'none', 'empty', { rub: 2, burn: 'full', hfire: 4, hfk: 'mid', hsmoke: 'heavy', damage: 3, shutters: false, chimney: false, bays: { '0-0-0': 3 } })
add('ru', 'ru_factory', 'Fabrika holü', 'Factory hall', 'redfactory', 960, 576, 1, 'gable', 'workshop', { rooms: 1, open: true, shutters: false, chimney: false, pitch: .45, bays: { '0-0-2': 6, '0-0-5': 6, '0-0-4': 4 } })
add('ru', 'ru_works', 'Fabrika yönetimi', 'Factory office', 'redfactory', 576, 400, 3, 'parapet', 'office', { rooms: 2, shutters: false, chimney: false })
add('ru', 'ru_boiler', 'Kazan dairesi', 'Boiler house', 'redfactory', 448, 384, 1, 'shed', 'workshop', { rooms: 0, shutters: false, bays: { '0-0-1': 6 } })
add('ru', 'ru_depot', 'Sovyet cephaneliği', 'Soviet depot', 'redfactory', 704, 416, 1, 'gable', 'russian', { rooms: 1, shutters: false, chimney: false, pitch: .6, bays: { '0-0-1': 6, '0-0-4': 6 } })
add('ru', 'ru_party', 'Parti binası', 'Party building', 'stalin', 768, 480, 3, 'parapet', 'office', { rooms: 3, shutters: false, chimney: false, bays: { '0-0-3': 6, '0-1-3': 2 } })
add('ru', 'ru_station', 'Tren istasyonu', 'Railway station', 'stalin', 896, 432, 2, 'hip', 'office', { rooms: 3, shutters: false, chimney: false, bays: { '0-0-1': 6, '0-0-3': 6, '0-0-5': 6 } })
add('ru', 'ru_izba', 'İzba', 'Izba', 'shack', 352, 288, 1, 'gable', 'home', { pitch: 1.1, rooms: 1 })
add('ru', 'ru_izba2', 'Büyük izba', 'Large izba', 'shack', 512, 320, 1, 'gable', 'home', { pitch: 1.1, rooms: 2, annex: { side: 1, w: 192, l: 224, fl: 1, roof: 'shed' } })
add('ru', 'ru_shed', 'Odunluk', 'Wood shed', 'shack', 288, 224, 1, 'shed', 'store', { rooms: 0, shutters: false, chimney: false, bays: { '0-0-0': 6 } })
add('ru', 'ru_field', 'Sahra hastanesi', 'Field hospital', 'stalin', 640, 368, 1, 'hip', 'hospital', { rooms: 1, shutters: false })
add('ru', 'ru_school', 'Şehir okulu', 'City school', 'stalinbrick', 768, 432, 2, 'hip', 'school', { rooms: 2, shutters: false, chimney: false })
add('ru', 'ru_tenement', 'Berlin apartmanı', 'Berlin tenement', 'berlin', 576, 400, 4, 'gable', 'home', { rooms: 2, shutters: false, pitch: .7 })
add('ru', 'ru_berlinshop', 'Berlin dükkânı', 'Berlin shop', 'berlin', 512, 368, 3, 'gable', 'shop', { rooms: 1, shutters: false, pitch: .7, ...front(4, 4, { '0-0-2': 2 }) })
add('ru', 'ru_berlinruin', 'Berlin yıkıntısı', 'Berlin ruin', 'berlin', 640, 416, 3, 'gable', 'home', { rub: 3, burn: 'some', hfire: 1, hsmoke: 'heavy', rooms: 2, damage: 3, shutters: false, chimney: false, bays: { '0-0-0': 3, '0-0-4': 7 } })
add('ru', 'ru_pillbox', 'Beton mevzi', 'Pillbox', 'concrete', 288, 256, 1, 'flat', 'empty', { rooms: 0, shutters: false, chimney: false })
// bunkers like those of the rocket base: long slits, iron doors, rooms below the ground
add('bunk', 'bk_look', 'Gözetleme mevzisi', 'Lookout bunker', 'field', 216, 216, 1, 'flat', 'empty', { rooms: 0, shutters: false, chimney: false, dkind: 'open' })
add('bunk', 'bk_hatch', 'Kapaklı mevzi (altı sığınak)', 'Lookout with a hatch', 'field', 320, 256, 1, 'flat', 'empty', { rooms: 0, shutters: false, chimney: false, dkind: 'open', bod: 'hatch' })
add('bunk', 'bk_under', 'Yeraltı sığınağı (merdivenli)', 'Underground bunker with stairs', 'field', 544, 416, 1, 'flat', 'store', { rooms: 1, shutters: false, chimney: false, dkind: 'open', bod: 'stairs' })
{ // the command bunker: a corridor with two rooms on each side
  const W = 320, D = 264, iw = W - 12, il = D - 12, wall = (id: number, dir: 'x' | 'y', cc: number, a: number, b: number, at: number[] = []): PWall => ({ id, dir, c: cc, a, b, holes: at.map((v, i) => ({ n: id * 10 + i, at: v, w: 56, k: 'way' })) }), bays: Record<string, number> = {}, n = bayCount(2 * D), m = Math.floor(n / 2), y = -il + (m + .5) * 2 * il / n /* the corridor lies behind the entrance */, c = y + 52, e = y - 52
  for (const s of [1, 3]) for (let i = 0; i < n; i++) bays[`${s}-0-${i}`] = 0; bays[`3-0-${m}`] = 2
  const px = -W + 2 * W * Math.floor(bayCount(2 * W) / 2) / bayCount(2 * W), walls = [wall(1, 'x', c, -iw, iw, [-150, 150]), wall(2, 'x', e, -iw, iw, [-150, 150]), wall(3, 'y', px, c, il), wall(4, 'y', px, -il, e)], dset = Object.fromEntries([10, 11, 20, 21].map(k => [`i-0-${k}`, { kind: 'open' }]))
  add('bunk', 'bk_command', 'Komuta sığınağı (4 oda)', 'Command bunker (4 rooms)', 'field', 2 * W, 2 * D, 1, 'flat', 'empty', { rooms: 0, stairs: false, shutters: false, chimney: false, dkind: 'open', bays, dset, plan: { floors: [{ walls, rooms: [{ x: 0, y, use: 'empty' }, { x: -150, y: 190, use: 'radio' }, { x: 150, y: 190, use: 'office' }, { x: -150, y: -160, use: 'barracks' }, { x: 150, y: -160, use: 'store' }], items: [] }], stair: null } })
}
add('bunk', 'bk_house', 'Bodrumlu çiftlik evi', 'Farmhouse with a cellar', 'stone', 544, 384, 2, 'gable', 'home', { rooms: 2, bod: 'stairs' })
{ // houses on a slope, as in the first mission: stone below, a timber frame above, one side in the earth
  const T = TIMBER, S = RUBBLE, skin = (fl: number, x: Record<string, string> = {}) => ({ ...Object.fromEntries(Array.from({ length: fl }, (_, f) => ['f' + f, f ? T : S])), gable: T, ...x })
  add('us', 'us_hill', 'Yamaç evi, altı taş üstü ahşap', 'House on a slope, stone and timber', 'stone', 576, 400, 2, 'gable', 'family', { rooms: 1, roofsh: 'normandy/roof/wood@shingles1_lrg', sink: '3', dkind: 'open', wst: 'uk_sash', shutters: true, skin: skin(2, { af0: S, af1: S }), pitch: 1 })
  add('us', 'us_hillfarm', 'Yamaç çiftliği, taş ek binalı', 'Farm on a slope with a stone wing', 'stone', 640, 416, 2, 'gable', 'manor', { rooms: 2, roofsh: 'normandy/roof/wood@shingles1_lrg', sink: '3', dkind: 'open', wst: 'uk_sash', annex: { side: 1, w: 256, l: 320, fl: 1, roof: 'gable' }, skin: skin(2, { af0: S }), pitch: .9 })
  add('us', 'us_hillmill', 'Yamaç ambarı', 'Barn on a slope', 'stone', 512, 352, 2, 'gable', 'barn', { rooms: 1, sink: '1', dkind: 'open', chimney: false, wst: 'uk_sash', skin: { f0: S, f1: 'russia/walls/wood@shackwall1wtorn', gable: 'russia/walls/wood@shackwall1wtorn' } })
  add('de', 'de_hill', 'Alman dağ evi', 'German hillside house', 'white', 576, 384, 3, 'gable', 'home', { rooms: 2, sink: '1', dkind: 'open', skin: { f0: S, f1: 'normandy/walls/concrete@dirtywhite_wallwthrd', f2: 'russia/walls/wood@shackwall1wtorn', gable: 'russia/walls/wood@shackwall1wtorn' }, pitch: .6 })
  add('uk', 'uk_timber', 'Ahşap iskeletli İngiliz evi', 'English timber-framed house', 'brick2', 480, 368, 2, 'gable', 'home', { rooms: 1, dkind: 'open', skin: { f0: 'normandy/walls/brick@redbrick1', f1: T, gable: T }, pitch: 1 })
}
{ // huts of a prison camp: dark boards, a tin roof, wooden steps, the floor above the ground
  const H = { shutters: false, chimney: false, dkind: 'open', pitch: .55, rooft: 'y', legs: 'boards', legh: 32 }, gates = (w: number, l: number) => { const n = bayCount(l), m = Math.floor(n / 2); void w; return { [`1-0-${m}`]: 2, [`3-0-${m}`]: 2 } }
  add('camp', 'cp_long', 'Uzun yatakhane', 'Long sleeping hut', 'hut', 960, 320, 1, 'gable', 'barracks', { ...H, rooms: 2, bays: gates(960, 320) })
  add('camp', 'cp_posts', 'Direkler üstünde baraka', 'Hut on posts', 'hut', 640, 288, 1, 'gable', 'barracks', { ...H, rooms: 1, legs: 'posts', legh: 40, bays: gates(640, 288) })
  add('camp', 'cp_office', 'Kamp komutanlığı', 'Camp office', 'hut', 512, 320, 1, 'gable', 'office', { ...H, rooms: 1, chimney: true })
  add('camp', 'cp_mess', 'Kamp yemekhanesi', 'Camp mess hut', 'hut', 736, 352, 1, 'gable', 'cafe', { ...H, rooms: 1, chimney: true, open: true })
  add('camp', 'cp_sick', 'Kamp reviri', 'Camp sick bay', 'hut', 576, 288, 1, 'gable', 'hospital', { ...H, rooms: 1 })
  add('camp', 'cp_store', 'Kamp deposu', 'Camp store', 'hut', 480, 288, 1, 'gable', 'store', { ...H, rooms: 0, legs: 'posts', legh: 36 })
  add('camp', 'cp_guard', 'Nöbetçi barakası', 'Guard hut', 'hut', 256, 208, 1, 'gable', 'empty', { ...H, rooms: 0, legh: 24 })
  add('camp', 'cp_high', 'Yüksek direkli kulübe', 'Hut on high posts', 'hut', 288, 256, 1, 'hip', 'radio', { ...H, rooms: 0, legs: 'posts', legh: 96 })
}
{ const r = STARTS.find(q => q.id === 'raid')!; P.unshift({ id: 'us_raid', side: 'us', l: r.l, d: r.d }) }
export const PRESET_HOUSES = P
