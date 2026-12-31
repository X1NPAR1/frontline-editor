<h1 align="center">Frontline Editor</h1>

<p align="center"><b>Make your own Call of Duty (2003) single player maps and missions. No code.</b><br>
Place buildings, soldiers and tanks, say what happens when, press Play.</p>

<p align="center">
<a href="https://github.com/X1NPAR1/frontline-editor/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/X1NPAR1/frontline-editor?label=download&color=d9a43b"></a>
<img alt="Windows" src="https://img.shields.io/badge/Windows-10-2b6cb0">
<img alt="Languages: English, Turkish" src="https://img.shields.io/badge/language-English%20%7C%20T%C3%BCrk%C3%A7e-4a5568">
<a href="LICENSE"><img alt="Licence GPL-3.0" src="https://img.shields.io/badge/licence-GPL--3.0-2f855a"></a>
</p>

<p align="center"><b><a href="https://x1npar1.github.io/frontline-editor/">Website / Web sitesi</a> · <a href="https://www.youtube.com/watch?v=NN5r2ZxBp7I">Video (English)</a> · <a href="https://www.youtube.com/watch?v=IG5DA1i5fyo">Video (Türkçe)</a> · <a href="#english">English</a> · <a href="#türkçe">Türkçe</a></b></p>

![One of the ready maps in the editor: a village at a stone bridge](docs/img/en/readymap.jpg)

---

# English

