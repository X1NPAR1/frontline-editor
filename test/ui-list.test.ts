import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
/** Everything one could press, set or read in 0.40.2 (short texts). A new look may move a thing and say it differently, but never lose it: what is said differently now stands in SAID. */
const SAID: Record<string, string> = {
  "Adları göster": "Adlar",
  "Haritada kapı yok. Yapı › Duvar, blok içinden kapı ekleyebilirsin.": "Haritada kapı yok. Yapı sayfasından kapı ekleyebilirsin.",
  "Beş sayfa": "Üç sayfa",
  "Duvar, blok": "Blok",
  "Izgaraya oturt (G)": "Izgaraya otursun",
  "Oyundan": "Oyundan alınan binalar",
  "Panel": "Senaryoyu haritanın üstünde panel olarak aç (F2)",
  "Seçiliye odaklan (F)": "Seçiliye odaklan",
  "Siperleri göster (J). Yeşil: herkes, kırmızı: Alman, mavi: dost": "Siperler",
  "Soldaki bölümler": "Soldaki şerit",
  "Sığınak": "Sığınaklar",
  "Bölümün başında orada olan askerler ve araçlar da gelsin": "Bölümün başındaki askerler ve araçlar",
  "Caulk": "Görünmeyen yüz",
  "5 kısa görevle öğren": "5 kısa görevle öğren (yeni haritada)",
  "Açık: önce geleni yok et, sonra yenisi gelir.": "Önce geleni yok et, sonra yenisi gelir.",
  "Başka bir şey olsun: yeni asker, araç, patlama, görev…": "Başka bir şey olsun: asker gelsin ve konuşsun, araç, patlama, görev…",
  "Bu bir süs bina, içine girilemez. Önce “Süs bina” ayarını kapat.": "Bu bir süs bina, içine girilemez. Önce “Oyuncu içine” sorusunda “Girebilsin”e bas.",
  "Bu karakterler hiç ölmez. İstersen sağdaki “Ölmez” ayarını kapat.": "Bu karakterler hiç ölmez. İstersen sağda “Vurulunca” sorusunda “Ölebilsin” seç.",
  "Evi kaydet": "Benim evlerim’e kaydet",
  "Haritada bir askere tıkla": "Haritada askerine tıkla. Göremiyorsan üstteki “Çatıyı aç”a bas",
  "Haritada kalsın": "Bitti, haritaya dön",
  "Kapalı: süresi dolunca yenisi gelir.": "Süresi dolunca yenisi gelir, öncekiler yaşasa da.",
  "Kapalı: yeni sürüme yalnız sen düğmeye basınca bakılır.": "Kendini güncellemez. Yeni sürüme yalnız sen düğmeye basınca bakılır.",
  "Kaydettiğin ev her haritada hazır bina gibi kullanılır: Yapı › Benim evlerim.": "Bu ev haritada duruyor. Başka haritada da kullanmak için kaydet: Yapı › Benim evlerim listesine girer.",
  "Sağdaki resimde yüzü seç ya da çiz: orası caulk olur.": "Sağdaki resimde kimsenin görmediği yüzü seç ya da boya: oyunda çizilmez, oyun hızlanır (caulk). Yapmasan da olur.",
  "Bu bina merdiven için küçük, bodruma kapaktan iniliyor. Genişliği en az 288 yap.": "Bu bina merdiven için küçük, bodruma kapaktan iniliyor. Genişliği en az 7,4 m yap.",
  "Gizli olsun (yalnız ben göreyim)": "Yalnız ben",
  "Yol": "Rota",
  "Yalnız zemin kat": "Üst katı da aç",
  "Ground floor only": "Open the upper floor too",
  "Yıkıntı": "Yıkık evler",
  "Çatı açık": "Çatısız",
  "Çatı kapalı": "Çatılı",
  "“Sahne kur” düğmesine bas": "Soldaki şeritte “Sahne” düğmesine bas"
}
const words = JSON.parse(readFileSync(new URL('./ui-list.json', import.meta.url), 'utf8')) as string[], code = ['ui', 'core'].flatMap(d => readdirSync(new URL(`../src/${d}/`, import.meta.url)).filter(f => /\.tsx?$/.test(f)).map(f => readFileSync(new URL(`../src/${d}/${f}`, import.meta.url), 'utf8'))).join('\n')
test('nothing of the interface got lost in the redesign', () => { assert.ok(words.length > 1500); const gone = words.filter(w => { const x = SAID[w] ?? w; return !code.includes(`'${x}'`) && !code.includes('`' + x + '`') }); assert.deepEqual(gone, []) })
