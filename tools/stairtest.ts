/** One man per house climbs from the ground floor to a side room on the top floor. node tools/stairtest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { FLOOR_H, buildHouse } from '../src/core/house.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Merdiven', 82); p.map = 'fe_merdiven'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg: false }), code = (c: string) => a('code', { code: c }), wait = (sec: number) => a('wait', { sec, rnd: 0 })
O('player', 0, -1500, 90); const acts: Act[] = [], tell: string[] = [], shots: Act[] = []
for (const [i, id] of ['us_farm', 'de_town', 'us_manor', 'us_village'].entries()) {
  const d = PRESET_HOUSES.find(h => h.id === id)!.d, x = (i - 1.5) * 1300, h = O('house', x, 0, 0, { ...d, dkind: 'none' }), g = buildHouse(h).gaps.filter(q => q.key.startsWith('i-')).at(-1)!, top = (d.fl - 1) * FLOOR_H, wall = (g.size[0][0] + g.size[1][0]) / 2, side = wall > 0 ? 1 : -1, t = [x + wall + side * 44, (g.size[0][1] + g.size[1][1]) / 2, top + 6]
  const m = O('soldier', x + 60, -d.l / 2 - 120, 90, { ai: 'ally_airborne_garand_82nd', count: 1, task: 'hold', start: 'start', born: 'any', god: true })
  const w = O('wp', t[0], t[1], 90, { r: 24 }); w.p[2] = top
  acts.push(a('go', { u: m.id, w: w.id })); tell.push(`l = level maps\\_fe::ents ("${m.id}");\nif (isdefined (l[0]))\n\tprintln ("FE CHK ${id} uzak ", distance (l[0].origin, (${t})), " yer ", l[0].origin);\nelse\n\tprintln ("FE CHK ${id} YOK");`)
  shots.push(code(`level.player setorigin ((${x + wall - side * 120}, ${-d.l / 2 + 60}, ${top + 8}));\nlevel.player setplayerangles ((8, 75, 0));\nprintln ("FE SHOT md_${id}");`), wait(2))
}
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [wait(3), a('god', { u: '@player', on: true }), code('level.player takeallweapons();\nlevel.player.ignoreme = true;'), ...acts, wait(14), code(tell.join('\n')), wait(12), code(tell.join('\n')), ...shots, a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.warn ?? '', r.errors ?? '')
