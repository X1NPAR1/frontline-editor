/** Slips that are easy to make in a scenario and only show in the game: men left behind, a wave that is counted as dead before all of it came, too many men at once, a last speech nobody stands around for. Each has a way to mend it. */
import { newEvent } from './defaults.ts'
import { onsOf, tagsOf } from './schema.ts'
import type { Act, Ev, L, Obj, Project } from './schema.ts'
export type SlipKind = 'follow' | 'squad' | 'yet' | 'ring' | 'crowd'
export interface Slip { k: SlipKind; ev: string; obj?: string; m: L; /** can be mended by itself */ can: boolean }
/** the engine holds 32, the game file uses 29 */
const CAP = 29
const ally = (o: Obj) => o.t === 'soldier' && String(o.d.ai).startsWith('ally'), squad = (o: Obj) => ally(o) && !o.hidden && o.d.task === 'squad' && !o.d.captive
const covers = (ref: unknown, o: Obj) => ref === o.id || ref === '@allies' && ally(o) || ref === '@axis' && o.t === 'soldier' && !ally(o) || typeof ref === 'string' && ref[0] === '#' && tagsOf(o.d).includes(ref.slice(1))
/** the actions of a list with those inside them, without the ones that are switched off */
function* deep(v: unknown): Generator<Act> { if (Array.isArray(v)) for (const q of v) yield* deep(q); else if (v && typeof v === 'object') { const a = v as Act; if (a.off) return; if (typeof a.t === 'string' && a.a) yield a; for (const q of Object.values(v)) yield* deep(q) } }
const say = (e: Ev): L => [e.name || 'Olay', e.name || 'Event'], men = (o: Obj) => Math.max(1, +o.d.count || 1)
const STAY = new Set(['cover', 'garrison'])
/** the event after which they can go on: the next one in the list that starts because something is over */
const after = (p: Project, e: Ev) => p.events.slice(p.events.indexOf(e) + 1).find(q => q.enabled && !q.scene && !q.host && ['dead', 'left', 'objend', 'smashed', 'siegewon', 'blown'].includes(q.on.t) && ![...deep(q.acts)].some(a => a.t === 'win' || STAY.has(a.t)))

