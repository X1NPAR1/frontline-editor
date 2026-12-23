/** Everything that can be placed on the map: one table drives the panels, the checks and the compiler. Labels are [Turkish, English]. */
export type L = [string, string]
export type FieldKind = 'num' | 'range' | 'bool' | 'sel' | 'text' | 'long' | 'ref' | 'model' | 'sound' | 'anim' | 'ai' | 'acts' | 'fx' | 'color' | 'weapon' | 'music' | 'map' | 'shader'
export interface Field { k: string; l: L; f: FieldKind; def?: any; min?: number; max?: number; step?: number; unit?: string; opts?: [string, L][]; to?: RefTo[]; help?: L; adv?: boolean; show?: (d: any) => boolean; opt?: boolean }
export type RefTo = 'unit' | 'soldier' | 'vehicle' | 'wp' | 'vwp' | 'zone' | 'point' | 'use' | 'door' | 'thing' | 'player' | 'self' | 'team' | 'mg' | 'event' | 'talk' | 'light'
export type Vec = [number, number, number]
export interface Act { t: string; a: Record<string, any>; bg?: boolean; off?: boolean }
export interface Cond { t: string; a: Record<string, any>; not?: boolean }
export interface Ev { id: string; name: string; on: { t: string; a: Record<string, any> }; repeat: boolean; enabled: boolean; delay: number; any: boolean; conds: Cond[]; acts: Act[]; x: number; y: number; group?: string }
export interface Obj { id: string; t: string; name: string; p: Vec; yaw: number; d: Record<string, any>; hidden?: boolean; locked?: boolean; layer?: string }
export interface TalkLine { who: string; sound: string; text: string; anim: string; look: string; pause: number; secs: number }
export interface Talk { id: string; name: string; lines: TalkLine[] }
export interface Terrain { n: number; cell: number; h: number[]; paint: string[]; w: number[][] }
export interface Project {
  format: 1; map: string; title: string; author: string; seed: number
  terrain: Terrain; objs: Obj[]; events: Ev[]; talks: Talk[]; vars: { id: string; name: string; v: number }[]
  env: Record<string, any>; start: Record<string, any>; next: number
}
export interface Kind { l: L; icon: string; color: string; tool: string; fields: Field[]; poly?: boolean; size?: boolean; desc: L }

const yn = (k: string, l: L, def = false, x: Partial<Field> = {}): Field => ({ k, l, f: 'bool', def, ...x })
const GROUP: Field = { k: 'group', l: ['Grup adı', 'Group name'], f: 'text', def: '', help: ['Aynı adı verdiğin birlikleri senaryoda tek birlik gibi kullanırsın.', 'Units with the same name act as one unit in the scenario.'] }
const START: Field = { k: 'start', l: ['Ne zaman gelsin', 'Appears'], f: 'sel', def: 'begin', opts: [['begin', ['Oyun başında', 'At mission start']], ['timer', ['Şu kadar saniye sonra', 'After a delay']], ['event', ['Gizli: senaryo çağırınca', 'Hidden: when the scenario calls it']]] }
const DELAY: Field = { k: 'delay', l: ['Bekleme', 'Delay'], f: 'num', def: 10, min: 0, max: 3600, unit: 'sn', show: d => d.start === 'timer' }

