/** The blocks no other test map uses: move, play a motion, player gets in, a fence breaks. node tools/resttest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Kalan bloklar', 31); p.map = 'fe_kalan'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
const K = 'axis_wehrmacht_soldier_kar98k', M = 'axis_wehrmacht_soldier_mp40'
O('player', 0, -600, 90)
const crate = O('prop', 0, 0, 0, { model: 'crate_misc1', move: true }), goal = O('point', 300, 0, 0), swing = O('prop', -200, 0, 0, { model: 'crate_misc1', keys: [{ p: [0, 0, 120], yaw: 90, pitch: 0, roll: 0, sec: 1 }], kstart: 'event', born: 'any', kloop: 'once' })
const V = [-1500, 1500].map(x => O('vwp', x, 900, 0)); V[0].d.links = [{ to: V[1].id, w: 1 }]
const car = O('vehicle', -1500, 900, 0, { veh: 'truck', start: 'event', born: 'any', route: V[0].id, speed: 20 }), fence = O('wall', 0, 700, 90, { line: 'fence', crush: true, h: 56, pts: [[0, 0], [400, 0]] })
const at = (o: Obj, n: string) => code(`l = maps\\_fe::things_of ("${o.id}");\nif (l.size)\n\tprintln ("FE CHK ${n} ", l[0].origin, " ", l[0].angles);`)
const x = newEvent(p, 'crushed', { o: fence.id }); x.acts = [a('signal', { name: 'kirildi' })]; const y = newEvent(p, 'enterveh', { v: car.id }); y.acts = [a('signal', { name: 'bindi' })]; p.events.push(x, y)
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene')
e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player takeallweapons();'), at(crate, 'tasi once'), at(swing, 'oynat once'), a('move', { o: crate.id, p: goal.id, sec: 1 }), a('play', { o: swing.id, on: true }), w(1.6), shot('kalan_1'), at(crate, 'tasi sonra'), at(swing, 'oynat sonra'), a('spawn', { u: car.id }), a('ride', { v: car.id, on: true }), w(1.5), shot("kalan_2"), w(6), shot("kalan_3"), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.warn ?? '')
