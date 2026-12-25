/** Mixed woods, chosen kinds and flat trees around the map. node tools/greentest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { CARDS } from '../src/core/plants.ts'
import { PRESETS, defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Yesil', 65); p.map = 'fe_yesil'; const night = process.argv[3] === 'night'; if (night) { p.map = 'fe_yesilg'; Object.assign(p.env, PRESETS.find(q => q.id === 'night')!.v) }
const O = (t: string, x: number, y: number, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], 0, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x } }), code = (c: string) => a('code', { code: c })
O('player', 0, 0); O('edge', 0, 0, { pts: [[-2600, -2600], [2600, -2600], [2600, 2600], [-2600, 2600]], bend: 0, closed: true, hill: 60, deco: 'none', cards: ['hedge', 'leafy', 'pinewall'] })
O('plants', 1500, 1500, { mix: 'mixed', dens: 150, w: 1600, l: 1600 }); O('plants', -1500, 1500, { mix: 'leafy', dens: 200, w: 1400, l: 1400 }); O('plants', 1500, -1500, { own: ['pine', 'tree_shortspruce', 'genericshrub'], dens: 120, w: 1200, l: 1200 })
Object.keys(CARDS).forEach((k, i) => { const x = -1800 + (i % 8) * 480, y = i < 8 ? -900 : -2000; O('wall', x, y, { line: 'card', cards: [k], csize: 60, pts: [[0, 0], [400, 0]] }) })
const V: [number, number, number, number, number][] = [[0, 0, 60, 45, 0], [0, 0, 60, 135, 0], [0, 0, 60, 315, 0], [0, 0, 60, 0, 0], [0, 0, 60, 90, 0], [0, 0, 60, 180, 0], [-1200, -300, 60, 270, 2], [700, -300, 60, 270, 2], [-1200, -1400, 60, 270, 2], [700, -1400, 60, 270, 2], [-1200, -1300, 60, 90, 2], [0, 0, 900, 45, 25]]
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [a('god', { u: '@player', on: true }), code('level.player takeallweapons();'), a('wait', { sec: 1, rnd: 0 }), ...V.flatMap((v, i) => [code(`o = spawn ("script_origin", (${v[0]}, ${v[1]}, ${v[2]}));\nlevel.player setorigin (o.origin);\nlevel.player linkto (o);\nlevel.player setplayerangles ((${v[4]}, ${v[3]}, 0));\nwait (0.8);\nprintln ("FE SHOT ${night ? "g" : "y"}_${i}");\nwait (0.5);\nlevel.player unlink();\no delete();`)]), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.errors ?? '')
