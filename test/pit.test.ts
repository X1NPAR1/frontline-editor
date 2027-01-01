import assert from 'node:assert/strict'
import { test } from 'node:test'
import { newObj, newProject } from '../src/core/defaults.ts'
import { digBy } from '../src/core/earth.ts'
import { footings } from '../src/core/footing.ts'
import { Ground, houseDoors, terrainPatches } from '../src/core/world.ts'
import type { Project } from '../src/core/schema.ts'

/** a pit 120 deep to the north of y = y0 */
const pit = (y0: number) => { const p = newProject(), T = p.terrain, H = (T.n - 1) * T.cell / 2; for (let j = 0; j < T.n; j++) for (let i = 0; i < T.n; i++) { const x = i * T.cell - H, y = j * T.cell - H; if (y > y0 && y < y0 + 900 && Math.abs(x) < 700) T.h[j * T.n + i] = -120 } return p }
const drawn = (p: Project, g: Ground, x: number, y: number) => { let z = -1e9; for (const q of terrainPatches(p, g)) for (let i = 0; i + 1 < q.rows.length; i++) for (let j = 0; j + 1 < q.rows[0].length; j++) { const A = q.rows[i][j], B = q.rows[i + 1][j], C = q.rows[i][j + 1], D = q.rows[i + 1][j + 1]; for (const [a, b, c] of [[A, B, C], [D, C, B]]) { const d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(d) < 1e-6) continue; const u = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / d, v = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / d; if (u >= -1e-9 && v >= -1e-9 && u + v <= 1 + 1e-9) z = Math.max(z, a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v) } } return z }

test('a house moved to a pit leaves the pit as deep as it was dug', () => {
  for (const y0 of [60, 130, 230, 360]) for (const yaw of [0, 20]) {
    const bare = new Ground(pit(y0)), p = pit(y0), o = newObj(p, 'house', [0, 0, 0], yaw, { w: 416, l: 320, fl: 1, dkind: 'open' }); assert.equal(o.d.hollow, 'near'); p.objs.push(o); const g = new Ground(p), f = yaw * Math.PI / 180, W = (u: number, v: number): [number, number] => [u * Math.cos(f) - v * Math.sin(f), u * Math.sin(f) + v * Math.cos(f)], D = houseDoors.at(o).map(d => W(d[0], d[1]))
    for (let x = -600; x <= 600; x += 75) for (let y = 260; y <= y0 + 800; y += 45) if (D.every(d => Math.hypot(x - d[0], y - d[1]) > 480)) assert.ok(Math.abs(g.at(x, y) - bare.at(x, y)) < 1, `pit at ${y0}/${yaw} changed ${x} ${y}: ${bare.at(x, y)} -> ${g.at(x, y)}`)
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const [x, y] = W(-204 + 51 * i, -156 + 39 * j); assert.ok(Math.abs(g.at(x, y)) < 1, `floor ${y0}/${yaw} ${x} ${y}: ${g.at(x, y)}`); assert.ok(Math.abs(drawn(p, g, x, y)) < 1.5, `drawn floor ${drawn(p, g, x, y)}`) }
    const F = footings(p.objs, g), low = (x: number, y: number) => Math.min(...F.flatMap(b => b.verts()).filter(v => Math.hypot(v[0] - x, v[1] - y) < 9).map(v => v[2]), 0)
    for (const [u, v] of [[-208, 160], [208, 160], [-208, -160], [208, -160]]) { const [x, y] = W(u, v), [ox, oy] = W(u * 1.02, v * 1.02), z = g.sample(g.h, ox, oy); if (z < -2) assert.ok(low(x, y) <= z, `one sees under the house at ${x} ${y}: ${low(x, y)} / ${z}`) }
  }
})
test('told to fill it, and in older maps, the building levels the ground as before', () => {
  const at = (hollow: any) => { const p = pit(230), o = newObj(p, 'house', [0, 0, 0], 0, { w: 416, l: 320, hollow }); p.objs.push(o); const g = new Ground(p); if (hollow !== 'near') assert.equal(footings(p.objs, g).length, 0); return g.at(150, 290) }
  assert.ok(at('flat') > at('near') + 60, `${at('flat')} ${at('near')}`); assert.equal(at(undefined), at('flat'))
})
test('a level place under a house gets neither a base nor a second floor', () => {
  const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, {}); p.objs.push(o); const g = new Ground(p); assert.equal(g.fills.length, 0); assert.equal(footings(p.objs, g).length, 0)
})
test('digging beside a house keeps the pit', () => {
  const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, { w: 416, l: 320, hollow: 'flat' }); p.objs.push(o); assert.deepEqual(digBy(p, [0, 400, 0], 300), [o.id]); assert.deepEqual(digBy(p, [0, 1500, 0], 300), [])
})
