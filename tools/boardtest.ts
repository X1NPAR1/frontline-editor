/** Special characters in vehicles, words on a black screen while the player jumps, a dialogue after an event. node tools/boardtest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Bindirme', 97); p.map = 'fe_bindir'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c })
const see = (x: number, y: number, z: number, yaw: number, pitch = 8) => code(`level.player unlink();\nlevel.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
O('player', 0, -2400, 90, { chute: true })
const GA = 'ally_airborne_garand_82nd', FO = 'ally_airborne_officer_thompson+foley', PR = 'ally_british_officer_sten+price', MOO = 'ally_airborne_thompson+moody'
const hero = (id: string, ai: string, x: number, y: number) => O('soldier', x, y, 90, { ai, hero: id, god: true, uname: id, task: 'stay' }, )
const T: { v: Obj; u: Obj[] }[] = [
  { v: O('vehicle', -1500, 0, 0, { veh: 'truck', men: [GA, GA, '', '', '', '', '', '', ''] }), u: [hero('foley', 'ally_airborne_officer_thompson', -1500, -300), O('soldier', -1600, -300, 90, { ai: GA, count: 2, task: 'stay' })] },
  { v: O('vehicle', -500, 0, 0, { veh: 'kubel', men: ['', '', ''] }), u: [hero('price', 'ally_british_officer_sten', -500, -300)] },
  { v: O('vehicle', 500, 0, 0, { veh: 'halftrack', men: [GA, GA, '', '', '', '', '', '', '', ''] }), u: [hero('moody', 'ally_airborne_thompson', 500, -300)] },
  { v: O('vehicle', 1500, 0, 0, { veh: 'bmw', men: [GA, '', ''] }), u: [hero('waters', 'ally_british_commando_sten', 1500, -300)] }]
const seat = O('vehicle', -1500, 900, 0, { veh: 'truck', men: [GA, FO, MOO, PR, '', '', '', '', ''] }), k2 = O('vehicle', 0, 900, 0, { veh: 'kubel', men: [GA, FO, PR] })
const chk = (n: string) => code(['truck', 'kubel', 'halftrack', 'bmw'].map((_, i) => `t = level.fe_v["${T[i].v.id}"].ent;\nfor (i = 0; i < t.fe_crew.size; i++)\n\tif (isalive (t.fe_crew[i]))\n\t\tprintln ("FE CHK ${n} ${T[i].v.d.veh} ", t.fe_crew[i].name, " seat ", t.fe_crew[i].fe_seat, " d ", distance (t.fe_crew[i].origin, t.origin), " out ", isdefined (t.fe_crew[i].fe_out));`).join('\n'))
T[0].v.d.group = 'karisik'; O('soldier', -1500, 1500, 90, { ai: GA, count: 2, group: 'karisik', task: 'stay' })
p.talks = [{ id: 'k900', name: 'Sonra', lines: [{ who: T[0].u[0].id, sound: '', text: 'Araca bindik.', anim: '', look: '', pause: .3, secs: 1 }] }]
const s = newEvent(p, 'start', defaults(EVENTS.start.f), 'yazi'); s.acts = [a('intro', { text: 'Bir\nIki\nUc' })]
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene')
e.acts = [w(14), a('god', { u: '@player', on: true }), code('level.player.ignoreme = true;'), ...T.flatMap(q => q.u.map(u => a('board', { u: u.id, v: q.v.id }, true))), w(24), chk('bindi'), ...['attack', 'defend', 'stay', 'stance', 'calm', 'look', 'follow', 'retreat', 'go', 'fire', 'trait', 'acc', 'dismiss'].map(k => a(k, { u: '#karisik', ...(k === 'attack' ? { t: '@axis' } : ['defend', 'look', 'retreat', 'fire'].includes(k) ? { p: '@player' } : {}) }, k === 'look' || k === 'fire')), code('println ("FE CHK etiket tamam");'), ...[-1500, -500, 500, 1500].flatMap(x => [see(x - 150, -260, 40, 60), w(3)]), see(-1650, 640, 60, 60), w(3), see(-150, 640, 40, 60), w(3), see(350, -260, 40, 60), ...T.map(q => a('unload', { v: q.v.id }, true)), a('unload', { v: seat.id }, true), a('unload', { v: k2.id }, true), w(12), chk('indi')]
const n = newEvent(p, 'called', {}, 'konus'); n.host = { o: e.id, k: 'end' }; n.delay = 1; n.acts = [{ t: 'talk', a: { t: 'k900' } }, w(2), a('win')]
p.events.push(s, e, n)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.errors ?? '')
