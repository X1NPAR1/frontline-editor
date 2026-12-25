/** Tank guns, engine sounds and the climb onto Tiger, Panzer IV and T-34; chess and the guard at the wall. node tools/hunttest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Tank ekibi', 82); p.map = 'fe_tirman'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.5);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
O('player', 0, -1200, 90)
const only = process.env.ONLY ?? '', US = 'ally_airborne_garand_82nd', GE = 'axis_wehrmacht_soldier_mp40', T = [['tiger', US], ['panzer', US], ['t34', GE]].map(([veh, ai], i) => { const x = -1600 + i * 1600, v = O('vehicle', x, 300, 270, { veh, arms: ['both', 'gun', 'mg'][i], fire: 'begin', mgfire: 'same', target: '@player', rate: 3, miss: 0 }), m = O('soldier', x - 350, 100, 0, { ai, count: 2, arm: 'smg', lead: 'Lt.', lname: i ? '' : 'Moody', start: 'event', born: 'any', calm: true }), wp = O('wp', x + 600, -200, 0, {}); return { veh, v, m, wp, x } })
const S = ['chess', 'relief', 'mortar'].map((scn, i) => O('live', -1600 + i * 1600, -2600, 0, { scn, near: 120 }))
const h = newEvent(p, 'start', defaults(EVENTS.start.f), 'vurus'); h.acts = [code('while (1)\n{\n\tlevel.player waittill ("damage", d);\n\tif (d > 30)\n\t\tprintln ("FE CHK top mermisi ", d);\n}')]; p.events.push(h)
const g = newEvent(p, 'start', defaults(EVENTS.start.f), 'toplar'); g.acts = T.map(q => a('code', { code: `v = "${q.v.id}";\nwhile (!isdefined (level.fe_v[v].ent))\n\twait (0.1);\nt = level.fe_v[v].ent;\nwhile (isdefined (t))\n{\n\tt waittill ("turret_fire");\n\tprintln ("FE CHK top ${q.veh}");\n}` }, true)); p.events.push(g)
const lk = newEvent(p, 'start', defaults(EVENTS.start.f), 'mgler'); lk.acts = T.map(q => a('code', { code: `v = "${q.v.id}";\nwait (3);\nt = level.fe_v[v].ent;\nif (isdefined (t.fe_mgwant))\n\tprintln ("FE CHK mg ${q.veh} ", t.fe_mgwant);\nelse\n\tprintln ("FE CHK mg ${q.veh} yok");` }, true)); p.events.push(lk)
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene')
e.acts = [a('god', { u: '@player', on: true }), code('level.player takeallweapons();\nlevel.player.ignoreme = true;'), w(1), ...(only ? [] : T).flatMap(q => [see(q.x + 60, -500, 10, 95, 0), w(4), shot('t_' + q.veh + '_ates')]),
  ...T.filter(q => !only || q.veh === only).flatMap(q => [see(q.x - 330, -170, 60, 50, 2), a('tankhunt', { u: q.m.id, v: q.v.id, w: q.wp.id, sec: 3, call: true }, true), ...Array.from({ length: 11 }, (_, i) => [w(1), shot(`t_${q.veh}_${i}`)]).flat(), w(4)]), ...(only ? [] : S).flatMap((o, i) => [see(o.p[0] + 150, -2750, 30, 135, 12), w(i === 2 ? 5 : 2), shot('t_sahne' + i), see(o.p[0] + 60, -2650, 10, 140, 12), w(.9), shot('t_sahne' + i + 'b'), w(1), shot('t_sahne' + i + 'c')]), code('println ("FE CHK bitti");'), a('win')]
p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.errors ?? '')
