/** Who breaks the door in when the first man is shot, and who may not die. node tools/kicktest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Kapiyi kim kirsin', 65); p.map = 'fe_kapi'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c })
const G = 'ally_airborne_garand_82nd', K = 'axis_wehrmacht_soldier_kar98k'; O('player', 0, -1500, 90)
const X = [-1200, -600, 0, 600, 1200], door = X.map(x => O('door', x, 0, 0, { dkind: 'locked' })), man = (x: number, y: number, d: any = {}) => O('soldier', x, y, 90, { ai: G, count: 1, task: 'stay', start: 'event', born: 'any', calm: true, ...d })
const shot = O('door', -300, -1100, 0, { dkind: 'break' }), blown = O('door', 300, -1100, 0, { dkind: 'both' })
const st = (n: string, o: Obj) => code(`l = maps\\_fe::door_list ("${o.id}");\nprintln ("FE CHK ${n} kapi ", isdefined (l[0].fe_open), " kirik ", isdefined (l[0].fe_gone));`), who = (n: string, o: Obj) => code(`l = level maps\\_fe::ents ("${o.id}");\nif (l.size && isalive (l[0]))\n\tprintln ("FE CHK ${n} sag can ", l[0].health, " kalkan ", isdefined (l[0].magic_bullet_shield), " ignore ", l[0].ignoreme);\nelse\n\tprintln ("FE CHK ${n} olu");`)
// hits a man as soon as he is this near to his door
const hit = (o: Obj, d: Obj, near: number, dmg: string, later = 0) => { const e = newEvent(p, 'signal', { name: 'vur' + o.id }); e.acts = [code(`for (i = 0; i < 400; i++)\n{\n\tl = level maps\\_fe::ents ("${o.id}");\n\tif (l.size && isalive (l[0]) && distance (l[0].origin, (${d.p[0]}, ${d.p[1]}, 0)) < ${near})\n\t\tbreak;\n\twait (0.05);\n}\n${later ? `wait (${later});\n` : ''}l = level maps\\_fe::ents ("${o.id}");\nif (l.size && isalive (l[0]))\n{\n\tprintln ("FE CHK vurdu ${o.id}");\n\tl[0] dodamage (${dmg}, l[0].origin + (0, -50, 40));\n}`)]; p.events.push(e); return a('signal', { name: 'vur' + o.id }) }
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'), T = (n: string, d: Obj, m: Obj, h: Act | null, rest: Obj[], x: any = {}) => { e.acts.push(...[m, ...rest].map(o => a('spawn', { u: o.id })), w(1), code(`println ("FE STAGE ${n} asil ${m.id} yedek ${rest.map(o => o.id).join(' ')}");\nlevel.player setorigin ((${d.p[0] + 170}, -420, 4));\nlevel.player setplayerangles ((4, 115, 0));`), ...(h ? [h] : []), a('kick', { u: m.id, o: d.id, ...x }), code(`println ("FE SHOT ka_${n}");`), w(1), st(n, d), who(n, m), ...[m, ...rest].map(o => a('remove', { u: o.id })), w(.5)) }
e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player takeallweapons();')]
const m1 = man(X[0], -400), m2 = man(X[1], -400), m3 = man(X[2], -400), m4 = man(X[3], -400, { god: true }), m5 = man(X[4], -400, { ai: K })
T('yolda', door[0], m1, hit(m1, door[0], 200, '1000'), [man(X[0] - 120, -520), man(X[0] + 300, -900)])
T('tekmede', door[1], m2, hit(m2, door[1], 54, '1000', .35), [man(X[1] - 120, -520)])
T('odunc', door[2], m3, hit(m3, door[2], 200, '1000'), [], { safe: true })
T('kahraman', door[3], m4, hit(m4, door[3], 200, '1000'), [], { safe: true })
T('yalniz', door[4], m5, hit(m5, door[4], 200, '1000'), [])
e.acts.push(st('once', shot), code(`for (i = 0; i < 3; i++)\n{\n\tmagicbullet ("thompson", (-300, -1250, 50), (-300, -1000, 50));\n\twait (0.2);\n}`), w(1), st('kursun', shot), st('once', blown), a('boom', { p: O('point', 300, -1160).id }), w(1.5), st('bomba', blown), a('win')); p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.warn ?? '', r.errors ?? '')
