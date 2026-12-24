/** Curved walls, fences and roads with junctions, photographed from above and from the ground. node tools/linetest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { shapePts } from '../src/core/lines.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Cizgiler', 65); p.map = 'fe_cizgi'
for (let j = 0; j < 65; j++) for (let i = 0; i < 65; i++) p.terrain.h[j * 65 + i] = 50 * Math.sin(i / 5) * Math.cos(j / 6)
const O = (t: string, x: number, y: number, d: any, yaw = 0) => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }, S = (k: any, L: number, deg: number) => { const s = shapePts(k, L, deg); return { pts: s.pts, bend: s.bend, closed: s.loop } }
O('player', 0, -300, {}, 90)
O('wall', -700, 200, { line: 'stone', h: 64, ...S('arc', 900, 180) }); O('wall', 100, 250, { line: 'brick', h: 110, ...S('s', 1000, 110) }); O('wall', -600, 900, { line: 'fence', ...S('ring', 1200, 0) }); O('wall', 300, 900, { line: 'sandbag', ...S('arc', 500, 200) }); O('wall', 700, 1000, { line: 'hedge', h: 110, ...S('arc', 900, -120) }); O('wall', -200, 700, { line: 'concrete', h: 90, ...S('corner', 700, 90) })
O('road', -2200, -700, { line: 'dirtroad', w: 220, pts: [[0, 0], [1200, 260], [2400, -200], [4300, 100]] }); O('road', 0, -1900, { line: 'dirtroad', w: 180, pts: [[0, 0], [260, 600], [0, 1080]] }); O('road', 900, -2000, { line: 'stoneroad', w: 200, pts: [[0, 0], [100, 1000], [500, 1900], [1000, 2400]] }); O('road', 1900, -1700, { line: 'dirtroad', w: 180, pts: [[0, 0], [-300, 500], [-770, 640]] }); O('road', -1500, -2100, { line: 'path', w: 90, pts: [[0, 0], [500, 500], [0, 1000], [300, 1500]] })
const code = (c: string) => ({ t: 'code', a: { code: c } }), w = (sec: number) => ({ t: 'wait', a: { ...defaults(ACTS.wait.f), sec } }), e = newEvent(p, 'start', defaults(EVENTS.start.f), 'kamera')
const V: [string, string, string][] = [['ust', '(0, 100, 1500)', '(60, 90, 0)'], ['kavsak', '(0, -1450, 560)', '(45, 90, 0)'], ['gecis', '(900, -1500, 560)', '(38, 75, 0)'], ['yol', '(1500, -1500, 420)', '(40, 130, 0)'], ['patika', '(-1100, -950, 330)', '(40, 95, 0)'], ['duvar', '(-650, 0, 110)', '(8, 75, 0)'], ['tugla', '(500, 60, 110)', '(6, 95, 0)'], ['cit', '(-600, 700, 190)', '(18, 95, 0)']]
e.acts = [w(2), code('level.player takeallweapons();\nmaps\\_fe::a_god ("@player", 1);'), ...V.map(([n, o, a]) => code(`k = spawn ("script_origin", ${o});\nlevel.player setorigin (k.origin);\nlevel.player playerlinkto (k);\nlevel.player setplayerangles (${a});\nwait (0.6);\nprintln ("FE SHOT z_${n}");\nwait (0.5);\nlevel.player unlink();\nk delete();`)), { t: 'win', a: defaults(ACTS.win.f) }] as any; p.events.push(e)
console.log(check(p, A).filter(i => i.lv !== 'info').map(i => i.m[0]))
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const x: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(x.warn ?? '')
