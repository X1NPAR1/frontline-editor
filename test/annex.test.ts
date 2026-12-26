import test from 'node:test'
import assert from 'node:assert/strict'
import { WALL_T, FLOOR_H, buildHouse, units } from '../src/core/house.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
// an extension at the front or the back once stopped a wall's thickness short of the house: one could look through
test('the walls of an extension reach the house on every side and storey', () => {
  for (const side of [0, 1, 2, 3]) for (const fl of [1, 2, 3]) for (const off of [0, 60]) {
    const o = newObj(newProject('x'), 'house', [0, 0, 0], 0, { w: 1072, l: 784, fl: 2, roof: 'gable', annex: { side, w: 176, l: 144, fl, roof: 'hip', off } }), B = buildHouse(o, false).prims.map(b => b.planes()), solid = (p: number[]) => B.some(P => P.every(([n, d]) => p[0] * n[0] + p[1] * n[1] + p[2] * n[2] - d < .01)), u = units(o)[1]
    for (let f = 0; f < Math.min(fl, 2); f++) for (const e of [-1, 1]) for (let g = -WALL_T + 1; g < WALL_T + 4; g += 2) {
      const z = f * FLOOR_H + 118, out = [1, 1, -1, -1][side === 1 ? 0 : side === 2 ? 1 : side === 3 ? 2 : 3], p = side % 2 ? [out * (o.d.w / 2 + g), u.y + e * (u.l / 2 - WALL_T / 2), z] : [u.x + e * (u.w / 2 - WALL_T / 2), out * (o.d.l / 2 + g), z]
      assert.ok(solid(p), `side ${side} storeys ${fl} offset ${off} floor ${f} at ${p}`)
    }
  }
})
test('an extension has no hole in a floor or towards the roof of the house', () => {
  for (const side of [0, 1, 2, 3]) for (const roof of ['hip', 'gable', 'shed']) {
    const o = newObj(newProject('x'), 'house', [0, 0, 0], 0, { w: 1072, l: 784, fl: 2, roof: 'gable', annex: { side, w: 176, l: 176, fl: 3, roof } }), B = buildHouse(o, false).prims.map(b => b.planes()), solid = (p: number[]) => B.some(P => P.every(([n, d]) => p[0] * n[0] + p[1] * n[1] + p[2] * n[2] - d < .01)), u = units(o)[1], out = side === 1 || side === 2 ? 1 : -1
    // from the middle of the room up to the wall of the house, along the whole room
    for (const f of [1, 2]) for (let a = -70; a <= 70; a += 10) for (let g = -4; g < 80; g += 4) { const v = out * ((side % 2 ? o.d.w : o.d.l) / 2 + g), p = side % 2 ? [v, a, f * FLOOR_H - 3] : [a, v, f * FLOOR_H - 3]; assert.ok(solid(p), `floor ${f} side ${side} ${p}`) }
    for (let a = -80; a <= 80; a += 10) for (const z of [20, 70, 120]) { const v = out * ((side % 2 ? o.d.w : o.d.l) / 2 + 6), p = side % 2 ? [v, a + u.y, 2 * FLOOR_H + z] : [a + u.x, v, 2 * FLOOR_H + z]; assert.ok(solid(p), `wall side ${side} ${roof} ${p}`) }
  }
})
