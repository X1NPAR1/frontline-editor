import { bracketFault } from './gsctext.ts'
/** Finds mistakes before the build, in plain words. */
import type { Assets, Built } from './compile.ts'
import { needsPlain } from './compile.ts'
import { ACTS, CONDS, EVENTS } from './blocks.ts'
import { tagsOf, KINDS, VEH, defaults } from './schema.ts'
import type { Act, Field, L, Obj, Project } from './schema.ts'
import { Ground, linePts, solidTest, wallBrushes, worldPos } from './world.ts'
import { buildHouse } from './house.ts'
import { Xf, stretchBox } from './mapfile.ts'
export interface Issue { lv: 'error' | 'warn' | 'info'; m: L; obj?: string; ev?: string; talk?: string; gsc?: { f: string; line: number } }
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
  const pl = live.filter(q => q.t === 'player'); if (!pl.length && !p.whole) add('error', 'Oyuncu başlangıcı yok. Asker sekmesinden koy.', 'There is no player start. Place one from the Soldiers tab.'); if (pl.length > 1) add('warn', 'Birden çok oyuncu başlangıcı var, ilki kullanılır.', 'More than one player start; the first is used.', { obj: pl[1].id })
  const g = new Ground(p, q => stretchBox(A.building(q.d.b)?.box, q.d)), H = g.half, solids = live.flatMap(q => q.t === 'wall' ? wallBrushes(q, g) : q.t === 'house' ? (() => { const a = worldPos(g, q), x = new Xf(q.yaw, [a[0], a[1], a[2] + 6]); return buildHouse(q).prims.map(b => b.moved(x)) })() : []), hit = solidTest(solids)
  let men = 0
  for (const q of live) {
    const w: [string, string] = [nm(q), nme(q)], x = { obj: q.id }, k = KINDS[q.t]; fields(k.fields, q.d, w, x)
    if (Math.abs(q.p[0]) > H - 32 || Math.abs(q.p[1]) > H - 32) add('error', `${w[0]} haritanın dışında.`, `${w[1]} is outside the map.`, x)
    if (['soldier', 'player', 'wp', 'cover'].includes(q.t)) { const a = worldPos(g, q); if (hit(a[0], a[1], a[2], 15)) add('error', `${w[0]} bir duvarın içinde.`, `${w[1]} is inside a wall.`, x) }
    if (k.poly && linePts(q).length < 2) add('error', `${w[0]}: çizgi tek nokta.`, `${w[1]}: the line has only one point.`, x)
    if (q.t === 'soldier') { if (q.d.start !== 'event') men += q.d.count; else if (!JSON.stringify([p.events, p.objs.map(z => z.d.acts)]).includes(`"u":"${q.id}"`)) add('warn', `${w[0]} gizli ama hiçbir olay onu getirmiyor.`, `${w[1]} is hidden and no event brings it in.`, x) }
    if (q.t === 'vehicle') { if (VEH[q.d.veh]?.air && !q.d.route) add('error', `${w[0]}: uçak için araç yolu gerekli.`, `${w[1]}: a plane needs a vehicle route.`, x); if (q.d.start === 'event' && !JSON.stringify([p.events, p.objs.map(z => z.d.acts)]).includes(`"u":"${q.id}"`)) add('warn', `${w[0]} gizli ama hiçbir olay onu getirmiyor.`, `${w[1]} is hidden and no event brings it in.`, x) }
    if (q.t === 'wp' && !(q.d.links?.length) && !live.some(z => (z.d.links ?? []).some((l: any) => l.to === q.id)) && !JSON.stringify([p.events, p.objs.map(z => ({ ...z.d, pts: 0 }))]).includes(`"${q.id}"`)) add('info', `${w[0]} hiçbir yere bağlı değil.`, `${w[1]} is not connected to anything.`, x)
    if ((q.t === 'wp' || q.t === 'vwp') && (q.d.links ?? []).some((l: any) => !ids.has(l.to))) add('warn', `${w[0]} silinmiş bir noktaya bağlı.`, `${w[1]} links to a deleted point.`, x)
  }
  if (men > 40) add('warn', `Başlangıçta ${men} asker var. Oyun aynı anda yaklaşık 40 askeri kaldırır; kalanı sıra bekler.`, `${men} soldiers at the start. The game handles about 40 at once; the rest wait.`)
  for (const e of p.events) { const w: [string, string] = [e.name || EVENTS[e.on.t].l[0], e.name || EVENTS[e.on.t].l[1]], x = { ev: e.id }; fields(EVENTS[e.on.t].f, e.on.a, w, x); for (const c of e.conds) fields(CONDS[c.t].f, c.a, w, x); acts(e.acts, w, x); if (!e.acts.length) add('warn', `${w[0]}: yapılacak bir şey eklenmemiş.`, `${w[1]}: no actions.`, x) }
  for (const t of p.talks) for (const l of t.lines) { if (!l.sound && !l.text) add('warn', `${t.name}: boş bir replik var.`, `${t.name}: a line is empty.`, { talk: t.id }); if (l.who && !refOk(l.who)) add('error', `${t.name}: konuşan silinmiş.`, `${t.name}: the speaker was deleted.`, { talk: t.id }) }
  if (!p.whole && !p.events.some(e => JSON.stringify(e.acts).includes('"t":"win"'))) add('info', 'Bölümü bitiren bir olay yok. Oyun sen kapatana kadar sürer.', 'No event ends the mission. It runs until you quit.')
  if (b) { for (const i of b.empty) { const q = ids.get(i)!; add('error', `${nm(q)}: arkasında kesilecek duvar yok. Bir binanın, duvarın ya da bloğun üstüne çiz${p.base ? ' (orijinal haritanın kendi duvarları kesilemez)' : ''}.`, `${nme(q)}: there is no wall behind it. Draw it on a building, a wall or a block${p.base ? ' (walls of the original map itself cannot be cut)' : ''}.`, { obj: i }) }
    for (const h of b.heavy) add('warn', `“${h.split('@').pop()}” dokusu çok fazla yerde kullanılmış. Oyun haritayı açamayabilir: birkaç binanın duvarını ya da kenar dokusunu değiştir.`, `The texture “${h.split('@').pop()}” is used too often. The game may fail to load the map: change the wall or trim of some buildings.`)
    for (const m of b.missing) add('error', `Oyunda bulunamadı: ${m}`, `Not found in the game: ${m}`); if (b.stats.nodes >= 1900) add('info', 'Yürüme noktası sınırına ulaşıldı; uzak yerlerde askerler yürüyemeyebilir.', 'Path node limit reached; soldiers may not walk in far places.') }
  const R = { error: 0, warn: 1, info: 2 }; return o.sort((a, b) => R[a.lv] - R[b.lv])
}
