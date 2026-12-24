"""Which script features each original mission uses, and what covers them in the editor.
python tools/coverage.py <folder with the scripts of your own game> > docs/original-scripts.md   (nothing of the scripts is copied)"""
import glob, os, re, sys
F = [  # pattern, TR, EN, editor feature
 (r'dospawn|stalingradspawn|spawner', 'Asker doğurma', 'Soldiers appear', 'soldier, `spawn`'),
 (r'_truck::|_halftrack|unload', 'Kamyonla gelip inme', 'Truck arrives and unloads', 'vehicle, `unload`'),
 (r'_tiger::|_panzeriv::|_t34::|fireturret', 'Tank ve top ateşi', 'Tanks and guns', '`vfire`, `vtarget`, `vshot`'),
 (r'tank_?killer|tigertank_', 'Tankı içeriden patlatma', 'Tank blown up from the hatch', '`tankhunt`'),
 (r'_mg42|mg42', 'MG42 ekipleri', 'MG42 crews', 'mg'),
 (r'_mortarteam|mortarteam|granatwerfer', 'Havan ekibi', 'Mortar team', 'live: mortar'),
 (r'_mortar::|mortar', 'Havan yağmuru', 'Mortar fire', '`mortar`'),
 (r'_flak::|flakpanzer|flak88|_panzer::|flakvierling', 'Uçaksavar ve bomba', 'Flak and charges', 'flak, `use`'),
 (r'_stuka|_condor|c47|_plane', 'Uçaklar', 'Planes', '`airraid`, vehicle'),
 (r'exploder', 'Patlayan duvar ve yıkım', 'Blown walls and wreckage', '`collapse`, `boom`'),
 (r'_treefall|treefall', 'Devrilen ağaç / direk', 'Falling trees and poles', '`topple`'),
 (r'_bombs|bomb', 'Bomba kurma', 'Planting bombs', 'use: bomb, defuse'),
 (r'_documents|documents', 'Belge alma', 'Picking up papers', 'use: take'),
 (r'_minefields|minefield', 'Mayın tarlası', 'Minefields', 'zone: mines'),
 (r'_patrol|patrolwalk', 'Devriye', 'Patrols', 'soldier: patrol'),
 (r'friendlychain|friendly_?chain|setfriendlychain', 'Oyuncuyu izleyen ekip', 'Squad that follows', 'soldier: squad, relief'),
 (r'animscripted|anim_single|anim_loop', 'Canlandırmalı sahne', 'Animated scenes', '`anim`, live'),
 (r'chess|pisser|spotter|wounded_|medic', 'Bekleyen, yaralı, sıhhiye', 'Idle men, wounded, medics', 'live'),
 (r'wounded_drag|dragger', 'Yaralı sürükleme', 'Dragging a wounded man', '`drag`'),
 (r'parachute|airborne_landing', 'Paraşüt', 'Parachutes', 'player / soldier: chute'),
 (r'_drones|drone', 'Kalabalık hücum', 'Crowds', '`crowd`'),
 (r'searchlight', 'Projektör', 'Searchlights', '`search`'),
 (r'objective_', 'Görev listesi', 'Objectives', '`obj`, `objdone`, `objleft`'),
 (r'playsound|dialog|facialanim|saysound|anim_single', 'Konuşma ve sesler', 'Speech and sounds', '`talk`, `say`, `sound`'),
 (r'musicplay|musicstop', 'Müzik', 'Music', '`music`'),
 (r'setreverb|deactivatereverb', 'Yankı', 'Echo', '`reverb`'),
 (r'shellshock', 'Patlama sersemliği', 'Shell shock', '`shock`'),
 (r'linkto|playerlinkto|useby', 'Oyuncuyu araca / kameraya bağlama', 'Player tied to a vehicle or camera', '`ride`, `cam`'),
 (r'_tankdrive', 'Oyuncunun tank sürmesi', 'Player drives a tank', '`drive`'),
 (r'newhudelem|hudelem', 'Ekran yazısı ve sayaç', 'Text and clocks on screen', '`hint`, `title`, `timer`'),
 (r'autosave|savegame', 'Kayıt noktası', 'Checkpoints', '`save`'),
 (r'changelevel|missionsuccess', 'Sonraki bölüme geçiş', 'Next mission', '`win`'),
 (r'missionfailed', 'Bölümü kaybetme', 'Mission failed', '`lose`, `leash`'),
 (r'setexpfog|setcullfog', 'Sis', 'Fog', '`fog`, sky'),
 (r'badplace', 'Askerleri uzak tutma', 'Keeping men away', '`avoid`'),
 (r'_window::|glass_shatter', 'Kırılan cam', 'Breaking glass', 'block: glass'),
 (r'setculldist', 'Uzaklığa göre gizleme', 'Hiding by distance', 'fog distance'),
 (r'kubelwagon|kubelwagen|_truck|vehicle.*chase|setspeed', 'Konvoy, takip, araç yolu', 'Convoys, chases, vehicle paths', 'vehicle: ahead, chase, speed; scenes chase2, crash, escape'),
 (r'panzerfaust', 'Panzerfaust', 'Panzerfaust', 'vehicle: panzerfaust man, `rocket`'),
 (r'fence|crash', 'Kaza, kırılan çit', 'Crashes, fences that break', 'vehicle: driver dies, wall: breaks, `flip`'),
 (r'door', 'Kapı açma, kırma, patlatma', 'Doors opened, kicked, blown', '`door`, `breakdoor`'),
 (r'elevator', 'Asansör', 'Lifts', 'block + `move`'),
]
d = sys.argv[1]; bad = re.compile(r'^(_|MP_)|_(anim|fx|sound|camera|voice|traces|drones|export)\.gsc$')
M = [os.path.basename(f)[:-4] for f in sorted(glob.glob(d + '/*.gsc')) if not bad.search(os.path.basename(f))]
T = {m: '\n'.join(open(f, encoding='latin1').read().lower() for f in glob.glob(f'{d}/{m}*.gsc')) for m in M}
o = ['# Orijinal görevler ve editördeki karşılıkları / Original missions and what covers them', '',
 'Bu tablo oyunun kendi betikleri taranarak üretilir (`tools/coverage.py`); betiklerin içeriği burada yoktur. Bir özelliğin adı betikte geçiyorsa sayılır, bu yüzden tablo kapsamı gösterir, birebir davranışı değil.',
 '', 'Made by scanning the scripts of the game; none of their content is copied. A mission counts when the name of the feature occurs in its scripts, so this shows coverage, not identical behaviour.', '',
 '| Özellik / Feature | Editörde / In the editor | Görevler / Missions |', '|---|---|---|']
for p, tr, en, ed in F:
    l = [m for m in M if re.search(p, T[m])]
    o.append(f"| {tr} / {en} | {ed or '**henüz yok / not yet**'} | {', '.join(l) or '-'} |")
sys.stdout.reconfigure(encoding='utf8', newline='\n'); print('\n'.join(o))
