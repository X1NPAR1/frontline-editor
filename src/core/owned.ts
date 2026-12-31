/** Events that belong to something: to a place, a man, a vehicle or to another event. Those of one moment run in their order, each after the one before. */
import { EVENTS } from './blocks.ts'
import type { Ev, L, Obj, Project } from './schema.ts'
/** a stage of a defence: so many enemies are left, or have fallen */
export interface Stage { id: string; how: 'left' | 'dead'; n: number; /** signal sent when it is reached */ sig?: string }
/** only a defence with a fixed number of enemies knows how many are left */
export const counts = (d: Record<string, any>) => (d.end ?? 'count') === 'count'
/** how many have fallen when the stage is reached */
export const fallen = (d: Record<string, any>, s: Stage) => s.how === 'left' && counts(d) ? (d.n ?? 20) - s.n : s.n
/** the stages in the order in which they come */
export const stagesOf = (d: Record<string, any>): Stage[] => ((d.steps ?? []) as Stage[]).map(s => ({ ...s, how: counts(d) ? s.how : 'dead' as const })).sort((a, b) => fallen(d, a) - fallen(d, b))
/** a stage that cannot be reached, or is there from the start */
export const badStage = (d: Record<string, any>, s: Stage) => counts(d) && (fallen(d, s) <= 0 || fallen(d, s) > (d.n ?? 20)) || s.n < 1
export const stageText = (s: Stage): L => s.how === 'left' ? [`${s.n} düşman kalınca`, `When ${s.n} ${s.n === 1 ? 'enemy is' : 'enemies are'} left`] : [`${s.n} düşman ölünce`, `When ${s.n} ${s.n === 1 ? 'enemy is' : 'enemies are'} dead`]
export function stageAdd(d: Record<string, any>, n?: number): Stage[] {
  const L = (d.steps ?? []) as Stage[], how = counts(d) ? 'left' : 'dead'; let k = 0; for (const s of L) k = Math.max(k, +s.id.slice(1) + 1)
  // halfway between the last stage and the end
  const last = stagesOf(d).at(-1), v = n ?? (counts(d) ? Math.max(1, Math.round((last ? (d.n ?? 20) - fallen(d, last) : d.n ?? 20) / 2)) : last ? last.n + 10 : 10); return [...L, { id: 's' + k, how, n: v }]
}
/** the whole number cut into equal parts */
export const stageSplit = (d: Record<string, any>, parts: number): Stage[] => { let L = { ...d, steps: [] as Stage[] }; const all = d.n ?? 20; for (let i = 1; i < parts; i++) { const n = Math.round(all * (parts - i) / parts); if (n > 0 && n < all && !L.steps.some(s => s.n === n)) L = { ...L, steps: stageAdd(L, n) } } return L.steps }
export interface Slot { k: string; l: L; on?: Ev['on'] }
const S = (k: string, l: L, t: string, a: Record<string, any>): Slot => ({ k, l, on: { t, a } })
export const EVSLOTS: Slot[] = [{ k: 'start', l: ['Bu olay başlayınca, onunla birlikte', 'When this event starts, along with it'] }, { k: 'end', l: ['Bu olay bitince, sırayla', 'When this event is over, in order'] }]
/** the moments of a thing to which events can be tied */
export function slotsOf(o: Obj): Slot[] {
  const u = o.id; switch (o.t) {
    case 'wp': case 'vwp': return [S('at', ['Biri buraya varınca', 'When someone gets here'], 'arrive', { u: '@any', w: u })]
    case 'zone': return [S('in', ['Oyuncu girince', 'When the player enters'], 'enter', { u: '@player', z: u, n: 1 }), S('out', ['Oyuncu çıkınca', 'When the player leaves'], 'leave', { u: '@player', z: u })]
    case 'soldier': return [...(o.d.captive ? [S('freed', ['Kurtarılınca', 'When freed'], 'freed', { u }), S('stood', ['Ayağa kalkınca', 'When he is on his feet'], 'stood', { u }), S('armed', ['Silahını alınca', 'When he has his weapon'], 'armed', { u })] : []), S('spot', ['Düşmanı görünce', 'On seeing an enemy'], 'spot', { u }), S('hurt', ['Vurulunca', 'When hit'], 'hurt', { u }), S('dead', o.d.count > 1 ? ['Hepsi ölünce', 'When all are dead'] : ['Ölünce', 'When dead'], 'dead', { u })]
    case 'vehicle': return [S('dead', ['Yok olunca', 'When destroyed'], 'dead', { u })]
    case 'siege': return [S('go', ['Savunma başlayınca', 'When the defence begins'], 'siegeon', { o: u }), ...stagesOf(o.d).map(s => S(s.id, stageText(s), 'siegeleft', { o: u, how: s.how, n: s.n })), S('won', ['Savunma kazanılınca', 'When the defence is won'], 'siegewon', { o: u }), ...(o.d.goal === 'place' && o.d.take > 0 ? [S('lost', ['Düşman orayı ele geçirince', 'When the enemy takes the place'], 'siegelost', { o: u })] : [])]
    case 'use': return [o.d.mode === 'bomb' ? S('do', ['Patlayınca', 'When it blows up'], 'blown', { o: u }) : S('do', ['Kullanılınca', 'When used'], 'used', { o: u })]
    case 'item': return [S('do', ['Alınınca', 'When picked up'], 'used', { o: u })]; case 'flak': return [S('do', ['Yok olunca', 'When destroyed'], 'blown', { o: u })]
    case 'door': case 'gate': return [S('do', ['Açılınca', 'When opened'], 'dooropen', { o: u })]; case 'alarm': return [S('do', ['Alarm verilince', 'When the alarm goes'], 'alarmed', { o: u })]
  } return []
}
export const ownedBy = (p: Project, o: string, k?: string) => p.events.filter(e => e.host?.o === o && (k === undefined || e.host.k === k))
/** is b tied to a, also through others in between? */
export function under(p: Project, a: string, b: string): boolean { const by = new Map(p.events.map(e => [e.id, e])), seen = new Set<string>(); for (let i: string | undefined = b; i && !seen.has(i); i = by.get(i)?.host?.o) { if (i === a) return true; seen.add(i) } return false }
/** ties an event to a moment, as the last one there */
export function own(p: Project, id: string, o: string, k: string): Project { const e = p.events.find(q => q.id === id); if (!e || e.scene || under(p, id, o)) return p; return { ...p, events: [...p.events.filter(q => q.id !== id), { ...e, on: { t: 'called', a: {} }, host: { o, k } }] } }
/** on its own again; it waits until something calls it or a start is chosen */
export const free = (p: Project, id: string): Project => ({ ...p, events: p.events.map(e => e.id === id ? (({ host: _h, par: _p, ...x }) => x)(e) : e) })
/** one place earlier or later among its own */
export function shift(p: Project, id: string, by: 1 | -1): Project { const e = p.events.find(q => q.id === id); if (!e?.host) return p; const L = ownedBy(p, e.host.o, e.host.k), o = L[L.indexOf(e) + by]; return o ? { ...p, events: p.events.map(q => q === e ? o : q === o ? e : q) } : p }
/** what was tied to a deleted thing goes with it; what was tied to a deleted event stands on its own */
export function orphans(p: Project): Project { if (!p.events.some(e => e.host)) return p; const O = new Set(p.objs.map(o => o.id)); let q = p; for (;;) { const ids = new Set([...O, ...q.events.map(e => e.id)]), bad = q.events.filter(e => e.host && !ids.has(e.host.o)); if (!bad.length) return q; const lost = new Set(bad.filter(e => e.host!.o === '').map(e => e.id)); if (lost.size) q = { ...q, events: q.events.filter(e => !lost.has(e.id)) }; for (const e of bad) if (!lost.has(e.id)) q = free(q, e.id) } }
/** those that start together stand in one group */
export function batches(l: Ev[]): Ev[][] { const o: Ev[][] = []; l.forEach((e, i) => { if (i && e.par) o[o.length - 1].push(e); else o.push([e]) }); return o }
export interface Seq { fn: string; o: string; k: string; l: Ev[] }
/** the lists of the project, and an event that waits for the moment of each thing */
export function sequences(p: Project): { p: Project; seqs: Map<string, Seq> } {
  const seqs = new Map<string, Seq>(), by = new Map(p.objs.map(o => [o.id, o])), evs = new Set(p.events.map(e => e.id)), add: Ev[] = []
  for (const e of p.events) if (e.host) { const { o, k } = e.host, key = o + '|' + k; let s = seqs.get(key); if (!s) {
    const t = by.get(o), on = t && !t.hidden ? slotsOf(t).find(q => q.k === k)?.on : undefined; if (!evs.has(o) && !on) continue; s = { fn: 'seq_' + seqs.size, o, k, l: [] }; seqs.set(key, s)
    if (on) add.push({ id: `${o}_${k}`, name: `${t!.name || o}: ${EVENTS[on.t].l[1]}`, on, repeat: true, enabled: true, delay: 0, any: false, conds: [], acts: [], x: 0, y: 0 }) } s.l.push(e) }
  for (const o of p.objs) if (o.t === 'siege' && !o.hidden) for (const s of stagesOf(o.d)) if (s.sig?.trim()) add.push({ id: `${o.id}_${s.id}_sig`, name: `${o.name || o.id}: ${stageText(s)[1]}, signal`, on: { t: 'siegeleft', a: { o: o.id, how: s.how, n: s.n } }, repeat: false, enabled: true, delay: 0, any: false, conds: [], acts: [{ t: 'signal', a: { name: s.sig.trim() } }], x: 0, y: 0 })
  return { p: add.length ? { ...p, events: [...p.events, ...add] } : p, seqs }
}
/** script of one list: what starts together runs side by side, the next waits for all of them */
export const seqCode = (s: Seq) => `${s.fn} ()\n{\n${batches(s.l).map(b => b.length === 1 ? `\tself run_${b[0].id} ();\n` : `\ts = spawnstruct();\n\ts.left = ${b.length};\n${b.map(e => `\tself thread maps\\_fe::part_run (::run_${e.id}, s);\n`).join('')}\twhile (s.left > 0)\n\t\twait (0.05);\n`).join('')}}\n`