export function slips(p: Project): Slip[] {
  const out: Slip[] = []; if (p.whole) return out
  const E = p.events.filter(e => e.enabled), S = p.objs.filter(squad), all = [...deep(E.map(e => e.acts)), ...deep(p.scenes?.map(s => s.steps)), ...deep(p.objs.filter(o => !o.hidden).map(o => [o.d.acts, o.d.bacts, o.d.steps]))]
  const again = (o: Obj) => all.some(a => ['follow', 'circle', 'board', 'code'].includes(a.t) && (a.t === 'code' || covers(a.a.u, o)))
  for (const e of E) {
    // sent to a cover or a house and never called back
    const sent = [...deep(e.acts)].filter(a => STAY.has(a.t)), stuck = S.filter(o => sent.some(a => covers(a.a.u, o)) && !again(o))
    if (stuck.length) out.push({ k: 'follow', ev: e.id, can: !e.scene, m: [`“${say(e)[0]}”: senin ekibinden ${stuck.reduce((n, o) => n + men(o), 0)} asker sipere geçiyor ama sonra seni takip etmesini söyleyen bir şey yok. Orada kalır.`, `“${say(e)[1]}”: ${stuck.reduce((n, o) => n + men(o), 0)} of your squad take cover and nothing tells them to follow you again. They stay there.`] })
    // an order for the group leaves out the one who is not in it
    const tag = [...new Set([...deep(e.acts)].map(a => String(a.a.u ?? '')).filter(u => u[0] === '#'))].find(u => S.filter(o => covers(u, o)).length > 1)
    if (tag) for (const o of S) if (!tagsOf(o.d).length && !out.some(q => q.k === 'squad' && q.obj === o.id) && ![...deep(e.acts)].some(a => covers(a.a.u, o))) out.push({ k: 'squad', ev: e.id, obj: o.id, can: true, m: [`${o.name || 'Asker ' + o.id.replace(/\D/g, '')} senin ekibinde ama “${tag.slice(1)}” grubunda değil. “${say(e)[0]}” emrini almaz, geride kalabilir.`, `${o.name || 'Soldier ' + o.id.replace(/\D/g, '')} is in your squad but not in the group “${tag.slice(1)}”. “${say(e)[1]}” does not reach him and he may stay behind.`] })
    // "all dead" while some of them have not come yet
    const miss = notYet(p, e); if (miss.length) out.push({ k: 'yet', ev: e.id, can: !e.scene, m: [`“${say(e)[0]}”: bu askerlerin bir kısmı sonradan geliyor (${miss.map(q => `“${say(q)[0]}”`).join(', ')}). Öncekiler ölünce, hepsi gelmeden çalışabilir.`, `“${say(e)[1]}”: some of these men come later (${miss.map(q => `“${say(q)[1]}”`).join(', ')}). It can run when the first ones are dead, before all have come.`] })
    // the last speech
    const L = e.acts.filter(a => !a.off), w = L.findIndex(a => a.t === 'win'), t = L.findIndex(a => a.t === 'talk'); if (w > 0 && t >= 0 && t < w && S.length > 2 && !L.slice(0, t).some(a => a.t === 'circle') && speaker(p, String(L[t].a.t))) out.push({ k: 'ring', ev: e.id, can: !e.scene, m: [`“${say(e)[0]}”: son konuşma ekip dağınıkken başlar. İstersen önce çevresinde halka olsunlar, sen gelince konuşsun.`, `“${say(e)[1]}”: the last speech starts while the squad is spread out. They can gather around the speaker first and wait for you.`] })
    // more at once than the game can hold
    const come = new Set([...deep(e.acts)].filter(a => a.t === 'spawn').flatMap(a => p.objs.filter(o => o.t === 'soldier' && !o.hidden && covers(a.a.u, o)))), n = [...come].reduce((s, o) => s + men(o), 0), with_ = S.filter(o => !come.has(o)).reduce((s, o) => s + men(o), 0)
    if (n + with_ > CAP) out.push({ k: 'crowd', ev: e.id, can: false, m: [`“${say(e)[0]}” bir anda ${n} asker getiriyor, ekibinle ${n + with_} olur. Oyun aynı anda en çok ${CAP} asker gösterir; kalanı biri ölünce gelir.`, `“${say(e)[1]}” brings ${n} men at once, ${n + with_} with your squad. The game shows ${CAP} at a time; the rest come when one falls.`] })
  }
  return out
}
const speaker = (p: Project, talk: string) => { const w = p.talks.find(t => t.id === talk)?.lines.find(l => l.who)?.who ?? '', o = p.objs.find(q => q.id === w); return o && ally(o) && !o.hidden ? o : undefined }
/** the events that still bring men of the group this one waits for */
function notYet(p: Project, e: Ev): Ev[] {
  const u = e.on.t === 'dead' && !e.also?.length ? String(e.on.a.u ?? '') : ''; if (u[0] !== '#') return []
  const G = p.objs.filter(o => o.t === 'soldier' && !o.hidden && covers(u, o)), by = p.events.filter(q => q.enabled && q !== e && [...deep(q.acts)].some(a => a.t === 'spawn' && G.some(o => covers(a.a.u, o))))
  const brought = (o: Obj) => by.filter(q => [...deep(q.acts)].some(a => a.t === 'spawn' && covers(a.a.u, o))), first = G.some(o => !brought(o).length && (o.d.start ?? 'begin') === 'begin')
  if (by.length + (first ? 1 : 0) < 2) return []
  const known = new Set(e.conds.filter(c => c.t === 'done' && !c.not).map(c => c.a.e)); return by.some(q => known.has(q.id)) ? [] : by.filter(q => !q.repeat)
}
export function mendSlip(p0: Project, k: SlipKind, ev: string, obj = ''): Project {
  const p = { ...p0 }, e = p.events.find(q => q.id === ev); if (!e) return p0; const put = (n: Ev) => ({ ...p, events: p.events.map(q => q.id === n.id ? n : q) })
  if (k === 'follow') {
    const u = [...deep(e.acts)].find(a => STAY.has(a.t) && p.objs.some(o => squad(o) && covers(a.a.u, o)))?.a.u ?? '@allies', act: Act = { t: 'follow', a: { u, t: '@player', how: '', dist: 280, cov: true } }, n = after(p, e)
    if (n) return put({ ...n, acts: [...n.acts, act] })
    const q = newEvent(p, 'settled', { u }, e.name ? e.name + ': sonra takip etsinler' : 'Sonra takip etsinler'); q.delay = 20; q.acts = [act]; return { ...p, events: [...p.events, q] }
  }
  if (k === 'squad') { const tag = [...deep(e.acts)].map(a => String(a.a.u ?? '')).find(u => u[0] === '#' && p.objs.filter(o => squad(o) && covers(u, o)).length > 1); return tag ? { ...p, objs: p.objs.map(o => o.id === obj ? { ...o, d: { ...o.d, group: tag.slice(1) } } : o) } : p0 }
  // both have to be true, so it is not enough any more that one of several is
  if (k === 'yet') return put({ ...e, any: false, conds: [...e.conds, ...notYet(p, e).map(q => ({ t: 'done', a: { e: q.id }, not: false }))] })
  if (k === 'ring') { const i = e.acts.findIndex(a => a.t === 'talk' && !a.off), o = speaker(p, String(e.acts[i]?.a.t)); if (!o) return p0; return put({ ...e, acts: [...e.acts.slice(0, i), { t: 'circle', a: { u: '@allies', w: o.id, p: o.id, shape: 'circle', r: 120, pose: 'mix', near: 200, looks: true } }, ...e.acts.slice(i)] }) }
  return p0
}
