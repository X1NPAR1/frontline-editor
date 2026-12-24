# Frontline Editor kılavuzu

Call of Duty (2003) tek oyunculu haritalarını kod yazmadan yapmak için.

## Neye ihtiyacın var
- Kendi Call of Duty (2003) kurulumun, sürüm 1.3 ya da 1.5. Program hiçbir oyun dosyası içermez; modeller, dokular, sesler ve binalar senin oyunundan okunur.
- Resmî **CoD Tools** (`q3map.exe`, `flare.exe`). Yoksa ilk açılışta sihirbaz indirme sayfasını açar ya da indirdiğin dosyayı seçtirir.

## İlk görev, beş adımda
1. **Haritayı kur.** Soldan bina, duvar, yol ya da eşya seç, haritaya tıkla. Yol, duvar ve sınır için art arda tıkla, Enter ile bitir.
2. **Oyuncuyu koy.** Asker sekmesi, Donanım, Oyuncu başlangıcı.
3. **Askerleri koy.** Bir tip seç ve tıkla. Sağda sayı, silah, can ve ne yapacağını ayarla.
4. **Yol noktalarını bağla.** Bir nokta birden çok noktaya bağlanabilir; asker seçtiğin kurala göre birini alır. Noktaya varınca yapılacakları sırayla ekle.
5. **Oyna.** F5. Program haritayı derler, yolları hazırlar, oyunu açar.

## Senaryo
Her kural üç parçadır: **ne olunca**, **hangi şartla**, **ne yapılsın**. Aynı kuralları liste ya da akış şeması olarak görebilirsin.

Örnek: *Oyuncu bölgeye girince*, *en az 3 düşman yaşıyorsa*, *kamyonu getir, 10 sn bekle, askerleri indir*.

## Hazır sahneler
Asker sekmesindeki **Sahneler** bölümü, orijinal görevlerdeki sahneleri tek tıkla koyar: havan ekibi, satranç oynayan nöbetçiler, yaralılar, sıhhiye, ağaca asılı paraşütçü. **Oyuncu yaklaşınca bozulsun** ayarıyla askerler irkilip savaşmaya başlar.

Senaryo sayfasındaki **Hazır sahne** düğmesi büyük sahneleri kurar: büyük takip, yolda kaza, pusudan kaçış, kapı kırma baskını, konvoy, Tiger pususu, flak tankı, bomba görevi. Sahne sıradan nesne ve olaylardan oluşur; her parçasını sonradan değiştirebilirsin.

## Araçlar: koltuk, konvoy, takip, kaza
- **İçindekiler:** her koltuğa ayrı asker seç ya da boş bırak. Tank ve yarım paletlinin makinelisi kendiliğinden gelir, araç patlayınca gider.
- **Konvoyda önündeki araç:** arkasından aralığı koruyarak gider. **Kovalasın** açılırsa hızlanıp yetişir, durmaz.
- **Şoför ölünce:** yoluna devam eder, takla atar, dönerek yanar, yoldan çıkar, havaya uçar ya da durur.
- **Panzerfaustçu:** yaklaşınca arkadaki asker nişan alır. Süre dolmadan vurulmazsa öndeki araç patlar.
- **Patlayamaz** açıksa araç hasar almaz.
- Oyuncu araca F ile ya da yaklaşınca biner; oturacağı yeri sen seçersin.

## Duvar, kapı, görünmez duvar
- Çit, duvar ya da dikenli telde **Araç çarpınca kırılsın** açılırsa yalnız aracın geçtiği yer kırılır.
- Her kapı ayrı ayrı açılır, kilitli ya da kırılabilir olur. Senaryodaki **Kapıyı kır / patlat / kilitle** eylemi kapıyı olayla açar.
- **Görünmez duvar** oyuncuyu, askerleri ya da herkesi durdurur; senaryo getirip kaldırabilir. Tek taraf seçilirse o taraf buradan yol almaz (motor tarafa göre katı duvar yapamaz, bu bir yol yasağıdır).

## Yıkıntı, yangın, duman
**Yapı › Yıkıntı** sekmesinde yıkık evler, enkaz yığınları, ateşler ve dumanlar durur. Her evde ve oyundan gelen hazır binalarda şu ayarlar vardır:
- **Odalarda enkaz:** içeri moloz, kiriş ve tahta dağıtır. Askerler etrafından dolaşır.
- **Yanık izi:** yer yer is ya da bütün zemini yanmış.
- **İçeride kaç yer yansın, Tüten duman:** ateş, ışığı ve sesiyle gelir.
- **Senaryo yakana kadar sönük:** *Göster / gizle, yak / söndür* eylemiyle yanar ve söner.
- Kendi evinde bir kapıyı **Önü enkazla kapalı** yaparsan kimse geçemez. Hazır binada kapının önüne **Kapı önü enkazı** koy.

## Hareket (animasyon)
Bir eşya seç, **Kare ekle** de, renkli oklarla yeni yerine çek, halkayla döndür. Oynat düğmesiyle izle. Senaryodan **Hareketi oynat** ile başlar.

## Zemin ve caulk
- **Yamaç dokusu** dik yerleri kendiliğinden kaya, taşlı toprak, çakıl ya da eski taş yapar.
- **K** caulk boyasını açar. Tıkladığın ya da üstünden sürüklediğin yüzey oyunda çizilmez ama katı kalır.

## Orijinal görevi değiştirmek
Başlangıç ekranında **Orijinal görevi düzenle** oyunun 27 görevini açar. İki yol var:

- **Görevin tamamı:** askerler, tetikler, araçlar, sahneler ve betikler birlikte gelir. Bir varlığa tıklayınca bütün ayarlarını, neye bağlı olduğunu ve betiklerde geçtiği satırları görürsün.
- **Yalnız harita:** yapılar ve ışık kalır, içini kendi görevinle doldurursun.

**Betikler** sayfası görevin `.gsc` dosyalarını açar. Arayabilir, işlev listesinden atlayabilir, değiştirebilirsin; **Özgüne dön** geri alır. Kapanmamış parantezi satırıyla söyler.

Kendi senaryon orijinaline karışabilir: *Orijinal tetik çalışınca*, *Orijinal betik haber verince*, *Orijinal askeri doğur*, *Orijinal bayrağı değiştir*, *Orijinal betiğe haber ver*.

Oyunun kendi dosyaları değişmez. Değişen görev `fe_<harita>` klasöründe durur ve yalnız editörden **Oyna** dediğinde açılır. Kendin açmak için: `CoDSP.exe +set fs_game fe_dawnville +devmap dawnville`.

## Kısayollar
| Tuş | İş |
|---|---|
| WASD, fare | 3B görünümde gezin |
| Ctrl+S / Ctrl+Shift+S | Kaydet / farklı kaydet |
| Ctrl+O | Aç |
| Ctrl+Z / Ctrl+Y | Geri al / yinele |
| H | Çatıları aç / kapat |
| J | Siperleri göster |
| K | Caulk boyası |
| Ctrl+F | Her şeyi ara |
| Ctrl+D | Çoğalt |
| F1 | Yardım |
| F5 | Oyna |

Küçük adamı haritaya sürükleyip bırakırsan haritada yürürsün.

## Bir şey ters giderse
- **Denetle** sayfası hatayı düz cümleyle yazar. Satıra tıklayınca ilgili nesneye gidersin.
- Oyun yazı tipinde ğ, ş, ı ve İ yoktur; bu harfler oyunda g, s, i olarak çıkar.
- Askerlerin yürüyebildiği nokta sayısı sınırlıdır (2048). Çok büyük haritada uzak yerlerde asker yürüyemeyebilir.
