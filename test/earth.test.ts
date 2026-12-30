import assert from 'node:assert/strict'
import { test } from 'node:test'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { leanOn, wallBetween } from '../src/core/earth.ts'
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
/** three walls round a yard with a house, as one draws them */
const yard = (x: any = {}) => { const p = newProject(); p.objs.push(newObj(p, 'wall', [300, 0, 0], 0, { line: 'concrete', h: 128, pts: [[0, 0], [0, 340], [-700, 340], [-700, -20]], ...x })); return p }
test('earth round a bent wall leaves no hole at the corners and never comes out on the other side', () => {
  for (const side of ['left', 'right']) { const p = yard({ bankh: 120, bankside: side }), g = new Ground(p), S = side === 'left' ? 1 : -1; let n = 0
    // going on: up, then to the west, then down. Left is the yard
    for (let x = -800; x <= 700; x += 23) for (let y = 60; y <= 700; y += 19) { const inY = x > -400 && x < 300 && y < 340, d = Math.min(Math.abs(x - 300) + Math.max(0, y - 340), Math.abs(y - 340) + Math.max(0, x - 300, -400 - x), Math.abs(x + 400) + Math.max(0, y - 340)); if (d < 14) continue; const z = drawn(p, g, x, y); if (inY === (S > 0)) { if (d < 100 && y > 200) { n++; assert.ok(z > 105, `${side} hole at ${x} ${y}: ${z}`) } assert.ok(Math.abs(z - g.at(x, y)) < 14, `${side} ${x} ${y}: ${z} / ${g.at(x, y)}`) } else assert.ok(z < 1.5, `${side} came through at ${x} ${y}: ${z}`) } assert.ok(n > 100) }
})
test('earth raised by hand stops at the wall', () => {
  for (const inner of [true, false]) { const p = yard({ hold: true }), T = p.terrain, H = (T.n - 1) * T.cell / 2, block = wallBetween(p), m = inner ? [-50, 200] : [600, 200]
    for (let j = 0; j < T.n; j++) for (let i = 0; i < T.n; i++) { const x = i * T.cell - H, y = j * T.cell - H; if (Math.hypot(x - m[0], y - m[1]) < 420 && !block(m, x, y)) T.h[j * T.n + i] = 100 }
    const g = new Ground(p); for (let y = 180; y < 310; y += 17) for (const x of [288, 270, 200]) { const a = drawn(p, g, inner ? x : 600 - x, y), b = drawn(p, g, inner ? 600 - x : x, y); assert.ok(a > 80, `high side ${inner} ${x} ${y}: ${a}`); assert.ok(b < 3, `low side ${inner} ${x} ${y}: ${b}`) } }
})

test('earth behind a wall can be a block with straight edges, sharp or round at the corners', () => {
  for (const form of ['square', 'round']) for (const side of ['left', 'right']) for (const pts of [[[-300, 0], [300, 0]], [[0, 0], [0, 340], [-700, 340], [-700, -20]]]) {
    const p = newProject(), o = newObj(p, 'wall', [300, 0, 0], 0, { line: 'concrete', h: 128, pts, bankh: 128, bankside: side, bankform: form, bankw: 160 }); p.objs.push(o); const g = new Ground(p); assert.equal(g.fills.length, 1); let up = 0, off = 0, n = 0
    for (let x = -900; x <= 1000; x += 27) for (let y = -400; y <= 900; y += 23) { const a = g.at(x, y), z = drawn(p, g, x, y); if (a > 127) up++; assert.ok(a < 129 && z < 130, `${form} ${side} ${a} ${z}`); n++; if (Math.abs(a - z) > 24) off++ } assert.ok(up > 60, `${form} ${side}: ${up}`); assert.ok(off / n < .01, `${form} ${side} ${pts.length}: ${off} of ${n} are not where they are drawn`)
  }
  // a straight wall gives a rectangle: the corner is there when sharp and gone when round
  const at = (form: string, x: number, y: number) => { const p = newProject(); p.objs.push(newObj(p, 'wall', [0, 0, 0], 0, { line: 'concrete', h: 128, pts: [[-300, 0], [300, 0]], bankh: 128, bankside: 'left', bankform: form, bankw: 200 })); return new Ground(p).at(x, y) }
  assert.ok(at('square', 255, 195) > 120, `${at('square', 255, 195)}`); assert.ok(at('round', 280, 260) < 20); assert.ok(at('square', 0, 195) > 127 && at('square', 0, 245) < 1 && at('round', 0, 100) > 127); assert.ok(at('square', 330, 100) < 1)
})
