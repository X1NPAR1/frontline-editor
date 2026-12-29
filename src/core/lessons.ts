/** Lessons in map design, from the first idea to the last test. Read by a person of ten; the pictures are drawn by ideas.tsx. */
import type { L } from './schema.ts'
export interface Lesson { id: string; part: 'plan' | 'a' | 'b' | 'c' | 'craft' | 'test'; pic?: 'curve' | 'map' | 'flank' | 'cover' | 'way'; l: L; /** in one sentence */ s: L; /** what to do, step by step */ d: L[]; /** what beginners get wrong */ no?: L }
export const LPARTS: [Lesson['part'], L][] = [['plan', ['Başlamadan önce', 'Before you begin']], ['a', ['Giriş', 'Beginning']], ['b', ['Gelişme', 'Middle']], ['c', ['Sonuç', 'End']], ['craft', ['Haritayı kurarken', 'Building the map']], ['test', ['Bitirirken', 'Finishing']]]
export const LESSONS: Lesson[] = [
  { id: 'story', part: 'plan', pic: 'curve', l: ['Görev üç bölümdür', 'A mission has three parts'], s: ['Giriş merak ettirir, gelişme zorlaştırır, sonuç rahatlatır.', 'The beginning makes you curious, the middle gets harder, the end lets you breathe.'], d: [
    ['Giriş görevin beşte biri olsun: oyuncu nerede olduğunu ve ne yapacağını öğrenir.', 'Let the beginning be a fifth of the mission: the player learns where he is and what to do.'],
    ['Gelişme en uzun bölümdür: iki ya da üç farklı çatışma, aralarında sakin yerler.', 'The middle is the longest part: two or three different fights with quiet places between them.'],
    ['Sonuç kısa ve büyüktür: en zor çatışma, sonra hemen bitiş.', 'The end is short and big: the hardest fight, and then it is over soon.']], no: ['Her yere aynı sayıda düşman koyma. Hep aynı gerginlik bir süre sonra sıkar.', 'Do not put the same number of enemies everywhere. The same tension all the time gets dull.'] },
  { id: 'one', part: 'plan', l: ['Tek cümleyle başla', 'Begin with one sentence'], s: ['“Oyuncu nerede, ne yapıyor, ne ters gidiyor?”', '“Where is the player, what does he do, what goes wrong?”'], d: [
    ['Örnek: “Köydeki telsizi sustururken yoldan tank gelir.”', 'Example: “While he silences the radio in the village, a tank comes down the road.”'],
    ['Cümleni bulamazsan Fikir bul sayfasındaki zarı at. Beğendiğin satırı tut, ötekileri değiştir.', 'If you have none, roll one on the Find an idea page. Hold the lines you like and change the others.'],
    ['Cümlende geçmeyen şeyi haritaya koyma. İlk haritan küçük olsun: bir sokak ve beş ev yeter.', 'Leave out what is not in your sentence. Keep the first map small: one street and five houses are enough.']] },
  { id: 'paper', part: 'plan', pic: 'map', l: ['Önce kuş bakışı çiz', 'Draw it from above first'], s: ['Başlangıç, üç durak ve bitiş. Aralarını bir yolla birleştir.', 'A start, three stops and an end. Join them with one road.'], d: [
    ['Haritaya önce oyuncu başlangıcını ve son hedefi koy. Araları en az 60 metre olsun.', 'Place the player start and the last goal first, at least 60 metres apart.'],
    ['Araya üç durak seç: ilk çatışma, asıl iş, sürpriz.', 'Choose three stops between them: first fight, main job, surprise.'],
    ['Yolu düz çizme. Kıvrılan yolda her dönemeçten sonra yeni bir şey görünür.', 'Do not draw the road straight. On a winding road something new shows after every bend.']], no: ['Evleri dizmekle başlama. Yol belli olmadan konan ev sonra hep yer değiştirir.', 'Do not begin by lining up houses. A house placed before the road always has to move later.'] },
  { id: 'calm', part: 'a', l: ['İlk yarım dakika sakin geçsin', 'Keep the first half minute calm'], s: ['Oyuncu çevresine bakar, nereye gideceğini anlar.', 'The player looks around and sees where to go.'], d: [
    ['En yakın düşman en az 25 metre uzakta olsun ya da sonradan gelsin.', 'Keep the nearest enemy at least 25 metres away or let him come later.'],
    ['Komutana iki kısa cümle söylet: nereye gidiyoruz, neden.', 'Give the officer two short sentences: where we go and why.'],
    ['Uzaktan bir ses ya da duman koy. Savaşın yakın olduğu hissedilir.', 'Add a sound or smoke far away. One feels that the war is near.']] },
  { id: 'show', part: 'a', pic: 'way', l: ['Hedefi baştan göster', 'Show the goal at the start'], s: ['Yüksek bir yer her yerden görünür ve yolu bulmaya yarar.', 'A high place is seen from everywhere and helps to find the way.'], d: [
    ['Hedefin yanına kilise, değirmen ya da üç katlı bir ev koy.', 'Put a church, a mill or a house of three storeys beside the goal.'],
    ['Başlangıçtan bakınca arada onu kapatan bir şey olmasın.', 'Leave nothing in the way that hides it from the start.'],
    ['Yolu, çiti ve ışığı o yöne doğru çiz. Göz bunları izler.', 'Let the road, the fences and the lamps lead there. The eye follows them.']] },
  { id: 'first', part: 'a', l: ['İlk çatışma kolay olsun', 'Make the first fight easy'], s: ['İki üç düşman, bol siper. Oyuncu ısınır.', 'Two or three enemies and much cover. The player warms up.'], d: [
    ['Düşmanlar oyuncuyu görmeden önce oyuncu onları görsün.', 'Let the player see them before they see him.'],
    ['Oyuncunun geldiği yerde sağlam bir duvar bulunsun.', 'Have a solid wall where the player arrives.'],
    ['Bitince küçük bir ödül koy: mermi ya da yeni bir silah.', 'Leave a small reward afterwards: ammunition or a new weapon.']] },
  { id: 'change', part: 'b', l: ['Her çatışma başka olsun', 'Make every fight different'], s: ['Aynı şeyi iki kez yaptırma.', 'Do not ask for the same thing twice.'], d: [
    ['Biri sokakta, biri evin içinde, biri uzaktan olsun.', 'One in the street, one inside a house, one from far away.'],
    ['Bir kez oyuncu saldırsın, bir kez savunsun.', 'Let the player attack once and defend once.'],
    ['Her seferinde yalnız bir yenilik ekle: önce MG, sonra keskin nişancı, sonra tank.', 'Add only one new thing at a time: first an MG, then a sniper, then a tank.']] },
  { id: 'flank', part: 'b', pic: 'flank', l: ['MG’ye ikinci bir yol aç', 'Give an MG a second way'], s: ['Önden gidilmez, yandan gidilir. Oyuncu kendini akıllı hisseder.', 'Not from the front, but from the side. The player feels clever.'], d: [
    ['MG’yi yolun sonuna, yolu gören bir yere koy.', 'Put the MG at the end of the road, where it sees the whole road.'],
    ['Yandaki evden ya da duvarın arkasından geçen bir yol bırak.', 'Leave a way through the house beside it or behind a wall.'],
    ['Bu yolun ağzı MG’nin ateşinden önce gelsin ki oyuncu görsün.', 'Let that way begin before the fire of the MG, so that the player sees it.']], no: ['Tek yol bırakıp üstüne MG koyma. Oyuncu ölür ve neden öldüğünü anlamaz.', 'Do not put an MG on the only way. The player dies and does not know why.'] },
  { id: 'rest', part: 'b', l: ['Dinlenme yeri bırak', 'Leave a place to rest'], s: ['Zor çatışmadan sonra bir dakika kimse ateş etmesin.', 'After a hard fight nobody shoots for a minute.'], d: [
    ['Küçük bir ev ya da avlu seç. İçine sağlık paketi ve mermi koy.', 'Choose a small house or a yard with a health pack and ammunition.'],
    ['Buraya bir kayıt noktası ekle. Ölen oyuncu en baştan başlamasın.', 'Add a save point here, so that nobody has to begin again.'],
    ['Dostlar burada konuşsun: sıradaki işi anlatsınlar.', 'Let the friends talk here and tell what comes next.']] },
  { id: 'surprise', part: 'b', l: ['Bir şey ters gitsin', 'Let something go wrong'], s: ['İş bitti sanılırken plan değişir.', 'It seems done, and then the plan changes.'], d: [
    ['Asıl iş bitince karşı saldırı, tank ya da kapanan yol getir.', 'After the main job bring a counter-attack, a tank or a blocked road.'],
    ['Önce haber ver: motor sesi, bir bağırış, duman.', 'Give a sign first: an engine, a shout, smoke.'],
    ['Çözümü yakına koy: tank geliyorsa panzerfaust görünür bir yerde dursun.', 'Put the answer close by: when a tank comes, a panzerfaust lies in plain sight.']] },
  { id: 'last', part: 'c', l: ['Son çatışma en büyüğüdür', 'The last fight is the biggest'], s: ['Öğrendiği her şeyi burada kullanır.', 'Everything learned is used here.'], d: [
    ['Oyuncunun baştan beri gördüğü yerde olsun: tepe, meydan, kilise.', 'Hold it at the place seen since the start: the hill, the square, the church.'],
    ['Düşman iki ya da üç dalgada, başka başka yönlerden gelsin.', 'Let the enemy come in two or three waves from different sides.'],
    ['Aynı anda 10-14 düşman yeter. Fazlası oyunu zorlaştırmaz, karıştırır.', '10 to 14 enemies at a time are enough. More make a muddle, not a challenge.']] },
  { id: 'finish', part: 'c', l: ['Hemen ve güzel bitir', 'End soon and well'], s: ['Son düşmandan sonra uzun yürüyüş olmasın.', 'No long walk after the last enemy.'], d: [
    ['Dostlar toplansın, komutan tek cümle söylesin.', 'The friends gather and the officer says one sentence.'],
    ['Oyuncu yaptığının sonucunu görsün: patlayan depo, dikilen bayrak, gelen kamyonlar.', 'Show what the player achieved: the depot that blows up, the flag, the trucks.'],
    ['Bölümü bitiren olayı eklemeyi unutma. Yoksa görev hiç bitmez.', 'Do not forget the event that ends the mission, or it never ends.']] },
  { id: 'cover', part: 'craft', pic: 'cover', l: ['Siperden sipere yürünsün', 'From cover to cover'], s: ['İki siper arası 3-6 metre olsun.', 'Keep 3 to 6 metres from one cover to the next.'], d: [
    ['Duvar, sandık, araba, enkaz ve kapı köşesi siperdir. Çeşitlerini karıştır.', 'Walls, crates, cars, rubble and door corners are cover. Mix them.'],
    ['Düşmana da siper ver. Açıkta duran asker hem kolay ölür hem gerçekçi durmaz.', 'Give the enemy cover too. A man in the open dies easily and looks wrong.'],
    ['Büyük boş alan bırakacaksan bunun bir nedeni olsun: MG ya da tank alanı.', 'If you leave a large open space, have a reason: the field of an MG or a tank.']] },
  { id: 'size', part: 'craft', l: ['Ölçüler', 'Sizes'], s: ['Gerçekte ne kadarsa oyunda da o kadar.', 'As large as in the real world.'], d: [
    ['Sokak 6-9 metre, avlu 15-20 metre, köy meydanı 25-35 metre geniş olsun.', 'A street is 6 to 9 metres wide, a yard 15 to 20, a village square 25 to 35.'],
    ['Tank yolu en az 5 metre, dönemeçleri geniş olsun.', 'A road for a tank is at least 5 metres wide with wide bends.'],
    ['Küçük harita dolu görünür, büyük harita boş kalır. Kararsızsan küçült.', 'A small map looks full, a large one stays empty. If in doubt, make it smaller.']] },
  { id: 'real', part: 'craft', l: ['Yer yaşanmış görünsün', 'Make it look lived in'], s: ['Her evin bir sahibi, her enkazın bir nedeni vardır.', 'Every house has an owner, every ruin a reason.'], d: [
    ['Evleri aynı yöne dizme. Biraz döndür, yüksekliklerini ve çatılarını değiştir.', 'Do not line all houses up. Turn them a little, vary heights and roofs.'],
    ['Eşyaları üçer beşer kümele: iki fıçı, bir sandık, yanında kürek.', 'Group things by threes and fives: two barrels, a crate, a shovel beside them.'],
    ['Haritanın kenarını ağaç, duvar ya da tepeyle kapat. Boşluk görünmesin.', 'Close the edge of the map with trees, walls or hills. No emptiness should show.']] },
  { id: 'light', part: 'craft', l: ['Işık yolu gösterir', 'Light shows the way'], s: ['Göz aydınlık yere gider.', 'The eye goes to what is bright.'], d: [
    ['Girilecek kapının yanına lamba koy, girilmeyecek yeri karanlık bırak.', 'Put a lamp at the door to enter and leave the others dark.'],
    ['Tek bir hava seç: sabah, yağmur ya da gece. Hepsi aynı anda olmaz.', 'Choose one mood: morning, rain or night, not all at once.'],
    ['Sis uzağı saklar ve haritayı büyük gösterir. Çok koyarsan düşman da görünmez.', 'Fog hides the distance and makes a map look larger. Too much hides the enemy too.']] },
  { id: 'play', part: 'test', l: ['Kur, oyna, düzelt', 'Build, play, change'], s: ['Her büyük eklemeden sonra bir kez oyna.', 'Play once after every large addition.'], d: [
    ['Önce süssüz oyna: kutular, yol ve düşmanlar yeter. Eğlenceliyse süsle.', 'Play without decoration first: boxes, the road and the enemies. Decorate when it is fun.'],
    ['Öldüğün yeri yaz. İki kez aynı yerde öldüysen oraya siper ekle ya da bir düşman çıkar.', 'Note where you die. Twice at the same place: add cover or take one enemy away.'],
    ['Bir arkadaşına oynat ve hiç konuşma. Nerede durup bakındıysa yol orada belli değildir.', 'Let a friend play and say nothing. Where they stop and look around, the way is not clear.']] },
  { id: 'list', part: 'test', l: ['Bitirmeden önce bak', 'Look once more'], s: ['Haritama bak sayfası eksikleri senin için bulur.', 'The Look at my map page finds what is missing.'], d: [
    ['Her görevin yazısı kısa ve açık mı?', 'Is the text of every objective short and clear?'],
    ['Oyuncu bir yere sıkışırsa çıkabiliyor mu?', 'Can the player get out when he is stuck?'],
    ['Zorluk seviyesini değiştirip bir kez daha oyna.', 'Change the difficulty and play it once more.']] }]
