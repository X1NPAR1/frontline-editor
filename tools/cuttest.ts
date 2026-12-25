/** Ground painted with caulk still carries men, and the closed border has no gap. node tools/cuttest.ts <game> [big] */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { brushSquares, sqPos } from '../src/core/groundcut.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
import { Ground, edgeModels } from '../src/core/world.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], big = process.argv[3] === 'big', A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Zemin', big ? 97 : 41); p.map = big ? 'fe_zeminb' : 'fe_zemin'
const O = (t: string, x: number, y: number, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], 0, d); p.objs.push(o); return o }, a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x } }), code = (c: string) => a('code', { code: c })
const T = p.terrain, n = T.n; for (let i = 0; i < n * n; i++) { const x = (i % n) * 128 - (n - 1) * 64, y = Math.floor(i / n) * 128 - (n - 1) * 64; T.h[i] = Math.round(40 * Math.sin(x / 300) * Math.cos(y / 260)) }
T.cut = brushSquares(T, 700, 0, 230, false); const H = (n - 1) * 64 - 700, e0 = O('edge', 0, 0, { pts: [[-H, -H], [H, -H], [H, H], [-H, H]], bend: 0, closed: true, deco: 'both', thick: 'full', cards: ['hedge', 'leafy'] }); O('player', 0, -200)
const w = O('wp', 1150, 0), s = O('soldier', 250, 0, { ai: 'ally_british_commando_enfield', task: 'hold' }), g = new Ground(p); console.log('plants', edgeModels(e0, g).length)
const pts = T.cut!.filter((_, i) => i % 3 === 0).map(k => { const [x, y] = sqPos(T, k); return [x + 21, y + 37] }), trace = pts.map(([x, y]) => `z = ${g.at(x, y).toFixed(2)};\nt = bullettrace ((${x}, ${y}, 400), (${x}, ${y}, -400), false, undefined);\nif (t["position"][2] - z > 1.5 || z - t["position"][2] > 1.5) { bad++; println ("FE TEST trace ${x} ${y} want " + z + " got " + t["position"][2]); }`).join('\n')
const V: [string, number, number, number, number, number][] = [['zemin', 380, -260, 130, 35, 25], ['icten', H - 330, 0, 60, 0, 0], ['yakin', H - 70, 300, 60, 25, 0], ['kose', H - 300, H - 300, 60, 45, 0], ['uzak', 0, 0, 90, 0, 0], ['uzak2', 0, 0, 90, 90, 0], ['ust', H - 900, 0, 900, 0, 40]]
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [a('god', { u: '@player', on: true }), code('level.player takeallweapons();'), a('wait', { sec: 1, rnd: 0 }), code(`bad = 0;\n${trace}\nprintln ("FE TEST ground ${pts.length} places, bad " + bad);`), { ...a('go', { u: s.id, w: w.id }), bg: true },
  ...V.map(v => code(`o = spawn ("script_origin", (${v[1]}, ${v[2]}, ${(g.at(v[1], v[2]) + v[3]).toFixed(0)}));\nlevel.player setorigin (o.origin);\nlevel.player linkto (o);\nlevel.player setplayerangles ((${v[5]}, ${v[4]}, 0));\nwait (0.8);\nprintln ("FE SHOT ${big ? 'b_' : ''}${v[0]}");\nwait (0.5);\nlevel.player unlink();\no delete();`)),
  code(`level.player setorigin ((700, 0, ${(g.at(700, 0) + 60).toFixed(0)}));\nwait (2);\nprintln ("FE TEST player " + level.player.origin + " want z ${g.at(700, 0).toFixed(1)}");\na = getaiarray();\nfor (i = 0; i < a.size; i++) println ("FE TEST man " + a[i].origin);\nwait (6);\na = getaiarray();\nfor (i = 0; i < a.size; i++) println ("FE TEST man " + a[i].origin + " goal 1150 0");\nprintln ("FE TEST end");`)]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.errors ?? '')
