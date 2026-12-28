/** A thing that is an objective by itself: one switch at the thing gives the objective, puts the star on it and completes it. */
import { VEH } from './schema.ts'
import type { Act, Ev, L, Obj, Project } from './schema.ts'
/** kinds that can be one, and what completes it */
export const JOBKINDS: Record<string, L> = { use: ['Oyuncu bunu yapınca görev tamamlanır.', 'It is done when the player has done this.'], flak: ['Top patlayınca görev tamamlanır.', 'It is done when the gun blows up.'], vehicle: ['Araç patlayınca görev tamamlanır.', 'It is done when the vehicle blows up.'] }
type D = Record<string, any>
/** a text to start with */
export function jobText(o: Pick<Obj, 't' | 'd'>): L {
  const papers = paper(o)
  if (o.t === 'flak') return o.d.jcnt ? ['Uçaksavarları patlat', 'Destroy the flak guns'] : ['Uçaksavarı patlat', 'Destroy the flak gun']
  if (o.t === 'vehicle') return o.d.jcnt ? ['Araçları yok et', 'Destroy the vehicles'] : ['Aracı yok et', 'Destroy the vehicle']
  const n = !!o.d.jcnt
  switch (o.d.mode ?? 'bomb') {
    case 'take': return papers ? n ? ['Belgeleri topla', 'Collect the documents'] : ['Belgeleri al', 'Take the documents'] : n ? ['Eşyaları topla', 'Collect the items'] : ['Eşyayı al', 'Pick up the item']
    case 'hold': return n ? ['Telsizleri boz', 'Destroy the radios'] : ['Telsizi boz', 'Destroy the radio']
    case 'shoot': return n ? ['Hepsini ateş edip kır', 'Shoot them all to pieces'] : ['Ateş edip kır', 'Shoot it to pieces']
    case 'press': return n ? ['Hepsini çalıştır', 'Switch them all on'] : ['Çalıştır', 'Switch it on']
    case 'defuse': return n ? ['Bombaları etkisiz hale getir', 'Defuse the bombs'] : ['Bombayı etkisiz hale getir', 'Defuse the bomb']
  } return n ? ['Bombaları yerleştir', 'Plant the bombs'] : ['Bombayı yerleştir', 'Plant the bomb']
}
export const jobMiss = (d: D): L | undefined => !(d.jn > 0) ? undefined : !d.jt?.trim() ? ['Görevde ne yazacağını yaz', 'Write what the objective says'] : d.jwhen === 'enter' && !d.jz ? ['Görevin hangi bölgede verileceğini seç', 'Choose the zone that gives the objective'] : d.jwhen === 'after' && (!(d.jafter > 0) || d.jafter === d.jn) ? ['Hangi görev bitince verileceğini seç', 'Choose the objective that comes before'] : undefined
export const jobSays = (d: D, n: (id: string) => string): L => !(d.jn > 0) ? ['Hayır, görev listesinde yazmaz', 'No, it is not in the list of objectives'] : d.jwhen === 'enter' ? [`${d.jn}. görev, “${d.jz ? n(d.jz) : '?'}” bölgesine girince verilir`, `Objective ${d.jn}, given on entering “${d.jz ? n(d.jz) : '?'}”`] : d.jwhen === 'after' ? [`${d.jn}. görev, ${d.jafter || '?'}. görev bitince verilir`, `Objective ${d.jn}, given after objective ${d.jafter || '?'}`] : [`${d.jn}. görev, oyun başında verilir`, `Objective ${d.jn}, given at the start`]
const A = (t: string, a: D): Act => ({ t, a })
/** the most that one objective counts */
export const JOBMAX = 8
/** kinds that can be counted together, also mixed: two papers and a radio */
export const JOBCOUNT = ['use', 'flak', 'vehicle', 'soldier'] as const
const canCount = (q: Obj) => !q.hidden && (JOBCOUNT as readonly string[]).includes(q.t) && !(q.t === 'vehicle' && VEH[q.d.veh]?.air)
const alike = (o: Obj, q: Obj) => q.t === o.t && (o.t !== 'use' || (q.d.mode ?? 'bomb') === (o.d.mode ?? 'bomb') && q.t === 'use' && (o.d.mode !== 'take' || paper(q) === paper(o)))
const paper = (o: Pick<Obj, 'd'>) => /doc|book|log|map|paper/.test(String(o.d.model ?? ''))
/** things one objective counts together, itself first; the list of objectives says how many are left */
export const jobGroup = (p: Project, o: Obj): Obj[] => !o.d.jcnt ? [o] : [o, ...p.objs.filter(q => q.id !== o.id && canCount(q) && (o.d.jcnt === 'all' ? alike(o, q) : (o.d.jl ?? []).includes(q.id)))].slice(0, JOBMAX)
/** the thing whose objective already counts this one */
export const countedBy = (p: Project, o: Obj): Obj | undefined => p.objs.find(q => q.id !== o.id && q.d.jn > 0 && q.d.jcnt && !q.hidden && jobGroup(p, q).includes(o) && !(o.d.jn > 0 && o.d.jcnt && p.objs.indexOf(o) < p.objs.indexOf(q)))
type Made = { o: Obj; evs: { id: string; on: Ev['on']; acts: Act[]; x: Partial<Ev> }[] }
const ticking = (o: Obj) => o.t === 'use' && o.d.mode === 'defuse'
/** is it out of sight until the objective of `d` is given */
const waits = (o: Obj, d: D) => o.t === 'use' && !!(o.d.off || d.jwhen && d.jwhen !== 'begin' && (d.jhide === false || ticking(o)))
const failed = (o: Obj, n: number): Made['evs'] => ticking(o) ? [{ id: o.id + '_jobend', on: { t: 'blown', a: { o: o.id } }, acts: [A('objfail', { n })], x: {} }] : [] // nobody stopped it in time
/** one of several that count for the objective of another thing */
export function countedOf(o: Obj, by: Obj, d: D): Made { const hide = waits(o, d); return { o: o.t === 'use' ? { ...o, d: { ...o.d, jn: 0, odone: 0, off: hide, ...(hide && o.d.glow ? { glowon: 'event' } : {}) } } : o, evs: failed(o, by.d.jn) } }
/** the thing and the events it stands for */
export function jobOf(o: Obj, d: D, p?: Project): Made | null {
  if (!JOBKINDS[o.t] || !(d.jn > 0) || o.hidden || jobMiss({ ...d, jt: d.jt?.trim() || '-' })) return null
  const G = p ? jobGroup(p, { ...o, d }) : [o], many = G.length > 1, n = d.jn, use = o.t === 'use', hide = waits({ ...o, d }, d), text = d.jt?.trim() || jobText({ t: o.t, d })[0]
  const on: Ev['on'] = d.jwhen === 'enter' ? { t: 'enter', a: { u: '@player', z: d.jz, n: 1 } } : d.jwhen === 'after' ? { t: 'objend', a: { n: d.jafter, how: 'done' } } : { t: 'start', a: {} }
  const acts = [...G.filter(q => waits(q, d)).flatMap(q => [A('toggle', { o: q.id, on: true }), ...(q.d.glow ? [A('glow', { o: q.id, on: true })] : [])]), many ? A('objleft', { nm: '', n, text, l: G.map(q => q.id), u: '', scr: false, star: 'also' }) : A('obj', { nm: '', n, text, p: o.id, star: 'also', opt: false, pre: '', auto: true })]
  const evs: Made['evs'] = [{ id: o.id + '_job', on, acts, x: { delay: d.jwhen === 'begin' || !d.jwhen ? .5 : 0, conds: [{ t: 'objis', a: { n, how: 'done' }, not: true }] } as Partial<Ev> }]
  if (!use && !many) evs.push({ id: o.id + '_jobend', on: o.t === 'flak' ? { t: 'blown', a: { o: o.id } } : { t: 'dead', a: { u: o.id } }, acts: [A('objdone', { n })], x: {} })
  evs.push(...failed({ ...o, d }, n))
  return { o: use ? { ...o, d: { ...o.d, odone: many ? 0 : n, off: hide, ...(hide && d.glow ? { glowon: 'event' } : {}) } } : o, evs }
}
