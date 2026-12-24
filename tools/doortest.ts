/** Bombs on doors: planted by the player and by the scenario, only the chosen door goes. node tools/doortest.ts <game> */
import { PRESET_HOUSES } from '../src/core/presets.ts'
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Kapi bombasi', 65); p.map = 'fe_kapi'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
const K = 'axis_wehrmacht_soldier_kar98k', M = 'axis_wehrmacht_soldier_mp40'
O('player', 0, -600, 90)
const H = (id: string, x: number, d: any) => { const h = PRESET_HOUSES.find(q => q.id === id)!; return O('house', x, 0, 0, { ...h.d, ...d }) }
const B = { kind: 'bomb', dfuse: 4, dhold: 1 }, barn = H('us_stable', 0, { dkind: 'break', dset: { '0-0-2': B } }), town = H('de_town', 1000, { dkind: 'open', dset: { '0-0-1': { kind: 'locked', dfuse: 3, dhurt: true } } }), bank = O('building', 2600, 0, 0, { b: 'brecourt_8', dkind: 'bomb', dfuse: 3 })
const man = (x: number, y: number) => O('soldier', x, y, 90, { ai: 'ally_airborne_garand_82nd', count: 1, calm: true, task: 'stay' }), safe = man(90, -210), near = man(1130, -230)
const chk = (n: string) => code(`l = getentarray ("fe_door", "script_noteworthy");\nfor (i = 0; i < l.size; i++)\n\tif (isdefined (l[i].fe_gone))\n\t\tprintln ("FE CHK ${n} ucan kapi ", l[i].target);\n` + [['sag', safe], ['yarali', near]].map(([k, o]: any) => `h = maps\\_fe::ents ("${o.id}");\nif (h.size)\n\tprintln ("FE CHK ${n} ${k} ", h[0].health);\nelse\n\tprintln ("FE CHK ${n} ${k} oldu");`).join('\n'))
const ev = newEvent(p, 'doorbomb', { o: barn.id }); ev.acts = [a('signal', { name: 'kuruldu' })]; const op = newEvent(p, 'dooropen', { o: barn.id + ':0-0-2l' }); op.acts = [a('signal', { name: 'acildi' })]; p.events.push(ev, op)
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene')
e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player takeallweapons();'), chk('once'), see(-28, -172, 4, 85, 0), w(.6), shot('kb_1'), code('level.fe_press = 1;\nwait (0.6);'), shot('kb_2'), code('wait (0.5);\nlevel.fe_press = undefined;'), see(-20, -260, 4, 85, 0), w(1), shot('kb_3'), w(2), shot('kb_4'), w(1), shot('kb_5'), chk('ahir'),
  see(1080, -420, 4, 90, 0), a('breakdoor', { o: town.id + ':0-0-1', how: 'charge' }), w(1.5), shot('kb_6'), w(1.4), shot('kb_7'), w(1), chk('sehir'),
  a('breakdoor', { o: bank.id, how: 'charge' }), w(.5), see(2600, -800, 90, 90, 5), w(1.2), shot('kb_8'), w(1.2), shot('kb_9'), w(1.5), chk('banka'), a('win')]; p.events.push(e)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.warn ?? '')
