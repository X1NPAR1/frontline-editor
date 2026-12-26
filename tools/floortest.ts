/** Upper floors behind a breaking wall in the game: seen from outside, from below and from the upper room. node tools/floortest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS } from '../src/core/blocks.ts'
import { holeShape } from '../src/core/breach.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Zemin', 65); p.map = 'fe_zemin'
const put = (t: string, at: any, yaw = 0, d: any = {}) => { const o = newObj(p, t, at, yaw, d); p.objs.push(o); return o }, a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x } }), w = (sec: number) => a('wait', { sec }), code = (c: string) => a('code', { code: c })
put('player', [0, -1500, 0], 90)
const H = [['stone', 0, false], ['brick', 900, true], ['tudor', 1800, false]].map(([style, y, furn]) => { const h = put('house', [0, y, 0], 0, { style, fl: 2, furn }), x = h.d.w / 2 + .5; return { h, x, b: put('brk', [x, y, 140], 0, { host: h.id, by: 'blast', pts: holeShape('rough', 170, 140) }), m: put('soldier', [(x - 60), y, 142], 0, { ai: 'ally_airborne_garand_82nd', count: 1, task: 'hold', still: true }) } })
let n = 0; const see = (from: number[], to: number[], name: string) => { n++; return code(`k${n} = spawn ("script_origin", (${from}));\nlevel.player setorigin (k${n}.origin);\nlevel.player linkto (k${n});\nlevel.player setplayerangles (vectortoangles ((${to}) - (${from}) - (0, 0, 60)));\nwait (0.5);\nprintln ("FE SHOT ${name}");\nwait (0.4);\nlevel.player unlink();\nk${n} delete();`) }
const e = newEvent(p, 'start', {}, 'dene'); e.acts = [a('god', { u: '@player', on: true }), w(1.5)]
H.forEach(({ h, x, b }, i) => { const y = h.p[1]; e.acts.push(see([x + 260, y - 150, 110], [x, y, 140], `z${i}_once`), code(`l = getaiarray ("allies");\nfor (i = 0; i < l.size; i++)\n\tprintln ("FE CHK adam once ", l[i].fe, " ", l[i].origin);`), a('smash', { o: b.id }), w(.15), see([x + 260, y - 150, 110], [x, y, 140], `z${i}_an`), w(2.2), see([x + 260, y - 150, 110], [x, y, 130], `z${i}_dis`), see([x + 130, y + 40, 30], [x - 30, y, 140], `z${i}_alt`), see([x - 100, y - 40, 146], [x - 20, y + 30, 140], `z${i}_ust`), see([x - 110, y - 40, 8], [x - 30, y + 20, 140], `z${i}_ic`), code(`l = getaiarray ("allies");\nfor (i = 0; i < l.size; i++)\n\tprintln ("FE CHK adam sonra ", l[i].fe, " ", l[i].origin);`)) })
e.acts.push(code('println ("FE WIN");')); p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing, 'bos', q.empty); if (process.env.DRY) process.exit(); const x: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(x.warn ?? '', x.hidden)
