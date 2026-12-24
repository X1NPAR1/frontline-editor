/** Stars, optional objectives and pulsing objects: the ready scene "Destroy the tank". node tools/objtest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import { SCENES, layScene } from '../src/core/setpieces.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Tank gorevi', 65); p.map = 'fe_yildiz'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
O('player', -500, 0, 0)
{ const { O: o, E, K } = layScene(p, SCENES.find(s => s.id === 'tankjob')!, 0, 0, a => a); p.objs.push(...o); p.events.push(...E); p.talks.push(...K) }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
const tank = p.objs.find(o => o.t === 'vehicle')!, radio = O('prop', -260, -160, 0, { model: 'german_radio1', live: true, glow: 'red', glowsec: .6, glowon: 'event' }), pt = O('point', -800, 600), crate = O('prop', -400, 180, 0, { model: 'crate_misc1', live: true, glow: 'green', solid: true })
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene')
e.acts = [w(4), a('god', { u: '@player', on: true }), see(-420, 60, 4, 38, 14), w(.3), shot('y_1'), w(.15), shot('y_2'), w(.15), shot('y_3'), see(-420, -60, 4, -35, 10), shot('y_4'), a('glow', { o: radio.id, on: true }), w(.3), shot('y_5'), w(.05), shot('y_6'),
  see(-500, 0, 4, 0, 0), w(1), shot('y_7'), w(8), shot('y_8'), w(8), shot('y_9'), a('obj', { n: 3, text: 'Kampa git', p: pt.id, star: 'also' }), w(1), shot('y_10'), a('objstar', { n: 3, p: radio.id }), w(1), shot('y_10b'), see(-260, 230, 4, 90, 30), w(1), shot('y_11'), see(160, -420, 4, 0, 45), w(.5), shot('y_11b'), code('level.fe_press = 1;\nwait (0.6);\nlevel.fe_press = undefined;'), w(.3), shot('y_12'),
  a('objfail', { n: 3 }), w(1), a('kill', { u: tank.id }), w(2), see(-500, 0, 4, 0, 0), w(1), shot('y_13'), w(2), a('win')]; p.events.push(e)
const f = newEvent(p, 'objend', { n: 3, how: 'failed' }); f.acts = [code('println ("FE CHK gorev 3 kacti");')]; f.conds = [{ t: 'objis', a: { n: 2, how: 'done' } } as any]; p.events.push(f)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.warn ?? '')
