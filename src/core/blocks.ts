/** Scenario blocks. Every block calls the function of the same name in game/_fe.gsc: e_ events, c_ conditions, a_ actions.
 *  Labels use {field} so the interface can show a sentence like "Reis: say Move up!". */
import type { Field, L } from './schema.ts'
import { HOW } from './schema.ts'
export interface Block { l: L; s: L; f: Field[]; cat: string; gen?: 'list' | 'code' | 'none'; self?: 'soldier' | 'vehicle' }
const U = (l: L = ['Birlik', 'Unit'], veh = true): Field => ({ k: 'u', l, f: 'ref', to: veh ? ['self', 'soldier', 'vehicle', 'battle', 'team', 'player'] : ['self', 'soldier', 'battle', 'team'], def: '' })
const V = (): Field => ({ k: 'v', l: ['Araç', 'Vehicle'], f: 'ref', to: ['self', 'vehicle'], def: '' })
const WHO = (): Field => ({ k: 'u', l: ['Kim', 'Who'], f: 'ref', to: ['player', 'soldier', 'vehicle', 'team'], def: '@player' })
const Z = (): Field => ({ k: 'z', l: ['Bölge', 'Zone'], f: 'ref', to: ['zone'], def: '' })
const P = (l: L = ['Yer', 'Place']): Field => ({ k: 'p', l, f: 'ref', to: ['point', 'spawnpt', 'wp', 'vwp', 'zone', 'battle', 'use', 'thing', 'soldier', 'vehicle', 'flak', 'self', 'player'], def: '' })
const N = (k: string, l: L, def: number, min = 0, max = 9999, unit?: string, step?: number): Field => ({ k, l, f: 'num', def, min, max, unit, step })
const OP: Field = { k: 'op', l: ['Karşılaştırma', 'Compare'], f: 'sel', def: '>=', opts: [['>=', ['en az', 'at least']], ['<=', ['en çok', 'at most']], ['==', ['tam', 'exactly']]] }
const VAR: Field = { k: 'var', l: ['Sayaç', 'Counter'], f: 'text', def: 'sayac' }
const ON = (l: L = ['Açık', 'On']): Field => ({ k: 'on', l, f: 'bool', def: true })
const TXT: Field = { k: 'text', l: ['Yazı', 'Text'], f: 'long', def: '' }
const SIG: Field = { k: 'name', l: ['Sinyal adı', 'Signal name'], f: 'text', def: 'sinyal' }

