# Test raporu / Test report

Yalnız gerçekten denenenler "geçti" sayılır. / Only what was really tried counts as passed.

Son çalıştırma: 1 Ocak 2027, Call of Duty 1.3, Windows 10. Oyun denemeleri ayrı bir kopyada, 1920x1080 tam ekran, son turlar 1280x720 pencerede yapıldı.

| Denenen | Sonuç |
|---|---|
| 0.55.0: 866 nesneli, 44 evli, çok boyalı haritada pencerenin en uzun durması (ana süreç) | derleme, denetim ve seçimde en çok 75 ms; 0.54.0’da aynı işlerde 15 saniyeden uzun “yanıt vermiyor” görüldü |
| 0.55.0: aynı haritada derlemeye hazırlık | 62 sn’den 10 sn’ye (ilk kez 34 sn); çıkan harita dosyası birebir aynı |
| 0.55.0: derlemeyi 4. saniyede durdurma | 1,5 saniyede durdu |
| 0.55.0: evi kaydırdıktan sonra zeminin yenilenmesi | 1,5 sn’den 0,7 sn’ye; zemin ve kaldırım birebir aynı |
| 0.55.0: haritayı açarken arayüz | 2–3 saniye durabiliyor, çözülmedi |
| 0.55.0: MAX_WINDINGS_PER_CELL veren harita | harita kendiliğinden sadeleşti ve tam derlendi: yüzey, görüş, ışık ve yollar tamam, kopuk yol noktası yok; kopya oyunda, 7 dakika (testlerle aynı anda). Haritanın içinde oynanmadı |
| 0.55.0: birim testleri | 1037 geçti, 0 kaldı |
| 0.54.0: çukurun yanına konan ev ve hazır bina (oyunda; godmode, noclip, notarget açık) | çukur kaldı, duvarın altında taş temel var, evin içi düz; “Dolsun, düzleşsin” seçili ev çukuru eskisi gibi doldurdu |
| 0.54.0: editörde evi fareyle çukurun kenarına sürükleme | çukurun ortası sürüklemeden önce de sonra da 150 birim derin; evin dibini kazınca ayar “Çukur kalsın” oldu |
| 0.54.0: temelin üstünde yürüyen asker, çukura bakan kapı | oyunda denenmedi |
| 0.54.0: birim testleri | 1027 geçti, 0 kaldı |
| 0.53.1: olayla yıkılan tahta köprü (oyunda; godmode, noclip, notarget açık) | patladı, suya çöktü; iki asker çökmeden önce yürüyerek geçti, iki asker çöktükten sonra karşıya geçmedi |
| 0.53.1: taş ve demir köprü | yalnız birim testinde denendi, oyunda denenmedi |
| 0.53.1: birim testleri | 1023 geçti, 0 kaldı |
| 0.53.0: patlayan Tiger ve Panzer IV: iki kişi ölür, sağ kalır, biri ölür, kimse atlamaz; üst, sol, arka (oyunda; godmode, noclip, notarget açık) | her biri seçilen yere düştü; sağ kalanlar yerlerine koştu, etiketle verilen emre uydu |
| 0.53.0: Sovyet tankı mini haritada, patlayınca mini haritadan kalkması, gizli seçilen tank (oyunda, hileler açık) | doğru; Sovyet tankından kimse atlamadı |
| 0.53.0: bir asker, bir etiketin hepsi ya da bütün Almanlar araca binince ve inince olay (oyunda, hileler açık) | dört biçim de doğru anda çalıştı |
| 0.53.0: kirişsiz sade delik (oyunda, hileler açık) | çatıda mertek, katta kırık tahta kalmadı |
| 0.53.0: birim testleri | 1022 geçti, 0 kaldı |
| 0.52.0: baştan kırık ve sonradan kırılan duvar, çatı, kat arası, tahta dikmeli duvar (oyunda, hileler açık) | kiriş, mertek, moloz ve dikmeler yerinde; kapı tamamen kayboldu |
| 0.52.0: oyuncu bakarken bekleyen iş (oyunda, hileler açık) | 4 saniye bakarken beklediler, dönünce oldu |
| 0.52.0: bütün iş, olay, koşul ve ayarların arayüzden bulunması (editörde) | 177 iş, 68 olay, 36 koşul; eksik yok |
| 0.52.0: birim testleri | 1016 geçti, 0 kaldı |
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| 0.50.1: yollar bağlanırken iptal edilen derleme (editörde ve oyunda) | sonraki derleme yalnız yolları bağladı, sonra oyun derlemesiz açıldı |
| 0.50.1: birim testleri | 997 geçti, 0 kaldı |
| 0.50.0: Oyna düğmesi, haritada değişiklik yokken (editörde ve oyunda) | derleme penceresi açılmadı, oyun 1,1 saniyede başladı; bir şey değişince yine gereken kısım kuruldu |
| 0.50.0: son kalitede kurulan harita (editörde) | hızlı Oyna olduğu gibi açtı; oyuncunun yeri değişince yalnız yürüme yolları kuruldu, son kalite ışık kaldı |
| 0.50.0: birim testleri | 997 geçti, 0 kaldı |
| 0.49.0: Savun emrinin biçimleri, altışar asker ve görevi savunmak olan dört asker (oyunda; godmode, noclip, notarget açık) | altı biçim de kendi gibi çalıştı ve ateş etti, betik hatası 0. Düşman çok yakındayken sipere geçemeyen asker olduğu yerde çatışır |
| 0.49.0: oyuncu nöbet kulesinin ve ayrı duran el merdiveninin tepesine tırmandı (oyunda, hilesiz) | hata bulundu ve düzeltildi: önce tahtalara takılıp çıkamıyordu |
| 0.49.0: kapıyı kıracak asker kalmayınca hücredeki esir seçilmez (oyunda, hileler açık) | hata bulundu ve düzeltildi: esir yalnız kapısı kırılınca serbest kaldı, sonraki olaylar sırayla çalıştı |
| 0.49.0: oyuncunun kendi paraşütü, yanan duvar, kayıttan yükleme, uçak bombasının yanacak yeri tutuşturması (oyunda, hileler açık) | hepsi çalıştı; yükleyince duvar yanmaya devam etti |
| 0.48.0: çok nesneli gece haritası son kaliteyle baştan sona kuruldu | 16 dakika; ışık aracı eski yolda yalnız gökyüzü için 2,5 saat kaldığını yazıyordu. Işık taslaktan daha düzgün. Küçük harita eski tam hesapla kuruldu |
| 0.48.0: 800 olay ve 1500 işaret (editörde) | yazmak 1591 ms yerine 20 ms, olay seçmek 814 ms yerine 14 ms, ikisi birlikteyken ekran çökmüyor |
| 0.47.0: MG’li evin bombalanması: paraşütçüler inince MG, bomba, kırılan duvar, yanan yerler (oyunda; godmode, noclip, notarget açık) | sırasıyla çalıştı, betik hatası 0. Oyuncunun kendi paraşütü ve yanan duvar oyunda ayrıca denenmedi |
| 0.47.0: saldırının altı biçimi, altışar askerle (oyunda, hileler açık) | her biri kendi gibi ilerledi: koşanlar ve saranlar 20 saniyede vardı, siperden sipere gidenler yavaş yavaş yaklaştı |
| 0.47.0: olayla gelen kamyon “yola çıksın” emrini bekler, gelmemiş araca yaklaşma olayı çalışmaz (oyunda, hileler açık) | kamyon emre kadar bekledi, oyuncu ve iki asker binince gitti |
| 0.47.0: geri sayım yazısı ve süre, havadaki siyah şerit (oyunda, hileler açık) | yazı süreye değmiyor, şerit yok |
| 0.47.0: fırça kutusu ve biçimleri, yanacak yeri çizme, Türkçe ve İngilizce (editörde) | çalıştı, konsol hatası 0 |
| 0.47.0: uçak saldırısı yalnız hedefle, seçilen yandan ve uzun hedefle (oyunda, hileler açık) | uçaklar geldi, bombalar hedefe düştü, betik hatası 0 |
| 0.47.0: uçakların yavaş alçalması, dalışı, önce bomba sonra makineli ve tersi, seçilen yere dönüp gitmesi (oyunda, hileler açık) | hepsi seçilen yoldan uçtu, istenen yüksekliğe indi, betik hatası 0 |
| 0.49.0: birim testleri | 993 geçti, 0 kaldı |
| 0.46.0: bir olayı başlatan birkaç şey: biri, hepsi, yinelenen (oyunda; godmode, noclip, notarget açık) | 3., 6., 8. ve 12. saniyede, beklendiği gibi çalıştı; eksik kalan olay hiç çalışmadı |
| 0.46.0: iki haritalık paket: `derleme.bat` ile derleme, `oyna.bat` dosyalarıyla kurma, bölüm bitince sıradaki, sonunda jenerik (oyunda, hileler açık) | iki yolla da harita 1, harita 2, jenerik sırasıyla açıldı |
| 0.46.0: harita paketi penceresi ve gönderme, Türkçe ve İngilizce (editörde, taklit GitHub sunucusuyla) | sıra, sonraki harita ve dosyalar doğru, konsol hatası 0. Gerçek GitHub’a paket gönderilmedi |
| 0.46.0: kapı kartları, Türkçe ve İngilizce (editörde); kolla açma, bölgeye girince kırma, askerin kırması (oyunda, hileler açık) | üç kapı da açıldı, betik hatası 0 |
| 0.46.0: F ile kırılan kapıya üç kez F (oyunda, hileler açık) | hep açık kaldı; düzeltmeden önce ikinci F geri kapatıyordu |
| 0.46.0: silahı sıradaki haritaya taşıma, yalnız paylaşılan dosyalardan (oyunda, hileler açık) | bırakılan M1 gelmedi, Thompson, tabanca ve bomba geldi |
| 0.46.0: birim testleri | 968 geçti, 0 kaldı |
| 0.45.0: kamp denemesi: üç baraka, kule, bayraklar, kilitli kapı, iki yüzü ayrı duvar, çatı dokusu (oyunda; godmode, noclip, notarget açık) | 11 görüntüye tek tek bakıldı, betik hatası 0 |
| 0.45.0: üç evde askerlerin kapıdan geçip odalara yürümesi, baraka merdivenini çıkıp inmesi (oyunda, hileler açık) | 5/5 asker en geç 3,8 saniyede vardı. Önceden açık kapı kanadına takılıyorlardı |
| 0.45.0: Price’ı kurtarma sahnesi (oyunda, hileler açık) | kapı açıldı, yardımcı asker koşup kolundan tuttu ve kaldırdı; adı kırmızı, öteki esir kurtulunca yeşil oldu. İlk denemelerde esir 20 birim havada oturuyor, hücre kapısı 10 derece açılıyordu; ikisi de düzeltildi |
| 0.45.0: gerçek bir kamp haritasının kopyasında aynı sahne: komutan gelip kaldırır, esir eşya olarak konan MP40’ı alıp oyuncuyla gelir; kurtarılınca, ayağa kalkınca, silahını alınca olayları (oyunda, hileler açık) | hepsi çalıştı, betik hatası 0 |
| 0.45.0: hendek ucundaki boşluk, 6 rastgele yokuş ve gerçek bir harita (ölçüm) | en çok 14 birimken 0 |
| 0.45.0: tutamaç ve kısayol denemesi, gerçek tuşlarla, Türkçe ve İngilizce (editörde) | 34 tuş basışı doğru sonuç verdi, konsol hatası 0 |
| 0.45.0: birim testleri | 958 geçti, 0 kaldı |
| 0.44.0: 16 hazır haritanın hepsi baştan derlendi (q3map, vis, ışık) | 16/16 derlendi, 92–257 sn |
| 0.44.0: 16 hazır haritada oyunda gezi, harita başına 11–13 görüntü (godmode, noclip, notarget açık) | 14’ü ilk turda temiz. Sovyet fabrikası ve İngiliz çelik köprüsü aynı yere düşen yürüme noktaları yüzünden açılmıyordu; düzeltildi ve yeniden gezildi |
| 0.44.0: gerçek fareyle ev, yol ve nehir taşıma, sonra haritayı baştan kurup karşılaştırma (editörde) | zemin farkı 0; yol ve nehirde görüntü farkı 0, evde yalnız bir pencerenin iç ışığı farklı |
| 0.44.0: sürükleme hızı, büyük harita (editörde) | adım başına 464–476 ms yerine 23 ms |
| 0.44.0: ışık hesabı, aynı harita, aynı yük | 94 sn yerine 82 sn; görüntüde farklı piksel yüz binde 4. Hedeflenen %30 kısalma tutmadı: ışık programı tek çekirdek kullanıyor |
| 0.44.0: birim testleri | 925 test, hepsi geçti |
| 0.43.0: asker denemesi, 12 iş, dört yönden gelen düşman (oyunda, oyuncu hedef olduğu için hilesiz) | ölçülebilen 43 denemenin çoğunda ilk atış 0,3–3 sn. 3 sn’yi aşanlar: bölge bekçisi arkasından gelince 4,2 ve 4,5 sn, evdeki nöbetçi bir yönde 4,4 sn, pencereci bir koşuda 3,7 sn (tekrarında 0–1 sn). “Binayı ele geçir” ölçülemedi: asker evin içinde kaldığından bu düzenekte onu gören yer yok |
| 0.43.0: yolu kilitli evin içine düşen bölge bekçisi | önce yerinde donuyor, düşmana 4 sn’den önce bakmıyordu; şimdi başka sipere geçip dört yönde de ateş etti |
| 0.43.0: büyük örnek görevin tam akışı (oyunda, godmode, noclip, notarget açık) | 255 sn’de bitti, betik hatası 0 |
| 0.43.0: 28 ekran; 1280 ve 1920 Türkçe Kolay, 1500 İngilizce Uzman | taşan parça 0, örtülen pencere 0, konsol hatası 0 |
| 0.43.0: sekmelere bölünen 6 panel, sekme sekme sayım | kaybolan başlık ya da ayar 0 |
| 0.43.0: deneme görevi fareyle baştan oynandı | takılmadan bitti |
| 0.43.0: iki denetçinin 24 bulgusu | gerçek olanlar düzeltildi; dördü bilerek bırakıldı (üçü ad değişikliği, biri araç yolu ipucu) |
| 0.43.0: birim testleri | 918 test, hepsi geçti |
| 0.42.0: 27 ekran ve pencere; 1280, 1500, 1920 genişlikte Türkçe, 1500’de İngilizce Uzman | taşan parça 0, örtülen pencere 0, konsol hatası 0 |
| 0.42.0: deneme görevinin 2. ve 3. bölümü fareyle baştan oynandı | takılmadan bitti; kart ile şerit arasında 284 piksel boşluk |
| 0.42.0: iki denetçinin 22 bulgusu | hepsi düzeltildi |
| 0.42.0: birim testleri | 913 test, hepsi geçti |
| 0.41.0: 1500 piksel genişlikte haritaya kalan yer, seçim yokken | önce 812, sonra 1444 piksel |
| 0.41.0: 1280, 1500 ve 1920 genişlikte altı ekran, Türkçe Kolay ve İngilizce Uzman | taşan ya da üst üste binen parça 0, konsol hatası 0 |
| 0.41.0: sık yapılan dokuz işin tıklama sayısı (ev, asker, siper, yol, çatı, sahne, silme, olay, liste) | sekizi aynı; “haritadakiler” listesi eskiden hep açıktı, şimdi 1 tık |
| 0.41.0: 0.40.2’deki bütün kısa düğme ve ayar yazılarının yeni programda aranması | kayıp 0 (adı değişenler listeli); bundan sonra birim testi |
| 0.41.0: kılavuzun 87 durağı | 84’ü gösterdiği yeri buldu; kalan 3’ü ancak o iş yapılınca görünen yerler |
| 0.41.0: birim testleri | geçti: 913 |
| 0.40.2: aşağı atlama, 44–190 birim arası altı yükseklik, hem kendi yolunda hem “atlasın” işiyle | önce 128’lik yerde asker 32 birim havada 0,6 saniye asılı kalıyor, 44’lük yerde yere gömülüyordu; sonra hepsi kesintisiz yere indi |
| 0.40.2: pencere siperindeki asker, oyuncu görünmezken haberdar olunca | önce oyuncu karşısına gelse de hiç ateş etmiyordu; sonra siper önce de panjur önce de verilse ateş etti. Pencereye çok yandan (45–50 derece) gelince yana kayıp ateş etti; diğer yandan, çok yakın ve dik bir yerde 8 saniyede ateş etmedi. Oyuncu görünsün diye hilesiz denendi |
| 0.40.2: birim testleri | geçti: 912 |
| 0.40.1: listedeki 120 hazır bina, oyunda dıştan bakma | yedisinde kusur bulundu (ikisi havada, kopuk parça, açık kule ve çatı, görünmeyen döşeme, boşta filika); hepsi düzeltilip oyunda yeniden bakıldı |
| 0.40.1: gemi ile Pavlov evi aynı haritada | önce derlenmiyordu (8192 yüzey sınırı), sonra derlendi ve oyunda açıldı; Kilise de eklenince sığmıyor, Denetle binaları adıyla söylüyor |
| 0.40.1: birim testleri | geçti: 908 |
| 0.40.0: gerçek bir kullanıcı haritası baştan sona, hileli otomatik oyuncuyla: takviye, ev temizleme, son yol | önce dört hata yeniden üretildi, düzeltmelerden sonra takviye ilk denemede atladı, son yolda takılan asker kalmadı, betik hatası 0 |
| 0.40.0: içinden geçilebilen sık çalılar, üç asker yürütülerek | önce asker geçemiyordu (oyunun kendi engel dosyası), sonra üçü de durmadan geçti |
| 0.40.0: temizlenmiş evden oyuncunun peşinden çıkma, 6 asker | önce kapıyı kıran asker ve iç siperdekiler evde kalıyordu; düzeltmelerden sonra altısı da çıktı |
| 0.40.0: birim testleri | geçti: 901 |
| 0.35.0: birim testleri, 802 sınama | geçti |
| 0.36.0: siper hendeği | oyunda bakıldı: örme dal, tahta, taş, kavşak, köşe, tahta zemin, engebe; 3 asker içine girip durdu |
| 0.36.0: örgülü ve tahtalı siper yolu | tahtalı olan oyunda, örgülü olan editörde bakıldı |
| 0.36.0: tepeyi yaran yol, çukur yol | oyunda bakıldı, 3 asker tepenin içinden geçti; sürülen araçla denenmedi |
| 0.36.0: kırık duvarın arkasındaki geçidin yanları ve yolu | oyunda örme dal + toprak, tahta + tahta yokuş, çıplak toprak yamaç; taş yanlar yalnız derlendi |
| 0.36.0: birim testleri | geçti: 823 |
| 0.36.1: çok boyalı zemin | kurulamayan gerçek bir harita (123 bin zemin üçgeni) hiçbir şey silinmeden kuruldu; boyanın görünen kareleri birebir aynı (birim testi) |
| 0.36.1: silinen zemin | Kenardaki görünmez duvarlar kalktı. Oyunda ileri tuşuyla yürüyen oyuncu kenardan düştü ve öldü; boşluğun üstündeki bloktan köprü gibi geçti. |
| 0.35.0: arkası toprak dolu duvarda kırık yer, düz geçit ve yokuş; ikişer asker geçirildi | geçti; düz geçitten 900 birim öteye, yokuştan toprağın üstüne çıktılar |
| 0.35.0: duvardan bölüm ayırma, tıklayarak ve sürükleyerek; ayrılan bölüm ayrı tür ve yükseklikle oyunda | geçti |
| 0.35.0: kapı yönü, evde içeri ve dışarı, tek başına kapıda iki yan, açık duran | geçti; hazır oyun binalarında ve demir kapıda oyunda denenmedi |
| 0.35.0: MG42 kum torbasına, pencereye ve yere koyma, sürükleme | geçti; sürüklerken kaybolma bulunup düzeltildi |
| 0.35.0: MG’ci grupta: gruba “git”, gizli grubu çağırma | geçti; “silahı bırakıp grupla gitsin” seçeneği oyunda denenmedi |
| 0.34.0: birim testleri, 789 sınama | geçti; biri önce kaldı (aşağıdaki ışık satırı), düzeltilip yeniden çalıştırıldı |
| 0.34.0: derin nehir, 64–500 genişlik ve 40–120 derinlik; köprülü ve köprüsüz, askerler yürütülerek | geçti; derin yere kimse girmedi, köprüden hepsi geçti |
| 0.34.0: ışığı değiştirme (gece, gün batımı, fırtına, kendi rengin, eski hâli) görüntüyle; üst üste gelen üç değişiklik | geçti; önce ikinci değişiklik ilk olayın kalan adımlarını kesebiliyordu, düzeltildi |
| 0.34.0: "oyuncu silahını doğrultunca": asker, araba, yer; uzaktaki tetiklemedi | geçti |
| 0.34.0: merdivensiz yükselti ve merdiven ağzında engel, editörde ve oyunda | geçti, betik hatası 0 |
| 0.34.0: çatılara çizilen kırık yer, kaydedip yükleme, çelik köprüden geçiş, 45 askerlik döngünün 29 sınırında durması | geçti |
| 0.34.0: bölge müziğinin kulakla dinlenmesi; değiştirilmiş orijinal bir görevin baştan sona oynanması | denenmedi |
| 0.33.0: birim testleri, 785 sınama | geçti |
| 0.33.0: merdivenler, 136–248 yükseklik ve 9–15 basamak derinliği, askerin yolu oyunun kendi yol ağından ölçüldü (40'tan fazla hal) | geçti; önce bazı yükseklikler çıkılamıyordu, düzeltildi |
| 0.33.0: asker düz olmayan merdivenlerden ve korkuluklu yükseltiden yürütüldü | geçti, hedefe vardı |
| 0.33.0: kırık yer: evin dışı, üst katı, iç duvarı, bahçe duvarı, blok ve oyunun hazır binası; editörde ve oyunda görüntüyle | geçti, betik hatası 0 |
| 0.33.0: döngü (asker, kamyon, sinyalle duran), beş tahta çit, yapılmayan oda, yeni baskın evi ve kapı kırma sahnesi oyunda | geçti, betik hatası 0 |
| 0.32.0: birim testleri, 768 sınama | geçti |
| 0.32.0: baskın evi ile 200/168 yüksekliğinde üç katlı ev, yükselti ve geniş merdiven, oyunda görüntüyle | geçti, betik hatası 0 |
| 0.32.0: evin içinde odaya ve kata göre alan, oyuncu hol, üst kat ve salondan geçirildi | geçti, her alan yalnız kendi yerinde başladı |
| Birim testleri: dosya okuyucular, fırçalar, kaydet-aç, üretilen betik, yıkıntılar, oyun içi betik | geçti, 52/52 |
| Örnek görev baştan sona, otomatik oyuncuyla | geçti, 0 betik hatası, bölüm sonu görüldü |
| Oyna düğmesi: derle, yolları hazırla, oyunu aç | geçti, 132 sn |
| 27 orijinal görev askerleri, tetikleri ve betikleriyle, her biri 48 sn | geçti, betik hatası 0 |
| Orijinal görevde bizim duvar, asker ve olaylar; orijinal tetik, asker ve haber çağırma (Dawnville) | geçti |
| Senaryo blokları: 121 eylem, 31 olay, 12 koşul | hepsi oyunda en az bir kez çalıştı (birkaç test haritasında) |
| Hazır sahneler: kovalama, kaza, kaçış, kapı kırma, uçaksavar, telsiz, ev | geçti, görüntü alındı |
| 33 canlı sahne (havan, nöbetçi, yaralı, sıhhiye, paraşüt) | 32'si görüntüde doğrulandı; kuleden sarkan paraşütçü kamera açısının dışında kaldı |
| Tank avcıları, ekip halkası, projektör, uçak saldırısı | geçti |
| Yaralı taşıma | geçti: yaralı seçilen yere kadar çekildi; taşıyan yolda ölürse senaryo artık takılmıyor |
| Araç kazaları: takla, dönme, yoldan çıkma, patlama, durma; araçla kırılan çit | geçti, görüntü alındı |
| Kapı: tekme, omuz, patlatma | geçti, görüntü alındı |
| Panzerfaustçu | geçti: arkadaki kamyondan ateş etti, öndeki takla atıp patladı |
| Koltuklar, kasadan ateş, konvoy, tank patlayınca kaybolan makineli | geçti |
| Seçili kapıya bomba | geçti: yalnız o kapı uçtu, yakındaki yaralandı, uzaktakine bir şey olmadı |
| Başlangıç yazısı, kararma ve açılma, geri sayım, süre dolunca başarısızlık ekranı | geçti, görüntü alındı |
| Uçaksavarlar: mürettebat, emirler, oyuncunun kullanması, can, bomba | geçti |
| Uçaksavarı neyin patlatacağı | geçti: mermi hiç zarar vermedi; kapalı kaynaklar işlemedi, açık olanlar işledi |
| Kapı kıran asker ve yanında siper alanlar | geçti: üç asker kapının yanında çömelip bekledi, kapı kırıldı, içeri girildi; görüntü alındı |
| Duvardan ve çitten atlayan askerler; sonra savaşma, ilerleme, kaybolma | geçti: çit, 128 ve 200 birimlik duvar aşıldı, duvarın içine düşen olmadı; görüntü alındı |
| Yanıp sönen eşyalar, aynı anda üç yıldız, tankı izleyen yıldız, isteğe bağlı görev | geçti, görüntü alındı |
| Duvara yaslanan silah, elindekiyle yer değiştirme, geri alma | geçti: M1 Garand 3/77 mermiyle bırakıldı, aynı mermiyle geri alındı; görüntü alındı |
| Oyunun kendi etkileşim yazısı ve el simgesi (telsiz, bomba, patlayıcı, silah) | geçti, görüntü alındı |
| + ve − düğmeleri, tuşlar, “hepsini göster”: 3D, üstten ve dörtlü görünüm | geçti, fareyle denendi |
| Oyuncu bakarken doğmama: kendi yeri, gizli yer, seçilen nokta, süreli, takviye, kamyon | geçti: bakarken bekleyen 0 kişi doğdu, dönünce hepsi geldi |
| Aracın yoldaki enkazı itmesi: kenara dönme ve sürüklenme | geçti: Foley ile Parker konuştu, Tiger geldi, enkazı değdiği kadar itip yoldan çıkardı, gövdeler iç içe girmiyor |
| Araçtan inememe, yol bitince inme | geçti: yolda basınca inmedi, yol bitince “Araçtan in” yazısı çıktı ve indi |
| Alarm bölgesi: atış, görülme, sakin nöbetçi, siren, silahsız başlangıç | geçti: nöbetçi yönünü koruyor, arkadan fark etmiyor, önden görünce ve ateş edilince saldırıyor; oyun silahsız başladı |
| Patlayan kapı: uçup yerde kalma, savrulup açılma, yok olma | geçti, görüntü alındı |
| Nesneyi gövdesinden tutup taşıma, zemine oturma | geçti: kutu üstü, ev döşemesi, tepe, havadan indirme ve geri alma ölçüldü |
| Yokuşa oturma: tank, ev ve eşyanın sürüklenirken zemine göre dönmesi | geçti: arayüzde ve oyunda görüntülendi |
| Nehir, dere, kanal: kalem, nokta, düz; kol; kıyı ve yatak | geçti: arayüzde denendi; oyunda askerler dereden geçti, ek yeri görünmedi. Orijinal haritada (Dawnville) serilen su da oyunda görüntülendi |
| Büyük ve engebeli arazi (129x128 kareye kadar) | geçti: eskiden derleyici çöküyordu. Nedeni bir dokunun 10.900 üçgeni aşmasıydı; zemin artık parçalara bölünüyor |
| Kırılacak yer: kalemle çizme, hazır delik, taşıma, boy, evle birlikte dönme, silme, geri alma | geçti, fareyle denendi |
| Kırılacak yer oyunda: tank atışı, mermi, patlama, yalnız olay | geçti: üçü kırıldı, “kırılmasın” olan durdu ama olayı çalıştı; üç Alman delikten geçti |
| Sayılı atış, bomba atma, çekilme (“Gel, ateş et, bomba at, çekil” sahnesi) | geçti: tam 5 ve 7 el ateş edildi, sonra bomba atıldı ve asker çekildi |
| Kıvrımlı duvar, çit, yol: 3 nokta, uzunluk, hazır biçim, yapışma, kavşak, yol geçişi | geçti: 5 birim testi, arayüzde denendi, oyunda altı duvar ve beş yolla görüntülendi |
| Altyazı: oyunun kendi altyazısıyla, sesli, sessiz ve uzun metin | geçti: orijinal görevlerle aynı yer, yazı tipi ve satır bölme |
| Eller doluyken silah verme | geçti: eldeki silah yere bırakılıyor (önceden oyun hatayla kapanıyordu) |
| Oyunun 1185 konuşması: liste, ses, 3B hareket, haritaya kişi koyma, eşyayı konuşturma | geçti: liste ve önizleme arayüzde, ses + yüz + vücut hareketi oyunda denendi |
| Yıkıntı: ateş, duman, is, yanık zemin, enkaz, kapanmış kapı, senaryoyla yakma | geçti, görüntü alındı |
| Yamaç dokusu, kalemle çizilen duvar, açılıp kapanan duvar | geçti |
| Tek tarafa kapalı duvar | geçti: 4 uzun duvar, 24 asker, art arda iki tur; o taraftan 0/24 geçti, öbür taraftan 24/24 geçti (önceki sürümde sızıntı vardı) |
| Siper tarafı (yalnız Alman / yalnız dost) | geçti: 48 siperlik düzende yanlış siperde bulunma 206 ölçümde 76’dan 1’e indi; 8 ve 24 siperlik düzende 0 |
| Etkileşimler: alma, basılı tutma, bomba kurma ve sökme, araca binme, yıkma, yakma | geçti |
| 60 döşeli bina, dıştan ve içten | geçti; sığınağın yeni lambası bir daha görülmedi |
| Oyunun haritalarından 192 hazır bina | 192’si de tek tek derlendi, hepsi geçti; sağlam kesilemeyen 3 parça listeden çıkarıldı (chateau_5, berlin_6, ship_3) |
| Arayüz: Türkçe ve İngilizce, tutamaklar, geri al, arama, caulk, kaydet, aç, .pk3, .map | geçti, konsolda hata yok |
| Zemin: Dawnville’in özgün ve editörden açılmış hali, enkazı iten Tiger sahnesi, tepeli ve nehirli arazinin kenarı ve köşesi | geçti: birden çok görev kuruluyken çıkan gri kareli zemin ve ufuktaki sert kenar giderildi; demo görevi yeniden baştan sona bitti (0 betik hatası). Boş haritada son kalite derlemesi 192 yerine 283 saniye sürüyor |
| Elle konan siper: oyunun kullandığı 9 tür | geçti: dokuzu da derlendi ve oyunda hatasız yüklendi |
| Kurulum dosyası | sessiz kurulum, ilk açılış sihirbazı ve kaldırma geçti; kurulumun dil penceresi elle denenmedi |

## 0.2.0

Son çalıştırma: 25 Aralık 2026, Call of Duty 1.3, 1280x720 pencere, ayrı oyun kopyası.

| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 214/214 |
| Öğretici: Türkçe ve İngilizce bütün adımların hepsi | geçti, konsolda hata yok, kullanıcının projesi geri geliyor |
| Akış şeması: bağla, uç değiştir, kopar, sil, geri al | geçti |
| Görünüş: Türkçe ve İngilizce, 1280x720 ve 1920x1080 | geçti, taşan ya da kesilen yazı bulunmadı |
| Paraşütçüler: iniş yeri, araya giren ev, uçağın yönü | geçti, herkes hedefe yaklaşık yarım birim yakına indi |
| Tiger’ın makineli tüfeği | geçti: gövdenin önünde, Panzer IV ile aynı yerde |
| Camlar, panjurlar, içine girilemeyen binalar | geçti; cam ile çerçeve arasındaki boşluk giderildi |
| Kapıyı kıran asker yolda ölünce en yakının devralması | geçti |
| Kapı kırılana kadar ölmesin; baştan ölmez olan asker sonra da ölmez | geçti |
| Kırılabilir kapı: üç mermi, senaryonun patlaması | geçti; önceden kırılmıyordu |
| 5 görevle kurulan harita | sonuna kadar gitti, 0 betik hatası; tek asker vurulduğu için kapı açılmadı, bu yüzden Denetle’ye uyarı ve “Kapı kırılana kadar ölmesin” düğmesi eklendi |
| Tank avcıları sahnesi | geçti, art arda üç tur |
| Kapıyı tam tekmelerken ölen asker | geçti: kapı kapalı kaldı, görev sürdü |
| Araç kovalamacası, kamyon yolculuğu, elle kurulan üç sahne | geçti, 0 betik hatası |
| Evde mevzi: 7 asker, iki kat, sayısı seçilen kapılar | geçti; kapıları kendileri açıp yerlerine geçtiler |
| Stok binada ve bölgede mevzi | geçti |
| MG’deki asker ölünce yerine başkası | geçti, art arda iki kez |
| Beni izlesin: yakın ve uzak | geçti: yaklaşık 70 ve 455 birim, oyuncu yer değiştirince de |
| Mevzi ve takip, düşman ateşi altında | ayrıca ölçülmedi |

## 0.3.0

Son çalıştırma: 25 Aralık 2026, Call of Duty 1.3, 1280x720 pencere, ayrı oyun kopyası.

| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 225/225 |
| Merdiven yanındaki delikler | giderildi; bütün hazır evler ve 256-1200 genişlik testle tarandı |
| Asker sokaktan en üst kattaki yan odaya çıkıyor (4 ev, 2 ve 3 katlı) | geçti, 4/4, takılan yok; önceden 1/4 |
| Grup: 8 gizli asker, biri MG'de, biri kapıyı kırıyor, biri sessizce açıyor | geçti: çağrılmadan önce haritada 0 asker vardı, kapıyı açan dışarı ilerledi, ötekiler kaldı |
| Harita biçimi ve yol dokusu | geçti, görüntü alındı; sınırın boşluksuz olduğu testle ölçüldü, oyuncuyla elle üstüne yürünmedi |
| Caulk fırçası: boya, sil | geçti (arayüzde) |
| Öğretici, Türkçe ve İngilizce, 70 adım | geçti, konsolda hata yok |
| Kapıyı açan asker yolda ölürse gruptan başkasının devralması | bu sürümde ayrıca denenmedi |

## 0.3.1

Son çalıştırma: 25 Aralık 2026, Call of Duty 1.3, 1280x720 pencere, ayrı oyun kopyası, sessiz.

| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 238/238 |
| Tank silahları: Tiger top ve makineli, Panzer IV yalnız top, T-34 yalnız makineli | geçti, her tank yalnız seçilen silahını kullandı |
| Tank ekibi: Tiger, Panzer IV, T-34 | geçti: koştular, komutan Thompson ya da MP40 taşıdı, üç tank da patladı |
| Kapak animasyonu | Tiger’da görüldü; T-34 modelinde açılan kapak yok |
| Kullanıcı görevinde kapı | geçti, kapalı kapıdan geçen asker 0 |
| Sovyet kamyonu: şoför ve 8 asker, sürüş, iniş, patlama | geçti; oyunda enkaz modeli yok, kendi haliyle yanar |
| Kapı kırma, evde mevzi, grup, araç ve sayaç sahneleri yeniden | geçti |
| Karışık orman, kendi seçilen ağaçlar, 16 düz resim, harita çevresi | geçti, gündüz ve gece görüntü alındı |
| Öğretici, Türkçe ve İngilizce, 78 adım | geçti, konsolda hata yok |
| Tiger’ın rölanti, geliş ve kapak sesleri | bağlandı ama kulakla dinlenmedi |

## 0.3.2

Son çalıştırma: 25 Aralık 2026, Call of Duty 1.3, 1280x720 pencere, ayrı oyun kopyası, sessiz.

| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 264/264 |
| Caulk fırçası zeminde: boya, sil, geri al, hepsini sil | geçti (arayüzde) |
| Caulk boyalı zemin oyunda katı mı | geçti: 14 ölçüm noktası doğru yükseklikte, oyuncu üstünde durdu. İlk denemede düşüyordu, düzeltildi |
| Harita sınırını çalı ve ağaçla kapatma, küçük ve büyük harita | geçti, görüntü alındı |
| "Entity text too long" hatası veren kullanıcı görevi | yeniden oluşturulup düzeltildi: aynı görevin kopyası hızlı kalitede derlendi, oyunda açıldı. En yüksek kalite de hatasız bitti (654 sn) |
| Hatanın kendiliğinden çözülmesi | geçti: aynı göreve 4000 eşya eklendi, ilk deneme aynı hatayı verdi, program bitkileri azaltıp ikinci denemede derledi |
| 42 yol dokusunun yönü | geçti: hepsi yan yana kuruldu, programda ve oyunda görüntüsüne bakıldı |
| Kaldırımlı yol: kavşak, yan yol, keskin köşe, ev önü | geçti, oyunda görüntü alındı; oyuncu, asker ve sandık kaldırımın üstünde duruyor |
| Aynı iş iki kere uyarısı, aynı anda başlayanlar | geçti (arayüzde ve testte); hazır sahnelerin hiçbiri kendiliğinden uyarı vermiyor |
| Oyuncu başlangıcı eksikse kendiliğinden konması, silinememesi | geçti (arayüzde ve testte) |
| Bir şeye ve olaya bağlı olaylar: sıra, aynı anda, başlayınca, bitince, bekleme, her seferinde | geçti, oyunda günlükteki saniyelerle doğrulandı (yol noktası, araç yolu, bölgeye giriş ve çıkış, ölen asker). Şartı tutmayan ve kapalı olay atlandı, sıra durmadı |
| Kapı, uçaksavar, alarm, etkileşim, asker görünce ve vurulunca olayları | derleniyor, bağlı olay olarak oyunda ayrıca denenmedi |
| Her paraşütçüye ayrı tip | geçti: oyunda Thompson’lı subay, BAR, Thompson ve Garand indi |
| Paraşütçülerin iniş yerini halkadan sürükleme | geçti (arayüzde) |

## 0.4.2
| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 400/400 |
| Ev atölyesi: duvar resminde, planda ve 3B'de tek seçim; 3B'de pencere, kapı, eşya, çatı seçme | geçti, arayüzde gerçek fareyle |
| Kapının açılma açısı 30, 95 ve 150 derece | geçti, oyunda: 30 ve 95 tam açıldı, 150 ayarlı kapı çarpacağı yerin önünde, 134 derecede durdu |
| Programın yaptığı eşyaların resimleri | geçti, arayüzde |

## 0.4.1
| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 397/397 |
| Kapalı panjurun arkasından MG (hazır sahne): panjur açılırken MG belirir, nişancı seçilen yerden gelir, ateş eder | geçti, oyunda; görüntü alındı |
| Aynısı, panjuru asker açar, nişancı görünmeyen yerden kendiliğinden gelir | geçti, oyunda (kayıttan) |
| Senaryo MG'yi getirir, asker önceden bekleyip başına geçer; sonra MG kaldırılır | geçti, oyunda (kayıttan) |
| "Panjur açılsın, MG çıksın" ve "MG ortaya çıksın" adımları | geçti, arayüzde |
| 12 panjur dokusu, seçicide ve evde | geçti, arayüzde |

## 0.4.0

Son çalıştırma: 26 Aralık 2026, oyun 1.3.

| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 395/395 |
| Ev yap atölyesi, iç döşemeler, hapishane, merdivenin altı | geçti (arayüzde, görüntüyle) |
| Geri çekilme, “az asker kalınca”, yer değiştirme panelleri | geçti (arayüzde, görüntüyle) |
| Esir: kalkma, silahını alma (2 esir) | geçti (oyunda) |
| Yerden silah alma, süre dolana kadar takip | geçti (oyunda) |
| Havan alanı ve sersemletme | geçti (oyunda) |
| Geri çekilme: 10 asker, iki yere dağılma, ateşli ve ateşsiz, varınca tutma, silinme | geçti (oyunda); ilk denemede yatan bir asker takıldı, düzeltildi, ikincide takılan yok |
| Araç hız alanı | ilk denemede çalışmadı, düzeltildi; ikincide kamyon alana girişte ve çıkışta hız değiştirdi |
| Aynı yerdeki iki asker | geçti (oyunda), biri ayrıldı |
| MG’li ev savunması, 90 düşman | geçti (oyunda), betik hatası yok; 60 ve 40 kişi kalınca sinyaller gitti, tank ve kamyon geldi |
| “Gerektikçe” yer değiştirme | 70 saniyelik kuşatmada 13 askerde 32 yerine 19 yer değiştirme (tek ölçüm) |

Oyunda denenmedi: askerin panjur açması, kapının açılma açısı, “belli aralıkla” yer değiştirme, geri çekilmenin “az asker kalınca” ile başlaması, alana ya da sinyale kadar takip, MG’nin pervaza oturmasının görüntüsü, takviye askerlerinin son hedefi.

## 0.3.11

Son çalıştırma: 26 Aralık 2026, Call of Duty 1.3, 1280x720 pencere, ayrı oyun kopyası, sessiz. Deneme haritası: iki katlı ev, 15 savunan, 90 saldıran.

| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 361/361 |
| Evde siper: açık pencereler, iki kat | geçti, oyunda: askerler üst kata çıkıyor, açık pencere değiştiriyor |
| Düşmanı görüp ateş etmeyen asker | düzeldi. Neden: oyun, nişan alınamayan siperi iptal ediyor ve asker donuyordu. Aynı sürede ölçülen atış 29'dan 53'e çıktı |
| Düşmana arkası dönük siper | ölçümde hiç görülmedi. Kural yine de eklendi; tetiklendiği bir an oyunda yakalanmadı |
| Emirle tank atışı | geçti: patlama, duvar ve MG aynı karede (atıştan 0,15 sn sonra, merminin uçuş süresi) |
| Askere özel yer: bir siper noktası, bir serbest nokta | geçti, oyunda: ikisi de yerine gitti ve orada kaldı |
| Savunma aşamaları ve aşama sinyali | geçti, oyunda |
| Can 95000 | geçti (arayüzde ve testte) |
| Eşya siperi: otomatik, elle kaydırma, ekleme, otomatiğe dönme | geçti (arayüzde, testte ve derlemede); o siperde çatışan asker oyunda ayrıca izlenmedi |
| Duvar uçlarındaki siperin yönü | düzeldi (testte) |
| Yeşil saydam asker | geçti (arayüzde): sol, sağ, alçak ve göğüs hizası |
| Üst kat merdiven korkuluğu | geçti, oyunda görüldü |

## 0.3.10

- Evin önüne ya da arkasına konan ek yapı ile ev arasındaki 12 birimlik boşluk kapandı. Birim testi dört yönü, bir-üç katı ve kaydırılmış eki denetler; oyunda bir köşeye bakıldı. Birim testleri 344/344.

## 0.3.9

Son çalıştırma: 26 Aralık 2026, Call of Duty 1.3.

| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 343/343 |
| İngiliz ve Sovyet oyuncu | geçti: kollar ve silahlar görüntüde doğru; yanındaki İngiliz, Sovyet ve Amerikan askerler kendi ordularının adlarını aldı. Ölüm ve zafer ekranı ayrıca açılıp bakılmadı |
| Otomatik kayıt | geçti: oyuncu bölgedeyken ve sinyal gelince kayıt komutu çalıştı, sinyal kaydının dosyası yazıldı. Kayıttan geri yükleme ve yaralıyken bekleme oyunda denenmedi |

## 0.3.8

Son çalıştırma: 26 Aralık 2026, Call of Duty 1.3, 1280x720 pencere, ayrı oyun kopyası, sessiz.

| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 341/341 |
| Harita başındaki `fe_allnodes.size` hatası | düzeldi: hatayı veren haritada kalktı |
| Tek top atışı: MG, asker, eşya, yıkıntı, yangın | geçti: MG yok oldu, başındaki asker öldü, yerine yenisi gelmedi; seçilen 12 sandık silindi, yıkıntı ve dört yangın görüntüde |
| Öldüren kare | geçti: içindeki oyuncu öldü, dışarıdaki yaşadı |
| “İçinde ne varsa yok olsun” | geçti: MG, iki ölümsüz asker, ölümsüz Tiger ve 55 eşya gitti |
| “Burayı harap et” (tank olmadan) | geçti |
| Dost takviyesinde birden fazla tip | geçti: üç ayrı tip geldi |
| Siren, anons, radyo | geçti, beş ses: süre dolunca, sinyal gelince, kendi bitince ve alarm kapanınca sustu. Oyun sessiz çalıştırıldı; sesin kendisi kulakla dinlenmedi, zamanları günlükten okundu |
| Megafonlu direk | geçti, iki görünüşü de oyunda. Oyunun megafon modeli sabit eşya olarak konunca oyun yüklemede donuyordu; artık hareketli eşya olarak konuyor. Öbür 1012 model yüklendi, donma yok |
| Bölge ayarları | arayüzde tek tek bakıldı |

Denenmedi: oyunun 1.5 sürümü.

## 0.3.7

Son çalıştırma: 26 Aralık 2026, Call of Duty 1.3, 1280x720 pencere, ayrı oyun kopyası, sessiz.

| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 322/322 |
| Başında kimse olmayan MG | önce: yerine gelen asker silahı 746 birim uzaktan "kullanıyordu", MG boş başına ateş ediyordu (görüntü alındı). Şimdi: nişancı dört kez öldürüldü, silah her seferinde en geç 0,1 saniyede sustu |
| MG’yi devralma | geçti: yerine gelen asker kapıyı açıp üst kata çıktı ve ateş etti; bir denemede üç kez arka arkaya. Oyuncu silahın hemen arkasında dururken asker silahı bırakıp onunla dövüşüyor. Çıkışı olmayan yerde doğurulan asker, kimse görmezken başka yere alındı ve yürüdü; o denemede silaha varmadan çatışmada öldü |
| Tank ekibi gelirken tankın ateşi | geçti, iki denemede: ekip koşarken ve tırmanırken top ateş etti, taret ekibe dönmedi, kapaktan ateş edilince sustu, tank patladı. Tırmanma karanlıkta kaldı, görüntüden denetlenemedi |
| Barikat, tank tuzağı, dikenli tel, kum torbası, odun yığını | geçti, arayüzde ve oyunda |
| Mayın tarlası | geçti: levhalar dört kenarda, yüzleri dışarı bakıyor (görüntü alındı); oyuncu girince mayın patladı; kalemle çizilen bölgenin girintisinde mayın yok. Tarlaya yürüyen üç asker öldü |
| Mayın kime zarar versin | geçti, üç ayrı bölgede: yalnız düşman, yalnız dost, yalnız oyuncu. Ölümsüzlük kapalıyken oyuncu öldü, yanındaki dört asker sağ kaldı |
| “Getir” ardından “Yola gönder” | geçti: önceden askerler yerinde kalıyordu |
| Araç çarpınca kırılan duvara çizilen kırılacak yer | geçti: hata kalktı, tank duvarı 15 parçaya ayırıp geçti, askerler arkasından girdi |

## 0.3.6

Oyunda, otomatik olarak denendi:

- Tank makinelisi yalnız gövdeden ateş ediyor: Tiger, Panzer IV ve T-34. Taretteki ikinci makineli kaldırıldı.
- Ölenin yerine gelen asker emri devralıyor: MG'ci üç kez öldürüldü, üçünde de yenisi gelip MG'ye geçti; savunma emrinde de üç asker devraldı.
- MG'ye giden asker yolda çatışmaya dalmıyor, geçene kadar deniyor.
- Evi savunanlar çatışırken içeride yer değiştiriyor.
- Kapı, içerideki ekip kırınca dışarı açıldı. Gökten düşen bomba seçilen duvarı yıktı.
- Sıkışık yol noktaları yüzünden açılmayan harita ("duplicate/overlap node") açıldı.

Denenmedi: yürüme, takip ve geri çekilme emirlerinin devralınması; başında nişancı olan MG yuvasının yeni süresi; oyunun kendi binalarında çatı altı seçimi.

## 0.3.5

Son çalıştırma: 25 Aralık 2026, Call of Duty 1.3, 1280x720 pencere, ayrı oyun kopyası, sessiz.

| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 308/308 |
| Uçakların 24 hareketi | hepsi oyunda uçtu; görüntüye bakıldı. Önce bulunan iki hata düzeltildi: bomba havada patlıyordu, düşen uçak havada asılı kalıyordu |
| Düşen uçak: duman, yere çakılma, saçılan parçalar, ikinci patlama, yanan enkaz | geçti, görüntü alındı |
| Köprüler (dört tür) | geçti, oyunda: askerler ahşap köprüden ve yaya geçidinden, kamyon taş köprüden geçti. Çelik köprüden geçiş denenmedi, yalnız görüntüsüne bakıldı |
| Yolları izleyen harita biçimi | geçti, oyunda: dokuz yerden kenara bakıldı, boşluk görünmedi |
| Elle çizilen zemin | geçti, arayüzde |
| GitHub'a gönderme | yalnız GitHub'ı taklit eden yerel bir sunucuda: depo açma, güncelleme, eski dosyayı silme, başka deponun üstüne yazmama, yanlış anahtar, internet yokluğu. **Gerçek GitHub hesabına gönderme ve hesapla giriş denenmedi** |
| `derleme.bat` | geçti: dört aşama tamamlandı, harita oyunda açıldı. Radiant'ta açma denenmedi |
| Hızlı Oyna | geçti: harita baştan kurulmadan eklenen üç asker oyunda görüldü. "Derlemeden aç" düğmesi elle denenmedi |
| Kapı kırma, evde yer değiştirme, açılan kapının içinde kalmama | geçti, kullanıcının görevinin kopyasında |
| El bombası iade hatası | dört denemede 0 hata; ama bomba iadesi az oldu (3 kez), yani düzeltme mantıkça doğru, çok sayıda iadeyle kanıtlanmadı |
| Ev içleri | altı kullanım türüne üstten bakıldı; eşyaların birbirine girmediği ve yolların açık olduğu birim testiyle denetlendi |

## 0.3.4

Son çalıştırma: 25 Aralık 2026, Call of Duty 1.3, 1280x720 pencere, ayrı oyun kopyası, sessiz.

| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 280/280 |
| Tiger'ın makinelisi, kullanıcının görevinin kopyasında | önce: oyuncu açıkta dururken 48 saniyede hiç ateş yok (gövdedeki makineli tankın kendi gövdesinin içinde kalıyor, kimseyi görmüyor). Şimdi: kule dönüyor, makineli ateş ediyor |
| Panzer IV ve T-34'ün makinelisi | geçti, oyunda. T-34 yalnız kuleden ateş ederken görüldü |
| Zemini silme: boşlukta gökyüzü, köprüden geçiş, düşen oyuncunun ölmesi | geçti, oyunda. Boşlukta yürüme noktası yok |
| Sınırın kalan zemine uyması, geri getirme, geri alma | geçti (arayüzde); ağaçların kenarı izlediği oyunda da görüldü |
| Paraşütçülerin canı: 300, birinin 50, birinin 900 | geçti, inişten sonra oyunda okundu |
| Kamyondakilerin canı: 250, birinin 800 | geçti, oyunda okundu |
| Siper alanı: kum torbası önünde ve açık alanda | geçti: 12 ve 15 siper noktası oyunda sayıldı |

## 0.3.3

Son çalıştırma: 25 Aralık 2026, Call of Duty 1.3, 1280x720 pencere, ayrı oyun kopyası, sessiz.

| Denenen | Sonuç |
|---|---|
| 0.51.0: askerler kamyona, motosiklete ve paletli kamyona biner, seçilen koltuğa oturur; oyuncu yürüyüp biner (oyunda; godmode, noclip, notarget açık, oyuncunun binişi noclip kapalı) | sırayla bindiler ve oturdular, ışınlanma yok, şoförün kapısı açılıp kapandı |
| 0.51.0: Tiger, Panzer IV ve T-34 patlayınca mürettebat (oyunda, hileler açık) | kapaktan çıkıp atladılar |
| 0.51.0: silahsız asker, sonra silah verme (oyunda, hileler açık) | çalıştı |
| 0.51.0: canı 1 olan, hep kırmızı, sarı, yeşil ve olağan asker adı (oyunda, hileler açık) | beşi de doğru renkte |
| 0.51.0: yanan tavan, uçaklar arası 4 saniye, bitişik çift şeritli yol (oyunda, hileler açık) | çalıştı |
| 0.51.0: araçtan bir kısmının inmesi, kendi seçilen animasyon ve orijinal görevde kendi olayın | birim testiyle; oyunda ayrıca denenmedi |
| 0.51.0: birim testleri | 1010 geçti, 0 kaldı |
| Birim testleri | geçti, 272/272 |
| Savunma: sayıyla kazanma, kaybetme, görevle ve süreyle bitme | geçti, oyunda günlükle doğrulandı |
| Takip: arkada, önde, kamyonu, oyuncuyu; karışık rütbeler; hileler açık | geçti, oyunda |
| Kapı yönü: dışarıdan içeri, içeriden dışarı | geçti, oyunda |
| Özel karakterlerin kamyon, yarım palet, Kübelwagen ve motosiklete binmesi, inmesi | geçti, oyunda |
| Olaydan sonra söylenen konuşma | geçti, oyunda |
| Duvardan atlama: 72, 128, 180 ve 200 birim yükseklik | geçti: vücut duvarın üstünden geçiyor (oyunda kemik ölçümü ve görüntü). 104 birimlik duvarda bacak, yükselirken duvar yüzüne kısa süre değiyor; 56 birimlik çitte ayak oyunun kendi hareketindeki gibi alçaktan geçiyor |
| Üç yerden üç asker, 1,5 saniye arayla | geçti, oyunda |
| Atlama yüksekliğini haritada çekme, paraşüt iniş hızı ayarı | geçti (arayüzde ve testte) |
| Paraşütle iniş süresi | geçti, oyunda: çok hızlı 5 sn, normal 9 sn, çok yavaş 19 sn |
| Betik hatası veren kullanıcı görevi: paraşütle başlama, siyah ekranda yazı, kamyonla aynı etiketi taşıyan askerler | geçti: aynı görevin kopyası 0 betik hatasıyla oynandı; kamyondan inen 9 asker düşmanla çatıştı |
| Kamyon ve askerlerde ortak etikete 13 ayrı emir | geçti. “Ateş etsin” emrinin sonunda bir betik hatası bulundu, düzeltildi, yeniden denendi |

## 0.4.3
| Ne | Sonuç |
|---|---|
| Betik hatası veren kullanıcı görevi (takviye kaydı iki işleve bölünüyordu) | düzeltildi, aynı görevin kopyası takviye ve kapı kırma açıkken 85 sn 0 betik hatasıyla oynandı |
| `still++` hatası (kapı kırmaya giden asker) | düzeltildi; ondalık sayıya `++` uygulanmıyor |
| 2. kat kapısında görünmez duvar | geçti, oyunda: oyuncu iki yönden de durdu, alt kattan geçti, duvar kalkınca kapıdan geçti |
| Kol aç / kapa / aç, ayrı eylemler | geçti, oyunda |
| Belge al, görev tamamlama, kayıt | geçti, oyunda |
| Bomba belgeden önce kurulmuyor, kendi yazısı çıkıyor; sonra kurulup patlıyor | geçti, oyunda |
| Pencereye görünmez duvar, tek taraflı duvarın üst katta çalışması | yalnız arayüzde / kodda denendi, oyunda denenmedi |

## 0.4.4
| Ne | Sonuç |
|---|---|
| Mevzi alan 14 askerden 4'ünün yerinde durması (mobilya yolu kapatıyordu, bir pencereye hiç yol yoktu) | düzeltildi; aynı görevin kopyasında 14 asker de yaklaşık 11 sn içinde yerini buldu |
| Kapı kıran askerin görünmemesi (çok uzakta ya da evin içinde doğuyor, tavandan üst kata geçiyordu) | düzeltildi, oyunda: dışarıda ve yakında doğdu, kapıyı dışarıdan kırdı, aynı katta kaldı |
| Panzerfaustla bir kez vurma: penceredeki, MG'deki ve yürüyen asker | geçti, oyunda 0 betik hatası: iki tank ilk atışta patladı, duvar vuruldu; hepsi kendi silahına ve eski işine döndü, ölümsüzlük kalktı |
| Dolu panzerfaust kutusu: 6, 11 ve bitmeyen | geçti, oyunda: görünen sayı her alışta azaldı, boş kutudan alınamadı |
| Kırılacak yerin içindeki panjur ve kapı | geçti, oyunda: üst kat panjuru ve ön kapı duvarla birlikte kırıldı |
| Boş MG'nin duruşu | geçti, oyunda ölçüldü: dipçik aşağı iniyor, asker başına geçince doğruluyor, asker ölünce yeniden iniyor; açılar orijinal haritalarınkiyle aynı aralıkta |
| Ateş ederken yok edilen MG ("dead entity … ShootTurret" hatası) | düzeltildi, oyunda: 6 MG ateş ederken patlatıldı, 0 betik hatası |
| Köşeden kırılan duvar | geçti, oyunda: iki duvar ve aradaki köşe birlikte açıldı; editörde kalemle ve tek tıkla konuyor |
| İçine girenin çıkmadığı bölge | geçti, oyunda: dışarı yürüme ve takip emrine rağmen 3 dost içeride kaldı, yasak kalkınca çıktı |
| Savunmada kamyon ve tank | geçti, oyunda: 14 düşmanın 6'sı kamyondan, 1'i tank; sayaç her ölümle indi, tank patlayınca 0 oldu ve savunma bitti |
| Takviyelerin yerinde durması | düzeltildi, oyunda: gerçek bir görevin kopyasında gelen 5 kişinin 5'i de yerine geçti; MG'ye yalnız nişancısı ölünce gidildi. Evin bütün kapıları kilitliyse biri açılana kadar dışarıda beklerler |
| Duvarın arkasındaki üst kat zemini | geçti, oyunda: üç ev türünde ve gerçek bir görevin kopyasında kırıldı; eşyanın altındaki zemin yerinde kaldı, üstünde duran asker alt kata düştü |
| Ölünce yenisi gelmesin / gelsin | geçti, oyunda: asker ve MG nişancısı durduruldu, yeniden açılınca geldi |
| Panzerfaustla hareket eden tanka, yukarıdaki ve aşağıdaki hedefe atış | geçti, oyunda birer kez denendi, üçü de vuruldu |
| Birim testleri | 419 / 419 |
| İki katlı evde dost ve düşman karışıkken panzerfaust atışı | oyunda denenmedi |

## 0.4.5
| Ne | Sonuç |
|---|---|
| Panzerfaust atacak askerin tüfekle ateş etmesi, siperden uzaklaşması, ahır kapısını açması | düzeltildi, oyunda, gerçek bir görevin kopyasında iki kez (atış yeri seçili ve boş): kapı kapalı kaldı, tek atış, hedef yıkıldı, asker siperine döndü |
| Sipere gönderme | geçti, oyunda: iki asker iki ayrı sipere geçti ve oradan çatıştı; editörde sağ tıkla siper noktasında ve duvarda denendi |
| Canı olayla değiştirme | geçti, oyunda: gelmeden 2500, sonra 5, ölümsüzlük bitince 700 |
| Sırayla doğma yerleri | geçti, oyunda: hiçbiri görünmüyorken 1, 1 görünürken 2, 1 ve 2 görünürken 3, üçü de görünürken bekledi, arkaya dönünce geldi |
| Alarm verilirken ölüp silinen asker ("dead entity is not an object") | düzeltildi, oyunda: tam alarm anında 4 asker silindi ya da öldü, 0 betik hatası; kalan 8 askerin 8'i saldırıya geçti |
| Duvar panosu ve lambası kapı boşluğunda | düzeltildi, bütün iç döşeme türlerinde birim testiyle; ayrıca oyunda bakılmadı |
| Birim testleri | 422 / 422 |

## 0.4.6
| Ne | Sonuç |
|---|---|
| Tank demir kapıyı devirip içinden geçer | geçti, oyunda: hareket, süre ve ses Dawnville betiğindekiyle aynı (85 derece, 0,6 saniye) |
| Kapıyı asker tekmeler, bomba uçurur; kapısız geçit | geçti, oyunda: üçü de, asker iki geçitten de öbür yana yürüdü |
| Esir kampı kapısını kamyon savurur | geçti, oyunda |
| Beş kapı türü, beş tel çit, kıvrımlı duvar | oyunda görüntüyle bakıldı |
| Eğik ve düz çatıda kırılacak yer | geçti, oyunda: biri olayla, biri patlamayla kırıldı |
| Duvarın dokusu ve yüksekliği, atölyede caulk (yüz seç, çiz, sil, geri al) | geçti, editörde gerçek fareyle |
| Eski görev | gerçek bir görevin üretilen haritası 0.4.5 ile birebir aynı |
| Birim testleri | 432 / 432 |

## 0.4.7
| Ne | Sonuç |
|---|---|
| Kamyondan inenler siper grubuna geçer | geçti, oyunda: önce 5 askerden 4’ü geçti, durağa yürüme noktası eklenince 5 / 5 |
| Savunma başlayınca dostlar siper grubuna geçer | geçti, oyunda: 4 / 4. Düşman duvarı aşıp yaklaşınca yapılan ikinci ölçümde 4 kişiden 1’i siperdeydi, öbürleri dövüşmek için çıkmıştı |
| Savunmada düşman duvardan atlar | geçti, oyunda: 6 kişinin 6’sı; duvar öbür yandan çizilince de |
| Siper alma: yalnız emirle, yalnız bölgede, kendiliğinden | geçti, oyunda |
| Kamyondaki tek askerin silahı, canı, adı, ölmezliği | geçti, oyunda ve editörde sağ tıkla |
| Oyuncu kasada serbest kalır, arkadan iner | geçti, oyunda |
| Bölgeye girince kapıya gidiş | 0,25 saniye, çift kapı tek tekmeyle |
| Görünmez duvar oyun başında açık ya da kapalı, sahneyle gelir ve kalkar | geçti, oyunda ve editörde |
| Taşıma: sürükle, tıkla, Esc, fare haritadan çıkınca | geçti, editörde gerçek fareyle: ev fareyle aynı 100 piksel gitti, ekrandan çıkmadı |
| Kapı kırma, duvardan atlama, savunma, araca binme (eski testler) | geçti, oyunda: dört harita, betik hatası yok |
| Birim testleri | 443 / 443 |

## 0.4.9
Ölçüm oyunda, saniyede dört kez okunan hızla yapıldı.

| Ne | Sonuç |
|---|---|
| Yavaşlayarak durma, 30 mil | geçti: 30, 29, 27, 26, 25, 24, 22 … 6, 5, 4, 2, 0. Araç yolun son noktasında durdu |
| Birden durma | geçti: 30, 0 |
| Dik viraj | geçti: 30’dan 11’e indi, virajdan sonra yeniden hızlandı |
| Önüne çıkana yol verme | geçti: askerden 2 metre önce durdu, 8 saniye sonra ağır ağır geçti, sonra yola hızla devam etti |
| Hasarlı araç | geçti: canı yarının altına inince 30 yerine 18 milde kaldı, duman çıktı |
| Tank ve konvoy | geçti: ikisi de yavaşlayarak durdu |
| Eski araç testleri | geçti: binme ve inme, konvoy, takip, beş kaza türü, Sovyet kamyonu |
| Birim testleri | 447 / 447 |

Denenmedi: fren sesinin kulağa nasıl geldiği.

## 0.5.0
Orijinal görevlerin senaryosu, şeması, sinyalleri, konuşmaları ve görev yazıları.

| Ne | Sonuç |
|---|---|
| 27 görevin hepsinin okunması | geçti: okuma hatası 0 |
| Dokunulmamış görev | geçti: 27 görevde üretilen betik oyununkiyle aynı, tek ek bizim yükleme satırımız |
| Karttan değer değiştirme | geçti: 27 görevde yaklaşık 30.000 değer tek tek yazıldı, yalnız kendi yeri değişti |
| Adım kapatma ve açma | geçti: açınca betik harfi harfine eski hâline döndü |
| Okunur hâldeki adımlar | görevden göreve yüzde 94 ile 99 arası; kalanı özel kod olarak görünür |
| Dawnville oyunda | geçti, görüntü alındı: değişen altyazı ve değişen görev yazısı ekranda, araya konan olay çalıştı, betik hatası 0 |
| Fare ve klavyeyle arayüz | geçti: değer yazma, adım kapatma, özgüne dönme, olay ekleme, altyazı, görev yazısı, haritada gösterme, geri alma |
| Birim testleri | 453 / 453 |

Açık kalan: test aracı oyunun açılış menüsünü kapatmadığında, değiştirilmiş Dawnville 14 kadar açılışın 3'ünde siyah ekranda kaldı. Dokunulmamış görevde aynı durum 11 açılışta görülmedi. Menü gerçek oyundaki gibi kapatılınca 7 açılışın hiçbirinde olmadı. Nedeni bulunamadı.

Denenmedi: değiştirilmiş bir orijinal görevin baştan sona elle oynanışı; Dawnville dışındaki görevlerde değişikliğin oyun içindeki görüntüsü.

## 0.5.1
Yeni görünüş, harita kenarı ve kare adları.

| Ne | Sonuç |
|---|---|
| Ekran görüntüleri tek tek bakıldı | Türkçe ve İngilizce, Kolay ve Uzman, 1280x720; ayrıca İngilizce Kolay 1920x1080 |
| Taşan ya da kesilen yazı | düzeltildi: üst çubuk, sahne şeridi, araç çubuğu, seçim şeridi, görev seçme sayfası |
| Yazı ile zemin karşıtlığı | harita sayfasında ölçüldü: 4,5'in altında yazı yok (kapalı düğmeler hariç) |
| Görev açılınca kamera | düzeltildi: oyuncunun başlangıcına gider, önceki görevin yerinde kalmaz |
| Birim testleri | 454 / 454 |

Bu sürüm oyuna yazılan dosyaları değiştirmez, bu yüzden oyunda yeniden denenmedi.

## 0.5.2
Sokak ve duvar lambaları.

| Ne | Sonuç |
|---|---|
| Dokuz lambayı fareyle koyma | geçti: direkliler yere, duvar lambaları duvara oturdu; yere duvar lambası konmuyor |
| Duvarda sürükleme, evle birlikte dönme, geri alma, söndürme | geçti |
| Derleme | geçti: 9 lamba, 9 ışık, 9 parıltı |
| Gece haritasında oyun içi | geçti, görüntü alındı: lambalar yanıyor, yeri ve duvarı aydınlatıyor, betik hatası 0 |
| Eski projeler | önceden konmuş lamba eşyaları olduğu gibi kalır, kendiliğinden ışık vermez |
| Haritadaki adlar | düzeltildi: 0.5.1'de son harf kesiliyordu |

Sönük lambalar da oyunda görüldü: yer karanlık, camlar koyu. Bahçe lambasının ve büyük duvar fenerinin sönük modeli oyunda yoktur, camları beyaz kalır.

Denenmedi: orijinal bir haritaya konan lambanın oyundaki görüntüsü.

## 0.5.3
- **Siperden sipere takip (oyunda):** 5 dost, 57 kum torbası, oyuncu 2500 birim yürütüldü. Her durakta çoğu ölçülen siperin tam üstündeydi, son durakta beşi de; iki kişi aynı sipere girmedi (en yakın iki kişi arası 71 birim). Uzakta kalan bir asker sonraki ölçüme kadar yetişti. Düşman yokken de siper aldılar.
- **Kapalıyken:** aynı harita, siper emri 0, askerler eskisi gibi yanında yürüdü.
- **Kamyondan inince en yakın siper (oyunda):** 6 Alman indi, altısı da ayrı ve en yakın boş sipere geçti. Vurulunca 6'sı, arkalarına geçilince 5'i yer değiştirdi; düşman görünmeyince düşmana yakın siperlere ilerlediler.
- **Uçak yolu:** sağ tıkla konan 4 nokta düz yerde de tepede de aynı gerçek yükseklikte (900). Kamyon yolu yerde kaldı. Yere inen eski yol **Havaya kaldır** ile düzeltilip oyunda uçuruldu.
- Betik hatası 0. Arayüz Türkçe ve İngilizce fareyle denendi.
- Denenmedi: siperden sipere takip bir orijinal haritada ve ev içlerinde.

## 0.5.4
- **Betik değişkeni hatası:** çok askerli haritada "exceeded maximum number of script variables" çıkıyordu. Yürüme noktaları artık bütün askerler için tek listede; aynı harita hatasız sonuna kadar oynandı, en az 38.000 değişken boş kaldı.
- **Bölge bölge ilerleme (oyunda):** 4 asker ilk bölgede 4 ayrı sipere geçti, oyuncu girince ikinci bölgedeki 4 ayrı sipere ilerledi, sonra oyuncuyu takip etti.
- **13 yeni olay ve 5 yeni şart (oyunda):** hepsi birer kez tetiklendi.
- **12 yeni eylem (oyunda):** hepsi çalıştı. Tuş yazısı ekranda, film oyun penceresinde görüldü. Sarsıntı, yana eğilme, yerden alma, pusula ve görev silme hatasız çalıştı ama etkisi gözle ölçülmedi.
- **Duvara çok yakın siper:** nokta, asker sığana kadar geri çekilir. Kimsenin varamadığı siper iki denemeden sonra bir daha verilmez.
- Betik hatası 0. Arayüz Türkçe ve İngilizce denendi.
- Denenmedi: yeni olaylar bir orijinal haritada.

## 0.5.5
- **Uçaksavara bomba kurma (oyunda):** 88'lik (boş, ekipli ve oyuncunun da kullandığı), dörtlü uçaksavar ve uçaksavar tankı. Beşine de oyuncu F ile bomba kurdu, beşi de patladı. Paket topun gövdesinde düz ve sabit duruyor (görüntü alındı).
- **Kalanı sayan görev (oyunda):** 5'ten 0'a saydı, son top patlayınca görev tamamlandı.
- **"Grenade return" hatası:** eski sürümde oyunda yeniden üretildi (8 asker, üst üste atılan bombalar). Yeni sürümde askerlerin bombayı fark etme değeri 0: 40 turda geri atma betiği hiç başlamadı, hata çıkmadı. Hata seyrek olduğundan eski sürümle sayıca karşılaştırılamadı. Orijinal görevlerin kendi askerleri bombayı hâlâ geri atabilir.
- **Kategoriler, göreve isim, ada ya da numaraya göre seçme:** fareyle, Türkçe ve İngilizce denendi.
- **Kilitli kapı:** F'ye basınca ses çıkaran satır kaldırıldı. Yeni ev ve binaların kapısı kilitli başlar, eski projelerinki değişmez (birim testi).
- **Bağlı görevler (oyunda):** son bölgedeki düşmanlar ölünce ikinci görev, uçaksavar patlayınca üçüncü görev bitti; bölüm ancak hepsi bitince sona erdi.
- 482 birim testi geçti.
- Denenmedi: gerçek bir oyuncunun kilitli kapıya basması, Call of Duty 1.5.

## 0.6.0
- **Haritadan parça seçme (oyunda, Sainte-Mère-Église):** bir ev silindi, biri döndürülüp taşındı, biri kopyalandı. Silinenin yerinden mermi geçti, taşınan ve kopyalanan evler katı çıktı. Boşalan yerin zemini kapandı.
- **Orijinalin yerine koyma (oyunda):** aynı görev oyun normal açılınca değiştirilmiş hâliyle geldi. Geri alınca özgün görev açıldı.
- **Orijinal senaryo adımları (oyunda):** araya ekleme, çoğaltma, değer değiştirme ve sıra değiştirme aynı görevde çalıştı.
- **Dışarıdan harita (oyunda):** kendi betiği olan bir harita açıldı, içine kendi olayımız eklendi ve hatasız oynatıldı.
- **On bir yeni çit (oyunda):** hepsi görüntüyle bakıldı, oyuncuya katı. Yol bariyeri ve tahta perde mermiyi keser, öbürlerinden mermi geçer.
- Bomba, kategori ve görev testleri 0.5.5'tekiyle aynıdır, yeniden yapılmadı.
- Parça aracı ve kaydetme penceresi Türkçe ve İngilizce fareyle denendi. 491 birim testi geçti.
- Denenmedi: 27 görevin her birinde parça taşıma; değiştirilmiş görevin baştan sona oynanması. Taşınan evin gölgesi yeni yerine göre değişmez.

## 0.7.0
- **Tarama:** 27 orijinal görev `tools/survey.ts` ile tarandı. 31.620 adımın 31.303'ü okunur cümleyle görünüyor, kalan 317'si "özel kod". 41.160 nesnenin ayarları yeni panelden geçirildi: değiştirilmeyen hiçbir değer bozulmadı.
- **Orijinal ayarı değiştirme (oyunda):** Burnville, Stalingrad, Pegasus gecesi ve Brecourt'ta bütün askerlerin canı, isabeti, bombası ve görüşü değiştirildi. Sahnedeki 74 askerin 62'sinde isabet, 74'ünde bomba, 64'ünde görüş, 46'sında can yeni değerdeydi. Kalanları görevin kendi betiği sonradan yeniden yazıyor.
- **Asker ince ayarı (oyunda):** cesaret, hedef olma, sinme, boşluk, yürüme, hız (%60, 100, 140), duruş, sendeleme, pusula, gözde düşman ve sonradan değiştirip geri alma ölçüldü. Ölüm biçimlerine görüntüyle bakıldı.
- **MG (oyunda):** 1 sn atış, 3 sn dinlenme uygulandı; sonradan 4 sn yapılınca atış uzadı. İsabet 0 iken 20 saniyede 132, 100 iken 10.774 hasar.
- **Araç:** hızlanma 3 ve 30 değerleriyle ölçüldü (saniyede 1,5 mil ve anında tam hız). Makinelinin isabeti 0 iken 12 saniyede 48, 100 iken 16.417 hasar. Top atış arası 2 saniyeden 6 saniyeye çıkınca atış sayısı 6’dan 2’ye indi.
- **Zorluk:** dört zorlukta oyun açıldı. Kolay 2, Orta 3, Zor 4, Veteran 4 asker; Kolay 50, Veteran 300 can. Boş kutular normal değeri kullandı.
- **İki düğmeli sorular:** bütün ayarların iki cevabı birim testinde tek tek kontrol edilir. Türkçe ve İngilizce fareyle denendi, taşan yazı yok.
- 507 birim testi geçti.
- Denenmedi: balkondan düşerek ölme, 27 görevin her birinde ayar değiştirip oynama, Call of Duty 1.5.

## 0.8.0
- **Yeni olay ve eylemler (oyunda):** zıplama, bomba atma, doldurma, silah değiştirme, dipçik, yerinde kalma, bölge temizlenince, oyuncuya öğretme (dokuz iş) ve dostun silah getirmesi tek tek tetiklendi, kayıttan ölçüldü.
- **Orijinal görevlerden 14 sahne (oyunda):** her biri otomatik oyuncuyla baştan sona oynatıldı, görüntülerine bakıldı, görevleri tamamlandı. Baraj kaçışında süreyi kaçırma, engel parkurunda süre dolup yeniden deneme de denendi.
- Askerlerin silah getirmesi için haritanın yapay zekâ yolları hazır olmalı. Yol yoksa asker gelemez; süre dolunca silah yine verilir, bölüm kilitlenmez.
- M1 Garand'ın şarjörü yarımken bu oyunda doldurulmaz. “Doldurunca” olayı Thompson'la ölçüldü.
- “Oyuncu nişan alınca” eklenmedi: oyun motoru bunu betiğe bildirmiyor.
- 511 birim testi geçti. Arayüz Türkçe ve İngilizce denendi.
- Denenmedi: sahnelerin engebeli arazide ve ev içinde kurulması, gerçek oyuncuyla zorluk ayarı, sıhhiye ya da esir ölünce çıkan kayıp ekranının her ikisi (esirinki görüldü), Call of Duty 1.5.

## 0.9.0
- **Orijinal görevlerden 19 sahne (oyunda):** her biri otomatik oyuncuyla oynatıldı, kayıttan ölçüldü, görüntülerine bakıldı. Uçağa yetişme sahnesinde kaçırınca kaybetme de denendi. Silahsız hücumda otomatik oyuncu tüfeği bir denemede aldı, son denemede alamadı.
- **Kış (oyunda):** Sovyet, İngiliz, Amerikan ve Alman evlerinden oluşan bir köyde ve Dawnville'de zemin, yol, çatı, ağaç ve asker görüntülerine bakıldı. Hazır binalardan üçü de karlı çıktı.
- **Binalar (oyunda):** ülkelere göre pencereler, cepheler ve odalar yaz ve kış köyünde görüntülendi.
- **Yol birleşmeleri:** beş açı ve genişlikte, zıt yönde çizilmiş yollarda kenar ve resim birim testinde ölçüldü; editörde ve oyunda görüntüsüne bakıldı.
- Mevsim, zemin, asker kümeleri ve ev ayarları Türkçe ve İngilizce, Kolay ve Uzman, fareyle denendi; taşan yazı yok.
- Bütün birim testleri geçti: 525.
- Denenmedi: yeni sahnelerin engebeli arazide ve ev içinde kurulması, 192 hazır binanın her birinin kışlık hâli, Dawnville dışındaki orijinal haritaların kışı, çok keskin (100 dereceden dar) ya da üç yolun birleştiği köşelerde ek yeri, Call of Duty 1.5.
- Orijinal haritanın hesaplanmış ışığı ve gölgesi kışa dönünce değişmez.

## 0.10.0
- **Sefer (oyunda):** iki görev art arda oynatıldı. Zafer ekranındaki düğme ikinci görevi açtı; Thompson, Kar98k, Colt ve bombalar mermileriyle geçti. Ölünce son kayıttan aynı silahlarla devam edildi.
- **Ölüm ve zafer ekranı (oyunda):** kendi resim, ad ve söz ikisinde de görüntülendi.
- **Bölge havası (oyunda):** sis ve rengi girince değişti, çıkınca geri döndü; görüntü alındı. Arka plan sesi betik hatası vermedi, kulakla dinlenmedi. Bölge müziği denenmedi.
- **Orijinal görevlerin okunması:** 27 görevdeki 31.620 adımın 31.620'si okunur cümle. Ayarların 235.875'inin 128.584'ü soru olarak görünüyor; kalanı konum, ad ve bağ gibi teknik değerler, **Öbür ayarlar** içinde durur.
- Motorun izin vermedikleri: oyun sırasında güneş ışığının değişmesi, "oyuncu nişan alınca" olayı. Eklenmeyen: ses yankısı (orijinalde tek yerde geçiyor).
- Arayüz Türkçe ve İngilizce, Kolay ve Uzman denendi; taşan yazı yok. Birim testleri geçti: 533.
- **Görev numarası (arayüzde, fareyle):** görev ekleme, çoğaltma ve olay çoğaltma hep en küçük boş numarayı verdi; dolu numara listede kapalı ve yanında görevi yazıyor.
- Denenmedi: dosya penceresinden resim seçme (yalnız ekran açıldı), orijinal bir göreve geçiş, ikiden uzun sefer, Call of Duty 1.5.

## 0.11.0
- **Hazır görevler (arayüzde, fareyle):** sekiz kartın hepsi Türkçe ve İngilizce haritaya kondu; numaralar 1'den 8'e kendiliğinden verildi, eksik soru kırmızı yazıldı.
- **Üretilen betik:** belge, telsiz, flak, tank ve bölgeyle gelen görev bir test haritasında derlendi; olaylar, yıldızlar ve tamamlanma satırları tek tek okundu, eksik dosya yok. Aynı harita oyunda da çalıştırıldı: beş görev doğru anda verildi, beşi de tamamlandı. Eşyaları kullanan ve hedefleri yok eden test betiğiydi, elle oynanmadı.
- **Denetle:** hiç gözükmeyen belge, başka görevi bitiren eşya ve bir daha çalışmayan olay gerçek bir haritada yakalandı; düzeltmeleri birim testinde denendi.
- **Oyunda, gerçek bir haritada baştan sona:** kapılar kırıldı, dostlar içeride siperlere geçti, belge alınınca arka kapı açıldı, takviye geldi ve kum torbalarına yerleşti, savunma kazanıldı, araçlar geçti, zafer ekranı geldi. Oyuncu test betiğiyle taşındı; betik hatası yok.
- **Kapı kırma:** kıran asker yerini artık binanın tabanında arar, çatıda değil. Aynı yanlış, çatıda doğan askerin görevi açık bırakmasına da yol açıyordu.
- **Yıkılan duvar:** parçalar tuğla görünür; yuvarlak deliğin alt kenarından askerler geçer (9 Alman deliğin içinden yürüdü).
- **Eşya olarak konan haritalar** artık yanıp sönmez. **Kullanılıp biten görev eşyası** da parlamayı bırakır.
- **Asker pencereleri:** liste sağda, pencerenin boyunca durur; TR ve EN arayüzde bakıldı.
- **Araç yolu:** ilk noktası uzakta olan araç Denetle'de söylenir, düzeltmesi birim testinde denendi.
- Hazır görevlerden bomba kurma, etkisiz hale getirme ve şalter bu sürümde yalnız arayüzde ve birim testinde denendi.
- Birim testleri geçti: 540.

## 0.12.0
- **Yükleme ekranı:** kendi resmi oyunda yükleme boyunca bütün ekranı kapladı, görüntüsüne bakıldı. Oyunun kendi resimlerinden seçilen, birim testinde denendi.
- **Dost tank:** T-34'ler oyuncuya ateş etmedi (dört tank, bitiş sahnesinde ölçüldü).
- **Binayı tutan askerler:** 22 askerle ölçüldü; birbirine yer açan asker artık binadan çıkmaz.
- **Asker sınırı:** oyun motoru aynı anda en çok 32 asker kaldırıyor (ölçüldü). Program 29'da tutar, Denetle bunu söyler.
- Birim testleri geçti: 542.

## 0.12.1
- **Beyaz harita:** ekran kartı bağlantısı üç kez koparıldı, ayrıca 18 tane 3B pencere daha açıldı; harita her seferinde aynı bakışla geri geldi. Kullanıcıda kopmayı neyin başlattığı görülmedi.
- **Görev eşyası:** belge ve harita gerçek bir haritada masaya oturdu, oyundaki görüntüsüne bakıldı. Editörün gösterdiği masa yüksekliği oyundakiyle aynı çıktı.
- **Yatık çizilen evler:** çatı eğimi ayarı bütün evi biraz yatırıyordu (uçlarda 4-5 birim). Düzeldi, birim testi eklendi.
- **Kapalı avluda kalan Almanlar:** hata oyunda yakalandı: oyuncu duvarın aynı yanındaysa asker atlamıyordu. Düzeltmeden sonra orada doğan 5 askerin 5'i de atladı (20 Almanlık deneme). 35 Almanlı bütün savunma baştan sona yeniden oynanmadı.
- **Pencereler:** ya bütün ya boş; editörde görüntüsüne bakıldı.
- Birim testleri geçti: 544.

## 0.13.0
- **Süs binalardaki boşluklar:** 690 bina (hazır binalar, pencere ve duvar türleri) 72 yönden tarandı. Önce binlerce noktada duvarın arkası görünüyordu; şimdi gerçek boşluk yok. Yedi çatıda kalan ince çizgi, yan yana iki parçanın birleşim yeridir. Kullanıcının haritasındaki dokuz süs bina oyunda dört yandan çekildi, görüntülerine bakıldı.
- **Oyuncu kamyonda başlar (oyunda):** koltukta başladı, yolda aracın içinde kaldı. Hem yol sonunda hem yolun ortasında gelen "Askerleri indir" emrinde askerlerle birlikte serbest kaldı.
- **Kalanı sayan görev (oyunda):** dört uçaksavar bombayla patlatıldı, sayı 4, 3, 2, 1, 0 oldu ve görev tamamlandı. İki belge ve bir telsiz de aynı biçimde sayıldı.
- Arayüz Türkçe ve İngilizce fareyle denendi. Denenmedi: bombaların, şalterlerin ve tankların oyunda sayılması (yalnız birim testi).
- Birim testleri geçti: 550.

## 0.14.0
- **Yaralı taşıma (oyunda):** üç taşıma aynı anda denendi (Amerikan yaralı evin çevresinden, iki yaralı düz yoldan). Hareket baştan sona kesilmedi, ikisi birlikte saniyede 16 birimle ilerledi. Taşıyan vurulunca gruptan bir başkası devraldı ve yolu bitirdi. Yaralı yolda öldürülünce taşıyan "savaşa dönsün" ve "yanında kalsın" seçimlerinde sağ kaldı, "o da ölsün" seçiminde öldü.
- **Bodrum (oyunda):** oyuncu merdivenden indi, demir kapıyı 6 basışın 6’sında açıp kapattı. Kapağı üstten ve alttan açıp kapattı, el merdiveniyle çıktı. Bir asker dışarıdan bodruma, bir asker bodrumdan dışarıya kendi yürüdü; ikisi merdivende karşılaşıp geçti. Komuta sığınağının ve bodrumlu evin içinde askerin yürüyüşü ayrıca denenmedi.
- Beş hazır sığınağın içi ve dışı derlenip görüntüsüne bakıldı.
- Arayüz Türkçe ve İngilizce fareyle denendi.
- Merdiven korkuluğu ayarı birim testiyle denendi, oyun içinde ayrıca bakılmadı.
- Birim testleri geçti: 568.

## 0.15.0
- **Oyundan alınan binalar:** listede kalan 119 yapının hepsi bir haritada derlendi, iki karşı köşeden çizilen resimlerine tek tek bakıldı. Düzeltme yapılanlar yeniden derlenip yeniden bakıldı.
- 73 yapı parçası listeden kaldırıldı: orijinal oyunda yalnız bir yüzü yapılmış sokak dekorları, zemin ve gemi parçaları ile aynı evin eksik kopyaları. Bunları kullanan eski haritalar açılmaya devam eder.
- Resimler harita dosyasından çizildi. Onarılan binalardan beşine oyunun içinde de iki yandan bakıldı, ötekiler oyunda denenmedi.
- Birim testleri geçti: 571.

## 0.15.1
- **Oyundan alınan binalarda kaplama titremesi:** 119 yapının hepsinde aynı düzlemde duran yüzeyler ölçüldü. İki kaplamanın yarıştığı alan 3,4 milyon birimkareden 40 bine indi. Kalanlardan bakılan örnekler, öndekiyle aynı kaplamalı olup onun hemen arkasında duran ince dolgulardı.
- Düzeltmeden önce kaplı olan yaklaşık 950 bin nokta sonra da kaplı mı diye denetlendi. 216 nokta uymadı; bakılan örnekler düzeltmeden önce de aynı olan kıl inceliğinde üçgenlerdi.
- Yapıların hepsi ayrı ayrı altı açıda (0, 33, 61, 90, 147, 205 derece) derlendi. Haritadan çizilen resimlere bakıldı. Program içinde Konak'a ve altı yapıya eski sürümle yan yana bakıldı.
- Oyunun içinde ayrıca denenmedi, derlenmiş harita dosyasından ölçüldü ve çizildi.
- Birim testleri geçti: 582.

## 0.16.0
- **Baştan sona oyun denemesi:** 180 nesneli bir kullanıcı haritası otomatik oyuncuyla oynatıldı. 6 görev sırayla verildi ve bitti, okuldaki askerler dışarı çıkıp hedefe saldırdı, uçaksavar bombayla patladı, ekipten 7 kişinin 7’si halkaya geldi, son konuşma oldu, bölüm bitti. Otomatik oyuncu ölümsüzdü ve düşmanı kendisi vurmadı: süre dolunca kalanlar betikle öldürüldü. Zorluk ve his bu yüzden ölçülmedi.
- **Yol ağı:** aynı haritada okulun ve arka avlunun yolları kopuktu, artık bağlı. Katı içinde kalan nokta 50’den 16’ya indi. Kalanlar motorun ölçüsünde duruyor, askerler onlara uğramadan geçiyor.
- **Geride kalan asker:** motor ışınlamayı reddettiğinde taşıyarak getirme oyunda görüldü. Son denemede buna hiç gerek kalmadı.
- **Kırılan duvar:** bütün hazır binalarda 989 delik açıldı, önünde kaplama kalan 0. Kullanıcı haritasındaki delik oyunda iki yandan görüldü.
- **Senaryo paneli ve tek tık düzeltmeler:** Türkçe ve İngilizce, 1600 ve 1280 genişlikte fareyle denendi. Halka düğmesinin kurduğu sahne oyunda ayrıca oynanmadı, aynı eylem yukarıdaki denemede çalıştı.
- Birim testleri geçti: 593.

## Bilinen sınırlar
- Motor bir duvarı tek taraf için katı yapamaz. Tek taraflı duvarda o tarafın askerleri çizgide geri tutulur.
- Bir orijinal görevde oyunun kendi betiği seyrek olarak bölüm başında "friendly chain" hatası verebilir; bölümü yeniden başlatmak yeter. Bizim kodumuz çalışmazken de görüldü, bilerek yeniden oluşturulamadı.
- Kurulum dosyası imzasızdır, Windows uyarı gösterebilir.
- Oynanış hissi ve kullanım kolaylığı otomatik testle ölçülemez.
- Call of Duty 1.5 ile denenmedi.
