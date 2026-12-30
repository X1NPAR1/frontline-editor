import { rockSkin } from '../src/core/rock.ts'
import { toBatches } from '../src/core/tris.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { blockPrims, blockSkin } from '../src/core/extra.ts'
import { ROCKS, ROCKSIZES } from '../src/core/rock.ts'
import { Ground, crossSpots, laneOf, lineCards, roadPatches } from '../src/core/world.ts'
import { winterObj } from '../src/core/season.ts'
import { WALKS } from '../src/core/roadtex.ts'
import type { Obj } from '../src/core/schema.ts'
const P = () => newProject('x', 41)
test('a rock keeps the size it is given, its core stays under the skin and no triangle is flat', () => {
  for (const s of ROCKSIZES) for (const rough of [0, 60, 100]) for (const rseed of [1, 77, 4021]) {
    const o = newObj(P(), 'block', [0, 0, 0], 0, { shape: 'rock', tex: ROCKS[0].sh, rough, rseed, ...s.d }), [q] = blockSkin(o), v = q.rows.flat(), up = v.filter(k => k[2] > 0)
    assert.ok(Math.abs(Math.max(...v.map(k => k[2])) - s.d.h) < 1); assert.ok(Math.max(...up.map(k => Math.abs(k[0]))) <= s.d.w / 2 + 1); assert.ok(Math.min(...v.map(k => k[2])) < 0); assert.ok(v.every(k => k.every(Number.isFinite)))
    for (let i = 0; i + 1 < q.rows.length; i++) for (let j = 0; j + 1 < q.rows[0].length; j++) for (const [a, b, c] of [[q.rows[i][j], q.rows[i + 1][j], q.rows[i][j + 1]], [q.rows[i + 1][j], q.rows[i + 1][j + 1], q.rows[i][j + 1]]]) { const u = [0, 1, 2].map(k => b[k] - a[k]), w = [0, 1, 2].map(k => c[k] - a[k]); assert.ok(Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) > .4, `${s.l[1]} ${rough} ${rseed} ${i} ${j}`) }
    const B = blockPrims(o); assert.ok(B.length >= 2, `core ${s.l[1]} ${rough} ${rseed} ${B.length}`)
    const top = Math.max(...B.flatMap(b => b.faces).flatMap(f => f.sh ? f.p.map(k => k[2]) : [])); assert.ok(top > 0)
  }
})
test('two rocks look different, and the same rock stays the same', () => { const p = P(), a = newObj(p, 'block', [0, 0, 0], 0, { shape: 'rock' }), b = newObj(p, 'block', [0, 0, 0], 0, { shape: 'rock' }); assert.deepEqual(blockSkin(a), blockSkin(a)); assert.notDeepEqual(blockSkin(a), blockSkin(b)); assert.equal(winterObj({ ...a, d: { ...a.d, tex: ROCKS[0].sh } }).d.tex, ROCKS[4].sh) })
const line = (d: Record<string, any>): Obj => newObj(P(), 'wall', [0, 0, 0], 0, { line: 'card', cards: ['oak2'], pts: [[-1000, 0], [1000, 0]], ...d })
test('cross trees: two upright pictures through each other, seen from both sides', () => {
  const g = new Ground(P()), one = line({ cross: true, pts: [[-32, 0], [32, 0]] }), C = lineCards(one, g); assert.equal(crossSpots(one, g).length, 1); assert.equal(C.length, 4)
  const wide = C.map(q => [0, 1].map(k => Math.max(...q.rows.flat().map(v => v[k])) - Math.min(...q.rows.flat().map(v => v[k])))); assert.ok(wide.some(w => w[0] > 400 && w[1] < 1)); assert.ok(wide.some(w => w[1] > 400 && w[0] < 1))
  assert.equal(crossSpots(line({ cross: true, cgap: 500 }), g).length, 5); assert.equal(crossSpots(line({ cross: true, cgap: 500, closed: true, pts: [[0, 0], [1000, 0], [1000, 1000], [0, 1000]] }), g).length, 8); assert.equal(crossSpots(line({}), g).length, 0)
})
test('two lanes: the road twice with a gap, inside the width of the road', () => {
  const p = P(), o = newObj(p, 'road', [0, 0, 0], 0, { line: 'dirtroad', w: 460, twin: true, mid: 40, bend: 0, pts: [[-600, 0], [600, 0]] }), one = { ...o, d: { ...o.d, twin: false } }, g = new Ground(p), y = (q: Obj) => roadPatches(q, g, [q]).flatMap(k => k.rows.flat()).map(v => v[1])
  assert.equal(laneOf(o), 105); assert.ok(y(o).every(v => Math.abs(v) >= 19 && Math.abs(v) <= 231)); assert.ok(y(o).some(v => v > 200) && y(o).some(v => v < -200)); assert.ok(y(one).some(v => Math.abs(v) < 60)); assert.equal(laneOf(one), 230)
})
test('every pavement has a name of its own', () => { assert.equal(new Set(WALKS.map(q => q.sh)).size, WALKS.length); assert.equal(new Set(WALKS.map(q => q.l[0])).size, WALKS.length) })

test('the drawn side of a rock is its outer one, all around', () => { for (let i = 1; i < 30; i++) { const o: any = { id: 'r' + i, t: 'block', p: [0, 0, 0], yaw: 0, d: { shape: 'rock', w: 260, l: 210, h: 130, rough: i * 3 % 100, tex: 'x', rseed: i } }, b = toBatches(rockSkin(o))[0]; let bad = 0, n = 0; for (let k = 0; k < b.pos.length; k += 9) { const m = [0, 1, 2].map(c => (b.pos[k + c] + b.pos[k + 3 + c] + b.pos[k + 6 + c]) / 3); if (m[2] < 10) continue; n++; if (m[0] * b.nrm[k] + m[1] * b.nrm[k + 1] + (m[2] - 20) * b.nrm[k + 2] < 0) bad++ } assert.ok(n > 60 && bad < n * .03, `${i}: ${bad}/${n}`) } })
