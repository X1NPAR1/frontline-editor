/** Men over walls of every height: how far the body stays above the top while it crosses. node tools/walltest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Duvar', 65); p.map = 'fe_duvar'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }, a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), code = (c: string) => a('code', { code: c })
O('player', 0, -1500, 90)
const W: [string, number, number][] = [['fence', 56, 0], ['stone', 72, 0], ['brick', 104, 0], ['concrete', 128, 0], ['concrete', 200, 0], ['concrete', 128, 180]], N = W.map(([line, h, top], i) => { const x = i * 700; O('wall', x, 0, 0, { line, h, pts: [[-200, 0], [200, 0]] }); return { x, h: Math.max(h, top), n: `${line}${h}_${top}`, c: O('climb', x, 28, 270, { how: 'fence_climb', top, both: false }), u: O('soldier', x, 260, 270, { ai: 'axis_wehrmacht_soldier_kar98k', count: 1, start: 'begin', born: 'any', task: 'hold', calm: true }) } })
const watch = (q: typeof N[0]) => `g = undefined; l = getaiarray ("axis"); for (i = 0; i < l.size; i++) if (l[i].fe == "${q.u.id}") g = l[i];
b = []; b[0] = "bip01 pelvis"; b[1] = "bip01 l foot"; b[2] = "bip01 r foot"; b[3] = "bip01 head"; b[4] = "bip01 l calf"; b[5] = "bip01 r calf"; low = 999; high = -999; was = "";
for (t = 0; t < 260 && isalive (g); t++) { for (k = 0; k < b.size; k++) { v = g gettagorigin (b[k]); if (v[1] < 8 && v[1] > -8) { h = v[2] - ${q.h}; if (h < low) { low = h; was = b[k] + " t " + t + " y " + v[1]; } if (h > high) high = h; } } ${q.h === 128 ? `if (t > 38 && t < 110) println ("IZ ", t, " o ", g.origin, " son ", isdefined (g.fe_hopend));` : ''} if (g.origin[1] < -60) break; wait (0.05); }
println ("FE DUVAR ${q.n} alt ", low, " ", was, " ust ", high, " bitis ", g.origin);`
// a row of men, one after another, for the pictures from the side
const cam = { x: -800 }; O('wall', cam.x, 0, 0, { line: 'concrete', h: 128, pts: [[-200, 0], [200, 0]] }); const pc = O('climb', cam.x - 170, 28, 270, { how: 'fence_climb', both: false }), pu = O('soldier', cam.x - 170, 230, 270, { ai: 'axis_wehrmacht_soldier_kar98k', count: 8, start: 'begin', born: 'any', task: 'hold', calm: true })
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'bas'); e.acts = [a('god', { u: '@player', on: true }), code(`level.player.ignoreme = true;\ns = spawn ("script_origin", (${cam.x - 400}, 0, 50)); level.player setorigin (s.origin); level.player linkto (s); level.player setplayerangles ((0, 0, 0)); level.player takeallweapons();`), a('wait', { sec: 4, rnd: 0 }), ...N.flatMap(q => [a('hop', { u: q.u.id, o: q.c.id, then: 'task' }, true)]), code('println ("FE DUVAR basla");'), a('wait', { sec: 5, rnd: 0 }), a('hop', { u: pu.id, o: pc.id, gap: 2.3, then: 'stay' }), a('win')]; p.events.push(e)
for (const q of N) { const z = newEvent(p, 'start', defaults(EVENTS.start.f), 'olc ' + q.n); z.delay = 3; z.acts = [code(watch(q))]; p.events.push(z) }
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r?.ok ?? 'tamam')