**Contents:** [What it is](#what-it-is) · [What you need](#what-you-need) · [Install](#install) · [Your first mission](#your-first-mission-in-ten-minutes) · [Tour of the program](#tour-of-the-program) · [All features](#all-features) · [Play and errors](#play-and-errors) · [Shortcuts](#shortcuts) · [Questions](#questions-and-answers) · [Build it yourself](#build-it-yourself) · [Licence](#licence)

More to read: [Guide to every feature](docs/guide.md) · [What the original missions do and what covers it](docs/original-scripts.md) · [Test report (mostly Turkish)](test-raporu.md)

## What it is

Making a mission for Call of Duty used to mean learning a level editor from 2003, writing scripts by hand and starting several tools in the right order. Frontline Editor does all of that behind one **Play** button.

- **You see what you build.** The map is a 3D view with the real models and textures of your game.
- **You say what happens in plain sentences.** “When the player enters the village, bring the truck, wait 10 seconds, the men get out.”
- **You are told what is wrong.** **Check** explains each problem in everyday words, leads you to the spot and often repairs it with one press.
- **Easy or Expert.** Easy asks a few questions about each thing. Expert shows every setting. Your mission stays the same.
- **English and Turkish**, in the program, the installer and the guide.

## What you need

| | |
|---|---|
| Windows | Tested on Windows 10 |
| Call of Duty (2003) | Your own copy, version **1.3**. Version 1.5 has not been tested yet |
| CoD Tools | The official, free `q3map.exe` and `flare.exe`. If they are missing, the first start helps you get them |

> [!NOTE]
> This repository and the program contain **no files of the game or of the CoD Tools**. Models, textures, sounds and buildings are read from your own installation.

## Install

1. Open the [latest release](https://github.com/X1NPAR1/frontline-editor/releases/latest).
2. Download **`FrontlineEditor-Setup-….exe`**. If you would rather not install anything, take **`…-portable.zip`** and unpack it.
3. Start it. The program is not signed, so Windows may show a warning: choose *More info › Run anyway*.
4. On the first start, choose the folder of your game. If the CoD Tools are missing, the wizard opens the download page or lets you pick the file you downloaded.

New versions are announced inside the program.

![Start screen](docs/img/en/start.jpg)

What you can do is on the left: a new mission, open a file, or one of the **27 original levels**. Your missions are on the right with their own pictures, the last one on top: press **Continue**.

You can also **open a map from outside**: choose the `.bsp`, `.map` or `.pk3` of an old map and its scripts, sounds and textures are found by themselves.

## Your first mission in ten minutes

The program offers five short tasks on the first start and ticks each line when you have done it. The same way by hand:

1. **New mission.** You get an empty field with the player on it, or choose one of 16 ready maps: American, Soviet or British, summer or winter. Each has its own buildings, made for that place: a town hall, shops, a school, farms, barracks. You can enter them, they are furnished, and every one opens in the house workshop. There are no soldiers on them; the mission is yours.
2. **Build › Buildings.** Click a farmhouse, then click the ground. It is furnished already.
3. **Soldiers.** Choose a German and click behind the house. Right click the ground to send him somewhere.
4. **Make a scene.** Choose *The player gets somewhere* and draw the area. Choose *Soldiers come* and click where they come from. Choose *Breaks a door in* and click the shining door. Press **Done**.
5. Press **Play**. A red number beside it means something is missing: the arrow opens **Check**, which shows and often repairs it. The map is built and the game opens on it.

![Choosing a ready map](docs/img/en/maps.jpg)

## Tour of the program

### The map

![Map page](docs/img/en/map.jpg)

The map has the whole window. Press a kind on the strip at the left, such as Build or Soldier, and its list slides open; settings appear on the right only while something is selected. **On the map** at the bottom of the strip lists everything you have placed. Click once to select, then drag. Houses and other large things move with the **Move** button, so nothing slips by accident. Things stand on the ground, floor or crate beneath them, and a tank on a hill leans with the slope. **From above**, **Open roofs** and **Walk inside** change the view.

**Do the surroundings** fills the land round your village with woods, fields, farms or the traces of a battle. The program chooses the places, keeps the roads free, and takes everything away again with one press. Walls can carry earth on the side you choose, with square, round or natural edges.

A building that is there only for its looks can be set so that **nobody enters it**. Then only its outside is built, which keeps the map light.

The strip below the map works like the edge of a paper map: the square under the pointer (E4), the place in metres, the height, a scale and north. The same squares are drawn in the view from above.

### Inside a building

Double click a house to go in. The roof disappears, you choose the storey, and only the things inside can be clicked. Doors and windows can be opened, locked, shuttered or closed one by one.

![Inside a three-storey house, placing an invisible wall in a doorway](docs/img/en/fit.jpg)

In the picture an **invisible wall** is being put into a doorway upstairs: click a door or window and it fills the opening exactly. It can stop the player, the soldiers or both, and an event can remove it.

A building can have a **cellar** too: down the stairs to an iron door, or through a hatch in the floor and down a ladder. You draw its rooms in the same workshop. Ready bunkers are under **Buildings › Bunkers**.

### Make a house

Draw your own house: size, outer walls, inner walls, rooms, furniture, roof. The plan, the wall picture and the 3D view show the same house, and what you click shines in all three. Say what a room is and it furnishes itself. A finished house can be placed on any map or given to a friend as a file.

![House workshop: choosing a window](docs/img/en/shop.jpg)

- **Every storey has its own height**, from a low cottage to the ceiling of a mansion.
- **The stairs** are placed, turned and sized: wide or narrow, steep or gentle.
- **Raised floors:** a single step, a raised corner in the living room, a platform with its own steps. Soldiers walk up and furniture stands on them.
- **Textures by picture:** roof, room walls, floor and ceiling, and each side of an inner wall.
- **More furniture and rugs**, each at any angle. Keep a furnished room under your own name and use it in other houses.
- **Camps:** huts raised on posts with wooden steps, watchtower, flags, posters, signs and barriers.
- **The raid house** is ready to use: a soldier kicks the front door in, the team rushes through the hall and Germans wait in the rooms.

![The raid house in the workshop, with a raised corner in the living room](docs/img/en/raid.jpg)

### A scenario inside the house

Go in and press **Make a scene here**. Click a room and the program measures it by itself: the scene starts when the player walks in. Then choose what happens, without ever leaving the house.

![Making a scene inside a house](docs/img/en/inside.jpg)

### Soldiers

![A squad and its settings](docs/img/en/soldier.jpg)

Choose each man of a squad, his weapon and his health. Give him a route, let him follow you from cover to cover, guard, attack, hold a house or fall back. Soldiers who come later appear only where you are not looking.

On a signal a soldier can take a **panzerfaust**, move to a clear spot, hit exactly what you chose and go back to his own weapon and his old task. You can also place panzerfaust boxes for the player and choose how many they hold.

### Vehicles

![A Tiger and its settings](docs/img/en/vehicle.jpg)

Trucks, halftracks, motorcycles, tanks, flak guns and planes. Say who sits in which seat, which way it goes, when it comes, when it fires and how much it takes. Convoys keep their distance, a driver can be shot and the truck turns over.

### Make a scene

Answer *When?*, *But first* and *What happens?* right on the map. When a door, a tank or a place is needed, everything you can choose shines.

![The scene strip on the map](docs/img/en/scene.jpg)

No idea yet? There are **86 ready scenes**: moments from the original missions, ambushes, tank waves, a sniper, a prisoner to free, machine guns behind shutters, mortar fire. Place one, then change it as you like.

![Ready scenes](docs/img/en/ready.jpg)

### Reinforcements, defence and attack waves

![Allied reinforcements](docs/img/en/siege.jpg)

Areas explain themselves: at the top you read what will happen in the game, below are numbered questions. When do they come? From where? How many? Set up a defence from three sides, let something new happen when 60 enemies are left, and keep your own squad filled.

### Things the player uses

![A switch and the choice of its look](docs/img/en/use.jpg)

Levers, radios, documents, explosives, doors, ammunition. Choose the look from pictures and say what happens: switch something on and off, complete an objective, save the game, blow up a wall. An interaction can wait until something else is done.

### Ready-made objectives

![A radio that is an objective](docs/img/en/job.jpg)

Everything about an objective is asked at the thing itself. You need no event in the scenario.

1. Open **Zones** on the left. **Ready-made objectives** is at the top.
2. Press a card and click the map. The objective gets its text, a star and the lowest free number.
3. On the right open **Is this an objective?** and write **What does the objective say?**
4. Choose **When is the objective given?** At the start of the game, when the player enters a zone, or after another objective.
5. If it comes later, choose whether the thing is there before that.
6. Press **Check**, then **Play**.

| Objective | What the player does | It is done when |
|---|---|---|
| Steal the documents | Takes them with F | they are taken |
| Destroy the radio | Holds F for 3 seconds | the radio is broken |
| Report by radio | Presses F | it is used |
| Destroy the flak | Plants a bomb on the gun | the gun blows up |
| Blow up a building or vehicle | Plants a bomb | the bomb blows up |
| Defuse the bomb | Holds F before the time is up | it is defused; it fails when the time is up |
| Throw the switch | Presses F | it is used |
| Destroy the tank | Panzerfaust, bomb, tank hunters… | the tank blows up |

Any other interaction, flak gun or tank becomes an objective too: select it and set **This is an objective** to **It is one**.

### The scenario

Every rule reads **when → only if → then**. See all of them as a list or as a chart whose boxes you tie together with the mouse.

Press **Add event** and write what you want in your own words, such as “stays in zone mortar”. Every yellow word in a rule can be clicked and changed.

**Panel** (F2) opens the scenario over the map: choose an event and see its soldiers and places. An event that may not work shows a warning with a one-click fix.

![The scenario panel over the map](docs/img/en/panel.jpg)
![The scenario as a list](docs/img/en/story.jpg)
![The scenario as a chart](docs/img/en/chart.jpg)

### Ideas

You do not know what to build? This page explains in short lessons how a good mission is made, gives you an idea with a beginning, a middle and an end, and looks at your map to say what is missing.

![The ideas page](docs/img/en/ideas.jpg)

### Dialogue

Every line of the original game is there by person, with text, sound and movement: Foley, Moody, Price and the others. Any soldier, radio or vehicle can say it, and you can add your own sounds.

![The dialogue page](docs/img/en/talk.jpg)

### The mission

Name, army, weapons at the start, weather and light, automatic saves.

![The mission page](docs/img/en/mission.jpg)

## All features

<details open>
<summary><b>Building the map</b></summary>

- 16 ready maps, each with its own family of houses, shops, farms and churches
- Ready buildings of the original maps and 93 houses to place
- House workshop with inner walls, stairs, rooms, wallpaper and furniture; height of each storey, size of the steps, raised floors
- Cellars, tunnels and bunkers
- Surroundings that the program lays out: woods, fields, farms, a battlefield
- Buildings only for show, closed inside
- Earth piled against walls, with the edge you choose
- Mountains and ranges with one click or stroke, and far mountains round the map
- Walls, fences and roads from a few points, with smooth bends and junctions that build themselves
- Pavements, and every road texture of the game
- Hills, painted ground, rivers, canals, lakes and seas that dig their own bed, bridges
- Trees, bushes and woods, weather, fog, light
- Summer or winter for the whole map with one choice
- Buildings of France, Britain, Germany and the Soviet Union; windows and shutters one by one
- Nine street and wall lamps of the game that come with their light
- Ruins, rubble, burnt floors, fire and smoke that the scenario can light and put out
- A bomb on a house: the wall breaks, the floor turns into glowing, burnt boards and catches fire
- How an attack advances: from cover to cover, step by step, by halves, round both sides or in a rush
- A ground brush in eight forms: round, oval, square, strip, triangle, diamond, hexagon, star
- Parts of a wall that break: draw the outline, around a corner too, and a tank or a blast opens a real hole; the upper floor behind it breaks into torn boards
- Zones that soldiers do not leave once they are inside
- Barricades, barbed wire, tank traps, minefields
- Any outline for the map, and invisible walls on the ground, in doorways and in windows
</details>

<details open>
<summary><b>Soldiers</b></summary>

- American, British, Soviet and German soldiers, and the heroes of the game
- Waypoints that branch, with a list of actions at each one
- Squads, patrols, reinforcements that keep coming
- Attack waves, and a defence with its own enemies, tanks and end
- Following the player from cover to cover
- Fine settings: courage, aim, distance, who is shot first, values for each difficulty
- Taking position in a house: by itself, by door and floor, or each man in his exact place, with somebody always at the machine gun
- Groups that take one order together, and falling back
- Breaking doors in, with others in cover beside the door; jumping walls
- Prisoners, wounded men, medics, mortar teams, paratroopers
- Carrying a wounded American, British or Soviet soldier to a safe place, even under fire
- Living scenes: guards who talk or rest, paratroopers who come down in the distance or hang in a tree
- Stealth: guards who stay calm, alarm areas, sirens, a start without weapons
</details>

<details open>
<summary><b>Vehicles and guns</b></summary>

- The player can start the mission in a seat of a truck and gets free with the men
- One objective for several things, with the number that is left: flak guns, papers, radios, bombs, tanks
- Seats one by one, convoys, chases, crashes, fences that break
- Tanks with their own rules for what they aim at and when
- Tank hunters who climb on and drop a grenade through the hatch
- Flak panzer, 88 and four-barrelled flak with crews, also for the player
- Planes that bomb, strafe, loop, land or crash
</details>

<details open>
<summary><b>The story</b></summary>

- Scenes on the map, events as a list or a chart, timers, conditions, signals
- Ready-made objectives: documents, radio, flak, bomb, switch, tank; text, star, number and end in one place
- Objectives with stars that follow a moving target, optional ones, and ones that count what is left
- Ready scenes in the style of the original missions
- A campaign of your own: one mission opens the next, weapons can be kept
- Your own picture on the loading screen
- Your own picture, name and words on the defeat and victory screens
- Fog, sound and music that change slowly from zone to zone
- Dialogue, subtitles, sounds, opening text, fades, countdowns
- Automatic saves at the moments you choose
</details>

<details open>
<summary><b>Original missions</b></summary>

- All 27 levels open whole, with soldiers, triggers, vehicles and scripts
- Or take only the map and put your own mission on it
- The steps of their scripts are plain sentences you can change
</details>

What has been tried in the game, and what has not, is in the [test report](test-raporu.md).

## Play and errors

- **Play** builds the map, prepares the ways of the soldiers and opens the game. A full build of a village takes a minute or two.
- When walls, ground and light are unchanged, soldiers, events and settings get into the game within seconds.
- **The arrow beside Play › Open without building** opens the last build at once.
- If something fails, the program first tries to solve it. If it cannot, it shows **Why** and **What to do**.

## Shortcuts

| Key | Action |
|---|---|
| WASD, mouse | Move in the 3D view |
| Wheel, + and − | Zoom |
| 0 | Show everything, or the selection |
| Ctrl+Z / Ctrl+Y | Undo / redo |
| Ctrl+F | Search everything |
| Ctrl+S | Save |
| H | Open or close the roofs |
| J | Show covers |
| F1 / F2 / F3 / F4 | With something selected, handles: move / turn / tilt / resize |
| Arrow keys | Push the selection: 8 units (Shift: 32, Ctrl: 1). With nothing selected, move over the map |
| M | Carry the selection with the mouse |
| Q / E | Rotate: 15° (Shift: 90°) |
| R / C | Raise / lower (Shift: more) |
| End | Put on the ground |
| Enter | Open the selected house in the workshop |
| V | Hide the selection for now (Shift+V: show all again) |
| L | Lock or unlock its place |
| Ctrl+C / X / V / D | Copy / cut / paste / duplicate |
| Ctrl+A / Ctrl+Shift+A | Select everything / all like it |
| Ctrl+1 … Ctrl+9 | Pages on the left: Ground, Build, Objects, Plants, Soldiers, Vehicles, Routes, Zones, Light |
| 1 – 5 | View: 3D, top, front, side, all four |
| F6 / F7 / F8 | Map / Scenario / Mission |
| F2 | Scenario panel, with nothing selected |
| ? | Help (F1 with nothing selected) |
| F5 | Play |

## Questions and answers

**Do I have to know scripting?** No. If you do, there is an action for your own code.

**Can my friends play my map?** They need Call of Duty and the files of your map. They do not need this program.

**Does it change my game?** It adds the files of your maps to the game folder. The files of the game stay as they are.

**Why are ğ, ş and ı missing in the game?** The font of the game does not have them. They appear as g, s and i.

**Soldiers do not walk in a far corner.** The game allows 2048 path points on a map. Make the map smaller or put less in it.

**The documents or the radio do not appear in the game.** Press **Check**. If the thing waits for the scenario and nothing switches it on, Check says so and **Show it from the start** repairs it.

**I did what the objective says and it is not done.** The star is on a thing that completes another objective, or none. Check names it; press **Let it complete this objective**.

**Multiplayer? Call of Duty 2?** Not supported.

**I found a mistake.** [Open an issue](https://github.com/X1NPAR1/frontline-editor/issues) and say what you did and what you saw. A picture helps a lot.

## Build it yourself

You need [Node.js](https://nodejs.org).

```
git clone https://github.com/X1NPAR1/frontline-editor.git
cd frontline-editor
npm install
npm test
npm start
```

`npm run dist` makes the installer. The program is made with Electron, TypeScript, React and Three.js.

| Folder | What is in it |
|---|---|
| `src/core` | Reading the game files, building the map, writing the script |
| `src/ui` | The program you see |
| `game` | The script that runs in the game |
| `docs` | Guides and pictures |
| `test`, `tools` | Unit tests, and test maps for the game |

Changes are welcome. Please run `npm test` first, and never add files of the game.

## Licence

Code: [GPL-3.0](LICENSE). Typeface: Sofia Sans by Lettersoup, [SIL Open Font License 1.1](https://openfontlicense.org). Call of Duty is a trademark of Activision. This project is not affiliated with Activision.

<p align="right"><a href="#frontline-editor">Back to the top</a></p>

---

# Türkçe

**İçindekiler:** [Nedir?](#nedir) · [Gerekenler](#gerekenler) · [Kurulum](#kurulum) · [İlk görevin](#on-dakikada-ilk-görevin) · [Programı gezelim](#programı-gezelim) · [Bütün özellikler](#bütün-özellikler) · [Oyna ve hatalar](#oyna-ve-hatalar) · [Kısayollar](#kısayollar) · [Sorular](#sorular-ve-cevaplar) · [Kendin derle](#kendin-derle) · [Lisans](#lisans)

Daha fazlası: [Her özelliğin kılavuzu](docs/kilavuz.md) · [Orijinal görevlerde ne var, programda karşılığı ne (İngilizce)](docs/original-scripts.md) · [Test raporu](test-raporu.md)

## Nedir?

Call of Duty'ye görev yapmak için eskiden 2003'ten kalma bir harita programını öğrenmek, elle kod yazmak ve birkaç aracı doğru sırayla çalıştırmak gerekiyordu. Frontline Editor bunların hepsini tek bir **Oyna** düğmesinin arkasında yapar.

- **Ne yaptığını görürsün.** Harita, oyununun gerçek model ve dokularıyla 3B görünür.
- **Ne olacağını düz cümleyle söylersin.** “Oyuncu köye girince kamyon gelsin, 10 saniye beklesin, askerler insin.”
- **Yanlışı program söyler.** **Denetle** her sorunu günlük dille anlatır, yerini gösterir, çoğu zaman tek tıkla düzeltir.
- **Kolay ya da Uzman.** Kolay görünüm her şey için birkaç soru sorar, Uzman bütün ayarları açar. Görevin değişmez.
- **Türkçe ve İngilizce:** program, kurulum ve kılavuz iki dilde.

## Gerekenler

| | |
|---|---|
| Windows | Windows 10'da denendi |
| Call of Duty (2003) | Kendi oyunun, sürüm **1.3**. Sürüm 1.5 henüz denenmedi |
| CoD Tools | Resmî ve ücretsiz `q3map.exe` ile `flare.exe`. Yoksa ilk açılış bulmana yardım eder |

> [!NOTE]
> Bu depoda ve programda **oyunun ya da CoD Tools'un hiçbir dosyası yoktur**. Model, doku, ses ve binalar senin kurulumundan okunur.

## Kurulum

1. [Son sürümü](https://github.com/X1NPAR1/frontline-editor/releases/latest) aç.
2. **`FrontlineEditor-Setup-….exe`** dosyasını indir. Kurmak istemiyorsan **`…-portable.zip`** dosyasını indirip bir klasöre çıkar.
3. Çalıştır. Program imzalı olmadığı için Windows uyarı gösterebilir: *Ek bilgi › Yine de çalıştır*.
4. İlk açılışta oyununun klasörünü seç. CoD Tools yoksa sihirbaz indirme sayfasını açar ya da indirdiğin dosyayı seçtirir.

Yeni sürüm çıkınca program haber verir.

![Başlangıç ekranı](docs/img/tr/start.jpg)

Yapabileceklerin solda: yeni görev, dosya açma ve **27 orijinal bölüm**. Görevlerin kendi resimleriyle sağda durur, en son çalıştığın en üsttedir: **Devam et**’e bas.

**Dışarıdan harita** da açılır: eski bir haritanın `.bsp`, `.map` ya da `.pk3` dosyasını seç; betikleri, sesleri ve dokuları kendiliğinden bulunur.

## On dakikada ilk görevin

İlk açılışta program beş kısa görev verir, yaptıkça her satıra tik koyar. Aynı yol elle şöyle:

1. **Yeni görev.** Üstünde oyuncunun durduğu boş bir arazi açılır. İstersen onun yerine 16 hazır haritadan birini seç: Amerikan, Sovyet ya da İngiliz, yaz ya da kış. Her birinin o yere özel kendi binaları vardır: belediye, dükkânlar, okul, çiftlikler, kışla. İçlerine girilir, eşyaları hazırdır ve hepsi ev atölyesinde açılıp değiştirilir. Asker yoktur; görevi sen kurarsın.
2. **Yapı › Binalar.** Bir çiftlik evine, sonra zemine tıkla. İçi döşenmiş gelir.
3. **Asker.** Bir Alman seç, evin arkasına tıkla. Bir yere göndermek için zemine sağ tıkla.
4. **Sahne kur.** *Oyuncu bir yere gelince*yi seç, bölgeyi çiz. *Asker gelsin*i seç, nereden geleceğine tıkla. *Kapıyı kırsın*ı seç, parlayan kapıya tıkla. **Bitti**'ye bas.
5. **Oyna**’ya bas. Yanında kırmızı bir sayı varsa eksik bir şey vardır: oktaki **Denetle** onu gösterir, çoğunu da düzeltir. Harita kurulur, oyun senin haritanla açılır.

![Hazır harita seçmek](docs/img/tr/maps.jpg)

## Programı gezelim

### Harita

![Harita sayfası](docs/img/tr/map.jpg)

Pencerenin tamamı haritanındır. Soldaki şeritte Yapı ya da Asker gibi bir türe bas, listesi açılır; ayarlar yalnız bir şey seçiliyken sağda görünür. Şeridin altındaki **Haritadakiler** koyduğun her şeyi listeler. Önce tıklayıp seç, sonra sürükle. Evler ve öteki büyük şeyler **Taşı** düğmesiyle yer değiştirir, hiçbir şey kazayla kaymaz. Koyduğun şey altındaki zemine, kata ya da sandığa oturur; yokuştaki tank zemine göre yatar. **Üstten bak**, **Çatıyı aç** ve **İçinde yürü** görünümü değiştirir.

**Çevreyi düzenle** köyünün etrafını orman, tarla, çiftlik ya da savaş izleriyle doldurur. Yerleri program seçer, yolları boş bırakır; beğenmezsen tek tıkla hepsini kaldırır. Duvarın istediğin yanına toprak yığılır; kenarı kare, yumuşak ya da doğal olur.

Yalnız görüntü için duran binayı **kimse girmesin** diye ayarlayabilirsin. O zaman yalnız dışı kurulur, harita hafif kalır.

Haritanın altındaki şerit kâğıt haritanın kenarı gibidir: farenin durduğu kare (E4), metre olarak yeri, yüksekliği, ölçek ve kuzey. Aynı kareler üstten bakışta da çizilir.

### Binanın içi

Eve çift tıkla, içine gir. Çatı kalkar, katı seçersin, yalnız içerideki şeyler tıklanır. Kapı ve pencereleri tek tek açar, kilitler, panjur takar ya da kapatırsın.

![Üç katlı evin içinde kapıya görünmez duvar koymak](docs/img/tr/fit.jpg)

Resimde üst kattaki bir kapıya **görünmez duvar** konuyor: kapıya ya da pencereye tıklarsın, duvar oraya tam oturur. Oyuncuyu, askerleri ya da ikisini birden durdurur; istersen bir olay onu kaldırır.

Binanın **bodrumu** da olabilir: merdivenle demir bir kapıya ya da yerdeki kapaktan dik merdivenle inilir. Odalarını aynı atölyede çizersin. Hazır sığınaklar **Yapı › Binalar › Sığınak** içindedir.

### Ev yap

Kendi evini çiz: boyu, dış duvarı, iç duvarı, odaları, eşyası, çatısı. Plan, duvar resmi ve 3B görünüm aynı evi gösterir; tıkladığın yer üçünde de parlar. Odanın ne olduğunu söyle, kendi kendine döşensin. Biten evi her haritaya koyabilir, dosya olarak arkadaşına verebilirsin.

![Ev atölyesi: pencere seçmek](docs/img/tr/shop.jpg)

- **Her katın yüksekliği ayrı:** alçak bir köy evi de olur, yüksek tavanlı bir konak da.
- **Merdiven:** yerini, yönünü, basamağının genişliğini ve derinliğini sen seçersin.
- **Yükselti:** tek basamak, oturma odasında yüksek bir köşe ya da kendi basamağı olan bir sahne. Askerler üstüne çıkar, eşya üstünde durur.
- **Resimle doku seçme:** çatı, odanın duvarı, zemini, tavanı ve iç duvarın her yüzü.
- **Daha çok eşya ve halı**, hepsi istediğin açıda. Döşediğin odayı kendi adınla sakla, başka evlerde kullan.
- **Kamp:** direkler üstünde tahta merdivenli barakalar, nöbet kulesi, bayrak, afiş, tabela ve bariyer.
- **Baskın evi** hazır gelir: asker ön kapıyı tekmeler, ekip hole dalar, Almanlar odalarda bekler.

![Atölyede baskın evi, oturma odasının köşesinde yükselti](docs/img/tr/raid.jpg)

### Evin içinde senaryo

İçine gir, **Burada sahne kur** de. Odaya tıkla; alanı program kendisi ölçer ve oyuncu o odaya girince sahne başlar. Ne olacağını da evden hiç çıkmadan seçersin.

![Evin içinde sahne kurmak](docs/img/tr/inside.jpg)

### Askerler

![Bir manga ve ayarları](docs/img/tr/soldier.jpg)

Mangadaki her askeri, silahını ve canını ayrı ayrı seç. Yol çiz; seni izlesin, nöbet tutsun, saldırsın, evde mevzi alsın ya da geri çekilsin. Sonradan gelen askerler yalnız senin bakmadığın yerde belirir.

Bir sinyalle askerin eline **panzerfaust** verebilirsin: uygun yere geçer, seçtiğin hedefi ıskalamadan vurur, sonra kendi silahına ve eski görevine döner. Oyuncu için panzerfaust kutusu koyup içinde kaç tane olacağını da seçebilirsin.

### Araçlar

![Tiger ve ayarları](docs/img/tr/vehicle.jpg)

Kamyon, yarım paletli, motosiklet, tank, uçaksavar ve uçak. Hangi koltukta kim var, nereden gidecek, ne zaman gelecek, ne zaman ateş edecek, ne kadar dayanacak, hepsini sen söylersin. Konvoy arayı korur; sürücü vurulursa kamyon takla atabilir.

### Sahne kur

*Ne zaman?*, *Ama önce* ve *Ne olsun?* sorularını haritanın üstünde cevapla. Kapı, tank ya da yer gerektiğinde seçebileceğin her şey parlar.

![Haritadaki sahne şeridi](docs/img/tr/scene.jpg)

Aklına bir şey gelmiyor mu? **86 hazır sahne** var: orijinal görevlerden anlar, pusu, tank dalgası, keskin nişancı, esir kurtarma, panjur arkasında MG, havan ateşi. Birini koy, sonra istediğin gibi değiştir.

![Hazır sahneler](docs/img/tr/ready.jpg)

### Takviye, savunma ve saldırı dalgaları

![Dost takviyesi](docs/img/tr/siege.jpg)

Bölgeler kendini anlatır: en üstte oyunda ne olacağını okursun, altında numaralı sorular durur. Ne zaman gelsinler? Nereden? Kaç kişi? Üç yandan saldırı kur, 60 düşman kalınca yeni bir şey olsun, kendi mangan hep dolu kalsın.

### Oyuncunun kullandığı şeyler

![Bir şalter ve görünüş seçimi](docs/img/tr/use.jpg)

Şalter, telsiz, belge, patlayıcı, kapı, mühimmat. Görünüşünü resimlerden seç, ne olacağını söyle: bir şeyi açıp kapatsın, görevi tamamlasın, oyunu kaydetsin, duvarı uçursun. İstersen başka bir iş bitene kadar çalışmaz.

### Hazır görevler

![Görev olan bir telsiz](docs/img/tr/job.jpg)

Görevle ilgili her şey o eşyanın kendisinde sorulur. Senaryoda olay kurman gerekmez.

1. Solda **Bölge** sayfasını aç. En üstte **Hazır görevler** var.
2. Bir karta bas, haritaya tıkla. Görevin yazısı, yıldızı ve en küçük boş numarası hazır gelir.
3. Sağda **Bu bir görev mi?** sorusunu aç, **Görevde ne yazsın?** kutusunu doldur.
4. **Görev ne zaman verilsin?** ayarını seç: oyun başlayınca, oyuncu bir bölgeye girince ya da başka bir görev bitince.
5. Sonradan veriliyorsa o şey görevden önce ortada görünsün mü, seç.
6. **Denetle**’ye, sonra **Oyna**’ya bas.

| Görev | Oyuncu ne yapar | Ne zaman biter |
|---|---|---|
| Belgeleri çal | F ile alır | belgeler alınınca |
| Telsizi boz | F’yi 3 saniye basılı tutar | telsiz bozulunca |
| Telsizle haber ver | F’ye basar | telsiz kullanılınca |
| Flakı patlat | Topa bomba kurar | top patlayınca |
| Binayı ya da aracı havaya uçur | Bomba kurar | bomba patlayınca |
| Bombayı etkisiz hale getir | Süre dolmadan F’yi basılı tutar | bomba sökülünce; süre dolarsa görev kaçırılır |
| Şalteri indir | F’ye basar | şalter inince |
| Tankı yok et | Panzerfaust, bomba, tank avcısı… | tank patlayınca |

Öbür etkileşimler, uçaksavarlar ve tanklar da görev olabilir: seç, **Bu bir görev** ayarını **Olsun** yap. Birkaçını birlikte seçersen tek görev olur ve listede kaç tane kaldığı yazar: **Uçaksavarları patlat [Kalan: 4]**.

### Senaryo

Her kural **ne olunca → hangi şartla → ne yapılsın** diye okunur. Hepsini liste olarak ya da kutularını fareyle bağladığın bir şema olarak görürsün.

**Olay ekle** de ve istediğini kendi sözlerinle yaz: “bölgede durunca havan”. Cümledeki her sarı söze tıklayıp değiştirebilirsin.

**Panel** (F2) senaryoyu haritanın üstünde açar: olayı seç, askerleri ve yerleri haritada gör. Çalışmayabilecek bir olayın yanında uyarı ve tek tıklık düzeltmesi çıkar.

![Haritanın üstünde senaryo paneli](docs/img/tr/panel.jpg)
![Liste olarak senaryo](docs/img/tr/story.jpg)
![Şema olarak senaryo](docs/img/tr/chart.jpg)

### Fikirler

Ne yapacağını bilmiyor musun? Bu sayfa iyi bir görevin nasıl kurulduğunu kısa derslerle anlatır, başı, ortası ve sonu olan bir fikir verir, haritana bakıp eksiğini söyler.

![Fikirler sayfası](docs/img/tr/ideas.jpg)

### Konuşma

Oyunun bütün replikleri kişi kişi, metni, sesi ve hareketiyle burada: Foley, Moody, Price ve ötekiler. İstediğin asker, telsiz ya da araç söyler; kendi sesini de ekleyebilirsin.

![Konuşma sayfası](docs/img/tr/talk.jpg)

### Görev

Görevin adı, oyuncunun ordusu, başlangıç silahları, hava ve ışık, otomatik kayıt.

![Görev sayfası](docs/img/tr/mission.jpg)

## Bütün özellikler

<details open>
<summary><b>Haritayı kurmak</b></summary>

- 16 hazır harita, her birinde o yere özel evler, dükkânlar, çiftlikler ve kiliseler
- Orijinal haritalardan hazır binalar ve koymaya hazır 93 ev
- İç duvar, merdiven, oda, duvar kâğıdı ve eşyasıyla ev atölyesi; kat yüksekliği, basamak ölçüsü, yükselti
- Bodrum, tünel ve sığınak
- Tek tıkla dağ ve sıradağ, haritanın çevresinde uzak dağlar
- Programın düzenlediği çevre: orman, tarla, çiftlik, savaş yeri
- Yalnız görüntü için, içi kapalı binalar
- Duvara yığılan, kenarını senin seçtiğin toprak
- Birkaç noktayla duvar, çit ve yol; yumuşak kıvrım, kendiliğinden kurulan kavşak
- Kaldırım ve oyundaki bütün yol dokuları
- Tepe, boyanan zemin, yatağını kendi kazan nehir ve kanal, köprü
- Ağaç, çalı ve orman, hava, sis, ışık
- Tek seçimle bütün haritaya yaz ya da kış
- Fransız, İngiliz, Alman ve Sovyet binaları; tek tek ayarlanan pencere ve panjurlar
- Oyunun dokuz sokak ve duvar lambası, ışığıyla birlikte
- Yıkıntı, enkaz, yanık zemin; senaryonun yakıp söndürdüğü ateş ve duman
- Eve düşen bomba: duvar kırılır, zemin kor halinde yanık tahtaya döner ve tutuşur
- Saldırının biçimi: siperden sipere, adım adım, yarısı ateş ederken, iki yandan ya da koşarak
- Zemin fırçası sekiz biçimde: yuvarlak, oval, kare, şerit, üçgen, baklava, altıgen, yıldız
- Kırılan duvar: çevresini çizersin, köşeyi de dönebilirsin; tank ya da patlama gerçek bir delik açar, arkasındaki üst kat zemini de tahta tahta kopar
- İçine giren askerin dışarı çıkmadığı bölgeler
- Barikat, dikenli tel, tank tuzağı, mayın tarlası
- İstediğin biçimde harita sınırı; zeminde, kapıda ve pencerede görünmez duvar
</details>

<details open>
<summary><b>Askerler</b></summary>

- Amerikan, İngiliz, Sovyet ve Alman askerleri, oyunun kahramanları
- Dallanan yol noktaları ve her noktada yapılacaklar listesi
- Ekip, devriye, arkası kesilmeyen takviye
- Saldırı dalgaları; düşmanı, tankı ve bitişi ayarlanan savunma
- Oyuncuyu siperden sipere takip etme
- İnce ayar: cesaret, isabet, mesafe, önce kime ateş edeceği, zorluğa göre değer
- Evde mevzi alma: kendiliğinden, kapı ve kata göre ya da her askerin yeri tek tek; MG'nin başı boş kalmaz
- Tek emirle iş gören gruplar, geri çekilme
- Yanında siper alanlarla kapı kırma, duvardan atlama
- Esir, yaralı, sıhhiye, havan ekibi, paraşütçü
- Amerikan, İngiliz ya da Sovyet yaralıyı ateş altında bile güvenli yere taşıtma
- Yaşayan sahneler: sohbet eden ya da dinlenen nöbetçiler, uzakta inen ya da ağaçta asılı kalan paraşütçüler
- Gizlilik: sakin duran nöbetçiler, alarm bölgesi, siren, silahsız başlangıç
</details>

<details open>
<summary><b>Araçlar ve toplar</b></summary>

- Koltuk koltuk yolcu seçimi, konvoy, takip, kaza, kırılan çit
- Neye ve ne zaman ateş edeceği ayarlanan tanklar
- Tanka tırmanıp kapağından bomba atan tank ekibi
- Mürettebatlı flak tankı, 88'lik ve dörtlü uçaksavar; oyuncu da kullanabilir
- Bombalayan, tarayan, takla atan, inen ya da düşen uçaklar
</details>

<details open>
<summary><b>Hikâye</b></summary>

- Haritada sahne, liste ya da şema olarak olaylar, zamanlayıcı, şart, sinyal
- Hazır görevler: belge, telsiz, flak, bomba, şalter, tank; yazısı, yıldızı, numarası ve bitişi tek yerde
- Hareket eden hedefi izleyen yıldızlı görevler, isteğe bağlı görevler, kalanı sayan görevler
- Orijinal görevlerin tarzında hazır sahneler
- Kendi seferin: biten görev sıradakini açar, silahlar yanında kalabilir
- Yükleme ekranında kendi resmin
- Ölüm ve zafer ekranında kendi resmin, adın ve sözün
- Bölgeden bölgeye yavaşça değişen sis, ses ve müzik
- Konuşma, altyazı, ses, başlangıç yazısı, kararma, geri sayım
- Seçtiğin anlarda otomatik kayıt
</details>

<details open>
<summary><b>Orijinal görevler</b></summary>

- 27 bölümün hepsi askerleri, tetikleri, araçları ve betikleriyle açılır
- İstersen yalnız haritasını alıp üstüne kendi görevini kurarsın
- Betiklerinin adımları okunur cümledir, değiştirebilirsin
</details>

Oyunda neyin denendiği, neyin denenmediği [test raporunda](test-raporu.md) yazar.

## Oyna ve hatalar

- **Oyna** haritayı kurar, askerlerin yollarını hazırlar ve oyunu açar. Bir köyün baştan kurulması bir iki dakika sürer.
- Duvar, zemin ve ışık değişmediyse asker, olay ve ayar değişiklikleri birkaç saniyede oyuna girer.
- **Oyna'nın yanındaki ok › Derlemeden aç** son kurulan haritayı hemen açar.
- Hata çıkarsa program önce kendisi çözmeye çalışır. Çözemezse **Neden** ve **Çözüm** yazar.

## Kısayollar

| Tuş | İş |
|---|---|
| WASD, fare | 3B görünümde gez |
| Tekerlek, + ve − | Yakınlaş, uzaklaş |
| 0 | Hepsini ya da seçileni göster |
| Ctrl+Z / Ctrl+Y | Geri al / yinele |
| Ctrl+F | Her şeyi ara |
| Ctrl+S | Kaydet |
| H | Çatıları aç ya da kapat |
| J | Siperleri göster |
| F1 / F2 / F3 / F4 | Bir şey seçiliyken tutamaç: taşı / çevir / yatır / boyutlandır |
| Ok tuşları | Seçiliyi it: 8 birim (Shift: 32, Ctrl: 1). Seçim yokken haritada gez |
| M | Seçiliyi fareyle taşı |
| Q / E | Döndür: 15° (Shift: 90°) |
| R / C | Yükselt / alçalt (Shift: çok) |
| End | Yere oturt |
| Enter | Seçili evi atölyede aç |
| V | Seçiliyi şimdilik gizle (Shift+V: hepsini geri getir) |
| L | Yerini kilitle, kilidi aç |
| Ctrl+C / X / V / D | Kopyala / kes / yapıştır / çoğalt |
| Ctrl+A / Ctrl+Shift+A | Hepsini seç / aynılarını seç |
| Ctrl+1 … Ctrl+9 | Soldaki sayfalar: Zemin, Yapı, Eşya, Bitki, Asker, Araç, Rota, Bölge, Işık |
| 1 – 5 | Görünüm: 3B, üst, ön, yan, dördü birden |
| F6 / F7 / F8 | Harita / Senaryo / Görev |
| F2 | Seçim yokken senaryo paneli |
| ? | Yardım (seçim yokken F1) |
| F5 | Oyna |

## Sorular ve cevaplar

**Kod bilmem gerekiyor mu?** Hayır. Biliyorsan kendi kodun için ayrı bir eylem var.

**Arkadaşlarım haritamı oynayabilir mi?** Call of Duty ve haritanın dosyaları yeter. Bu programa ihtiyaçları yok.

**Oyunumu değiştirir mi?** Oyun klasörüne yalnız senin haritalarının dosyalarını ekler. Oyunun kendi dosyaları olduğu gibi kalır.

**Oyunda ğ, ş ve ı neden çıkmıyor?** Oyunun yazı tipinde bu harfler yok; g, s ve i olarak görünür.

**Uzak köşede askerler yürümüyor.** Oyun bir haritada en çok 2048 yürüme noktasına izin verir. Haritayı küçült ya da içindekileri azalt.

**Belge ya da telsiz oyunda gözükmüyor.** **Denetle**’ye bas. Eşya senaryoyu bekliyor ama onu açan bir olay yoksa Denetle söyler; **Baştan gözüksün** düğmesi düzeltir.

**Görevde yazanı yaptım ama tamamlanmadı.** Yıldız, başka bir görevi tamamlayan ya da hiçbirini tamamlamayan bir eşyada duruyor. Denetle hangisi olduğunu söyler; **Bu görevi bitirsin** düğmesine bas.

**Çok oyunculu ya da Call of Duty 2 var mı?** Desteklenmiyor.

**Bir hata buldum.** [Buradan yaz](https://github.com/X1NPAR1/frontline-editor/issues): ne yaptığını ve ne gördüğünü anlat. Resim eklersen çok işe yarar.

## Kendin derle

[Node.js](https://nodejs.org) gerekir.

```
git clone https://github.com/X1NPAR1/frontline-editor.git
cd frontline-editor
npm install
npm test
npm start
```

`npm run dist` kurulum dosyasını yapar. Program Electron, TypeScript, React ve Three.js ile yazıldı.

| Klasör | İçinde ne var |
|---|---|
| `src/core` | Oyun dosyalarını okuma, haritayı kurma, betiği yazma |
| `src/ui` | Gördüğün program |
| `game` | Oyunun içinde çalışan betik |
| `docs` | Kılavuzlar ve resimler |
| `test`, `tools` | Birim testleri ve oyun için deneme haritaları |

Katkıya açıktır. Önce `npm test` çalıştır, oyunun dosyalarını asla ekleme.

## Lisans

Kod: [GPL-3.0](LICENSE). Yazı tipi: Lettersoup'un Sofia Sans'ı, [SIL Open Font License 1.1](https://openfontlicense.org). Call of Duty, Activision'ın markasıdır. Bu projenin Activision ile bağlantısı yoktur.

<p align="right"><a href="#frontline-editor">Başa dön</a></p>
