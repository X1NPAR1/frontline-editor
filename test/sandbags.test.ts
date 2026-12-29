import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fill, sandbags } from '../src/core/sandbags.ts'
type XY = [number, number]
const count = (L: { model: string }[], m: string) => L.filter(q => q.model === 'sandbags_' + m).length
/** half length of a piece along its own line */
const HALF: Record<string, number> = { long: 95, short: 45, end01: 28, end02: 28 }
test('a straight line gets long and short pieces and an end on both sides, without a gap', () => {
  for (const l of [40, 90, 150, 220, 300, 431, 777, 1500]) {
    const L = sandbags([[0, 0], [l, 0]]), iv = L.map(q => { const h = HALF[q.model.slice(9)]; assert.ok(h, q.model); return [q.x - h, q.x + h] }).sort((a, b) => a[0] - b[0]); let e = 12
    for (const [a, b] of iv) { assert.ok(a <= e, `gap at ${e} of ${l}`); e = Math.max(e, b) } assert.ok(e > l - 12 && e < l + 25, `${l}: ends at ${e}`)
    if (l > 204) assert.ok(count(L, 'end01') === 1 && count(L, 'end02') === 1)
  }
  assert.deepEqual(fill(178), { long: 1, short: 0 }); assert.deepEqual(fill(78), { long: 0, short: 1 })
})
test('a corner gets the corner piece, its arms along both sides', () => {
  for (const [P, bx, by] of [[[[0, 0], [400, 0], [400, 400]], -1, 1], [[[0, 0], [400, 0], [400, -400]], -1, -1], [[[0, 0], [-400, 0], [-400, 400]], 1, 1]] as [XY[], number, number][]) {
    const c = sandbags(P).find(q => q.model === 'sandbags_corner')!; assert.ok(c); assert.ok((c.x - P[1][0]) * bx > 15 && (c.y - P[1][1]) * by > 15)
    // its own corner lies on the point of the line
    const r = c.yaw * Math.PI / 180, x = c.x - 23 * Math.cos(r) + 21 * Math.sin(r), y = c.y - 23 * Math.sin(r) - 21 * Math.cos(r); assert.ok(Math.hypot(x - P[1][0], y - P[1][1]) < 1)
  }
  const S: XY[] = [[0, 0], [500, 0], [500, 500], [0, 500], [0, 0]], L = sandbags(S, true); assert.equal(count(L, 'corner'), 4); assert.equal(count(L, 'end01') + count(L, 'end02'), 0)
})
test('a round pit is made of the bowed piece, a wide bend of short ones', () => {
  const arc = (r: number, a: number, b: number): XY[] => Array.from({ length: 40 }, (_, i) => { const t = a + (b - a) * i / 39; return [Math.cos(t) * r, Math.sin(t) * r] })
  for (const [a, b] of [[0, 4], [4, 0]]) { const L = sandbags(arc(90, a, b)).filter(q => q.model === 'sandbags_curved'); assert.ok(L.length >= 1); for (const q of L) { const r = q.yaw * Math.PI / 180; assert.ok(q.x * Math.cos(r) + q.y * Math.sin(r) > 0, 'bows outward'); assert.ok(Math.abs(Math.hypot(q.x + Math.cos(r) * 25, q.y + Math.sin(r) * 25) - 90) < 14) } }
  const W = sandbags(arc(600, 0, 2)); assert.equal(count(W, 'curved'), 0); assert.ok(W.length > 6)
})
