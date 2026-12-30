import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { onEdge } from '../src/core/step.ts'
import { STARTS } from '../src/core/planedit.ts'
import { roomZone, storeyZone } from '../src/core/roomzone.ts'
import { zOf } from '../src/core/storey.ts'
test('a zone fits the room that was clicked, in a turned house and upstairs', () => {
  for (const yaw of [0, 90, 210]) { const p = newProject('x'), h = newObj(p, 'house', [500, -300, 0], yaw, structuredClone(STARTS.find(q => q.id === 'raid')!.d)), a = yaw * Math.PI / 180, at = (x: number, y: number, z: number) => [500 + x * Math.cos(a) - y * Math.sin(a), -300 + x * Math.sin(a) + y * Math.cos(a), z]
    const k = roomZone(p, h, at(-200, 0, 4))!, u = roomZone(p, h, at(0, -80, zOf(h, 1) + 4))!; assert.deepEqual([k.d.w, k.d.l, k.yaw], [664, 280, yaw]); assert.ok(k.p[2] < 8 && k.p[2] + k.d.h < zOf(h, 1)); assert.equal(u.d.w, 200); assert.ok(Math.abs(u.p[2] - zOf(h, 1) - 2) < .1); const c = at(0, -64, 0); assert.ok(Math.hypot(k.p[0] - c[0], k.p[1] - c[1]) < 1)
    assert.equal(roomZone(p, h, at(900, 0, 0)), null); const s = storeyZone(p, h, 1); assert.equal(s.d.w, 664); assert.notEqual(k.id, u.id) }
})
test('in the raid house nobody takes cover in a railing or in the edge of a raised floor', () => {
  const o = newObj(newProject('x'), 'house', [0, 0, 0], 0, structuredClone(STARTS.find(q => q.id === 'raid')!.d)), items = o.d.plan.floors[0].items, C = buildHouse(o).covers.filter(c => !c.out && c.o[2] < 20)
  assert.ok(C.length > 4); for (const c of C) assert.ok(!onEdge(items, c.o[0], c.o[1]), JSON.stringify(c)); assert.ok(onEdge(items, 82, 58)); assert.ok(!onEdge(items, 0, 0))
})
