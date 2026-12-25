import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { Ground, OWNCARD, cardLight, cardShaders, edgeCards, edgeLine, inLine, lineCards, plantModels, rowModels } from '../src/core/world.ts'
import { CARDS, PLANTS, SPECIES } from '../src/core/plants.ts'
const count = (l: { model: string }[]) => { const m: Record<string, number> = {}; for (const q of l) m[q.model] = (m[q.model] ?? 0) + 1; return m }
test('every mix keeps its kinds at every density', () => {
  const p = newProject('t', 65), g = new Ground(p)
  for (const [k, v] of Object.entries(PLANTS)) for (const dens of [40, 100, 200]) { const o = newObj(p, 'plants', [0, 0, 0], 0, { mix: k, dens, w: 1600, l: 1600 }), n = count(plantModels(o, g, [])), T = v.m.filter(q => SPECIES[q[0]].r > 60)
    if (dens > 40) for (const [m] of v.m) assert.ok(n[m] > 0, `${k} ${dens} ${m}`); if (T.length < 3) continue
    const rel = T.map(q => n[q[0]] / q[1]); assert.ok(Math.max(...rel) <= Math.min(...rel) * 2.6 + 2, `${k} ${dens} ${JSON.stringify(n)}`) }
})
test('the kinds the author chose are the only ones', () => {
  const p = newProject('t', 65), g = new Ground(p), own = ['pine', 'fulltreea', 'genericshrub'], n = count(plantModels(newObj(p, 'plants', [0, 0, 0], 0, { mix: 'meadow', own, dens: 150, w: 1600, l: 1600 }), g, [])); assert.deepEqual(Object.keys(n).sort(), [...own].sort())
  const r = rowModels(newObj(p, 'wall', [0, 0, 0], 0, { line: 'trees', own: ['pine', 'fulltreea'], pts: [[0, 0], [3000, 0]] }), g); assert.ok(r.length > 8); r.forEach((q, i) => { if (i) assert.notEqual(q.model, r[i - 1].model) })
})
test('flat trees stand outside the border and face the map', () => {
  const p = newProject('t', 65), g = new Ground(p), pts = [[-2000, -2000], [2000, -2000], [2000, 2000], [-2000, 2000]]
  for (const P of [pts, [...pts].reverse()]) { const o = newObj(p, 'edge', [0, 0, 0], 0, { pts: P, bend: 0, closed: true, cards: Object.keys(CARDS) }), l = edgeCards(o, g), E = edgeLine(o); assert.ok(l.length > 60)
    let good = 0; for (const q of l) { const [a, b] = q.rows, v = a[Math.floor(a.length / 2)]; assert.ok(!inLine(v[0], v[1], E)); const u = b[0][2] - a[0][2], c = [a[1][0] - a[0][0], a[1][1] - a[0][1]], n = [-u * c[1], u * c[0]]; if (n[0] * v[0] + n[1] * v[1] < 0) good++ } assert.ok(good > l.length * .97, good + '/' + l.length) }
  assert.equal(edgeCards(newObj(p, 'edge', [0, 0, 0], 0, { pts, closed: true }), g).length, 0)
  assert.ok(lineCards(newObj(p, 'wall', [0, 0, 0], 0, { line: 'card', cards: ['oak'], pts: [[0, 0], [1500, 0]] }), g).length >= 4)
})
test('flat trees are lit like the map: bright by day, dark at night', () => {
  const day = cardLight(1.7, [1, .91, .78], .16, [.81, .9, 1]), night = cardLight(.6, [.79, .82, 1], .1, [.35, .35, .62]); assert.ok(day[0] > 120 && day[0] < 220, String(day)); assert.ok(night[0] < 60 && night[0] > 15, String(night)); assert.ok(cardLight(9, [1, 1, 1], 1, [1, 1, 1]).every(v => v === 255))
  const p = newProject('t', 65), o = newObj(p, 'wall', [0, 0, 0], 0, { line: 'card', cards: ['oak'], pts: [[0, 0], [1500, 0]] }); for (const q of lineCards(o, new Ground(p), night)) for (const v of q.rows.flat()) assert.deepEqual([...v].slice(5), [...night, 255])
  for (const k of Object.values(CARDS)) if (k.sh.startsWith('fe/')) assert.ok(OWNCARD[k.sh] && cardShaders().includes('textures/' + k.sh))
})
