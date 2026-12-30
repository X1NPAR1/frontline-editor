import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { PLANKS } from '../src/core/planks.ts'
import { LINES } from '../src/core/schema.ts'
import { Ground, wallBrushes } from '../src/core/world.ts'
import { shapePts } from '../src/core/lines.ts'
import { STARTS, fullPlan, planIssues } from '../src/core/planedit.ts'
import { deckAt, platParts, railRuns, stepSpan } from '../src/core/step.ts'
import { buildHouse } from '../src/core/house.ts'
import { houseNet } from '../src/core/ways.ts'
const sound = (l: any[], n: string) => { for (const b of l) { const v = b.verts(); assert.ok(v.length >= 6, n + ' ' + v.length); for (const q of v) for (const [m, d] of b.planes()) assert.ok(q[0] * m[0] + q[1] * m[1] + q[2] * m[2] - d < .1, n + ' not convex') } }
test('fences of boards are sound at every age, straight and in a bend', () => {
  const p = newProject('t', 65), g = new Ground(p)
  for (const line of Object.keys(PLANKS)) for (const wear of [0, 50, 100]) for (const [pts, x] of [[[[0, 0], [600, 0], [600, 400]], {}], [shapePts('arc', 700, 200).pts, { bend: 100 }], [[[0, 0], [500, 40], [200, 400]], { closed: true }]] as [any, any][]) { const o = newObj(p, 'wall', [0, 0, 0]); o.d = { ...o.d, line, h: LINES[line].h, wear, pts, ...x }; const l = wallBrushes(o, g); assert.ok(l.length > 10, line); sound(l, line + wear); assert.ok(l.some(b => b.faces[0].sh === 'common/clip')) }
})
test('a very long board fence keeps its number of pieces', () => { const p = newProject('t', 65), o = newObj(p, 'wall', [0, 0, 0]); o.d = { ...o.d, line: 'boards', h: 80, pts: [[-5000, 0], [5000, 0]] }; const n = wallBrushes(o, new Ground(p)).length; assert.ok(n < 1000, String(n)) })
test('narrow steps: only there the floor rises slowly, the rest is an edge with a railing', () => {
  const i = { id: 1, m: '#rail', x: 0, y: 0, z: 0, yaw: 0, w: 224, l: 176, h: 36, sw: 64, sa: 'l' } as any; assert.deepEqual(stepSpan(i), [-112, -48])
  assert.ok(deckAt([i], -80, -84) < 16); assert.equal(deckAt([i], 60, -84), 36); assert.equal(deckAt([i], 60, -92), 0); assert.ok(platParts(i).rows.every(r => r.r[2] > r.r[0] && r.r[3] > r.r[1]))
  const R = railRuns(i, [i], (_x, y) => y > 88); assert.ok(R.length >= 3); assert.ok(!R.some(r => r[1] > 80 && r[2] - r[0] > 20), 'none along the wall'); assert.ok(!R.some(r => r[1] < -80 && r[0] < -52), 'none before the steps')
  const twin = { ...i, id: 2, x: 224, sa: 'r' }; assert.ok(!railRuns(i, [i, twin], () => false).some(r => r[0] > 100 && r[3] - r[1] > 20), 'none to a floor of the same height')
})
test('the raid house: low hall, raised rooms, every window can be fought from', () => {
  const o = { id: 'h', t: 'house', name: '', p: [0, 0, 0], yaw: 0, d: structuredClone(STARTS.find(q => q.id === 'raid')!.d) } as any, H = buildHouse(o), lost = houseNet(o, H).lost
  assert.deepEqual(planIssues(o), []); assert.equal(fullPlan(o).floors[0].items.filter(i => i.m === '#rail').length, 2); const w = H.covers.filter(c => !c.out && c.o[2] < 20 && /stand|crouch/.test(c.cls)); assert.ok(w.length >= 6); assert.ok(w.every(c => !lost.includes(c.o)))
})
