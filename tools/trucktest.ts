/** The Soviet truck: men in it, driving, getting out, blowing up. node tools/trucktest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Kamyon', 65); p.map = 'fe_kamyon'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.6);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
const MO = 'ally_russianarmy_mosin', PP = 'ally_russianarmy_ppsh', all = [MO, PP, MO, MO, PP, MO, MO, PP, MO]
O('player', 0, -900); const P = [O('vwp', -1600, 0), O('vwp', -600, 0), O('vwp', 300, 0)]; P[0].d.links = [{ to: P[1].id, w: 1 }]; P[1].d.links = [{ to: P[2].id, w: 1 }]
const go = O('vehicle', -1600, 0, 0, { veh: 'sovtruck', start: 'event', born: 'any', route: P[0].id, speed: 14, men: all }), st = O('vehicle', 900, 900, 90, { veh: 'sovtruck', men: [MO, '', '', '', '', '', '', '', ''] }), ge = O('vehicle', 1400, 900, 90, { veh: 'truck' })
const n = `l = level maps\\_fe::ents ("${go.id}_c");\nfor (i = 0; i < l.size; i++)\n\tif (isalive (l[i]) && isdefined (level.fe_v["${go.id}"].ent))\n\t\tprintln ("FE CHK N ", i, " ", l[i].origin - level.fe_v["${go.id}"].ent.origin, " ", l[i].team, " ", l[i].name);`
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene')
e.acts = [a('god', { u: '@player', on: true }), code('level.player takeallweapons();\nlevel.player.ignoreme = true;'), see(1150, 300, 40, 90, 0), w(1), shot('r_iki'), see(-900, -420, 60, 90, 8), a('spawn', { u: go.id }), w(3), shot('r_yol'), see(300, -420, 90, 90, 12), w(4), shot('r_geldi'), code(n.replace('CHK N', 'CHK binili')), w(6), shot('r_in1'), w(1), shot('r_in2'), w(3), shot('r_in3'), code(n.replace('CHK N', 'CHK indi')), see(900, 300, 60, 90, 5), a('kill', { u: st.id }), w(1), shot('r_patla'), w(3), shot('r_enkaz'), code('println ("FE CHK bitti");'), a('win')]
p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.errors ?? '')
