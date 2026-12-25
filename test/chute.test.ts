import test from 'node:test'
import assert from 'node:assert/strict'
import { jumpPlan, ownSpots, sharesPlane } from '../src/core/chute.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
const flat = () => 0
test('the plane flies over the landing place and past the chosen points', () => {
  const p = newProject(), a = newObj(p, 'point', [-3000, 2000, 0], 0), b = newObj(p, 'point', [3000, -500, 0], 0), o = newObj(p, 'soldier', [500, 300, 0], 90, { count: 6, chute: true, cfrom: a.id, cto: b.id, ch: 1600 }); p.objs.push(a, b, o)
  const j = jumpPlan(o, p, flat, 9000), near = (x: number, y: number) => Math.min(...j.path.map(q => Math.hypot(q[0] - x, q[1] - y)))
  assert.ok(near(-3000, 2000) < 1 && near(3000, -500) < 1); assert.ok(near(j.mid[0], j.mid[1]) < 1); assert.equal(j.mid[2], 1600); assert.equal(j.land.length, 6); assert.ok(j.land.every(l => Math.hypot(l[0] - 500, l[1] - 300) <= 350)); assert.ok(Math.abs(Math.abs(j.path[0][0]) - 9000) < 1 || Math.abs(Math.abs(j.path[0][1]) - 9000) < 1)
  // always forward
  for (let i = 1; i < j.path.length; i++) assert.ok((j.path[i][0] - j.path[i - 1][0]) * j.dir[0] + (j.path[i][1] - j.path[i - 1][1]) * j.dir[1] > 0, String(i))
})
test('without points it comes from behind; the player starts on the way of the plane', () => {
  const p = newProject(), o = newObj(p, 'player', [0, 0, 0], 90, { chute: true }); p.objs.push(o); const j = jumpPlan(o, p, flat, 8000); assert.equal(Math.round(j.yaw), 90); assert.equal(j.land.length, 1); assert.deepEqual(j.path[j.cut].map(q => Math.round(q) + 0), [0, -500, 1600]); assert.ok(j.fall >= 5.5)
  const s = newObj(p, 'soldier', [0, 0, 0], 0, { chute: true, start: 'begin' }); assert.ok(sharesPlane(s, o)); assert.ok(!sharesPlane({ ...s, d: { ...s.d, start: 'event' } }, o))
})
test('chosen landing places are used in turn and hills are flown over', () => {
  const p = newProject(), L = [[0, 0], [1000, 0]].map(q => newObj(p, 'point', [q[0], q[1], 0], 0)), o = newObj(p, 'soldier', [0, 500, 0], 0, { count: 3, chute: true, cland: L.map(q => q.id) }); p.objs.push(...L, o); const j = jumpPlan(o, p, x => x > 2000 ? 1900 : 0)
  assert.deepEqual(j.land.slice(0, 2).map(l => [l[0], l[1]]), [[0, 0], [1000, 0]]); assert.ok(j.mid[2] >= 2400)
})
test('every man can get a landing place of his own without anything moving', () => { const p = newProject(), o = newObj(p, 'soldier', [500, 300, 0], 90, { count: 6, chute: true }); p.objs.push(o); const a = jumpPlan(o, p, flat).land, r = ownSpots(p, o.id, flat, 'x'), q = r.p.objs.find(x => x.id === o.id)!, b = jumpPlan(q, r.p, flat).land; assert.equal(new Set(r.ids).size, 6); a.forEach((l, i) => assert.ok(Math.hypot(l[0] - b[i][0], l[1] - b[i][1]) < 1)) })
