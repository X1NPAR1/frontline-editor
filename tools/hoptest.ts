/** Soldiers who break doors with others in cover beside them, and soldiers who jump over walls. node tools/hoptest.ts <game> */
import { PRESET_HOUSES } from '../src/core/presets.ts'
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Kapi ve duvar', 65); p.map = 'fe_atla'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
const G = 'ally_airborne_garand_82nd', K = 'axis_wehrmacht_soldier_kar98k', M = 'axis_wehrmacht_soldier_mp40'
O('player', 0, -900, 90)
const H = (id: string, x: number, y: number) => { const h = PRESET_HOUSES.find(q => q.id === id)!; return O('house', x, y, 0, { ...h.d, dkind: 'closed' }) }
const h1 = H('de_town', 0, 0), h2 = H('de_town', 1200, 0)
const squad = O('soldier', 0, -520, 90, { ai: G, count: 4, task: 'stay' }), wait1 = O('soldier', 1200, -600, 90, { ai: K, count: 3, task: 'stay', calm: true, start: 'event', born: 'any' }), go1 = O('wp', 400, -500)
const wall = (x: number, h: number, line = 'stone') => O('wall', x, 1500, 0, { line, h, pts: [[-260, 0], [260, 0]] })
wall(0, 64, 'fence'); wall(1000, 128); wall(2000, 200)
const c1 = O('climb', 0, 1530, 270, { how: 'fence_climb', both: false }), c2 = O('climb', 1000, 1530, 270, { how: 'jump_over_high_wall', both: false }), c3 = O('climb', 2000, 1530, 270, { how: 'jump_over_high_wall', both: false })
const foley = O('soldier', 0, 1700, 270, { ai: G, count: 2, task: 'stay', start: 'event', born: 'any' }), ger = O('soldier', 1000, 1720, 270, { ai: M, count: 3, task: 'stay', calm: true, start: 'event', born: 'any' }), tag = O('soldier', 2000, 1720, 270, { ai: K, count: 2, task: 'stay', calm: true, start: 'event', born: 'any', group: 'duvar' })
const far = O('wp', 300, 1100), out = O('wp', 2300, 1000)
const chk = (n: string, l: [string, Obj][]) => code(l.map(([k, o]) => `h = maps\\_fe::ents ("${o.id}");\nprintln ("FE CHK ${n} ${k} sayi ", h.size);\nfor (i = 0; i < h.size; i++)\n\tprintln ("FE CHK ${n} ${k} ", h[i].origin);`).join('\n'))
const door = (n: string) => code(`l = getentarray ("fe_door", "script_noteworthy");\nfor (i = 0; i < l.size; i++)\n\tif (isdefined (l[i].fe_open) || isdefined (l[i].fe_gone))\n\t\tprintln ("FE CHK ${n} kapi ", l[i].target);`)
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene')
e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player takeallweapons();\nlevel.player.ignoreme = true;'), see(330, -560, 4, 118, 0),
  a('kick', { u: squad.id, o: h1.id, pick: 'near', cover: squad.id, cn: 3, side: 'auto', w: go1.id }, true), w(2), shot('ht_1'), w(1.5), shot('ht_2'), w(1), shot('ht_3'), w(1), shot('ht_4'), w(1), shot('ht_5'), w(1), shot('ht_5b'), w(1), shot('ht_5c'), w(1), shot('ht_5d'), w(4), chk('ekip', [['ekip', squad]]), door('ilk'),
  a('remove', { u: squad.id }), see(1530, -560, 4, 118, 0), a('spawn', { u: wait1.id }), w(1.5), a('kick', { u: '@axis', o: h2.id, pick: 'random', how: 'smash', cover: wait1.id, cn: 2, side: 'both' }, true), w(3), shot('ht_6'), w(1), shot('ht_7'), w(1), shot('ht_8'), door('ara'), w(1), shot('ht_9'), w(1), shot('ht_9b'), w(1), shot('ht_9c'), w(2), door('iki'),
  see(-260, 1250, 4, 50, 3), a('hop', { u: foley.id, o: c1.id, gap: 1, then: 'go', w: far.id }, true), w(1), shot('hc_1'), w(.4), shot('hc_2'), w(.5), shot('hc_3'), w(6), chk('foley', [['foley', foley]]),
  see(720, 1200, 4, 48, -5), a('remove', { u: foley.id }), a('hop', { u: ger.id, o: c2.id, gap: 1, then: 'attack' }, true), w(.9), shot('hd_1'), w(.4), shot('hd_2'), w(.5), shot('hd_3'), w(1), shot('hd_4'), w(5), chk('alman', [['alman', ger]]),
  see(1720, 1200, 4, 48, -5), a('hop', { u: 'duvar', o: c3.id, gap: .5, then: 'gone', w: out.id }, true), w(.7), shot('he_1'), w(.5), shot('he_2'), w(.5), shot('he_3'), w(.5), shot('he_4'), w(.4), shot('he_5'), w(14), chk('kaybol', [['etiket', tag]]), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.warn ?? '')
