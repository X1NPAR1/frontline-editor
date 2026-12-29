import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { FILLMAX, Ground, distToLine, fillModels, inLine, linePts, rowModels } from '../src/core/world.ts'
const SQ = [[0, 0], [1600, 0], [1600, 1200], [0, 1200]], P4 = [...SQ, SQ[0]] as [number, number][]
const make = (d: any, p = newProject('t', 65)) => { const o = newObj(p, 'wall', [0, 0, 0], 0, { line: 'bushes', pts: SQ, ...d }); p.objs.push(o); return { p, o, g: new Ground(p) } }
test('a denser row has more plants, an old row stays as it was', () => {
  const n = (d: any) => { const { o, g } = make(d); return rowModels(o, g).length }
  assert.ok(n({ dens: 200 }) > n({}) * 1.8 && n({ dens: 50 }) < n({}) * .65)
  const { o, g } = make({}), a = JSON.stringify(rowModels(o, g)); delete o.d.dens; delete o.d.fill; delete o.d.fdens; assert.equal(JSON.stringify(rowModels(o, g)), a)
  const w = make({ line: 'traps' }), b = rowModels(w.o, w.g).length; w.o.d.dens = 300; assert.equal(rowModels(w.o, w.g).length, b, 'only plants know a density')
})
test('the inside is sown within the shape, clear of the row and of houses', () => {
  for (const line of ['bushes', 'trees']) {
    const { p, o, g } = make({ line, fill: true, fdens: 150 }), L = fillModels(o, g, p.objs); assert.ok(L.length > (line === 'trees' ? 12 : 60), `${line} ${L.length}`)
    assert.ok(L.every(m => inLine(m.p[0], m.p[1], P4) && distToLine(m.p[0], m.p[1], P4)[0] > 30))
    const h = newObj(p, 'house', [800, 600, 0], 0, { w: 512, l: 384 }); p.objs.push(h); assert.ok(fillModels(o, g, p.objs).every(m => Math.abs(m.p[0] - 800) > 256 || Math.abs(m.p[1] - 600) > 192))
    assert.ok(fillModels({ ...o, d: { ...o.d, fdens: 50 } }, g, [o]).length < L.length * .6)
  }
})
test('an open shape closes, and what cannot be filled stays empty', () => {
  const a = make({ fill: true }), b = make({ fill: true, closed: true }); assert.equal(rowModels(a.o, a.g).length, rowModels(b.o, b.g).length)
  assert.ok(rowModels(a.o, a.g).some(m => Math.abs(m.p[0]) < 30 && m.p[1] > 400 && m.p[1] < 800), 'the last side is planted too')
  assert.equal(fillModels(make({}).o, a.g, []).length, 0); assert.equal(fillModels(make({ fill: true, line: 'brick' }).o, a.g, []).length, 0); assert.equal(fillModels(make({ fill: true, pts: SQ.slice(0, 2) }).o, a.g, []).length, 0)
  const big = make({ fill: true, fdens: 300, pts: SQ.map(q => q.map(v => v * 4)) }), t = Date.now(), n = fillModels(big.o, big.g, [big.o]).length; assert.ok(n <= FILLMAX && n > 1000, `${n}`); console.log('buyuk', n, Date.now() - t, 'ms'); assert.ok(linePts(big.o).length > 3)
})
test('own kinds are the only ones inside', () => { const { p, o, g } = make({ line: 'trees', own: ['pine'], fill: true }); assert.ok(fillModels(o, g, p.objs).every(m => m.model === 'pine')) })
