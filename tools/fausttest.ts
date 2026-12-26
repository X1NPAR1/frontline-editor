/** One shot with a panzerfaust from a house, from a machine gun and on the way; a box that gets emptier. node tools/fausttest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { check } from '../src/core/check.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Panzerfaust', 81); p.map = 'fe_faust'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c })
const G = 'ally_airborne_garand_82nd', K = 'axis_wehrmacht_soldier_kar98k'; O('player', 0, -2300, 90); let shots = 0
const ev = O('house', 0, 0, 0, { w: 640, l: 448, fl: 2, rooms: 2, stairs: true, style: 'village' }), mg = O('mg', 700, -200, 270, { manned: false }), yer = O('point', -900, -900), son = O('point', 1300, -500)
const man = (x: number, y: number, d: any = {}) => O('soldier', x, y, 270, { ai: G, count: 1, task: 'stay', start: 'event', born: 'any', ...d }), evde = man(-150, -500, { count: 4 }), topcu = man(700, -100), yuruyen = man(-1000, -600), kurban = man(400, -1900, { ai: K, calm: true })
const tank = O('vehicle', 0, -1500, 90, { veh: 'tiger', fire: 'never', mgfire: 'never', start: 'begin' }), tank2 = O('vehicle', 900, -1700, 90, { veh: 'panzer', fire: 'never', mgfire: 'never', start: 'begin' }), duvar = O('wall', -900, -1500, 0, { line: 'stone', h: 128, pts: [[-300, 0], [300, 0]] })
const kutu = O('item', -300, -2300, 0, { item: 'panzerfaust', box: 'full', faust: 6 }), kutu2 = O('item', -300, -2150, 30, { item: 'panzerfaust', box: 'full', faust: 11, glow: 'yellow' }), kutu3 = O('item', -300, -2450, 90, { item: 'panzerfaust', box: 'full', faust: 0, swap: true })
const see = (x: number, y: number, z: number, yaw: number, pit = 8) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pit}, ${yaw}, 0));\nwait (0.3);\nprintln ("FE SHOT pf_${++shots}");\nwait (0.35);`), shot = () => code(`println ("FE SHOT pf_${++shots}");\nwait (0.35);`)
const say = (n: string, o: Obj) => code(`l = level maps\\_fe::ents ("${o.id}");\nfor (i = 0; i < l.size; i++)\n\tif (isalive (l[i]))\n\t{\n\t\tk = "yok";\n\t\tif (isdefined (l[i].fe_did))\n\t\t\tk = l[i].fe_did.kind;\n\t\tprintln ("FE CHK ${n} ", l[i].fe, " is ", k, " silah ", l[i].weapon, " yer ", l[i].origin, " post ", isdefined (l[i].fe_post), " kalkan ", isdefined (l[i].magic_bullet_shield), " can ", l[i].health);\n\t}`)
const press = code('level.fe_press = 1;\nwait (0.2);\nlevel.fe_press = undefined;\nwait (0.8);'), fired = code('level.player takeweapon ("panzerfaust");'), at = (u: Obj, q: Obj, x: any = {}, bg = true) => a('faust', { u: u.id, p: q.id, ...x }, bg)
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player.ignoreme = true;'),
  see(-300, -2370, 4, 90, 30), press, fired, shot(), press, fired, press, fired, shot(), press, fired, press, fired, press, fired, shot(), press, code('println ("FE CHK bos kutu ", level.player hasweapon ("panzerfaust"));'), see(-300, -2230, 4, 90, 30), see(-230, -2450, 4, 180, 30), press, fired, shot(), press, fired,
  a('garrison', { u: evde.id, o: ev.id }, true), a('spawn', { u: topcu.id }), a('mg', { u: topcu.id, m: mg.id }, true), a('spawn', { u: yuruyen.id }), a('spawn', { u: kurban.id }), w(22), code('level.player takeallweapons();'), say('once', evde), say('once', topcu),
  see(-420, -1150, 4, 60, 0), at(evde, tank, {}, true), w(1.5), shot(), w(1), shot(), w(1), shot(), w(1), shot(), w(1.2), shot(), w(1.2), shot(), w(6), say('evden sonra', evde), see(-420, -1150, 4, 60, 0),
  see(760, -700, 4, 100, 0), at(topcu, tank2, {}, true), w(2), shot(), w(1.2), shot(), w(1.2), shot(), w(1.2), shot(), w(9), say('mg sonra', topcu), shot(),
  a('go', { u: yuruyen.id, w: son.id }, true), w(1), see(-790, -960, 4, 150, 0), at(yuruyen, duvar, { w: yer.id }, true), code(`l = level maps\\_fe::ents ("${yuruyen.id}");\ng = l[0];\nfor (i = 0; i < 100 && distance (g.origin, (-900, -900, 0)) > 40; i++)\n\twait (0.1);`), w(.9), shot(), w(.6), shot(), w(.6), shot(), w(.4), shot(), w(.4), shot(), w(3), say('yer sonra', yuruyen), at(yuruyen, kurban, {}, false), say('kurban', kurban), w(8), say('yuruyen', yuruyen), w(1), a('win')]; p.events.push(e)
for (const i of check(p, A)) console.log(i.lv, i.m[0])
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.warn ?? '', r.errors ?? '')
