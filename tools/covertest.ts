/** Measures in the game whether a cover point set to one side is left alone by the other. node tools/covertest.ts "<game>"  (SIDE=both for the comparison run) */
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { KINDS, defaults } from '../src/core/schema.ts'
import type { Obj } from '../src/core/schema.ts'
import { coversOf } from '../src/core/covers.ts'
import { Ground } from '../src/core/world.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game), p = newProject('Siper denemesi', 49); p.map = process.env.SMALL ? 'fe_siperk' : 'fe_siper'; const both = process.env.SIDE === 'both'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}, name = ''): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d, name); p.objs.push(o); return o }
O('player', -300, -900, 45)
const bags: [Obj, string][] = [], W = process.env.SMALL ? +process.env.SMALL : 150
for (const [x, team] of [[300, 'allies'], [1100, 'axis']] as const) {
  for (const [y, side] of [[-260, 'allies'], [260, 'axis']] as const) for (const dx of process.env.SMALL ? [0] : [-90, 90]) { const o = O('wall', 0, 0); o.d = { ...o.d, line: 'sandbag', pts: [[x + dx, y - W], [x + dx, y + W]], cv: { side: both ? 'both' : side } }; bags.push([o, side]) }
  O('soldier', x, 0, team === 'axis' ? 180 : 0, { ai: team === 'axis' ? 'axis_wehrmacht_soldier_kar98k' : 'ally_airborne_garand_82nd', count: 6, task: 'hold', radius: 520, god: true, group: team })
}
if (!process.env.SMALL) O('house', 700, 1100, 0, { fl: 1, cv: { side: both ? 'both' : 'axis' } })
// every kind of hand-placed cover, one man each who runs to it
const kinds = KINDS.cover.fields.find(f => f.k === 'cov')!.opts!.map(o => String(o[0])), marks = kinds.map((k, i) => { const c = O('cover', -2600, -900 + i * 180, 0, { cov: k }); O('soldier', -2800, -900 + i * 180, 0, { ai: 'ally_airborne_garand_82nd', count: 1, task: 'hold', radius: 150, god: true, group: 'k' + i }); return c }); void marks
const g = new Ground(p), P = bags.flatMap(([o, s]) => coversOf(o, g, { model: () => null, building: () => null }).map(c => [c.o, s] as const))
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'olc'); e.acts = [{ t: 'code', a: { ...defaults(ACTS.code.f), code: ['c = [];', 's = [];', ...P.flatMap(([o, s], i) => [`c[${i}] = (${o.map(v => Math.round(v)).join(', ')});`, `s[${i}] = "${s}";`]),
  'n["axisaxis"] = 0; n["axisallies"] = 0; n["alliesallies"] = 0; n["alliesaxis"] = 0;', 'for (t = 0; t < 45; t++)', '{', '	wait (1);', '	l = getaiarray ("axis", "allies");', '	for (i = 0; i < l.size; i++)', '		for (k = 0; k < c.size; k++)', '			if (distance (l[i].origin, c[k]) < 26)', '			{', '				q = l[i].team + s[k];', '				n[q]++;', '				break;', '			}', '	if (t % 15 == 14)', '		println ("FE CHK siper alman/alman ", n["axisaxis"], " alman/dost ", n["axisallies"], " dost/dost ", n["alliesallies"], " dost/alman ", n["alliesaxis"]);', '}', 'println ("FE WIN");'].join('\n') } } as any]
p.events.push(e)
// two wounded men: one is dragged all the way, the helper of the other is shot half way; both events must go on
for (const [i, y] of [[1, -200], [2, 300]]) {
  const who = O('soldier', -1500, y, 0, { ai: 'ally_airborne_garand_82nd', count: 1, task: 'hold', god: i === 1 }), hurt = O('soldier', -1400, y + 60, 0, { ai: 'ally_airborne_garand_82nd', count: 1, task: 'hold', god: i === 1 }), to = O('point', i === 1 ? -1650 : -1950, y + 60)
  const d = newEvent(p, 'start', defaults(EVENTS.start.f), 'cek' + i), act = (t: string, a: any) => ({ t, a: { ...defaults(ACTS[t].f), ...a } }) as any
  d.acts = [act('drag', { u: who.id, w: hurt.id, p: to.id }), act('code', { code: `l = level maps\\_fe::ents ("${hurt.id}");\nprintln ("FE CHK tasima ${i} bitti ", l.size);\nif (l.size)\n\tprintln ("FE CHK yarali ${i} ", l[0].origin);` })]; p.events.push(d)
  if (i === 2) { const k = newEvent(p, 'time', { sec: 14 }, 'vur'); k.acts = [act('kill', { u: who.id })]; p.events.push(k) }
}
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, b = writeSources(p, A, dirs, { trace: true }); console.log(b.stats, b.missing, P.length, 'points')
const r: any = await compileMap(p, b, dirs, 'fast', () => { }); console.log(r.errors ?? '', r.step ?? '')
