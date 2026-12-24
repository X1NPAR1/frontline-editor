/** A Tiger that pushes a wreck aside, a truck the player cannot leave, alarm areas, a start without weapons, doors after a blast. node tools/stealthtest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Alarm ve enkaz', 97); p.map = 'fe_alarm'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`), see = (x: number, y: number, z: number, yaw: number, pitch = 5) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`)
const press = code('level.fe_press = 1;\nwait (0.3);\nlevel.fe_press = undefined;'), log = (n: string, x: string) => code(`println ("FE CHK ${n} ", ${x});`)
const K = 'axis_wehrmacht_soldier_kar98k', ev = (t: string, x: any, acts: Act[]) => { const e = newEvent(p, t, { ...defaults(EVENTS[t].f), ...x }, t); e.acts = acts; p.events.push(e); return e }
O('player', 0, -600, 90); p.start.weapons = []
// the wrecks on the way of two Tigers
const road = (x: number, d: any) => { const s = O('prop', x, 0, 0, { model: 'vehicle_tank_tiger_d', solid: true, ...d }), n = [O('vwp', x, 900, 270), O('vwp', x, 100, 270), O('vwp', x, -700, 270)]; n[0].d.links = [{ to: n[1].id, w: 1 }]; n[1].d.links = [{ to: n[2].id, w: 1 }]; return { s, v: O('vehicle', x, 900, 270, { veh: 'tiger', start: 'event', born: 'any', route: n[0].id, fire: 'never', mgfire: 'never', speed: 8 }) } }
const t1 = road(1500, { shove: 'turn' }), t2 = road(2900, { shove: 'slide', sdist: 350, sside: 'left' })
// a truck that drives while the player presses the key
const r = [O('vwp', -1500, -1500, 90), O('vwp', -1500, 0, 90), O('vwp', -1500, 1200, 90)]; r[0].d.links = [{ to: r[1].id, w: 1 }]; r[1].d.links = [{ to: r[2].id, w: 1 }]
const van = O('vehicle', -1500, -1500, 90, { veh: 'truck', enter: 'ride', leave: 'end', route: r[0].id, driver: true, crew: 0, start: 'event', born: 'any', speed: 20 })
// guards
const quiet = O('soldier', -400, 2600, 90, { ai: K, count: 3 }), out = O('soldier', 2600, 3600, 90, { ai: K, count: 1 }), z1 = O('alarm', -400, 2600, 0, { r: 900, see: 0, siren: 4 }), z2 = O('alarm', 2600, 3600, 0, { r: 700, shot: false, see: 700, long: 1, then: 'free' }), gun = O('item', 0, -500, 0, { item: 'kar98k', pose: 'floor' })
// three doors, three ways to go
const H = (x: number, fall: string) => { const h = PRESET_HOUSES.find(q => q.id === 'de_town')!; return O('house', x, -2600, 0, { ...h.d, dkind: 'bomb', dfall: fall }) }, h1 = H(-1300, 'fly'), h2 = H(0, 'swing'), h3 = H(1300, 'gone')
ev('shoved', { o: t1.s.id }, [log('itildi', '1')]); ev('alarmed', { o: z1.id }, [log('alarm olayi', '1')]); ev('shot', { p: quiet.id, d: 3000 }, [log('ates olayi', '1')])
const men = (n: string, o: Obj) => code(`h = maps\\_fe::ents ("${o.id}");\nfor (i = 0; i < h.size; i++)\n\tprintln ("FE CHK ${n} sakin ", h[i].pacifist, " yon ", h[i].angles, " uzak ", distance (h[i].origin, level.player.origin));\nprintln ("FE CHK ${n} alarm ", maps\\_fe::c_isalarm ("${z1.id}"), maps\\_fe::c_isalarm ("${z2.id}"));`)
const fire = code('level.player setweaponslotclipammo ("primary", level.player getweaponslotclipammo ("primary") - 1);')
const e = ev('start', {}, [w(3), a('god', { u: '@player', on: true }), code('println ("FE CHK silah ", level.player getweaponslotweapon ("primary"), " ", level.player getcurrentweapon());'), shot('s_silahsiz'),
  see(700, -500, 4, 40), a('spawn', { u: t1.v.id }), a('spawn', { u: t2.v.id }), w(3), shot('s_it1'), w(1.5), shot('s_it2'), w(1.5), shot('s_it3'), w(1.5), shot('s_it4'), w(2.5), shot('s_it5'), see(2200, -500, 4, 40), w(.6), shot('s_it6'), log('oyuncu canli', 'level.player.health'), ...[[1500, 'a'], [2900, 'b']].map(([x, n]) => code(`k = spawn ("script_origin", (${x}, -100, 900));\nlevel.player setorigin (k.origin);\nlevel.player playerlinkto (k);\nlevel.player setplayerangles ((85, 90, 0));\nwait (0.4);\nprintln ("FE SHOT s_ust${n}");\nwait (0.4);\nlevel.player unlink();\nk delete();`)),
  a('spawn', { u: van.id }), w(.5), see(-1640, -1500, 8, 0, 0), w(.4), press, w(1.5), log('bindi', `isdefined (level.fe_v["${van.id}"].pin)`), press, w(1), press, w(.3), log('yolda', `isdefined (level.fe_v["${van.id}"].pin)`), shot('s_kamyon1'), w(9), log('yol bitti', `isdefined (level.fe_v["${van.id}"].ent.fe_parked)`), shot('s_kamyon2'), press, w(.5), log('indi', `!isdefined (level.fe_v["${van.id}"].pin)`), a('leave', { v: van.id, how: 'never' }),
  see(-400, 1950, 4, 90), code('level.player giveweapon ("kar98k");\nlevel.player switchtoweapon ("kar98k");'), w(2), men('once', quiet), shot('s_alarm1'), fire, w(1.5), men('sonra', quiet), shot('s_alarm2'), w(2), shot('s_alarm3'), a('remove', { u: quiet.id }),
  see(2600, 3300, 4, 90), w(3), men('arkadan', out), see(2600, 4000, 4, 270), w(2), men('onden', out), a('remove', { u: out.id }), a('alarm', { o: z2.id, on: false }),
  see(-1050, -3250, 4, 118, 5), w(.5), a('breakdoor', { o: h1.id, how: 'blast' }), w(.25), shot('s_kapi1'), w(.4), shot('s_kapi2'), w(2.5), shot('s_kapi3'), see(250, -3250, 4, 118, 5), a('breakdoor', { o: h2.id, how: 'blast' }), w(2.5), shot('s_kapi4'), see(1550, -3250, 4, 118, 5), a('breakdoor', { o: h3.id, how: 'blast' }), w(2.5), shot('s_kapi5'), a('win')])
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const x: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(x.warn ?? '')
