import type { Field } from './schema.ts'
type L = [string, string]
/** What the two choices of a yes / no question are called: “İnsin / İnmesin”, never on and off.
 *  Turkish has the verb at the end, so the question loses it: “Paraşütle: İnsin | İnmesin”. */
export interface Words { l: L; yes: L; no: L }
/** by the Turkish label: shorter question, yes, no; English yes, no. What is not listed is made from the verb */
const LIST: Record<string, [string, string, string, string?, string?, string?]> = {
  'Kimse giremiyorsa içi': ['Kimse giremiyorsa içi', 'Çizilmesin', 'Çizilsin', 'When nobody can get in, the inside', 'Is left out', 'Is drawn'],
  'Kapı oyun başında açık dursun': ['Oyun başında kapı', 'Açık dursun', 'Kapalı dursun', 'At the start the door', 'Stands open', 'Is shut'],
  'Açılsın': ['F’ye basınca', 'Açılsın', 'Açılmasın', 'When F is pressed', 'Opens', 'Stays shut'], 'Kırılsın': ['Vurulunca', 'Kırılsın', 'Kırılmasın', 'When hit', 'Breaks', 'Holds'],
  'Merdivenin iki yanında alçak duvar': ['Merdivenin iki yanında alçak duvar', 'Olsun', 'Olmasın', 'Low walls beside the steps', 'With', 'Without'],
  'Ölmez': ['Vurulunca', 'Ölmesin', 'Ölebilsin', 'When shot', 'Cannot die', 'Can die'],
  'Ölmesinler': ['Vurulunca', 'Ölmesinler', 'Ölebilsinler', 'When shot', 'Cannot die', 'Can die'],
  'Patlayamaz (hasar almaz)': ['Vurulunca', 'Hasar almasın', 'Hasar alsın', 'When shot', 'Takes no damage', 'Takes damage'],
  'Görünce ateş etme': ['Düşmanı görünce', 'Ateş etmesin', 'Ateş etsin', 'When he sees the enemy', 'Holds his fire', 'Shoots'],
  'Görünce ateş etmesin': ['Düşmanı görünce', 'Ateş etmesin', 'Ateş etsin', 'When he sees the enemy', 'Holds his fire', 'Shoots'],
  'Yoldayken ateş etme': ['Yoldayken', 'Ateş etmesin', 'Ateş etsin', 'On the way', 'Holds fire', 'Shoots'],
  'Yerinden kıpırdamasın': ['Yerinden', 'Kıpırdamasın', 'Ayrılabilsin', 'His place', 'Never leaves it', 'May leave it'],
  'Esir olarak başlasın': ['Başta', 'Esir olsun', 'Serbest olsun', 'At first', 'Prisoner', 'Free'],
  'Ölünce sağlık çantası bırakabilir': ['Ölünce sağlık çantası', 'Bırakabilsin', 'Bırakmasın', 'Health pack when he dies', 'May drop one', 'Never'],
  'Ölünce silahı düşmesin': ['Ölünce silahı', 'Düşmesin', 'Düşsün', 'His weapon when he dies', 'Is gone', 'Falls'],
  'Kovalasın (konvoy değil)': ['Öndeki aracı', 'Kovalasın', 'Konvoyla izlesin', 'The vehicle ahead', 'Chase it', 'Follow in convoy'],
  'Şoför': ['Şoförü', 'Olsun', 'Olmasın', 'Driver', 'Has one', 'Has none'],
  'Makineli tüfek takılı': ['Üstünde makineli tüfek', 'Olsun', 'Olmasın', 'Machine gun on it', 'Has one', 'Has none'],
  'Başında asker var': ['Başında asker', 'Olsun', 'Olmasın', 'Man at the gun', 'Has one', 'Has none'],
  'Bu yasağı senaryo başlatsın': ['Yasak ne zaman başlasın', 'Senaryo söyleyince', 'Oyun başında', 'The ban begins', 'When the scenario says so', 'At the start'],
  'Önüne mayın levhaları koy': ['Önüne mayın levhası', 'Konsun', 'Konmasın', 'Mine signs around it', 'Put up', 'None'],
  'Aç / kapa olarak çalışsın': ['F’ye her basışta', 'Bir açılsın bir kapansın', 'Hep aynı işi yapsın', 'Each press of F', 'Switches over', 'Does the same'],
  'Çizdiğin şeklin içini de doldur': ['Çizdiğin şeklin içi', 'Dolsun', 'Boş kalsın', 'Inside the shape', 'Filled', 'Left empty'],
  'Kapalı başla': ['Oyun başında', 'Çalışmasın', 'Çalışsın', 'At the start', 'Not working', 'Working'],
  'Kapalı başla (senaryo açınca gelir)': ['Oyun başında', 'Olmasın, senaryo getirsin', 'Olsun', 'At the start', 'Not there, the scenario brings it', 'There'],
  'Gizli başla': ['Oyun başında', 'Görünmesin', 'Görünsün', 'At the start', 'Hidden', 'Visible'],
  'Çarpışma var': ['İçinden', 'Geçilemesin', 'Geçilsin', 'Walking through it', 'Not possible', 'Possible'],
  'Yumuşak hızlan ve yavaşla': ['Kalkışı ve duruşu', 'Yumuşak olsun', 'Ani olsun', 'Starts and stops', 'Gently', 'At once'],
  'İçinde hava değişsin': ['İçine girince hava', 'Değişsin', 'Aynı kalsın', 'Weather in here', 'Changes', 'Stays the same'],
  'Çıkınca hava eskisine dönsün': ['Çıkınca hava', 'Eskisine dönsün', 'Böyle kalsın', 'After leaving', 'The old weather returns', 'It stays like this'],
  'Yuvarlak alan': ['Alanın şekli', 'Yuvarlak', 'Köşeli', 'Shape of the area', 'Round', 'Square'],
  'İçindeki zemin de gelsin': ['İçindeki zemin', 'Birlikte gelsin', 'Yerinde kalsın', 'The ground inside', 'Comes along', 'Stays'],
  'F ile açılan kapı': ['F tuşuyla', 'Kapı gibi açılsın', 'Açılmasın', 'With F', 'Opens like a door', 'Does not open'],
  'Süs bina (girilemez, içi caulk)': ['Oyuncu içine', 'Giremesin (süs bina)', 'Girebilsin', 'The player', 'Cannot go in (for show)', 'Can go in'],
  'Senaryo yakana kadar sönük': ['Oyun başında ateşi', 'Sönük olsun', 'Yansın', 'Its fire at the start', 'Out', 'Burning'],
  'İçinde kiriş, tahta, taş': ['İçinde kiriş, tahta, taş', 'Olsun', 'Olmasın', 'Beams, planks, stones', 'With them', 'Without'],
  'Yanmış, çevresi kara': ['Çevresi', 'Yanık olsun', 'Temiz olsun', 'Around it', 'Burnt', 'Clean'],
  'Merdiven': ['Merdiveni', 'Olsun', 'Olmasın', 'Stairs', 'With', 'Without'], 'Baca': ['Bacası', 'Olsun', 'Olmasın', 'Chimney', 'With', 'Without'],
  'Pencere panjurları': ['Pencerelerin panjuru', 'Olsun', 'Olmasın', 'Window shutters', 'With', 'Without'], 'Çerçeve': ['Çerçevesi', 'Olsun', 'Olmasın', 'Frame', 'With', 'Without'],
  'Tavanda lamba': ['Tavanda lamba', 'Olsun', 'Olmasın', 'Ceiling lamp', 'With', 'Without'], 'Ek bina var': ['Ek bina', 'Olsun', 'Olmasın', 'Extension', 'With', 'Without'],
  'Otomatik siper': ['Siper yerlerini program', 'Kendisi bulsun', 'Bulmasın', 'Cover places', 'Found by the program', 'Not found'],
  'Çatı içeriden görünsün (tavansız)': ['Tavanı', 'Olmasın, çatı görünsün', 'Olsun', 'Ceiling', 'None, the roof is seen', 'With one'],
  'Çatıyı çevir': ['Çatının yönü', 'Çevrilsin', 'Böyle kalsın', 'Direction of the roof', 'Turned', 'As it is'], 'Dokuyu çevir': ['Dokunun yönü', 'Çevrilsin', 'Böyle kalsın', 'Direction of the texture', 'Turned', 'As it is'],
  'Uçları birleştir': ['İki ucu', 'Birleşsin', 'Açık kalsın', 'The two ends', 'Joined', 'Left open'],
  'Ortası yıkık': ['Ortası', 'Yıkık olsun', 'Sağlam olsun', 'The middle', 'Broken', 'Whole'],
  'Kırılmasın, yalnız olay çalışsın': ['Vurulunca', 'Kırılmasın, yalnız olay çalışsın', 'Kırılsın', 'When hit', 'Only the event runs', 'Breaks'],
  'Toz ve ses': ['Kırılırken toz ve ses', 'Çıksın', 'Çıkmasın', 'Dust and sound', 'With', 'Without'],
  'Ağaçların arkasında zemin bitsin': ['Ağaçların arkasında zemin', 'Bitsin', 'Devam etsin', 'The ground behind the trees', 'Ends', 'Goes on'],
  'Düz taban: üst kat, kapı ya da pencere içi': ['Alt kenarı', 'Dümdüz olsun', 'Yeri izlesin', 'Its lower edge', 'Level', 'Follows the ground'],
  'Menteşe öbür yanda': ['Menteşesi', 'Öbür yanda', 'Bu yanda', 'Hinge', 'On the other side', 'On this side'],
  'İki yönlü': ['Buradan', 'İki yöne geçilsin', 'Tek yöne geçilsin', 'Crossed', 'Both ways', 'One way'],
  'Bitince kaydet': ['Bitince oyun', 'Kaydedilsin', 'Kaydedilmesin', 'Game at the end', 'Saved', 'Not saved'],
  'Bölgenin dışındakiler de': ['Bölgenin dışındakiler', 'Onlar da duysun', 'Duymasın', 'Those outside the area', 'Hear it too', 'Do not hear it'],
  'Bölgede ateş edersem': ['Bölgede ateş edersem alarm', 'Verilsin', 'Verilmesin', 'When I shoot inside the area', 'Alarm', 'No alarm'],
  'Biri yaralanırsa': ['Biri yaralanırsa alarm', 'Verilsin', 'Verilmesin', 'When one of them is hurt', 'Alarm', 'No alarm'],
  'Parıltı (lamba çevresinde hale)': ['Lambanın çevresinde parıltı', 'Olsun', 'Olmasın', 'Glow around the lamp', 'With', 'Without'],
  'Asker haritada yoksa çağır': ['Asker haritada yoksa', 'Çağrılsın', 'Çağrılmasın'], 'Ekip haritada yoksa çağır': ['Ekip haritada yoksa', 'Çağrılsın', 'Çağrılmasın'],
  'En yakın siperlere (seçmeden)': ['Hangi siperlere', 'En yakındakilere', 'Seçtiklerime', 'Which cover', 'The nearest', 'The ones I choose'],
  'Ateş edene kadar ölmesin': ['Ateş edene kadar', 'Ölmesin', 'Ölebilsin', 'Until he has fired', 'Cannot die', 'Can die'], 'Kapı kırılana kadar ölmesin': ['Kapı kırılana kadar', 'Ölmesin', 'Ölebilsin', 'Until the door is open', 'Cannot die', 'Can die'],
  'İsteğe bağlı görev': ['Bu görev', 'İsteğe bağlı olsun', 'Zorunlu olsun', 'This objective', 'Optional', 'Required'],
  'Hedef yok olunca kendiliğinden tamamlansın': ['Hedef yok olunca görev', 'Kendisi tamamlansın', 'Senaryoyu beklesin', 'When the target is gone', 'Done by itself', 'Waits for the scenario'],
  'Bu sırada oyuncu kıpırdayamasın': ['Bu sırada oyuncu', 'Kıpırdayamasın', 'Yürüyebilsin', 'The player meanwhile', 'Cannot move', 'Can walk'],
  'Sonunda ekran açılsın (kapalı: siyah kalsın)': ['Sonunda ekran', 'Açılsın', 'Siyah kalsın', 'The screen at the end', 'Opens', 'Stays black'],
  'Pencerede kalıp oradan ateş etsin': ['Sonra pencerede', 'Kalıp ateş etsin', 'Kalmasın', 'Afterwards at the window', 'Stays and shoots', 'Leaves'],
  'Komutan sırayla herkese baksın': ['Komutan sırayla herkese', 'Baksın', 'Bakmasın'], 'Her birinde yıldız olsun': ['Her birinin pusulada yıldızı', 'Olsun', 'Olmasın', 'A star for each of them', 'With', 'Without'],
  'Bitmesini bekle': ['O olay bitene kadar', 'Beklensin', 'Beklenmesin', 'Until it is over', 'Wait', 'Go on'], 'Bitmesini bekleme': ['Bitmesi', 'Beklenmesin', 'Beklensin', 'Until it is over', 'Go on', 'Wait'],
  'Ses bitince devam etsin': ['Sonraki iş', 'Ses bitince yapılsın', 'Hemen yapılsın', 'The next step', 'After the sound', 'At once'],
  'Doğarken T gibi durma hatasını düzelt': ['Doğarken T gibi durma hatası', 'Düzeltilsin', 'Olduğu gibi kalsın', 'Stiff pose when he appears', 'Fixed', 'As it is'],
  'Çağrılınca doğsun': ['Ne zaman ortaya çıksın', 'Çağrılınca', 'Oyun başında', 'He appears', 'When called', 'At the start'],
  'Yer yoksa başka asker silinsin, bu gelsin': ['Haritada yer yoksa', 'Başkası silinip bu gelsin', 'Gelmesin', 'When the map is full of men', 'Another one goes, he comes', 'He does not come'],
  'Doğar doğmaz düşmanın yerini bilsin': ['Doğar doğmaz düşmanın yerini', 'Bilsin', 'Bilmesin'],
  'Başta kapalı': ['Oyun başında', 'Çalışmasın', 'Çalışsın', 'At the start', 'Not working', 'Working'],
  'Yalnız oyuncuya zarar versin': ['Kime zarar versin', 'Yalnız oyuncuya', 'Herkese', 'Whom it harms', 'Only the player', 'Everybody'],
  'Saniyede bir vursun': ['Ne sıklıkla vursun', 'Saniyede bir', 'Sürekli', 'How often it harms', 'Once a second', 'All the time'],
  'Tabanca işlesin': ['Tabanca mermisi', 'İşlesin', 'İşlemesin', 'Pistols', 'Count', 'Do not count'], 'Tüfek işlesin': ['Tüfek mermisi', 'İşlesin', 'İşlemesin', 'Rifles', 'Count', 'Do not count'], 'Roket ve top işlesin': ['Roket ve top mermisi', 'İşlesin', 'İşlemesin', 'Rockets and shells', 'Count', 'Do not count'], 'Patlama işlesin': ['Patlamalar', 'İşlesin', 'İşlemesin', 'Explosions', 'Count', 'Do not count'], 'Dipçik işlesin': ['Dipçik', 'İşlesin', 'İşlemesin', 'Melee', 'Counts', 'Does not count'],
  'Yolun başlangıcı': ['Bu nokta', 'Yolun başı olsun', 'Yolun arası olsun', 'This point', 'Start of the way', 'On the way'],
  'Oyuncu içindeyken çalışsın': ['Ne zaman çalışsın', 'Yalnız oyuncu içindeyken', 'Her zaman', 'It works', 'Only with the player inside', 'Always'],
  'Araç çarpınca kırılsın': ['Araç çarpınca', 'Kırılsın', 'Kırılmasın'], 'Senaryo kullanabilsin (gizle, taşı)': ['Senaryo bunu', 'Kullanabilsin', 'Kullanamasın', 'The scenario', 'Can use it', 'Cannot'], 'Senaryo kullanabilsin': ['Senaryo bunu', 'Kullanabilsin', 'Kullanamasın', 'The scenario', 'Can use it', 'Cannot'],
  'Oyuncuya saldırmasın (sinematik)': ['Oyuncuya', 'Saldırmasın', 'Saldırsın', 'The player', 'Is left alone', 'Is attacked'],
  'Vurulunca kırılsın (cam)': ['Vurulunca cam gibi', 'Kırılsın', 'Kırılmasın'],
  'Her azalmada ekranda da yazsın': ['Her azalmada ekranda', 'Yazsın', 'Yazmasın'], 'Kaç düşman kaldığı da yazsın': ['Kaç düşman kaldığı', 'Yazsın', 'Yazmasın'],
  'Oyuncuyu öldürebilsin': ['Oyuncuyu', 'Öldürebilsin', 'Öldüremesin'],
  'Tekrar kullanılabilsin': ['Bir kez kullanılınca', 'Yine kullanılabilsin', 'Bir daha kullanılamasın', 'After one use', 'Can be used again', 'Never again'],
  'Canı yarıya inince tütsün ve yavaşlasın': ['Canı yarıya inince', 'Tütüp yavaşlasın', 'Aynı hızla sürsün', 'Below half health', 'Smokes and slows down', 'Drives on as before'],
  'Alarma kadar sakin dursunlar': ['Alarma kadar', 'Sakin dursunlar', 'Savaşa hazır olsunlar', 'Until the alarm', 'They stay calm', 'They are ready to fight'],
  'Düşman onu görmezden gelsin': ['Düşman onu', 'Görmezden gelsin', 'Fark etsin', 'The enemy', 'Ignores him', 'Notices him'], 'Düşmanı onu görmezden gelsin': ['Düşmanı onu', 'Görmezden gelsin', 'Fark etsin', 'His enemies', 'Ignore him', 'Notice him'],
  'Pusulada görünmesin': ['Pusulada', 'Görünmesin', 'Görünsün', 'On the compass', 'Hidden', 'Shown'], 'Ölünce haberi yazılmasın': ['Ölünce haberi', 'Yazılmasın', 'Yazılsın', 'News of his death', 'Not shown', 'Shown'],
  'Baskı ateşinde sinmesin': ['Üstüne ateş edilince', 'Sinmesin', 'Sinsin', 'Under fire', 'Never ducks', 'Ducks'], 'Yer değiştirmesinler': ['Yerlerini', 'Değiştirmesinler', 'Değiştirsinler', 'Their places', 'Never change', 'Change'],
  'Arkalarından yeni asker gelmesin': ['Arkalarından yeni asker', 'Gelmesin', 'Gelsin', 'New men after them', 'None', 'Come as before'], 'Öncekiler patlamadan yenisi gelmesin': ['Öncekiler patlamadan yenisi', 'Gelmesin', 'Gelsin', 'Before the last is destroyed the next one', 'Waits', 'Comes'],
  'Yer açmak için silinmesin': ['Haritada yer açmak için', 'Silinmesin', 'Silinebilsin', 'To make room for others', 'Never removed', 'May be removed'], 'Yerine varmadan çatışmaya girmesin': ['Yerine varmadan çatışmaya', 'Girmesin', 'Girsin', 'Before he reaches his place', 'Does not fight', 'Fights'],
  'Oyuncu girince oyunu kaydet': ['Oyuncu girince oyun', 'Kaydedilsin', 'Kaydedilmesin', 'When the player enters, the game', 'Is saved', 'Is not saved'],
  'Görev olarak ver': ['Görev olarak', 'Verilsin', 'Verilmesin', 'As an objective', 'Give it', 'Do not'], 'Kendini otomatik güncellesin': ['Yeni sürüm çıkınca kendini', 'Güncellesin', 'Güncellemesin', 'When there is a new version', 'Update by itself', 'Wait for me'],
  'Öncekiler bitmeden yenisi gelmesin': ['Öncekiler bitmeden yenisi', 'Gelmesin', 'Gelsin', 'Before the others are dead the next ones', 'Wait', 'Come'], 'Her birinin üstünde yıldız olsun': ['Her birinin pusulada yıldızı', 'Olsun', 'Olmasın', 'A star for each of them', 'With', 'Without'],
  'Öncekiyle aynı anda olsun': ['Ne zaman başlasın', 'Öncekiyle aynı anda', 'Önceki bitince', 'It starts', 'Together with the one before', 'After the one before'],
  'O ana kadar kimse ateş etmesin': ['O ana kadar kimse', 'Ateş etmesin', 'Beklemesin, savaşsın', 'Until then', 'Nobody fires', 'They fight at once'],
  'Süs bina olarak koy (girilmez, içi caulk)': ['Koyduğum binanın içine', 'Girilmesin (süs bina)', 'Girilebilsin', 'Buildings I place', 'Only for show', 'Can be entered'],
  'Yalnız hareketli olanlar': ['Listede', 'Yalnız hareketliler', 'Hepsi', 'The list shows', 'With movement only', 'All'],
}

