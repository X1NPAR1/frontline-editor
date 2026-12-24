/** Breakable parts and counted shots in the game: pen outline, tank, grenade, bullets, only-an-event, men walking through the hole. node tools/breaktest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS } from '../src/core/blocks.ts'
import { outline } from '../src/core/breach.ts'
import type { UV } from '../src/core/breach.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { SCENES, layScene } from '../src/core/setpieces.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Kirma', 65); p.map = 'fe_kirma'
const put = (t: string, at: any, yaw = 0, d: any = {}) => { const o = newObj(p, t, at, yaw, d); p.objs.push(o); return o }, a = (t: string, x: any = {}): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x } }), w = (sec: number) => a('wait', { sec }), code = (c: string) => a('code', { code: c }), shot = (n: string) => code(`println ("FE SHOT ${n}");\nwait (0.35);`)
put('player', [-560, -1700, 0], 90)
// 1: the ready scene with the tank, 2: the raider
for (const [id, x, y] of [['tankwall', 0, 0], ['raid', 1500, 1800]] as [string, number, number][]) { const { O, E } = layScene(p, SCENES.find(s => s.id === id)!, x, y, q => q); p.objs.push(...O); p.events.push(...E) }
const z1 = p.objs.find(o => o.t === 'zone')!, z2 = p.objs.filter(o => o.t === 'zone')[1], wall = p.objs.find(o => o.t === 'wall')!
// 3: a house, the outline drawn by hand on its front; a hero shoots it to pieces; another part only tells the scenario
const h = put('house', [-1500, 1400, 0], 0, {}), face = h.d.w / 2 + .5, pen = outline(Array.from({ length: 70 }, (_, i) => { const t = i / 70 * Math.PI * 2, r = 46 + 9 * Math.sin(t * 5) + 6 * Math.cos(t * 2); return [Math.cos(t) * r, Math.sin(t) * r] as UV }))!
const b1 = put('brk', [h.p[0] + face, h.p[1] - 60, 74], 0, { host: h.id, by: 'all', hits: 6, pts: pen }), b2 = put('brk', [h.p[0] - h.d.w / 2, h.p[1], 80], 180, { host: h.id, by: 'none', stay: true, pts: [[-40, -40], [40, -40], [40, 40], [-40, 40]] })
const s = put('soldier', [h.p[0] + 620, h.p[1] - 60, 0], 180, { ai: 'ally_airborne_garand_82nd', count: 1, task: 'hold', god: true })
const blk = put('block', [-300, 2300, 0], 0, { w: 24, l: 320, h: 160 }), b3 = put('brk', [-312, 2300, 70], 180, { host: blk.id, by: 'blast', pts: [[-60, -60], [0, 50], [60, -60]] })
for (const o of p.objs) if (o.t === 'soldier') o.d.born = 'any' // the camera looks at the place where he appears
const say = (n: string) => code(`println ("FE CHK ${n}");`), ev = (o: any, how: string, n: string) => { const e = newEvent(p, 'smashed', { o: o.id, how }, n); e.acts = [say(n)]; p.events.push(e) }; ev(b1, 'down', 'ev kirildi'); ev(b2, 'hit', 'yalniz vuruldu'); ev(b2, 'down', 'HATA kirilmamaliydi'); ev(b3, 'down', 'blok kirildi')
const see = (n: number, at: number[], ang: number[]) => code(`k${n} = spawn ("script_origin", (${at}));\nlevel.player setorigin (k${n}.origin);\nlevel.player playerlinkto (k${n});\nlevel.player setplayerangles ((${ang}));`), off = code('level.player unlink();'), pos = (n: string, t: string) => code(`l = getaiarray ("${t}");\nfor (i = 0; i < l.size; i++)\n\tprintln ("FE CHK ${n} ", l[i].origin);`)
const at = (o: any, dx = 0, dy = 0) => code(`level.player setorigin ((${o.p[0] + dx}, ${o.p[1] + dy}, 20));`)
const e = newEvent(p, 'start', {}, 'dene'); e.acts = [a('god', { u: '@player', on: true }), w(1.5), see(1, [-420, -380, 130], [8, 45, 0]), w(1), shot('b_1'), off, at(z1), w(1), see(2, [-420, -380, 130], [8, 45, 0]),
  code('for (t = 0; t < 400 && !isdefined (level.fe_pulse["brkdown' + p.objs.find(o => o.t === 'brk')!.id + '"]); t++)\n\twait (0.05);'), code('level.player setplayerangles ((8, 45, 0));'), w(.15), shot('b_2'), code('level.player setplayerangles ((8, 45, 0));'), w(.5), shot('b_3'), w(1.2), code('level.player setplayerangles ((8, 45, 0));'), w(.2), pos('avludan', 'axis'), shot('b_4'), w(5), pos('avludan sonra', 'axis'), off,
  a('kill', { u: p.objs.find(o => o.t === 'soldier')!.id }), see(3, [h.p[0] + face + 260, h.p[1] - 330, 110], [8, 130, 0]), w(.8), shot('b_5'), a('fire', { u: s.id, p: b1.id, sec: 4, n: 7 }), shot('b_6'), w(2.5), shot('b_7'), off,
  a('boom', { p: b2.id, r: 200, dmg: 150 }), w(1), see(5, [-620, 2150, 110], [8, 30, 0]), w(.6), shot('b_8'), a('boom', { p: b3.id, r: 200, dmg: 150 }), w(.4), shot('b_9'), off, code('wait (0.1);'), at(z2), w(1.2), code('level.player setorigin ((1700, 2230, 20));'), w(3), pos('akinci', 'axis'), code('level.player setplayerangles (vectortoangles ((1985, 2010, 40) - (1700, 2230, 60)));\nfor (t = 0; t < 300 && !isdefined (level.fe_done["' + p.events[4].id + '"]); t++)\n\twait (0.05);'), w(1.4), code('level.player setplayerangles (vectortoangles ((1985, 2010, 40) - (1700, 2230, 60)));'), w(.15), shot('b_a'), w(3), code('level.player setplayerangles (vectortoangles ((1985, 2010, 40) - (1700, 2230, 60)));'), w(.15), shot('b_c'), w(1.4), code('level.player setplayerangles (vectortoangles ((1985, 2010, 40) - (1700, 2230, 60)));'), w(.15), shot('b_d'), w(10), pos('akinci son', 'axis'), say('bitti'), a('win')]; p.events.push(e); void wall
console.log(check(p, A).filter(i => i.lv !== 'info').map(i => i.m[0]))
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing, 'bos', q.empty); if (process.env.DRY) process.exit(); const x: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(x.warn ?? '', x.hidden)
