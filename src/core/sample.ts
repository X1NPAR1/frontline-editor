/** The small mission the guide shows its pages on. It is never saved: the user's own work comes back when the guide ends. */
import type { Project } from './schema.ts'
import { newEvent, newObj, newProject } from './defaults.ts'
import { arrange } from './flow.ts'
import { putScene } from './quick.ts'
const GER = 'axis_wehrmacht_soldier_kar98k', USA = 'ally_airborne_garand_82nd'
export function guideProject(en = false): Project {
  const L = (tr: string, e: string) => en ? e : tr, p = newProject(L('Örnek görev', 'Sample mission')); p.map = 'fe_ornek'; p.lang = en ? 'en' : 'tr'
  const add = (t: string, x: number, y: number, d: any = {}, name = '', yaw = 0) => { const o = newObj(p, t, [x, y, 0], yaw, d, name); p.objs.push(o); return o }
  p.objs = p.objs.filter(o => o.t !== 'player'); add('player', 0, -900, {}, '', 90)
  add('house', 0, 300, { dkind: 'open' }, L('Köy evi', 'Village house')); const m = add('soldier', -420, -500, { ai: USA, count: 3 }, L('Bizim ekip', 'Our squad'), 90), g = add('soldier', 500, 760, { ai: GER, count: 4 }, L('Nöbetçiler', 'Guards'), 270)
  add('vehicle', 820, -200, { veh: 'truck' }, L('Kamyon', 'Truck'), 90); const z = add('zone', 0, -250, {}, L('Köy girişi', 'Village entrance')); add('wp', -420, 100, {}, L('Köşe', 'Corner'))
  p.talks = [{ id: 'k' + p.next++, name: L('Köye varış', 'Reaching the village'), lines: [{ sound: '', anim: '', look: '', pause: .5, secs: 3, who: m.id, text: L('Sessiz olun. Evde Almanlar var.', 'Keep quiet. There are Germans in the house.') }, { sound: '', anim: '', look: '', pause: .5, secs: 2, who: m.id, text: L('Beni izleyin!', 'Follow me!') }] as any }]
  const a = newEvent(p, 'enter', { z: z.id }, L('Köye girince', 'On entering the village')), b = newEvent(p, 'called', {}, L('Baskın', 'The raid')), c = newEvent(p, 'dead', { u: g.id }, L('Bitiş', 'The end'))
  a.acts = [{ t: 'talk', a: { t: p.talks[0].id } }, { t: 'wait', a: { sec: 5 } }, { t: 'runev', a: { e: b.id } }] as any; b.acts = [{ t: 'hint', a: { text: L('Eve gir!', 'Get into the house!') } }] as any; c.acts = [{ t: 'win', a: {} }] as any
  p.events = [a, b, c]
  const q = putScene(p, { id: 'q' + p.next++, name: L('İlk sahne', 'First scene'), when: { t: 'start', a: {} }, need: [], warn: '', truce: null, steps: [{ t: 'go', a: { u: m.id, w: p.objs.at(-1)!.id } }, { t: 'wait', a: { sec: 5 } }, { t: 'win', a: {} }], made: [], was: [] } as any)
  const at = arrange(q); return { ...q, events: q.events.map(e => at[e.id] ? { ...e, x: at[e.id][0], y: at[e.id][1] } : e) }
}
