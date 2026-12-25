/** Four defences side by side: a number of men who take a house, a time against the player, an objective against friends, and one that is lost. node tools/siegetest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { own } from '../src/core/owned.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Ev, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8')))
let p = newProject('Savunma', 73); p.map = 'fe_savunma'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg: false }), mark = (n: string) => a('code', { code: `println ("FE SAV ${n} ", gettime());` })
const E = (n: string, acts: Act[], x: Partial<Ev> = {}): string => { const e = newEvent(p, 'called', {}, n); Object.assign(e, { acts, ...x }); p.events.push(e); return e.id }
const house = PRESET_HOUSES.find(h => h.id === 'us_cottage')!.d, K = ['axis_wehrmacht_soldier_kar98k', 'axis_wehrmacht_soldier_mp40', 'axis_wehrmacht_soldier_stg44'].filter(k => A.character(k)); console.log(K)
O('player', 0, -2600, 90)
const far = (x: number, y: number) => [O('spawnpt', x - 420, y + 1050, 270), O('spawnpt', x, y + 1150, 270), O('spawnpt', x + 420, y + 1050, 270)].map(o => o.id)
const guard = (x: number, y: number, n: number, hp: number) => O('soldier', x, y, 90, { ai: 'ally_airborne_garand_82nd', count: n, start: 'begin', task: 'stay', hp, acc: 60 })
// 1: ten men want the house, three friends who are hard to kill hold it; the event before it starts it
const h1 = O('house', -3000, 0, 0, house); guard(-3000, 260, 3, 3000); const first = newEvent(p, 'start', defaults(EVENTS.start.f), 'tank'); first.acts = [a('god', { u: '@player', on: true }), a('code', { code: 'level.player.ignoreme = 1;' }), a('wait', { sec: 2, rnd: 0 }), mark('tank geldi')]; p.events.push(first)
const S1 = O('siege', -3000, -300, 0, { start: 'after', after: first.id, ais: K, from: far(-3000, 0), goal: 'place', to: h1.id, end: 'count', n: 10, alive: 6, gap: 1, take: 0, o: 1, text: 'Evi savun', late: 3 })
// 2: a locked house with nobody in it: taken and lost, without the end of the mission
const h2 = O('house', -1000, 0, 0, { ...house, dkind: 'locked' }), S2 = O('siege', -1000, -300, 0, { start: 'begin', ais: K, from: far(-1000, 0), goal: 'place', to: h2.id, end: 'call', alive: 6, gap: .5, take: 5, takers: 2, lose: false, o: 2, text: 'Bos ev', left: false, late: 3 })
// 3: against friends in a zone until objective 5 is done
const z3 = O('zone', 1200, 0, 0, { w: 500, l: 500 }); guard(1200, 0, 3, 3000); const S3 = O('siege', 1200, -400, 0, { start: 'begin', ais: K.slice(0, 1), from: far(1200, 0), goal: 'allies', near: z3.id, end: 'obj', obj: 5, clean: true, alive: 4, gap: 2, late: 3 })
// 4: around a point for a time
const q4 = O('point', 3000, 0), S4 = O('siege', 3000, -400, 0, { start: 'begin', delay: 3, ais: K, from: far(3000, 0), goal: 'player', end: 'time', sec: 25, clean: false, alive: 4, gap: 1, late: 3 }); void q4
for (const [s, k, n] of [[S1, 'go', '1 basladi'], [S1, 'won', '1 KAZANILDI'], [S1, 'lost', '1 kayip'], [S2, 'won', '2 kazanildi'], [S2, 'lost', '2 KAYBEDILDI'], [S3, 'won', '3 KAZANILDI'], [S4, 'go', '4 basladi'], [S4, 'won', '4 KAZANILDI']] as [Obj, string, string][]) p = own(p, E(n, [mark(n)]), s.id, k)
const t = newEvent(p, 'start', defaults(EVENTS.start.f), 'gorev'); t.acts = [a('obj', { n: 5, text: 'Ustteki is' }), a('wait', { sec: 30, rnd: 0 }), a('objdone', { n: 5 }), mark('gorev 5 bitti'), a('wait', { sec: 60, rnd: 0 }), a('win')]; p.events.push(t)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (!process.env.DRY) { const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.errors ?? '') }
