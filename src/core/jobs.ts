/** A thing that is an objective by itself: one switch at the thing gives the objective, puts the star on it and completes it. */
import type { Act, Ev, L, Obj } from './schema.ts'
/** kinds that can be one, and what completes it */
export const JOBKINDS: Record<string, L> = { use: ['Oyuncu bunu yapınca görev tamamlanır.', 'It is done when the player has done this.'], flak: ['Top patlayınca görev tamamlanır.', 'It is done when the gun blows up.'], vehicle: ['Araç patlayınca görev tamamlanır.', 'It is done when the vehicle blows up.'] }
type D = Record<string, any>
/** a text to start with */
export function jobText(o: Pick<Obj, 't' | 'd'>): L {
  const m = String(o.d.model ?? ''), papers = /doc|book|log|map|paper/.test(m)
  if (o.t === 'flak') return ['Uçaksavarı patlat', 'Destroy the flak gun']
  if (o.t === 'vehicle') return ['Aracı yok et', 'Destroy the vehicle']
  switch (o.d.mode ?? 'bomb') {
    case 'take': return papers ? ['Belgeleri al', 'Take the documents'] : ['Eşyayı al', 'Pick up the item']
    case 'hold': return ['Telsizi boz', 'Destroy the radio']
    case 'shoot': return ['Ateş edip kır', 'Shoot it to pieces']
    case 'press': return ['Çalıştır', 'Switch it on']
    case 'defuse': return ['Bombayı etkisiz hale getir', 'Defuse the bomb']
  } return ['Bombayı yerleştir', 'Plant the bomb']
}
export const jobMiss = (d: D): L | undefined => !(d.jn > 0) ? undefined : !d.jt?.trim() ? ['Görevde ne yazacağını yaz', 'Write what the objective says'] : d.jwhen === 'enter' && !d.jz ? ['Görevin hangi bölgede verileceğini seç', 'Choose the zone that gives the objective'] : d.jwhen === 'after' && (!(d.jafter > 0) || d.jafter === d.jn) ? ['Hangi görev bitince verileceğini seç', 'Choose the objective that comes before'] : undefined
export const jobSays = (d: D, n: (id: string) => string): L => !(d.jn > 0) ? ['Hayır, görev listesinde yazmaz', 'No, it is not in the list of objectives'] : d.jwhen === 'enter' ? [`${d.jn}. görev, “${d.jz ? n(d.jz) : '?'}” bölgesine girince verilir`, `Objective ${d.jn}, given on entering “${d.jz ? n(d.jz) : '?'}”`] : d.jwhen === 'after' ? [`${d.jn}. görev, ${d.jafter || '?'}. görev bitince verilir`, `Objective ${d.jn}, given after objective ${d.jafter || '?'}`] : [`${d.jn}. görev, oyun başında verilir`, `Objective ${d.jn}, given at the start`]
const A = (t: string, a: D): Act => ({ t, a })
/** the thing and the events it stands for */
export function jobOf(o: Obj, d: D): { o: Obj; evs: { id: string; on: Ev['on']; acts: Act[]; x: Partial<Ev> }[] } | null {
  if (!JOBKINDS[o.t] || !(d.jn > 0) || o.hidden || jobMiss({ ...d, jt: d.jt?.trim() || '-' })) return null
  const n = d.jn, use = o.t === 'use', ticks = use && d.mode === 'defuse', hide = use && (d.off || d.jwhen && d.jwhen !== 'begin' && (d.jhide === false || ticks))
  const on: Ev['on'] = d.jwhen === 'enter' ? { t: 'enter', a: { u: '@player', z: d.jz, n: 1 } } : d.jwhen === 'after' ? { t: 'objend', a: { n: d.jafter, how: 'done' } } : { t: 'start', a: {} }
  const acts = [...(hide ? [A('toggle', { o: o.id, on: true }), ...(d.glow ? [A('glow', { o: o.id, on: true })] : [])] : []), A('obj', { nm: '', n, text: d.jt?.trim() || jobText(o)[0], p: o.id, star: 'also', opt: false, pre: '', auto: true })]
  const evs = [{ id: o.id + '_job', on, acts, x: { delay: d.jwhen === 'begin' || !d.jwhen ? .5 : 0, conds: [{ t: 'objis', a: { n, how: 'done' }, not: true }] } as Partial<Ev> }]
  if (!use) evs.push({ id: o.id + '_jobend', on: o.t === 'flak' ? { t: 'blown', a: { o: o.id } } : { t: 'dead', a: { u: o.id } }, acts: [A('objdone', { n })], x: {} })
  if (ticks) evs.push({ id: o.id + '_jobend', on: { t: 'blown', a: { o: o.id } }, acts: [A('objfail', { n })], x: {} }) // nobody stopped it in time
  return { o: use ? { ...o, d: { ...o.d, odone: n, off: hide, ...(hide && d.glow ? { glowon: 'event' } : {}) } } : o, evs }
}
