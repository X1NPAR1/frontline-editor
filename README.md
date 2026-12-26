# Frontline Editor

A no-code map and mission editor for **Call of Duty (2003)** single player, for Windows. Place buildings, soldiers, vehicles and waypoints, connect events, press Play.

[Türkçe](#türkçe) · [Guide](docs/guide.md) · [Kılavuz](docs/kilavuz.md) · [What the original missions do and what covers it](docs/original-scripts.md) · [Test report](test-raporu.md)

> **Version 0.4.0.** What has been tried in the game, and what has not, is listed in the [test report](test-raporu.md) (Turkish).

![Start screen](docs/img/start.jpg)
![The sample mission on the map](docs/img/map.jpg)
![A scene put together on the map](docs/img/scene.jpg)
![The scenario page](docs/img/scenario.jpg)
![Speech list](docs/img/speech.jpg)

The language, Turkish or English, is chosen in the installer and can be changed later in the settings. On the first start five short tasks teach the basics by doing. The guide behind the ? button explains every page and button.

## What it does
- **Maps:** ready buildings from the original maps, 60 furnished houses, roads, walls, hills, water, plants, weather, lamps. Views from the top, front and side, a 3D view, and a walk mode.
- **Make a house:** draw inner walls, doors and stairs on a plan, choose what each room is, place the furniture, see it in 3D and keep it as your own ready building.
- **Walls and roads from a few points:** smooth bends, length in metres, ready arcs and rings, junctions that build themselves.
- **Streets with pavements** and every road texture of the game.
- **Rivers, streams and canals:** drawn like a road, straight or curved; the bed and the banks are dug into the ground.
- **Parts that break:** draw an outline on any wall with the mouse; a tank, a blast or bullets open a real hole there, and the scenario can react.
- **Things settle on slopes:** drag a tank onto a hill and it lies along the ground.
- **Ruins:** damaged houses, rubble, burnt floors, blocked doors, fires and smoke that the scenario can light and put out.
- **Original missions** open whole, with their soldiers, triggers, vehicles and scripts, or as an empty map for your own mission.
- **Soldiers:** waypoints that lead to several others, a list of actions at each one, patrols, squads, reinforcements, automatic covers for either side.
- **Vehicles:** hidden trucks that arrive with men, tanks with their own rules for when to fire, convoys, chases, crashes, fences that break.
- **Flak guns:** a flak panzer, an 88 and a four-barrelled gun with their own crews and orders. You choose what can destroy them, and the player can use one.
- **Guide inside the program:** explains every page on a sample mission and points at the real buttons.
- **Paratroopers:** a C-47 flies the route you draw, the men land where you click, and the player can jump with them.
- **Windows and shutters** one by one, and buildings nobody can enter whose inside is left out of the map.
- **Scenario:** when → only if → then, with timers between the steps, as a list or a flow chart whose lines you tie and cut. Dialogue, subtitles, sounds, bombs, opening text, fades, countdowns.
- **Objectives:** stars on the compass that follow a moving tank, optional objectives, objects that pulse yellow, weapons that lean on a wall and change places with the one in hand.
- **Scenes:** press “Make a scene” and say on the map when it starts, who comes and what he does. Easy and Expert view, more than 40 ready scenes.
- **Groups:** name some soldiers and give them one order: hidden until called, then one takes the machine gun, one breaks the door and moves on, the others hold the house.
- **Map outline:** a map does not have to be a square; choose a shape or drag the points of its border.
- **Holding a house:** a group takes position in a house or an area, with the number of men set for each door and floor, and somebody always at the machine gun. Friends follow the player as closely as you like.
- **Assaults:** a soldier breaks a door in while others wait in cover beside it, and another man takes over if he is shot, a bomb takes only the door you chose, men jump over a wall and fight, move on or disappear.
- **Stealth:** alarm areas that react to your shots or to being seen, guards who stay calm until then, a start without weapons.
- **Fair spawns:** later soldiers appear only where you are not looking: on their spot, at a hidden place nearby or at one of your points.
- **Speech of the whole game:** every line of Foley, Price and the others by person, with text, sound and movement. Any soldier, radio or vehicle can say it.
- **Scenes of the original missions:** mortar team, wounded, medics, a squad gathering round its leader, air raids, parachutes.

## What you need
- Your own copy of Call of Duty (2003), version 1.3 (1.5 has not been tested yet)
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

> **Sürüm 0.4.0.** Oyunda neyin denendiği, neyin denenmediği [test raporunda](test-raporu.md) yazar.

Türkçe ya da İngilizce kurulumda seçilir, sonra ayarlardan değişir. İlk açılışta beş kısa görev temel işleri yaptırarak öğretir. ? düğmesindeki öğretici her sayfayı ve düğmeyi anlatır.

- **Harita:** orijinal haritalardan hazır binalar, 60 döşenmiş ev, yol, duvar, tepe, su, bitki, hava, lamba. Üst, ön, yan ve 3B görünüm, haritada yürüme.
- **Ev yap:** planda iç duvar, kapı ve merdiven çiz, odaların ne olduğunu seç, eşyasını yerleştir, 3B gör ve kendi hazır binan olarak sakla.
- **Birkaç noktayla duvar ve yol:** yumuşak kıvrım, metreyle uzunluk, hazır yay ve daire, kendiliğinden kurulan kavşak.
- **Kaldırımlı yollar** ve oyundaki bütün yol dokuları.
- **Nehir, dere, kanal:** yol gibi çizilir, düz ya da kıvrımlı; yatağı ve kıyısı araziye kendiliğinden kazılır.
- **Kırılacak yer:** herhangi bir duvara fareyle çizersin; tank, patlama ya da kurşun orada gerçek bir delik açar, senaryo da buna göre bir şey başlatabilir.
- **Yokuşa oturma:** tankı yamaca sürükle, zemine göre kendisi yatar.
- **Yıkıntı:** hasarlı evler, enkaz, yanık zemin, kapanmış kapılar, senaryonun yakıp söndürebildiği ateş ve duman.
- **Orijinal görevler** askerleri, tetikleri, araçları ve betikleriyle bütün olarak ya da kendi görevin için boş harita olarak açılır.
- **Askerler:** birden çok yere bağlanan yol noktaları, her noktada yapılacaklar listesi, devriye, ekip, takviye, iki taraf için otomatik siper.
- **Araçlar:** gizli bekleyip askerle gelen kamyon, ne zaman ateş edeceği ayarlanan tanklar, konvoy, takip, kaza, kırılan çit.
- **Uçaksavarlar:** flak tankı, 88’lik ve dörtlü uçaksavar; mürettebatı, emri ve canı ayarlanır. Neyin patlatacağını sen seçersin, istersen oyuncu kullanır.
- **Programın içinde öğretici:** örnek bir görev üstünde her sayfayı anlatır ve gerçek düğmeleri gösterir.
- **Paraşütçüler:** C-47 çizdiğin yoldan geçer, askerler tıkladığın yere iner, oyuncu da onlarla atlayabilir.
- **Pencere ve panjurlar** tek tek ayarlanır; içine girilemeyen binaların içi haritaya hiç girmez.
- **Senaryo:** ne olunca → hangi şartla → ne yapılsın; adımların arasında zamanlayıcı, çizgileri bağlanıp koparılan akış şeması. Konuşma, altyazı, ses, bomba, başlangıç yazısı, kararma, geri sayım.
- **Görevler:** hareket eden tankı izleyen pusula yıldızı, isteğe bağlı görevler, sarı yanıp sönen eşyalar, duvara yaslanan ve elindeki silahla yer değiştiren silahlar.
- **Sahneler:** “Sahne kur”a bas; ne zaman başlayacağını, kimin geleceğini ve ne yapacağını haritada göster. Kolay ve Uzman görünümü, 40’tan fazla hazır sahne.
- **Gruplar:** birkaç askere bir ad ver, tek seferde görev ver: çağrılana kadar görünmezler, sonra biri MG'ye geçer, biri kapıyı kırıp ilerler, ötekiler evde siper alır.
- **Harita biçimi:** harita kare olmak zorunda değil; sınırı hazır biçimlerden seç ya da noktalarını çekerek istediğin şekle sok.
- **Evde mevzi:** bir grup, her kapı ve kat için yazdığın sayıyla evde ya da bölgede mevzi alır, MG'nin başı boş kalmaz. Dostların seni istediğin yakınlıktan izler.
- **Baskın:** bir asker kapıyı kırarken ötekiler yanında siper alır, kıran vurulursa yerine başkası geçer, bomba yalnız seçtiğin kapıyı uçurur, askerler duvardan atlayıp savaşır, ilerler ya da kaybolur.
- **Gizlilik:** ateş edersen ya da görülürsen çalışan alarm bölgeleri, o ana kadar sakin duran nöbetçiler, silahsız başlangıç.
- **Gözünün önünde doğmayan askerler:** sonradan gelenler yalnız bakmadığın yerde belirir: kendi yerinde, yakındaki gizli bir yerde ya da seçtiğin noktalarda.
- **Oyunun bütün konuşmaları:** Foley, Price ve ötekilerin her repliği kişi kişi; metni, sesi ve hareketiyle. İstediğin asker, telsiz ya da araç söyler.
- **Orijinal görevlerin sahneleri:** havan ekibi, yaralılar, sıhhiye, komutanın etrafında toplanan ekip, uçak saldırısı, paraşüt.

**Gerekenler:** kendi Call of Duty (2003) kurulumun (sürüm 1.3; 1.5 henüz denenmedi) ve resmî CoD Tools. Depoda oyun ya da CoD Tools dosyası yoktur. Kullanım için [kılavuza](docs/kilavuz.md) bak.
