# Frontline Editor

A no-code map and mission editor for **Call of Duty (2003)** single player, for Windows. Place buildings, soldiers, vehicles and waypoints, connect events, press Play.

[Türkçe](#türkçe) · [Guide](docs/guide.md) · [Kılavuz](docs/kilavuz.md) · [What the original missions do and what covers it](docs/original-scripts.md) · [Test report](test-raporu.md)

> **Status: early version.** What has been tried in the game, and what has not, is listed in the test report.


![Handles](docs/img/handles.jpg)
![German buildings](docs/img/german.jpg)
![Motion frames](docs/img/motion.jpg)

> **Early version (0.1.0).** What was tested and what was not is written in [test-raporu.md](test-raporu.md) (Turkish), open work in [TODO.md](TODO.md).
>
> **Erken sürüm (0.1.0).** Neyin denenip neyin denenmediği [test-raporu.md](test-raporu.md) dosyasında, kalan işler [TODO.md](TODO.md) içinde. Dil kurulumda ve ilk açılışta seçilir, sonradan ayarlardan değişir.

## What it does
- **Maps:** ready buildings from the original maps, 60 furnished houses, roads, walls, hills, water, plants, weather, lamps. Views from the top, front and side, a 3D view, and a walk mode.
- **Original missions** open whole, with their soldiers, triggers, vehicles and scripts, or as an empty map for your own mission.
- **Soldiers:** waypoints that lead to several others, a list of actions at each one, patrols, squads, reinforcements, automatic covers for either side.
- **Vehicles:** hidden trucks that arrive with men, tanks with their own rules for when to fire, convoys, chases, crashes, fences that break.
- **Scenario:** when → only if → then, as a list or a flow chart. Dialogue, subtitles, sounds, bombs, objectives, countdowns.
- **Scenes of the original missions:** mortar team, wounded, medics, a squad gathering round its leader, air raids, parachutes.

## What you need
- Your own copy of Call of Duty (2003), version 1.3 or 1.5
- The official CoD Tools (`q3map.exe`, `flare.exe`); the first-run wizard helps you get them

This repository contains **no files of the game or of the CoD Tools**. Everything is read from your own installation.

## Build it yourself
```
npm install
npm test
npm start
```
`npm run dist` makes the installer. It is not signed, so Windows may show a warning when you first run it.

## Licence
Code: [GPL-3.0](LICENSE). Call of Duty is a trademark of Activision. This project is not affiliated with Activision.

---

## Türkçe

**Call of Duty (2003)** tek oyunculu için kod yazmadan harita ve görev yapma programı. Bina, asker, araç ve yol noktalarını yerleştir, olayları bağla, Oyna'ya bas.

> **Durum: erken sürüm.** Oyunda neyin denendiği, neyin denenmediği [test raporunda](test-raporu.md) yazar.

- **Harita:** orijinal haritalardan hazır binalar, 60 döşenmiş ev, yol, duvar, tepe, su, bitki, hava, lamba. Üst, ön, yan ve 3B görünüm, haritada yürüme.
- **Orijinal görevler** askerleri, tetikleri, araçları ve betikleriyle bütün olarak ya da kendi görevin için boş harita olarak açılır.
- **Askerler:** birden çok yere bağlanan yol noktaları, her noktada yapılacaklar listesi, devriye, ekip, takviye, iki taraf için otomatik siper.
- **Araçlar:** gizli bekleyip askerle gelen kamyon, ne zaman ateş edeceği ayarlanan tanklar, konvoy, takip, kaza, kırılan çit.
- **Senaryo:** ne olunca → hangi şartla → ne yapılsın. Konuşma, altyazı, ses, bomba, görev, geri sayım.
- **Orijinal görevlerin sahneleri:** havan ekibi, yaralılar, sıhhiye, komutanın etrafında toplanan ekip, uçak saldırısı, paraşüt.

**Gerekenler:** kendi Call of Duty (2003) kurulumun (1.3 ya da 1.5) ve resmî CoD Tools. Depoda oyun ya da CoD Tools dosyası yoktur. Kullanım için [kılavuza](docs/kilavuz.md) bak.
