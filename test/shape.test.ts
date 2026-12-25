import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { leftOut, resizeGround, roadOutline, takeOutline } from '../src/core/shape.ts'
import { Ground, edgeOf, inLine, linePts } from '../src/core/world.ts'
const town = () => { const p = newProject('s', 65); p.objs = []; for (const [at, pts] of [[[-2500, -2500, 0], [[0, 0], [0, 2500], [2500, 2500], [2500, 5000]]]] as any) p.objs.push(newObj(p, 'road', at, 0, { line: 'dirtroad', w: 220, bend: 60, pts })); p.objs.push(newObj(p, 'player', [-2500, -2300, 0], 0, {})); return p }
test('the outline goes round the roads and leaves the empty corners out', () => {
  const p = town(), L = roadOutline(p)!; assert.ok(L.length > 6); for (const q of linePts(p.objs[0])) assert.ok(inLine(q[0], q[1], L), 'road outside at ' + q); assert.ok(!inLine(-2400, 2400, L)); assert.ok(!inLine(2400, -2400, L)); assert.equal(leftOut(p, L).length, 0)
})
test('the ground behind the outline is gone, inside it is whole', () => {
  const p = town(), r = takeOutline(p, roadOutline(p)!, 60), g = new Ground(r.p); assert.ok(edgeOf(r.p)?.d.trim); assert.equal(r.p.objs.filter(o => o.t === 'edge').length, 1); assert.ok(!g.gone(-2500, -2300)); assert.ok(!g.gone(0, 0)); assert.ok(g.gone(-3900, 3900)); assert.equal(p.objs.some(o => o.t === 'edge'), false)
})
test('a line drawn by hand is taken as it is and tells what is outside', () => { const p = town(), L: [number, number][] = [[-900, -900], [900, -900], [900, 900], [-900, 900]]; assert.ok(leftOut(p, L).length > 0); assert.ok(edgeOf(takeOutline(p, L, 0).p)!.d.pts.length >= 4) })
test('another size keeps the hills where they were', () => { const p = town(), n = p.terrain.n, c = (n * n - 1) / 2; p.terrain.h[c] = 200; const q = resizeGround(p, 97); assert.equal(q.terrain.n, 97); assert.equal(q.terrain.h[(97 * 97 - 1) / 2], 200) })