const cap = (s: string) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1), VOW = 'aıoueiöü', lastV = (s: string) => [...s.toLocaleLowerCase('tr')].reverse().find(c => VOW.includes(c)) ?? 'e'
/** the other side of a wish: insin → inmesin, ölmesin → ölsün, kullanabilsin → kullanamasın */
export function against(w: string): string | null {
  const m = /^(.+)s([ıiuü])n(l[ae]r)?$/.exec(w); if (!m) return null; let s = m[1]; const many = m[3] ?? ''
  if (/[ae]bil$/.test(s)) { const a = s.at(-4)!; return s.slice(0, -4) + a + (a === 'a' ? 'masın' : 'mesin') + many }
  if (/.[aeıioöuü].*m[ae]$/.test(s) || /^(öl|in|et|ver|al|ol|düş|gel|kal|çık|din)m[ae]$/.test(s)) { s = s.slice(0, -2); const v = lastV(s); return s + 's' + ('aı'.includes(v) ? 'ı' : 'ei'.includes(v) ? 'i' : 'ou'.includes(v) ? 'u' : 'ü') + 'n' + many }
  return s + ('aıou'.includes(lastV(s)) ? 'masın' : 'mesin') + many
}
/** words that belong to the verb: “ateş etsin” is one thing */
const WITH = /^(ateş|zarar|devam|yok|başarısız|sakin|yanıp|kendiliğinden|karşılık|görmezden|geri|tekrar|tam)$/i
/** the question and its two answers */
export function words(l: L, w?: [L, L]): Words {
  const x = LIST[l[0]]; if (w) return { l, yes: w[0], no: w[1] }
  if (x) return { l: [x[0], x[3] ?? l[1]], yes: [x[1], x[4] ?? 'Yes'], no: [x[2], x[5] ?? 'No'] }
  const p = l[0].replace(/\s*\([^)]*\)$/, '').split(' '), v = p.pop()!, n = against(v); if (n && !p.length) return { l, yes: [cap(v), 'Yes'], no: [cap(n), 'No'] }; if (!n) return { l, yes: ['Evet', 'Yes'], no: ['Hayır', 'No'] }
  const q = WITH.test(p.at(-1)!) ? p.pop()! + ' ' : ''; return { l: [p.length ? p.join(' ') : l[0], l[1]], yes: [cap(q + v), 'Yes'], no: [cap(q + n), 'No'] }
}
/** the longest answer that fits a button */
export const ROW = 34
export const wordsOf = (f: Pick<Field, 'l' | 'w'>, d: any = {}): Words => words(f.l, typeof f.w === 'function' ? f.w(d) : f.w)
/** the chosen word inside of a sentence */
export const word = (f: Pick<Field, 'l' | 'w'>, v: any, d?: any): L => { const w = wordsOf(f, d), x = v ? w.yes : w.no; return [x[0].toLocaleLowerCase('tr'), x[1].toLowerCase()] }
