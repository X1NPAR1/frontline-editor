/** A defence with a truck and a tank, reinforcements for a house whose gun is manned, a zone nobody leaves, a breakable house corner. node tools/keeptest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Bolge', 129); p.map = 'fe_bolge'
const O = (t: string, x: number, y: number, z = 0, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, z], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string, bg = false) => a('code', { code: c }, bg)
const see = (n: string, x: number, y: number, z: number, yaw: number, pit = 0) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pit}, ${yaw}, 0));\nwait (0.4);\nprintln ("FE SHOT kb_${n}");\nwait (0.4);`)
const G = 'ally_airborne_garand_82nd', K = 'axis_wehrmacht_soldier_kar98k', start = O('player', 0, -1500, 0, 90); void start
// a defence: 14 in all, 6 of them on a truck, one is a tank
const X = -2500, route = (y: number, x0: number, x1: number) => { const q = [O('vwp', x0, y), O('vwp', (x0 + x1) / 2, y), O('vwp', x1, y)]; q[0].d.links = [{ to: q[1].id, w: 1 }]; q[1].d.links = [{ to: q[2].id, w: 1 }]; return q[0].id }
const truck = O('vehicle', X - 1200, 900, 0, 0, { veh: 'truck', start: 'begin', born: 'any', route: route(900, X - 1200, X - 200), speed: 14, men: [K, K, K, K, K, K, '', '', ''] }), tank = O('vehicle', X + 1400, 1300, 0, 180, { veh: 'tiger', start: 'event', born: 'any', route: route(1300, X + 1400, X + 500), speed: 8, fire: 'never', mgfire: 'never' })
const S = O('siege', X, 0, 0, 0, { start: 'event', ais: [K], from: [O('point', X - 300, 1500).id, O('point', X + 200, 1600).id], goal: 'place', end: 'count', n: 14, alive: 9, gap: .6, take: 0, o: 1, text: 'Saldiriyi durdur', left: true, hid: false, vehs: [truck.id, tank.id], vat: { [tank.id]: 4 } })
// a house with a manned gun, and reinforcements with the very same order
const house = O('house', 0, 400, 0, 0, PRESET_HOUSES.find(h => h.id === 'us_cottage')!.d), gun = O('mg', 0, -200, 40, 270, { manned: false }); O('block', 0, -200, 0, 0, { w: 60, l: 24, h: 40 })
const squad = O('soldier', 60, -420, 0, 90, { ai: G, count: 2, start: 'begin', task: 'stay' }), order = (u: string) => a('garrison', { u, o: house.id, m: gun.id, relief: true, call: true, chg: 'need', csec: 40 })
const relief = O('relief', 900, 0, 0, 0, { from: [O('point', 1100, -200).id, O('point', 1100, 300).id], ais: [G], min: 9, gap: 1.5, total: 4, off: true, bacts: [order('@self')], go: 'player' })
// a zone nobody leaves
const zone = O('zone', 2400, 0, 0, 0, { w: 600, l: 600, keep: 'allies' }), kept = O('soldier', 2400, 0, 0, 270, { ai: G, count: 3, start: 'event', born: 'any', task: 'stay' }), out = O('wp', 2400, -900)
// a corner of a house
const box = O('house', 3400, 0, 0, 0, { w: 640, l: 448, fl: 2, rooms: 2, style: 'village' }), corner = O('brk', 3670, -224, 96, 270, { by: 'blast', depth: 40, host: box.id, pts: [[-60, -56], [130, -56], [150, 20], [110, 60], [-70, 50]], fold: [{ y: 50, turn: 90 }] })
const say = (n: string) => code(`men = getaiarray ("allies");\nfor (i = 0; i < men.size; i++)\n{\n\tk = "-";\n\tif (isdefined (men[i].fe_did))\n\t\tk = men[i].fe_did.kind;\n\tq = "";\n\tif (isdefined (men[i].fe_post))\n\t\tq = men[i].fe_post.name;\n\tprintln ("FE CHK ${n} ", men[i].fe, " ", k, " post ", q, " gun ", isdefined (men[i].fe_guntok), " at ", men[i].origin);\n}`)
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); p.events.push(e); const at = (id: string) => `level.fe_u["${id}"].guys`
e.acts = [w(2), a('god', { u: '@player', on: true }), code('level.player.ignoreme = true;\nlevel.player takeallweapons();'),
  see('kose1', 4020, -540, 40, 135, -4), code(`level thread maps\\_fe::boom ((3690, -250, 100), 160, 300, "rocket");`), w(1.2), see('kose2', 4020, -540, 40, 135, -4), w(2.5), see('kose3', 4020, -540, 40, 135, -4), see('kose4', 3900, -420, 60, 135, 0),
  a('spawn', { u: kept.id }), w(2), see('bolge1', 2400, -1100, 60, 90, 0), a('go', { u: kept.id, w: out.id }, true), w(9), say('tutuldu'), see('bolge2', 2400, -1100, 60, 90, 0), a('follow', { u: kept.id, t: '@player' }, true), w(6), say('takip'), a('zkeep', { o: zone.id, on: false }), a('follow', { u: kept.id, t: '@player' }, true), w(8), say('serbest'), a('remove', { u: kept.id }),
  see('ev0', 700, -900, 60, 120, 0), order(squad.id), w(7), a('relief', { o: relief.id, on: true }), w(28), say('takviye'), see('ev1', 700, -900, 60, 120, 0), see('ev2', 500, 400, 60, 180, 0), a('kill', { u: squad.id }), w(16), say('squad oldu'), see('ev3', 700, -900, 60, 120, 0), a('relief', { o: relief.id, on: false }),
  code(`level.player setorigin ((${X}, -700, 60));`), a('siege', { o: S.id }, true), w(9), see('sav1', X - 700, 500, 60, 45, 0), w(6), see('sav2', X - 700, 500, 60, 45, 0),
  code(`s = level.fe_siege["${S.id}"];\nold = -1;\nshot = 0;\nfor (t = 0; t < 400 && isdefined (s.on); t++)\n{\n\tleft = s.total - s.carn - s.n + maps\\_fe::siege_men (s, level.fe_u["${S.id}"]).size + maps\\_fe::cars_left (s, true);\n\tif (left != old)\n\t\tprintln ("FE CHK kalan ", left, " truck ", maps\\_fe::car_left (s.cars[0]), " tank ", maps\\_fe::car_left (s.cars[1]));\n\told = left;\n\tif (t % 4 == 0)\n\t{\n\t\tlist = maps\\_fe::siege_out (s, maps\\_fe::siege_men (s, level.fe_u["${S.id}"]));\n\t\tif (list.size)\n\t\t\tlist[0] dodamage (list[0].health + 500, list[0].origin);\n\t\telse if (isdefined (level.fe_v["${tank.id}"].ready) && !shot && left < 3)\n\t\t{\n\t\t\tshot = 1;\n\t\t\tprintln ("FE CHK tank vurulur");\n\t\t\tlevel thread maps\\_fe::a_kill ("${tank.id}");\n\t\t}\n\t}\n\twait (0.25);\n}\nprintln ("FE CHK savunma bitti ", isdefined (s.on), " dead ", s.dead);`), see('sav3', X, 200, 60, 60, 0), w(1), a('win')]
for (const i of check(p, A)) console.log(i.lv, i.m[0])
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.warn ?? '', r.errors ?? '')
void at; void corner
