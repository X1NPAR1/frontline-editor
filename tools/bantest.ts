/** Four long one-sided walls, three men of each side sent across each: one side must stay, the other must pass. node tools/bantest.ts "<game>" */
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game), p = newProject('Tek tarafli duvar', 65); p.map = 'fe_ban'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}) => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }, act = (t: string, a: any): any => ({ t, a: { ...defaults(ACTS[t].f), ...a } })
O('player', 0, 0, 0); const go: any[] = [], end: any[] = []
for (const [i, x, y, who] of [[1, -1700, -1700, 'axis'], [2, 1700, -1700, 'allies'], [3, -1700, 1700, 'axis'], [4, 1700, 1700, 'allies']] as [number, number, number, string][]) {
  O('border', x, y, 0, { who, closed: false, pts: [[0, -1300], [0, 0], [0, 1300]] })
  for (const [team, ai, dy] of [['axis', 'axis_wehrmacht_soldier_kar98k', -250], ['allies', 'ally_airborne_garand_82nd', 250]] as [string, string, number][]) {
    const u = O('soldier', x - 420, y + dy, 0, { ai, count: 3, calm: true, god: true, task: 'hold' }), w = O('wp', x + 420, y + dy, 0)
    go.push(act('go', { u: u.id, w: w.id, how: 'run' })); end.push(`l = level maps\\_fe::ents ("${u.id}");`, 'n = 0;', 'for (i = 0; i < l.size; i++)', `\tif (l[i].origin[0] > ${x + 40})`, '\t\tn++;', `println ("FE CHK duvar ${i} (${who} gecemez) ${team} gecen ", n, " / ", l.size);`)
  }
}
// where somebody crosses the line of a wall: beyond its end (1300) he walked around it
const watch = newEvent(p, 'start', defaults(EVENTS.start.f)); watch.acts = [act('code', { code: ['while (1)', '{', '\tl = getaiarray ("axis", "allies");', '\tfor (i = 0; i < l.size; i++)', '\t{', '\t\to = l[i].origin;', '\t\tx = 1700;', '\t\tif (o[0] < 0)', '\t\t\tx = -1700;', '\t\ty = 1700;', '\t\tif (o[1] < 0)', '\t\t\ty = -1700;', '\t\tif (isdefined (l[i].t_side) && l[i].t_side != (o[0] > x))', '\t\t\tprintln ("FE CROSS ", l[i].team, " x ", x, " off ", o[1] - y, " wall y ", y);', '\t\tl[i].t_side = (o[0] > x);', '\t}', '\twait (0.05);', '}'].join('\n') })]; p.events.push(watch)
const e = newEvent(p, 'time', { ...defaults(EVENTS.time.f), sec: 3 }); e.acts = [...go, act('wait', { sec: 30 }), act('code', { code: end.join('\n') }), act('win', {})]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, b = writeSources(p, A, dirs, { trace: true }); console.log(b.stats, b.missing, (b.gsc.match(/_fe::ban \(/g) ?? []).length, 'places'); await compileMap(p, b, dirs, 'fast', () => { })
