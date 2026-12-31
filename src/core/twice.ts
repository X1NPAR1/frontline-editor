/** Finds what the scenario does twice, orders that get in each other's way, and what starts at the same moment. */
import { word } from './yesno.ts'
import { batches } from './owned.ts'
import { ACTS, EVENTS } from './blocks.ts'
import { STEPS, doneStep, squad } from './quick.ts'
import { onsOf, KINDS } from './schema.ts'
import type { Act, Cond, Ev, L, Obj, On, Project } from './schema.ts'
export interface Spot { ev: string; scene?: string; /** number of the step or action */ i: number; name: string }
export interface Twin { k: 'same' | 'clash'; key: string; what: L; /** the second thing of a clash */ other?: L; at: [Spot, Spot]; together: boolean; /** two events that start at one moment */ par?: boolean; when: L; obj?: string }
/** doing these a second time is never meant */
const ONCE = new Set(['spawn', 'garrison', 'kick', 'breakdoor', 'obj', 'say', 'talk', 'tankhunt', 'board', 'collapse', 'wreck', 'siege', 'vwaves', 'title', 'intro', 'smash', 'topple'])
/** these are no work of their own */
const SKIP = new Set(['wait', 'until', 'signal', 'waitsig', 'runev', 'setvar', 'truce', 'loop', 'pick', 'iff', 'waitfor', 'whilst', 'slowmo', 'code', 'onotify', 'oflag', 'otrigger', 'save', 'calm', 'trait'])
/** what follows has to wait for these */
const LONG = new Set(['wait', 'until', 'waitsig', 'talk', 'say', 'kick', 'shutman', 'takegun', 'faust', 'followtill', 'capture', 'hop', 'mg', 'board', 'nade', 'tankhunt', 'siege', 'vwaves', 'cam', 'black'])
/** a man can only do one of these at a time */
const MOVE = new Set(['takegun', 'followtill', 'go', 'attack', 'capture', 'defend', 'retreat', 'follow', 'stay', 'garrison', 'cover', 'roam', 'mg', 'kick', 'shutman', 'hop', 'board', 'tankhunt'])
/** settings that do not make it another thing */
const LOOSE: Record<string, string[]> = { kick: ['o'], breakdoor: ['o'], spawn: ['u'], tankhunt: ['v'], collapse: ['o'], wreck: ['o'], talk: ['t'], say: ['u', 'text', 'snd'], garrison: ['u', 'o'], obj: ['n', 'text', 'p'] }
export const actKey = (a: Act) => { const k = LOOSE[a.t] ?? Object.keys(a.a).filter(q => a.a[q] !== undefined && a.a[q] !== '').sort(); return a.t + JSON.stringify(k.map(q => [q, a.a[q] ?? ''])) }
const label = (p: Project, id: any, e: 0 | 1): string => { const s = String(id ?? ''); if (s.startsWith('#')) return e ? `Group “${s.slice(1)}”` : `“${s.slice(1)}” grubu`; const o = p.objs.find(q => q.id === s.split(':')[0]); return o ? o.name || `${KINDS[o.t].l[e]} ${o.id.replace(/\D/g, '')}` : s === '@player' ? ['Oyuncu', 'The player'][e] : p.talks.find(q => q.id === s)?.name ?? s }
/** a block of the scenario in words */
export function wordsOf(p: Project, a: Act): L {
  const B = ACTS[a.t], one = (e: 0 | 1) => (B.say?.(a.a) ?? B.s)[e].replace(/\{(\w+)\}/g, (_: string, k: string) => { const f = B.f.find(q => q.k === k), v = a.a[k]; return f?.f === 'sel' ? f.opts?.find(q => q[0] === v)?.[1][e] ?? String(v ?? '') : f?.f === 'bool' ? word(f, v ?? f.def, a.a)[e] : Array.isArray(v) ? v.map(q => label(p, q, e)).join(', ') : label(p, v, e) }); return [one(0), one(1)]
}
interface Item { a: Act; key: string; /** put into words only when they are shown */ words: () => L; at: Spot; /** how many long jobs come before it */ m: number; bg: boolean; ev: Ev }
const start = (e: Ev) => e.on.t === 'called' ? 'called ' + e.id : JSON.stringify([e.on.t, Object.entries(e.on.a).filter(q => q[1] !== '' && q[1] !== undefined).sort(), e.delay || 0, ...(e.also?.length ? [e.also, !!e.all] : [])])
const not = (a: Cond[], b: Cond[]) => a.some(x => b.some(y => x.t === y.t && JSON.stringify(x.a) === JSON.stringify(y.a) && !!x.not !== !!y.not))
/** the events that count: not switched off, not the helpers a scene writes for itself */
const real = (p: Project) => p.events.filter(e => e.enabled && (!e.scene || e.id === e.scene))
const whenOf = (p: Project, e: Ev): L => { const one = (o: On): L => { const B = EVENTS[o.t], z = (i: 0 | 1) => B.s[i].replace(/\{(\w+)\}/g, (_: string, k: string) => { const f = B.f.find(q => q.k === k), v = o.a[k]; return f?.f === 'sel' ? f.opts?.find(q => q[0] === v)?.[1][i] ?? '' : label(p, v, i) }); return [z(0), z(1)] }, L = onsOf(e).map(one); return [L.map(q => q[0]).join(e.all ? ' ve ' : ' ya da '), L.map(q => q[1]).join(e.all ? ' and ' : ' or ')] }
function itemsOf(p: Project, e: Ev): Item[] {
  const out: Item[] = [], sc = e.scene ? p.scenes?.find(s => s.id === e.scene) : undefined; let m = 0
  const put = (l: Act[], i: number, bg: boolean, words?: L) => { for (const a of l) { if (a.off || !ACTS[a.t]) continue; if (a.t === 'loop' && a.a.n === 1) { put(a.a.acts ?? [], i, bg || !!a.bg); continue } if (!SKIP.has(a.t)) out.push({ a, key: actKey(a), words: () => words ?? wordsOf(p, a), at: { ev: e.id, scene: sc?.id, i, name: e.name }, m, bg: bg || !!a.bg, ev: e }); if (LONG.has(a.t) && !bg && !a.bg) m++ } }
  if (sc) sc.steps.forEach((s, i) => { if (!doneStep(s)) return; const S = STEPS[s.t], w: L = [S.s(id => label(p, id, 0), s.a)[0], S.s(id => label(p, id, 1), s.a)[1]]; put(S.acts(s.a, p), i, !!s.bg, s.t === 'ready' ? undefined : w) })
  else e.acts.forEach((a, i) => put([a], i, false))
  return out
}
/** the men an order is for */
const men = (p: Project, u: any): string[] => String(u ?? '').startsWith('#') ? squad(p, u).map((o: Obj) => o.id) : u ? [u] : []
export function twins(p: Project): Twin[] {
  if (p.whole) return []
  const I = real(p).flatMap(e => itemsOf(p, e)), out: Twin[] = [], seen = new Set<string>(), S = new Map<Ev, string>(), first = (e: Ev) => S.get(e) ?? S.set(e, start(e)).get(e)!, crew = new Map<string, string[]>(), who = (u: any) => crew.get(String(u)) ?? crew.set(String(u), men(p, u)).get(String(u))!
  for (let i = 0; i < I.length; i++) for (let j = i + 1; j < I.length; j++) {
    const a = I[i], b = I[j], one = a.ev === b.ev; if (a.key !== b.key && !(MOVE.has(a.a.t) && MOVE.has(b.a.t))) continue; if (!one && not(a.ev.conds, b.ev.conds)) continue; if (one && a.at.i === b.at.i) continue
    const together = one ? a.m === b.m && (a.bg || b.bg) : a.m === 0 && b.m === 0 && first(a.ev) === first(b.ev), add = (t: Omit<Twin, 'when'>) => { const k = [t.k, t.key, a.at.ev, a.at.i, b.at.ev, b.at.i].join('|'); if (!seen.has(k)) { seen.add(k); out.push({ ...t, when: whenOf(p, a.ev) }) } }
    if (a.key === b.key && (ONCE.has(a.a.t) || together || !one && first(a.ev) === first(b.ev) || one && a.m === b.m)) { add({ k: 'same', key: a.key, what: a.words(), at: [a.at, b.at], together: together || one && a.m === b.m, par: !one && first(a.ev) === first(b.ev), obj: p.objs.find(o => o.id === String(a.a.a.o ?? a.a.a.u ?? '').split(':')[0])?.id }); continue }
    if (together && MOVE.has(a.a.t) && MOVE.has(b.a.t)) { const A = who(a.a.a.u), hit = who(b.a.a.u).find(q => A.includes(q)); if (hit) add({ k: 'clash', key: a.key + b.key, what: a.words(), other: b.words(), at: [a.at, b.at], together, obj: hit }) }
  } return out
}
/** events that start at the same moment, by event */
export function mates(p: Project): Map<string, Ev[]> {
  const by = new Map<string, Ev[]>(), out = new Map<string, Ev[]>(); if (p.whole) return out
  for (const e of real(p)) if (e.on.t !== 'called') { const k = start(e); (by.get(k) ?? by.set(k, []).get(k)!).push(e) }
  for (const h of new Set(real(p).filter(e => e.host).map(e => e.host!.o + '|' + e.host!.k))) batches(real(p).filter(e => e.host && e.host.o + '|' + e.host.k === h)).forEach((l, i) => by.set(h + i, l))
  for (const l of by.values()) if (l.length > 1) for (const e of l) out.set(e.id, l.filter(q => q !== e && !not(q.conds, e.conds))); for (const [k, l] of out) if (!l.length) out.delete(k); return out
}
/** the warning in plain words */
export function twinText(t: Twin): L {
  const [a, b] = t.at, one = a.ev === b.ev, no = (s: Spot, e: 0 | 1) => e ? `“${s.name}” (job ${s.i + 1})` : `“${s.name}” (${s.i + 1}. iş)`
  if (t.k === 'clash') return [`Aynı anda iki emir: “${t.what[0]}” ve “${t.other![0]}”. Aynı asker ikisini birden yapamaz. Yerleri: ${no(a, 0)} ve ${no(b, 0)}.`, `Two orders at the same time: “${t.what[1]}” and “${t.other![1]}”. The same man cannot do both. Found in ${no(a, 1)} and ${no(b, 1)}.`]
  return [`Aynı iş iki kere yaptırılıyor: “${t.what[0]}”. Yerleri: ${no(a, 0)} ve ${no(b, 0)}. ${t.together ? one ? 'İkisi de aynı anda olur.' : `İkisi de aynı anda olur: ${t.when[0]}.` : t.par ? 'Bu ikisi aynı anda başlar.' : 'Biri diğerinden sonra olur.'}`, `The same thing is done twice: “${t.what[1]}”. Found in ${no(a, 1)} and ${no(b, 1)}. ${t.together ? one ? 'Both happen at the same time.' : `Both happen at the same time: ${t.when[1]}.` : t.par ? 'These two start at the same time.' : 'One comes after the other.'}`]
}
/** which actions of an event are part of a double or a clash */
export function twiceKeys(p: Project): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>(), T = twins(p); if (!T.length) return out; const I = real(p).flatMap(e => itemsOf(p, e))
  for (const t of T) for (const s of t.at) for (const q of I) if (q.at.ev === s.ev && q.at.i === s.i && t.key.includes(q.key)) (out.get(s.ev) ?? out.set(s.ev, new Set()).get(s.ev)!).add(q.key)
  return out
}
