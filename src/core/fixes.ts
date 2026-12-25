/** The "Fix" buttons of the check: each one mends exactly the problem it stands next to and can be undone. */
import { newObj } from './defaults.ts'
import { putScene } from './quick.ts'
import type { L, Obj, Project, Vec } from './schema.ts'
export interface Fix { k: 'now' | 'zone' | 'aside' | 'player' | 'inside' | 'route' | 'drop' | 'links' | 'single' | 'lines' | 'win' | 'enter' | 'guard'; l: L; at?: Vec }
export const FIX = {
  now: ['Hemen gelsin', 'Appear at the start'], zone: ['Oyuncu bir yere gelince…', 'When the player gets somewhere…'], aside: ['Yana çek', 'Move it aside'], player: ['Koy', 'Place it'], inside: ['Haritanın içine al', 'Bring it back'], route: ['Yol çiz', 'Draw a route'],
  drop: ['Kaldır', 'Remove it'], links: ['Bağı temizle', 'Clean the link'], single: ['Fazlasını sil', 'Remove the others'], lines: ['Boş repliği sil', 'Remove the empty line'], win: ['Bitiş sahnesi kur', 'Make an ending'], enter: ['İçine girilsin', 'Let people in'], guard: ['Kapı kırılana kadar ölmesin', 'Cannot die until it is open'],
} satisfies Record<Fix['k'], L>
export const fix = (k: Fix['k'], at?: Vec): Fix => ({ k, l: FIX[k] as L, ...(at ? { at } : {}) })
/** these need the map: the window opens the scene strip or shows where to click */
export const BYHAND = new Set<Fix['k']>(['zone', 'route', 'win'])
export function applyFix(p0: Project, f: Fix, i: { obj?: string; ev?: string; talk?: string }): Project {
  const p = { ...p0 }, on = (g: (o: Obj) => Obj): Project => ({ ...p, objs: p.objs.map(o => o.id === i.obj ? g(o) : o) })
  switch (f.k) {
    case 'now': return on(o => ({ ...o, d: { ...o.d, start: 'begin' } }))
    case 'enter': return on(o => ({ ...o, d: { ...o.d, noin: false } }))
    case 'aside': case 'inside': return f.at ? on(o => ({ ...o, p: f.at! })) : p
    case 'player': { const o = newObj(p, 'player', f.at ?? [0, 0, 0], 0); return { ...p, objs: [...p.objs, o] } }
    case 'drop': return { ...p, events: p.events.filter(e => e.id !== i.ev) }
    case 'guard': {
      // a scene writes its events itself, so the step is changed there
      const mine = (q: { t: string; a: Record<string, any> }) => q.t === 'kick' && q.a.u === i.obj, e = p.events.find(q => q.id === i.ev), sc = p.scenes?.find(q => q.id === e?.scene)
      if (sc?.steps.some(mine)) return putScene(p, { ...sc, steps: sc.steps.map(q => mine(q) ? { ...q, a: { ...q.a, safe: true } } : q) })
      return { ...p, events: p.events.map(q => q.id === i.ev ? { ...q, acts: q.acts.map(c => mine(c) ? { ...c, a: { ...c.a, safe: true } } : c) } : q) }
    }
    case 'links': { const S = new Set(p.objs.map(o => o.id)); return on(o => ({ ...o, d: { ...o.d, links: (o.d.links ?? []).filter((l: any) => S.has(l.to)) } })) }
    case 'single': { const one = p.objs.find(o => o.t === 'player' && !o.hidden); return { ...p, objs: p.objs.filter(o => o.t !== 'player' || o.hidden || o === one) } }
    case 'lines': return { ...p, talks: p.talks.map(t => t.id === i.talk ? { ...t, lines: t.lines.filter(l => l.sound || l.text) } : t) }
  } return p
}
