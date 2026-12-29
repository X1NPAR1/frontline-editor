import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { Ground, edgeCards, edgeModels, shoreOf } from '../src/core/world.ts'
const make = (cards: string[], river = true) => { const p = newProject('t', 65), e = newObj(p, 'edge', [0, 0, 0], 0, { pts: [[-3000, -3000], [3000, -3000], [3000, 3000], [-3000, 3000]], bend: 0, hill: 220, closed: true, deco: 'both', thick: 'full', cards }); p.objs.push(e); if (river) p.objs.push(newObj(p, 'river', [0, 0, 0], 0, { pts: [[-4200, 0], [-1000, 200], [1000, -200], [4200, 0]], w: 420, deep: 90, bank: 150 })); return { e, g: new Ground(p) } }
test('no plant of the border stands in a river, and the banks are thick with them', () => {
  const { e, g } = make(['hedge', 'leafy']), M = edgeModels(e, g), d = M.map(m => shoreOf(g, m.p[0], m.p[1])!.d); assert.ok(M.length > 100); assert.ok(Math.min(...d) > 20, 'nearest ' + Math.min(...d)); assert.ok(d.filter(v => v < 260).length >= 16, 'on the banks ' + d.filter(v => v < 260).length)
  for (const m of M) assert.ok(m.p[2] > shoreOf(g, m.p[0], m.p[1])!.s - 12)
})
test('low bushes stop at the bank; the wood behind closes the opening with its feet at the water', () => {
  for (const cards of [['hedge', 'leafy'], ['hedge'], []]) { const { e, g } = make(cards), V = edgeCards(e, g).flatMap(q => q.rows.flatMap((r, up) => r.map(v => ({ v, up, low: Math.abs(q.rows[1][0][2] - q.rows[0][0][2]) < 300, q: shoreOf(g, v[0], v[1])! })))), wet = V.filter(x => x.q.d < 0)
    assert.ok(!wet.some(x => x.low), 'a low card in the water'); assert.ok(wet.some(x => !x.low), 'nothing closes the view'); for (const s of [-1, 1]) assert.ok(wet.some(x => x.v[0] * s > 3000)); for (const x of wet) assert.ok(Math.max(x.v[2]) > x.q.s - 8, 'sunk') }
})
test('the river leaves through a valley; without a river nothing changes', () => {
  const { g } = make([]), dry = make([], false).g; assert.ok(g.at(3700, 500) < dry.at(3700, 500) - 60); assert.ok(Math.abs(g.at(0, 3800) - dry.at(0, 3800)) < 1); assert.equal(edgeCards(make([], false).e, dry).length, 0)
})
