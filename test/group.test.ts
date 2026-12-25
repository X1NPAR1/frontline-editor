import assert from 'node:assert/strict'
import { test } from 'node:test'
import { newObj, newProject } from '../src/core/defaults.ts'
import { garrisons } from '../src/core/posts.ts'
import { doneStep, dropScene, newScene, putScene, setTag, squad, squads, whenOf } from '../src/core/quick.ts'
import { homeAt } from '../src/core/world.ts'
import { doorsOf } from '../src/core/house.ts'
const make = () => { let p = newProject(); const h = newObj(p, 'house', [0, 0, 0], 90, { w: 512, l: 336, fl: 2 }), z = newObj(p, 'zone', [0, -900, 0], 0), M = [0, 1, 2, 3].map(i => newObj(p, 'soldier', [i * 40 - 60, 0, i > 1 ? 136 : 0], 0, { count: 2 })), m = newObj(p, 'mg', [0, 0, 136], 0, { manned: true }); p.objs.push(h, z, ...M, m); p = setTag(p, M.map(o => o.id), ' e"v, ') ; return { p, h, z, M, m } }
test('a tag is put on many at once, stays beside older ones and comes off again', () => {
  const { p, M } = make(); assert.deepEqual(squads(p).map(g => [g.tag, g.men, g.ids.length]), [['ev', 8, 4]]); const q = setTag(p, [M[0].id], 'nöbet'); assert.equal(q.objs.find(o => o.id === M[0].id)!.d.group, 'ev, nöbet'); assert.equal(squad(q, '#ev').length, 4); assert.equal(squad(setTag(q, [M[0].id], 'ev', false), '#ev').length, 3); assert.equal(setTag(p, [M[0].id], ' , '), p)
})
test('the group is hidden until its scene calls it, one at the gun, one at the door', () => {
  const { p, h, z, M, m } = make(), s = newScene(p, 'E'), door = `${h.id}:${doorsOf(h).find(d => !d.gap)!.key}`; s.when = whenOf(z)!; s.steps = [{ t: 'squad', a: { u: '#ev', o: h.id, gun: m.id, dr: door, dw: 'w9' } }]; assert.ok(doneStep(s.steps[0]))
  const q = putScene(p, s), g = garrisons(q); assert.ok(M.every(o => q.objs.find(x => x.id === o.id)!.d.start === 'event')); assert.equal(q.objs.find(x => x.id === m.id)!.d.manned, false)
  assert.equal(g.length, 1); assert.deepEqual([g[0].u, g[0].o, g[0].m, g[0].dr, g[0].dhow, g[0].dw, g[0].call], ['#ev', h.id, m.id, door, 'kick', 'w9', true])
  const r = dropScene(q, s.id); assert.ok(M.every(o => r.objs.find(x => x.id === o.id)!.d.start === o.d.start)); assert.equal(r.events.length, 0)
  const v = putScene(p, { ...s, steps: [{ t: 'squad', a: { ...s.steps[0].a, hide: false } }] }); assert.ok(M.every(o => v.objs.find(x => x.id === o.id)!.d.start === 'begin'))
})
test('another order to a hidden group brings it first, but only once', () => {
  const { p, z, M } = make(), s = newScene(p, 'E'), hid = { ...p, objs: p.objs.map(o => M.some(q => q.id === o.id) ? { ...o, d: { ...o.d, start: 'event' } } : o) }; s.when = whenOf(z)!; s.steps = [{ t: 'attack', a: { u: '#ev' } }, { t: 'follow', a: { u: '#ev' } }]
  assert.deepEqual(putScene(hid, s).events[0].acts.map(a => a.t), ['spawn', 'until', 'attack', 'follow'])
})
test('the house a man stands in is found, also when it is turned', () => { const { p, h } = make(); assert.equal(homeAt(p, [100, 0, 0]), h.id); assert.equal(homeAt(p, [0, 200, 136]), h.id); assert.equal(homeAt(p, [200, 0, 0]), '') })
