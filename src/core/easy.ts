/** The easy mode: for every kind of thing at most six settings, asked as questions; a short list of actions, events and conditions.
 *  It only changes what is shown. Nothing here is stored in a project. */
import { KINDS, defaults } from './schema.ts'
import type { Field, L } from './schema.ts'
export const EASYMAX = 6
interface Q { k: string; l?: L; steps?: [any, L][]; only?: string[] }
const q = (k: string, tr?: string, en?: string, x: Partial<Q> = {}): Q => ({ k, ...(tr ? { l: [tr, en!] as L } : {}), ...x })
const S3 = (a: any, b: any, c: any, l: [L, L, L] = [['Az', 'Few'], ['Orta', 'Medium'], ['Çok', 'Many']]): [any, L][] => [[a, l[0]], [b, l[1]], [c, l[2]]]
const POWER: L[] = [['Zayıf', 'Weak'], ['Normal', 'Normal'], ['Güçlü', 'Strong']], SIZE: [L, L, L] = [['Küçük', 'Small'], ['Orta', 'Medium'], ['Büyük', 'Large']], WIDE: [L, L, L] = [['Dar', 'Narrow'], ['Orta', 'Medium'], ['Geniş', 'Wide']], HIGH: [L, L, L] = [['Alçak', 'Low'], ['Orta', 'Medium'], ['Yüksek', 'High']]
const PW = (a: number, b: number, c: number): [any, L][] => S3(a, b, c, POWER as [L, L, L])
export const EASY: Record<string, Q[]> = {
  player: [q('chute'), q('ch', 'Uçak ne kadar yüksekte?', 'How high is the plane?', { steps: S3(1200, 1600, 2400, HIGH) })],
  soldier: [q('ai', 'Kim olsun?', 'Who is it?'), q('count', 'Kaç kişi?', 'How many?'), q('task', 'Ne yapsın?', 'What does he do?'), q('wp', 'Nereden başlasın?', 'Where does he start?'), q('post', 'Nereyi korusun?', 'What does he guard?'), q('fdist', 'Bana ne kadar yakın dursun?', 'How close to me?', { steps: S3(110, 280, 650, [['Yanımda', 'Beside me'], ['Yakında', 'Near'], ['Uzakta', 'Spread out']]) }), q('start', 'Ne zaman gelsin?', 'When does he come?'), q('delay', 'Kaç saniye sonra?', 'After how many seconds?'), q('chute', 'Paraşütle insin', 'Comes by parachute'), q('ch', 'Uçak ne kadar yüksekte?', 'How high is the plane?', { steps: S3(1200, 1600, 2400, HIGH) }), q('hp', 'Ne kadar güçlü?', 'How strong?', { steps: PW(50, 100, 300) })],
  wp: [q('pace', 'Buraya nasıl gelsin?', 'How does he get here?')],
  vehicle: [q('veh', 'Hangi araç?', 'Which vehicle?'), q('route', 'Nereye gitsin?', 'Where does it go?'), q('start', 'Ne zaman gelsin?', 'When does it come?'), q('delay', 'Kaç saniye sonra?', 'After how many seconds?'), q('men', 'Kim binsin?', 'Who is inside?'), q('fire', 'Ne zaman ateş etsin?', 'When does it fire?'), q('hp', 'Ne kadar dayanıklı?', 'How strong?', { steps: PW(400, 1000, 3000) }), q('god', 'Hiç patlamasın', 'Never blows up')],
  vwp: [q('speed', 'Buradaki hız', 'Speed here', { steps: [[0, ['Aynı', 'Same']], [5, ['Yavaş', 'Slow']], [25, ['Hızlı', 'Fast']]] })],
  flak: [q('gun', 'Hangi top?', 'Which gun?'), q('job', 'Mürettebat ne yapsın?', 'What does the crew do?'), q('target', 'Neye ateş etsin?', 'What does it fire at?'), q('men', 'Başında kim var?', 'Who is at the gun?'), q('puse', 'Oyuncu kullanabilsin', 'The player can use it'), q('bomb', 'Oyuncu bomba kurabilsin', 'The player can plant a bomb')],
  mg: [q('manned', 'Başında asker var', 'A soldier is at it'), q('ai', 'Kim kullansın?', 'Who uses it?'), q('refill', 'Ölünce yenisi geçsin', 'Another one takes over')],
  cover: [q('cov', 'Nasıl siper?', 'What kind of cover?'), q('side', 'Kim kullansın?', 'Who uses it?')],
  zone: [q('fx', 'Burası tehlikeli mi?', 'Is it dangerous?')], point: [],
  use: [q('mode', 'Oyuncu ne yapsın?', 'What does the player do?'), q('obj', 'Haritadaki hangi eşya?', 'Which object on the map?'), q('fuse', 'Kaç saniyede patlasın?', 'Fuse'), q('kills', 'Patlayınca bunlara olsun', 'What it blows up'), q('acts', 'Sonra ne olsun?', 'What happens then?'), q('glow', 'Yanıp sönsün', 'Pulses')],
  item: [q('item', 'Hangi eşya?', 'Which item?'), q('box', 'Tek mi, kutu mu?', 'Single or a box?'), q('cnt', 'Kaç tane?', 'How many?'), q('glow', 'Yanıp sönsün', 'Pulses')],
  prop: [q('model', 'Hangi eşya?', 'Which object?'), q('scale', 'Ne kadar büyük?', 'How large?'), q('solid', 'İçinden geçilmesin', 'Cannot be walked through'), q('shove', 'Araç çarpınca?', 'When a vehicle hits it?')],
  plants: [q('mix', 'Ne büyüsün?', 'What grows here?'), q('dens', 'Ne kadar sık?', 'How dense?', { steps: S3(20, 45, 80, [['Seyrek', 'Sparse'], ['Orta', 'Medium'], ['Sık', 'Dense']]) }), q('round', 'Yuvarlak alan', 'Round area')],
  part: [q('door', 'Kapı olarak açılsın', 'Opens as a door'), q('hide', 'Başta gizli', 'Hidden at first')], ent: [q('keys0')],
  building: [q('noin', 'İçine girilemesin', 'Nobody can go in'), q('dkind', 'Kapılar nasıl?', 'What are the doors like?'), q('ents', 'Eşyalı olsun', 'Furnished'), q('rub', 'İçeride enkaz', 'Rubble inside'), q('hfire', 'İçeride kaç yer yansın?', 'How many fires inside?'), q('burn', 'Yanık izi', 'Burn marks')],
  window: [q('w', 'Ne kadar geniş?', 'How wide?'), q('h', 'Ne kadar yüksek?', 'How high?'), q('frame', 'Çerçevesi olsun', 'With a frame')],
  rubble: [q('mat', 'Neyin yıkıntısı?', 'Rubble of what?'), q('beams', 'İçinde tahta ve taş', 'With beams and stones'), q('burn', 'Yanmış', 'Burnt'), q('hfire', 'Kaç yer yansın?', 'How many fires?')],
  house: [q('noin', 'İçine girilemesin', 'Nobody can go in'), q('fl', 'Kaç kat?', 'How many storeys?'), q('style', 'Dışı nasıl görünsün?', 'What does it look like?'), q('roof', 'Çatı', 'Roof'), q('use', 'İçi nasıl olsun?', 'What is inside?'), q('damage', 'Sağlam mı, yıkık mı?', 'Whole or ruined?', { steps: [[0, ['Sağlam', 'Whole']], [1, ['Hasarlı', 'Damaged']], [2, ['Yıkık', 'Ruined']]] }), q('dkind', 'Kapılar nasıl?', 'What are the doors like?')],
  wall: [q('line', 'Ne olsun?', 'What is it?'), q('h', 'Ne kadar yüksek?', 'How high?', { steps: S3(48, 80, 140, HIGH) }), q('bend', 'Köşeli mi, kıvrımlı mı?', 'Corners or curves?', { steps: [[0, ['Köşeli', 'Corners']], [100, ['Kıvrımlı', 'Curved']]] }), q('closed', 'Uçları birleşsin', 'Join the ends'), q('crush', 'Araç çarpınca kırılsın', 'Breaks when a vehicle hits it')],
  road: [q('line', 'Nasıl bir yol?', 'What kind of road?'), q('w', 'Ne kadar geniş?', 'How wide?', { steps: S3(120, 220, 360, WIDE) }), q('bend', 'Köşeli mi, kıvrımlı mı?', 'Corners or curves?', { steps: [[0, ['Köşeli', 'Corners']], [100, ['Kıvrımlı', 'Curved']]] })],
  river: [q('w', 'Ne kadar geniş?', 'How wide?', { steps: S3(160, 480, 960, WIDE) }), q('deep', 'Ne kadar derin?', 'How deep?', { steps: S3(32, 96, 160, [['Sığ', 'Shallow'], ['Orta', 'Medium'], ['Derin', 'Deep']]) }), q('tex', 'Nasıl bir su?', 'What kind of water?')],
  brk: [q('by', 'Ne kırsın?', 'What breaks it?'), q('hits', 'Kaç mermide kırılsın?', 'How many bullets?')],
  edge: [q('bend', 'Köşeli mi, kıvrımlı mı?', 'Corners or curves?', { steps: [[0, ['Köşeli', 'Corners']], [60, ['Yumuşak', 'Soft']], [100, ['Kıvrımlı', 'Curved']]] }), q('hill', 'Dışarısı ne kadar yükselsin?', 'How high does the land outside rise?', { steps: [[0, ['Düz', 'Flat']], [220, ['Tepe', 'Hill']], [500, ['Dağ gibi', 'Like a mountain']]] }), q('deco', 'Sınır boyunca ne olsun?', 'What stands along the border?')],
  border: [q('who', 'Kimi durdursun?', 'Who does it stop?'), q('off', 'Senaryo açana kadar kapalı', 'Off until the scenario turns it on')],
  block: [q('shape', 'Hangi şekil?', 'Which shape?'), q('look', 'Görünsün mü?', 'Is it seen?'), q('tex', 'Neyden yapılmış?', 'Made of what?'), q('h', 'Ne kadar yüksek?', 'How high?', { steps: S3(32, 64, 160, HIGH) }), q('glass', 'Cam gibi kırılsın', 'Breaks like glass')],
  door: [q('dkind', 'Kapı nasıl?', 'What is the door like?'), q('flip', 'Öbür yana açılsın', 'Opens the other way')],
  water: [q('tex', 'Nasıl bir su?', 'What kind of water?'), q('deep', 'Ne kadar derin?', 'How deep?')], ladder: [q('h', 'Ne kadar yüksek?', 'How high?')], climb: [q('how', 'Nasıl geçsin?', 'How does he get over?'), q('both', 'İki yönlü', 'Both ways')], spawnpt: [],
  battle: [q('ai', 'Kim gelsin?', 'Who comes?'), q('count', 'Her seferde kaç kişi?', 'How many at a time?'), q('loops', 'Kaç kez gelsinler?', 'How many waves?'), q('from', 'Nereden gelsinler?', 'Where from?'), q('to', 'Nereye gitsinler?', 'Where to?'), q('help', 'Araç da gelsin mi?', 'Vehicles too?')],
  live: [q('scn', 'Hangi sahne?', 'Which scene?'), q('start', 'Ne zaman gelsin?', 'When does it come?'), q('delay', 'Kaç saniye sonra?', 'After how many seconds?'), q('god', 'Ölmesinler', 'Cannot die')],
  alarm: [q('shot', 'Ateş edersem alarm', 'Alarm when I shoot'), q('see', 'Kaçtan görürlerse?', 'Seen from how far?', { steps: [[0, ['Hiç', 'Never']], [400, ['Yakından', 'Near']], [900, ['Uzaktan', 'Far']]] }), q('hurt', 'Biri yaralanırsa alarm', 'Alarm when one is hurt'), q('quiet', 'O ana kadar sakin dursunlar', 'Calm until then'), q('siren', 'Siren kaç saniye çalsın?', 'How long does the siren sound?')],
  relief: [q('ai', 'Kim gelsin?', 'Who comes?'), q('min', 'En az kaç kişi kalayım?', 'Keep at least how many?'), q('total', 'Toplam kaç kişi gelsin? (0: sınırsız)', 'How many in all? (0: no limit)'), q('from', 'Nereden gelsinler?', 'Where from?')],
  light: [q('power', 'Ne kadar parlak?', 'How bright?'), q('color', 'Renk', 'Colour'), q('corona', 'Parıltısı görünsün', 'Shows a glow')], fx: [q('fx', 'Ne görünsün?', 'What is shown?'), q('every', 'Kaç saniyede bir?', 'How often?'), q('off', 'Başta kapalı', 'Off at first')],
  noise: [q('sound', 'Hangi ses?', 'Which sound?'), q('mode', 'Nasıl çalsın?', 'How does it play?'), q('vol', 'Ne kadar yüksek?', 'How loud?')],
}
/** these are pulled on the map or came with the model: no need to talk about them */
const SIZES = new Set(['w', 'l', 'h', 'seed', 'rooms', 'sx', 'sy', 'sz'])
export const EASYACTS = ['spawn', 'go', 'attack', 'defend', 'follow', 'garrison', 'nade', 'mg', 'kick', 'board', 'unload', 'vgo', 'say', 'sound', 'obj', 'objdone', 'hint', 'give', 'heal', 'save', 'boom', 'airraid', 'vwaves', 'wait', 'win', 'lose']
export const EASYEVENTS = ['start', 'time', 'enter', 'leave', 'dead', 'left', 'used', 'blown', 'dooropen', 'talked', 'objend']
export const EASYCONDS = ['wiped', 'objis', 'inzone', 'alive', 'wasblown', 'wasopen', 'wastalk']
const same = (a: any, b: any) => a === b || JSON.stringify(a ?? null) === JSON.stringify(b ?? null) || (a === '' || a === undefined || a === null || Array.isArray(a) && !a.length) && (b === '' || b === undefined || b === null || Array.isArray(b) && !b.length)
/** what the easy mode shows for this thing, and whether a setting it hides has been changed */
export function easyFields(t: string, d: Record<string, any>, skip: string[] = []): { fs: Field[]; hidden: Field[] } {
  const all = KINDS[t].fields, full = { ...defaults(all), ...d }, E = EASY[t] ?? [], fs: Field[] = []
  for (const e of E) { const f = all.find(x => x.k === e.k); if (!f || skip.includes(e.k) || f.show && !f.show(full)) continue; if (fs.length >= EASYMAX) break; fs.push({ ...f, adv: false, help: undefined, ...(e.l ? { l: e.l } : {}), ...(e.steps ? { f: 'steps', opts: e.steps as any } : {}) }) }
  return { fs, hidden: all.filter(f => !fs.some(x => x.k === f.k) && !skip.includes(f.k) && !SIZES.has(f.k) && !(f.show && !f.show(full)) && !same(full[f.k], f.def)) }
}
