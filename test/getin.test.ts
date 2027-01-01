import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { build as compile } from '../src/core/compile.ts'
import { check } from '../src/core/check.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { hasPlace, inMove, overTail, seatKind } from '../src/core/getin.ts'
import { SEATS } from '../src/core/schema.ts'

const NOGAME: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const make = (veh: string, acts: any[], vd: any = {}, sd: any = {}) => {
  const p = newProject('t', 73), O = (t: string, x: number, y: number, d: any = {}) => { const o = newObj(p, t, [x, y, 0], 0, d); p.objs.push(o); return o }
  O('player', 0, -900); const v = O('vehicle', 0, 0, { veh, ...vd }), s = O('soldier', 300, 0, sd)
  p.events.push({ id: 'e1', name: 'x', on: { t: 'start', a: {} }, repeat: false, enabled: true, delay: 0, any: false, conds: [], acts: acts.map(([t, a]) => ({ t, a: { ...a, ...(t === 'arms' ? { u: s.id } : { v: v.id }), ...(t === 'board' ? { u: s.id } : {}) } })), x: 0, y: 0 } as any)
  return { p, v, s, gsc: () => compile(p, NOGAME).gsc }
}

test('every seat has a kind and a way in that belongs to its vehicle', () => {
  assert.deepEqual(['truck', 'sovtruck', 'halftrack', 'kubel', 'bmw'].map(v => SEATS[v].map((_, i) => seatKind(v, i)[0]).join('')), ['dbbbbbbbb', 'dbbbbbbbb', 'dgbbbbbbbb', 'dfb', 'dfb'])
  assert.ok(hasPlace('halftrack', 'gun') && !hasPlace('truck', 'gun') && !hasPlace('truck', 'front') && hasPlace('bmw', 'front') && hasPlace('truck', ''))
  assert.notEqual(inMove('truck', 0)[0], inMove('kubel', 0)[0]); assert.notEqual(inMove('truck', 0)[0], inMove('truck', 1)[0]); assert.deepEqual(inMove('bmw', 0), ['', '']); assert.deepEqual(inMove('halftrack', 3), ['', '']); assert.ok(overTail('halftrack', 2) && !overTail('kubel', 2))
})
test('the chosen seat and motion reach the game; an old order means any seat', () => {
  assert.match(make('truck', [['board', { at: 'back', how: 'own', an: 'germantruck_guyB_climbin' }]]).gsc(), /a_board \("s\d+", "v\d+", "back", "own", "germantruck_guyB_climbin"\)/)
  const g = make('truck', [['board', {}]]).gsc(); assert.match(g, /a_board \("s\d+", "v\d+", "", "", ""\)/); assert.match(g, /v\.place\[100\] = "drv";/); assert.match(g, /v\.inby\[101\] = "germantruck_guyC_climbin";/)
})
test('getting out in part takes the truck out of the hands of the stock script', () => {
  const men = { men: SEATS.truck.map(() => 'axis_wehrmacht_soldier_kar98k') }
  assert.match(make('truck', [['unload', {}]], men).gsc(), /v\.stock = 1;/); assert.match(make('truck', [['unload', { who: 'stay' }]], men).gsc(), /v\.stock = 0;/); assert.match(make('truck', [['unload', { how: 'step' }]], men).gsc(), /v\.stock = 0;/)
})
test('the door of the German truck moves with the driver; the Soviet one has none', () => {
  assert.match(make('truck', [['board', {}]]).gsc(), /v\.doortree = ::tree_germantruck;/); assert.doesNotMatch(make('sovtruck', [['board', {}]]).gsc(), /doortree/); assert.doesNotMatch(make('truck', []).gsc(), /germantruck_truck_climbin/)
})
test('the player can be told where to sit', () => {
  const g = make('truck', [['ride', { on: true, pl: 'left' }]]).gsc(); assert.match(g, /v\.pseats\["left"\] = \(/); assert.match(g, /a_ride \("v\d+", 1, "left", "", ""\)/); assert.doesNotMatch(make('truck', [['ride', { on: true }]]).gsc(), /pseats/)
})
test('the crew bails out of a tank only when it is wanted and possible', () => {
  const g = make('tiger', [], { bail: true, bailn: 2, bailhow: 'live' }).gsc(); assert.match(g, /v\.bail = "live";/); assert.match(g, /v\.bailn = 2;/); assert.match(g, /v\.hatch = "tag_hatch";/); assert.match(g, /tree_tankdeadguys/); assert.match(g, /tankgetout_rightdeath/); assert.match(g, /v\.bailw1 = "tankgetout_right";/); assert.match(make('panzer', [], { bailn: 3, bailw2: 'back' }).gsc(), /v\.bailn = 2;[\s\S]*v\.bailw2 = "tankgetout_back";/)
  for (const x of [make('tiger', [], { bail: false }), make('tiger', [], { bail: true, god: true }), make('truck', [], { bail: true }), make('t34', []), make('t34', [], { bail: true })]) assert.doesNotMatch(x.gsc(), /v\.bail/)
})
test('a soldier without a weapon, from the start or by an order', () => {
  assert.match(make('truck', [], {}, { arm: 'none' }).gsc(), /u\.unarmed = 1;/); assert.doesNotMatch(make('truck', []).gsc(), /unarmed/)
  assert.match(make('truck', [['arms', { how: 'drop', w: '' }]]).gsc(), /a_arms \("s\d+", "drop", ""\)/)
})
test('a seat the vehicle does not have is pointed out', () => {
  const l = (at: string) => check(make('truck', [['board', { at }]]).p, NOGAME).filter((i: any) => /yer yok/.test(i.m[0])).length; assert.equal(l('gun'), 1); assert.equal(l('back'), 0)
})
test('seconds between two planes', () => {
  const p = newProject('t', 73); p.objs.push(newObj(p, 'player', [0, 0, 0], 0, {})); const a = (gap?: number) => { p.events = [{ id: 'e1', name: 'x', on: { t: 'start', a: {} }, repeat: false, enabled: true, delay: 0, any: false, conds: [], acts: [{ t: 'airraid', a: { p: '@player', n: 2, ...(gap === undefined ? {} : { gap }) } }], x: 0, y: 0 } as any]; return /a_airraid \(([^;]*)\)/.exec(compile(p, NOGAME).gsc)![1] }; assert.notEqual(a(7), a()); assert.equal(a(1), a())
})
test('no order of the runtime gives an unarmed man his rifle back', () => {
  const s = readFileSync('game/_fe.gsc', 'utf8').replace(/\r/g, ''), n = s.match(/putguninhand \("right"\)/gi)!.length; assert.equal(n, 2) // gun_back and arm_with
})
test('the name of a wounded man can stay red', () => { assert.match(readFileSync("game/_fe.gsc", "utf8").replace(/\r/g, ""), /self thread name_color \(u\.namec\)/); assert.match(readFileSync("game/_fe.gsc", "utf8").replace(/\r/g, ""), /if \(n < 100\)\n\t\tself\.maxhealth = 100;/) })
test('a new tank loses its crew as in Trainyard; survivors have a tag, a task and an event', () => {
  const g = make('tiger', []).gsc(); assert.match(g, /v\.bail = "die";/); assert.doesNotMatch(g, /maps\\_fe::unit \("v\d+_b"\)/)
  const q = make('tiger', [], { bailhow: 'live', bailtag: 'tankçılar', baildo: 'follow' }), s = q.gsc(); assert.match(s, /maps\\_fe::unit \("v\d+_b"\)/); assert.match(s, /v\.baildo = "follow";/); assert.match(s, /u\.tags\["tank/); assert.doesNotMatch(s, /v\.tags\["tank/)
  q.p.events.push({ ...structuredClone(q.p.events[0]), id: 'e2', on: { t: 'crewout', a: { v: q.v.id } }, acts: [{ t: 'go', a: { u: '#tankçılar', w: '' } }] } as any); assert.match(q.gsc(), /e_crewout/)
})
test('a friendly tank is on the minimap unless it is hidden; a German one never', () => {
  assert.match(make('t34', [], {}).gsc(), /v\.comp = 1;/)
  assert.doesNotMatch(make('t34', [], { comp: false }).gsc(), /v\.comp/); assert.doesNotMatch(make('tiger', [], {}).gsc(), /v\.comp/)
})
test('an event can wait for the player, a soldier or all of a tag to get in or out', () => {
  const q = make('truck', [['board', {}]]), on = (t: string, a: any) => { q.p.events[0].on = { t, a: { v: q.v.id, ...a } }; return new RegExp(`e_${t} \\(.*`).exec(q.gsc())![0] }
  assert.match(on('enterveh', {}), /"@player", ""\)/); assert.match(on('enterveh', { u: '@axis', how: 'all' }), /"@axis", "all"\)/); assert.match(on('exitveh', { u: '@allies' }), /"@allies", ""\)/)
})
test('no function of the runtime is defined twice', () => {
  const n = [...readFileSync('game/_fe.gsc', 'utf8').replace(/\r/g, '').matchAll(/^([a-z_]\w*) *\([^\n]*\)\s*\{/gm)].map(m => m[1]); assert.ok(n.length > 1000); assert.deepEqual(n.filter((x, i) => n.indexOf(x) !== i), [])
})
