# Orijinal görevler ve editördeki karşılıkları / Original missions and what covers them

Bu tablo oyunun kendi betikleri taranarak üretilir (`tools/coverage.py`); betiklerin içeriği burada yoktur. Bir özelliğin adı betikte geçiyorsa sayılır, bu yüzden tablo kapsamı gösterir, birebir davranışı değil.

Made by scanning the scripts of the game; none of their content is copied. A mission counts when the name of the feature occurs in its scripts, so this shows coverage, not identical behaviour.

| Özellik / Feature | Editörde / In the editor | Görevler / Missions |
|---|---|---|
| Asker doğurma / Soldiers appear | soldier, `spawn` | airfield, berlin, brecourt, burnville, carride, chateau, credits, dam, dawnville, factory, hurtgen, pathfinder, pavlov, pegasusday, pegasusnight, powcamp, railyard, redsquare, sewer, ship, stalingrad, tankdrivecountry, tankdrivetown, training, trainstation, truckride |
| Kamyonla gelip inme / Truck arrives and unloads | vehicle, `unload` | airfield, burnville, carride, chateau, credits, factory, pathfinder, powcamp, rocket, stalingrad, truckride |
| Tank ve top ateşi / Tanks and guns | `vfire`, `vtarget`, `vshot` | berlin, carride, credits, dawnville, hurtgen, pavlov, pegasusday, pegasusnight, railyard, redsquare, tankdrivecountry, tankdrivetown |
| Tankı içeriden patlatma / Tank blown up from the hatch | `tankhunt` | credits, dawnville, railyard, redsquare |
| MG42 ekipleri / MG42 crews | mg | airfield, berlin, brecourt, burnville, chateau, credits, dawnville, hurtgen, pathfinder, pavlov, pegasusday, pegasusnight, redsquare, stalingrad, training |
| Havan ekibi / Mortar team | live: mortar | credits, dawnville |
| Havan yağmuru / Mortar fire | `mortar` | airfield, brecourt, burnville, carride, credits, dawnville, factory, hurtgen, pathfinder, pavlov, pegasusday, pegasusnight, railyard, redsquare, stalingrad, tankdrivetown, truckride |
| Uçaksavar ve bomba / Flak and charges | flak, `use` | airfield, berlin, brecourt, burnville, hurtgen, pegasusday, pegasusnight, tankdrivecountry, tankdrivetown |
| Uçaklar / Planes | `airraid`, vehicle | airfield, allied_start, burnville, pathfinder, pavlov, stalingrad, us_mid |
| Patlayan duvar ve yıkım / Blown walls and wreckage | `collapse`, `boom` | airfield, berlin, brecourt, dam, dawnville, pathfinder, pavlov, pegasusday, redsquare, stalingrad, truckride |
| Devrilen ağaç / direk / Falling trees and poles | `topple` | berlin, hurtgen, tankdrivecountry, tankdrivetown, truckride |
| Bomba kurma / Planting bombs | use: bomb, defuse | airfield, allied_start, berlin, brecourt, burnville, chateau, dam, factory, pavlov, pegasusday, redsquare, rocket, ship, training, uk_SAS, us_intro |
| Belge alma / Picking up papers | use: take | brecourt, chateau, hurtgen |
| Mayın tarlası / Minefields | zone: mines | burnville, credits, pathfinder, stalingrad |
| Devriye / Patrols | soldier: patrol | pegasusday, pegasusnight, ship |
| Oyuncuyu izleyen ekip / Squad that follows | soldier: squad, relief | burnville, chateau, dawnville, pathfinder, pavlov, pegasusnight, redsquare, ship |
| Canlandırmalı sahne / Animated scenes | `anim`, live | berlin, brecourt, burnville, carride, chateau, credits, dam, dawnville, factory, hurtgen, pathfinder, pavlov, pegasusday, pegasusnight, powcamp, railyard, redsquare, rocket, ship, stalingrad, training, trainstation, truckride |
| Bekleyen, yaralı, sıhhiye / Idle men, wounded, medics | live | brecourt, burnville, pathfinder, pegasusday, stalingrad |
| Yaralı sürükleme / Dragging a wounded man | `drag` | burnville, stalingrad |
| Paraşüt / Parachutes | player / soldier: chute | burnville, credits, pathfinder, pegasusnight, training |
| Kalabalık hücum / Crowds | `crowd` | pavlov, redsquare, stalingrad |
| Projektör / Searchlights | `search` | dam |
| Görev listesi / Objectives | `obj`, `objdone`, `objleft` | airfield, berlin, brecourt, burnville, carride, chateau, dam, dawnville, factory, hurtgen, pathfinder, pavlov, pegasusday, pegasusnight, powcamp, railyard, redsquare, rocket, sewer, ship, stalingrad, tankdrivecountry, tankdrivetown, training, trainstation, truckride |
| Konuşma ve sesler / Speech and sounds | `talk`, `say`, `sound` | airfield, allied_start, berlin, brecourt, burnville, carride, chateau, credits, dam, dawnville, factory, hurtgen, pathfinder, pavlov, pegasusday, pegasusnight, powcamp, railyard, redsquare, rocket, ru_stalingrad, sewer, ship, stalingrad, training, trainstation, truckride, uk_6ab, uk_SAS, us_intro, us_mid |
| Müzik / Music | `music` | airfield, berlin, burnville, carride, chateau, credits, dam, factory, hurtgen, pathfinder, pavlov, pegasusday, pegasusnight, powcamp, railyard, redsquare, rocket, sewer, ship, stalingrad, tankdrivecountry, tankdrivetown, training, trainstation, truckride |
| Yankı / Echo | `reverb` | sewer |
| Patlama sersemliği / Shell shock | `shock` | burnville, carride, dawnville, pavlov, pegasusday, pegasusnight, stalingrad, truckride |
| Oyuncuyu araca / kameraya bağlama / Player tied to a vehicle or camera | `ride`, `cam` | airfield, brecourt, burnville, carride, chateau, credits, dam, dawnville, hurtgen, pathfinder, pegasusnight, railyard, ship, stalingrad, truckride |
| Oyuncunun tank sürmesi / Player drives a tank | `drive` | credits, railyard, tankdrivecountry, tankdrivetown |
| Ekran yazısı ve sayaç / Text and clocks on screen | `hint`, `title`, `timer` | credits, hurtgen, pavlov, pegasusday, pegasusnight, powcamp, training |
| Kayıt noktası / Checkpoints | `save` | airfield, berlin, brecourt, carride, chateau, dam, dawnville, hurtgen, pathfinder, pavlov, pegasusday, pegasusnight, powcamp, redsquare, rocket, ship, stalingrad, tankdrivecountry, tankdrivetown, training, truckride |
| Sonraki bölüme geçiş / Next mission | `win` | airfield, allied_start, brecourt, burnville, carride, chateau, credits, dam, dawnville, factory, hurtgen, pathfinder, pavlov, pegasusday, pegasusnight, powcamp, railyard, redsquare, rocket, ru_stalingrad, sewer, ship, stalingrad, tankdrivecountry, tankdrivetown, training, trainstation, truckride, uk_6ab, uk_SAS, us_intro, us_mid |
| Bölümü kaybetme / Mission failed | `lose`, `leash` | airfield, berlin, chateau, powcamp, training, truckride |
| Sis / Fog | `fog`, sky | airfield, berlin, brecourt, carride, chateau, credits, dam, dawnville, factory, hurtgen, pathfinder, pavlov, pegasusday, pegasusnight, powcamp, railyard, redsquare, rocket, sewer, ship, stalingrad, tankdrivecountry, tankdrivetown, training, trainstation, truckride |
| Askerleri uzak tutma / Keeping men away | `avoid` | brecourt, burnville, dawnville, hurtgen, pegasusday, redsquare |
| Kırılan cam / Breaking glass | block: glass | carride |
| Uzaklığa göre gizleme / Hiding by distance | fog distance | pegasusnight |
| Konvoy, takip, araç yolu / Convoys, chases, vehicle paths | vehicle: ahead, chase, speed; scenes chase2, crash, escape | airfield, berlin, carride, chateau, credits, dam, dawnville, factory, hurtgen, pathfinder, pegasusday, powcamp, railyard, rocket, stalingrad, truckride |
| Panzerfaust / Panzerfaust | vehicle: panzerfaust man, `rocket` | airfield, carride, dam, dawnville, pavlov, pegasusday, railyard, truckride |
| Kaza, kırılan çit / Crashes, fences that break | vehicle: driver dies, wall: breaks, `flip` | airfield, carride, dam, dawnville, pegasusnight, powcamp, training, truckride |
| Kapı açma, kırma, patlatma / Doors opened, kicked, blown | `door`, `breakdoor` | airfield, brecourt, burnville, chateau, credits, dam, dawnville, factory, pathfinder, pavlov, powcamp, rocket, ship, training |
| Asansör / Lifts | block + `move` | dam |
| Tuş ipucu / Key hints | `keyhint` | burnville, carride, dawnville, pathfinder, pegasusnight, tankdrivecountry, training |
| Oyuncunun bastığı tuş / Keys the player presses | event `pressed` | carride |
| Silah alma / Weapons taken away | `take`, `strip` | airfield, carride, credits, dawnville, pegasusnight, stalingrad, training, truckride |
| Oyuncunun silahı / Which weapon the player has | event `gotgun`, condition `hasgun` | airfield, carride, chateau, dam, dawnville, powcamp, railyard, redsquare, rocket, stalingrad, training, truckride |
| Duruş ve yana eğilme izni / Stances and leaning allowed | `stance`, `lean` | carride, dawnville, pathfinder, pegasusday, pegasusnight, powcamp, redsquare, sewer, stalingrad |
| Görevi listeden silme / Objectives removed | `objdel` | pegasusday |
| Aracın sarsılması / Vehicles shaken | `vjolt` | airfield, carride |
| Oyuncunun sarsılması / Player jolted | `jolt` | pegasusday |
| Uçan miğfer / Helmets that fly off | `helmet` | brecourt |
| Fırlayan eşya / Objects thrown | `toss` | brecourt, factory, stalingrad |
| Film / Films | `video` | berlin, credits, factory, stalingrad |
| Topun hedefe dönmesi / Gun turned to the target | event `aimed` | carride, dawnville, hurtgen |
