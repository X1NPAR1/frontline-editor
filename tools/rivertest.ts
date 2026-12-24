/** Rivers of every kind in the game: curved, stream, canal, a branch, soldiers wading. node tools/rivertest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Nehir', 65); p.map = 'fe_nehir'
const T = p.terrain, H = (T.n - 1) * T.cell / 2; T.h = T.h.map((_, k) => { const x = (k % T.n) * T.cell - H, y = Math.floor(k / T.n) * T.cell - H; return Math.max(0, (y - 600) * .12) + 30 * Math.sin(x / 600) * Math.cos(y / 700) })
const put = (t: any, at: any, yaw: number, d: any) => { const o = newObj(p, t, at, yaw, d); p.objs.push(o); return o }
put('player', [-900, -700, 0], 60, {})
put('river', [-3000, 200, 0], 0, { tex: 'sfx/stalingradwater', w: 480, deep: 96, bank: 180, pts: [[0, 0], [1500, 300], [3000, -200], [4500, 300], [6000, 0]] })
put('river', [600, 3000, 0], 0, { tex: 'sfx/fastwater', w: 160, deep: 32, bank: 90, drop: 14, pts: [[0, 0], [200, -900], [-200, -1800], [0, -2800]] })
put('river', [-2500, -1800, 0], 0, { tex: 'sfx/pegasuswater', w: 384, deep: 120, bank: 40, drop: 32, bend: 0, level: 'flat', pts: [[0, 0], [5000, 0]] })
put('plants', [600, 1700, 0], 0, { w: 1400, l: 1200 }); const w1 = put('wp', [250, 1500, 0], 0, {}), w2 = put('wp', [1000, 1500, 0], 0, {}); w1.d.links = [{ to: w2.id, w: 1 }]; const men = put('soldier', [100, 1500, 0], 0, { ai: 'ally_airborne_garand_82nd', count: 2, task: 'route', wp: w1.id, god: true })
const code = (c: string) => ({ t: 'code', a: { code: c } }), e = newEvent(p, 'start', defaults(EVENTS.start.f), 'kamera'), w = (sec: number) => ({ t: 'wait', a: { ...defaults(ACTS.wait.f), sec } }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`), see = (n: number, at: number[], ang: number[]) => code(`k${n} = spawn ("script_origin", (${at}));\nlevel.player setorigin (k${n}.origin);\nlevel.player playerlinkto (k${n});\nlevel.player setplayerangles ((${ang}));`), off = code('level.player unlink();')
const log = code(`a = getaiarray ("allies");\nfor (i = 0; i < a.size; i++)\n\tprintln ("FE CHK asker ", a[i].origin);`)
e.acts = [w(2), code('maps\\_fe::a_god ("@player", 1);'), log, see(1, [-1500, -500, 420], [18, 40, 0]), w(1.5), shot('n_1'), off, see(2, [-600, 60, 90], [12, 60, 0]), w(1.5), shot('n_2'), off, log, see(3, [420, 1350, 260], [22, 40, 0]), w(1.5), shot('n_3'), off, see(4, [900, 700, 300], [18, 140, 0]), w(1.5), shot('n_4'), off, see(5, [-1500, -1750, 160], [14, 0, 0]), w(1.5), shot('n_5'), off, w(8), log, code('level.player setorigin ((0, -1800, 20));'), w(3), code('println ("FE CHK suda ", level.player.origin);'), shot('n_6'), { t: 'win', a: defaults(ACTS.win.f) }] as any; p.events.push(e); void men
console.log(check(p, A).filter(i => i.lv !== 'info').map(i => i.m[0]))
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const x: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(x.warn ?? '')
