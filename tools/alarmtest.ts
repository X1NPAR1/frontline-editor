/** Men who die and vanish in the very moment an alarm is raised. node tools/alarmtest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { EVENTS, ACTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Alarm', 65); p.map = 'fe_alarm'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg: false }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c })
O('player', 0, -1500, 90); const men = O('soldier', 0, 900, 90, { ai: 'axis_wehrmacht_soldier_kar98k', count: 12, task: 'hold' }), al = O('alarm', 0, 900, 0, { r: 1500, see: 0, shot: false })
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [w(3), a('god', { u: '@player', on: true }), code(`l = level maps\\_fe::ents ("${men.id}");\nprintln ("FE CHK once ", l.size);\nlevel thread maps\\_fe::alarm_on ("${al.id}", "test");\nl[4] delete();\nl[5] delete();\nl[9] dodamage (9999, l[9].origin);\nl[10] delete();`), w(3),
  code(`l = level maps\\_fe::ents ("${men.id}");\nn = 0;\nfor (i = 0; i < l.size; i++)\n\tif (!l[i].pacifist)\n\t\tn++;\nprintln ("FE CHK kalan ", l.size, " saldiran ", n);`), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.warn ?? '', r.errors ?? '')
