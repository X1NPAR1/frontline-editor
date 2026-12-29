import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { rimPoints, sqAt, sqPos } from '../src/core/groundcut.ts'
import { MOSTGROUND, loopSquares, resizeGround, strokeGround } from '../src/core/shape.ts'
import { Ground, terrainPatches } from '../src/core/world.ts'
const box = (a: number, b: number, c: number, d: number) => loopSquares([[a, b], [c, b], [c, d], [a, d]])
test('a loop gives the squares inside it', () => { assert.equal(box(0, 0, 640, 640).length, 100); assert.equal(loopSquares([[0, 0], [9, 9]]).length, 0) })
test('ground drawn outside a large map makes it grow there and nowhere else', () => {
  const p = newProject('t', 97); p.terrain.h[48 * 97 + 48] = 77; const q = strokeGround(p, undefined, box(6144, -640, 8192, 640)), T = q.terrain, g = new Ground(q)
  assert.ok(T.n > 97 && T.n <= MOSTGROUND && (T.n - 1) % 8 === 0); assert.equal(T.h[(T.n - 1) / 2 * T.n + (T.n - 1) / 2], 77)
  assert.equal(g.gone(7000, 0), false); assert.equal(g.gone(5000, 5000), false); assert.equal(g.gone(7000, 3000), true); assert.equal(g.gone(-7000, 0), true)
  const X = terrainPatches(q, g).flatMap(a => a.rows.flat()); assert.equal(Math.round(Math.max(...X.map(v => v[0]))), 8192); assert.equal(Math.round(Math.min(...X.map(v => v[0]))), -6144)
})
test('erasing and drawing again brings the ground back; the border follows', () => {
  const p = newProject('t', 65); p.objs.push(newObj(p, 'edge', [0, 0, 0], 0, { pts: rimPoints(p.terrain), bend: 0, closed: true, deco: 'both' })); const T = p.terrain, G = box(-4096, -4096, -2000, 4096).map(v => sqAt(T, v[0], v[1])), a = strokeGround(p, G, []), e = (q: typeof p) => q.objs.find(o => o.t === 'edge')!.d.pts as number[][]
  assert.ok(Math.min(...e(a).map(v => v[0])) > -2000); const b = strokeGround(a, undefined, []); assert.equal(b.terrain.gone, undefined); assert.deepEqual(e(b), e(p))
  const c = strokeGround(p, undefined, box(4096, -4096, 6000, 4096)); assert.ok(Math.max(...e(c).map(v => v[0])) > 4600, 'the border goes along with new ground'); assert.ok(Math.min(...e(c).map(v => v[0])) > -4096)
})
test('a map that ended behind its trees keeps its shape when ground is added', () => {
  const p = newProject('t', 65); p.objs.push(newObj(p, 'edge', [0, 0, 0], 0, { pts: [[-1200, -1200], [1200, -1200], [1200, 1200], [-1200, 1200]], bend: 0, closed: true, trim: true, deco: 'both' })); assert.equal(new Ground(p).gone(3000, 0), true)
  const q = strokeGround(p, undefined, box(1800, -900, 3400, 900)), g = new Ground(q); assert.equal(g.gone(3000, 0), false); assert.equal(g.gone(0, 3000), true); assert.equal(g.gone(0, 0), false); assert.equal(q.objs[0].d.trim, false)
})
test('the brush stops at the largest size; sizes between the three work', () => {
  const p = newProject('t', 97), q = strokeGround(p, undefined, box(6144, 0, 40000, 640)); assert.equal(q.terrain.n, MOSTGROUND); const [x] = sqPos(q.terrain, 0); assert.equal(x, -(MOSTGROUND - 1) * 64)
  for (const n of [57, 73, 105]) { const r = resizeGround(p, n); assert.equal(r.terrain.h.length, n * n) }
})
