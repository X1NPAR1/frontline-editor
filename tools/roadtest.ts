/** Every road look side by side, and a small town with pavements. node tools/roadtest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { ROADS, WALKS } from '../src/core/roadtex.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Yollar', 97); p.map = 'fe_yollar'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg: false }), code = (c: string) => a('code', { code: c }), wait = (sec: number) => a('wait', { sec, rnd: 0 }), shot = (n: string, x: number, y: number, z: number, yaw: number, pitch = 8) => [code(`level.player unlink();\nlevel.player setorigin ((${x}, ${y}, ${z}));${z > 300 ? '\nlevel.fe_t = spawn ("script_origin", level.player.origin);\nlevel.player linkto (level.fe_t);' : ''}\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));\nprintln ("FE SHOT ${n}");`), wait(3)]
O('player', 0, 0, 0)
ROADS.forEach((q, i) => { const r = Math.floor(i / 12), c = i % 12; O('road', -3200 + c * 330, 800 + r * 900, 0, { line: 'dirtroad', w: 220, bend: 100, tex: q.sh, pts: [[0, 0], [40, 350], [0, 700]] }) })
// a town: a street, a side street, a crossing, an earth road that joins, a sharp corner
const K = (x: number, y: number, pts: number[][], d: any = {}) => O('road', x, y, 0, { line: 'kerbroad', w: 260, walk: 64, bend: 0, ...d, pts })
K(-3000, -1500, [[0, 0], [4200, 0]]); K(-1800, -1500, [[0, 0], [0, -1300]], { wtex: WALKS[1].sh, tex: 'normandy/road/brick@cobbleroad_clean' }); K(-600, -600, [[0, 0], [0, -2000], [1200, -2000]], { wtex: WALKS[3].sh, w: 200, tex: 'austria/road/asphalt_clampx@afroad_grass' })
O('road', 700, -1500, 0, { line: 'dirtroad', w: 200, tex: 'normandy/ground/dirt@road_normndy1', pts: [[0, 0], [150, 500], [0, 900]] }); O('house', -2450, -1090, 0, { ...PRESET_HOUSES.find(h => h.id === 'us_farm')!.d })
O('soldier', -2200, -1335, 0, { ai: 'ally_airborne_garand_82nd' }); O('prop', -2700, -1335, 0, { model: 'crate_misc1' })
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [a('god', { u: '@player', on: true }), code('level.player takeallweapons();'), wait(3), ...[0, 1, 2].flatMap(r => [0, 1].flatMap(h => shot(`yol_${r}${h}`, -2400 + h * 1900, 620 + r * 900, 640, 90, 48))), ...shot('yol_cadde', -2900, -1500, 60, 0, 10), ...shot('yol_kavsak', -900, -1750, 150, 45, 22), ...shot('yol_yan', -1500, -1850, 150, 135, 22), ...shot('yol_toprak', 500, -1750, 160, 60, 25), ...shot('yol_kose', -300, -2300, 200, 225, 28), ...shot('yol_kaldirim', -1200, -1335, 60, 180, 6), code('for (i = 0; i < 40; i++)\n{\n\tprintln ("FE Z " + level.player.origin[2]);\n\twait .05;\n}'), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.errors ?? '')
fs.writeFileSync(path.join(R, '../_gecici/fe/yollar.femap'), JSON.stringify(p))
