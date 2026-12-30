import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse, doorsOf } from '../src/core/house.ts'
import { fullPlan, planIssues, putStair, shapeStair, withPlan } from '../src/core/planedit.ts'
import { houseNet } from '../src/core/ways.ts'
import { floorAt, hOf, zOf } from '../src/core/storey.ts'
import { placeOf } from '../src/core/posts.ts'
const mk = (d: Record<string, any>) => newObj(newProject('x'), 'house', [0, 0, 0], 0, d)
test('floors and heights belong together', () => {
  for (const d of [{ fl: 3 }, { fl: 3, fh0: 176, fh1: 152 }, { fl: 4, fh0: 136, fh1: 248 }]) { const o = mk(d); for (let f = -1; f < 4; f++) { assert.equal(floorAt(o, zOf(o, f)), f); assert.equal(floorAt(o, zOf(o, f + 1) - 1), f); assert.equal(zOf(o, f + 1) - zOf(o, f), hOf(o, f)) } }
})
test('a house with the usual heights is the same as before', () => { const a = buildHouse(mk({ fl: 3 })), b = buildHouse(mk({ fl: 3, fh0: 136, fh1: 136 })); assert.deepEqual(a.prims.map(q => q.verts()), b.prims.map(q => q.verts())) })
for (const [n, d] of [['automatic', {}], ['fine', { fin: 'y', rich: 'y', wst: 'fr' }], ['extension', { annex: { side: 1, w: 224, l: 240, fl: 2, roof: 'gable' } }], ['cellar', { w: 512, bod: 'stairs' }], ['damaged', { damage: 2 }]] as [string, any][]) test('high storeys: ' + n, () => {
  const o = mk({ w: 448, l: 352, fl: 3, fh0: 184, fh1: 160, ...d }), h = buildHouse(o), top = zOf(o, 3)
  // every floor has its points, its doors and windows stand on it
  for (let f = 0; f < 3; f++) assert.ok(h.nodes.some(q => Math.abs(q[2] - zOf(o, f)) < 1), 'nodes ' + f); for (const q of h.doors) if (!q.deep && !q.lid) assert.ok(Math.abs(q.mid[2] - zOf(o, floorAt(o, q.mid[2] + 4))) < 1, q.key)
  for (const w of h.wins) { const f = +w.key.split('-')[1], z = w.p[2] - zOf(o, f); assert.ok(z > 0 && z + w.h < 124, w.key + ' ' + z) }
  if (!d.damage) assert.ok(Math.max(...h.prims.flatMap(b => b.verts().map(v => v[2]))) > top)
  // steps a man can climb
  const S = h.prims.filter(b => b.lvl === 0 && b.faces.length === 6).map(b => b.verts()).map(v => [Math.max(...v.map(q => q[2])), Math.max(...v.map(q => q[0])) - Math.min(...v.map(q => q[0])), Math.max(...v.map(q => q[1])) - Math.min(...v.map(q => q[1]))]).filter(q => Math.min(q[1], q[2]) < 16 && Math.max(q[1], q[2]) > 44 && Math.max(q[1], q[2]) < 56).map(q => q[0]).sort((a, b) => a - b), up = [...new Set(S.map(v => Math.round(v * 10) / 10))]
  for (let i = 1; i <= 17; i++) assert.ok(up.some(v => Math.abs(v - 184 * i / 17) < .2), 'step ' + i)
  // the walls close: no gap between the storeys
  const o0 = mk({ w: 448, l: 352, fl: 3, ...d }), h0 = buildHouse(o0), n0 = houseNet(o0, h0), net = houseNet(o, h); assert.equal(net.lost.length, n0.lost.length, 'lost'); assert.equal(net.ways.length, n0.ways.length); assert.equal(h.covers.length, h0.covers.length); assert.ok(doorsOf(o).length); assert.ok(placeOf(o, null).posts.length)
})
test('stairs of other sizes', () => {
  let o = mk({ w: 640, l: 416, fl: 2, stairs: true, rooms: 1 }); o = withPlan(o, fullPlan(o)); const o1 = o, q = shapeStair(o, { w: 80, run: 12 }); assert.ok(!Array.isArray(q), JSON.stringify(q)); o = withPlan(o, { ...fullPlan(o), stair: q as any }); assert.equal(planIssues(o).filter(v => v.bad).length, 0); assert.equal((o.d.plan.stair as any).w, 80)
  const h = buildHouse(o); { const a = houseNet(o, h).lost.length, b = houseNet(o1, buildHouse(o1)).lost.length; assert.ok(a <= b + 2, `${a} ${b}`) } const p = putStair(o, 0, -200) as any; assert.equal(p.w, 80); assert.ok(Array.isArray(shapeStair(mk2(), { run: 15, w: 112 })))
})
const mk2 = () => { const o = mk({ w: 288, l: 224, fl: 2, stairs: true, rooms: 0 }); return withPlan(o, fullPlan(o)) }
