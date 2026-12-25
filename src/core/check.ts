import { fix } from './fixes.ts'
import type { Fix } from './fixes.ts'
import { bracketFault } from './gsctext.ts'
/** Finds mistakes before the build, in plain words. */
import type { Assets, Built } from './compile.ts'
import { needsPlain } from './compile.ts'
import { ACTS, CONDS, EVENTS } from './blocks.ts'
import { tagsOf, KINDS, VEH, defaults } from './schema.ts'
import type { Act, Field, L, Obj, Project, Vec } from './schema.ts'
import { Ground, linePts, solidTest, wallBrushes, worldPos } from './world.ts'
import { buildHouse } from './house.ts'
import { areaPosts, garrisons, placeOf, planNeeds, stockOf } from './posts.ts'
import { Xf, stretchBox } from './mapfile.ts'
export interface Issue { lv: 'error' | 'warn' | 'info'; m: L; obj?: string; ev?: string; talk?: string; gsc?: { f: string; line: number }; fix?: Fix[]; /** a scene to open */ scene?: string; /** places to show on the map */ spots?: Vec[] }
export function check(p: Project, A: Assets, b?: Built): Issue[] {
  const o: Issue[] = [], ids = new Map(p.objs.map(q => [q.id, q])), groups = new Set(p.objs.flatMap(q => tagsOf(q.d))), live = p.objs.filter(q => !q.hidden), nm = (q: Obj) => q.name || KINDS[q.t].l[0] + ' ' + q.id, nme = (q: Obj) => q.name || KINDS[q.t].l[1] + ' ' + q.id
  const add = (lv: Issue['lv'], tr: string, en: string, x: Partial<Issue> = {}) => o.push({ lv, m: [tr, en], ...x })
  const refOk = (v: string) => !v || v.startsWith('@') || ids.has(v.split(':')[0]) || (v.startsWith('#') && groups.has(v.slice(1))) || p.events.some(e => e.id === v) || p.talks.some(t => t.id === v)
  const fields = (fs: Field[], d: any, where: [string, string], x: Partial<Issue>) => { const full = { ...defaults(fs), ...d }; for (const f of fs) { if (f.show && !f.show(full)) continue; const v = full[f.k]
    if (f.f === 'ref') { if (!v && !f.opt) add('error', `${where[0]}: “${f.l[0]}” seçilmemiş.`, `${where[1]}: “${f.l[1]}” is not set.`, x); else if (v && !refOk(v)) add('error', `${where[0]}: “${f.l[0]}” silinmiş bir şeyi gösteriyor.`, `${where[1]}: “${f.l[1]}” points to something deleted.`, x) }
    if (['sound', 'anim', 'model', 'fx'].includes(f.f) && !v && !f.opt && !f.adv) add('error', `${where[0]}: “${f.l[0]}” boş.`, `${where[1]}: “${f.l[1]}” is empty.`, x)
    if (f.f === 'refs') { const L = (v ?? []) as string[]; if (!L.length && !f.opt) add('error', `${where[0]}: “${f.l[0]}” seçilmemiş.`, `${where[1]}: “${f.l[1]}” is not set.`, x); else if (L.some(q => !ids.has(q))) add('error', `${where[0]}: “${f.l[0]}” silinmiş bir şeyi gösteriyor.`, `${where[1]}: “${f.l[1]}” points to something deleted.`, x) }
    if (f.f === 'acts') acts(v ?? [], where, x)
    if (f.f === 'long' && v && needsPlain(v)) add('info', `${where[0]}: oyun yazı tipinde ğ, ş, ı, İ yok; g, s, i olarak yazılacak.`, `${where[1]}: the game font has no ğ ş ı İ; plain letters are used.`, x) } }
  const acts = (l: Act[], where: [string, string], x: Partial<Issue>) => { for (const a of l) if (!a.off && ACTS[a.t]) fields(ACTS[a.t].f, a.a, [`${where[0]} › ${ACTS[a.t].l[0]}`, `${where[1]} › ${ACTS[a.t].l[1]}`], x) }
  if (p.whole) for (const [n, x] of Object.entries(p.gsc ?? {})) { const e = bracketFault(x); if (e) add('error', `${n}, ${e.line}. satır: ${e.m[0]}.`, `${n}, line ${e.line}: ${e.m[1]}.`, { gsc: { f: n, line: e.line } }) }
  const g = new Ground(p, q => stretchBox(A.building(q.d.b)?.box, q.d)), H = g.half, solids = live.flatMap(q => q.t === 'wall' ? wallBrushes(q, g) : q.t === 'house' ? (() => { const a = worldPos(g, q), x = new Xf(q.yaw, [a[0], a[1], a[2] + 6]); return buildHouse(q).prims.map(b => b.moved(x)) })() : []), hit = solidTest(solids)
  /** the nearest place where a man can stand */
  const people = live.filter(q => ['soldier', 'vehicle', 'mg', 'player', 'prop'].includes(q.t)).map(q => [q.p[0], q.p[1], q.t === 'vehicle' ? 190 : q.t === 'player' || q.t === 'soldier' ? 60 : 40, q.id] as [number, number, number, string])
  const free = (a: Vec, z = 0, self = ''): Vec | null => { for (let r = 0; r < 900; r += 20) for (let i = 0; i < (r ? 16 : 1); i++) { const x = Math.round(a[0] + Math.cos(i * Math.PI / 8) * r), y = Math.round(a[1] + Math.sin(i * Math.PI / 8) * r); if (Math.abs(x) > H - 48 || Math.abs(y) > H - 48) continue; g.from(a[2]); if (people.some(q => q[3] !== self && Math.hypot(q[0] - x, q[1] - y) < q[2])) continue; const h = worldPos(g, { p: [x, y, z] } as Obj); if (!hit(h[0], h[1], h[2], 18)) return [x, y, z] } return null }
  const pl = live.filter(q => q.t === 'player'); if (!pl.length && !p.whole) { const at = p.base ? null : free([0, 0, 0]); add('error', 'Oyuncunun başlayacağı yer yok. Oyun nerede başlayacağını bilemez.', 'There is no place for the player to start.', at ? { fix: [fix('player', at)] } : {}) } if (pl.length > 1) add('warn', 'Birden çok oyuncu başlangıcı var. Yalnız ilki kullanılır.', 'More than one player start; the first is used.', { obj: pl[1].id, fix: [fix('single')] })
  const calls = JSON.stringify([p.events.map(e => e.acts), p.objs.map(z => z.d.acts)]), called = (id: string) => calls.includes(`"u":"${id}"`) || new RegExp(`"l":\\[[^\\]]*"${id}"`).test(calls)
  for (const s of p.scenes ?? []) if (s.steps.length && !s.when.t) add('warn', `“${s.name}” sahnesinin ne zaman başlayacağı seçilmemiş. Oyunda hiç başlamaz.`, `It is not set when the scene “${s.name}” starts. It will never start.`, { scene: s.id })
  for (const a of garrisons(p)) { const h = ids.get(a.o), who = ids.get(a.u); if (!h) continue; const x = { obj: h.id }, w = [nm(h), nme(h)]
    if (h.d.noin) { add('error', `Askerler “${w[0]}” içinde mevzi alacak ama bu binaya girilemez. “İçine girilemesin” ayarını kapat.`, `Men should take position in “${w[1]}” but nobody can go in. Turn “Nobody can go in” off.`, x); continue }
    if (h.t === 'zone') { if (!areaPosts(h, p, g, { model: n => A.model(n), building: q => A.building(q)?.nodes ?? null }).length) add('warn', `“${w[0]}” bölgesinde siper yok. Askerler ortada durur. Duvar, kum torbası ya da siper noktası koy.`, `There is no cover in “${w[1]}”. The men stay in the middle. Put a wall, sandbags or a cover point there.`, x); continue }
    const P = placeOf(h, h.t === 'building' ? stockOf(A, h.d.b) : null), n = planNeeds(P, a.plan ?? {}, !!a.m); if (!P.posts.length) add('warn', `“${w[0]}” içinde asker duracak yer bulunamadı.`, `No place for men was found in “${w[1]}”.`, x)
    else if (who?.t === 'soldier' && (who.d.count ?? 1) < n) add('warn', `“${w[0]}” içinde ${n} kişi mevzi alsın dedin ama “${nm(who)}” ${who.d.count ?? 1} kişi. Askerin “Kaç kişi?” ayarını artır.`, `You asked for ${n} men in “${w[1]}” but “${nme(who)}” is ${who.d.count ?? 1}. Raise “How many?”.`, { obj: who.id }) }
  let men = 0
  for (const q of live) {
    const w: [string, string] = [nm(q), nme(q)], x = { obj: q.id }, k = KINDS[q.t]; fields(k.fields, q.d, w, x)
    if (Math.abs(q.p[0]) > H - 32 || Math.abs(q.p[1]) > H - 32) add('error', `${w[0]} haritanın dışında.`, `${w[1]} is outside the map.`, { ...x, ...(k.poly ? {} : { fix: [fix('inside', [Math.max(48 - H, Math.min(H - 48, q.p[0])), Math.max(48 - H, Math.min(H - 48, q.p[1])), q.p[2]])] }) })
    if (['soldier', 'player', 'wp', 'cover'].includes(q.t)) { const a = worldPos(g, q); if (hit(a[0], a[1], a[2], 15)) { const at = free(q.p, q.p[2], q.id); add('error', `${w[0]} duvarın içinde duruyor. Oyunda sıkışır, kıpırdayamaz.`, `${w[1]} stands inside a wall and would be stuck.`, { ...x, ...(at ? { fix: [fix('aside', at)] } : {}) }) } }
    if (q.d.noin && (q.t === 'house' || q.t === 'building')) { const c = Math.cos(q.yaw * Math.PI / 180), s = Math.sin(q.yaw * Math.PI / 180), b = q.t === 'house' ? null : A.building(q.d.b)?.box, bw = b ? (b[2] - b[0]) / 2 * (q.d.sx ?? 1) : q.d.w / 2, bl = b ? (b[3] - b[1]) / 2 * (q.d.sy ?? 1) : q.d.l / 2; const inn = b ? undefined : live.find(z => ['soldier', 'player', 'item', 'use', 'mg'].includes(z.t) && Math.abs((z.p[0] - q.p[0]) * c + (z.p[1] - q.p[1]) * s) < bw - 14 && Math.abs(-(z.p[0] - q.p[0]) * s + (z.p[1] - q.p[1]) * c) < bl - 14 && z.p[2] < q.p[2] + (q.d.fl ?? 1) * 136), door = JSON.stringify(p.events).includes(`"${q.id}:`); if (inn || door) add('error', inn ? `${w[0]} “İçine girilemez” ama içinde ${nm(inn)} var.` : `${w[0]} “İçine girilemez” ama bir sahne onun kapısını kullanıyor.`, inn ? `${w[1]} cannot be entered, but ${nme(inn)} is inside.` : `${w[1]} cannot be entered, but a scene uses its door.`, { ...x, fix: [fix('enter')] }) }
    if (k.poly && linePts(q).length < 2) add('error', `${w[0]}: çizgi tek nokta.`, `${w[1]}: the line has only one point.`, x)
    if (q.t === 'soldier') { if (q.d.start !== 'event') men += q.d.count; else if (!called(q.id)) add('warn', `${w[0]} oyunda hiç görünmeyecek. Gizli duruyor ve onu çağıran bir şey yok. Ne zaman gelsin?`, `${w[1]} will never appear in the game. It is hidden and nothing calls it. When should it come?`, { ...x, fix: [fix('now'), fix('zone')] }) }
    if (q.t === 'vehicle') { if (VEH[q.d.veh]?.air && !q.d.route) add('error', `${w[0]}: uçağın uçacağı yol yok.`, `${w[1]}: the plane has no route to fly.`, { ...x, fix: [fix('route')] }); else if (q.d.veh === 'truck' && !q.d.route && (q.d.start === 'event' || q.d.men?.some?.((m: string, i: number) => i && m)) && !new RegExp(`"t":"(vgo|vroute|vdrive|board)"[^}]*"${q.id}"`).test(JSON.stringify(p.events))) add('info', `${w[0]}: gideceği yer yok. Olduğu yerde durur.`, `${w[1]} has nowhere to go. It stays where it is.`, { ...x, fix: [fix('route')] }); if (q.d.start === 'event' && !called(q.id)) add('warn', `${w[0]} oyunda hiç görünmeyecek. Gizli duruyor ve onu çağıran bir şey yok. Ne zaman gelsin?`, `${w[1]} will never appear in the game. It is hidden and nothing calls it. When should it come?`, { ...x, fix: [fix('now'), fix('zone')] }) }
    if (q.t === 'wp' && !(q.d.links?.length) && !live.some(z => (z.d.links ?? []).some((l: any) => l.to === q.id)) && !JSON.stringify([p.events, p.objs.map(z => ({ ...z.d, pts: 0 }))]).includes(`"${q.id}"`)) add('info', `${w[0]} hiçbir yere bağlı değil.`, `${w[1]} is not connected to anything.`, x)
    if ((q.t === 'wp' || q.t === 'vwp') && (q.d.links ?? []).some((l: any) => !ids.has(l.to))) add('warn', `${w[0]} silinmiş bir noktaya bağlı.`, `${w[1]} links to a deleted point.`, { ...x, fix: [fix('links')] })
  }
  if (men > 40) add('warn', `Başlangıçta ${men} asker var. Oyun aynı anda yaklaşık 40 askeri kaldırır; kalanı sıra bekler.`, `${men} soldiers at the start. The game handles about 40 at once; the rest wait.`)
  for (const e of p.events) { const w: [string, string] = [e.name || EVENTS[e.on.t].l[0], e.name || EVENTS[e.on.t].l[1]], x = { ev: e.id }; fields(EVENTS[e.on.t].f, e.on.a, w, x); for (const c of e.conds) fields(CONDS[c.t].f, c.a, w, x); acts(e.acts, w, x); if (!e.acts.length) add('warn', `${w[0]}: yapılacak bir şey eklenmemiş.`, `${w[1]}: no actions.`, { ...x, fix: [fix('drop')] })
    // one man alone at a door with enemies about: when he falls nobody opens it
    for (const c of e.acts) {
      if (c.t !== 'kick' || c.a.safe) continue
      const o = live.find(q => q.id === c.a.u && q.t === 'soldier'); if (!o || o.d.god || o.d.count > 1) continue
      const side = String(o.d.ai).split('_')[0], men = live.filter(q => q.t === 'soldier' && q !== o)
      if (men.some(q => String(q.d.ai).split('_')[0] === side)) continue
      if (side === 'axis' || men.some(q => String(q.d.ai).startsWith('axis'))) { const n = [nm(o), nme(o)]; add('warn', `${n[0]} kapıyı kırmadan vurulursa kapı kapalı kalır, çünkü yerine geçecek başka asker yok.`, `If ${n[1]} is shot before the door is open it stays shut: there is no other man of that side.`, { ...x, obj: o.id, fix: [fix('guard')] }) }
    } }
  for (const t of p.talks) for (const l of t.lines) { if (!l.sound && !l.text) add('warn', `${t.name}: boş bir replik var.`, `${t.name}: a line is empty.`, { talk: t.id, fix: [fix('lines')] }); if (l.who && !refOk(l.who)) add('error', `${t.name}: konuşan silinmiş.`, `${t.name}: the speaker was deleted.`, { talk: t.id }) }
  if (!p.whole && !p.events.some(e => JSON.stringify(e.acts).includes('"t":"win"'))) add('info', 'Bölümü bitiren bir olay yok. Oyun sen kapatana kadar sürer.', 'No event ends the mission. It runs until you quit.', { fix: [fix('win')] })
  if (b) { for (const i of b.empty) { const q = ids.get(i)!; add('error', `${nm(q)}: arkasında kesilecek duvar yok. Bir binanın, duvarın ya da bloğun üstüne çiz${p.base ? ' (orijinal haritanın kendi duvarları kesilemez)' : ''}.`, `${nme(q)}: there is no wall behind it. Draw it on a building, a wall or a block${p.base ? ' (walls of the original map itself cannot be cut)' : ''}.`, { obj: i }) }
    for (const h of b.heavy) add('warn', `“${h.split('@').pop()}” dokusu çok fazla yerde kullanılmış. Oyun haritayı açamayabilir: birkaç binanın duvarını ya da kenar dokusunu değiştir.`, `The texture “${h.split('@').pop()}” is used too often. The game may fail to load the map: change the wall or trim of some buildings.`)
    for (const m of b.missing) add('error', `Oyunda bulunamadı: ${m}`, `Not found in the game: ${m}`); if (b.far?.length) add('info', 'Harita çok büyük. Uzak köşelerde askerler yürümeyebilir.', 'The map is very large. Soldiers may not walk in the far corners.', { spots: b.far }) }
  const R = { error: 0, warn: 1, info: 2 }; return o.sort((a, b) => R[a.lv] - R[b.lv])
}
