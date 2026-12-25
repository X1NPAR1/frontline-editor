/** Events tied to a place and to each other, and a jump with different men. node tools/ownedtest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, CONDS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { own } from '../src/core/owned.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Ev, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8')))
let p = newProject('Bagli olaylar', 41); p.map = 'fe_bagli'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg: false }), code = (c: string) => a('code', { code: c }), wait = (sec: number) => a('wait', { sec, rnd: 0 }), mark = (n: string) => code(`println ("FE SIRA ${n} ", gettime());`)
const E = (n: string, acts: Act[], x: Partial<Ev> = {}): string => { const e = newEvent(p, 'called', {}, n); Object.assign(e, { acts, ...x }); p.events.push(e); return e.id }
const step = (n: string, sec = 1, x: Partial<Ev> = {}) => E(n, [mark(n + ' bas'), wait(sec), mark(n + ' son')], x)
O('player', 0, -600, 90); const w = O('wp', 0, 400), m = O('soldier', -400, 0, 0, { ai: 'ally_airborne_garand_82nd', count: 2, task: 'route', wp: w.id, start: 'begin' }), z = O('zone', 0, -600)
const men = ['ally_airborne_officer_thompson_82nd', 'ally_airborne_bar_82nd', 'ally_airborne_thompson_82nd', 'ally_airborne_garand_82nd'], c = O('soldier', 500, 900, 0, { ai: 'ally_airborne_garand_82nd', count: 4, men, chute: true, start: 'event' })
// the place: A, then B with C at the same time, then D. A begins with A0 and ends with A1. X is never right, off is switched off.
const e = { A: step('A'), B: step('B', 2), C: step('C', 1, { par: true }), X: step('X', 1, { conds: [{ t: 'inzone', a: { ...defaults(CONDS.inzone.f), u: '@axis', z: z.id } }] }), F: step('F', 1, { enabled: false }), D: step('D'), A0: step('A0', 2), A1: step('A1'), R: E('R', [code('w = self maps\\_fe::me();\nprintln ("FE KIM ", w.fe, " ", w getentitynumber());')], { repeat: true }), T: step('T', 1, { delay: 1 }) }
for (const k of ['A', 'B', 'C', 'X', 'F', 'D', 'R'] as const) p = own(p, e[k], w.id, 'at'); p = own(own(p, e.A0, e.A, 'start'), e.A1, e.A, 'end')
// the moments of other things: a zone, a man who falls, a lorry that arrives; a repeating one runs at every entry
const z2 = O('zone', 1500, -600, 0, {}), P1 = O('point', 1500, -600), P2 = O('point', 0, -600), g = O('soldier', 300, -1200, 0, { ai: 'axis_wehrmacht_soldier_kar98k', calm: true }), v1 = O('vwp', -1500, -1500), v2 = O('vwp', -1500, 600); v1.d.links = [{ to: v2.id, w: 1 }]; O('vehicle', -1500, -1500, 90, { veh: 'truck', route: v1.id, start: 'begin', men: [] })
for (const [n, o, k, x] of [['ZG', z2, 'in', { repeat: true }], ['ZC', z2, 'out', {}], ['OLDU', g, 'dead', {}], ['ARAC', v2, 'at', {}]] as [string, Obj, string, any][]) p = own(p, step(n, .5, x), o.id, k)
const s = newEvent(p, 'start', defaults(EVENTS.start.f), 'bas'); s.acts = [a('god', { u: '@player', on: true }), mark('S'), a('runev', { e: e.T, w: true }), mark('S devam'), a('spawn', { u: c.id }), wait(6), ...[1, 2].flatMap(() => [a('teleport', { u: '@player', p: P1.id }), wait(3), a('teleport', { u: '@player', p: P2.id }), wait(3)]), a('kill', { u: g.id }), wait(16), a('win')]; p.events.push(s)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.errors ?? '')
