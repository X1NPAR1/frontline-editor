import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Patch, type PVert } from '../src/core/mapfile.ts'
import { seenGround } from '../src/core/groundcut.ts'
const net = (a: (i: number, j: number) => number) => new Patch('g', Array.from({ length: 9 }, (_, i) => Array.from({ length: 9 }, (_, j) => [i * 128, j * 128, i * j, i / 2, -j / 2, 255, 255, 255, a(i, j)] as PVert)))
const cells = (P: Patch[]) => P.flatMap(q => q.rows.slice(1).flatMap((r, i) => r.slice(1).map((v, j) => [q.rows[i][j], q.rows[i + 1][j], q.rows[i][j + 1], v].map(x => x.join()).join('|')))).sort()
test('the ground itself stays whole', () => { const q = net(() => 255); assert.deepEqual(seenGround([q]), [q]) })
test('a layer nobody sees is not laid', () => assert.equal(seenGround([net(() => 0), net(() => 4)]).length, 0))
test('of a layer exactly the squares with paint stay, unchanged', () => {
  const q = net((i, j) => Math.hypot(i - 2, j - 5) < 2.5 ? 200 : 0), all = cells([q]), want = all.filter(c => c.split('|').some(v => +v.split(',')[8] > 4)), got = cells(seenGround([q])); assert.ok(want.length > 5 && want.length < all.length); assert.deepEqual(got, want)
})
test('fainter paint can be left out when a map is too full', () => { const q = net(i => i * 30); assert.ok(cells(seenGround([q], 60)).length < cells(seenGround([q])).length) })
