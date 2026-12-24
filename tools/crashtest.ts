/** Test map for crashes, fences that break, doors, rockets. node tools/crashtest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Kaza denemesi', 97); p.map = process.env.PF ? 'fe_pf' : 'fe_kaza'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
const K = 'axis_wehrmacht_soldier_kar98k', M = 'axis_wehrmacht_soldier_mp40'
O('player', 0, -600, 0)
const acts: Act[] = [w(3), a('god', { u: '@player', on: true }), code('level.player takeallweapons();')]
;(['flip', 'spin', 'ditch', 'blow', 'halt'] as const).forEach((how, i) => {
  const y = 600 + i * 700, P = [-2600, -1200, 200, 2400].map(x => O('vwp', x, y, 0)); P.forEach((q, k) => { if (P[k + 1]) q.d.links = [{ to: P[k + 1].id, w: 1 }] })
  const line = ['fence', 'wire', 'stone', 'hedge', 'fence'][i]; O('wall', -600, y - 220, 90, { line, crush: true, h: 56, pts: [[0, 0], [440, 0]] })
  const v = O('vehicle', -2600, y, 0, { veh: i % 2 ? 'kubel' : 'truck', start: 'event', born: 'any', route: P[0].id, speed: 26, men: i % 2 ? [K, M, ''] : [K, M, '', K, '', '', '', '', ''] })
  acts.push(a('spawn', { u: v.id }), see(-700, y - 420, 20, 75, 3)); const e = newEvent(p, 'arrive', { u: v.id, w: P[2].id }); e.acts = [a('flip', { v: v.id, how })]; p.events.push(e)
  acts.push(code(`while (level.fe_v["${v.id}"].ent.origin[0] < -560)\n\twait (0.05);`), shot(how + '_1'), code(`while (level.fe_v["${v.id}"].ent.origin[0] < 60)\n\twait (0.05);`), see(500, y - 520, 60, 85, 5), w(.6), shot(how + '_2'), w(.45), shot(how + '_3'), w(2.2), shot(how + '_4'), a('remove', { u: v.id }))
})
const hs = ['kick', 'smash', 'blast'].map((how, i) => { const h = O('house', -1500 + i * 900, -2300, 270, { w: 420, l: 380 }); return [how, h] as const })
for (const [how, h] of hs) { const d = newEvent(p, 'dooropen', { o: h.id }); d.acts = [a('signal', { name: 'kapi' })]; p.events.push(d); acts.push(see(h.p[0], h.p[1] + 520, 10, 270, 2), w(.3), a('breakdoor', { o: h.id, how }), w(.25), shot('kapi_' + how), w(1)) }
const C = [-3600, -1000, 1500, 4000].map(x => O('vwp', x, -3400, 0)); C.forEach((q, k) => { if (C[k + 1]) q.d.links = [{ to: C[k + 1].id, w: 1 }] })
const our = O('vehicle', -3600, -3400, 0, { veh: 'truck', start: 'event', born: 'any', route: C[0].id, speed: 22, men: ['ally_airborne_garand_82nd', '', '', '', '', '', '', '', ''] }), his = O('vehicle', -3600, -3400, 0, { veh: 'truck', start: 'event', born: 'any', route: C[0].id, speed: 22, lead: our.id, chase: true, space: 650, crash: 'flip', pf: 3, men: [K, M, '', K, '', '', '', '', ''] })
// the camera rides beside the chasing truck
if (process.env.PF) { acts.length = 3; p.objs = p.objs.filter(o => o.t === 'player' || o.t === 'vwp' && C.includes(o) || o === our || o === his) }
const ride = (dx: number, dy: number, yaw: number) => code(`v = level.fe_v["${his.id}"].ent;\nfor (i = 1; i < 200 && isdefined (v); i++)\n{\n\tlevel.player setorigin (v.origin + (${dx}, ${dy}, 90));\n\tlevel.player setplayerangles ((8, ${yaw}, 0));\n\tif (i % 14 == 0)\n\t\tprintln ("FE SHOT pf_", (i / 14));\n\twait (0.05);\n}`)
acts.push(a('spawn', { u: our.id }), w(3), a('spawn', { u: his.id }), w(.3), ride(-60, -330, 65), code('println ("FE CHK bitti");'), a('win'))
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = acts; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.warn ?? '')
