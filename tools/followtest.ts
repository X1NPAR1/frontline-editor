/** Men who follow a man, a lorry and the player, in front and behind; ranks of paratroopers; cheats. node tools/followtest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Takip', 65); p.map = 'fe_takip'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }, a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg: false }), w = (sec: number) => a('wait', { sec, rnd: 0 })
O('player', 0, -600, 90); const w1 = O('wp', -1200, 0), w2 = O('wp', -1200, 2400); w1.d.links = [{ to: w2.id, w: 1 }]; const v1 = O('vwp', 1200, -300), v2 = O('vwp', 1200, 2400); v1.d.links = [{ to: v2.id, w: 1 }]
const G = 'ally_airborne_garand_82nd', lead = O('soldier', -1200, -200, 90, { ai: G, count: 1, start: 'event', born: 'any', task: 'route', wp: w1.id, gait: 'walk' }), car = O('vehicle', 1200, -300, 90, { veh: 'truck', route: v1.id, speed: 6, start: 'event', men: [] })
const man = (x: number, y: number) => O('soldier', x, y, 90, { ai: G, count: 2, start: 'begin', task: 'stay' }), A1 = man(-1500, -500), B1 = man(-900, -500), C1 = man(1500, -700), D1 = man(200, -900)
O('soldier', 300, 1500, 0, { ai: 'ally_airborne_thompson_82nd', count: 7, start: 'begin', task: 'stay', ranks: ['Cpl.', '', 'Lt.'], names: ['Kerem', '', ''] })
const at = (u: Obj, n: string) => `l = getentarray ("actor_ally_airborne_garand_82nd", "classname"); for (i = 0; i < l.size; i++) if (isalive (l[i]) && isdefined (l[i].fe) && l[i].fe == "${u.id}") println ("FE TAKIP ${n} ", l[i].origin);`
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'bas'); e.acts = [a('god', { u: '@player', on: true }), w(2), a('spawn', { u: lead.id }), a('spawn', { u: car.id }), w(1), a('follow', { u: A1.id, t: lead.id, how: 'back', dist: 200 }), a('follow', { u: B1.id, t: lead.id, how: 'front', dist: 200 }), a('follow', { u: C1.id, t: car.id, how: 'back', dist: 300 }), a('follow', { u: D1.id, t: '@player', how: 'front', dist: 200 }), ...[1, 2, 3].flatMap(() => [w(6), a('code', { code: [[lead, 'ONDER'], [A1, 'arkada'], [B1, 'onde'], [C1, 'kamyon'], [D1, 'oyuncu']].map(([u, n]) => at(u as Obj, n as string)).join('\n') + `\nl = getentarray ("script_vehicle", "classname"); for (i = 0; i < l.size; i++) println ("FE TAKIP ARAC ", l[i].origin); println ("FE TAKIP OYUNCU ", level.player.origin, " hile ", getcvar ("sv_cheats"));` })]), w(2), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r?.ok ?? 'tamam')
