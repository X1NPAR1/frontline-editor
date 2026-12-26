/** Iron gates between walls (tank, kick, bomb, F), an open passage and parts of roofs that break. node tools/gatetest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { settle } from '../src/core/gate.ts'
import { buildHouse } from '../src/core/house.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act, Obj } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Demir kapi', 65); p.map = 'fe_gecit'
const O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
const G = (x: number, y: number, d: any = {}): Obj => { const o = settle(O('gate', x, y, 0, d), p.objs); p.objs[p.objs.findIndex(q => q.id === o.id)] = o; return o }
const a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c })
const see = (x: number, y: number, yaw: number, z = 8, pitch = 4) => code(`level.player setorigin ((${x}, ${y}, ${z}));\nlevel.player setplayerangles ((${pitch}, ${yaw}, 0));`), shot = (n: string) => code(`println ("FE SHOT gecit_${n}");\nwait (0.35);`)
O('player', 0, -900, 90)
// one long wall with four gateways, the second wall is brick with its own texture and higher
O('wall', 0, 0, 0, { line: 'concrete', h: 128, pts: [[-1800, 0], [1000, 0]] }); O('wall', 0, 0, 0, { line: 'brick', h: 180, tex: 'normandy/walls/rock@normandy_wtorn1', pts: [[1000, 0], [2200, 0]] })
const tank = G(-1300, 10, { dkind: 'locked' }), kick = G(-500, 10, { dkind: 'kick' }), bomb = G(300, 10, { dkind: 'bomb', dfuse: 4, w: 176 }), none = G(1500, 10, { dkind: 'none' })
const P = [-1000, -400, 500, 1100].map(y => O('vwp', -1300, y, 90)); P.forEach((q, k) => { if (P[k + 1]) q.d.links = [{ to: P[k + 1].id, w: 1 }] })
const v = O('vehicle', -1300, -1000, 90, { veh: 'tiger', start: 'event', born: 'any', route: P[0].id, speed: 10 }), guy = O('soldier', -500, -500, 90, { ai: 'ally_airborne_garand_82nd', count: 1, task: 'hold', start: 'event', born: 'any' }), on = O('soldier', 1500, -300, 90, { ai: 'ally_airborne_garand_82nd', count: 1, task: 'hold', start: 'event', born: 'any' }), to = O('wp', 1500, 400), far = O('wp', -500, 500)
// roofs: the place on the highest face over a point
const house = (x: number, y: number, d: any) => O('house', x, y, 0, d), roof = (h: Obj, x: number, y: number, s: number): Obj => {
  let best: any = null; for (const b of buildHouse(h).prims) if ('faces' in b) for (const [n, k] of (b as any).planes()) { if (n[2] < .2) continue; const z = (k - n[0] * x - n[1] * y) / n[2]; if ((b as any).planes().every(([m, e]: any) => m[0] * x + m[1] * y + m[2] * z <= e + .05) && (!best || z > best.z)) best = { z, n } }
  if (!best) throw Error('no roof'); const [n0, n1, n2] = best.n, flat = n2 > .999; console.log('cati', best)
  return O('brk', h.p[0] + x, h.p[1] + y, flat ? 0 : (Math.atan2(n1, n0) * 180 / Math.PI + 360) % 360, { host: h.id, pitch: flat ? -90 : -Math.asin(n2) * 180 / Math.PI, by: 'blast', pts: [[-s, -s * .8], [-s * .3, -s], [s * .8, -s * .7], [s, s * .3], [s * .2, s], [-s * .8, s * .6]] }) }
const H1 = house(-800, 1900, { w: 384, l: 320, fl: 1 }), H2 = house(400, 1900, { w: 384, l: 320, fl: 2, roof: 'flat' }), r1 = roof(H1, -90, 40, 60), r2 = roof(H2, 60, 40, 64); r1.p[2] = 0; r2.p[2] = 0
const zOf = (h: Obj, x: number, y: number) => { let z = 0; for (const b of buildHouse(h).prims) if ('faces' in b) for (const [n, k] of (b as any).planes()) { if (n[2] < .2) continue; const q = (k - n[0] * x - n[1] * y) / n[2]; if (q > z && (b as any).planes().every(([m, e]: any) => m[0] * x + m[1] * y + m[2] * q <= e + .05)) z = q } return z + 6 }
r1.p[2] = zOf(H1, -90, 40); r2.p[2] = zOf(H2, 60, 40)
const at = (n: string, o: Obj) => code(`l = level maps\\_fe::ents ("${o.id}");\nfor (i = 0; i < l.size; i++)\n\tprintln ("FE CHK ${n} ", l[i].origin);`)
const hp = (n: string) => code(`println ("FE CHK ${n} can ", level.player.health);`), hang = code('level.fe_t = spawn ("script_origin", level.player.origin);\nlevel.player linkto (level.fe_t);'), off = code('level.player unlink();'), bang = (o: Obj) => code(`maps\\_fe::boom (level.fe_brk["${o.id}"].org + (0, 0, 10), 200, 200);`)
const roofs = [see(-1100, 2330, 300, 420, 32), hang, w(.5), shot('cati1'), hp('once'), a('smash', { o: r1.id }), w(.4), shot('cati2'), w(2.5), shot('cati3'), hp('sonra'), off, see(-890, 1960, 90, 7, -70), w(1), shot('cati4'), see(40, 1500, 48, 560, 35), hang, w(.5), hp('duz once'), shot('duz1'), bang(r2), w(.4), shot('duz2'), w(2.5), shot('duz3'), hp('duz sonra'), off, see(460, 1940, 200, 146, -60), w(1), shot('duz4')]
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); e.acts = [w(3), a('god', { u: '@player', on: true }), code('level.player.ignoreme = true;'),
  see(-1650, -420, 50), w(.5), shot('tank0'), a('spawn', { u: v.id }), w(1.5), shot('tank1'), w(1), shot('tank2'), w(1), shot('tank3'), w(1), shot('tank4'), w(1.5), shot('tank5'), w(3), shot('tank6'), at('tank kapinin otesinde (y>300)', v),
  see(-250, -420, 125), a('spawn', { u: guy.id }), w(.5), a('kick', { u: guy.id, o: kick.id }, true), w(3), shot('tekme1'), w(1.5), shot('tekme2'), w(3), shot('tekme3'), a('go', { u: guy.id, w: far.id }, true), w(8), at('tekmeden sonra gecti (y>300)', guy),
  see(300, -380, 90), w(.5), shot('bomba0'), code(`l = maps\\_fe::door_list ("${bomb.id}");\nl[0] thread maps\\_fe::door_charge();`), w(1), shot('bomba1'), w(3.6), shot('bomba2'), w(1), shot('bomba3'),
  see(1180, -520, 58), a('spawn', { u: on.id }), w(1), shot('gecit1'), a('go', { u: on.id, w: to.id }, true), w(8), at('gecitten gecti (y>300)', on), see(1500, -420, 90), w(.3), shot('gecit2'),
...roofs, a('win')]; p.events.push(e)
if (process.env.KINDS) { // the other gates of the game, each from the front, and a truck that throws the wire gate open
  p.objs = p.objs.filter(o => !['wall', 'gate', 'house', 'brk', 'vehicle', 'vwp', 'soldier', 'wp'].includes(o.t)); O('wall', 0, 0, 0, { line: 'stone', h: 110, pts: [[-1500, 0], [1500, 0]] }); const K = [['iron', 'gable'], ['spear', 'flat'], ['wood', 'open'], ['camp', 'open'], ['mesh', 'open']].map(([gtype, crown], i) => G(-1200 + i * 600, 10, { gtype, crown, dkind: 'kick', hit: i > 2 ? 'swing' : 'fall' }))
  const T = K.map((k, i) => { const x = k.p[0], Q = [-900, -300, 400, 900 + i * 60].map(y => O('vwp', x, y, 90)); Q.forEach((q, j) => { if (Q[j + 1]) q.d.links = [{ to: Q[j + 1].id, w: 1 }] }); return O('vehicle', x, -900, 90, { veh: i === 1 ? 'panzer' : i ? 'truck' : 'tiger', start: 'event', born: 'any', route: Q[0].id, speed: i > 1 ? 20 : 10 }) })
  e.acts = [...e.acts.slice(0, 3), ...K.flatMap((k, i) => [see(k.p[0], -330, 90), w(.6), shot('tur_' + k.d.gtype)]), ...K.flatMap((k, i) => [see(k.p[0] - 330, 260, 320), a('spawn', { u: T[i].id }), w(i > 1 ? 1.6 : 2.9), ...[1, 2, 3, 4, 5, 6].flatMap(j => [shot(`${k.d.gtype}${j}`), w(.15)]), w(3), shot(`${k.d.gtype}7`)]), a('win')]
}
if (process.env.NETS) { // fences like walls, on a slope and in a bend, with gates in them, and a truck through one
  p.objs = p.objs.filter(o => !['wall', 'gate', 'house', 'brk', 'vehicle', 'vwp', 'soldier', 'wp'].includes(o.t)); const L = ['camp', 'chain', 'hog', 'barbed', 'rail'], H = [160, 96, 60, 50, 44]
  L.forEach((line, i) => { O('wall', 0, i * 500, 0, { line, h: H[i], pts: [[-700, 0], [200, 0], [500, 200]] }); O('wall', 900, i * 500, 0, { line, h: H[i], bend: 100, pts: [[0, 0], [200, 160], [400, 0]] }) }); O('wall', 0, 2500, 0, { line: 'rail', h: 100, pts: [[-700, 0], [500, 0]] }); O('wall', 0, 2400, 0, { line: 'stone', h: 110, pts: [[0, 0], [600, 0]] }); G(300, 2400, { gtype: 'iron' })
  const a1 = G(-300, 0, { gtype: 'camp', dkind: 'kick', hit: 'swing', h: 160 }), a2 = G(-300, 500, { gtype: 'mesh', dkind: 'kick', hit: 'swing', h: 100, w: 160 }); void a2; const Q = [-900, -300, 250].map(y => O('vwp', -300, y, 90)); Q.forEach((q, j) => { if (Q[j + 1]) q.d.links = [{ to: Q[j + 1].id, w: 1 }] }); const tr = O('vehicle', -300, -900, 90, { veh: 'truck', start: 'event', born: 'any', route: Q[0].id, speed: 20 }); void a1
  e.acts = [...e.acts.slice(0, 3), ...L.flatMap((k, i) => [see(-150, i * 500 - 300, 70), w(.6), shot('tel_' + k)]), see(1100, 1300, 90), w(.5), shot('tel_kivrim'), see(-100, 2250, 100), w(.5), shot('tel_yuksek'), see(300, 2100, 90), w(.5), shot('tel_demir'), see(-620, 230, 330), a('spawn', { u: tr.id }), w(1.7), ...[1, 2, 3, 4, 5].flatMap(j => [shot('tel_kamyon' + j), w(.2)]), w(2), shot('tel_kamyon6'), a('win')]
}
if (process.env.SHOOT) { // bullets and eyes through each fence: a German behind it, an American before it
  p.objs = p.objs.filter(o => o.t === 'player'); const L = ['camp', 'chain', 'hog', 'barbed', 'rail', 'stone'], M = L.map((line, i) => { const x = i * 900 - 2300; O('wall', x, 0, 0, { line, h: ['hog', 'barbed', 'rail'].includes(line) ? 100 : 130, pts: [[-380, 0], [380, 0]] }); return [O('soldier', x, 260, 270, { ai: 'axis_wehrmacht_soldier_kar98k', count: 1, task: 'hold', start: 'event', born: 'any' }), O('soldier', x, -260, 90, { ai: 'ally_airborne_garand_82nd', count: 1, task: 'hold', start: 'event', born: 'any' })] })
  e.acts = [...e.acts.slice(0, 3), see(0, -2500, 90), ...L.map((k, i) => code(`t = bullettrace ((${i * 900 - 2250}, -200, 41), (${i * 900 - 2250}, 200, 47), false, undefined);\nprintln ("FE CHK mermi ${k} ", t["fraction"]);`)), ...M.flat().map(m => a('spawn', { u: m.id })), w(12), ...L.map((k, i) => code(`g = level maps\\_fe::ents ("${M[i][0].id}");\nu = level maps\\_fe::ents ("${M[i][1].id}");\nprintln ("FE CHK catisma ${k} alman ", g.size, " bizimki ", u.size);\nfor (i = 0; i < g.size; i++)\n\tprintln ("   can ", g[i].health, " dusman ", isdefined (g[i].enemy), " mermi ", g[i].bulletsinclip);`)), a('win')]
}
if (process.env.ROOF) e.acts = [...e.acts.slice(0, 3), ...roofs, a('win')]
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const r: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(r.warn ?? '', r.errors ?? '')
