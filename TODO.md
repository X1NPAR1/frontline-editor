# Kalan işler (24 Aralık 04:45'te duruldu)

Sıra budur. GitHub yayını **en sonda**, hepsi bitip testler geçince.

1. [ ] Orijinal görevi haritası + senaryosu + GSC'siyle açmak, betikleri editörde görüp değiştirmek (yöntem aşağıda)
2. [ ] Çoklu araç takibi, kaza ve patlama sahneleri (kamyon + kübelwagen; orijinallerdekiler, Sainteaude'deki, yenileri)
3. [ ] Araçla çit, tel ve kapı kırma; kapıyı patlatma ve olayla açma
4. [ ] Oyunda dene: konvoy görüntüsü (yarım paletli doğmadı, asker sınırı mı bak), yamaç dokusu, kalemle duvar, tek tarafa yol yasağı, caulk, kasadakilerin ateş etmesi
5. [ ] Duvar gelince mermi izi `FE DUVAR 1` verdi: `clip` mermiyi durdurmaz, oyuncu ve askerle dene
6. [ ] Uçaksavar türü ve flak / radyo / ev savunma sahnelerini dene; blok testini yeni eylemlerle yinele
7. [ ] 4 bozuk bina: chateau_5, ship_3, pavlov_1, berlin_6
8. [ ] Kaydet, aç, .pk3 yap düğmelerini pencereden dene
9. [ ] Öğreticinin 15 adımlı hâlini baştan sona dene; programın son hâline göre güncelle
10. [ ] Kurulumdaki dil seçimini dene; `_gecici/fe/kurulum` deneme kurulumunu kendi kaldırıcısıyla kaldır
11. [ ] Kılavuzları yeni özelliklerle güncelle, bütün testler, sonra GitHub (public) ve Release

  Yöntem: harita özgün adıyla (`dawnville`) `fs_game` ile ayrı bir klasöre yazılır; böylece ses takma adları (loadspec), `level.script` ve `.str` metinleri çalışır, asıl dosyalara dokunulmaz.
  1. `importBase` seçeneği "Orijinal görevi senaryosuyla aç": varlık listesi hiç ayıklanmaz, bizim nesneler üstüne eklenir (`writeBsp`).
  2. Üretilen `main()` önce özgün betiğin `main()` fonksiyonunu çağırır, `_load` ikinci kez çağrılmaz, sonra `_fe::start`.
  3. Betik sekmesi: özgün `<harita>.gsc`, `_anim`, `_fx` kullanıcının pk3'ünden okunur, düzenlenen metin projede `p.gsc` olarak saklanır.
  4. Yol pişirme ve oynatma komutlarına `+set fs_game` eklenir; 27 haritada açılış + ilk dakika denenir.

---

# Eski liste

# TODO

## Requested, in work
- [ ] Radiant-style X/Y/Z views next to the 3D view
- [ ] Road junctions, hills, water, invisible walls, free blocks with any texture
- [ ] Every original map can be opened, changed and played (read from the user's own game)
- [ ] Scan of all original maps: which events, script systems and structures are used, what is missing here
- [ ] Automatic path nodes and covers, no compile or script errors
- [ ] In-game test of every event, condition and action
- [ ] Ready scenes: flak + bomb, tank hunters, parachute
- [ ] Unit tests, test report, demo mission, guide, installer
- [ ] 60 furnished buildings: 20 in the style of the American missions, 20 British, 20 Russian; outside and inside
- [ ] Every door on its own: opens with F, locked, breakable; action "kick the door in" for soldiers
- [ ] All buildings of all original maps in the catalogue, each one compiled and looked at
- [ ] Walk mode: drag the little person onto the map like in Google Maps, then walk in first person
- [ ] Everything the GSC files of all original maps do must be possible in the editor (scan, list, add)
- [ ] Pick the sky from pictures and see it in 3D; ambient sounds placed on the map like in Men of War, heard from that side, with a visible range
- [ ] Roof switch: open/close all roofs (and upper floors) to see the men inside; always closed in walk mode
- [ ] Battle zone: one object/scene that says who triggers it (e.g. US), where Germans appear, where they take cover and go, what happens when only N are left (next wave, Panzer, halftrack, objective done), loops
- [ ] Allied replacements: when fewer than N allies live, new men come from chosen spawn points, run to us, take cover and fight; special characters who never die
- [ ] Tags on men and vehicles, every AI behaviour can be switched on/off
- [ ] Soldier pictures in the left list look crooked: fix
- [ ] LATER, only after the user says this editor is finished: a second edition for Call of Duty 2 (keep game specific parts apart: formats, catalogue, _fe.gsc, compile pipeline)
- [ ] (kullanıcı 02:40) Çimen, ağaç, ot, çalı: tek tek + alana serpiştirme
- [ ] (kullanıcı 02:50) Siperler: konan her bina, kum torbası, duvar, sandık için otomatik; kapı yanları dahil; haritada görünür; elle taşı/sil/ekle; yalnız Alman / yalnız dost / ikisi
- [ ] (kullanıcı 02:55) Her durumdan ekran görüntüsü al ve kullanıcıya GÖNDER (SendUserFile): uygulama + oyun içi
- [ ] (kullanıcı 02:58) Etkileşim: bomba türü (C4/TNT/büyük) + süre + patlayınca ne yıkılsın/uçsun/yansın; telsiz: F ile kullan / boz / ateş ederek kır; araca binme; etkileşince olacaklar seçilebilsin (noktada eylem listesi); orijinaldeki her etkileşim
- [ ] (kullanıcı 03:19) BÜTÜN orijinal haritaların GSC'lerini oku, her birinin ne yaptığını anla, HEPSİNİ editöre ekle (ör. komutanın ekiple halka oluşturması). Döküm: docs/original-scripts.md

## Son istekler (24 Aralık 04:28)
- [ ] Alman askeri "oyuncuya saldırmasın" ayarı (yalnız dostlarla çatışsın), sonra olayla silinebilsin
- [ ] Oyuncuyu araca bindirme: yaklaşınca / F ile; oturacağı yer seçilsin
- [ ] Alman binaları sekmesi
- [ ] Işık, gölge ve flare için basit ayarlar (hazır ışık havası, gölge kalitesi, tahmini süre)
- [ ] İlk açılışta adım adım tanıtım: örnek harita yaptır, derlet, tahmini süreyi ve yapılan işi göster
- [ ] **Öncelik:** Orijinal görevi haritası + senaryosu + GSC'si ile birlikte aç; betikler editörde görünsün ve değiştirilebilsin
- [x] Yamaç dokusu, görünmez duvarı olayla getir/kaldır, kalemle çizme, tek tarafa yol yasağı (oyunda denenecek)
  Yöntem: harita özgün adıyla (`dawnville`) `fs_game` ile ayrı bir klasöre yazılır; böylece ses takma adları (loadspec), `level.script` ve `.str` metinleri çalışır, asıl dosyalara dokunulmaz.
  1. `importBase` seçeneği "Orijinal görevi senaryosuyla aç": varlık listesi hiç ayıklanmaz, bizim nesneler üstüne eklenir (`writeBsp`).
  2. Üretilen `main()` önce özgün betiğin `main()` fonksiyonunu çağırır, `_load` ikinci kez çağrılmaz, sonra `_fe::start`.
  3. Betik sekmesi: özgün `<harita>.gsc`, `_anim`, `_fx` kullanıcının pk3'ünden okunur, düzenlenen metin projede `p.gsc` olarak saklanır.
  4. Yol pişirme ve oynatma komutlarına `+set fs_game` eklenir; 27 haritada açılış + ilk dakika denenir.
- [ ] **Öncelik:** Çoklu araç takip / kaza / patlama sahneleri (kamyon + kübelwagen, orijinallerdeki carride/truckride örnekleri + Sainteaude takibi + yeni sahneler); araçla çit, tel ve kapı kırma; kapı açma ve patlatma
