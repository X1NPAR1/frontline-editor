/** Weapons that lean on a wall and change places with the one in hand. node tools/racktest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Silah degisimi', 65); p.map = 'fe_silah'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
O('player', 0, -300, 90)
O('wall', 0, 200, 0, { line: 'stone', h: 128, pts: [[-400, 0], [400, 0]] })
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
const one = O('item', -100, 170, 90, { item: 'panzerfaust', pose: 'lean', swap: true, cnt: 1, glow: 'yellow' }), box = O('item', 140, 160, 0, { item: 'panzerfaust', box: 'ammo_panzerfaust_box2', swap: true, cnt: 3, glow: 'yellow' }), tilt = O('item', -260, 168, 90, { item: 'mp40', pose: 'lean', roll: 25, swap: true }); O('item', 20, 60, 30, { item: 'kar98k' }); O('item', 260, 172, 90, { item: 'thompson', pose: 'lean', pitch: 8 })
const press = code('level.fe_press = 1;\nwait (0.2);\nlevel.fe_press = undefined;\nwait (0.8);'), say = (n: string) => code(`println ("FE CHK ${n} ", level.player getweaponslotweapon ("primary"), " ", level.player getweaponslotclipammo ("primary"), " ", level.player getweaponslotammo ("primary"), " / ", level.player getweaponslotweapon ("primaryb"), " elde ", level.player getcurrentweapon());`), fired = code('level.player takeweapon ("panzerfaust");')
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene')
e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player setweaponslotclipammo ("primary", 3);\nlevel.player setweaponslotammo ("primary", 77);'), say('basta'), see(0, -60, 4, 90, 12), w(.5), shot('s_1'), see(-100, 105, 4, 90, 25), w(.5), shot('s_2'), press, say('tekli alindi'), shot('s_3'), press, say('geri'), shot('s_4'), press, say('yine alindi'), fired, w(.5), press, say('atildiktan sonra geri'), shot('s_5'),
  see(140, 95, 4, 90, 25), w(.5), shot('s_6'), press, say('kutu alindi'), w(.5), shot('s_7'), fired, w(.4), press, say('kutu ikinci'), fired, see(140, 120, 4, 100, 25), w(.4), code(`level.player setplayerangles (vectortoangles (level.fe_rack["${box.id}"].restorg - level.player.origin - (0, 0, 50)));`), w(.3), shot('s_8'), press, say('kutudan geri'), see(-260, 105, 4, 90, 25), w(.5), press, say('mp40'), shot('s_9'), w(1), say('son'), a('win')]; p.events.push(e)
const f = newEvent(p, 'used', { o: one.id }); f.acts = [code('println ("FE CHK olay alindi");')]; p.events.push(f); void tilt
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.warn ?? '')
