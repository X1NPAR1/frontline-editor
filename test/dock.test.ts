import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { dockNodes, dockPrims, dockUnder, flightsOf, lifted } from '../src/core/dock.ts'
import { besides, closeSquare, squared } from '../src/core/straight.ts'
import { groundLight, lampLight, nearLamps } from '../src/core/lightsum.ts'
import '../src/core/house.ts'
import { houseDoors } from '../src/core/world.ts'
const dock = (d: Record<string, any>) => newObj(newProject('t', 41), 'block', [0, 0, 0], 0, { shape: 'dock', w: 320, l: 120, h: 56, ...d })
const top = (o: any, x: number, y: number, clip = false) => Math.max(-1e9, ...dockPrims(o).filter(b => b.faces.some(f => f.sh === 'common/clip') === clip).filter(b => b.planes().every(([n, d]) => n[0] * x + n[1] * y - (n[2] ? 1e9 : 0) * 0 <= d + 1e9 * Math.abs(n[2]))).map(b => Math.max(...b.verts().map(v => v[2]))))
test('steps lead up to the floor, none higher than a man climbs', () => {
  for (const h of [24, 40, 56, 64, 200]) for (const stside of ['f', 'l', 'r', 'b', 'frbl']) for (const stpos of ['a', 'm', 'b']) { const o = dock({ h, stside, stpos }); for (const f of flightsOf(o.d)) { let was = h; for (let k = 5; k < f.run + 20; k += 10) { const z = Math.max(0, top(o, f.e[0] + f.o[0] * k, f.e[1] + f.o[1] * k)); assert.ok(was - z <= 9 && z <= was, `${h} ${stside} ${k}: ${was} ${z}`); was = z } assert.equal(was, 0) } }
})
test('a flight stays within its side, and there may be none', () => {
  for (const stpos of ['a', 'm', 'b']) { const f = flightsOf(dock({ stside: 'r', stpos, stw: 400 }).d)[0]; assert.ok(Math.abs(f.at) + f.w / 2 + 8 <= 60.01) } assert.equal(flightsOf(dock({ stside: 'none' }).d).length, 0)
  const N = dockNodes(dock({ stside: 'lr' }).d); assert.equal(N.filter(n => n.low).length, 2); assert.ok(N.filter(n => !n.way).every(n => n.o[2] === 56 && Math.abs(n.o[0]) < 160 && Math.abs(n.o[1]) < 60))
})
test('a house goes up with all that stands in it, with room before its door', () => {
  const p = newProject('t', 65), h = newObj(p, 'house', [600, 300, 0], 90, { w: 384, l: 288, fl: 2 }), man = newObj(p, 'soldier', [600, 300, 0], 0), out = newObj(p, 'soldier', [1600, 300, 0], 0), U = dockUnder(h, null, null)
  assert.ok(U.d.w >= 300 && U.d.l >= 288 + 128); const L = lifted([h, man, out], h, null, 56); assert.deepEqual(L.map(o => o.p[2]), [56, 56, 0])
})
test('every way out of the house has floor before it', () => {
  const p = newProject('t', 65), h = newObj(p, 'house', [0, 0, 0], 0, { w: 384, l: 288, fl: 2 }), U = dockUnder(h, null, null), a = -U.yaw * Math.PI / 180
  for (const q of houseDoors.at(h)) { const x = q[0] - U.p[0], y = q[1] - U.p[1], u = x * Math.cos(a) - y * Math.sin(a), v = x * Math.sin(a) + y * Math.cos(a); assert.ok(Math.min(U.d.w / 2 - Math.abs(u), 1e9) >= 60 || U.d.l / 2 - Math.abs(v) >= 60, `${q}`) }
})
test('drawn lines go square', () => {
  assert.deepEqual(squared([[0, 0]], [500, 40]), [500, 0]); assert.deepEqual(squared([[0, 0], [500, 0]], [520, -300]), [500, -300])
  // a line that already runs askew keeps its own direction
  const q = squared([[0, 0], [100, 100]], [300, 290]); assert.ok(Math.abs(q[0] - q[1]) < .2 && q[0] > 280); assert.deepEqual(closeSquare([[0, 0], [300, 0], [300, 200], [20, 200]]), [[0, 0], [300, 0], [300, 200], [0, 200]])
  assert.deepEqual(besides([98, 305], [[100, 0], [500, 300]], 20), [100, 300]); assert.deepEqual(besides([60, 350], [[100, 0], undefined], 20), [60, 350])
})
test('light adds up as in the game', () => {
  const e = { sun: 1.3, amb: .1, sunpitch: 45 }; assert.ok(groundLight(e) > groundLight(e, false) && groundLight(e, false) > groundLight(e, false, .2)); assert.ok(lampLight(200, 50) > lampLight(200, 200) && lampLight(4000, 1) < 1)
  const L = [{ id: 'a', p: [0, 0, 0], power: 100 }, { id: 'b', p: [900, 0, 0], power: 100 }, { id: 'c', p: [50, 0, 0], power: 0 }]; assert.deepEqual(nearLamps(L, [0, 0, 0], 2).map(q => q.id), ['a', 'b']); assert.equal(nearLamps(L, [0, 0, 0], 1, ['b'])[0].id, 'b')
})
