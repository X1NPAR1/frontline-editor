/** Things on a slope: standing, driven there, on a ramp and on top of a hill. node tools/slopetest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { lean } from '../src/core/fit.ts'
import { Ground } from '../src/core/world.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Yokus', 65); p.map = 'fe_yokus'
const T = p.terrain, H = (T.n - 1) * T.cell / 2; T.h = T.h.slice(); for (let j = 0; j < T.n; j++) for (let i = 0; i < T.n; i++) T.h[j * T.n + i] = Math.max(0, Math.min(420, (i * T.cell - H - 150) * .36))
const put = (t: any, at: any, yaw: number, d: any, name = '') => { const o = newObj(p, t, at, yaw, d); o.name = name; p.objs.push(o); return o }
put('player', [-300, 0, 0], 0, {}); const V = [put('vehicle', [620, -500, 0], 0, { veh: 'tiger' }, 'tiger'), put('vehicle', [620, -200, 0], 90, { veh: 'panzer' }, 'panzer yan'), put('vehicle', [620, 100, 0], 200, { veh: 'truck' }, 'kamyon'), put('vehicle', [700, 330, 0], 45, { veh: 'kubel' }, 'kubel')]
put('prop', [420, -60, 0], 30, { model: 'crate_misc1', scale: 2 }); put('prop', [420, 60, 0], 0, { model: 'crate_misc1', scale: 2, live: true }); put('prop', [420, 200, 0], 0, { model: 'fulltreea', scale: .5 }); put('item', [330, 0, 0], 60, { item: 'mp40' }); put('item', [330, 60, 0], 0, { item: 'panzerfaust', box: 'ammo_panzerfaust_box1' })
const a = put('vwp', [-200, 900, 0], 0, {}), b = put('vwp', [500, 900, 0], 0, {}), c = put('vwp', [800, 900, 0], 0, {}); a.d.links = [{ to: b.id, w: 1 }]; b.d.links = [{ to: c.id, w: 1 }]; V.push(put('vehicle', [-200, 900, 0], 0, { veh: 'panzer', route: a.id }, 'yoldan gelen'))
const g = new Ground(p); for (const o of V) console.log(o.name, o.id, lean(g, o))
const code = (c: string) => ({ t: 'code', a: { code: c } }), e = newEvent(p, 'start', defaults(EVENTS.start.f), 'kamera'), w = (sec: number) => ({ t: 'wait', a: { ...defaults(ACTS.wait.f), sec } }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`), see = (n: number, at: number[], ang: number[]) => code(`k${n} = spawn ("script_origin", (${at}));\nlevel.player setorigin (k${n}.origin);\nlevel.player playerlinkto (k${n});\nlevel.player setplayerangles ((${ang}));`), off = code('level.player unlink();')
const log = code(V.map(o => `if (isdefined (level.fe_v["${o.id}"].ent)) println ("FE CHK ${o.name} ", level.fe_v["${o.id}"].ent.origin, " ", level.fe_v["${o.id}"].ent.angles);`).join('\n'))
e.acts = [w(2), code('maps\\_fe::a_god ("@player", 1);'), log, see(1, [560, -900, 260], [8, 80, 0]), w(1.5), shot('v_1'), off, see(2, [100, 20, 130], [6, 0, 0]), w(1.5), shot('v_2'), off, see(3, [560, 640, 300], [16, 285, 0]), w(1.5), shot('v_3'), off, w(8), see(4, [560, 500, 280], [10, 65, 0]), w(1.5), shot('v_4'), off, log, { t: 'win', a: defaults(ACTS.win.f) }] as any; p.events.push(e)
console.log(check(p, A).filter(i => i.lv !== 'info').map(i => i.m[0]))
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const x: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(x.warn ?? '')
