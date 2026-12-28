import test from 'node:test'
import assert from 'node:assert/strict'
import { joins, straight, type Ledge, type Stand } from '../src/core/join.ts'
import { roomy, stem } from '../src/core/roomy.ts'
import { Patch } from '../src/core/mapfile.ts'
import type { V3 } from '../src/core/mapfile.ts'
// a wall along x = 0 with one doorway at y 60..110, floor 0
const wall: Stand = (x, y) => Math.abs(x) < 20 && !(y > 75 && y < 95) ? null : 0
const grid = (x0: number, x1: number): V3[] => { const o: V3[] = []; for (let x = x0; x <= x1; x += 100) for (let y = -200; y <= 0; y += 100) o.push([x, y, 0]); return o }
test('two yards with a doorway between them get points through it', () => {
  const P = [...grid(-260, -60), ...grid(60, 260)], add = joins(P, wall); assert.ok(add.length > 0 && add.length < 6, String(add.length))
  const all = [...P, ...add], seen = new Set([0]), q = [0]; while (q.length) { const i = q.pop()!; all.forEach((p, j) => { if (!seen.has(j) && Math.hypot(p[0] - all[i][0], p[1] - all[i][1]) < 150 && straight(wall, all[i], p)) { seen.add(j); q.push(j) } }) }
  assert.equal(seen.size, all.length)
})
test('no way, no points; one whole part needs none; the limit holds', () => {
  const shut: Stand = x => Math.abs(x) < 20 ? null : 0; assert.deepEqual(joins([...grid(-260, -60), ...grid(60, 260)], shut), [])
  assert.deepEqual(joins(grid(-260, 40), () => 0), []); assert.deepEqual(joins([...grid(-260, -60), ...grid(60, 260)], wall, 0), [])
})
test('he climbs a step but not a table', () => { const at = (h: number): Stand => x => x > 0 ? h : 0; assert.ok(straight(at(16), [-50, 0, 0], [50, 0, 16])); assert.ok(!straight(at(30), [-50, 0, 0], [50, 0, 30])) })
test('a path point leaves the bush, stands on a plank, and a cover keeps to its wall or goes', () => {
  assert.ok(stem('genericshrub') > stem('roundfullshrub')); assert.equal(stem('grasstuft'), 0)
  const n = (x: number, cls = 'node_pathnode') => ({ cls, o: [x, 0, 0] as V3, yaw: 0 }), none = () => false, C = roomy([{ p: [0, 0, 0], r: 21 }], [], none), q = C(n(5))!; assert.ok(Math.hypot(q.o[0], q.o[1]) >= 36); const far = n(80); assert.equal(C(far), far)
  assert.equal(C(n(5, 'node_cover_left')), null)
  const v = (x: number, y: number, z: number) => [x, y, z, 0, 0, 255, 255, 255, 255] as any, T = roomy([], [new Patch('a/wood', [[v(-40, -40, 20), v(40, -40, 20)], [v(-40, 40, 20), v(40, 40, 20)]])], none); assert.ok(T(n(0))!.o[2] >= 20); assert.equal(T(n(200))!.o[2], 0)
})
test('a sill too high to climb is found with its height and the way down', () => {
  const sill: Stand = x => x < 0 ? 27 : 0, P: V3[] = [...grid(-260, -60).map(p => [p[0], p[1], 27] as V3), ...grid(60, 260)], L: Ledge[] = []
  assert.deepEqual(joins(P, sill), []); joins(P, sill, 80, 3, 44, L); assert.equal(L.length, 1); assert.equal(Math.round(L[0].h), 27); assert.ok(L[0].dir[0] > .9); assert.equal(L[0].top[2], 27)
})
