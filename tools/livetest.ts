/** Test map for the living scenes and the tank hunters. node tools/livetest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
import { SCN } from '../src/core/scenes.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Canlı sahneler', 49); p.map = 'fe_canli' + (process.env.TAG ?? '')
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.7);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
O('player', -600, 0, 0)
const L = SCN.filter(q => !process.env.ONLY || process.env.ONLY.split(',').includes(q.id) || (process.env.ONLY === 'plain' && !q.props && !q.chute && !q.roles[0].fig) || (process.env.ONLY === 'fig' && q.roles[0].fig))
const P = L.map((q, i) => [Math.floor(i / 6) * 420 - 900, (i % 6) * 380 - 900]), goal = O('point', 1700, 1700)
L.forEach((q, i) => O('live', P[i][0], P[i][1], 0, { scn: q.id, ...(q.mortar ? { target: goal.id } : {}) }))
const tank = O('vehicle', 1900, -900, 90, { veh: 'tiger', start: 'begin' }), men = O('soldier', 1500, -1500, 60, { ai: 'ally_airborne_garand_82nd', count: 2, task: 'hold' })
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'tur')
e.acts = [w(1.5), a('god', { u: '@player', on: true }), code('level.player takeallweapons();'), ...L.flatMap((q, i) => [see(P[i][0] + 150, P[i][1] + 45, 0, 197, 12), w(.5), shot('c_' + String(i).padStart(2, '0') + '_' + q.id)]),
  see(2250, -700, 60, 215, 8), a('tankhunt', { u: men.id, v: tank.id }, true), w(6), shot('c_tank1'), w(3), shot('c_tank2'), w(3), shot('c_tank3'), w(3), shot('c_tank4'), w(4), shot('c_tank5'), w(5), shot('c_tank6'), a('win')]
p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.errors ?? '', r.step ?? '')
