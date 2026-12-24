/** Flak guns: crews, orders, the player on a gun, damage and bombs. node tools/flaktest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Ucaksavarlar', 65); p.map = 'fe_topla'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
const K = 'axis_wehrmacht_soldier_kar98k', M = 'axis_wehrmacht_soldier_mp40'
O('player', -300, -1500, 90)
const pz = O('flak', -1200, 0, 0, { gun: 'panzer', hp: 5000, hrocket: false }), sky = O('flak', -300, 0, 0, { gun: 'f88' }), quad = O('flak', 500, 0, 90, { gun: 'vier' }), free = O('flak', 1300, 0, 90, { gun: 'f88', men: ['', '', '', ''], hp: 2500 })
const tk = O('vehicle', 1400, 1900, 180, { veh: 'panzer', fire: 'never', mgfire: 'never', hp: 900 }), at = O('flak', 500, -900, 90, { gun: 'f88', start: 'event', born: 'any', job: 'target', target: tk.id, rate: 5, miss: 0, men: [M, K, K, K] }), pt = O('wp', -1200, 700, 0)
const L = (n: string) => code(`println ("FE CHK ${n}");`), hp = (o: Obj, n: string) => code(`println ("FE CHK ${n} can ", level.fe_gun["${o.id}"].hp, " ekip kaybi ");\nif (isdefined (level.fe_u["${o.id}"]))\n\tprintln (level.fe_u["${o.id}"].lost);`), go = (o: Obj) => `level.fe_gun["${o.id}"].ent`
for (const [n, o] of [['pz', pz], ['sky', sky], ['quad', quad], ['free', free], ['at', at]] as const) { for (const t of ['blown', 'gunleft', 'enterveh', 'dead']) { const e = newEvent(p, t, t === 'enterveh' ? { v: o.id } : t === 'dead' ? { u: o.id } : { o: o.id }); e.acts = [L(`olay ${t} ${n}`)]; p.events.push(e) } }
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene')
e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player takeallweapons();\nl = getaiarray ("axis");\nfor (i = 0; i < l.size; i++)\n\tl[i].ignoreme = true;'), see(-1200, -420, 4, 90, 0), w(3), shot('t_pz1'), a('gun', { o: pz.id, job: 'hold' }), w(4), shot('t_pz2'), a('gun', { o: pz.id, job: 'sky' }), w(3),
  see(-300, -420, 4, 90, 0), w(1), shot('t_sky1'), w(3), shot('t_sky2'), see(500, -330, 4, 90, 0), w(2), shot('t_quad1'), see(300, 60, 4, 0, 5), w(1), shot('t_quad2'), a('gun', { o: quad.id, job: 'target', t: tk.id }), w(4), see(330, -230, 4, 60, 0), shot('t_quad3'), a('gun', { o: quad.id, job: 'hold' }),
  see(900, -1250, 4, 125, 0), a('spawn', { u: at.id }), w(6), shot('t_at1'), w(4), shot('t_at2'), w(8), shot('t_at3'), hp(at, 'at'),
  // the player takes the free gun and fires
  see(1300, -80, 4, 90, 0), w(1), shot('t_free1'), code(`${go(free)} useby (level.player);`), w(1.5), shot('t_free2'), code(`${go(free)} notify ("turret_fire");`), w(.2), shot('t_free3'), w(4.5), shot('t_free4'), code(`${go(free)} useby (level.player);`), w(1),
  // the crew is shot: the gun is free afterwards
  see(-300, -420, 4, 90, 0), code(`l = maps\\_fe::ents ("${sky.id}");\nl[0] dodamage (l[0].health + 100, l[0].origin);`), w(2.5), shot('t_left1'), hp(sky, 'sky'), a('go', { u: sky.id, w: pt.id }), w(3), shot('t_left2'),
  // damage and the bomb
  see(1300, -700, 40, 90, 5), a('gun', { o: at.id, job: 'target', t: pz.id }), w(8), hp(pz, 'pz mermi sonra'), a('gun', { o: at.id, job: 'target', t: free.id }), w(9), shot('t_free5'), hp(free, 'free mermi sonra'), a('gun', { o: at.id, job: 'hold' }), a('gunhp', { o: pz.id, n: 5000 }), code(`maps\\_fe::boom (level.fe_gun["${pz.id}"].org, 300, 1000);`), w(.5), hp(pz, 'pz boom sonra'), code(`maps\\_fe::boom (level.fe_gun["${pz.id}"].org, 300, 1000, "rocket");\nmaps\\_fe::boom (level.fe_gun["${free.id}"].org, 300, 1000);`), w(.5), hp(pz, 'pz roket sonra'), hp(free, 'free bomba sonra'), a('gunhp', { o: free.id, n: 9000 }), a('rocket', { p: pt.id, o: free.id }), w(4), hp(free, 'free roket sonra'),
  code(`level.player setorigin (level.fe_gun["${pz.id}"].bombat + (-46, 0, -44));\nlevel.player setplayerangles ((10, 0, 0));`), w(.7), shot('t_bomb1'), code(`t = getent ("fe_gunbomb_${pz.id}", "targetname");\nt notify ("trigger", level.player);`), see(-1750, -500, 4, 40, 0), w(3), shot('t_bomb2'), w(2.4), shot('t_bomb3'), w(3), shot('t_bomb4'), a('gun', { o: quad.id, job: 'blow' }), w(2), see(500, -330, 4, 90, 0), w(.5), shot('t_quad4'), w(1), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.warn ?? '')
