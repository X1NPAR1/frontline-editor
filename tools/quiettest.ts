/** Nobody may appear while the player looks: on the spot, at a hidden place nearby, at chosen points, reinforcements, a truck. node tools/quiettest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Gizli dogus', 65); p.map = 'fe_gizli'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`), look = (yaw: number) => code(`level.player setplayerangles ((0, ${yaw}, 0));`)
const K = 'axis_wehrmacht_soldier_kar98k', S = { ai: K, task: 'hold', calm: true, start: 'event' }
O('player', 0, 0, 90)
const wall = (x: number, y: number) => O('wall', x, y, 0, { line: 'stone', h: 128, pts: [[-300, 0], [300, 0]] }); wall(-900, 1300); wall(900, 1300)
const spot = O('soldier', 0, 900, 270, { ...S, count: 2 }), near = O('soldier', 200, 1000, 270, { ...S, count: 3, born: 'near' }), open = O('spawnpt', 300, 800), back = O('spawnpt', 900, 1420), pts = O('soldier', 100, 1100, 270, { ...S, count: 1, born: 'spots', spots: [open.id, back.id] }), now = O('soldier', -200, 800, 270, { ...S, count: 1, born: 'any' }), limit = O('soldier', -300, 900, 270, { ...S, count: 1, late: 3 }), more = O('soldier', -900, 700, 270, { ...S, start: 'begin', count: 1, waves: 1, gap: 1 }), van = O('vehicle', 0, 1700, 0, { veh: 'truck', start: 'event', late: 0, crew: 0 })
const chk = (n: string) => code(([['yer', spot], ['yakin', near], ['nokta', pts], ['hemen', now], ['sureli', limit], ['takviye', more], ['kamyon', van]] as [string, Obj][]).map(([k, o]) => `h = maps\\_fe::ents ("${o.id}");\nprintln ("FE CHK ${n} ${k} ", h.size);`).join('\n'))
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene')
e.acts = [w(3), a('god', { u: '@player', on: true }), look(90), w(1), chk('once'), ...[spot, near, pts, now, limit, van].map(o => a('spawn', { u: o.id }, true)), w(1.5), chk('bakarken1'), shot('g_1'), w(4), chk('bakarken2'), shot('g_2'), look(270), w(3), chk('donunce'), look(90), w(1), shot('g_3'), code(`h = maps\\_fe::ents ("${more.id}");\nfor (i = 0; i < h.size; i++)\n\th[i] dodamage (h[i].health + 50, h[i].origin);`), w(4), chk('oldu'), look(270), w(4), chk('takviye'), look(90), w(1), shot('g_4'), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.warn ?? '')
