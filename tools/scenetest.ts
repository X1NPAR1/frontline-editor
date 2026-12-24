/** A project put together in the scene strip, walked through by an automatic player. node tools/scenetest.ts <game> <project.json> <map> <id:seconds,...> : goes from zone to zone; `!id` kills, `-` only waits */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { newEvent } from '../src/core/defaults.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { KINDS, defaults } from '../src/core/schema.ts'
import type { Act, Project } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), [game, file, map, plan] = process.argv.slice(2), A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = JSON.parse(fs.readFileSync(file, 'utf8')) as Project; p.map = map; p.name = map; for (const o of p.objs) o.d = { ...defaults(KINDS[o.t].fields), ...o.d }
const a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x } }), code = (c: string) => a('code', { code: c }), e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'), zone = (id: string) => p.objs.find(o => o.id === (p.scenes?.find(s => s.id === id)?.when.a.z ?? id))
const watch = `while (1)\n{\n\tlist = getaiarray ();\n\tfor (i = 0; i < list.size; i++)\n\t{\n\t\tq = list[i];\n\t\tif (isdefined (q.fe_last) && isdefined (q.bulletsInClip) && q.bulletsInClip < q.fe_last)\n\t\t\tprintln ("FE ATIS ", q.team, " ", gettime());\n\t\tq.fe_last = q.bulletsInClip;\n\t}\n\twait (0.05);\n}`, w0 = newEvent(p, 'start', defaults(EVENTS.start.f), 'izle'); w0.acts = [code(watch)]; p.events.push(w0)
e.acts = [code('level.player takeallweapons();'), a('god', { u: '@player', on: true })]
for (const [i, s] of plan.split(',').entries()) { const [id, sec] = s.split(':'); e.acts.push(code(`println ("FE STAGE ${i} ${id}");`)); if (id[0] === '!') e.acts.push(a('kill', { u: id.slice(1) })); else if (id !== '-') { const z = zone(id)!; e.acts.push(code(`level.player setorigin ((${z.p[0]}, ${z.p[1]}, ${z.p[2] + 8}));\nlevel.player setplayerangles ((0, ${s.split(':')[2] ?? 90}, 0));`)) } for (let k = 0; k < +sec; k += 4) e.acts.push(a('wait', { sec: Math.min(4, +sec - k), rnd: 0 }), code(`println ("FE SHOT ${map}_${i}_${k}");`)) }
e.acts.push(a('win')); p.events.push(e); const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.warn ?? '', r.errors ?? '')
