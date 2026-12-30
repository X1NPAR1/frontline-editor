import { ENV, KINDS, PRESETS, defaults } from './schema.ts'
import type { Ev, Obj, Project, Vec } from './schema.ts'
import { BASES } from './world.ts'
export function newProject(title = 'Yeni görev', n = 65): Project {
  return { format: 1, covers: true, map: 'gorev1', title, author: '', seed: 1, terrain: { n, cell: 128, h: new Array(n * n).fill(0), paint: [BASES[1][0]], w: [] }, objs: [], events: [], talks: [], vars: [], env: { ...defaults(ENV), ...PRESETS[0].v }, start: { weapons: ['m1garand', 'thompson', 'colt', 'fraggrenade'] }, next: 1 }
}
const PRE: Record<string, string> = { soldier: 's', wp: 'w', vehicle: 'v', vwp: 'r', zone: 'z', player: 'p', mg: 'm', use: 'u', point: 'n' }
export function newObj(p: Project, t: string, at: Vec, yaw = 0, d: Record<string, any> = {}, name?: string): Obj { const id = (PRE[t] ?? 'o') + p.next++; return { id, t, name: name ?? '', p: at, yaw, d: { ...defaults(KINDS[t].fields), .../* its lowest point rests on the surface; without this mark (maps up to 0.12) it is 10 higher */(t === 'use' ? { rest: true } : {}), .../* soldiers stay out of its deep part; maps up to 0.33 have no mark */(t === 'river' ? { dry: true } : {}), .../* the earth behind a new broken place is open; maps up to 0.34 have no mark */(t === 'brk' && d.pre ? { soil: true } : {}), ...d, ...(t === 'house' && d.dkind === undefined ? innerLocked(d) : {}) } } }
/** the doors inside of a new house are like the one it is entered by: the scenario opens them. `ins` is what the cellar goes by; older houses have none and keep theirs */
function innerLocked(d: Record<string, any>) { return { ins: 'locked', ...(d.dset ? { dset: Object.fromEntries(Object.entries(d.dset as Record<string, any>).map(([k, v]) => [k, /^i-/.test(k) && v?.kind === 'open' ? { ...v, kind: 'locked' } : v])) } : {}) } }
/** what "New mission" opens: empty ground with the player already standing on it */
export function firstProject(title?: string): Project { const p = newProject(title); p.objs.push(newObj(p, 'player', [0, -600, 0], 90)); return p }
export function newEvent(p: Project, on = 'start', a: Record<string, any> = {}, name = ''): Ev { if (on === 'cleared') a = { ...a, out: true } /* a new one means dead, older maps keep “nobody is left in it” */; const id = 'e' + p.next++; return { id, name, on: { t: on, a }, repeat: false, enabled: true, delay: 0, any: false, conds: [], acts: [], x: 0, y: 0 } }
