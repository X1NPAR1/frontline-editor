/** Places to appear in the chosen order, men sent to cover points, health changed by events. node tools/ordertest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Sirali dogus', 65); p.map = 'fe_yer'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c })
const G = 'ally_airborne_garand_82nd', K = 'axis_wehrmacht_soldier_kar98k', see = (x: number, y: number, yaw: number) => code(`level.player setorigin ((${x}, ${y}, 8));\nlevel.player setplayerangles ((4, ${yaw}, 0));`), shot = (n: string) => code(`println ("FE SHOT yer_${n}");\nwait (0.35);`)
O('player', 0, -1500, 90); const S = [O('spawnpt', -1200, 1200), O('spawnpt', 0, 1400), O('spawnpt', 1200, 1200)], home = [0, -2200], men = [1, 2, 3, 4].map(() => O('soldier', home[0], home[1], 270, { ai: K, calm: true, task: 'hold', start: 'event', born: 'spots', spots: S.map(s => s.id), count: 1 }))
O('wall', 900, -900, 0, { line: 'stone', h: 48, pts: [[-300, 0], [300, 0]] }); const C = [O('cover', 750, -930, 90, { cov: 'crouch' }), O('cover', 1000, -930, 90, { cov: 'crouch' })], two = O('soldier', 400, -1900, 90, { ai: G, count: 2, task: 'squad', start: 'event', born: 'any' }), foe = O('soldier', 900, 300, 270, { ai: K, count: 1, start: 'event', born: 'any', task: 'hold', acc: 0 }), late = O('soldier', -900, -1700, 90, { ai: G, count: 1, start: 'event', born: 'any', task: 'hold' })
const where = (n: string, o: Obj) => code(`l = level maps\\_fe::ents ("${o.id}");\nprintln ("FE CHK ${n} adet ", l.size);\nfor (i = 0; i < l.size; i++)\n\tprintln ("FE CHK ${n} ", l[i].origin, " can ", l[i].health, " enemy ", isdefined (l[i].enemy), " clip ", l[i].bulletsinclip);`)
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player.ignoreme = true;'),
  see(0, -400, 270), w(1), a('spawn', { u: men[0].id }), w(1.5), where('hicbiri gorunmuyor, 1 beklenir', men[0]), a('remove', { u: men[0].id }),
  see(-1200, 300, 120), w(1), a('spawn', { u: men[1].id }), w(1.5), where('1 goruluyor, 2 beklenir', men[1]), a('remove', { u: men[1].id }),
  see(-600, -600, 110), w(1), a('spawn', { u: men[2].id }), w(1.5), where('1 ve 2 goruluyor, 3 beklenir', men[2]), a('remove', { u: men[2].id }),
  see(0, -1200, 90), w(1), a('spawn', { u: men[3].id }, true), w(5), where('ucu de goruluyor, 0 beklenir', men[3]), see(0, -1200, 270), w(2), where('donunce 1 beklenir', men[3]),
  a('sethp', { u: late.id, n: 2500 }), a('spawn', { u: late.id }), w(1), where('gelmeden 2500', late), a('sethp', { u: late.id, n: 5 }), w(.3), where('sonra 5', late), a('god', { u: late.id, on: true }), w(.3), a('sethp', { u: late.id, n: 700 }), w(.3), where('olumsuzken', late), a('god', { u: late.id, on: false }), w(.5), where('bitince 700', late),
  a('spawn', { u: two.id }), a('cover', { u: two.id, l: C.map(c => c.id) }), a('until', { u: two.id, sec: 30 }), where('siper', two), see(860, -1250, 90), w(1), shot('siper1'), a('spawn', { u: foe.id }), w(5), shot('siper2'), where('siper catismada', two), w(1), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.warn ?? '', r.errors ?? '')
