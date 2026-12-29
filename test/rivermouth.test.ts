import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { Ground, edgeCards, edgeModels, shoreOf } from '../src/core/world.ts'
const make = (cards: string[], river = true) => { const p = newProject('t', 65), e = newObj(p, 'edge', [0, 0, 0], 0, { pts: [[-3000, -3000], [3000, -3000], [3000, 3000], [-3000, 3000]], bend: 0, hill: 220, closed: true, deco: 'both', thick: 'full', cards }); p.objs.push(e); if (river) p.objs.push(newObj(p, 'river', [0, 0, 0], 0, { pts: [[-4200, 0], [-1000, 200], [1000, -200], [4200, 0]], w: 420, deep: 90, bank: 150 })); return { e, g: new Ground(p) } }
test('no plant of the border stands in a river, and the banks are thick with them', () => {
  const { e, g } = make(['hedge', 'leafy']), M = edgeModels(e, g), d = M.map(m => shoreOf(g, m.p[0], m.p[1])!.d); assert.ok(M.length > 100); assert.ok(Math.min(...d) > 20, 'nearest ' + Math.min(...d)); assert.ok(d.filter(v => v < 260).length >= 16, 'on the banks ' + d.filter(v => v < 260).length)
  for (const m of M) assert.ok(m.p[2] > shoreOf(g, m.p[0], m.p[1])!.s - 12)
})
test('behind the outline the river is closed by a bank, and nothing of the border stands in the water', () => {
  for (const cards of [['hedge', 'leafy'], ['hedge'], []]) {
    const { e, g } = make(cards), wet = edgeCards(e, g).flatMap(q => q.rows[0]).filter(v => { const s = shoreOf(g, v[0], v[1]); return s && s.d < 0 }); assert.equal(wet.length, 0)
    for (const x of [-3400, 3400]) { const q = g.rivers[0].P.reduce((a, b) => Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a); assert.equal(g.deep(q[0], q[1]), 0); assert.ok(g.at(q[0], q[1]) > shoreOf(g, q[0], q[1])!.s + 40, 'a bank') }
    const m = g.rivers[0].P.reduce((a, b) => Math.abs(b[0] - 2500) < Math.abs(a[0] - 2500) ? b : a); assert.ok(g.deep(m[0], m[1]) > 40, 'water inside')
  }
})
test('the river leaves through a valley; without a river nothing changes', () => {
  const { g } = make([]), dry = make([], false).g; assert.ok(g.at(3700, 500) < dry.at(3700, 500) - 60); assert.ok(Math.abs(g.at(0, 3800) - dry.at(0, 3800)) < 1); assert.equal(edgeCards(make([], false).e, dry).length, 0)
})