export const VEH: Record<string, { l: L; model: string; type: string; mod: string; dead: string; seats: number; gun: boolean; mg: boolean; air?: boolean; ally?: boolean; box: number[] }> = {
  truck: { l: ['Alman kamyonu', 'German truck'], model: 'vehicle_german_truck', type: 'germanfordtruck', mod: 'truck', dead: 'vehicle_german_truck_d', seats: 8, gun: false, mg: false, box: [-145, -44, 0, 121, 45, 92] },
  halftrack: { l: ['Yarım paletli', 'Halftrack'], model: 'vehicle_halftrack', type: 'germanhalftrack', mod: 'halftrack', dead: 'vehicle_halftrack_d', seats: 0, gun: false, mg: false, box: [-118, -46, 0, 118, 46, 80] },
  kubel: { l: ['Kübelwagen', 'Kübelwagen'], model: 'vehicle_german_kubelwagen', type: 'kubelwagon', mod: 'car', dead: 'vehicle_german_kubelwagen_d', seats: 0, gun: false, mg: false, box: [-75, -34, 0, 75, 34, 56] },
  bmw: { l: ['BMW motosiklet', 'BMW motorcycle'], model: 'vehicle_german_bmw_bike', type: 'germanbmw', mod: 'car', dead: 'vehicle_german_bmw_bike_d', seats: 0, gun: false, mg: false, box: [-45, -34, 0, 45, 30, 46] },
  tiger: { l: ['Tiger tankı', 'Tiger tank'], model: 'vehicle_tank_tiger', type: 'tiger', mod: 'tiger', dead: 'vehicle_tank_tiger_d', seats: 0, gun: true, mg: true, box: [-120, -88, 0, 136, 88, 112] },
  tigercamo: { l: ['Tiger (kamuflaj)', 'Tiger (camouflage)'], model: 'vehicle_tank_tiger_camo', type: 'tiger', mod: 'tiger', dead: 'vehicle_tank_tiger_camo_d', seats: 0, gun: true, mg: true, box: [-120, -88, 0, 136, 88, 112] },
  panzer: { l: ['Panzer IV', 'Panzer IV'], model: 'vehicle_tank_panzeriv', type: 'panzeriv', mod: 'panzeriv', dead: 'vehicle_tank_panzeriv_d', seats: 0, gun: true, mg: true, box: [-115, -62, 0, 115, 62, 90] },
  panzercamo: { l: ['Panzer IV (kamuflaj)', 'Panzer IV (camouflage)'], model: 'vehicle_tank_panzeriv_camo', type: 'panzeriv', mod: 'panzeriv', dead: 'vehicle_tank_panzeriv_camo_d', seats: 0, gun: true, mg: true, box: [-115, -62, 0, 115, 62, 90] },
  t34: { l: ['T-34 (Sovyet)', 'T-34 (Soviet)'], model: 'vehicle_tank_t34', type: 't34', mod: 't34', dead: 'vehicle_tank_t34_destroyed', seats: 0, gun: true, mg: false, ally: true, box: [-120, -62, 0, 120, 62, 96] },
  stuka: { l: ['Stuka uçağı', 'Stuka plane'], model: 'vehicle_plane_stuka', type: 'stuka', mod: 'plane', dead: 'vehicle_plane_stuka_d', seats: 0, gun: false, mg: false, air: true, box: [-200, -270, -60, 200, 270, 60] },
  c47: { l: ['C-47 nakliye uçağı', 'C-47 transport'], model: 'c47', type: 'c47', mod: 'plane', dead: '', seats: 0, gun: false, mg: false, air: true, ally: true, box: [-400, -560, -100, 400, 560, 120] },
}
export const LINES: Record<string, { l: L; w: number; h: number; group: 'wall' | 'road' | 'row' }> = {
  stone: { l: ['Taş duvar', 'Stone wall'], w: 16, h: 48, group: 'wall' }, brick: { l: ['Tuğla duvar', 'Brick wall'], w: 12, h: 104, group: 'wall' }, concrete: { l: ['Beton duvar', 'Concrete wall'], w: 16, h: 128, group: 'wall' },
  fence: { l: ['Tahta çit', 'Wooden fence'], w: 4, h: 56, group: 'wall' }, hedge: { l: ['Yüksek çalı çit', 'Tall hedge'], w: 40, h: 110, group: 'wall' }, sandbag: { l: ['Kum torbası', 'Sandbags'], w: 30, h: 38, group: 'row' },
  wire: { l: ['Dikenli tel', 'Barbed wire'], w: 40, h: 40, group: 'row' }, trees: { l: ['Ağaç sırası', 'Tree row'], w: 60, h: 0, group: 'row' }, bushes: { l: ['Çalı sırası', 'Bush row'], w: 50, h: 0, group: 'row' },
  dirtroad: { l: ['Toprak yol', 'Dirt road'], w: 220, h: 0, group: 'road' }, stoneroad: { l: ['Arnavut kaldırımı', 'Cobblestone road'], w: 240, h: 0, group: 'road' }, path: { l: ['Patika', 'Footpath'], w: 90, h: 0, group: 'road' },
}
const lineOpts = (g: string): [string, L][] => Object.entries(LINES).filter(e => e[1].group === g).map(e => [e[0], e[1].l])

