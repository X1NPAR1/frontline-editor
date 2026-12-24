/** Jumps: the player with his squad from one plane, then a second group with a chosen way and places. node tools/chutetest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Parasut', 129); p.map = 'fe_ucak'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.5);`)
const U = 'ally_airborne_garand_82nd'
O('player', 0, 0, 90, { chute: true }); O('house', 700, 900, 0, { w: 400, l: 320, fl: 2, rooms: 1, seed: 157 }); /* stands in the way of the player's fall */ O('house', 0, -330, 0, { w: 300, l: 260, fl: 3, rooms: 1, seed: 11 }); O('house', -900, 1500, 0, { w: 500, l: 400, fl: 1, rooms: 1, seed: 7 })
O('soldier', 0, 500, 90, { ai: U, count: 4, chute: true, task: 'squad' })
const f = O('point', -3500, 2600), t = O('point', 3500, 1200), l = [[300, 1500], [900, 1500]].map(q => O('point', q[0], q[1])), g = O('soldier', 600, 1500, 0, { ai: 'axis_wehrmacht_soldier_kar98k', count: 5, chute: true, start: 'event', born: 'any', cfrom: f.id, cto: t.id, cland: l.map(q => q.id), calm: true, task: 'hold' })
// one who would come down on a roof
const k = O('soldier', 700, 900, 0, { ai: U, count: 1, chute: true, start: 'event', born: 'any', task: 'hold' })
const see = (x: number, y: number, yaw: number, pitch: number) => code(`level.player setorigin ((${x}, ${y}, 4));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));\nwait (0.2);`)
const pics = newEvent(p, 'start', defaults(EVENTS.start.f), 'resim'); pics.acts = [code('while (!isdefined (level.fe_air) || !isdefined (level.fe_air["' + p.objs[0].id + '"].led))\n\twait (0.05);'), w(1.3), shot('uc_1'), w(.8), shot('uc_2'), w(1.5), shot('uc_3'), w(2.5), shot('uc_4'), code('while (isdefined (level.fe_chute))\n\twait (0.05);'), shot('uc_5'), w(3), shot('uc_6'), a('god', { u: '@player', on: true }), see(600, 700, 90, -25), a('spawn', { u: g.id }, true), code('c = level.fe_air["' + g.id + '"];\nwhile (!isdefined (c.plane))\n\twait (0.05);\nwhile (isdefined (c.plane) && (c maps\\_fe::chute_along (c.plane.origin)) < -1500)\n\twait (0.05);'), shot('uc_7'), w(1.5), shot('uc_8'), w(3), shot('uc_9'), a('until', { u: g.id, sec: 40 }), shot('uc_10'), a('spawn', { u: k.id }), a('until', { u: k.id, sec: 60 }), see(300, 300, 45, 0), shot('uc_11'), a('win')]; p.events.push(pics)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.warn ?? '', r.errors ?? '')
