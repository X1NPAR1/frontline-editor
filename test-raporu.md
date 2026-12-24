# Test raporu / Test report

Yalnız gerçekten denenenler "geçti" sayılır. / Only what was really tried counts as passed.

Son çalıştırma: 24 Aralık 2026, Call of Duty 1.3, Windows 10.

| Denenen | Sonuç |
|---|---|
| Birim testleri: dosya okuyucular, fırçalar, kaydet-aç, üretilen betik, yol onarımı | geçti, 17/17 |
| Örnek görev baştan sona, otomatik oyuncuyla (kamyon, Tiger, Panzer, bomba, yıkılan bina) | geçti, 0 betik hatası, bölüm sonu görüldü |
| Programdaki Oyna düğmesi: derle, yolları hazırla, oyunu aç | geçti, 132 sn |
| 33 canlı sahne (havan, satranç, nöbetçi, yaralı, sıhhiye, paraşütçü) | 32'si görüntüde doğrulandı; kuleden sarkan paraşütçü kamera açısının dışında kaldı |
| Tank avcıları | geçti, iki asker tırmanıp Tiger'ı patlattı |
| Ekip halkası, yarım halka, sıra; yaralı taşıma; paraşütle iniş; projektör; uçak saldırısı | geçti; taşımanın bitişi test süresine sığmadı |
| Kırılan cam, ateş edilince kırılan eşya | geçti |
| Siper tarafı (yalnız Alman / yalnız dost) | kısmen: askerler kendi siperini açıkça tercih ediyor, ara sıra karşı tarafınkini de kullanıyor |
| Etkileşimler: alma, basılı tutma, bomba kurma, bomba sökme, araca binme, yıkma, yakma | geçti |
| 60 bina, dıştan ve içten oyunda gezildi | geçti; sığınağın yeni lambası bir daha görülmedi |
| Arayüz: Türkçe ve İngilizce sayfalar | geçti, konsolda hata yok |

## Henüz denenmeyenler
- Orijinal görevlerin kendi senaryosu ve GSC'siyle açılması **yapılmadı** (harita, asker ve araçlarla açılıyor).
- Çoklu araç takibi, araçla çit / tel / kapı kırma **yapılmadı**.
- Uçaksavar türü ve flak / radyo / ev savunma hazır sahneleri oyunda denenmedi.
- Yamaç dokusu, kalemle duvar çizme ve “yalnız bir taraf geçsin” yol yasağı oyunda denenmedi.
- Caulk boyası editörde denendi, oyunda görüntüsü alınmadı.
- Pencereden kaydet, aç ve .pk3 yap düğmeleri uçtan uca denenmedi (dosya biçimi birim testinde geçiyor).
- 4 hazır bina bozuk (chateau_5, ship_3, pavlov_1, berlin_6).

## 24 Aralık, son tur

| Ne | Sonuç |
|---|---|
| 27 orijinal harita, ek nesneyle derlenip açıldı | 27 / 27 hazır, betik hatası 0 |
| Koltuklar: kamyon, yarım paletli, kübelwagen, motosiklet | Askerler yerinde, görüntü alındı |
| Yarım paletli patlayınca makineli ve kalkan | Kayboluyor |
| Kovalayan kamyon, şoför ölünce takla ve patlama | Çalışıyor, görüntü alındı |
| Oyuncunun yaklaşınca binmesi ve seçilen yere oturması | Çalışıyor |
| Kare kare eşya hareketi | Çalışıyor, görüntü alındı |
| Renkli tutamaklar, Ctrl Z / Y, Ctrl F, caulk boyası | Fareyle denendi, çalışıyor |
| “Oyuncuya saldırmasın” ve yolda ateş eden askerler | Oyuncu 600 / 600 canda kaldı; üç asker kasada ayağa kalktı, ateş ettikleri görüntüyle doğrulanmadı |
