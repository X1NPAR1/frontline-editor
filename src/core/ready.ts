/** A ready scene never runs by itself: it is laid as one step of a scene, and the scene says when it starts. */
import { ACTS } from './blocks.ts'
import { answer, apply, objectives } from './quick.ts'
import { SCENES, layScene } from './setpieces.ts'
import { defaults } from './schema.ts'
import type { Act, Ev, L, Obj, Project, Scene, Talk, Vec } from './schema.ts'
const A = (t: string, a: Record<string, any> = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...a } })
export type Ready = typeof SCENES[0]
export const READYCATS: [string, L][] = [['orig', ['Orijinal görevlerden', 'From the original missions']], ['fight', ['Çatışma', 'Fighting']], ['tank', ['Tank ve araç', 'Tanks and vehicles']], ['job', ['Görevler', 'Objectives']], ['talk', ['Konuşma, başlangıç, son', 'Talks, opening, ending']], ['help', ['Yardım ve erzak', 'Help and supplies']], ['show', ['Bombardıman', 'Bombardment']]]
const GUARDED = new Set(['used', 'near', 'enter', 'enterveh', 'blown', 'idle', 'stay', 'shot', 'did', 'bashed', 'cleared']), TASKS = new Set(['route', 'attack', 'squad'])
export interface Laid { objs: Obj[]; evs: Ev[]; talks: Talk[]; step: Act; when: Scene['when'] }
/** lays the things of a ready scene; what would start by itself becomes the work of the step */
export function layReady(p: Project, S: Ready, at: Vec, say: (tr: string, en: string) => string, own = false): Laid {
  const raw = layScene(p, S, at[0], at[1], say), key = 'hazir_' + p.next++
  // group and signal names are its own, so the same scene can be laid twice
  const own1 = new Set<string>(); for (const o of raw.O) if (o.d.group) own1.add('g:' + o.d.group); for (const e of raw.E) for (const a of e.acts) if (a.t === 'signal') own1.add('s:' + a.a.name)
  let txt = JSON.stringify(raw); for (const n of own1) { const w = n.slice(2); txt = n[0] === 'g' ? txt.replaceAll(`"group":"${w}"`, `"group":"${w}_${key}"`).replaceAll(`"#${w}"`, `"#${w}_${key}"`) : txt.replaceAll(`"name":"${w}"`, `"name":"${w}_${key}"`) }
  const { O, E, K } = JSON.parse(txt) as typeof raw, first = E[0] && ['start', 'enter', 'near'].includes(E[0].on.t) ? E[0] : undefined, kids = E.filter(e => e !== first)
  // objectives get numbers nobody uses yet
  const used = new Set(objectives(p).map(q => q.n)), num = new Map<number, number>(), nr = (n: number) => { if (!n) return n; if (!num.has(n)) { let k = 1; while ((used.has(k) || [...num.values()].includes(k)) && k < 15) k++; num.set(n, k) } return num.get(n)! }
  for (const e of E) { if (e.on.t === 'objend') e.on.a.n = nr(e.on.a.n); for (const a of e.acts) { if (['obj', 'objdone', 'objfail', 'objstar', 'objleft'].includes(a.t)) a.a.n = nr(a.a.n); if (a.t === 'vwaves') a.a.o = nr(a.a.o) } }
  // whoever would drive or attack from the beginning waits hidden
  const called = JSON.stringify(E.map(e => e.acts)), late = O.filter(o => !O.some(q => q.d.chelp === o.id) && ((o.t === 'vehicle' || o.t === 'soldier' && TASKS.has(o.d.task)) && !called.includes(`"${o.id}"`) || ['vehicle', 'soldier'].includes(o.t) && o.d.start !== 'event' && (o.d.start === 'timer' || o.t === 'vehicle' || TASKS.has(o.d.task)))), sec = (o: Obj) => o.d.start === 'timer' ? Number(o.d.delay) || 0 : 0, acts: Act[] = []
  late.sort((a, b) => sec(a) - sec(b)); let t = late.length ? sec(late[0]) : 0
  for (const o of late) { if (sec(o) > t) { acts.push(A('wait', { sec: sec(o) - t, rnd: 0 })); t = sec(o) } acts.push(A('spawn', { u: o.id })) } for (const o of late) o.d = { ...o.d, start: 'event', born: 'any' }
  if (first) acts.push(...first.acts)
  // it is over when its last event has run, else when the last vehicle has arrived
  const end = kids.at(-1); acts.push(A('signal', { name: key })); if (end && !S.quick) { end.acts.push(A('signal', { name: key + '_son' })); acts.push(A('waitsig', { name: key + '_son', past: true })) } else if (late.length && !S.quick) acts.push(A('until', { u: late.at(-1)!.id, sec: 90 }))
  for (const e of kids) if (GUARDED.has(e.on.t)) { e.conds = [...e.conds, { t: 'wassig', a: { name: key } }]; e.keep = true }
  // its own start area is only used when the scene has none
  let when: Scene['when'] = { t: '', a: {} }, objs = O; const z = first && O.find(o => o.id === first.on.a.z)
  if (first?.on.t === 'near' && !own) { const c = O.find(o => o.id === first.on.a.p)!, n = answer(p, 'zone', c.p)[0]; n.name = S.l[0]; n.d.w = n.d.l = 2 * (first.on.a.d || 300); objs = [...O, n]; when = { t: 'enter', a: { u: '@player', z: n.id, n: 1 } } } else if (first?.on.t === 'enter' && z) { if (!own) when = first.on; else if (!JSON.stringify([acts, kids, O.filter(o => o !== z).map(o => o.d)]).includes(`"${z.id}"`)) objs = O.filter(o => o !== z) }
  for (const e of kids) e.name = `${say(...S.l)}: ${e.name}`
  return { objs, evs: kids, talks: K, when, step: { t: 'ready', a: { set: S.id, name: say(...S.l), acts, evs: kids.map(e => e.id), talks: K.map(k => k.id), objs: objs.map(o => o.id) } } }
}
/** puts it on the map as a scene of its own, or as the next step of a scene */
export function addReady(p0: Project, S: Ready, at: Vec, say: (tr: string, en: string) => string, scene = ''): { p: Project; id: string } {
  const p = { ...p0 }, old = p.scenes?.find(s => s.id === scene), r = layReady(p, S, at, say, !!old?.when.t), sc: Scene = old ? { ...old, when: old.when.t ? old.when : r.when, steps: [...old.steps, r.step], made: [...old.made, ...r.objs.map(o => o.id)] } : { id: 'q' + p.next++, name: say(...S.l), when: r.when, need: [], warn: '', truce: null, steps: [r.step], made: r.objs.map(o => o.id), was: [] }
  return { id: sc.id, p: apply({ ...p, objs: [...p.objs, ...r.objs], events: [...p.events, ...r.evs], talks: [...p.talks, ...r.talks], scenes: old ? p.scenes!.map(s => s.id === sc.id ? sc : s) : [...(p.scenes ?? []), sc] }) }
}
