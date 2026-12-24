/** Test map for things that break when they are shot at. node tools/shoottest.ts <game> ; the player must fire (two clicks are enough). */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Vurma denemesi', 33); p.map = 'fe_vur'
const O = (t: string, x: number, y: number, z = 0, d: any = {}) => { const o = newObj(p, t, [x, y, z], 0, d); p.objs.push(o); return o }, code = (c: string) => ({ t: 'code', a: { ...defaults(ACTS.code.f), code: c } })
O('player', 0, 0); const a = O('prop', 160, 0, 30, { model: 'crate_misc1' }), b = O('prop', 300, 300, 0, { model: 'german_radio1' })
O('use', 0, 0, 0, { mode: 'shoot', obj: a.id, hits: 1, acts: [code('println ("FE CHK oyuncu vurdu");')] }); O('use', 0, 0, 0, { mode: 'shoot', obj: b.id, hits: 1, acts: [code('println ("FE CHK sihirli mermi vurdu");')] })
O('block', 500, -300, 0, { glass: true, w: 96, l: 4, h: 96, tex: 'global_use/glass@windowmultipaned' }); O('block', 500, -150, 0, { glass: true, w: 96, l: 4, h: 96, tex: 'global_use/glass@windowmultipaned' })
const e = newEvent(p, 'time', { sec: 12 }); e.acts = [code('level.player setorigin ((500, -420, 0));\nlevel.player setplayerangles ((0, 80, 0));\nwait (0.3);\nprintln ("FE SHOT v_1");\nwait (1);\nmagicbullet ("mp40", (500, -400, 40), (500, -200, 40));\nwait (0.4);\nprintln ("FE SHOT v_2");\nwait (1);\nmagicbullet ("mp40", (200, 300, 20), (340, 300, 10));\nwait (0.5);\nmagicbullet ("mp40", (300, 300, 120), (300, 300, 0));\nwait (0.5);\nmagicbullet ("mp40", (200, 300, 20), (300, 300, 12));\nwait (1);\nprintln ("FE CHK bitti");'), { t: 'win', a: {} }]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }), r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(q.missing, r.errors ?? '', r.step ?? '')