export const KINDS: Record<string, Kind> = {
  player: { l: ['Oyuncu başlangıcı', 'Player start'], icon: 'flag', color: '#4cc38a', tool: 'soldier', desc: ['Bölümün başladığı yer. Haritada bir tane olur.', 'Where the mission starts. One per map.'], fields: [] },
  soldier: {
    l: ['Asker', 'Soldiers'], icon: 'soldier', color: '#5b9cf5', tool: 'soldier', desc: ['Bir ya da daha çok asker.', 'One or more soldiers.'], fields: [
      { k: 'ai', l: ['Asker tipi', 'Soldier type'], f: 'ai', def: 'axis_wehrmacht_soldier_kar98k' }, { k: 'count', l: ['Kaç kişi', 'How many'], f: 'range', def: 1, min: 1, max: 12 }, START, DELAY,
      { k: 'task', l: ['Görevi', 'Task'], f: 'sel', def: 'hold', opts: [['hold', ['Yerini tut', 'Hold position']], ['route', ['Yolu izle', 'Follow a route']], ['patrol', ['Yolda nöbet gez (yürür)', 'Patrol a route (walks)']], ['attack', ['Oyuncuya saldır', 'Attack the player']], ['squad', ['Oyuncunun ekibi', "Player's squad"]], ['guard', ['Noktayı savun', 'Defend a point']]] },
      { k: 'wp', l: ['İlk yol noktası', 'First waypoint'], f: 'ref', to: ['wp'], def: '', show: d => ['route', 'patrol'].includes(d.task) }, { k: 'post', l: ['Savunulacak nokta', 'Point to defend'], f: 'ref', to: ['wp', 'zone', 'point'], def: '', show: d => d.task === 'guard' },
      GROUP, { k: 'radius', l: ['Dolaşma alanı', 'Roaming radius'], f: 'range', def: 200, min: 16, max: 1500, step: 16, adv: true },
      { k: 'hp', l: ['Can', 'Health'], f: 'range', def: 100, min: 1, max: 1000, step: 10 }, { k: 'acc', l: ['İsabet', 'Accuracy'], f: 'range', def: 20, min: 0, max: 100, step: 5, unit: '%' },
      { k: 'nades', l: ['El bombası', 'Grenades'], f: 'range', def: 0, min: 0, max: 5 }, yn('god', ['Ölmez', 'Cannot die']), yn('calm', ['Görünce ateş etme', 'Hold fire']),
      { k: 'uname', l: ['Ekranda görünen ad', 'Name on screen'], f: 'text', def: '', adv: true }, { k: 'waves', l: ['Ölünce yenisi gelsin', 'Reinforcements'], f: 'range', def: 0, min: 0, max: 60, help: ['Toplam kaç takviye daha gelebileceği. Oyuncunun görmediği yerde doğar.', 'How many more men may come. They appear out of sight.'], adv: true },
      { k: 'alive', l: ['En az kaç kişi yaşasın', 'Keep at least alive'], f: 'range', def: 1, min: 1, max: 12, adv: true, show: d => d.waves > 0 }, { k: 'gap', l: ['Takviye arası', 'Time between men'], f: 'range', def: 3, min: 1, max: 60, unit: 'sn', adv: true, show: d => d.waves > 0 }, yn('dropmed', ['Ölünce sağlık çantası bırakabilir', 'May drop a health pack'], true, { adv: true })]
  },
  wp: {
    l: ['Yol noktası', 'Waypoint'], icon: 'wp', color: '#f5b83d', tool: 'route', desc: ['Askerlerin gittiği nokta. Birden çok noktaya bağlanabilir.', 'A place soldiers walk to. Can lead to several others.'], fields: [
      { k: 'pick', l: ['Buradan sonra', 'Where to next'], f: 'sel', def: 'random', opts: [['random', ['Rastgele biri', 'Random']], ['weight', ['Yüzdeye göre', 'By percentage']], ['order', ['Sırayla dağıt', 'Take turns']], ['near', ['En yakını', 'Nearest']], ['empty', ['En boş olanı', 'Least crowded']]] },
      { k: 'pace', l: ['Buraya nasıl gelsin', 'How to get here'], f: 'sel', def: 'run', opts: [['run', ['Koşarak', 'Run']], ['walk', ['Yürüyerek', 'Walk']], ['crouch', ['Çömelerek', 'Crouched']], ['prone', ['Sürünerek', 'Crawl']]] },
      { k: 'acts', l: ['Buraya gelen asker ne yapsın', 'What a soldier does here'], f: 'acts', def: [] },
      { k: 'only', l: ['Yalnız şu birlik yapsın', 'Only for this unit'], f: 'ref', to: ['soldier'], def: '', opt: true, adv: true }, { k: 'r', l: ['Varış mesafesi', 'Arrival radius'], f: 'range', def: 48, min: 16, max: 512, step: 16, adv: true }, yn('nofight', ['Yoldayken ateş etme', 'Do not fight on the way'], false, { adv: true })]
  },
  vehicle: {
    l: ['Araç', 'Vehicle'], icon: 'vehicle', color: '#e5734f', tool: 'vehicle', desc: ['Kamyon, tank, uçak.', 'Truck, tank, plane.'], fields: [
      { k: 'veh', l: ['Araç', 'Vehicle'], f: 'sel', def: 'truck', opts: Object.entries(VEH).map(([k, v]) => [k, v.l]) }, START, DELAY,
      { k: 'route', l: ['İzleyeceği araç yolu', 'Vehicle route'], f: 'ref', to: ['vwp'], def: '', opt: true, help: ['Araç bu noktada belirir ve yolu izler.', 'The vehicle appears at this point and follows the route.'] },
      { k: 'speed', l: ['Hız', 'Speed'], f: 'range', def: 12, min: 2, max: 60, unit: 'mph' },
      { k: 'driver', l: ['Şoför', 'Driver'], f: 'bool', def: true, show: d => VEH[d.veh]?.seats > 0 }, { k: 'crew', l: ['Arkadaki asker', 'Men in the back'], f: 'range', def: 5, min: 0, max: 8, show: d => VEH[d.veh]?.seats > 0 },
      { k: 'crewai', l: ['Asker tipi', 'Soldier type'], f: 'ai', def: 'axis_wehrmacht_soldier_kar98k', show: d => VEH[d.veh]?.seats > 0 },
      { k: 'crewwp', l: ['İnince gidecekleri yer', 'Where they go after unloading'], f: 'ref', to: ['wp'], def: '', opt: true, show: d => VEH[d.veh]?.seats > 0 && d.crew > 0 },
      { k: 'fire', l: ['Top ateşi', 'Main gun'], f: 'sel', def: 'begin', opts: [['begin', ['Gelir gelmez', 'As soon as it appears']], ['wp', ['Şu noktaya varınca', 'After reaching a point']], ['zone', ['Hedef şu bölgedeyken', 'While the target is in a zone']], ['event', ['Senaryo izin verince', 'When the scenario allows']], ['never', ['Asla', 'Never']]], show: d => VEH[d.veh]?.gun },
      { k: 'firewp', l: ['Ateşin başlayacağı nokta', 'Point where firing starts'], f: 'ref', to: ['vwp'], def: '', show: d => VEH[d.veh]?.gun && (d.fire === 'wp' || d.mgfire === 'wp') }, { k: 'firezone', l: ['Ateş bölgesi', 'Fire zone'], f: 'ref', to: ['zone'], def: '', show: d => VEH[d.veh]?.gun && (d.fire === 'zone' || d.mgfire === 'zone') },
      { k: 'mgfire', l: ['Makineli ateşi', 'Machine gun'], f: 'sel', def: 'begin', opts: [['begin', ['Gelir gelmez', 'As soon as it appears']], ['wp', ['Şu noktaya varınca', 'After reaching a point']], ['zone', ['Hedef şu bölgedeyken', 'While the target is in a zone']], ['event', ['Senaryo izin verince', 'When the scenario allows']], ['never', ['Asla', 'Never']]], show: d => VEH[d.veh]?.mg },
      { k: 'target', l: ['Topun hedefi', 'Main gun target'], f: 'ref', to: ['player', 'team', 'soldier', 'vehicle', 'point'], def: '@player', show: d => VEH[d.veh]?.gun }, { k: 'rate', l: ['Atış arası', 'Time between shots'], f: 'range', def: 6, min: 2, max: 30, unit: 'sn', show: d => VEH[d.veh]?.gun }, { k: 'miss', l: ['Iskalama payı', 'Aim error'], f: 'range', def: 60, min: 0, max: 400, step: 10, show: d => VEH[d.veh]?.gun, adv: true },
      { k: 'hp', l: ['Can', 'Health'], f: 'range', def: 1000, min: 100, max: 10000, step: 100 }, yn('god', ['Yok edilemez', 'Indestructible']), GROUP]
  },
  vwp: {
    l: ['Araç yolu noktası', 'Vehicle waypoint'], icon: 'vwp', color: '#ff8c5a', tool: 'route', desc: ['Araçların izlediği yol. Dallanabilir.', 'The path vehicles follow. Can branch.'], fields: [
      { k: 'pick', l: ['Buradan sonra', 'Where to next'], f: 'sel', def: 'random', opts: [['random', ['Rastgele biri', 'Random']], ['weight', ['Yüzdeye göre', 'By percentage']], ['order', ['Sırayla dağıt', 'Take turns']]] },
      { k: 'speed', l: ['Buradaki hız (0: aracın hızı)', 'Speed here (0: vehicle speed)'], f: 'range', def: 0, min: 0, max: 60, unit: 'mph' }, { k: 'acts', l: ['Buraya gelen araç ne yapsın', 'What a vehicle does here'], f: 'acts', def: [] }]
  },
  flak: {
    l: ['Flak tankı (görevli)', 'Flak panzer (objective)'], icon: 'vehicle', color: '#e5734f', tool: 'vehicle', desc: ['Üç kişilik mürettebatı olan, bombayla patlatılan flak tankı. Mürettebat vurulunca topu bırakır.', 'Flak panzer with a crew of three that is blown up with a bomb. The crew leaves the gun when hit.'], fields: [
      { k: 'post', l: ['Mürettebatın savunacağı nokta', 'Where the crew fights'], f: 'ref', to: ['wp'], def: '', opt: true }]
  },
  mg: { l: ['MG42 yuvası', 'MG42 nest'], icon: 'mg', color: '#c792ea', tool: 'soldier', desc: ['Yere kurulu makineli tüfek.', 'Mounted machine gun.'], fields: [yn('manned', ['Başında asker var', 'Manned'], true), { k: 'ai', l: ['Nişancı', 'Gunner'], f: 'ai', def: 'axis_wehrmacht_soldier_mg42', show: d => d.manned }, { k: 'arc', l: ['Dönüş açısı', 'Turn angle'], f: 'range', def: 60, min: 10, max: 90, unit: '°' }, { k: 'refill', l: ['Ölünce yeni nişancı', 'Replacement gunners'], f: 'range', def: 1, min: 0, max: 10, show: d => d.manned }, { k: 'h', l: ['Ayak', 'Mount'], f: 'sel', def: 'stand', opts: [['stand', ['Ayakta', 'Standing']], ['duck', ['Çömelerek', 'Crouched']], ['prone', ['Yatarak', 'Prone']]] }] },
  cover: { l: ['Siper noktası', 'Cover point'], icon: 'cover', color: '#7bd88f', tool: 'route', desc: ['Askerin saklanıp ateş edeceği yer. Genellikle otomatik bulunur.', 'A place to hide and shoot from. Usually found automatically.'], fields: [{ k: 'cov', l: ['Siper türü', 'Cover type'], f: 'sel', def: 'crouch', opts: [['crouch', ['Alçak siper (çömel)', 'Low cover (crouch)']], ['stand', ['Göğüs hizası (ayakta)', 'Chest high (stand)']], ['left', ['Duvarın sol ucu', 'Left end of a wall']], ['right', ['Duvarın sağ ucu', 'Right end of a wall']], ['conceal', ['Çalı arkası (saklanma)', 'Bush (concealment)']]] }] },
  zone: { l: ['Bölge', 'Zone'], icon: 'zone', color: '#4dd0e1', tool: 'zone', size: true, desc: ['Senaryonun izlediği alan: biri girince ya da çıkınca olay başlar.', 'An area the scenario watches: events start when someone enters or leaves.'], fields: [{ k: 'w', l: ['Genişlik', 'Width'], f: 'num', def: 384, min: 32, max: 20000 }, { k: 'l', l: ['Uzunluk', 'Length'], f: 'num', def: 384, min: 32, max: 20000 }, { k: 'h', l: ['Yükseklik', 'Height'], f: 'num', def: 192, min: 32, max: 4000 }, { k: 'fx', l: ['Bölge özelliği', 'Zone effect'], f: 'sel', def: 'none', opts: [['none', ['Yok', 'None']], ['hurt', ['İçindekine zarar verir', 'Hurts everyone inside']], ['mines', ['Mayın tarlası', 'Minefield']]] }] },
  point: { l: ['İşaret noktası', 'Marker'], icon: 'point', color: '#b0bec5', tool: 'zone', desc: ['Patlama, ses, görev işareti ya da ışınlanma için yer.', 'A spot for explosions, sounds, objective marks or teleports.'], fields: [] },
  use: { l: ['F ile kullanılan nokta', 'Use point (F key)'], icon: 'use', color: '#ffd54f', tool: 'zone', desc: ['Oyuncu yanında F tuşuna basınca olay başlar. Bomba da kurulabilir.', 'Starts an event when the player presses F. Can also be a bomb target.'], fields: [{ k: 'mode', l: ['Türü', 'Type'], f: 'sel', def: 'bomb', opts: [['bomb', ['Bomba kurulur', 'Plant a bomb']], ['press', ['Yalnız F tuşu', 'Just press F']], ['take', ['Eşya alınır', 'Pick up an item']]] }, { k: 'model', l: ['Eşya görünümü', 'Item model'], f: 'model', def: 'german_field_radio_objective', show: d => d.mode === 'take' }, { k: 'fuse', l: ['Patlama süresi', 'Fuse'], f: 'range', def: 5, min: 2, max: 60, unit: 'sn', show: d => d.mode === 'bomb' }, { k: 'dmg', l: ['Patlama gücü', 'Blast power'], f: 'range', def: 400, min: 0, max: 3000, step: 50, show: d => d.mode === 'bomb' }, { k: 'kills', l: ['Yok edeceği eşya', 'Destroys this object'], f: 'ref', to: ['thing', 'vehicle'], def: '', opt: true, show: d => d.mode === 'bomb' }, yn('off', ['Kapalı başla', 'Start switched off'])] },
  item: { l: ['Silah / sağlık', 'Weapon / health'], icon: 'item', color: '#81c784', tool: 'soldier', desc: ['Oyuncunun yerden alacağı eşya.', 'Something the player can pick up.'], fields: [{ k: 'item', l: ['Eşya', 'Item'], f: 'weapon', def: 'item_health' }] },
  prop: { l: ['Eşya', 'Object'], icon: 'prop', color: '#a1887f', tool: 'prop', desc: ['Oyundaki hazır modeller.', 'Ready models from the game.'], fields: [{ k: 'model', l: ['Model', 'Model'], f: 'model', def: 'crate_misc1' }, { k: 'scale', l: ['Boyut', 'Scale'], f: 'range', def: 1, min: .3, max: 3, step: .05 }, yn('solid', ['Çarpışma var', 'Solid'], true), yn('live', ['Senaryo kullanabilsin', 'Scenario can use it'], false, { help: ['Gizlemek, taşımak ya da patlatmak istediğin eşyalar için aç.', 'Turn on for objects you want to hide, move or blow up.'] }), yn('hide', ['Gizli başla', 'Start hidden'], false, { show: d => d.live }), { k: 'dead', l: ['Patlayınca görünümü', 'Model when destroyed'], f: 'model', def: '', show: d => d.live, adv: true }] },
  building: { l: ['Hazır bina', 'Ready building'], icon: 'house', color: '#bcaaa4', tool: 'build', desc: ['Oyunun kendi haritalarından binalar.', "Buildings from the game's own maps."], fields: [{ k: 'b', l: ['Bina', 'Building'], f: 'text', def: '' }, yn('ents', ['İçindeki eşyalar gelsin', 'Include furniture'], true)] },
  house: {
    l: ['Kendi binam', 'My building'], icon: 'house', color: '#bcaaa4', tool: 'build', desc: ['Ölçülerini senin belirlediğin bina.', 'A building with your own measures.'], fields: [
      { k: 'w', l: ['Genişlik', 'Width'], f: 'range', def: 416, min: 160, max: 1200, step: 16 }, { k: 'l', l: ['Derinlik', 'Depth'], f: 'range', def: 320, min: 160, max: 1200, step: 16 }, { k: 'fl', l: ['Kat sayısı', 'Floors'], f: 'range', def: 2, min: 1, max: 4 },
      { k: 'style', l: ['Dış görünüm', 'Style'], f: 'sel', def: 'stone', opts: [['stone', ['Normandiya taşı', 'Normandy stone']], ['brick', ['Tuğla', 'Brick']], ['plaster', ['Sıvalı ev', 'Plaster']], ['wood', ['Ahşap ahır', 'Wooden barn']], ['concrete', ['Beton sığınak', 'Concrete bunker']]] },
      { k: 'roof', l: ['Çatı', 'Roof'], f: 'sel', def: 'gable', opts: [['gable', ['Beşik çatı', 'Gable']], ['flat', ['Düz', 'Flat']], ['none', ['Yok (yıkık)', 'None (ruin)']]] }, yn('stairs', ['Merdiven', 'Stairs'], true), yn('doors', ['Kapılar açılsın (F)', 'Doors open (F)'], true)]
  },
  wall: { l: ['Duvar / çit', 'Wall / fence'], icon: 'wall', color: '#90a4ae', tool: 'build', poly: true, desc: ['Tıklayarak çizdiğin duvar. Çift tık bitirir.', 'A wall drawn by clicking. Double click ends it.'], fields: [{ k: 'line', l: ['Tür', 'Type'], f: 'sel', def: 'stone', opts: [...lineOpts('wall'), ...lineOpts('row')] }, { k: 'h', l: ['Yükseklik', 'Height'], f: 'range', def: 48, min: 16, max: 320, step: 4, show: d => LINES[d.line]?.group === 'wall' }, yn('closed', ['Uçları birleştir', 'Close the loop'])] },
  road: { l: ['Yol', 'Road'], icon: 'road', color: '#8d6e63', tool: 'ground', poly: true, desc: ['Tıklayarak çizdiğin yol. Zemini kendisi düzeltir.', 'A road drawn by clicking. It smooths the ground.'], fields: [{ k: 'line', l: ['Tür', 'Type'], f: 'sel', def: 'dirtroad', opts: lineOpts('road') }, { k: 'w', l: ['Genişlik', 'Width'], f: 'range', def: 220, min: 48, max: 600, step: 4 }] },
  border: { l: ['Oyuncu sınırı', 'Player border'], icon: 'border', color: '#ef5350', tool: 'zone', poly: true, desc: ['Oyuncunun dışına çıkamayacağı görünmez sınır. Askerler geçebilir.', 'An invisible wall for the player. Soldiers can pass.'], fields: [yn('closed', ['Uçları birleştir', 'Close the loop'], true)] },
  light: { l: ['Işık', 'Light'], icon: 'light', color: '#fff176', tool: 'air', desc: ['Lamba ışığı.', 'Lamp light.'], fields: [{ k: 'power', l: ['Güç', 'Power'], f: 'range', def: 300, min: 50, max: 1500, step: 25 }, { k: 'color', l: ['Renk', 'Colour'], f: 'color', def: '#ffe2c4' }] },
  fx: { l: ['Efekt', 'Effect'], icon: 'fx', color: '#ff7043', tool: 'air', desc: ['Ateş, duman, kıvılcım.', 'Fire, smoke, sparks.'], fields: [{ k: 'fx', l: ['Efekt', 'Effect'], f: 'fx', def: 'fire/medfire' }, { k: 'every', l: ['Yineleme', 'Repeat every'], f: 'range', def: .6, min: .1, max: 10, step: .1, unit: 'sn' }, yn('off', ['Kapalı başla', 'Start switched off'])] },
  noise: { l: ['Ortam sesi', 'Ambient sound'], icon: 'sound', color: '#ce93d8', tool: 'air', desc: ['Bir noktadan sürekli gelen ses.', 'A sound that keeps playing from one spot.'], fields: [{ k: 'sound', l: ['Ses', 'Sound'], f: 'sound', def: '' }, yn('off', ['Kapalı başla', 'Start switched off'])] },
}
export const ENV: Field[] = [
  { k: 'sky', l: ['Gökyüzü', 'Sky'], f: 'sel', def: 'sky/burnvilledawn', opts: [] }, { k: 'sun', l: ['Güneş gücü', 'Sun strength'], f: 'range', def: 1.6, min: 0, max: 3, step: .05 }, { k: 'suncolor', l: ['Güneş rengi', 'Sun colour'], f: 'color', def: '#ffd9a0' },
  { k: 'sunyaw', l: ['Güneş yönü', 'Sun direction'], f: 'range', def: 55, min: 0, max: 359, unit: '°' }, { k: 'sunpitch', l: ['Güneş yüksekliği', 'Sun height'], f: 'range', def: 35, min: 5, max: 90, unit: '°' }, { k: 'amb', l: ['Gölge aydınlığı', 'Shadow brightness'], f: 'range', def: .12, min: 0, max: .5, step: .01 }, { k: 'ambcolor', l: ['Gölge rengi', 'Shadow colour'], f: 'color', def: '#c0d6ff' },
  { k: 'fog', l: ['Sis mesafesi (0: yok)', 'Fog distance (0: off)'], f: 'range', def: 9000, min: 0, max: 30000, step: 250 }, { k: 'fogcolor', l: ['Sis rengi', 'Fog colour'], f: 'color', def: '#a5adb3' }, { k: 'ambient', l: ['Arka plan sesi', 'Background sound'], f: 'music', def: 'ambient_dawnville' }, { k: 'music', l: ['Başlangıç müziği', 'Opening music'], f: 'music', def: '', opt: true },
]
export const PRESETS: { l: L; id: string; v: Record<string, any> }[] = [
  { id: 'morning', l: ['Sabah', 'Morning'], v: { sky: 'sky/burnvilledawn', sun: 1.9, suncolor: '#ffbb6b', sunyaw: 230, sunpitch: 24, amb: .1, ambcolor: '#bfd6ff', fog: 11000, fogcolor: '#b5a68d' } },
  { id: 'noon', l: ['Öğle', 'Noon'], v: { sky: 'sky/carride', sun: 1.7, suncolor: '#ffe9c8', sunyaw: 55, sunpitch: 50, amb: .16, ambcolor: '#cfe6ff', fog: 16000, fogcolor: '#a9b9c6' } },
  { id: 'overcast', l: ['Kapalı', 'Overcast'], v: { sky: 'sky/brecourt', sun: .9, suncolor: '#d8dbe0', sunyaw: 45, sunpitch: 45, amb: .22, ambcolor: '#c9d0da', fog: 7000, fogcolor: '#8f979e' } },
  { id: 'night', l: ['Gece', 'Night'], v: { sky: 'sky/burnville', sun: .6, suncolor: '#c9d2ff', sunyaw: 160, sunpitch: 30, amb: .1, ambcolor: '#5a5a9e', fog: 9000, fogcolor: '#0c0d16' } },
  { id: 'winter', l: ['Kış', 'Winter'], v: { sky: 'sky/pavlov', sun: 1, suncolor: '#dfe6f0', sunyaw: 40, sunpitch: 30, amb: .2, ambcolor: '#dde4ee', fog: 6500, fogcolor: '#b9c0c8' } },
]
export const defaults = (f: Field[]) => { const o: Record<string, any> = {}; for (const q of f) if (q.def !== undefined) o[q.k] = structuredClone(q.def); return o }
export const isUnit = (o: Obj) => o.t === 'soldier' || o.t === 'vehicle'
