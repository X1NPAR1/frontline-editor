import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { rimPoints, sqAt, sqPos } from '../src/core/groundcut.ts'
import { MOSTGROUND, loopSquares, resizeGround, strokeGround } from '../src/core/shape.ts'
import { Ground, edgeModels, inLine, terrainPatches } from '../src/core/world.ts'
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
test('the border goes round a strip that was drawn beside the field, and trees stand along it', () => {
  const p = newProject('t', 97), way: [number, number][] = [[-5900, 3000], [-7600, 2600], [-8700, 1200], [-8900, -900], [-10600, -1500], [-11400, 300]], on = new Map<string, [number, number]>()
  for (const half of [260, 420, 640]) {
    on.clear(); for (let i = 0; i + 1 < way.length; i++) for (let t = 0; t <= 1; t += .02) { const x = way[i][0] + (way[i + 1][0] - way[i][0]) * t, y = way[i][1] + (way[i + 1][1] - way[i][1]) * t; for (let a = -half; a <= half; a += 64) for (let b = -half; b <= half; b += 64) if (Math.hypot(a, b) <= half) { const X = Math.floor((x + a) / 64) * 64 + 32, Y = Math.floor((y + b) / 64) * 64 + 32; on.set(X + ',' + Y, [X, Y]) } }
    const q = strokeGround(p, undefined, [...on.values()]), P = rimPoints(q.terrain), L = [...P, P[0]], g = new Ground(q)
    for (const [x, y] of [[0, 0], ...way.slice(1, -1), [-6000, 2980]]) assert.ok(inLine(x, y, L), `${half}: ${x} ${y} is inside`)
    assert.ok(P.length <= 110); for (let i = 0; i + 1 < L.length; i++) for (let t = 0; t <= 1; t += .1) assert.ok(!g.gone(L[i][0] + (L[i + 1][0] - L[i][0]) * t, L[i][1] + (L[i + 1][1] - L[i][1]) * t), `${half}: the line runs over nothing`)
    const e = newObj(q, 'edge', [0, 0, 0], 0, { pts: P, bend: 0, closed: true, deco: 'both', thick: 'full', cards: ['hedge', 'leafy'] }), M = edgeModels(e, g).filter(v => v.p[0] < -7000); assert.ok(M.length > 60, `${half}: ${M.length} plants`); assert.ok(M.some(v => /tree/.test(v.model)))
    const old = rimPoints(q.terrain, true); assert.ok(!inLine(-8700, 1200, [...old, old[0]]))
  }
})
