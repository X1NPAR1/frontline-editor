/** The land behind the edge of the field, with hills, a painted layer and a river. node tools/fartest.ts <game> [cells] [fast|full] */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { EVENTS } from '../src/core/blocks.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import { LAYERS } from '../src/core/world.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], N = +(process.argv[3] ?? 129), A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Uzak', N), T = p.terrain, H = (N - 1) * 64; p.map = process.env.AD ?? 'fe_uzak'
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) T.h[j * N + i] = 90 * Math.sin(i / 7) + 60 * Math.cos(j / 5)
T.paint.push(LAYERS[1][0]); T.w.push(Array.from({ length: N * N }, (_, k) => Math.abs(k % N - N / 4) < 4 ? 255 : 0))
p.objs.push(newObj(p, 'player', [0, -500, 0], 90), ...(process.env.DRY_LAND ? [] : [newObj(p, 'river', [900, 0, 0], 0, { pts: [[0, -H], [200, 0], [0, H]] })]))
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'k'), at = (x: number, y: number, z: number, yaw: number, pitch: number, n: string) => ({ t: 'code', a: { code: `k = spawn ("script_origin", (${x}, ${y}, ${z}));\nlevel.player unlink();\nlevel.player setorigin (k.origin);\nlevel.player playerlinkto (k);\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));\nwait (1);\nprintln ("FE SHOT ${n}");\nwait (1.6);` } })
e.acts = [{ t: 'code', a: { code: 'wait (2);' } }, at(0, 0, 260, 90, 4, 'f_orta'), at(-H / 2 - 200, H - 900, 420, 90, 14, 'f_kenar'), at(700, H - 900, 420, 80, 16, 'f_nehir'), at(H - 300, H - 300, 420, 45, 14, 'f_kose'), at(0, 0, 1500, 0, 20, 'f_ust'), { t: 'win', a: { next: '' } }] as any; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); let last = ''; const t = Date.now(), x: any = await compileMap(p, q, dirs, (process.argv[4] ?? 'fast') as any, st => { if (st !== last) { console.log(((Date.now() - t) / 1000).toFixed(1), st); last = st } }); console.log(x.warn ?? '', x.ok ?? '', (Date.now() - t) / 1000 + ' s')
