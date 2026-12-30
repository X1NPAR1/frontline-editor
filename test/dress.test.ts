import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { dress, mend } from '../src/core/dress.ts'
import { Brush, box } from '../src/core/mapfile.ts'
const W = 'normandy/walls/stone@test', C = 'common/caulk'
/** a wall that is drawn on one side only, as in the maps of the game */
const oneSided = () => { const b = box(-100, -4, 0, 100, 4, 128, C); const i = b.planes().findIndex(([n]) => n[1] < -.9); b.faces[i].sh = W; return b }
const drawn = (b: Brush, k: number, s: number) => b.faces[b.planes().findIndex(([n]) => n[k] * s > .9)].sh
test('the back of a wall that can be seen gets a texture', () => { const b = oneSided(), out = [b]; dress(out, () => [256, 256]); assert.equal(drawn(out[0], 1, -1), W); assert.notEqual(drawn(out[0], 1, 1), C) })
test('pieces of a neighbour go, missing walls come', () => {
  const a = box(0, 0, 0, 10, 10, 50, W), b = box(200, 0, 0, 210, 10, 50, W), l = mend([a, b], { drop: [[150, -20, -10, 260, 40, 90]], wall: [[-50, 0, 0, 50, 8, 100, 45]] })
  assert.equal(l.length, 2); assert.equal(l[0], a); const x = (l[1] as Brush).verts().map(v => v[0]); assert.ok(Math.max(...x) < 40 && Math.min(...x) > -45)
})
test('buildings that are no longer offered stay in the list for older maps', () => { const L = JSON.parse(fs.readFileSync(new URL('../catalog/buildings.json', import.meta.url), 'utf8')); assert.equal(L.length, 193); assert.equal(new Set(L.map((d: any) => d.id)).size, 193); assert.equal(L.filter((d: any) => d.old).length, 73) })
test('a narrow strip that stands out beside the next wall is covered too', () => {
  const a = box(0, 0, 0, 8, 400, 128, C), b = box(8, 8, 0, 300, 400, 128, C), f = (q: Brush, k: number, z: number) => q.faces[q.planes().findIndex(([n]) => n[k] * z > .9)]; f(a, 1, -1).sh = W; f(b, 1, -1).sh = W
  dress([a, b], () => [256, 256]); assert.notEqual(f(a, 0, 1).sh, C)
})
