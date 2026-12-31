import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apart } from '../src/core/tidy.ts'
test('of names that cover each other the more important one stays', () => {
  const t = (x: number, rank = 0) => ({ x, y: 0, w: 10, h: 2, rank })
  assert.deepEqual(apart([t(0), t(5, 3), t(40)]), [false, true, true]); assert.deepEqual(apart([t(0), { ...t(0), y: 9 }]), [true, true]); assert.deepEqual(apart([]), [])
})
