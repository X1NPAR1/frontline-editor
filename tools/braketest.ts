/** Vehicles that slow down: a truck with a bend and a stop, one that stops at once, one that gives way, a badly hit one, a convoy. node tools/braketest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Fren', 73); p.map = 'fe_fren'; p.title = 'Fren'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c })
const G = 'ally_airborne_garand_82nd'
O('player', -300, -900, 90)
const way = (q: number[][]) => { const L = q.map(z => O('vwp', z[0], z[1])); L.forEach((o, i) => { o.d.links = L[i + 1] ? [{ to: L[i + 1].id, w: 1 }] : [] }); return L[0].id }
const V = (name: string, veh: string, q: number[][], d: any = {}) => { const o = O('vehicle', q[0][0], q[0][1], 0, { veh, start: 'event', born: 'any', route: way(q), speed: 30, men: [], ...d }); o.name = name; return o }
const y = (i: number) => -2800 + i * 620
const L = [V('viraj', 'truck', [[-3000, y(0)], [-1500, y(0)], [0, y(0)], [1600, y(0)], [1600, y(0) + 420], [2900, y(0) + 420]]), V('birden', 'truck', [[-3000, y(2)], [0, y(2)], [2000, y(2)]], { stopm: 'hard' }),
  V('yolver', 'kubel', [[-3000, y(3)], [0, y(3)], [2600, y(3)]], { give: 'all' }), V('yarali', 'truck', [[-3000, y(4)], [0, y(4)], [2900, y(4)]], { limp: true, hp: 1000 }), V('tank', 'tiger', [[-3000, y(5)], [0, y(5)], [2000, y(5)]], { speed: 20, fire: 'never', mgfire: 'never', mg: false })]
const front = V('onde', 'truck', [[-1900, y(6)], [500, y(6)], [2600, y(6)]], { speed: 22 }), back = V('arkada', 'kubel', [[-3000, y(6)], [500, y(6) + 10], [2600, y(6) + 10]], { speed: 22, lead: front.id, space: 500 })
O('soldier', 200, y(3), 180, { ai: G, count: 1, task: 'hold', hp: 90000, start: 'begin' })
const all = [...L, front, back], e = newEvent(p, 'start', defaults(EVENTS.start.f), 'e')
e.acts = [a('god', { u: '@player', on: true }), code('level.player takeallweapons();\nlevel.player.ignoreme = true;'), w(1), ...all.map(v => a('spawn', { u: v.id })), w(4), code(`h = level.fe_v["${L[3].id}"].ent;\nradiusdamage (h.origin + (0, 0, 40), 160, 640, 600);`), w(34), a('win')]
p.events.push(e)
const k = newEvent(p, 'start', defaults(EVENTS.start.f), 'k'); k.acts = [w(2), code(`ids = [];\n${all.map((v, i) => `\tids[${i}] = "${v.id}";`).join('\n')}\n\tn = [];\n${all.map((v, i) => `\tn[${i}] = "${v.name}";`).join('\n')}\n\tfor (t = 0; t < 150; t++)\n\t{\n\t\tfor (i = 0; i < ids.size; i++)\n\t\t{\n\t\t\tv = level.fe_v[ids[i]].ent;\n\t\t\tif (isdefined (v))\n\t\t\t\tprintln ("FE HIZ ", n[i], " ", t, " ", v getspeedmph(), " ", v.origin[0]);\n\t\t}\n\t\twait (0.25);\n\t}`)]; p.events.push(k)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit()
const r: any = await compileMap(p, q, dirs, 'fast', () => {}); console.log(r?.ok, r?.errors ?? '')
