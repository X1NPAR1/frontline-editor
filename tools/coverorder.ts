/** Cover groups, the men of a truck one by one, the player let go in its back, a defence with walls to jump, and when soldiers use cover. node tools/coverorder.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Siper emri', 73); p.map = 'fe_siperemri'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c })
const G = 'ally_airborne_garand_82nd', K = 'axis_wehrmacht_soldier_kar98k', M = 'axis_wehrmacht_soldier_mp40'
O('player', 0, -2400, 90)
// 1: a truck with five men, the third with a Thompson, 777 health and a name; it stops, they take the group "sol"
const P = [O('vwp', -2600, -1800), O('vwp', -1600, -1800)]; P[0].d.links = [{ to: P[1].id, w: 1 }]
const v = O('vehicle', -2600, -1800, 0, { veh: 'truck', start: 'event', born: 'any', route: P[0].id, speed: 14, men: ['', G, G, G, '', G, '', '', ''].map((q, i) => i ? q : G), crewdo: 'cover', crewcov: ['#sol'], god: true, leave: 'never', hps: [0, 0, 777, 0, 0, 0, 0, 0, 0], cset: { 2: { gun: 'thompson', acc: 90, nades: 3, name: 'Sgt. Deneme' }, 3: { god: true } } })
const sol = [-300, -150, 0, 150, 300, 450].map(x => O('cover', -1500 + x, -1100, 90, { cov: 'crouch', side: 'both', group: 'sol' }))
// 2: a wall right across the way, two places to jump it, four friends who take the group "sag" at the start
O('wall', 1500, 300, 0, { line: 'stone', h: 128, pts: [[-1500, 0], [2300, 0]] }); const c = [1200, 1800].map((x, i) => O('climb', x, i ? 270 : 330, i ? 90 : 270, { how: 'jump_over_high_wall', both: !!i })) /* the second one is drawn from the other side */
const sag = [1100, 1300, 1500, 1700].map(x => O('cover', x, -900, 90, { cov: 'crouch', side: 'both', group: 'sag' })); const men = O('soldier', 1500, -1500, 90, { ai: G, count: 4, task: 'hold', group: 'bizim', hp: 5000, acc: 30 })
const S = O('siege', 1500, -1200, 0, { start: 'event', ais: [K, M], from: [O('spawnpt', 1200, 1300, 270).id, O('spawnpt', 1800, 1300, 270).id], goal: 'allies', end: 'count', n: 6, alive: 5, gap: 1, hops: c.map(q => q.id), dcov: ['#sag'], dwho: '#bizim', late: 3 })
// 3: a man who takes cover only when told, one only inside a zone, one by himself; Germans who cannot be hurt shoot at them
const z = O('zone', -1900, 1900, 0, { w: 500, l: 700 }), wp = O('wp', -1900, 1750), rule = (x: number, d: any) => { O('wall', x, 1960, 0, { line: 'sandbag', pts: [[-90, 0], [90, 0]] }); O('soldier', x, 2900, 270, { ai: K, count: 2, task: 'stay', god: true, acc: 5 }); return O('soldier', x, 1720, 90, { ai: G, count: 1, god: true, radius: 400, ...d }) }
const r1 = rule(-2900, { covm: 'order' }), r3 = rule(-900, {}), r2 = rule(-1900, { covm: 'zone', covz: [z.id] }); r2.p = [-1900, 1000, 0]
const at = (n: string, l: [string, Obj][]) => code(l.map(([k, o]) => `h = maps\\_fe::ents ("${o.id}");\nfor (i = 0; i < h.size; i++)\n\tprintln ("FE CHK ${n} ${k} ", h[i].origin, " ", h[i].weapon, " ", h[i].health);`).join('\n')), near = (n: string, L: Obj[], u: string) => code(`h = maps\\_fe::ents ("${u}");\nn = 0;\nc = [];\n${L.map((q, i) => `c[${i}] = (${q.p[0]}, ${q.p[1]}, 0);`).join('\n')}\nfor (i = 0; i < h.size; i++)\n\tfor (k = 0; k < c.size; k++)\n\t\tif (distance ((h[i].origin[0], h[i].origin[1], 0), c[k]) < 40)\n\t\t\tn++;\nprintln ("FE CHK ${n} siperde ", n, " / ", h.size);`)
const me = (n: string) => code(`println ("FE CHK ben ${n} ", level.player.origin, " kamyon ", level.fe_v["${v.id}"].ent.origin);`)
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'kamyon')
e.acts = [a('god', { u: '@player', on: true }), code('level.player takeallweapons();\nlevel.player.ignoreme = true;'), a('spawn', { u: v.id }), w(1), a('ride', { v: v.id, on: true }), code('level.player setplayerangles ((0, 180, 0));'), w(2), me('yolda'), a('until', { u: v.id, sec: 40 }), w(1.5), me('durdu'), a('ride', { v: v.id, on: false }), me('0'), ...[1, 2, 3, 4, 5, 6].flatMap(i => [w(.35), me(String(i))]), w(16), near('kamyondakiler', sol, v.id + '_c'), w(14), near('kamyondakiler2', sol, v.id + '_c')]
const f = newEvent(p, 'start', defaults(EVENTS.start.f), 'savunma'); f.acts = [w(3), a('siege', { o: S.id })]; const f2 = newEvent(p, 'start', defaults(EVENTS.start.f), 'bak'); f2.acts = [w(16), near('savunanlar', sag, 'bizim'), w(8), near('savunanlar2', sag, 'bizim')]
const g = newEvent(p, 'start', defaults(EVENTS.start.f), 'kural'); g.acts = [w(9), at('9sn', [['emirle', r1], ['bolgede', r2], ['kendi', r3]]), a('go', { u: r2.id, w: wp.id }), w(14), at('24sn', [['emirle', r1], ['bolgede', r2], ['kendi', r3]]), a('covmode', { u: r1.id, m: '' }), w(10), at('35sn', [['emirle', r1], ['bolgede', r2]]), w(25), a('win')]
for (const [i, s] of [6, 6, 8].entries()) { const h = newEvent(p, 'start', defaults(EVENTS.start.f), 'k' + i); h.acts = [w(16 + i * 6), at('kam' + i, [['adam', { id: v.id + '_c' } as Obj]]), w(s)]; p.events.push(h) }
p.events.push(e, f, f2, g)
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.ok, r.errors ?? '')
