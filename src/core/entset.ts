/** Settings of an entity of an original mission in plain words. The value stays what the game reads: a text under a key.
 *  Only keys the game's own loader understands are listed; everything else is shown as it is under "other settings". */
import type { L } from './schema.ts'
export type Keys = Record<string, string>
export interface EntField {
  k: string; l: L; h?: L; on: RegExp; f: 'num' | 'yes' | 'sel' | 'text' | 'ai' | 'link' | 'flag' | 'model'
  /** what the game does when nothing is set */ none?: L; min?: number; max?: number; step?: number; unit?: L; opts?: [string, L][]
  /** stored as the square of what is asked */ sq?: boolean
  /** a number or name shared by things that belong together */ group?: boolean
  bit?: number; /** the flag means the opposite of the question */ inv?: boolean; fine?: boolean; show?: (k: Keys) => boolean
}
const MAN = /^actor_/, TRIG = /^trigger/, TOUCH = /^trigger_(multiple|once|friendlychain|radius)$/, GUN = /^misc_(mg42|turret)$/, CAR = /^script_vehicle$/, WAY = /^info_vehicle_node/, MODEL = /^script_(model|brushmodel|origin)$/, HURT = /^trigger_hurt$/, HIT = /^trigger_damage$/, ITEM = /^(item|weapon|ammo)_/
const s: L = ['sn', 's'], u: L = ['birim', 'units']
const n = (on: RegExp, k: string, tr: string, en: string, min: number, max: number, x: Partial<EntField> = {}): EntField => ({ on, k, l: [tr, en], f: 'num', min, max, step: 1, ...x })
const y = (on: RegExp, k: string, tr: string, en: string, x: Partial<EntField> = {}): EntField => ({ on, k, l: [tr, en], f: 'yes', ...x })
const b = (on: RegExp, bit: number, tr: string, en: string, x: Partial<EntField> = {}): EntField => ({ on, k: 'spawnflags', bit, l: [tr, en], f: 'flag', ...x })
const g = (on: RegExp, k: string, tr: string, en: string, h: L, x: Partial<EntField> = {}): EntField => ({ on, k, l: [tr, en], h, f: 'text', group: true, ...x })
const waits = (k: Keys) => get(k, 'script_delay') === undefined
export const ENTSET: EntField[] = [
  // soldiers
  { on: MAN, k: 'classname', l: ['Asker tipi', 'Soldier type'], f: 'ai' },
  n(MAN, 'count', 'Kaç kez doğabilir', 'How many times he can appear', -1, 100000, { none: ['1', '1'], h: ['Her doğuşta bir eksilir, 0 olunca bir daha gelmez. -1: sınırsız.', 'One less each time; at 0 nobody comes any more. -1: without end.'] }),
  n(MAN, 'script_startinghealth', 'Canı', 'Health', 1, 10000000, { none: ['oyunun kendisi', 'as the game sets it'] }),
  n(MAN, 'script_accuracy', 'İsabeti', 'Accuracy', 0, 10, { step: .05, none: ['oyunun kendisi', 'as the game sets it'], h: ['0: hiç vuramaz, 0,2: normal, 1: keskin nişancı.', '0: never hits, 0.2: normal, 1: a sharpshooter.'] }),
  n(MAN, 'script_accuracystationarymod', 'Dururken isabeti kaç katı', 'Accuracy when standing still, times', 0, 10, { step: .05, none: ['oyunun kendisi', 'as the game sets it'], fine: true }),
  n(MAN, 'script_grenades', 'El bombası', 'Grenades', 0, 50, { none: ['oyunun kendisi', 'as the game sets it'] }),
  n(MAN, 'script_radius', 'Yerinden ne kadar uzaklaşabilir', 'How far he may leave his place', 0, 10000, { step: 16, unit: u, none: ['512', '512'] }),
  n(MAN, 'script_sightrange', 'Görüş uzaklığı', 'Sight range', 0, 20000, { step: 50, unit: u, sq: true, none: ['oyunun kendisi', 'as the game sets it'] }),
  n(MAN, 'script_suppression', 'Üstüne ateş edilince kaç saniye sinsin', 'Seconds he stays down under fire', 0, 60, { step: .1, unit: s, none: ['2', '2'], h: ['0: hiç sinmez.', '0: he never ducks.'] }),
  n(MAN, 'script_followmin', 'Takipte en az kaç nokta geride', 'Follows at least this many points behind', -20, 20, { show: k => /^actor_ally/.test(k.classname), none: ['oyunun kendisi', 'as the game sets it'], h: ['Dostlar oyuncuyu nokta nokta izler. Eksi sayı: oyuncunun önünde gider.', 'Allies follow the player from point to point. Below zero: ahead of the player.'] }),
  n(MAN, 'script_followmax', 'Takipte en çok kaç nokta geride', 'Follows at most this many points behind', -20, 20, { show: k => /^actor_ally/.test(k.classname), none: ['oyunun kendisi', 'as the game sets it'] }),
  { on: MAN, k: 'script_friendname', l: ['Adı', 'Name'], f: 'text', none: ['oyun seçer', 'chosen by the game'], show: k => /^actor_ally/.test(k.classname) },
  { on: MAN, k: 'script_favoriteenemy', l: ['Önce kime saldırsın', 'Whom he attacks first'], f: 'sel', opts: [['', ['En uygun düşmana', 'The best target']], ['player', ['Oyuncuya', 'The player']]] },
  y(MAN, 'script_playerseek', 'Oyuncunun üstüne yürüsün', 'Goes for the player'),
  y(MAN, 'script_delayed_playerseek', 'Oyuncuya yavaş yavaş yaklaşsın', 'Closes in on the player step by step'),
  y(MAN, 'script_patroller', 'Nöbet gezsin', 'Walks a patrol', { h: ['Bağlı olduğu noktadan başlayıp yolu izler. Çatışma başlayınca bırakır.', 'Starts at the point he is linked to and follows the way. Stops when a fight begins.'] }),
  y(MAN, 'script_pacifist', 'Görünce ateş etmesin', 'Holds his fire'),
  y(MAN, 'script_ignoreme', 'Düşmanı onu görmezden gelsin', 'Ignored by his enemies'),
  y(MAN, 'script_seekgoal', 'Yerine varmadan çatışmaya girmesin', 'Reaches his place before he fights', { fine: true }),
  y(MAN, 'script_moveoverride', 'Doğunca olduğu yerde kalsın', 'Stays where he appears', { h: ['Betik söyleyene kadar bağlı olduğu yere gitmez.', 'He does not go to his linked place until a script says so.'], fine: true }),
  y(MAN, 'script_balcony', 'Vurulunca balkondan düşsün', 'Falls from the balcony when shot', { fine: true }),
  y(MAN, 'dontdropweapon', 'Ölünce silahı düşmesin', 'Does not drop his weapon', { fine: true }),
  y(MAN, 'dontdrawoncompass', 'Pusulada görünmesin', 'Not on the compass', { show: k => /^actor_ally/.test(k.classname), fine: true }),
  y(MAN, 'script_nodeathmessage', 'Ölünce haberi yazılmasın', 'No message when he dies', { show: k => /^actor_ally/.test(k.classname), fine: true }),
  y(MAN, 'script_fixbasepose', 'Doğarken T gibi durma hatasını düzelt', 'Fix the stiff pose when he appears', { fine: true }),
  n(MAN, 'script_delay', 'Öldükten kaç saniye sonra yenisi gelsin', 'Seconds until the next one comes', 0, 600, { step: .1, unit: s, none: ['5–9', '5–9'], h: ['Sürekli asker getiren tetiklerde işe yarar.', 'For triggers that keep sending men.'] }),
  n(MAN, 'script_delay_min', 'En az kaç saniye sonra yenisi gelsin', 'Next one after at least', 0, 600, { step: .1, unit: s, show: waits, none: ['5', '5'], h: ['En az ve en çok birlikte verilir.', 'Give both the least and the most.'] }),
  n(MAN, 'script_delay_max', 'En çok kaç saniye sonra yenisi gelsin', 'Next one after at most', 0, 600, { step: .1, unit: s, show: waits, none: ['9', '9'] }),
  n(MAN, 'script_additive_delay', 'Her gelişte bekleme kaç saniye uzasın', 'Wait grows by this each time', 0, 120, { step: .1, unit: s, none: ['1', '1'], fine: true }),
  n(MAN, 'script_prespawn_delay', 'İlk geliş kaç saniye geciksin', 'First one comes later by', 0, 600, { step: .1, unit: s, none: ['0', '0'], fine: true }),
  b(MAN, 1, 'Çağrılınca doğsun', 'Appears when called', { h: ['“Oyun başında” dersen bölüm başlarken haritada durur.', '“At the start”: he stands on the map from the beginning.'] }),
  b(MAN, 2, 'Yer yoksa başka asker silinsin, bu gelsin', 'Comes even when the map is full of men', { h: ['Oyunda aynı anda sınırlı sayıda asker durur. Açık: yer açmak için başka biri silinir.', 'Only so many soldiers fit at a time. On: another one is removed to make room.'] }),
  b(MAN, 4, 'Yer açmak için silinmesin', 'Never removed to make room', { fine: true }),
  b(MAN, 8, 'Doğar doğmaz düşmanın yerini bilsin', 'Knows at once where his enemies are', { fine: true, inv: true, h: ['“Bilmesin” dersen oyuncuyu ancak görünce fark eder.', 'With “No” he notices the player only when he sees them.'] }),
  // triggers
  b(TOUCH, 8, 'Oyuncu girince çalışsın', 'Set off by the player', { inv: true }), b(TOUCH, 1, 'Alman girince çalışsın', 'Set off by Germans'), b(TOUCH, 2, 'Dost girince çalışsın', 'Set off by allies'), b(/^trigger_(multiple|once)$/, 16, 'Araç girince çalışsın', 'Set off by vehicles'),
  n(/^trigger_(multiple|damage)$/, 'wait', 'Yeniden çalışmadan önce kaç saniye geçsin', 'Seconds before it works again', -1, 3600, { step: .05, unit: s, none: ['0,5', '0.5'], h: ['-1: yalnız bir kez çalışır.', '-1: works only once.'] }),
  n(TRIG, 'delay', 'Kaç saniye geç çalışsın', 'Starts later by', 0, 600, { step: .1, unit: s, none: ['0', '0'] }),
  n(TRIG, 'script_delay', 'Betik kaç saniye beklesin', 'Seconds the script waits', -10000, 10000, { step: .1, unit: s, fine: true }),
  n(HURT, 'dmg', 'Verdiği hasar', 'Damage', 0, 1000000, { none: ['5', '5'] }), b(HURT, 1, 'Başta kapalı', 'Off at first'), b(HURT, 2, 'Yalnız oyuncuya zarar versin', 'Harms only the player'), b(HURT, 16, 'Saniyede bir vursun', 'Harms once a second'),
  n(HIT, 'accumulate', 'Toplam kaç hasarda çalışsın', 'Total damage that sets it off', 0, 100000, {}), n(HIT, 'threshold', 'Tek vuruşta en az kaç hasar', 'Least damage of one hit', 0, 100000, {}),
  b(HIT, 1, 'Tabanca işlesin', 'Pistols count', { inv: true }), b(HIT, 2, 'Tüfek işlesin', 'Rifles count', { inv: true }), b(HIT, 4, 'Roket ve top işlesin', 'Rockets and shells count', { inv: true }), b(HIT, 8, 'Patlama işlesin', 'Explosions count', { inv: true }), b(HIT, 32, 'Dipçik işlesin', 'Melee counts', { inv: true }),
  g(TRIG, 'script_killspawner', 'Hangi numaralı askerler artık gelmesin', 'Stops the soldiers with this number', ['Tetik çalışınca aynı numaralı askerlerin doğuşu biter.', 'When it is set off, soldiers with the same number stop coming.']),
  g(TRIG, 'script_autosave', 'Kayıt noktası numarası', 'Checkpoint number', ['Tetik çalışınca oyun kaydedilir.', 'The game is saved when it is set off.'], { group: false }),
  g(TRIG, 'script_exploder', 'Hangi numaralı patlamayı başlatsın', 'Starts the explosion with this number', ['Aynı numaralı parçalar kırılır, uçar ya da yanar.', 'Parts with the same number break, fly or burn.']),
  g(TRIG, 'script_chain', 'Dostların yol zinciri', 'Chain of points for allies', ['Betikler bu zinciri açıp kapatabilir.', 'Scripts can switch this chain on and off.'], { fine: true }), g(TRIG, 'script_kill_chain', 'Hangi zinciri kapatsın', 'Switches off this chain', ['Tetik çalışınca o zincir artık kullanılmaz.', 'That chain is no longer used.'], { fine: true }),
  g(TRIG, 'script_fallback', 'Hangi numaralı askerler geri çekilsin', 'Soldiers with this number fall back', ['Geri çekilme noktalarıyla aynı numara.', 'The same number as the points they fall back to.'], { fine: true }),
  g(TRIG, 'script_mg42auto', 'Hangi numaralı MG serbest ateş etsin', 'Machine guns with this number fire freely', ['', ''], { fine: true }),
  g(TRIG, 'script_fxstart', 'Hangi numaralı efektler başlasın', 'Starts the effects with this number', ['', ''], { fine: true }), g(TRIG, 'script_fxstop', 'Hangi numaralı efektler dursun', 'Stops the effects with this number', ['', ''], { fine: true }),
  g(TRIG, 'script_mortargroup', 'Hangi havan grubu', 'Which mortar group', ['Bu bölgede yalnız o gruptaki noktalara havan düşer.', 'In this area shells fall only on the points of that group.'], { fine: true }),
  { on: TRIG, k: 'ambient', l: ['Girince ortam sesi', 'Ambient sound on entering'], f: 'text', h: ['Görevin ses listesindeki ad. Çoğu görevde outside (dışarısı) ve inside (içerisi) vardır.', 'The name in the sound list of the mission. Most have outside and inside.'], fine: true },
  n(TRIG, 'script_min_friendlies', 'Yanında en az kaç dost olsun', 'Allies that must be there', 0, 20, { fine: true }), y(TRIG, 'script_requires_player', 'Oyuncu içindeyken çalışsın', 'Works only while the player is inside', { fine: true }),
  n(TRIG, 'script_timer', 'Kaç saniye sonra vazgeçsin', 'Gives up after', 0, 600, { unit: s, fine: true }), n(TRIG, 'script_speed', 'Tankın hızı', 'Speed of the tank', 0, 60, { fine: true }),
  // guns
  n(GUN, 'script_burst_min', 'Atış en az kaç saniye sürsün', 'A burst lasts at least', 0, 5000, { step: .1, unit: s, none: ['0,5', '0.5'], h: ['En az ve en çok birlikte verilir.', 'Give both the least and the most.'] }), n(GUN, 'script_burst_max', 'Atış en çok kaç saniye sürsün', 'A burst lasts at most', 0, 5000, { step: .1, unit: s, none: ['2', '2'] }),
  n(GUN, 'script_delay_min', 'İki atış arası en az', 'Pause between bursts at least', 0, 5000, { step: .1, unit: s, none: ['0,1', '0.1'] }), n(GUN, 'script_delay_max', 'İki atış arası en çok', 'Pause between bursts at most', 0, 5000, { step: .1, unit: s, none: ['0,6', '0.6'] }),
  n(GUN, 'leftarc', 'Sola dönüş açısı', 'Turns left by', 0, 180, { unit: ['°', '°'] }), n(GUN, 'rightarc', 'Sağa dönüş açısı', 'Turns right by', 0, 180, { unit: ['°', '°'] }), n(GUN, 'toparc', 'Yukarı dönüş açısı', 'Turns up by', 0, 180, { unit: ['°', '°'] }), n(GUN, 'bottomarc', 'Aşağı dönüş açısı', 'Turns down by', 0, 180, { unit: ['°', '°'] }),
  n(GUN, 'accuracy', 'İsabeti', 'Accuracy', 0, 1, { step: .05 }), n(GUN, 'convergencetime', 'Hedefi tutturması kaç saniye sürsün', 'Seconds until it is on target', 0, 2000, { step: .1, unit: s, h: ['Büyük: önce ıskalar, sonra yavaş yavaş isabet eder.', 'Large: it misses at first and gets closer slowly.'] }), n(GUN, 'maxrange', 'En çok ne kadar uzağa ateş etsin', 'Longest range', 0, 20000, { step: 100, unit: u }), n(GUN, 'damage', 'Verdiği hasar', 'Damage', 0, 10000, {}), n(GUN, 'health', 'Dayanıklılığı', 'Strength', 0, 1e9, { fine: true }),
  { on: GUN, k: 'weaponinfo', l: ['Silah dosyası', 'Weapon file'], f: 'text', fine: true },
  // vehicles and their ways
  n(CAR, 'health', 'Dayanıklılığı', 'Strength', 1, 1000000, { step: 50 }), n(CAR, 'speed', 'Hızı', 'Speed', 0, 200, {}), { on: CAR, k: 'script_team', l: ['Kimin aracı', 'Whose vehicle'], f: 'sel', opts: [['', ['Betik karar verir', 'The script decides']], ['enemy', ['Düşmanın', 'Of the enemy']], ['friendly', ['Bizim', 'Ours']]] },
  n(CAR, 'script_accuracy', 'Top ne kadar şaşsın', 'How far the gun misses', 0, 10000, { step: 10, unit: u, h: ['0: tam vurur. Büyüdükçe mermi hedefin çevresine düşer.', '0: hits exactly. The larger, the further the shells fall from the target.'] }), { on: CAR, k: 'vehicletype', l: ['Araç türü', 'Vehicle type'], f: 'text', fine: true }, b(CAR, 1, 'Oyuncu binebilsin', 'The player can get in', { fine: true }),
  n(WAY, 'speed', 'Buradaki hız', 'Speed here', 0, 400, { h: ['0: sonraki noktada durur.', '0: it stops there.'] }), n(WAY, 'lookahead', 'Virajı ne kadar önceden alsın', 'How early it turns', 0, 20, { step: .1, h: ['Küçük: keskin döner, büyük: geniş döner.', 'Small: sharp turns, large: wide ones.'] }), n(WAY, 'script_delay', 'Burada kaç saniye beklesin', 'Waits here for', 0, 600, { step: .1, unit: s }), b(WAY, 1, 'Yolun başlangıcı', 'Start of the way', { fine: true }),
  g(WAY, 'script_plane', 'Hangi uçak kümesi', 'Which group of planes', ['Aynı numaralı uçaklar birlikte gelir.', 'Planes with the same number come together.'], { fine: true }),
  // objects and points
  g(MODEL, 'script_exploder', 'Hangi numaralı patlamada değişsin', 'Changes with this explosion', ['Tetikteki numarayla aynı olunca birlikte patlar.', 'Goes off together with the trigger of the same number.']),
  n(MODEL, 'script_delay', 'Patlamadan kaç saniye sonra', 'Seconds after the explosion', 0, 600, { step: .1, unit: s }), n(MODEL, 'script_damage', 'Patlamanın hasarı', 'Damage of the explosion', 0, 100000, { step: 50 }), n(MODEL, 'script_radius', 'Patlamanın etki alanı', 'Reach of the explosion', 0, 10000, { step: 10, unit: u, show: k => get(k, 'script_damage') !== undefined }),
  n(MODEL, 'script_delay_min', 'İki kez arası en az', 'Between two times at least', 0, 600, { step: .1, unit: s, fine: true }), n(MODEL, 'script_delay_max', 'İki kez arası en çok', 'Between two times at most', 0, 600, { step: .1, unit: s, fine: true }), n(MODEL, 'script_accuracy', 'Ne kadar şaşsın', 'How far it misses', 0, 10000, { step: 10, unit: u, fine: true }),
  { on: MODEL, k: 'script_team', l: ['Kimin', 'Whose'], f: 'sel', opts: [['', ['Betik karar verir', 'The script decides']], ['enemy', ['Düşmanın', 'Of the enemy']], ['friendly', ['Bizim', 'Ours']]], fine: true }, { on: MODEL, k: 'script_flaktype', l: ['Uçaksavar mürettebatı ne yapsın', 'What the flak crew does'], f: 'sel', opts: [['', ['Yok', 'None']], ['flakair', ['Göğe ateş etsin', 'Fires at the sky']], ['flakairlow', ['Alçaktan ateş etsin', 'Fires low']], ['flaktank', ['Tanklara ateş etsin', 'Fires at tanks']], ['flakpanzer', ['Panzer IV topu', 'Panzer IV gun']]], show: k => /flak/i.test((k.model ?? '') + (get(k, 'script_flaktype') ?? '')) },
  { on: MODEL, k: 'script_fxid', l: ['Hangi efekt', 'Which effect'], f: 'text', h: ['Görevin efekt dosyasındaki ad.', 'The name in the effects file of the mission.'], fine: true }, { on: MODEL, k: 'script_sound', l: ['Hangi ses', 'Which sound'], f: 'text', h: ['Görevin ses listesindeki ad.', 'The name in the sound list of the mission.'], fine: true }, { on: MODEL, k: 'script_earthquake', l: ['Yer sarsıntısı', 'Shaking'], f: 'text', fine: true },
  { on: /^(script|misc)_model$/, k: 'model', l: ['Görünüşü', 'Model'], f: 'model', show: k => !k.model?.startsWith('*') },
  n(/^(script|misc)_model$/, 'modelscale', 'Büyüklüğü', 'Size', .05, 20, { step: .05, none: ['1', '1'], show: k => !!k.model && !k.model.startsWith('*') }),
  n(ITEM, 'count', 'Kaç tane', 'How many', 0, 999, {}),
  // what belongs together
  g(MAN, 'script_killspawner', 'Doğuş numarası', 'Spawn number', ['Aynı numaralı tetik çalışınca bu asker artık gelmez.', 'He stops coming when a trigger with the same number is set off.']),
  g(MAN, 'script_vehiclegroup', 'Hangi araca binsin', 'Which vehicle he rides', ['Aynı numaralı aracın içinde olur.', 'He sits in the vehicle with the same number.']), g(CAR, 'script_vehiclegroup', 'İçindekilerin numarası', 'Number of its crew', ['Aynı numaralı askerler bu araca biner.', 'Soldiers with the same number sit in it.']),
  g(MAN, 'script_mg42', 'Hangi MG’yi kullansın', 'Which machine gun he uses', ['Aynı numaralı MG boş kalınca başına geçer.', 'He takes the gun with the same number when it is free.']), g(GUN, 'script_mg42', 'MG numarası', 'Gun number', ['Aynı numaralı askerler bu silahı boş bırakmaz.', 'Soldiers with the same number keep it manned.']),
  g(MAN, 'script_health', 'Ortak can grubu', 'Shared group number', ['Aynı numaralı askerlerin sayısı düşünce oyun bir olay başlatır.', 'The game acts when the men of this number get few.'], { fine: true }), g(MAN, 'script_delete', 'Biri doğunca öbürleri silinsin', 'One appears, the others go', ['Aynı numaralı askerlerden yalnız biri gelir.', 'Only one man of this number comes.'], { fine: true }), g(MAN, 'script_fallback', 'Geri çekilme numarası', 'Fall back number', ['Aynı numaralı tetik çalışınca geri çekilir.', 'He falls back when the trigger with this number is set off.'], { fine: true }),
  g(MAN, 'script_mg42auto', 'Serbest ateş numarası', 'Free fire number', ['', ''], { fine: true }), g(MAN, 'script_squadname', 'Takımı', 'Squad', ['Betikler takımı bu adla bulur.', 'Scripts find the squad by this name.'], { fine: true }), g(MODEL, 'script_fxstart', 'Efekt başlama numarası', 'Effect start number', ['', ''], { fine: true }), g(MODEL, 'script_fxstop', 'Efekt durma numarası', 'Effect stop number', ['', ''], { fine: true }), g(MODEL, 'script_mortargroup', 'Havan grubu', 'Mortar group', ['', ''], { fine: true }),
  { on: /^(trigger|script_|info_vehicle|misc_(mg42|turret))/, k: 'target', l: ['Bağlı olduğu', 'Linked to'], f: 'link' },
]
/** a key as it is written in this entity: the game does not care about capitals */
export const keyIn = (k: Keys, name: string): string | undefined => k[name] !== undefined ? name : Object.keys(k).find(q => q.toLowerCase() === name.toLowerCase())
export const get = (k: Keys, name: string): string | undefined => { const q = keyIn(k, name); return q === undefined ? undefined : k[q] }
/** the same entity with one key changed, or removed when the value is empty */
export function put(k: Keys, name: string, v: string | undefined): Keys { const q = keyIn(k, name) ?? name; if (v !== undefined && v !== '') return { ...k, [q]: v.replace(/["\n\r]/g, '') }; const { [q]: _, ...r } = k; return r }
export const fieldsOf = (k: Keys): EntField[] => { const c = k.classname ?? ''; return ENTSET.filter(f => f.on.test(c) && (!f.show || f.show(k) || f.f !== 'flag' && get(k, f.k) !== undefined)) }
/** the keys no question speaks about */
export const otherKeys = (k: Keys): string[] => { const F = new Set(fieldsOf(k).filter(f => f.f !== 'flag').map(f => f.k)); return Object.keys(k).filter(q => !F.has(q.toLowerCase()) && !/^(origin|angles?)$/i.test(q)) }
/** what the field shows: a number, a text, or on and off */
export function read(f: EntField, k: Keys): string | number | boolean | undefined {
  const v = get(k, f.k); if (f.f === 'flag') return !!((parseInt(v ?? '0') || 0) & f.bit!) !== !!f.inv
  if (f.f === 'yes') return v !== undefined && !(f.k === 'script_moveoverride' && v !== '1') && !(/^dont/.test(f.k) && v === '0')
  if (v === undefined) return undefined; if (f.f !== 'num') return v
  const x = parseFloat(v); if (!Number.isFinite(x)) return undefined; return f.sq ? Math.round(Math.sqrt(Math.max(0, x))) : x
}
export function write(f: EntField, k: Keys, v: string | number | boolean | undefined): Keys {
  if (v === read(f, k)) return k
  if (f.f === 'flag') { const a = parseInt(get(k, f.k) ?? '0') || 0, on = !!v !== !!f.inv, w = on ? a | f.bit! : a & ~f.bit!; return put(k, f.k, w || get(k, f.k) !== undefined ? String(w) : undefined) }
  if (f.f === 'yes') return put(k, f.k, v ? '1' : undefined)
  if (v === undefined || v === '') return f.f === 'ai' ? k : put(k, f.k, undefined)
  if (f.f === 'num') { const x = Number(v); if (!Number.isFinite(x)) return k; const c = Math.min(f.max!, Math.max(f.min!, x)); return put(k, f.k, String(f.sq ? Math.round(c * c) : +c.toFixed(6))) }
  return put(k, f.k, String(v))
}
/** settings that only work in pairs: the one that is missing */
export const PAIRS: [RegExp, string, string][] = [[/^(actor_|misc_|script_)/, 'script_delay_min', 'script_delay_max'], [/^misc_/, 'script_burst_min', 'script_burst_max']]
export const lacks = (k: Keys): string[] => PAIRS.flatMap(([c, a, b]) => !c.test(k.classname ?? '') ? [] : (get(k, a) === undefined) === (get(k, b) === undefined) ? get(k, a) !== undefined && Number(get(k, b)) < Number(get(k, a)) ? [b] : [] : [get(k, a) === undefined ? a : b])
