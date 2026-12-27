import test from 'node:test'
import assert from 'node:assert/strict'
import { drags, next, onEdge, order, squareOf } from '../src/ui/pick.ts'
import type { Hit } from '../src/ui/pick.ts'
const H = (id: string, t: string, d: number, c: Partial<Hit> = {}): Hit => ({ id, t, d, via: 'body', ...c }), top = (l: Hit[], o = {}) => order(l, o).pick[0]
test('the soldier in the house wins over its wall', () => { assert.equal(top([H('h', 'house', 100), H('s', 'soldier', 400, { host: 'h' })]), 's') })
test('a soldier far behind a house does not', () => { const r = order([H('h', 'house', 100), H('s', 'soldier', 900)]); assert.deepEqual(r, { pick: ['h'], rest: ['s'] }) })
test('nor does one in the next house', () => { assert.equal(top([H('h', 'house', 100), H('g', 'house', 500), H('s', 'soldier', 600, { host: 'g' })]), 'h') })
test('plants are only taken by their outline', () => { assert.equal(top([H('p', 'plants', 50), H('h', 'house', 100)]), 'h'); assert.equal(top([H('p', 'plants', 50)]), undefined); assert.equal(top([H('p', 'plants', 50, { via: 'edge' })]), 'p') })
test('a zone around everything never takes the click', () => { assert.equal(top([H('z', 'zone', 10), H('s', 'soldier', 300)]), 's'); assert.equal(top([H('z', 'zone', 10), H('r', 'road', 300)]), 'r') })
test('things that are seen come first: a crate before the man behind the wall, a man before the tree in front', () => { assert.equal(top([H('c', 'prop', 90), H('h', 'house', 100), H('s', 'soldier', 300, { host: 'h' })]), 'c'); assert.equal(top([H('t', 'prop', 90, { soft: true }), H('h', 'house', 100), H('s', 'soldier', 300, { host: 'h' })]), 's') })
test('furniture behind a wall waits for the second click', () => { assert.deepEqual(order([H('h', 'house', 100), H('c', 'prop', 300, { host: 'h' })]).pick, ['h', 'c']) })
test('locked things let the click through but stay in the menu', () => { assert.deepEqual(order([H('h', 'house', 100, { locked: true }), H('c', 'prop', 300)]), { pick: ['c'], rest: ['h'] }) })
test('inside a house only what stands in it can be clicked', () => { assert.deepEqual(order([H('h', 'house', 100), H('s', 'soldier', 300, { host: 'h' }), H('x', 'soldier', 90)], { inside: 'h' }).pick, ['s']) })
test('original maps: behind their walls only what is close', () => { assert.equal(top([H('s', 'ent', 500)], { wall: 300 }), 's'); assert.equal(top([H('s', 'ent', 900)], { wall: 300 }), undefined) })
test('clicking again goes round', () => { assert.equal(next(['a', 'b', 'c'], 'a'), 'b'); assert.equal(next(['a', 'b', 'c'], 'c'), 'a'); assert.equal(next(['a'], 'x'), 'a') })
test('only a selected small thing is dragged by its body', () => { const o = (t: string, c = {}): any => ({ id: 'a', t, d: {}, ...c }); assert.ok(drags(o('soldier'), ['a'])); assert.ok(!drags(o('soldier'), [])); for (const t of ['house', 'plants', 'road', 'zone', 'wall']) assert.ok(!drags(o(t), ['a']), t); assert.ok(drags(o('house'), ['a', 'b'])); assert.ok(!drags(o('soldier', { locked: true }), ['a'])) })
test('outline of an area', () => { assert.ok(onEdge(100, 0, 200, 100, false, 8)); assert.ok(!onEdge(0, 0, 200, 100, false, 8)); assert.ok(!onEdge(150, 0, 200, 100, false, 8)); assert.ok(onEdge(0, 50, 200, 100, true, 8)); assert.ok(!onEdge(20, 10, 200, 100, true, 8)) })
test('the squares of the map: letters to the east, numbers to the south', () => {
  assert.equal(squareOf(-4096, 4096, 4096), 'A1'); assert.equal(squareOf(0, 0, 4096), 'E5'); assert.equal(squareOf(4096, -4096, 4096), 'H8'); assert.equal(squareOf(4097, 0, 4096), '')
  assert.equal(squareOf(-32768 + 26 * 1024, 32768, 32768), 'AA1')
})
