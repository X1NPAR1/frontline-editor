import assert from 'node:assert/strict'
import { test } from 'node:test'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { leanOn } from '../src/core/earth.ts'
import { Ground, houseDoors, terrainPatches, wallBrushes } from '../src/core/world.ts'
import type { Project } from '../src/core/schema.ts'

/** a hill 140 high to the north of y = 230 */
const hill = (y0 = 230) => { const p = newProject(), T = p.terrain, H = (T.n - 1) * T.cell / 2; for (let j = 0; j < T.n; j++) for (let i = 0; i < T.n; i++) if (j * T.cell - H > y0 && Math.abs(i * T.cell - H) < 900 && j * T.cell - H < 1500) T.h[j * T.n + i] = 140; return p }
/** height of what is drawn at a place */
const drawn = (p: Project, g: Ground, x: number, y: number) => { let z = -1e9; for (const q of terrainPatches(p, g)) for (let i = 0; i + 1 < q.rows.length; i++) for (let j = 0; j + 1 < q.rows[0].length; j++) { const A = q.rows[i][j], B = q.rows[i + 1][j], C = q.rows[i][j + 1], D = q.rows[i + 1][j + 1]; for (const [a, b, c] of [[A, B, C], [D, C, B]]) { const d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(d) < 1e-6) continue; const u = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / d, v = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / d; if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) z = Math.max(z, a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v) } } return z }

test('raised earth stands right against the back of a house, inside and in front of the door it is level', () => {
  for (const yaw of [0, 180, 20]) {
    const p = hill(), o = newObj(p, 'house', [0, 0, 0], yaw, { w: 416, l: 320, fl: 1, dkind: 'open' }); p.objs.push(o); assert.equal(o.d.earth, 'near'); const g = new Ground(p), f = yaw * Math.PI / 180, W = (u: number, v: number): [number, number] => [u * Math.cos(f) - v * Math.sin(f), u * Math.sin(f) + v * Math.cos(f)]
    const D = houseDoors.at(o); assert.ok(D.length, 'no door found')
    for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) { const [x, y] = W(-207 + 41.4 * i, -159 + 31.8 * j); assert.ok(g.at(x, y) < 1 && drawn(p, g, x, y) < 1, `earth in the house ${yaw} ${x} ${y}`) }
    for (const d of D) { const out = Math.abs(d[1]) > 140 ? [0, Math.sign(d[1])] : [Math.sign(d[0]), 0]; for (const k of [24, 60, 100]) { const [x, y] = W(d[0] + out[0] * k, d[1] + out[1] * k); assert.ok(g.at(x, y) < 60, `door ${yaw} ${d} blocked: ${g.at(x, y)}`) } }
    if (yaw === 0 && D.every(d => d[1] < 0)) for (const x of [-180, 0, 180]) { const y = 166; assert.ok(g.at(x, 250) > 100, `flattened behind the house: ${g.at(x, 250)}`); assert.ok(Math.abs(drawn(p, g, x, y) - g.at(x, y)) < 6, 'what is drawn is not where one stands'); assert.ok(Math.abs(drawn(p, g, x, 260) - g.at(x, 260)) < 6) }
    const q: Project = { ...p, objs: p.objs.map(x => ({ ...x, d: { ...x.d, earth: undefined } })) }, h = new Ground(q); assert.equal(h.fills.length, 0); assert.ok(h.at(...W(0, 250)) < 20 || yaw === 180, 'older maps are levelled as before')
  }
})
test('raising earth beside a house makes it stay there, inside it raises the house', () => {
  const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, { w: 416, l: 320, earth: 'flat' }); p.objs.push(o); assert.deepEqual(leanOn(p, [0, 400, 0], 300), [o.id]); assert.deepEqual(leanOn(p, [0, 0, 0], 300), []); assert.deepEqual(leanOn(p, [0, 1500, 0], 300), [])
})
test('earth behind a wall is as high as asked, level at first, on the chosen side only, and the wall stays where it is', () => {
  for (const [side, s] of [['left', 1], ['right', -1]] as const) for (const pts of [[[-400, 0], [400, 0]], [[-400, 0], [0, 0], [400, 200]]]) {
    const p = newProject(), o = newObj(p, 'wall', [0, 0, 0], 0, { line: 'stone', h: 96, pts, bankh: 96, bankside: side, bankw: 160, bankrun: 256 }); p.objs.push(o); const g = new Ground(p)
    for (const d of [4, 60, 150]) { assert.ok(Math.abs(g.at(-150, s * d) - 96) < 1, `${side} ${d}: ${g.at(-150, s * d)}`); assert.ok(Math.abs(drawn(p, g, -150, s * d) - 96) < 3, `drawn ${side} ${d}: ${drawn(p, g, -150, s * d)}`); assert.ok(g.at(-150, -s * d) < 1 && drawn(p, g, -150, -s * d) < 1.5) }
    assert.ok(g.at(-150, s * 290) < 60 && g.at(-150, s * 290) > 20); assert.ok(g.at(-150, s * 430) < 1); assert.ok(g.at(-396, s * 20) < 12, 'it runs out at the end')
    const z = Math.max(...wallBrushes(o, g).flatMap(b => b.verts().map(v => v[2]))); assert.ok(z < 110, `the wall was lifted: ${z}`)
  }
  const p = newProject(); p.objs.push(newObj(p, 'wall', [0, 0, 0], 0, { line: 'stone', pts: [[-400, 0], [400, 0]] })); assert.equal(new Ground(p).fills.length, 0)
})
