import { ENV, KINDS, PRESETS, defaults } from './schema.ts'
import type { Ev, Obj, Project, Vec } from './schema.ts'
import { BASES } from './world.ts'
export function newProject(title = 'Yeni görev', n = 65): Project {
  return { format: 1, covers: true, map: 'gorev1', title, author: '', seed: 1, terrain: { n, cell: 128, h: new Array(n * n).fill(0), paint: [BASES[1][0]], w: [] }, objs: [], events: [], talks: [], vars: [], env: { ...defaults(ENV), ...PRESETS[0].v }, start: { weapons: ['m1garand', 'thompson', 'colt', 'fraggrenade'] }, next: 1 }
}
const PRE: Record<string, string> = { soldier: 's', wp: 'w', vehicle: 'v', vwp: 'r', zone: 'z', player: 'p', mg: 'm', use: 'u', point: 'n' }
export function newObj(p: Project, t: string, at: Vec, yaw = 0, d: Record<string, any> = {}, name?: string): Obj { const id = (PRE[t] ?? 'o') + p.next++; return { id, t, name: name ?? '', p: at, yaw, d: { ...defaults(KINDS[t].fields), .../* its lowest point rests on the surface; without this mark (maps up to 0.12) it is 10 higher */(t === 'use' ? { rest: true } : {}), ...d } } }
/** what "New mission" opens: empty ground with the player already standing on it */
export function firstProject(title?: string): Project { const p = newProject(title); p.objs.push(newObj(p, 'player', [0, -600, 0], 90)); return p }
export function newEvent(p: Project, on = 'start', a: Record<string, any> = {}, name = ''): Ev { if (on === 'cleared') a = { ...a, out: true } /* a new one means dead, older maps keep “nobody is left in it” */; const id = 'e' + p.next++; return { id, name, on: { t: on, a }, repeat: false, enabled: true, delay: 0, any: false, conds: [], acts: [], x: 0, y: 0 } }
