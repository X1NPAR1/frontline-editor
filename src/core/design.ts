/** Help for people who do not know what to build: ideas for a mission, its three parts, and a look at what the map still lacks. */
import { VEH } from './schema.ts'
import type { L, Obj, Project } from './schema.ts'
import { objectives } from './objn.ts'
/** what the author wrote for himself; the game never sees it */
export interface Design { a?: string; b?: string; c?: string }
export type Part = 'place' | 'start' | 'goal' | 'twist' | 'end'
export interface Bit { id: string; l: L; /** what it looks like on the map, or what happens */ s: L; /** a ready scene that does it */ ready?: string }
const B = (id: string, tr: string, en: string, s: string, se: string, ready?: string): Bit => ({ id, l: [tr, en], s: [s, se], ...(ready ? { ready } : {}) })
export const PARTS: [Part, L][] = [['place', ['Nerede?', 'Where?']], ['start', ['Nasıl başlıyor?', 'How does it begin?']], ['goal', ['Ne yapılacak?', 'What is the job?']], ['twist', ['Ne ters gidiyor?', 'What goes wrong?']], ['end', ['Nasıl bitiyor?', 'How does it end?']]]
export const BITS: Record<Part, Bit[]> = {
  place: [
    B('village', 'Küçük köy', 'A small village', 'Ortada meydan, çevresinde 6-8 ev, iki sokak. Bir köşede çiftlik.', 'A square in the middle, 6 to 8 houses around it, two streets, a farm in one corner.'),
    B('farm', 'Çiftlik ve tarlalar', 'A farm and its fields', 'Bir ev, bir ahır, taş duvarlar. Çevrede çalı sıralarıyla bölünmüş tarlalar.', 'A house, a barn, stone walls. Around it fields divided by rows of bushes.'),
    B('wood', 'Orman yolu', 'A road through a wood', 'Kıvrılan toprak yol, iki yanda sık ağaç, ortada küçük bir açıklık.', 'A winding dirt road, dense trees on both sides, a small clearing halfway.'),
    B('bridge', 'Köprü ve iki kıyı', 'A bridge and two banks', 'Nehir haritayı böler. Tek geçiş köprüdür; iki kıyıda birkaç ev ve siper.', 'A river cuts the map in two. The bridge is the only way over, with a few houses and cover on both banks.'),
    B('town', 'Yıkık kasaba', 'A ruined town', 'Bir ana cadde, iki yan sokak. Yarısı yıkık evler, enkaz yığınları.', 'One main street and two side streets. Half the houses are ruins, with heaps of rubble.'),
    B('camp', 'Asker kampı', 'An army camp', 'Tel örgüyle çevrili alan, tek kapı, barakalar, kamyonlar, ışıklar.', 'An area with a wire fence, one gate, huts, trucks and lamps.'),
    B('hill', 'Tepe ve siperler', 'A hill with trenches', 'Aşağıdan tepeye çıkan yol. Yolda kum torbaları, tepede top ya da MG.', 'A way up from the foot of the hill, sandbags along it, a gun or an MG on top.'),
    B('manor', 'Malikâne ve bahçesi', 'A manor and its park', 'Büyük bir bina, önünde uzun ağaçlı yol, arkasında bahçe ve küçük bir arka kapı.', 'One large building, a long drive lined with trees, a garden behind it with a small back gate.'),
    B('winter', 'Karlı köy', 'A village in the snow', 'Kar, sis, çam ağaçları. Uzağı az görünür, evlerin ışığı yolu gösterir.', 'Snow, fog, pines. You do not see far and lit windows show the way.'),
    B('depot', 'Depo ve yükleme alanı', 'A depot and loading yard', 'Sandık yığınları, iki büyük bina, geniş bir avlu, avluyu gören bir yüksek yer.', 'Stacks of crates, two large buildings, a wide yard and a high place that overlooks it.')],
  start: [
    B('quiet', 'Sessiz yürüyüşle', 'With a quiet walk', 'Kimse yok. Uzaktan top sesi gelir, oyuncu yolu ve hedefi görür.', 'Nobody is there. Guns rumble far away; the player sees the road and the goal.', 'opening'),
    B('orders', 'Komutanın emriyle', 'With orders', 'Komutan işi iki cümlede anlatır, ekip birlikte yola çıkar.', 'The officer explains the job in two sentences and the squad sets off.', 'orders'),
    B('drop', 'Paraşütle inerek', 'With a parachute jump', 'Oyuncu ekibinden uzağa iner ve önce onları bulur.', 'The player lands away from his men and has to find them first.', 'paradrop'),
    B('truck', 'Kamyonla gelerek', 'With a truck ride', 'Kamyon yolda durur: ileride barikat var, artık yürüyerek.', 'The truck stops: the road is blocked ahead, you go on foot from here.', 'ourtruck'),
    B('guards', 'Nöbetçileri izleyerek', 'By watching the guards', 'İki nöbetçi konuşur. Oyuncu ne zaman ateş edeceğini kendisi seçer.', 'Two guards are talking. The player chooses when to shoot.', 'chatter'),
    B('shells', 'Havan ateşi altında', 'Under mortar fire', 'Hemen koşup ilk siperi bulmak gerekir. Kısa sürsün, on saniye yeter.', 'You have to run to the first cover at once. Keep it short, ten seconds are enough.', 'shelling')],
  goal: [
    B('papers', 'Belgeleri çal', 'Steal the papers', 'Belgeler en iyi korunan evin üst katında durur.', 'They lie upstairs in the house with the most guards.', 'papers'),
    B('prisoner', 'Esiri kurtar', 'Free the prisoner', 'Esirin yeri uzaktan görünür ama yolu dolaşıktır.', 'You see where he is from afar, but the way there is not straight.', 'prisoner'),
    B('radio', 'Telsizi sustur', 'Silence the radio', 'Telsiz durmazsa takviye gelir. Antenini uzaktan göster.', 'If it is not stopped, more enemies come. Let its mast be seen from afar.', 'radiojob'),
    B('bunkers', 'Mevzileri sırayla patlat', 'Blow up the positions one by one', 'Üç mevzi, üç ayrı yoldan. Her biri öbüründen biraz zor.', 'Three positions, each by a way of its own and a little harder than the last.', 'bunkers'),
    B('beacon', 'Çantayı bul, anteni kur', 'Find the bag, set up the antenna', 'Çanta bir yerde, antenin yeri başka yerdedir. Arada mutlaka bir çatışma olsun.', 'The bag is in one place, the antenna goes to another. Put a fight between them.'),
    B('house', 'Evi kat kat temizle', 'Clear a house floor by floor', 'Her katta başka bir durum: mutfak, merdiven, çatı.', 'Something different on every floor: kitchen, stairs, attic.', 'floors'),
    B('officer', 'Kaçan subayı durdur', 'Stop the officer who flees', 'Subay arabasına koşar, oyuncu kestirme yoldan yetişir.', 'He runs for his car and the player catches him by a short cut.', 'officer'),
    B('hold', 'Meydanı tut', 'Hold the square', 'Önce hazırlık için zaman ver, sonra saldırı her seferinde başka yönden gelsin.', 'Give time to get ready, then let each attack come from another side.', 'menwave')],
  twist: [
    B('ambush', 'Yol tuzakmış', 'The road is a trap', 'En rahat görünen yerde iki yandan ateş açılır.', 'Shots come from both sides at the place that looked safest.', 'roadtrap'),
    B('mg', 'MG yolu kesiyor', 'An MG closes the road', 'Önden gidilmez. Oyuncu yan evden geçip arkasına dolanır.', 'You cannot go straight on. The player goes through the house beside it and gets behind it.', 'mgnest'),
    B('tank', 'Tank geliyor', 'A tank arrives', 'Önce sesi duyulur, sonra görünür. Yakında panzerfaust ve sağlam bir siper bulunsun.', 'First you hear it, then you see it. Leave a panzerfaust and solid cover close by.', 'tankwave'),
    B('sniper', 'Keskin nişancı var', 'There is a sniper', 'Ekip siperde kalır, oyuncu çatıdaki parıltıyı arar.', 'The squad stays in cover while the player looks for him on the roofs.', 'sniper'),
    B('counter', 'Karşı saldırı', 'A counter-attack', 'İş bitti sanılırken geldiğin yoldan düşman gelir.', 'It seemed over, then the enemy comes down the road you came by.', 'counter'),
    B('wounded', 'Dostun yaralandı', 'A friend is hit', 'Onu güvenli yere taşımak gerekir. Bir dakika kimse ateş etmesin.', 'He has to be carried to safety. Let nobody shoot for a minute.', 'wounded'),
    B('truckmen', 'Kamyonla takviye', 'Enemies by truck', 'Kamyon yolun sonunda görünür. Oyuncunun mevziye girmek için on saniyesi olsun.', 'The truck shows at the end of the road. Give the player ten seconds to get into position.', 'truckwave')],
  end: [
    B('escape', 'Patlamadan önce kaç', 'Get out before it blows', 'Geldiğin yolu bu kez koşarak geçersin. Süre görünsün.', 'You run back the way you came, with the time on the screen.', 'dam'),
    B('planes', 'Dost uçakları yetişir', 'Friendly planes arrive', 'Son dalga en yakına gelince uçaklar geçer.', 'They pass when the last wave is closest.', 'planes'),
    B('relief', 'Takviye yolu açar', 'Your own men break through', 'Kamyonlar gelir, ekip toplanır, komutan tek cümle söyler.', 'Trucks arrive, the squad gathers, the officer says one sentence.', 'ourtruck'),
    B('flag', 'Bayrağı dik', 'Raise the flag', 'En yüksek yere çıkılır. Bütün harita aşağıda görünür.', 'You climb to the highest place and see the whole map below.', 'flagplant'),
    B('leave', 'Araçla ayrıl', 'Leave by truck', 'Herkes biner, arkada yanan yer görünür, ekran kararır.', 'All get on, the place burns behind you, the picture fades.', 'ending')],
}
/** what does not go together */
const NOT: [string, string][] = [['wood', 'house'], ['wood', 'flag'], ['wood', 'papers'], ['hill', 'house'], ['shells', 'guards'], ['hold', 'counter'], ['hold', 'escape'], ['quiet', 'relief']]
export type Idea = Record<Part, string>
export const bit = (k: Part, id: string): Bit => BITS[k].find(q => q.id === id) ?? BITS[k][0]
export const fits = (i: Idea): boolean => { const S = new Set(Object.values(i)); return !NOT.some(([a, b]) => S.has(a) && S.has(b)) }
/** a new idea; what is held stays, everything else changes */
export function newIdea(old?: Idea, held: Part[] = [], rnd: () => number = Math.random): Idea {
  let last: Idea | undefined; const pick = (k: Part) => { const L = BITS[k].filter(q => q.id !== old?.[k]); return L[Math.floor(rnd() * L.length)].id }
  for (let n = 0; n < 200; n++) { last = Object.fromEntries(PARTS.map(([k]) => [k, old && held.includes(k) ? old[k] : pick(k)])) as Idea; if (fits(last)) break }
  return last!
}
/** the idea as the three parts of a plan */
export function planOf(i: Idea, en: boolean): Required<Design> {
  const t = (l: L) => l[en ? 1 : 0], g = (k: Part) => bit(k, i[k]), line = (b: Bit) => `${t(b.l)}. ${t(b.s)}`
  return en ? { a: `Place: ${line(g('place'))}\nBeginning: ${line(g('start'))}\nThe player sees the goal from afar, then meets 2 or 3 enemies as an easy first fight.`, b: `Job: ${line(g('goal'))}\nTrouble: ${line(g('twist'))}\nAfter it a quiet minute with ammunition and a health pack.`, c: `Last fight: the largest of the mission, in a place the player has seen before.\nEnd: ${line(g('end'))}` }
    : { a: `Yer: ${line(g('place'))}\nBaşlangıç: ${line(g('start'))}\nOyuncu hedefi uzaktan görür, sonra kolay bir ilk çatışmada 2-3 düşmanla karşılaşır.`, b: `İş: ${line(g('goal'))}\nTerslik: ${line(g('twist'))}\nArdından mermi ve sağlık paketi olan sakin bir dakika.`, c: `Son çatışma: görevin en büyüğü, oyuncunun daha önce gördüğü bir yerde.\nBitiş: ${line(g('end'))}` }
}
export interface Seen { id: string; ok: boolean; l: L; /** what to do about it */ s: L; go: 'start' | 'men' | 'jobs' | 'build' | 'road' | 'scene' | 'talk' | 'end' | 'items' | '' }
const METRE = 39.37, dist = (a: Obj, b: Obj) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) / METRE
/** the map measured against the advice of the lessons. Advice only: nothing here stops a mission */
export function lookAt(p: Project): Seen[] {
  const O = p.objs.filter(o => !o.hidden), is = (...k: string[]) => O.filter(o => k.includes(o.t)), me = O.find(o => o.t === 'player'), men = is('soldier').filter(o => !o.d.captive), foes = men.filter(o => !String(o.d.ai).startsWith('ally')), pals = men.filter(o => String(o.d.ai).startsWith('ally')), evs = JSON.stringify(p.events), J = objectives(p)
  const n = (o: Obj) => o.d.count ?? 1, near = me ? foes.filter(f => f.d.start === undefined || f.d.start === 'begin').map(f => dist(me, f)).sort((a, b) => a - b)[0] : undefined, own = !!p.base, cover = is('house', 'building', 'rubble', 'block', 'prop', 'cover', 'coverzone').length + 3 * is('wall').length, crowd = foes.reduce((s, o) => s + n(o), 0)
  const far = me ? Math.max(0, ...[...foes, ...is('use', 'zone', 'battle', 'siege', 'flak')].map(o => dist(me, o))) : 0, kinds = [foes.length > 0, is('battle').length > 0, is('siege').length > 0, is('vehicle').some(o => VEH[o.d.veh]?.gun && !VEH[o.d.veh]?.ally), is('mg', 'flak').length > 0, is('alarm').length > 0].filter(Boolean).length
  const row = (id: string, ok: boolean, tr: string, en: string, s: string, se: string, go: Seen['go'] = ''): Seen => ({ id, ok, l: [tr, en], s: [s, se], go })
  const L = [
    row('start', !!me, 'Oyuncunun başladığı yer belli', 'The player has a place to begin', 'Asker bölümünden oyuncu başlangıcını koy.', 'Place the player start from the Soldiers section.', 'start'),
    row('goal', J.length > 0, 'Oyuncunun bir işi var', 'The player has a job', 'Bölge bölümündeki Hazır görevler’den birini koy.', 'Place one of the ready-made objectives in the Zones section.', 'jobs'),
    row('steps', J.length > 1, 'İş birkaç adımdan oluşuyor', 'The job has several steps', 'İkinci bir görev ekle. Giriş, gelişme ve sonuç için en az iki üç adım gerekir.', 'Add a second objective. Beginning, middle and end need two or three steps.', 'jobs'),
    row('end', evs.includes('"t":"win"'), 'Bölümün bir sonu var', 'The mission has an end', 'Son görev bitince bölümü bitiren bir olay ekle.', 'Add an event that ends the mission after the last objective.', 'end'),
    row('foes', crowd > 0 || is('battle', 'siege').length > 0, 'Düşman var', 'There are enemies', 'İlk çatışma için 2-3 düşman koy.', 'Place 2 or 3 enemies for the first fight.', 'men'),
    row('calm', near === undefined || near >= 25, 'Başlangıç sakin', 'The beginning is calm', `En yakın düşman ${Math.round(near ?? 0)} metrede. Oyuncu çevresine bakabilsin diye en az 25 metre bırak.`, `The nearest enemy is ${Math.round(near ?? 0)} metres away. Leave at least 25 so that the player can look around.`, 'men'),
    row('kinds', kinds > 1, 'Çatışmalar birbirinden farklı', 'The fights differ', 'Hep aynı çatışma sıkar. Bir MG yuvası, tank ya da savunma ekle.', 'The same fight again and again is dull. Add an MG nest, a tank or a defence.', 'scene'),
    row('way', far >= 60, 'Gidilecek bir yol var', 'There is a way to go', `Başlangıçtan en uzak hedef ${Math.round(far)} metre. En az 60 metre olursa görev yolculuk gibi gelir.`, `The farthest goal is ${Math.round(far)} metres from the start. With 60 or more it feels like a journey.`, 'jobs'),
    row('friend', pals.length > 0 || p.talks.length > 0, 'Oyuncu yalnız değil', 'The player is not alone', 'Birkaç dost ya da kısa bir konuşma ekle. Ne yapılacağını onlar söylesin.', 'Add a few friends or a short talk. Let them say what to do.', 'talk'),
    row('rest', is('item').length > 0 || is('spawnpt').length > 0 && evs.includes('"t":"save"') || evs.includes('"t":"save"'), 'Dinlenecek bir yer var', 'There is a place to rest', 'Büyük çatışmadan sonra mermi, sağlık paketi ve kayıt noktası koy.', 'After a large fight place ammunition, a health pack and a save point.', 'items')]
  if (!own) L.splice(6, 0,
    row('cover', cover >= Math.max(8, crowd), 'Saklanacak yer yeterli', 'There is enough cover', 'Duvar, sandık, enkaz ya da ağaç ekle. Siperler arası 3-6 metre olsun.', 'Add walls, crates, rubble or trees, 3 to 6 metres from one cover to the next.', 'build'),
    row('road', is('road', 'river', 'wall').length > 0, 'Yolu gösteren bir şey var', 'Something shows the way', 'Bir yol çiz. Oyuncu nereye gideceğini sormadan anlar.', 'Draw a road. The player knows where to go without asking.', 'road'),
    row('mark', O.some(o => o.t === 'building' || o.t === 'house' && (o.d.fl ?? 1) > 1 || o.t === 'mount' || o.t === 'flak'), 'Uzaktan görünen bir yer var', 'Something can be seen from afar', 'Hedefin yanına yüksek bir bina koy. Oyuncu ona bakarak yönünü bulur.', 'Put a high building beside the goal. The player finds his way by it.', 'build'))
  return L
}
