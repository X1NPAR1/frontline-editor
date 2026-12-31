/** The flow chart: which event sets off which, tying two events together and taking a tie away again. */
import { free, own, ownedBy, under } from './owned.ts'
import { putScene } from './quick.ts'
import { onsOf } from './schema.ts'
import type { Act, Ev, L, On, Project } from './schema.ts'
export type How = 'run' | 'scene' | 'need' | 'signal' | 'talk' | 'timer' | 'count' | 'unit' | 'host'
export interface Link { id: string; a: string; b: string; how: How; label: L; /** what taking it away does */ cut: L }
const walk = (l: Act[], f: (a: Act) => void) => l.forEach(a => { f(a); for (const k of ['acts', 'els']) if (Array.isArray(a.a[k])) walk(a.a[k], f) })
const strip = (l: Act[], bad: (a: Act) => boolean): Act[] => l.filter(a => !bad(a)).map(a => Array.isArray(a.a.acts) || Array.isArray(a.a.els) ? { ...a, a: { ...a.a, ...(a.a.acts && { acts: strip(a.a.acts, bad) }), ...(a.a.els && { els: strip(a.a.els, bad) }) } } : a)
const OWN: L = ['İkinci kutu artık kendiliğinden başlamaz; ona yeni bir bağlantı çek ya da ne zaman başlayacağını seç.', 'The second box no longer starts by itself; link it again or choose when it starts.']
export function linksOf(p: Project): Link[] {
  const out = new Map<string, Link>(), add = (a: string, b: string, how: How, label: L, cut: L) => { const id = [a, b, how].join('|'); if (!out.has(id)) out.set(id, { id, a, b, how, label, cut }) }, ids = new Set(p.events.map(e => e.id))
  for (const e of p.events) if (e.host && ids.has(e.host.o)) { const n = ownedBy(p, e.host.o, e.host.k).indexOf(e) + 1; add(e.host.o, e.id, 'host', e.host.k === 'start' ? ['başlayınca', 'on its start'] : [`bitince, ${n}. sırada`, `when over, turn ${n}`], ['İkinci kutu tek başına kalır; onu yeniden bağla ya da ne zaman başlayacağını seç.', 'The second box stands alone; tie it again or choose when it starts.']) }
  for (const e of p.events) walk(e.acts, a => {
    if (a.off) return; const each = (f: (q: Ev) => boolean, how: How, l: L, c: L = OWN) => p.events.filter(f).forEach(q => add(e.id, q.id, how, l, c))
    if (a.t === 'runev' && ids.has(a.a.e)) add(e.id, a.a.e, 'run', ['çalıştırır', 'runs'], ['Yalnız bu bağlantı kalkar, kutular aynen kalır.', 'Only this link goes, the boxes stay as they are.'])
    if (a.t === 'signal') { const n = a.a.name, sc = String(n).startsWith('sahne_')
      each(q => has(q, o => o.t === 'signal' && o.a.name === n), sc ? 'scene' : 'signal', sc ? ['bitince', 'when it is over'] : [`“${n}” sinyali`, `signal “${n}”`], sc ? ['İkinci sahne artık bunu beklemez, oyun başlayınca başlar.', 'The second scene no longer waits for this one and starts with the game.'] : OWN)
      each(q => q.conds.some(c => c.t === 'wassig' && c.a.name === n) && !has(q, o => o.a.name === n), 'need', ['önce bu bitsin', 'this one first'], ['“Ama önce” şartı kalkar.', 'The condition “but first” goes.']) }
    if (a.t === 'talk') each(q => has(q, o => o.t === 'talked' && o.a.t === a.a.t), 'talk', ['konuşma bitince', 'dialogue over'])
    if (a.t === 'timer') each(q => has(q, o => o.t === 'timeup' || o.t === 'timeok'), 'timer', [`${a.a.sec} sn geri sayım`, `${a.a.sec} s countdown`])
    if (a.t === 'setvar') each(q => has(q, o => o.t === 'count' && o.a.var === a.a.var), 'count', [`sayaç: ${a.a.var}`, `counter: ${a.a.var}`])
    if (a.t === 'spawn' && a.a.u) each(q => q.id !== e.id && has(q, o => ['dead', 'left', 'arrive', 'hurt', 'spot'].includes(o.t) && o.a.u === a.a.u), 'unit', ['gelen birlik', 'the unit that comes'])
  })
  return [...out.values()]
}
const has = (e: Ev, f: (o: On) => boolean) => onsOf(e).some(f)
/** ties b to the end of a */
export function tie(p: Project, a: string, b: string): Project {
  const s = p.events.find(e => e.id === a), t = p.events.find(e => e.id === b); if (!s || !t || a === b || linksOf(p).some(l => l.a === a && l.b === b)) return p
  if (t.on.t === 'called' && !t.host && !t.scene && !s.scene && !under(p, b, a)) return own(p, b, a, 'end')
  const sc = s.scene && p.scenes?.find(q => q.id === s.scene); if (sc) return a === sc.id ? putScene(p, { ...sc, runs: [...(sc.runs ?? []), b] }) : p
  return { ...p, events: p.events.map(e => e.id === a ? { ...e, acts: [...e.acts, { t: 'runev', a: { e: b } }] } : e) }
}
export function untie(p: Project, l: Link): Project {
  const s = p.events.find(e => e.id === l.a), t = p.events.find(e => e.id === l.b); if (!s || !t) return p
  const sc = s.scene ? p.scenes?.find(q => q.id === s.scene) : undefined, tc = t.scene ? p.scenes?.find(q => q.id === t.scene) : undefined, own = (q: Partial<Ev>) => ({ ...p, events: p.events.map(e => e.id === t.id ? { ...e, ...q } : e) })
  if (l.how === 'host') return free(p, l.b)
  if (l.how === 'run') { const bad = (a: Act) => a.t === 'runev' && a.a.e === l.b; return sc ? putScene(p, { ...sc, runs: sc.runs?.filter(i => i !== l.b), steps: strip(sc.steps, bad) }) : { ...p, events: p.events.map(e => e.id === l.a ? { ...e, acts: strip(e.acts, bad) } : e) } }
  if (l.how === 'need') { const n = 'sahne_' + (sc?.id ?? ''), names = new Set<string>([n]); walk(s.acts, a => { if (a.t === 'signal') names.add(a.a.name) }); const f = (c: { t: string; a: any }) => !(c.t === 'wassig' && names.has(c.a.name)); return tc ? putScene(p, { ...tc, need: tc.need.filter(f) }) : own({ conds: t.conds.filter(f) }) }
  if (tc) return putScene(p, { ...tc, when: { t: 'start', a: {} } })
  // of several things it starts on only the one that made the link goes
  const left = t.also?.length ? onsOf(t).filter(o => !linksOf({ ...p, events: p.events.map(e => e === t ? { ...e, on: o, also: undefined } : e) }).some(q => q.a === l.a && q.b === l.b && q.how === l.how)) : []
  return own(left.length ? { on: left[0], also: left.length > 1 ? left.slice(1) : undefined } : { on: { t: 'called', a: {} }, also: undefined })
}
/** places for the boxes: what comes first stands on the left, boxes of one column do not touch */
export function arrange(p: Project, W = 480, GAP = 54): Record<string, [number, number]> {
  const E = p.events, L = linksOf(p), rank = new Map<string, number>(), tall = (e: Ev) => 108 + Math.min(6, e.acts.length) * 27 + (e.conds.length ? 26 : 0) + (e.acts.length > 6 ? 26 : 0), from = (i: string) => L.filter(l => l.b === i).map(l => l.a)
  const depth = (i: string, seen: Set<string>): number => { if (rank.has(i)) return rank.get(i)!; if (seen.has(i)) return 0; seen.add(i); const r = Math.max(-1, ...from(i).filter(a => a !== i).map(a => depth(a, seen))) + 1; seen.delete(i); rank.set(i, r); return r }
  const tied = E.filter(e => L.some(l => l.a === e.id || l.b === e.id)), free = E.filter(e => !tied.includes(e)); tied.forEach(e => depth(e.id, new Set())); const pos: Record<string, [number, number]> = {}, cols: Ev[][] = []; tied.forEach(e => (cols[rank.get(e.id)!] ??= []).push(e)); let low = 0
  cols.forEach((c, x) => { const want = (e: Ev) => { const f = from(e.id).filter(a => pos[a]); return f.length ? f.reduce((s, a) => s + pos[a][1], 0) / f.length : E.indexOf(e) * 200 }; let y = 0; c.map(e => ({ e, w: x ? want(e) : E.indexOf(e) })).sort((a, b) => a.w - b.w).forEach(({ e, w }) => { y = Math.max(y, x ? w : 0); pos[e.id] = [x * W + 1, Math.round(y)]; y += tall(e) + GAP }); low = Math.max(low, y) })
  // boxes without a tie stand below in rows
  for (let i = 0; i < free.length; i += 4) { const r = free.slice(i, i + 4); r.forEach((e, k) => { pos[e.id] = [k * W + 1, Math.round(low)] }); low += Math.max(...r.map(tall)) + GAP } return pos
}
