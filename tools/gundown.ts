/** Machine guns are blown up in the middle of a burst, again and again. node tools/gundown.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('MG yok', 81); p.map = 'fe_mgyok'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, d.z ?? 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c })
O('player', 0, -900, 90); const N = 6, guns: Obj[] = [], men: Obj[] = []
for (let i = 0; i < N; i++) { const x = (i - (N - 1) / 2) * 220; O('block', x, 0, 0, { w: 60, l: 24, h: 40 }); guns.push(O('mg', x, 0, 270, { manned: false, z: 40 })); men.push(O('soldier', x, 160, 270, { ai: 'axis_wehrmacht_soldier_mg42', count: 1, task: 'stay', start: 'event', born: 'any', ...(i % 2 ? { god: true } : {}) })) }
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'), who = ['gun', 'none', 'near']; e.acts = [w(2), a('god', { u: '@player', on: true }), ...men.flatMap((m, i) => [a('spawn', { u: m.id }), a('mg', { u: m.id, m: guns[i].id }, true)]), w(6),
  ...guns.flatMap((g, i) => [code(`g = getent ("fe_${g.id}", "targetname");\nfor (i = 0; i < 100 && !g isfiringturret(); i++)\n\twait (0.05);\nprintln ("FE CHK ates ${i} ", g isfiringturret());\nmaps\\_fe::mg_down ("${g.id}", "${who[i % 3]}");`), w(2.5)]), code('println ("FE CHK kalan mg ", (getentarray ("misc_mg42", "classname")).size);'), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.warn ?? '', r.errors ?? '')
