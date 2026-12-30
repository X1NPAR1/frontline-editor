import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { breachAll, cutBatches, holeShape, outlineBox, stonesAt, topUnder } from '../src/core/breach.ts'
import { Brush, box } from '../src/core/mapfile.ts'
import { toBatches } from '../src/core/tris.ts'
type V = [number, number, number]
const inside = (L: any[], p: V) => L.some(b => b instanceof Brush && b.planes().every(([n, d]) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] < d - .01))
const hole = (yaw: number, d: any = {}) => newObj(newProject('t'), 'brk', [0, 0, 0], yaw, { pre: true, pts: holeShape('rough', 112, 96), ...d })
test('a broken place goes through outer and inner walls of a house, less deep it only hollows the wall', () => {
  const h = newObj(newProject('t'), 'house', [0, 0, 0], 0, { w: 480, l: 400, fl: 1, rooms: 2, stairs: false }), L = buildHouse(h).prims, xs: V[] = []
  for (let x = -230; x < 230; x += 3) if (inside(L, [x, 100, 60]) && inside(L, [x, 60, 60])) xs.push([x, 100, 60]); const mid = xs.find(p => Math.abs(p[0]) < 180); assert.ok(mid, 'an inner wall')
  const cut = breachAll(L, hole(0), [mid![0] + 6, 80, 60]).prims; assert.ok(!inside(cut, [mid![0], 80, 60])); assert.ok(inside(cut, [mid![0], 180, 60]) || inside(cut, [mid![0], -180, 60]))
  const wall = [box(-14, -200, 0, 0, 200, 130, 'a/brick')]; const thin = breachAll(wall, hole(0, { depth: 8 }), [0, 0, 60]).prims; assert.ok(!inside(thin, [-3, 0, 60])); assert.ok(inside(thin, [-12, 0, 60]))
})
test('the picture of a building of the game gets the same hole as its brushes, with an inside', () => {
  const wall = [box(-14, -200, 0, 0, 200, 130, 'a/brick'), box(300, 0, 0, 310, 50, 50, 'a/far')], B = toBatches(wall), o = hole(0), C = cutBatches(B, o, [0, 0, 60])
  const area = (L: any[], x: number) => { let s = 0; for (const b of L) for (let i = 0; i < b.pos.length; i += 9) { const q = b.pos.slice(i, i + 9); if ([0, 3, 6].some(k => Math.abs(q[k] - x) > .1)) continue; s += Math.abs((q[4] - q[1]) * (q[8] - q[2]) - (q[5] - q[2]) * (q[7] - q[1])) / 2 } return s }
  const P = o.d.pts as [number, number][], want = Math.abs(P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - a[1] * b[0] }, 0) / 2)
  for (const x of [0, -14]) assert.ok(Math.abs(area(B, x) - area(C, x) - want) < want * .06, `${x}: ${area(B, x) - area(C, x)} ${want}`); assert.equal(C.find(b => b.sh === 'a/far'), B.find(b => b.sh === 'a/far'))
  for (const b of C) { assert.equal(b.pos.length, b.nrm.length); assert.equal(b.uv.length * 3, b.pos.length * 2); assert.ok(b.pos.every(Number.isFinite)) }
})
test('stones lie on the floor below the hole, and nowhere when that is far down', () => {
  const o = hole(0, { depth: 20 }), floor = [box(-200, -200, 130, 200, 200, 136, 'a/wood')], top = topUnder(floor), [, z0] = outlineBox(o.d.pts), at: V = [0, 0, 200], f = (x: number, y: number) => top(x, y, at[2] + z0 + 6)
  const S = stonesAt(o, at, f, 'a/brick'); assert.ok(S.length > 3); for (const b of S) { const z = b.verts().map(v => v[2]); assert.ok(Math.min(...z) > 133 && Math.max(...z) < 152) } assert.equal(stonesAt(o, [0, 0, 700], f, 'a/brick').length, 0)
})
