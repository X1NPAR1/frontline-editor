import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { mountFor, wallRest } from '../src/core/gunrest.ts'
import { inward, wayHolds, wayTurn } from '../src/core/doorside.ts'
import { insideOf, listDoors, openTurn, putUp, putWay } from '../src/core/doors.ts'
import { buildHouse } from '../src/core/house.ts'
import { solids } from '../src/core/swing.ts'
import { setTag, squad, squads } from '../src/core/quick.ts'
import { holdBack } from '../src/core/waits.ts'
import { Brush } from '../src/core/mapfile.ts'

test('the gunner stands, crouches or lies by the height of what the gun rests on', () => {
  assert.deepEqual([0, 14, 38, 43].map(mountFor), ['prone', 'duck', 'stand', 'stand'])
})
test('a gun near sandbags goes to their middle and looks across them, to the side it already looked to', () => {
  const p = newProject('t', 33), w = newObj(p, 'wall', [0, 0, 0], 0, { line: 'sandbag', pts: [[0, 0], [200, 0]] })
  const a = wallRest(w, 80, -30, 80)!, b = wallRest(w, 80, -30, 260)!; assert.equal(a.d, 30); assert.deepEqual(a.p, [80, 0]); assert.equal(a.yaw, 90); assert.equal(b.yaw, 270)
  assert.equal(wallRest(newObj(p, 'wall', [0, 0, 0], 0, { line: 'chain', pts: [[0, 0], [200, 0]] }), 80, 0, 90), null)
})
test('into the house and out of it are opposite sides, for every door of a house', () => {
  const p = newProject('t', 33), o = newObj(p, 'house', [0, 0, 0], 0, { dkind: 'open' }); p.objs.push(o); const h = buildHouse(o), outer = h.doors.filter(d => insideOf(o, d)); assert.ok(outer.length)
  for (const d of outer) { const inn = insideOf(o, d)!, i = wayTurn('in', d.leaf, inn), a = (d.leaf + i * 90) * Math.PI / 180; assert.ok(Math.cos(a) * inn[0] + Math.sin(a) * inn[1] > .9); assert.equal(wayTurn('out', d.leaf, inn), -i) }
  assert.ok(listDoors(o).some(d => d.outer))
})
test('a door set to open outwards stands outside, unless there is no room', () => {
  let p = newProject('t', 33); const o = newObj(p, 'house', [0, 0, 0], 0, { dkind: 'open' }); p.objs.push(o)
  const d = buildHouse(o).doors.find(q => insideOf(o, q))!, k = d.key.replace(/[lr]$/, ''), S = () => solids(buildHouse(p.objs[0]).prims.filter((b): b is Brush => b instanceof Brush)), inn = insideOf(o, d)!
  assert.equal(openTurn(p.objs[0], d, S), 0); p = putUp(p, o.id, k, true)
  for (const way of ['in', 'out'] as const) { p = putWay(p, o.id, k, way); const t = openTurn(p.objs[0], d, S), a = (d.leaf + Math.sign(t) * 90) * Math.PI / 180; assert.equal(Math.cos(a) * inn[0] + Math.sin(a) * inn[1] > 0, way === 'in') }
  assert.equal(wayHolds(1, 10, 95), false); assert.equal(wayHolds(1, 95, 95), true); assert.equal(wayHolds(0, 95, 95), false)
})
test('the leaves of a gate and a door by itself keep their side when they are turned', () => {
  assert.equal(wayTurn('in', 0, null), 1); assert.equal(wayTurn('in', 180, null), -1); assert.equal(inward([0, 0], 0, [-200, -200, 200, 200], 24), null)
})
test('the gunner of a machine gun belongs to a group like a soldier', () => {
  let p = newProject('t', 33); const m = newObj(p, 'mg', [0, 0, 0], 0, {}), s = newObj(p, 'soldier', [90, 0, 0], 0, {}), e = newObj(p, 'mg', [0, 90, 0], 0, { manned: false }); p.objs.push(m, s, e); p = setTag(p, [m.id, s.id], 'ev')
  assert.equal(squad(p, '#ev').length, 2); assert.equal(squads(p)[0].men, 2); assert.equal(squad(p, e.id).length, 0)
  p.events.push({ id: 'e1', name: '', x: 0, y: 0, enabled: true, on: { t: 'start', a: {} }, conds: [], acts: [{ id: 'a1', t: 'spawn', a: { u: '#ev' } }] } as any)
  assert.deepEqual(holdBack(p).objs.slice(0, 2).map(o => o.d.start), ['event', 'event'])
})
