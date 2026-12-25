/** Men take position in a house, a stock building and an area, somebody is always at the gun, friends follow near and far. node tools/posttest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { check } from '../src/core/check.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { placeOf } from '../src/core/posts.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Evde mevzi', 81); p.map = 'fe_mevzi'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c })
const G = 'ally_airborne_garand_82nd', K = 'axis_wehrmacht_soldier_kar98k'; O('player', 0, -2000, 90)
const ev = O('house', 0, 0, 0, { w: 640, l: 448, fl: 2, rooms: 2, stairs: true, style: 'village' }), stok = O('building', 1500, 0, 0, { b: 'school' }), yer = O('zone', -1500, 0, 0, { w: 700, l: 500 })
for (const x of [-1700, -1500, -1300]) O('cover', x, 60, 270, { cov: 'crouch' })
const mg = O('mg', 0, -420, 270, { manned: false }), D = placeOf(ev, null).doors, out = D.filter(d => !d.inner), inn = D.filter(d => d.inner); console.log(D.map(d => d.key + ' ' + d.l[0] + ' ' + d.n).join(' | '))
const man = (x: number, y: number, d: any = {}) => O('soldier', x, y, 90, { ai: K, count: 1, task: 'stay', start: 'event', born: 'any', calm: true, ...d }), evde = man(-150, -900, { count: 7, god: false }), okul = man(1500, -900, { count: 5 }), bolge = man(-1500, -700, { count: 3 }), yakin = man(-100, -1750, { ai: G, count: 2, god: true }), uzak = man(200, -1750, { ai: G, count: 2, god: true })
const say = (n: string, o: Obj) => code(`l = level maps\\_fe::ents ("${o.id}");\nfor (i = 0; i < l.size; i++)\n\tif (isalive (l[i]))\n\t\tif (isdefined (l[i].fe_post))\n\t\t\tprintln ("FE CHK ${n} ", i, " ", l[i].fe_post.kind, " kat ", l[i].fe_post.fl, " uzak ", distance (l[i].origin, l[i].fe_post.org));\n\t\telse\n\t\t\tprintln ("FE CHK ${n} ", i, " yersiz ", l[i].origin);`)
const see = (x: number, y: number, z: number, yaw: number, pit = 8) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pit}, ${yaw}, 0));\nprintln ("FE SHOT mv_${++shots}");`); let shots = 0
const far = (n: string) => code([[yakin, 'yakin'], [uzak, 'uzak']].map(([o, k]) => `l = level maps\\_fe::ents ("${(o as Obj).id}");\nfor (i = 0; i < l.size; i++)\n\tif (isalive (l[i]))\n\t\tprintln ("FE CHK ${n} ${k} ", distance (l[i].origin, level.player.origin), " hedef ", l[i].goalradius);`).join('\n'))
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player takeallweapons();\nlevel.player.ignoreme = true;'),
  a('garrison', { u: evde.id, o: ev.id, plan: { doors: { [out[0].key]: 2, ...(inn[0] ? { [inn[0].key]: 1 } : {}) }, fl: { 1: 2 } }, m: mg.id }, true), a('garrison', { u: okul.id, o: stok.id }, true), a('garrison', { u: bolge.id, o: yer.id }, true), a('spawn', { u: yakin.id }), a('spawn', { u: uzak.id }), a('follow', { u: yakin.id, dist: 110 }), a('follow', { u: uzak.id, dist: 650 }), w(32), say('ev', evde), say('okul', okul), say('bolge', bolge), far('dur'),
  see(0, -1000, 4, 90), w(3), see(-120, -60, 12, 216, 5), w(3), see(-130, 0, 148, 180, 5), w(3), see(1500, -900, 4, 90), w(3), see(-1500, -800, 4, 90), w(3),
  ...[1, 2].flatMap(n => [code(`g = getent ("fe_${mg.id}", "targetname");\nl = level maps\\_fe::ents ("${evde.id}");\nb = undefined;\nfor (i = 0; i < l.size; i++)\n\tif (isalive (l[i]) && !isdefined (l[i].fe_post))\n\t\tb = l[i];\nif (isdefined (b))\n{\n\tprintln ("FE CHK vur ${n} ", b.fe, " topa ", distance (b.origin, g.origin));\n\tb dodamage (b.health + 500, b.origin);\n}\nelse\n\tprintln ("FE CHK vur ${n} kimse yok");`), see(0, -900, 4, 90), w(14)]), see(0, -900, 4, 90), say('sonra', evde),
  code('level.player setorigin ((0, -3000, 4));'), w(22), far('yurudu'), see(0, -3000, 4, 90), w(3), a('win')]; p.events.push(e)
for (const i of check(p, A)) console.log(i.lv, i.m[0])
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.warn ?? '', r.errors ?? '')
