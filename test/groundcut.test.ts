import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { CAULK, SQ, brushSquares, caulkFloor, cutGround, moveSquares, sqAt, sqPos } from '../src/core/groundcut.ts'
import { Ground, RIMMAX, edgeLine, edgeModels, inLine, terrainPatches } from '../src/core/world.ts'
import { SPECIES } from '../src/core/plants.ts'
import type { Patch } from '../src/core/mapfile.ts'
const area = (l: Patch[], f: (q: Patch) => boolean) => l.filter(f).reduce((s, q) => s + Math.abs(q.rows.at(-1)![0][0] - q.rows[0][0][0]) * Math.abs(q.rows[0].at(-1)![1] - q.rows[0][0][1]), 0)
const hills = () => { const p = newProject('t', 41), n = p.terrain.n; for (let i = 0; i < n * n; i++) p.terrain.h[i] = Math.round(Math.sin(i * .7) * 90); p.terrain.paint.push('normandy/ground/x'); p.terrain.w.push(new Array(n * n).fill(120)); return p }
test('brush: small one square, large a circle, erasing brings all back', () => {
  const T = newProject('t', 41).terrain, one = brushSquares(T, 10, 10, 0, false)!; assert.deepEqual(one, [sqAt(T, 10, 10)]); assert.deepEqual(sqPos(T, one[0]), [0, 0]); const many = brushSquares(T, 0, 0, 300, false)!; assert.ok(Math.abs(many.length * SQ * SQ / (Math.PI * 9e4) - 1) < .12)
  assert.deepEqual(brushSquares({ ...T, cut: many }, 0, 0, 400, true), []); assert.equal(brushSquares({ ...T, cut: many }, 0, 0, 100, false), undefined); assert.equal(brushSquares(T, 9e5, 0, 0, false), undefined)
  const big = newProject('t', 65).terrain; assert.deepEqual(sqPos(big, moveSquares({ ...T, cut: one }, big)![0]), [0, 0])
})
for (const river of [false, true]) test('the hole has the exact shape' + (river ? ' beside a river' : ''), () => {
  const p = hills(); if (river) p.objs.push(newObj(p, 'river', [0, 0, 0], 0, { pts: [[-2000, 0], [2000, 100]], w: 300, deep: 60, bank: 100 })); const g = new Ground(p), whole = terrainPatches(p, g); p.terrain.cut = [...brushSquares(p.terrain, 200, 150, 420, false)!, sqAt(p.terrain, -1500, -1500)]
  const l = terrainPatches(p, g), base = (q: Patch) => q.sh === p.terrain.paint[0], cut = p.terrain.cut.length * SQ * SQ; assert.equal(area(l, q => q.sh === CAULK), cut); assert.equal(area(l, base), area(whole, base) - cut)
  for (const q of l) for (const r of q.rows) for (const v of r) if (q.sh === CAULK || base(q)) assert.ok(Math.abs(v[2] - g.at(v[0], v[1])) < .05, `${v[0]} ${v[1]} ${v[2]} ${g.at(v[0], v[1])}`)
  for (const q of l) if (q.sh !== CAULK) for (let i = 0; i + 1 < q.rows.length; i++) for (let j = 0; j + 1 < q.rows[0].length; j++) assert.ok(!p.terrain.cut.includes(sqAt(p.terrain, (q.rows[i][j][0] + q.rows[i + 1][j][0]) / 2, (q.rows[i][j][1] + q.rows[i][j + 1][1]) / 2)))
})
test('blocks of caulk carry at the height of the ground', () => {
  const p = hills(), g = new Ground(p); p.terrain.cut = brushSquares(p.terrain, 200, 150, 420, false)!; const B = terrainPatches(p, g).filter(q => q.sh === CAULK).flatMap(q => caulkFloor(q)), inside = (x: number, y: number, z: number) => B.some(b => b.planes().every(([n, d]) => n[0] * x + n[1] * y + n[2] * z <= d + .001))
  for (const k of p.terrain.cut) { const [a, b] = sqPos(p.terrain, k); for (const [u, v] of [[9, 13], [50, 55], [40, 11]]) { const z = g.at(a + u, b + v); assert.ok(inside(a + u, b + v, z - .3), `${a + u} ${b + v}`); assert.ok(!inside(a + u, b + v, z + .3), `${a + u} ${b + v} above`) } }
  const f = newProject('t', 41); f.terrain.cut = brushSquares(f.terrain, 0, 0, 300, false)!; assert.ok(terrainPatches(f, new Ground(f)).filter(q => q.sh === CAULK).flatMap(q => caulkFloor(q)).length < 30)
})
test('nothing painted, nothing changed', () => { const p = hills(), l = terrainPatches(p, new Ground(p)); assert.equal(cutGround(l, p.terrain), l); assert.ok(!l.some(q => q.sh === CAULK)) })
test('a closed border has no gap, stands outside and stays small enough', () => {
  for (const n of [41, 65, 97]) for (const deco of ['bushes', 'trees', 'both']) { const p = newProject('t', n), g = new Ground(p), H = (n - 1) * 64 - 700, o = newObj(p, 'edge', [0, 0, 0], 0, { pts: [[-H, -H], [H, -H], [H, H], [-H, H]], bend: 0, closed: true, deco, thick: 'full' }), l = edgeModels(o, g), P = edgeLine(o); assert.ok(l.length <= RIMMAX * 1.1 && l.length > 100, `${n} ${deco} ${l.length}`); assert.ok(l.every(m => !inLine(m.p[0], m.p[1], P)))
    // seen from the border: no step of 240 without a stem behind it
    for (let x = -H + 240; x < H - 240; x += 120) assert.ok(l.some(m => m.p[1] < -H && Math.abs(m.p[0] - x) < 120), `${n} ${deco} ${x}`)
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) assert.ok(l.some(m => (m.p[0] - a * H) * a > 5 && (m.p[1] - b * H) * b > 5), `corner ${a} ${b}`)
    if (deco === 'both') { const near = l.filter(m => m.p[1] < -H && m.p[1] > -H - 130 && Math.abs(m.p[0]) < H - 300); assert.ok(near.every(m => SPECIES[m.model].c === 'bush')) } }
  const p = newProject('t', 65), g = new Ground(p), d = { pts: [[-2e3, -2e3], [2e3, -2e3], [2e3, 2e3], [-2e3, 2e3]], bend: 0, closed: true, deco: 'both' }, loose = edgeModels(newObj(p, 'edge', [0, 0, 0], 0, d), g).length, full = edgeModels(newObj(p, 'edge', [0, 0, 0], 0, { ...d, thick: 'full' }), g).length; assert.ok(full > loose * 1.7)
})
