import test from 'node:test'
import assert from 'node:assert/strict'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { check } from '../src/core/check.ts'
import { build as compile } from '../src/core/compile.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { keptShut, listDoors, putKeep } from '../src/core/doors.ts'
import { COVMAX, coverIds, coverPlan } from '../src/core/posts.ts'
import { coverGroups, eventsOf, newScene, putScene } from '../src/core/quick.ts'
import { defaults } from '../src/core/schema.ts'
import type { Obj } from '../src/core/schema.ts'

const NOGAME: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }

const G = 'ally_airborne_garand_82nd', K = 'axis_wehrmacht_soldier_kar98k'
const make = () => { const p = newProject('t', 73), O = (t: string, x: number, y: number, yaw = 0, d: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }; O('player', 0, -900); const c = [0, 60, 120].map((x, i) => O('cover', x, 0, 90, { group: i < 2 ? 'sol' : 'sag, sol' })); return { p, O, c } }
const act = (t: string, x: any = {}) => ({ t, a: { ...defaults(ACTS[t].f), ...x } }) as any, start = (p: any, acts: any[]) => { const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'e'); e.acts = acts; p.events.push(e); return e }

test('a name on cover points stands for all of them', () => {
  const { p, O, c } = make(), I = c.map(q => q.id); assert.deepEqual(coverIds(p, ['#sol']), I); assert.deepEqual(coverIds(p, ['#sag', I[0], I[2]]), [I[2], I[0]]); assert.deepEqual(coverIds(p, ['#yok']), [])
  c[0].hidden = true; assert.deepEqual(coverIds(p, ['#sol']), I.slice(1)); c[0].hidden = false; assert.deepEqual(coverGroups(p).map(g => [g.tag, g.ids.length]), [['sol', 3], ['sag', 1]])
  for (let i = 0; i < 40; i++) O('cover', i * 60, 300, 90, { group: 'sol' }); assert.equal((coverPlan(p, ['#sol']).plan.men['@any'] as any[]).length, COVMAX)
})
test('men sent to a group of cover points get every one of them', () => {
  const { p, O } = make(), s = O('soldier', 0, 500, 0, { ai: G, count: 3 }); start(p, [act('cover', { u: s.id, l: ['#sol'] })]); const g = compile(p, NOGAME).gsc; assert.equal(g.match(/maps\\_fe::post \(/g)?.length, 3); assert.match(g, /a_cover/)
})
test('each man of a truck keeps his own settings and they take cover when they get out', () => {
  const { p, O } = make(), w = O('vwp', 0, 600), v = O('vehicle', 0, 600, 0, { veh: 'truck', start: 'event', route: w.id, men: [G, '', G, G], hps: [0, 0, 777], cset: { 2: { gun: 'thompson', acc: 90, name: 'Elder' }, 3: { god: true } }, crewdo: 'cover', crewcov: ['#sol'] }); start(p, [act('spawn', { u: v.id })])
  const g = compile(p, NOGAME).gsc; assert.match(g, /fe_manset/); assert.ok(/777/.test(g + compile(p, NOGAME).map)); assert.match(g, /thompson/); assert.match(compile(p, NOGAME).map, /"script_friendname" "Elder"/); assert.match(g, /crewplan/)
  v.d.cset = {}; v.d.hps = []; v.d.crewdo = 'fight'; const n = compile(p, NOGAME).gsc; assert.ok(!/fe_manset/.test(n)); assert.ok(!/crewplan/.test(n))
})
const siege = (d: any = {}) => { const m = make(), h = m.O('climb', 0, 930, 270, { how: 'jump_over_high_wall', both: false }); m.O('wall', -600, 900, 0, { line: 'stone', h: 128, pts: [[0, 0], [1200, 0]] }); const f = m.O('spawnpt', 0, 2600, 270), s = m.O('siege', 0, 0, 0, { start: 'event', ais: [K], from: [f.id], goal: 'player', hops: [h.id], hopn: 70, dcov: ['#sol'], ...d }); start(m.p, [act('siege', { o: s.id })]); return { ...m, h, f, s } }
test('attackers of a defence jump the walls that were clicked, the friends take their covers', () => {
  const { p, h } = siege(), g = compile(p, NOGAME).gsc; assert.ok(g.includes(`"${h.id}"`)); assert.match(g, /s\.hopn = 70;/); assert.match(g, /level\.fe_climb\["/)
  // without these the first jump stopped the game with a script error
  for (const a of ['fenceclimb', 'jump_over_high_wall', 'ladder_climbup']) assert.ok(g.includes(`fe_anim["${a}"]`), a)
  assert.ok(!/fe_anim\["jump_over_high_wall"\]/.test(compile(siege({ hops: [] }).p, NOGAME).gsc))
})
test('the way to a jumped wall has path points even when a map is full of them', () => {
  const { p, O } = siege(); for (let i = 0; i < 26; i++) for (let j = 0; j < 9; j++) O('point', -3300 + i * 260, -3300 + j * 260); const m = compile(p, NOGAME).map, N = [...m.matchAll(/\{[^{}]*"node_pathnode"[^{}]*\}/g)].map(q => /"origin" "([^"]+)"/.exec(q[0])![1].split(' ').map(Number)), near = (x: number, y: number) => Math.min(...N.map(q => Math.hypot(q[0] - x, q[1] - y)))
  assert.ok(N.length > 1500, String(N.length)); for (let y = 2500; y > 960; y -= 200) assert.ok(near(0, y) < 160, `${y}: ${near(0, y)}`); assert.ok(near(0, 800) < 160)
})
test('when a man takes cover is his own setting', () => {
  const { p, O } = make(), z = O('zone', 0, 900), a = O('soldier', 0, 500, 0, { ai: G, covm: 'order' }), b = O('soldier', 90, 500, 0, { ai: G, covm: 'zone', covz: [z.id] }); O('soldier', 200, 500, 0, { ai: G }); start(p, [act('covmode', { u: a.id, m: 'zone', z: z.id })]); const g = compile(p, NOGAME).gsc
  assert.equal(g.match(/u\.covm = /g)?.length, 2); assert.match(g, /u\.covm = "order";/); assert.ok(g.includes(`u.covz[0] = "${z.id}";`)); assert.match(g, /a_covmode \(/); void b
})
test('the player is let go in the back of the truck, or beside it when that is wanted', () => {
  const { p, O } = make(), v = O('vehicle', 0, 600, 0, { veh: 'truck', men: [G] }); start(p, [act('ride', { v: v.id, on: true }), act('ride', { v: v.id, on: false }), act('ride', { v: v.id, on: false, how: 'side' })]); const g = compile(p, NOGAME).gsc
  assert.match(g, /\.bed/); assert.equal(g.match(/a_ride \(/g)?.length, 3); assert.equal(g.match(/a_ride \([^)]*"side"\)/g)?.length, 1)
})
test('a double door is one entry in the list', () => {
  const { p, O } = make(), h = O('house', 0, 1500, 0, { w: 576, l: 400, fl: 2, use: 'cafe' }), D = listDoors(h).map(d => d.key); assert.equal(new Set(D).size, D.length); assert.ok(D.every(k => !/[lr]$/.test(k)), D.join()); void p
})
test('an invisible wall comes and goes in a scene', () => {
  for (const [t, off, on] of [['wallup', true, true], ['walldown', false, false]] as const) { const { p, O } = make(), b = O('border', 0, 300, 0, { off: !off }), s = newScene(p, 'A'); s.when = { t: 'start', a: {} }; s.steps = [{ t, a: { o: b.id } }]; const q = putScene(p, s), e = eventsOf(q.scenes![0], q).flatMap(x => x.acts).find(x => x.t === 'wallon')!; assert.equal(e.a.o, b.id); assert.equal(e.a.on, on); assert.equal(q.objs.find(o => o.id === b.id)!.d.off, off) }
})
test('a cover group that no longer exists is reported', () => {
  const { p, s, c } = siege(); s.d.dcov = ['#kayip']; const bad = () => check(p, NOGAME).some(i => /siperler.*silinmiş/.test(i.m[0])); assert.ok(bad()); s.d.dcov = ['#sol']; assert.ok(!bad()); void c
})
test('where a truck stops its men have path points on every side of it', () => {
  const { p, O } = make(); for (let i = 0; i < 26; i++) for (let j = 0; j < 9; j++) O('point', -3300 + i * 260, -3300 + j * 260); const b = O('vwp', 0, 3000), a = O('vwp', -2400, 3000, 0, { links: [{ to: b.id, w: 1 }] }); O('vehicle', -2400, 3000, 0, { veh: 'truck', route: a.id, men: [G, G] })
  const N = [...compile(p, NOGAME).map.matchAll(/\{[^{}]*"node_pathnode"[^{}]*\}/g)].map(q => /"origin" "([^"]+)"/.exec(q[0])![1].split(' ').map(Number)); for (const [x, y] of [[0, 180], [0, -180], [260, 0], [-260, 0]]) assert.ok(Math.min(...N.map(q => Math.hypot(q[0] - x, q[1] - 3000 - y))) < 110, `${x} ${y}`)
})
test('a group keeps its name whatever letters it has, so an order finds its men', () => {
  const { p, O } = make(), name = 'paraşütçüler ığİĞ', m = O('soldier', 0, 300, 90, { ai: G, group: name }), w = O('wp', 200, 300)
  start(p, [act('spawn', { u: '#' + name }), act('go', { u: '#' + name, w: w.id })])
  const s = compile(p, NOGAME).gsc, tags = [...s.matchAll(/"([^"\n]*ütçüler[^"\n]*)"/g)].map(x => x[1])
  assert.ok(m.id && tags.length >= 3, `named ${tags.length} times`); assert.equal(new Set(tags.map(t => t.replace(/^#/, ''))).size, 1, [...new Set(tags)].join(' | '))
  assert.ok(![...s].some(c => c.charCodeAt(0) > 255), 'a letter the script file cannot hold')
})
test('an event that waits for its conditions outlives the man it is about', () => {
  const { p, O } = make(), m = O('soldier', 0, 300, 90, { ai: K, group: 'son' }), e = start(p, []); e.keep = true; e.delay = 2; e.conds = [{ t: 'wiped', a: { u: '#son' } } as any]
  const s = compile(p, NOGAME).gsc.replace(/\r/g, ''); assert.ok(m.id); assert.match(s, /while \(!\(.*c_wiped.*\)\)\n\t+\{\n\t+wait \(0\.2\);\n\t+who = maps\\_fe::still \(who\);/); assert.match(s, /wait \(2\);\n\t+who = maps\\_fe::still \(who\);/)
})
test('a map full of things still has ways in the empty street between two places', () => {
  const { p, O } = make(); for (let i = 0; i < 40; i++) for (let j = 0; j < 50; j++) O('point', -4400 + i * 100, -4400 + j * 180)
  O('wp', 3600, 0); O('point', 1200, 0); O('point', 2400, 0)
  const m = compile(p, NOGAME).map, N = [...m.matchAll(/"classname" "node_[^}]*?"origin" "(\S+) (\S+)/g)].map(q => [+q[1], +q[2]]); assert.ok(N.length <= 2048 && N.length > 1700, String(N.length))
  for (let x = 700; x < 3600; x += 200) assert.ok(N.some(q => Math.hypot(q[0] - x, q[1]) < 260), `no way at ${x}`)
})
test('a locked door that is to stay shut is told to the men who take the house', () => {
  const { p, O } = make(), h = O('house', 0, 500, 0, { w: 384, l: 288, fl: 1, dkind: 'locked' }), s = O('soldier', 0, -300, 90, { ai: G, count: 3 }); start(p, [act('capture', { u: s.id, o: h.id })])
  assert.ok(!/keepshut/.test(compile(p, NOGAME).gsc)); const k = listDoors(h)[0].key, q = putKeep(p, h.id, k, true); assert.ok(keptShut(q.objs.find(o => o.id === h.id)!, k)); assert.ok(!keptShut(h, k))
  assert.equal(compile(q, NOGAME).gsc.match(/d\.keepshut = 1/g)?.length, 1); h.d.dkeep = true; assert.ok(compile(p, NOGAME).gsc.match(/d\.keepshut = 1/g)!.length >= 1)
})
test('going from cover to cover is asked for in every step that sends men somewhere', () => {
  const { p, O } = make(), u = O('soldier', 0, 0, 90, { count: 2 }), h = O('house', 0, 1200, 0), w = O('wp', 0, 600), s = O('cover', 200, 600), g = (a: any) => { p.events = []; start(p, [a]); return compile(p, NOGAME).gsc }
  assert.match(g(act('go', { u: u.id, w: w.id, safe: true })), /a_go \([^)]*"safe"\)/); assert.doesNotMatch(g(act('go', { u: u.id, w: w.id })), /"safe"/)
  assert.match(g(act('capture', { u: u.id, o: h.id, safe: true })), /a_capture \([^)]*"safe"\)/); assert.doesNotMatch(g(act('capture', { u: u.id, o: h.id })), /"safe"/)
  assert.match(g(act('cover', { u: u.id, l: [s.id], press: 'safe' })), /a_cover \([^)]*"safe"\)/)
})
