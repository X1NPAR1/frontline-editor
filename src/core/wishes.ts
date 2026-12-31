/** Whole events people ask for most, in one click. What is still open is asked for afterwards. */
import { ACTS, CONDS, EVENTS } from './blocks.ts'
import { newEvent } from './defaults.ts'
import { ownNumbers } from './objn.ts'
import { onsOf, defaults } from './schema.ts'
import type { Block } from './blocks.ts'
import type { Act, Ev, Field, L, Project } from './schema.ts'
type A = [string, Record<string, any>?]
export interface Wish { id: string; l: L; s: L; on: A; acts: A[]; repeat?: boolean; /** a ready scene does it better: it is laid on the map */ ready?: string }
const W = (id: string, l: L, s: L, on: A, acts: A[], x: Partial<Wish> = {}): Wish => ({ id, l, s, on, acts, ...x })
export const WISHES: Wish[] = [
  W('come', ['Bölgeye girince askerler gelsin', 'Soldiers come when he enters a zone'], ['Oyuncu bölgeye girer, seçtiğin askerler ortaya çıkar.', 'The player enters the zone, the soldiers you choose appear.'], ['enter'], [['spawn']]),
  W('linger', ['Bölgede çok durunca havan düşsün', 'Mortars when he stays too long'], ['Bölgede 10 saniye durursa üstüne havan yağar.', 'After 10 seconds in the zone shells fall on him.'], ['stay', { sec: 10 }], [['mortar', { p: '@player', n: 4 }]], { repeat: true }),
  W('roam', ['Almanlar bölgede serbest dolaşsın', 'Germans move freely in an area'], ['Seçtiğin askerler bölgede gezer, düşmanı görünce siper alıp ateş eder. Her ikisini de değiştirebilirsin.', 'The soldiers you choose wander about the area and take cover as soon as they see an enemy. Both can be changed.'], ['start'], [['roam']]),
  W('forbid', ['Yasak bölge: girerse askerler vursun', 'Forbidden zone: soldiers shoot him'], ['Bölgeye girince ateş ederler, çıkınca keserler.', 'They fire when he enters and stop when he leaves.'], ['start'], [['leash', { mode: 'leave', sec: 2, how: 'men' }]], { ready: 'traitor' }),
  W('next', ['Hepsi ölünce görev tamamlansın', 'Objective done when all are dead'], ['Seçtiğin düşmanlar bitince görev tamam olur, oyun kaydedilir.', 'When the enemies you choose are dead the objective is done and the game saves.'], ['dead'], [['objdone'], ['save']]),
  W('zdead', ['Bölgedeki Almanların hepsi ölünce', 'When all Germans in a zone are dead'], ['Bölgeyi seç; içindeki bütün Almanlar ölünce görev tamam olur, oyun kaydedilir. İstediğin işi eklersin.', 'Choose the zone; when all Germans in it are dead the objective is done and the game saves. Add whatever you like.'], ['cleared', { u: '@axis', out: true }], [['objdone'], ['save']]),
  W('order', ['Görev bitince sıradaki görev gelsin', 'The next objective after this one'], ['Bir görev tamamlanınca yenisi verilir.', 'When one objective is done a new one is given.'], ['objend'], [['obj']]),
  W('ambush', ['Kapı açılınca içeriden düşman çıksın', 'Enemies behind a door'], ['Oyuncu kapıyı açar, askerler o anda gelir.', 'The player opens the door and the soldiers appear.'], ['dooropen'], [['spawn']]),
  W('windows', ['Evin pencereleri açılsın', 'The windows of a house open'], ['Oyuncu bölgeye girince seçtiğin evin pencereleri açılır. Ne olunca açılacağını değiştirebilirsin.', 'When the player enters the zone the windows of the house open. You can change what starts it.'], ['enter'], [['shutter', { on: true }]]),
  W('squad', ['Ekip beni takip etsin', 'The squad follows me'], ['Bölüm başlayınca seçtiğin askerler peşinden gelir.', 'From the start the soldiers you choose follow the player.'], ['start'], [['follow', { t: '@player' }]]),
  W('take', ['Ekip bir yeri ele geçirsin', 'The squad captures a place'], ['Siperden sipere ilerler, içeridekileri öldürür, orayı alırlar. Sonra görev tamamlanır.', 'They go from cover to cover, kill everybody inside and take it. Then the objective is done.'], ['enter'], [['capture'], ['objdone']]),
  W('hide', ['Dostlar pusulada görünmesin', 'Hide friends on the compass'], ['Pusuladaki dost işaretleri bölüm başında gizlenir.', 'The marks of friends on the compass are hidden from the start.'], ['start'], [['compass', { on: false }]]),
  W('break', ['Bomba patlayınca sıradaki iş', 'When the bomb goes off'], ['Bomba patlar, görev tamam olur, oyun kaydedilir.', 'The bomb goes off, the objective is done, the game saves.'], ['blown'], [['objdone'], ['save']]),
  W('rescued', ['Esir kurtarılınca konuşsun, görev tamamlansın', 'A freed prisoner speaks, objective done'], ['Seçtiğin esir ayağa kalkınca konuşur, görev tamam olur, oyun kaydedilir. Yapılacakları istediğin gibi değiştir.', 'When the prisoner you choose is on his feet he speaks, the objective is done and the game saves. Change what happens as you like.'], ['stood'], [['say'], ['objdone'], ['save']]),
  W('finish', ['Son düşman ölünce ekip toplansın, bölüm bitsin', 'Gather and finish after the last enemy'], ['Ekip halka olur, konuşma olur, bölüm biter.', 'The squad forms a ring, somebody speaks, the mission ends.'], ['dead'], [['circle'], ['talk'], ['win']]),
]
/** the event of a wish; `n` counts up in the project */
export function wishEvent(p: Project, w: Wish, name: string): Ev {
  const e = newEvent(p, w.on[0], { ...defaults(EVENTS[w.on[0]].f), ...w.on[1] }, name); e.repeat = !!w.repeat
  e.acts = w.acts.map(([t, a]) => ({ t, a: { ...defaults(ACTS[t].f), ...a } })); const c = ownNumbers(p, { acts: e.acts }); return { ...e, acts: c.full ? e.acts : c.x.acts }
}
/** a place of an event nobody has chosen yet */
export interface Gap { in: 'on' | 'conds' | 'acts'; i: number; f: Field; b: Block; a: Record<string, any> }
export function gapsOf(e: Ev): Gap[] {
  const out: Gap[] = [], see = (k: Gap['in'], i: number, b: Block | undefined, a: Record<string, any>) => { if (b) for (const f of b.f) if (f.f === 'ref' && !f.opt && !f.adv && !f.fine && !a[f.k] && (f.def === '' || f.def === undefined) && (!f.show || f.show({ ...defaults(b.f), ...a }))) out.push({ in: k, i, f, b, a }) }
  if (!e.host) onsOf(e).forEach((o, i) => see('on', i, EVENTS[o.t], o.a)); e.conds.forEach((c, i) => see('conds', i, CONDS[c.t], c.a)); e.acts.forEach((a: Act, i) => { if (!a.off) see('acts', i, ACTS[a.t], a.a) }); return out
}
export const fillGap = (e: Ev, g: Gap, v: string): Ev => g.in === 'on' && g.i ? { ...e, also: e.also!.map((o, i) => i === g.i - 1 ? { ...o, a: { ...o.a, [g.f.k]: v } } : o) } : g.in === 'on' ? { ...e, on: { ...e.on, a: { ...e.on.a, [g.f.k]: v } } } : { ...e, [g.in]: (e[g.in] as Act[]).map((x, i) => i === g.i ? { ...x, a: { ...x.a, [g.f.k]: v } } : x) }