export const EVENTS: Record<string, Block> = {
  start: { cat: 'time', l: ['Oyun başlayınca', 'Mission starts'], s: ['Oyun başlayınca', 'When the mission starts'], f: [] },
  time: { cat: 'time', l: ['Süre dolunca', 'Time passes'], s: ['Başlangıçtan {sec} sn sonra', '{sec} s after the start'], f: [N('sec', ['Saniye', 'Seconds'], 10, 0, 7200, 'sn')] },
  enter: { cat: 'place', l: ['Bölgeye girince', 'Enters a zone'], s: ['{u} {z} bölgesine girince', 'When {u} enters {z}'], f: [WHO(), Z(), N('n', ['En az kaç kişi', 'At least how many'], 1, 1, 40)] },
  leave: { cat: 'place', l: ['Bölgeden çıkınca', 'Leaves a zone'], s: ['{u} {z} bölgesinden çıkınca', 'When {u} leaves {z}'], f: [WHO(), Z()] },
  near: { cat: 'place', l: ['Yaklaşınca', 'Gets close'], s: ['{u}, {p} yanına {d} birim yaklaşınca', 'When {u} is within {d} of {p}'], f: [WHO(), P(['Neye', 'To']), N('d', ['Uzaklık', 'Distance'], 200, 16, 8000)] },
  look: { cat: 'place', l: ['Oyuncu bakınca', 'Player looks at'], s: ['Oyuncu {p} yönüne bakınca', 'When the player looks at {p}'], f: [P(['Nereye', 'At']), N('d', ['En çok uzaklık', 'Max distance'], 2000, 32, 9999)] },
  dead: { cat: 'unit', l: ['Hepsi ölünce / yok olunca', 'All dead / destroyed'], s: ['{u} tamamen ölünce', 'When {u} is wiped out'], f: [U()] },
  left: { cat: 'unit', l: ['Şu kadar kişi kalınca', 'Only a few left'], s: ['{u}: {n} kişi kalınca', 'When {n} of {u} are left'], f: [U(['Birlik', 'Unit'], false), N('n', ['Kalan', 'Left'], 2, 0, 50)] },
  hurt: { cat: 'unit', l: ['Vurulunca', 'Gets hit'], s: ['{u} vurulunca', 'When {u} is hit'], f: [WHO()] },
  spot: { cat: 'unit', l: ['Düşmanı fark edince', 'Spots an enemy'], s: ['{u} düşmanı fark edince', 'When {u} spots an enemy'], f: [U(['Birlik', 'Unit'], false)] },
  arrive: { cat: 'unit', l: ['Yol noktasına varınca', 'Reaches a waypoint'], s: ['{u} {w} noktasına varınca', 'When {u} reaches {w}'], f: [U(['Kim', 'Who']), { k: 'w', l: ['Nokta', 'Waypoint'], f: 'ref', to: ['wp', 'vwp'], def: '' }] },
  used: { cat: 'thing', l: ['Etkileşim yapılınca', 'Something is used'], s: ['Oyuncu {o} ile etkileşince', 'When the player uses {o}'], f: [{ k: 'o', l: ['Kullanma noktası', 'Use point'], f: 'ref', to: ['use'], def: '' }] },
  enterveh: { cat: 'thing', l: ['Oyuncu araca binince', 'Player gets in'], s: ['Oyuncu {v} aracına binince', 'When the player gets in {v}'], f: [{ k: 'v', l: ['Araç', 'Vehicle'], f: 'ref', to: ['vehicle'], def: '' }] },
  blown: { cat: 'thing', l: ['Bomba patlayınca', 'Bomb goes off'], s: ['{o} bombası patlayınca', 'When the bomb at {o} explodes'], f: [{ k: 'o', l: ['Bomba noktası ya da flak', 'Bomb point or flak'], f: 'ref', to: ['use', 'flak'], def: '' }] },
  signal: { cat: 'logic', l: ['Sinyal gelince', 'Signal arrives'], s: ['“{name}” sinyali gelince', 'On signal “{name}”'], f: [SIG] },
  count: { cat: 'logic', l: ['Sayaç şu değere gelince', 'Counter reaches'], s: ['{var} {op} {n} olunca', 'When {var} is {op} {n}'], f: [VAR, OP, N('n', ['Değer', 'Value'], 3, -9999)] },
  talked: { cat: 'logic', l: ['Konuşma bitince', 'Dialogue ends'], s: ['{t} konuşması bitince', 'When {t} ends'], f: [{ k: 't', l: ['Konuşma', 'Dialogue'], f: 'ref', to: ['talk'], def: '' }] },
  timeup: { cat: 'logic', l: ['Geri sayım bitince', 'Countdown ends'], s: ['Geri sayım bitince', 'When the countdown ends'], f: [] },
  health: { cat: 'unit', l: ['Oyuncunun canı azalınca', 'Player health is low'], s: ['Oyuncunun canı %{n} altına inince', 'When player health drops below {n}%'], f: [N('n', ['Yüzde', 'Percent'], 30, 1, 100, '%')] },
}
export const CONDS: Record<string, Block> = {
  alive: { cat: 'unit', l: ['Yaşayan sayısı', 'Number alive'], s: ['{u} yaşayanı {op} {n}', '{u} alive {op} {n}'], f: [U(), OP, N('n', ['Kişi', 'Men'], 1, 0, 60)] },
  inzone: { cat: 'place', l: ['Bölgede mi', 'Is in a zone'], s: ['{u} {z} içinde', '{u} is in {z}'], f: [WHO(), Z(), N('n', ['En az kaç kişi', 'At least how many'], 1, 1, 40)] },
  close: { cat: 'place', l: ['Yakın mı', 'Is close'], s: ['{u}, {p} yanına {d} birimden yakın', '{u} within {d} of {p}'], f: [WHO(), P(['Neye', 'To']), N('d', ['Uzaklık', 'Distance'], 400, 16, 9999)] },
  sees: { cat: 'unit', l: ['Görüyor mu', 'Can see'], s: ['{u}, {t} hedefini görüyor', '{u} can see {t}'], f: [U(['Kim', 'Who'], false), { k: 't', l: ['Kimi', 'Whom'], f: 'ref', to: ['player', 'soldier', 'team'], def: '@player' }] },
  countis: { cat: 'logic', l: ['Sayaç değeri', 'Counter value'], s: ['{var} {op} {n}', '{var} {op} {n}'], f: [VAR, OP, N('n', ['Değer', 'Value'], 1, -9999)] },
  done: { cat: 'logic', l: ['Şu olay yaşandı', 'Event has happened'], s: ['{e} yaşandı', '{e} has happened'], f: [{ k: 'e', l: ['Olay', 'Event'], f: 'ref', to: ['event'], def: '' }] },
  chance: { cat: 'logic', l: ['Şans', 'Chance'], s: ['%{n} şansla', 'With {n}% chance'], f: [N('n', ['Yüzde', 'Percent'], 50, 0, 100, '%')] },
  skill: { cat: 'logic', l: ['Zorluk', 'Difficulty'], s: ['Zorluk {op} {n}', 'Difficulty {op} {n}'], f: [OP, { k: 'n', l: ['Seviye', 'Level'], f: 'sel', def: '2', opts: [['0', ['Kolay', 'Easy']], ['1', ['Normal', 'Normal']], ['2', ['Zor', 'Hard']], ['3', ['Çok zor', 'Veteran']]] }] },
  holding: { cat: 'unit', l: ['Oyuncunun elindeki silah', 'Weapon in hand'], s: ['Oyuncunun elinde {w} var', 'Player holds {w}'], f: [{ k: 'w', l: ['Silah', 'Weapon'], f: 'weapon', def: 'm1garand' }] },
  hp: { cat: 'unit', l: ['Oyuncunun canı', 'Player health'], s: ['Oyuncunun canı {op} %{n}', 'Player health {op} {n}%'], f: [OP, N('n', ['Yüzde', 'Percent'], 50, 0, 100, '%')] },
}
export const ACTS: Record<string, Block> = {
  // units
  spawn: { cat: 'unit', l: ['Getir', 'Bring in'], s: ['{u} gelsin', 'Bring in {u}'], f: [{ k: 'u', l: ['Birlik', 'Unit'], f: 'ref', to: ['soldier', 'vehicle'], def: '' }] },
  go: { cat: 'unit', l: ['Yola gönder', 'Send along a route'], s: ['{u} {w} noktasına gitsin', 'Send {u} to {w}'], f: [U(['Birlik', 'Unit'], false), { k: 'w', l: ['Yol noktası', 'Waypoint'], f: 'ref', to: ['wp'], def: '' }, { k: 'pace', l: ['Nasıl', 'How'], f: 'sel', def: '', opts: [['', ['Noktadaki gibi', 'As set on waypoints']], ['run', ['Koşarak', 'Run']], ['walk', ['Yürüyerek', 'Walk']]] }] },
  attack: { cat: 'unit', l: ['Saldır', 'Attack'], s: ['{u}, {t} üzerine saldırsın', '{u} attacks {t}'], f: [U(['Birlik', 'Unit'], false), { k: 't', l: ['Hedef', 'Target'], f: 'ref', to: ['player', 'soldier', 'team', 'point', 'zone'], def: '@player' }] },
  defend: { cat: 'unit', l: ['Savun', 'Defend'], s: ['{u}, {p} çevresini savunsun', '{u} defends {p}'], f: [U(['Birlik', 'Unit'], false), P(), N('r', ['Çevre', 'Radius'], 300, 32, 3000)] },
  retreat: { cat: 'unit', l: ['Geri çekil', 'Fall back'], s: ['{u}, {p} noktasına çekilsin', '{u} falls back to {p}'], f: [U(['Birlik', 'Unit'], false), P()] },
  follow: { cat: 'unit', l: ['Oyuncuyu izle', 'Follow the player'], s: ['{u} oyuncuyu izlesin', '{u} follows the player'], f: [U(['Birlik', 'Unit'], false)] },
  stay: { cat: 'unit', l: ['Olduğun yerde kal', 'Stay here'], s: ['{u} olduğu yerde kalsın', '{u} stays'], f: [U(['Birlik', 'Unit'], false)] },
  stance: { cat: 'unit', l: ['Duruş', 'Stance'], s: ['{u}: {m}', '{u}: {m}'], f: [U(['Birlik', 'Unit'], false), { k: 'm', l: ['Duruş', 'Stance'], f: 'sel', def: 'crouch', opts: [['stand', ['Ayakta dur', 'Stand']], ['crouch', ['Çömel', 'Crouch']], ['prone', ['Yat', 'Prone']], ['any', ['Serbest', 'Free']]] }] },
  look: { cat: 'unit', l: ['Şuraya dön / bak', 'Face / look at'], s: ['{u}, {p} yönüne baksın', '{u} looks at {p}'], f: [U(['Birlik', 'Unit'], false), P(['Nereye', 'At']), N('sec', ['Süre', 'Seconds'], 2, 0, 60, 'sn')] },
  fire: { cat: 'unit', l: ['Şuraya ateş et', 'Shoot at'], s: ['{u}, {p} hedefine {sec} sn ateş etsin', '{u} shoots at {p} for {sec} s'], f: [U(['Birlik', 'Unit'], false), P(['Hedef', 'Target']), N('sec', ['Süre', 'Seconds'], 4, 1, 60, 'sn')] },
  nade: { cat: 'unit', l: ['El bombası at', 'Throw a grenade'], s: ['{u}, {p} yönüne el bombası atsın', '{u} throws a grenade at {p}'], f: [U(['Birlik', 'Unit'], false), P(['Hedef', 'Target'])] },
  mg: { cat: 'unit', l: ["MG42'ye geç", 'Man an MG42'], s: ['{u}, {m} başına geçsin', '{u} mans {m}'], f: [U(['Birlik', 'Unit'], false), { k: 'm', l: ['MG42', 'MG42'], f: 'ref', to: ['mg'], def: '' }] },
  anim: { cat: 'unit', l: ['Animasyon oynat', 'Play an animation'], s: ['{u}: {an} animasyonu', '{u} plays {an}'], f: [U(['Birlik', 'Unit'], false), { k: 'an', l: ['Animasyon', 'Animation'], f: 'anim', def: '' }, N('sec', ['Yineleme süresi (0: bir kez)', 'Loop for (0: once)'], 0, 0, 600, 'sn')] },
  calm: { cat: 'unit', l: ['Ateş izni', 'Weapons free / hold'], s: ['{u} ateş izni: {on}', '{u} may fire: {on}'], f: [U(['Birlik', 'Unit'], false), ON(['Ateş edebilir', 'May fire'])] },
  trait: { cat: 'unit', l: ['Davranışı aç / kapat', 'Switch a behaviour'], s: ['{u}, {what}: {on}', '{u}, {what}: {on}'], f: [U(['Birlik', 'Unit'], false), { k: 'what', l: ['Hangi davranış', 'Behaviour'], f: 'sel', def: 'move', opts: [['move', ['Yer değiştirme', 'Moving around']], ['seen', ['Düşmanlar onu görsün', 'Seen by enemies']], ['first', ['Önce oyuncuya ateş', 'Shoot the player first']], ['pinned', ['Baskı ateşinde sinme', 'Pinned by fire']], ['nades', ['El bombası atma', 'Throwing grenades']], ['blind', ['Kimseyi görmesin', 'Blind']], ['gun', ['Ölünce silah düşürme', 'Dropping the weapon']]] }, ON()] },
  god: { cat: 'unit', l: ['Ölümsüzlük', 'Invulnerable'], s: ['{u} ölümsüz: {on}', '{u} invulnerable: {on}'], f: [U(['Birlik', 'Unit']), ON()] },
  sethp: { cat: 'unit', l: ['Can ayarla', 'Set health'], s: ['{u} canı {n}', '{u} health {n}'], f: [U(['Birlik', 'Unit'], false), N('n', ['Can', 'Health'], 100, 1, 10000)] },
  acc: { cat: 'unit', l: ['İsabet ayarla', 'Set accuracy'], s: ['{u} isabeti %{n}', '{u} accuracy {n}%'], f: [U(['Birlik', 'Unit'], false), N('n', ['Yüzde', 'Percent'], 30, 0, 100, '%')] },
  teleport: { cat: 'unit', l: ['Işınla', 'Teleport'], s: ['{u}, {p} noktasına ışınlansın', 'Teleport {u} to {p}'], f: [U(), P()] },
  kill: { cat: 'unit', l: ['Öldür / patlat', 'Kill / destroy'], s: ['{u} ölsün', 'Kill {u}'], f: [U()] },
  remove: { cat: 'unit', l: ['Yok et (iz bırakmadan)', 'Remove'], s: ['{u} kaybolsun', 'Remove {u}'], f: [U()] },
  waves: { cat: 'unit', l: ['Takviyeyi durdur / aç', 'Reinforcements on / off'], s: ['{u} takviyesi: {on}', '{u} reinforcements: {on}'], f: [{ k: 'u', l: ['Birlik', 'Unit'], f: 'ref', to: ['soldier'], def: '' }, ON()] },
  board: { cat: 'unit', l: ['Araca bin', 'Get in a vehicle'], s: ['{u}, {v} aracına binsin', '{u} boards {v}'], f: [U(['Birlik', 'Unit'], false), { k: 'v', l: ['Araç', 'Vehicle'], f: 'ref', to: ['vehicle'], def: '' }] },
  // vehicles
  vgo: { cat: 'veh', l: ['Araç yola çıksın', 'Vehicle drives off'], s: ['{v} yola devam etsin', '{v} drives on'], f: [V()] },
  vstop: { cat: 'veh', l: ['Araç dursun', 'Vehicle stops'], s: ['{v} dursun', '{v} stops'], f: [V()] },
  vspeed: { cat: 'veh', l: ['Araç hızı', 'Vehicle speed'], s: ['{v} hızı {n} mph', '{v} speed {n} mph'], f: [V(), N('n', ['Hız', 'Speed'], 12, 1, 80, 'mph')] },
  unload: { cat: 'veh', l: ['Askerleri indir', 'Unload the men'], s: ['{v} askerleri indirsin', '{v} unloads'], f: [V()] },
  vfire: { cat: 'veh', l: ['Top ateş izni', 'Main gun on / off'], s: ['{v} topu: {on}', '{v} main gun: {on}'], f: [V(), ON(['Ateş etsin', 'Fire'])] },
  vmg: { cat: 'veh', l: ['Makineli ateş izni', 'Machine gun on / off'], s: ['{v} makinelisi: {on}', '{v} machine gun: {on}'], f: [V(), ON(['Ateş etsin', 'Fire'])] },
  vtarget: { cat: 'veh', l: ['Topun hedefini değiştir', 'Change gun target'], s: ['{v} hedefi: {p}', '{v} targets {p}'], f: [V(), P(['Hedef', 'Target'])] },
  vshot: { cat: 'veh', l: ['Tek top atışı', 'One cannon shot'], s: ['{v}, {p} hedefine bir kez ateş etsin', '{v} fires once at {p}'], f: [V(), P(['Hedef', 'Target'])] },
  // talk and sound
  talk: { cat: 'talk', l: ['Konuşma başlat', 'Start a dialogue'], s: ['{t} konuşması', 'Dialogue {t}'], f: [{ k: 't', l: ['Konuşma', 'Dialogue'], f: 'ref', to: ['talk'], def: '' }] },
  say: { cat: 'talk', l: ['Tek replik', 'Say one line'], s: ['{u}: “{text}”', '{u}: “{text}”'], f: [U(['Kim', 'Who'], false), { k: 'snd', l: ['Ses', 'Sound'], f: 'sound', def: '', opt: true }, { k: 'text', l: ['Altyazı', 'Subtitle'], f: 'long', def: '', opt: true }, N('sec', ['Süre (0: ses kadar)', 'Seconds (0: sound length)'], 0, 0, 60, 'sn')] },
  sub: { cat: 'talk', l: ['Altyazı', 'Subtitle'], s: ['Altyazı: “{text}”', 'Subtitle: “{text}”'], f: [TXT, N('sec', ['Süre', 'Seconds'], 4, 1, 60, 'sn')] },
  sound: { cat: 'talk', l: ['Ses çal', 'Play a sound'], s: ['{snd} sesi', 'Sound {snd}'], f: [{ k: 'snd', l: ['Ses', 'Sound'], f: 'sound', def: '' }, { ...P(['Nereden', 'From']), def: '@player' }] },
  music: { cat: 'talk', l: ['Müzik', 'Music'], s: ['Müzik: {m}', 'Music: {m}'], f: [{ k: 'm', l: ['Müzik (boş: sustur)', 'Music (empty: stop)'], f: 'music', def: '', opt: true }] },
  ambient: { cat: 'talk', l: ['Arka plan sesi', 'Background sound'], s: ['Arka plan: {m}', 'Background: {m}'], f: [{ k: 'm', l: ['Ses', 'Sound'], f: 'music', def: '' }] },
  // mission
  obj: { cat: 'mission', l: ['Görev ver', 'Give an objective'], s: ['Görev {n}: “{text}”', 'Objective {n}: “{text}”'], f: [N('n', ['Görev no', 'Number'], 1, 1, 15), TXT, { ...P(['Pusulada göster', 'Show on compass']), opt: true }] },
  objdone: { cat: 'mission', l: ['Görevi tamamla', 'Complete an objective'], s: ['Görev {n} tamam', 'Objective {n} done'], f: [N('n', ['Görev no', 'Number'], 1, 1, 15)] },
  hint: { cat: 'mission', l: ['Ortada yazı', 'Message on screen'], s: ['Yazı: “{text}”', 'Message: “{text}”'], f: [TXT] },
  title: { cat: 'mission', l: ['Büyük başlık', 'Big title'], s: ['Başlık: “{text}”', 'Title: “{text}”'], f: [TXT, N('sec', ['Süre', 'Seconds'], 5, 1, 30, 'sn')] },
  timer: { cat: 'mission', l: ['Geri sayım başlat', 'Start a countdown'], s: ['{sec} sn geri sayım', 'Countdown {sec} s'], f: [N('sec', ['Süre', 'Seconds'], 60, 1, 3600, 'sn'), { ...TXT, opt: true, l: ['Yanındaki yazı', 'Label'] }] },
  timerstop: { cat: 'mission', l: ['Geri sayımı durdur', 'Stop the countdown'], s: ['Geri sayımı durdur', 'Stop the countdown'], f: [] },
  save: { cat: 'mission', l: ['Kayıt noktası', 'Checkpoint'], s: ['Oyunu kaydet', 'Save the game'], f: [] },
  win: { cat: 'mission', l: ['Bölümü bitir', 'Mission complete'], s: ['Bölüm bitti (sonraki: {map})', 'Mission complete (next: {map})'], f: [{ k: 'map', l: ['Sonraki harita (boş: menü)', 'Next map (empty: menu)'], f: 'text', def: '', opt: true }] },
  lose: { cat: 'mission', l: ['Bölümü kaybettir', 'Mission failed'], s: ['Kaybedildi: “{text}”', 'Failed: “{text}”'], f: [{ ...TXT, opt: true }] },
  give: { cat: 'mission', l: ['Silah / eşya ver', 'Give a weapon'], s: ['Oyuncuya {w} ver', 'Give {w}'], f: [{ k: 'w', l: ['Silah', 'Weapon'], f: 'weapon', def: 'thompson' }] },
  strip: { cat: 'mission', l: ['Silahları al', 'Take all weapons'], s: ['Oyuncunun silahlarını al', "Take the player's weapons"], f: [] },
  heal: { cat: 'mission', l: ['Can ve mermi doldur', 'Refill health and ammo'], s: ['Can ve mermi dolsun', 'Refill health and ammo'], f: [] },
  freeze: { cat: 'mission', l: ['Oyuncuyu kilitle', 'Freeze the player'], s: ['Oyuncu kilitli: {on}', 'Player frozen: {on}'], f: [ON(['Kilitli', 'Frozen'])] },
  ride: { cat: 'mission', l: ['Oyuncuyu araca bindir', 'Put the player in a vehicle'], s: ['Oyuncu {v} içinde: {on}', 'Player rides {v}: {on}'], f: [{ k: 'v', l: ['Araç', 'Vehicle'], f: 'ref', to: ['vehicle'], def: '' }, ON(['Binsin (kapalı: insin)', 'Get in (off: get out)'])] },
  black: { cat: 'mission', l: ['Ekranı karart / aç', 'Fade out / in'], s: ['Karartma: {on}', 'Black screen: {on}'], f: [ON(['Kararsın', 'Dark']), N('sec', ['Süre', 'Seconds'], 1, 0, 20, 'sn')] },
  // world
  boom: { cat: 'world', l: ['Patlama', 'Explosion'], s: ['{p} patlasın', 'Explosion at {p}'], f: [P(), N('r', ['Çap', 'Radius'], 300, 0, 3000), N('dmg', ['Hasar', 'Damage'], 300, 0, 5000)] },
  fx: { cat: 'world', l: ['Efekt oynat', 'Play an effect'], s: ['{p}: {fx}', '{fx} at {p}'], f: [P(), { k: 'fx', l: ['Efekt', 'Effect'], f: 'fx', def: 'explosions/explosion1' }] },
  quake: { cat: 'world', l: ['Sarsıntı', 'Shake'], s: ['{sec} sn sarsıntı', 'Shake for {sec} s'], f: [N('n', ['Şiddet (1-10)', 'Strength (1-10)'], 3, 1, 10), N('sec', ['Süre', 'Seconds'], 2, 1, 20, 'sn')] },
  toggle: { cat: 'world', l: ['Göster / gizle, aç / kapat', 'Show / hide, on / off'], s: ['{o}: {on}', '{o}: {on}'], f: [{ k: 'o', l: ['Nesne', 'Object'], f: 'ref', to: ['thing', 'use', 'vehicle'], def: '' }, ON(['Görünsün / çalışsın', 'Visible / on'])] },
  move: { cat: 'world', l: ['Eşyayı taşı', 'Move an object'], s: ['{o}, {p} noktasına {sec} sn içinde gitsin', 'Move {o} to {p} in {sec} s'], f: [{ k: 'o', l: ['Eşya', 'Object'], f: 'ref', to: ['thing'], def: '' }, P(['Nereye', 'To']), N('sec', ['Süre', 'Seconds'], 3, .1, 120, 'sn')] },
  turn: { cat: 'world', l: ['Eşyayı döndür', 'Rotate an object'], s: ['{o} {deg}° dönsün', 'Rotate {o} by {deg}°'], f: [{ k: 'o', l: ['Eşya', 'Object'], f: 'ref', to: ['thing'], def: '' }, N('deg', ['Açı', 'Angle'], 90, -720, 720, '°'), N('sec', ['Süre', 'Seconds'], 1, .1, 60, 'sn')] },
  wreck: { cat: 'world', l: ['Eşyayı patlat', 'Destroy an object'], s: ['{o} parçalansın', 'Destroy {o}'], f: [{ k: 'o', l: ['Eşya', 'Object'], f: 'ref', to: ['thing'], def: '' }] },
  door: { cat: 'world', l: ['Kapıyı aç / kapat', 'Open / close doors'], s: ['{o} kapıları açık: {on}', '{o} doors open: {on}'], f: [{ k: 'o', l: ['Bina', 'Building'], f: 'ref', to: ['door'], def: '' }, ON()] },
  fog: { cat: 'world', l: ['Sisi değiştir', 'Change the fog'], s: ['Sis mesafesi {n}, {sec} sn içinde', 'Fog distance {n} over {sec} s'], f: [N('n', ['Mesafe', 'Distance'], 4000, 300, 30000), N('sec', ['Süre', 'Seconds'], 5, 0, 60, 'sn')] },
  mortar: { cat: 'world', l: ['Havan ateşi', 'Mortar fire'], s: ['{p} çevresine {n} havan düşsün', '{n} shells around {p}'], f: [P(['Nereye', 'Around']), N('r', ['Alan', 'Area'], 700, 0, 6000), N('n', ['Mermi', 'Shells'], 10, 1, 500), N('gap', ['Aralık', 'Interval'], 1.5, .2, 60, 'sn', .1), N('dmg', ['Hasar (0: yalnız görüntü)', 'Damage (0: show only)'], 100, 0, 2000)] },
  tracer: { cat: 'world', l: ['Uzaktan ateş', 'Distant gunfire'], s: ['{p} noktasından {q} yönüne {n} mermi', '{n} rounds from {p} to {q}'], f: [P(['Nereden', 'From']), { ...P(['Nereye', 'To']), k: 'q' }, N('n', ['Mermi', 'Rounds'], 30, 1, 1000), N('gap', ['Aralık', 'Interval'], .12, .05, 5, 'sn', .01), ON(['Gerçek mermi (öldürür)', 'Real bullets (deadly)'])] },
  crowd: { cat: 'world', l: ['Kalabalık hücum', 'Mass charge'], s: ['{n} asker {p} noktasından {q} noktasına koşsun', '{n} men run from {p} to {q}'], f: [P(['Nereden', 'From']), { ...P(['Nereye', 'To']), k: 'q' }, { k: 'ai', l: ['Asker tipi', 'Soldier type'], f: 'ai', def: 'ally_russianarmy_mosin' }, N('n', ['Kaç kişi', 'How many'], 20, 1, 60), N('dead', ['Yolda vurulan', 'Shot on the way'], 40, 0, 100, '%')] },
  collapse: { cat: 'world', l: ['Yık / havaya uçur / yak', 'Bring down / blow up / burn'], s: ['{o}: {how}', '{o}: {how}'], f: [{ k: 'o', l: ['Bina, duvar, eşya ya da araç', 'Building, wall, object or vehicle'], f: 'ref', to: ['thing', 'struct', 'vehicle'], def: '' }, HOW] },
  topple: { cat: 'world', l: ['Ağacı / direği devir', 'Topple a tree or pole'], s: ['{o} devrilsin', 'Topple {o}'], f: [{ k: 'o', l: ['Eşya', 'Object'], f: 'ref', to: ['thing'], def: '' }] },
  kick: { cat: 'unit', self: 'soldier', l: ['Kapıyı tekmeyle aç', 'Kick a door in'], s: ['{u}, {o} kapısını kırsın', '{u} kicks in {o}'], f: [U(['Kim', 'Who'], false), { k: 'o', l: ['Kapı', 'Door'], f: 'ref', to: ['door'], def: '' }] },
  dropgun: { cat: 'unit', l: ['Silahını bıraksın', 'Drop the weapon'], s: ['{u} silahsız kalsın', '{u} without a weapon'], f: [U(['Kim', 'Who'], false)] },
  carry: { cat: 'unit', l: ['Eline eşya ver', 'Carry an object'], s: ['{u} elinde {m} taşısın', '{u} carries {m}'], f: [U(['Kim', 'Who'], false), { k: 'm', l: ['Eşya', 'Object'], f: 'model', def: 'german_field_radio' }] },
  smoke: { cat: 'world', l: ['Üstünden efekt çıksın', 'Effect that follows'], s: ['{o} üstünde {sec} sn {fx}', '{fx} on {o} for {sec} s'], f: [{ k: 'o', l: ['Araç / eşya', 'Vehicle / object'], f: 'ref', to: ['vehicle', 'thing', 'soldier', 'self'], def: '' }, { k: 'fx', l: ['Efekt', 'Effect'], f: 'fx', def: 'smoke/oneshotblacksmokelinger' }, N('sec', ['Süre', 'Seconds'], 30, 1, 3600, 'sn')] },
  relief: { cat: 'unit', l: ['Dost takviyesini aç / kapat', 'Switch allied reinforcements'], s: ['{o} açık: {on}', '{o}: {on}'], f: [{ k: 'o', l: ['Takviye', 'Reinforcements'], f: 'ref', to: ['relief'], def: '' }, ON()] },
  avoid: { cat: 'unit', l: ['Askerler uzak dursun', 'Soldiers keep away'], s: ['{p} çevresinden uzak durulsun: {on}', 'Keep away from {p}: {on}'], f: [P(), N('r', ['Alan', 'Area'], 300, 32, 4000), ON()] },
  drive: { cat: 'mission', l: ['Oyuncu aracı kullansın', 'Player drives a vehicle'], s: ['Oyuncu {v} kullansın: {on}', 'Player drives {v}: {on}'], f: [{ k: 'v', l: ['Araç', 'Vehicle'], f: 'ref', to: ['vehicle'], def: '' }, ON(['Kullansın (kapalı: insin)', 'Drive (off: get out)'])] },
  limit: { cat: 'mission', l: ['Duruşu sınırla', 'Limit the stance'], s: ['Oyuncunun duruşu: {m}', "Player's stance: {m}"], f: [{ k: 'm', l: ['İzin', 'Allowed'], f: 'sel', def: 'all', opts: [['all', ['Hepsi', 'All']], ['noprone', ['Yatmak yok', 'No prone']], ['stand', ['Yalnız ayakta', 'Standing only']], ['crouch', ['Yalnız çömelme', 'Crouch only']], ['prone', ['Yalnız yatarak', 'Prone only']]] }] },
  shock: { cat: 'mission', l: ['Patlama sersemliği', 'Shell shock'], s: ['Oyuncu {sec} sn sersemlesin', 'Shell shock for {sec} s'], f: [N('sec', ['Süre', 'Seconds'], 8, 1, 60, 'sn')] },
  cam: { cat: 'mission', l: ['Film kamerası', 'Film camera'], s: ['Kamera {p} → {q}, {look} yönüne baksın, {sec} sn', 'Camera {p} → {q} looking at {look}, {sec} s'], f: [P(['Nereden', 'From']), { ...P(['Nereye', 'To']), k: 'q' }, { ...P(['Neye baksın', 'Look at']), k: 'look' }, N('sec', ['Süre', 'Seconds'], 5, .5, 120, 'sn', .5)] },
  camend: { cat: 'mission', l: ['Kamerayı oyuncuya ver', 'Back to the player'], s: ['Kamera oyuncuya dönsün', 'Camera back to the player'], f: [] },
  picture: { cat: 'mission', l: ['Tam ekran resim (brifing)', 'Full screen picture (briefing)'], s: ['{img} resmi {sec} sn', 'Picture {img} for {sec} s'], f: [{ k: 'img', l: ['Resim', 'Picture'], f: 'sel', def: 'levelshots/dawnville.dds', opts: 'training pathfinder burnville dawnville carride brecourt chateau powcamp pegasusnight pegasusday dam truckride airfield ship stalingrad redsquare trainstation sewer pavlov factory railyard tankdrivecountry tankdrivetown hurtgen rocket berlin'.split(' ').map(m => [`levelshots/${m}.dds`, [m, m]] as [string, L]) }, N('sec', ['Süre', 'Seconds'], 6, 1, 120, 'sn')] },
  note: { cat: 'mission', l: ['Köşede küçük yazı', 'Small message'], s: ['Küçük yazı: “{text}”', 'Small message: “{text}”'], f: [TXT] },
  ring: { cat: 'mission', l: ['Görev işaretini parlat', 'Flash the objective'], s: ['Görev {n} pusulada parlasın', 'Flash objective {n}'], f: [N('n', ['Görev no', 'Number'], 1, 1, 15)] },
  // flow
  wait: { cat: 'logic', l: ['Bekle', 'Wait'], s: ['{sec} sn bekle', 'Wait {sec} s'], f: [N('sec', ['Saniye', 'Seconds'], 3, 0, 3600, 'sn', .5), N('rnd', ['Rastgele ek süre', 'Random extra'], 0, 0, 600, 'sn', .5)] },
  waitsig: { cat: 'logic', l: ['Sinyali bekle', 'Wait for a signal'], s: ['“{name}” sinyalini bekle', 'Wait for “{name}”'], f: [SIG] },
  signal: { cat: 'logic', l: ['Sinyal gönder', 'Send a signal'], s: ['“{name}” sinyali gönder', 'Send “{name}”'], f: [SIG] },
  setvar: { cat: 'logic', l: ['Sayacı değiştir', 'Change a counter'], s: ['{var}: {m} {n}', '{var}: {m} {n}'], f: [VAR, { k: 'm', l: ['İşlem', 'Do'], f: 'sel', def: 'add', opts: [['add', ['ekle', 'add']], ['set', ['ayarla', 'set to']]] }, N('n', ['Değer', 'Value'], 1, -9999)] },
  runev: { cat: 'logic', l: ['Başka bir olayı çalıştır', 'Run another event'], s: ['{e} çalışsın', 'Run {e}'], f: [{ k: 'e', l: ['Olay', 'Event'], f: 'ref', to: ['event'], def: '' }] },
  setev: { cat: 'logic', l: ['Olayı aç / kapat', 'Switch an event'], s: ['{e} açık: {on}', '{e} enabled: {on}'], f: [{ k: 'e', l: ['Olay', 'Event'], f: 'ref', to: ['event'], def: '' }, ON()] },
  loop: { cat: 'logic', gen: 'list', l: ['Yinele', 'Repeat'], s: ['{n} kez yinele', 'Repeat {n} times'], f: [N('n', ['Kaç kez', 'Times'], 3, 1, 1000), { k: 'acts', l: ['Yapılacaklar', 'Actions'], f: 'acts', def: [] }] },
  pick: { cat: 'logic', gen: 'list', l: ['Rastgele birini yap', 'Do one at random'], s: ['Şunlardan rastgele birini yap', 'Do one of these at random'], f: [{ k: 'acts', l: ['Seçenekler', 'Choices'], f: 'acts', def: [] }] },
  code: { cat: 'logic', gen: 'code', l: ['Özel kod (GSC)', 'Custom code (GSC)'], s: ['Özel kod', 'Custom code'], f: [{ k: 'code', l: ['Kod', 'Code'], f: 'long', def: '' }] },
}
export const ACT_CATS: [string, L][] = [['unit', ['Asker', 'Soldiers']], ['veh', ['Araç', 'Vehicles']], ['talk', ['Konuşma ve ses', 'Speech and sound']], ['mission', ['Görev ve ekran', 'Mission and screen']], ['world', ['Dünya', 'World']], ['logic', ['Akış', 'Flow']]]
export const EV_CATS: [string, L][] = [['time', ['Zaman', 'Time']], ['place', ['Yer', 'Place']], ['unit', ['Asker ve araç', 'Units']], ['thing', ['Nesne', 'Objects']], ['logic', ['Mantık', 'Logic']]]
