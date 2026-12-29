import { test } from 'node:test'
import assert from 'node:assert/strict'
import { STEP, baseNet } from '../src/core/basenet.ts'
import { heightOn, underTri } from '../src/core/softfloor.ts'
import type { V3 } from '../src/core/mapfile.ts'
/** a flat field, a wall along x = 0 */
const field = { floor: (x: number, y: number, z: number) => Math.abs(x) < 900 && Math.abs(y) < 900 && z >= 0 ? 0 : null, hit: (x: number) => Math.abs(x) < 20 }
test('a yard without ways gets its own, and only on the side one can reach', () => {
  const r = baseNet(field, [[400, 0, 0]], [[-300, 0, 0]], 700); assert.ok(r.add.length > 60); assert.ok(r.add.every(o => o[0] > 20)); assert.equal(r.alone.length, 1)
  for (const o of r.add) assert.ok(r.add.some(q => q !== o && Math.hypot(q[0] - o[0], q[1] - o[1]) < STEP * 1.5))
})
test('ways of the game close by are left alone, further ones are joined with few points', () => {
  assert.equal(baseNet(field, [[400, 0, 0]], [[480, 0, 0]], 700).add.length, 0)
  const r = baseNet(field, [[200, 0, 0]], [[830, 0, 0]], 700); assert.equal(r.alone.length, 0); assert.ok(r.add.length >= 5 && r.add.length < 20, String(r.add.length)); assert.ok(baseNet(field, [[400, 0, 0]], [], 40).add.length <= 40)
})
test('a solid piece lies right below painted ground, whichever way round it was drawn', () => {
  for (const t of [[[0, 0, 4], [100, 0, 4], [0, 100, 12]], [[0, 0, 4], [0, 100, 12], [100, 0, 4]]] as [V3, V3, V3][]) {
    const b = underTri(t), z = heightOn(t, 20, 20)!; assert.ok(Math.abs(z - 5.6) < .01); const In = (h: number) => b.planes().every(([n, d]) => n[0] * 20 + n[1] * 20 + n[2] * h <= d + .01); assert.ok(In(z - .1)); assert.ok(!In(z + .2)); assert.ok(b.faces.every(f => f.sh === 'common/caulk'))
  }
})
