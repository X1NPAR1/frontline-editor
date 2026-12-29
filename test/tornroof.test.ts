import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
const over = (o: ReturnType<typeof newObj>, z0: number) => { const B = buildHouse(o, false).prims.filter((b: any) => b.planes).map((b: any) => b.planes()); return (x: number, y: number) => { for (let z = z0; z < z0 + 420; z += 3) if (B.some((P: any[]) => P.every(([n, d]) => n[0] * x + n[1] * y + n[2] * z - d < -.01))) return true; return false } }
test('where the corner of a house is shot away its roof is gone too, whatever kind of roof it is', () => {
  for (const roof of ['parapet', 'flat', 'hip', 'shed']) for (const damage of [0, 1, 2, 3]) {
    const o = newObj(newProject('x'), 'house', [0, 0, 0], 0, { style: 'brick', w: 640, l: 416, fl: 2, roof, damage, seed: 4, chimney: false, rooms: 0, stairs: false, use: 'empty' }), f = over(o, 2 * 136 - 4)
    const near = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => f(a * 296, b * 186)), open = near.filter(v => !v).length
    assert.equal(open, damage ? 1 : 0, `${roof} ${damage}: ${near}`); assert.ok(f(33, 25), `${roof} ${damage}: the middle stays`)
  }
})
