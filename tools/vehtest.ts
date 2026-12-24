/** Test map for crews, machine guns, convoys and ways of walking. node tools/vehtest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { PRESET_HOUSES as PRESETS } from '../src/core/presets.ts'
import { defaults, PACES } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Arac denemesi', 129); p.map = 'fe_arac'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.7);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
const K = 'axis_wehrmacht_soldier_kar98k', M = 'axis_wehrmacht_soldier_mp40', F = 'axis_wehrmacht_officer_mp40', full = (n: number) => Array.from({ length: n }, (_, i) => i % 3 ? K : M)
O('player', 0, 0, 0)
// standing vehicles
const h = O('vehicle', -1500, -1500, 0, { veh: 'halftrack', men: [K, M, ...full(8)], mgfire: 'never' }), t = O('vehicle', -1500, -1100, 0, { veh: 'truck', men: [K, F, K, '', M, '', K, K, ''] }), k = O('vehicle', -1500, -800, 0, { veh: 'kubel', men: [K, F, M] }), b = O('vehicle', -1500, -550, 0, { veh: 'bmw', men: [K, M, K] })
O('vehicle', -1500, -200, 0, { veh: 'tiger', fire: 'never', mgfire: 'never' }); O('vehicle', -1500, 100, 0, { veh: 'panzer', fire: 'never', mgfire: 'never', mg: false }); O('vehicle', -1500, 400, 0, { veh: 't34', fire: 'never', mgfire: 'never' })
// convoy
const v = [O('vwp', -3000, 2200, 0), O('vwp', -1500, 2200, 0), O('vwp', 1200, 2200, 0)]; v[0].d.links = [{ to: v[1].id, w: 1 }]; v[1].d.links = [{ to: v[2].id, w: 1 }]
const c1 = O('vehicle', -3000, 2200, 0, { veh: 'halftrack', start: 'event', route: v[0].id, speed: 10, mgfire: 'never' }), c2 = O('vehicle', -3000, 2200, 0, { veh: 'truck', start: 'event', route: v[0].id, speed: 14, lead: c1.id })
const f1 = O('wp', -1300, 2400, 0, {}), f2 = O('wp', 1300, 2400, 0, {}); f1.d.links = [{ to: f2.id, w: 1 }]; const men = O('soldier', -2300, 2400, 0, { ai: K, count: 8, task: 'route', wp: f1.id, form: 'column', gait: 'w_stiff', calm: true, start: 'event' })
const cv = [[-6000, 3800], [-3000, 3800], [0, 3800], [6000, 3800]].map(q => O('vwp', q[0], q[1], 0)); cv.forEach((o, i) => { if (cv[i + 1]) o.d.links = [{ to: cv[i + 1].id, w: 1 }] })
const our = O('vehicle', -6000, 3800, 0, { veh: 'truck', start: 'event', route: cv[0].id, speed: 24, god: true, men: ['ally_airborne_garand_82nd', '', '', '', '', '', '', '', ''] }), his = O('vehicle', -6000, 3800, 0, { veh: 'truck', start: 'event', route: cv[0].id, speed: 24, lead: our.id, chase: true, space: 700, flip: true, men: [K, M, '', K, '', M, '', '', ''] })
const gs = O('soldier', -300, 5200, 0, { ai: K, count: 3, spare: true, start: 'event' }), us = O('soldier', 700, 5200, 180, { ai: 'ally_airborne_garand_82nd', count: 3, start: 'event', god: true }), rideT = O('vehicle', 3000, 5200, 0, { veh: 'truck', men: ['ally_airborne_garand_82nd', '', '', '', '', '', '', '', ''], enter: 'ride', enterby: 'near', pseat: 'left' }), dh = ['de_town', 'de_bunker', 'de_works', 'de_tavern'].map((q, i) => { const P = PRESETS.find(x => x.id === q)!; return O('house', 2600 + i * 1000, 6300, 270, { ...P.d }) })
const bw = O('border', 0, -3000, 0, { who: 'all', off: true, closed: false, h: 200, pts: [[-300, 0], [300, 40]] }), bt = O('border', 0, -3600, 0, { who: 'axis', closed: false, h: 200, pts: [[-300, 0], [300, 0]] })
const ray = 'q = bullettrace ((0, -3200, 30), (0, -2800, 30), false, undefined);\nprintln ("FE DUVAR ", q["fraction"]);'
const crate = O('prop', 0, 700, 0, { model: 'crate_misc1', keys: [{ p: [0, 0, 120], yaw: 90, pitch: 0, roll: 0, sec: 2 }, { p: [200, 0, 120], yaw: 180, pitch: 0, roll: 60, sec: 2 }], kloop: 'swing' }), hs = A.defs[0].id, big = O('building', 2600, -200, 20, { b: hs, sx: 1.4, sy: 1.2, sz: 1.2 }); O('building', 4300, -200, 20, { b: hs })
// one man for each way of walking
const W = PACES.filter(q => /^w_|jog|sprint/.test(q[0])).map((q, i) => { const e = O('wp', 1900, -1900 + i * 90, 0, { r: 32 }), s = O('soldier', 900, -1900 + i * 90, 0, { ai: 'ally_airborne_garand_82nd', count: 1, task: 'route', wp: e.id, gait: q[0], calm: true, start: 'event' }); return s.id })
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'), side = (o: Obj, n: string) => [see(o.p[0] + 30, o.p[1] - 230, 10, 95, 6), w(.5), shot(n), see(o.p[0] + 230, o.p[1] - 60, 40, 165, 8), w(.4), shot(n + '2')]
e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player takeallweapons();'), ...side(h, 'a_yarim'), ...side(t, 'a_kamyon'), ...side(k, 'a_kubel'), ...side(b, 'a_bmw'), see(-1180, 100, 20, 180, 3), w(.4), shot('a_tank'),
  ...W.map(i => a('spawn', { u: i })), w(1.5), see(1300, -2250, 40, 70, 4), w(.6), shot('a_yuru1'), w(1), see(1600, -1100, 40, 250, 4), shot('a_yuru2'),
  code(ray), a('wallon', { o: bw.id, on: true }), w(.2), code(ray), a('wallon', { o: bt.id, on: false }), a('play', { o: crate.id, on: true }), see(0, 350, 40, 80, -4), w(1), shot('b_kutu1'), w(1.6), shot('b_kutu2'), w(1.5), shot('b_kutu3'), see(3450, -1500, 60, 95, 0), w(.4), shot('b_bina'),
  a('unload', { v: h.id }, true), see(-1950, -1500, 60, 0, 6), w(3), shot('b_in1'), w(3), shot('b_in2'), see(-1150, -1750, 60, 150, 6), a('kill', { u: h.id }), w(1.2), shot('b_patla1'), w(2), shot('b_patla2'), ...W.map(i => a('remove', { u: i })), ...[t, k, b].map(o => a('remove', { u: o.id })), w(1),
  a('spawn', { u: c1.id }), a('spawn', { u: men.id }), w(6), a('spawn', { u: c2.id }), w(3), see(-600, 1700, 60, 120, 4), w(4), shot('b_konvoy1'), w(4), see(300, 1700, 60, 120, 4), shot('b_konvoy2'), w(8), shot('b_konvoy3'), a('remove', { u: c1.id }), a('remove', { u: c2.id }), a('remove', { u: men.id }), w(1),
  a('spawn', { u: our.id }), w(1), a('ride', { v: our.id, on: true }), w(1.5), a('spawn', { u: his.id }), code('level.player setplayerangles ((5, 180, 0));'), w(7), shot('b_takip1'), w(3), shot('b_takip2'), code(`g = level.fe_v["${his.id}"].ent.fe_crew[0];\ng dodamage (g.health + 100, g.origin);`), w(.9), shot('b_takla1'), w(.8), shot('b_takla2'), w(2), shot('b_takla3'),
  a('ride', { v: our.id, on: false }), a('remove', { u: his.id }), a('spawn', { u: gs.id }), a('spawn', { u: us.id }), a('god', { u: '@player', on: false }), see(200, 4850, 10, 90, 0), code('level.player.health = level.player.maxhealth;'), w(5), see(200, 4600, 40, 85, 0), w(2), code('println ("FE SPARE can ", level.player.health, " / ", level.player.maxhealth);'), shot('b_sinema'), a('remove', { u: gs.id }), a('remove', { u: us.id }), a('god', { u: '@player', on: true }), see(3000, 5080, 10, 90, 0), w(2.5), shot('b_binis'), a('ride', { v: rideT.id, on: false }), see(4100, 4900, 260, 90, 6), w(.6), shot('b_alman'), code('println ("FE CHK bitti");'), a('win')]
p.events.push(e)
if (process.env.PART === 'chase') { const i = e.acts.findIndex(q => q.t === 'spawn' && q.a.u === our.id); e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player takeallweapons();'), ...e.acts.slice(i)]; for (const o of [h, t, k, b]) p.objs.splice(p.objs.indexOf(o), 1) }
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.errors ?? '', r.step ?? '')
