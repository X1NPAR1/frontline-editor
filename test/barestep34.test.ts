import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import * as E from '../src/core/planedit.ts'
import { stairZone } from '../src/core/planedit.ts'
import { deckAt, platParts, railRuns } from '../src/core/step.ts'

test('the steps of a raised floor can be taken away, then its front is an edge like the others', () => {
  for (const yaw of [0, 90, 180, 270]) {
    const i = { id: 1, m: '#rail', x: 0, y: 0, z: 0, yaw, w: 224, l: 176, h: 36 } as any, no = { ...i, st: false }, A = platParts(i), B = platParts(no)
    assert.ok(A.rows.length > 2 && A.slopes.length === 1); assert.equal(B.rows.length, 1); assert.equal(B.slopes.length, 0); assert.equal(B.sides.length, 4)
    const long = (q: any) => railRuns(q, [q], () => false).reduce((s, r) => s + Math.max(r[2] - r[0], r[3] - r[1]), 0)
    assert.ok(Math.abs(long(no) - 2 * (224 + 176)) < 24, String(long(no))); assert.equal(deckAt([no], 0, 0), 36)
  }
  const low = { id: 1, m: '#step', x: 0, y: 0, z: 0, yaw: 0, st: false } as any; assert.equal(platParts(low).sides.length, 0)
})
test('a barricade may stand before the stairs or a door: one is told, not stopped', () => {
  const o = newObj(newProject('t'), 'house', [0, 0, 0], 0, { w: 480, l: 400, fl: 2, stairs: true, rooms: 0, use: 'empty' }); Object.assign(o, E.withPlan(o, E.fullPlan(o))); const z = stairZone(o, 0)!, i: any = { id: 99, m: 'crate_misc1', x: (z[0] + z[2]) / 2, y: (z[1] + z[3]) / 2, z: 0, yaw: 0 }
  assert.match(E.itemClash(o, 0, i)![1], /stairs/); assert.equal(E.itemClash(o, 0, i, true), null)
})
