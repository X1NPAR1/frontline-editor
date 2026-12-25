/** Eight hidden men of a group: called when the player arrives, one at the gun, one breaks the door and goes out. node tools/grouptest.ts <game> [kick|open] */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { doorsOf, buildHouse } from '../src/core/house.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { newScene, putScene, setTag } from '../src/core/quick.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], how = process.argv[3] ?? 'kick', A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))); let p = newProject('Grup', 82); p.map = 'fe_grup'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}, z = 0): Obj => { const o = newObj(p, t, [x, y, z], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg: false }), code = (c: string) => a('code', { code: c }), wait = (sec: number) => a('wait', { sec, rnd: 0 })
O('player', 0, -1500, 90); const d = PRESET_HOUSES.find(h => h.id === 'us_farm')!.d, h = O('house', 0, 0, 0, { ...d, dkind: 'open' }), g = buildHouse(h).doors[0], front = doorsOf(h).find(q => !q.gap && q.key.startsWith('0-0'))!; console.log(front.key, JSON.stringify(g?.mid))
const men = [[-60, -100, 0], [-130, -40, 0], [60, -90, 0], [-60, 40, 0], [-130, -90, 136], [0, -90, 136], [60, -40, 136], [-60, 0, 136]].map(q => O('soldier', q[0], q[1], 270, { ai: 'axis_wehrmacht_soldier_kar98k', count: 1, task: 'hold', start: 'begin' }, q[2]))
const gun = O('mg', 0, -230, 270, { manned: true }), out = O('wp', 300, -700, 270, { r: 40 }), z = O('zone', 0, -1100, 0, { w: 400, l: 300 }); p = setTag(p, men.map(m => m.id), 'ev')
const s = newScene(p, 'Ev'); s.when = { t: 'enter', a: { u: '@player', z: z.id, n: 1 } }; s.steps = [{ t: 'squad', a: { u: '#ev', o: h.id, plan: { fl: { 1: 3 } }, gun: gun.id, dr: `${h.id}:${front.key}`, dhow: how, dw: out.id } } as any]; p = putScene(p, s)
const tell = `l = level maps\\_fe::ents ("ev");\nprintln ("FE CHK sayi ", l.size);\nfor (i = 0; i < l.size; i++)\n\tprintln ("FE CHK ", l[i].fe, " ", l[i].origin);`, shot = (n: string, x: number, y: number, zz: number, yaw: number, pitch = 8) => [code(`level.player setorigin ((${x}, ${y}, ${zz}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));\nprintln ("FE SHOT ${n}");`), wait(2)]
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [a('god', { u: '@player', on: true }), code('level.player takeallweapons();\nlevel.player.ignoreme = true;'), wait(3), code(tell), ...shot('grup_once', -40, -700, 8, 80), code(`level.player setorigin ((0, -1100, 8));`), wait(6), ...shot('grup_kapi', 200, -520, 8, 105), wait(12), code(tell), ...shot('grup_disi', -260, -640, 8, 60), ...shot('grup_ust', 180, -130, 144, 160), code(tell), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.errors ?? '')
