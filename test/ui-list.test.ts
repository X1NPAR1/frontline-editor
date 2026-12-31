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
