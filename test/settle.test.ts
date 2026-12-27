import { test } from 'node:test'
import assert from 'node:assert/strict'
import { settle, mend } from '../src/core/view.ts'
import type { V3 } from '../src/core/mapfile.ts'

// a row of sandbags: 30 thick, 38 high, across the way he looks
const hit = (x: number, y: number, z: number, r = 16, step = 18, high = 70) => x + r > -15 && x - r < 15 && Math.abs(y) < 80 + r && z + step < 38 && z + high > 0
const at = (x: number, cls = 'node_cover_crouch') => ({ cls, o: [x, 0, 0] as V3, yaw: 180 })

test('a cover point too near to the sandbags steps back until a man fits', () => {
  const q = settle(hit, at(20)); assert.ok(q.o[0] >= 31 && q.o[0] <= 36, String(q.o[0])); assert.ok(Math.abs(q.o[1]) < .01); assert.ok(!hit(...q.o, 15))
  assert.deepEqual(mend(hit, at(20), () => true).o, q.o)
})
test('one with enough room stays where it was put, and so does a mere path point', () => {
  assert.equal(settle(hit, at(34)).o[0], 34); assert.equal(settle(hit, at(20, 'node_pathnode')).o[0], 20)
})
