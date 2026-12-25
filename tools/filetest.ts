/** Builds any project file under another name and looks around in it. node tools/filetest.ts <game> <file.femap> <map name> [full] */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj } from '../src/core/defaults.ts'
import { entities, readEnts } from '../src/core/entlump.ts'
import { LEAN, withCure } from '../src/core/cure.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Project } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), [, , game, file, map, how] = process.argv, A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = JSON.parse(fs.readFileSync(file, 'utf8')) as Project; p.map = map
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [{ t: 'god', a: { ...defaults(ACTS.god.f), u: '@player', on: true } }, { t: 'code', a: { code: [0, 90, 180, 270].map(y => `level.player setplayerangles ((0, ${y}, 0));\nwait (1.5);\nprintln ("FE SHOT ${map}_${y}");\nwait (0.5);`).join('\n') + '\nprintln ("FE TEST end");' } }]; p.events.push(e)
for (let i = 0; i < +(process.env.PROPS ?? 0); i++) p.objs.push(newObj(p, 'prop', [-5000 + (i % 100) * 100, -5000 + Math.floor(i / 100) * 100, 0], i % 360, { model: 'genericshrub', solid: false })) // a map that is really too full
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, t0 = Date.now(), { r, did } = await withCure(async t => { const q = writeSources(p, A, dirs, { trace: true, lean: LEAN[t.lean] }); console.log('try', t, q.stats, q.missing); return await compileMap(p, q, dirs, how === 'full' && !t.soft ? 'full' : 'fast', () => { }) }, (e: any) => { console.log(String(e.message).slice(-120)); return e.step ?? null }) as any; console.log(did); const t = readEnts(fs.readFileSync(`${game}/Main/maps/${map}.bsp`)), E = entities(t); console.log(r.errors ?? '', 'light', r.light, 'text', t.length, 'entities', E.length, 'models', E.filter(x => /misc_model/.test(x)).length, 'lit', E.filter(x => /lightingPrecalc/.test(x)).length, 'nodes', E.filter(x => /"node_/.test(x)).length, Math.round((Date.now() - t0) / 1000) + ' s')
