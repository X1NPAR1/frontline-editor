/** Test map for crews, machine guns, convoys and ways of walking. node tools/vehtest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults, PACES } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Arac denemesi', 65); p.map = 'fe_arac'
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
// one man for each way of walking
const W = PACES.filter(q => /^w_|jog|sprint/.test(q[0])).map((q, i) => { const e = O('wp', 1900, -1900 + i * 90, 0, { r: 32 }), s = O('soldier', 900, -1900 + i * 90, 0, { ai: 'ally_airborne_garand_82nd', count: 1, task: 'route', wp: e.id, gait: q[0], calm: true, start: 'event' }); return s.id })
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'), side = (o: Obj, n: string) => [see(o.p[0] + 30, o.p[1] - 230, 10, 95, 6), w(.5), shot(n), see(o.p[0] + 230, o.p[1] - 60, 40, 165, 8), w(.4), shot(n + '2')]
e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player takeallweapons();'), ...side(h, 'a_yarim'), ...side(t, 'a_kamyon'), ...side(k, 'a_kubel'), ...side(b, 'a_bmw'), see(-1180, 100, 20, 180, 3), w(.4), shot('a_tank'),
  ...W.map(i => a('spawn', { u: i })), w(1.5), see(1300, -2250, 40, 70, 4), w(.6), shot('a_yuru1'), w(1), see(1600, -1100, 40, 250, 4), shot('a_yuru2'),
  a('spawn', { u: c1.id }), a('spawn', { u: men.id }), w(6), a('spawn', { u: c2.id }), w(3), see(-600, 1700, 60, 120, 4), w(4), shot('a_konvoy1'), w(4), see(300, 1700, 60, 120, 4), shot('a_konvoy2'), w(8), shot('a_konvoy3'), w(12), shot('a_konvoy4'), w(5), shot('a_konvoy5'),
  a('unload', { v: h.id }, true), a('unload', { v: k.id }, true), see(-1950, -1500, 60, 0, 6), w(3), shot('a_in1'), w(3), shot('a_in2'), see(-1150, -1500, 60, 180, 6), a('kill', { u: h.id }), w(1.2), shot('a_patla1'), w(2), shot('a_patla2'), code('println ("FE CHK bitti");'), a('win')]
p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.errors ?? '', r.step ?? '')
