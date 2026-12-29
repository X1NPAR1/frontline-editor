import test from 'node:test'
import assert from 'node:assert/strict'
import { cellarOf, setCellar } from '../src/core/cellar.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse, layOf, pitOf } from '../src/core/house.ts'
import { addHole, holeSpot, moveHole, planIssues, withPlan } from '../src/core/planedit.ts'
import { pullRoom } from '../src/core/roomgrow.ts'
import type { Obj } from '../src/core/schema.ts'

const W = (id: number, dir: 'x' | 'y', c: number, a: number, b: number, holes: any[] = []) => ({ id, dir, c, a, b, holes })
/** the cellar of the report: three rooms side by side behind one long wall that was drawn in two pieces */
const cellar = (): Obj => { const h = newObj(newProject(), 'house', [0, 0, 0], 0, { noin: false, w: 448, l: 352, fl: 1, bod: 'hatch' }); return setCellar(h, pitOf(h), { main: [-200, -164, 200, 788], more: [], plan: { stair: null, floors: [{ items: [], rooms: [{ x: -150, y: 450, use: 'store' }, { x: 0, y: 450, use: 'mess' }, { x: 140, y: 450, use: 'office' }, { x: 0, y: 700, use: 'radio' }], walls: [W(1, 'x', 600, -200, -104), W(2, 'x', 600, -104, 200), W(3, 'y', -104, 300, 600), W(4, 'y', 88, 300, 600), W(5, 'x', 300, -200, 200, [{ n: 9, at: 0, w: 56, k: 'way' }])] }] } }) }
const low = (o: Obj) => cellarOf(o, pitOf(o)), F = (o: Obj) => layOf(low(o)).floors[0], best = (o: Obj, u: string) => F(o).regions.find(r => r.set.use === u)!.best.map(Math.round)
const pull = (o: Obj, x: number, y: number, k: number, v: number): Obj => { const r = pullRoom(low(o), x, y, k, v) as any; assert.ok(!Array.isArray(r), String(r)); const { at: _a, ...d } = r; return setCellar(o, pitOf(o), d) }

test('one long wall takes a door for each of the three rooms, also when it was drawn in pieces', () => {
  let o = low(cellar()); for (const [x, a, b] of [[-150, -200, -108], [0, -100, 84], [140, 92, 200]]) { const r = addHole(o, 0, 1, x, 56) as any; assert.ok(r.plan, String(r)); o = withPlan(o, r.plan); const h = layOf(o).floors[0].walls.flatMap(w => w.holes).find(h => h.n === r.n)!; assert.ok(h.at - h.w / 2 > a && h.at + h.w / 2 < b, JSON.stringify(h)) }
  assert.equal(layOf(o).floors[0].walls.find(w => w.id === 1)!.holes.length, 3); assert.ok(Array.isArray(addHole(o, 0, 1, -150, 200)))
  // a wide door becomes a little narrower rather than landing in another room; the ghost shows the same place
  const c = low(cellar()), s = holeSpot(c, 0, 1, 140, 96)!; assert.ok(s.at > 92 && s.w >= 72 && s.w < 96); assert.equal((addHole(c, 0, 1, 140, 96) as any).plan.floors[0].walls[0].holes[0].w, s.w)
  const n = layOf(o).floors[0].walls.find(w => w.id === 1)!.holes[2].n, m = withPlan(o, moveHole(o, 0, n, 170)); assert.equal(layOf(m).floors[0].walls.find(w => w.id === 1)!.holes.length, 3)
})
test('outwards only the room that is pulled becomes larger', () => {
  const o = cellar(), a = pull(o, -150, 450, 0, -360); assert.equal(best(a, 'store')[0], -360); for (const u of ['mess', 'office', 'radio']) assert.deepEqual(best(a, u), best(o, u)); assert.equal(low(a).d.area.length, 2); assert.deepEqual(planIssues(low(a)).filter(q => q.bad), planIssues(low(o)).filter(q => q.bad)); assert.ok(buildHouse(a).prims.every(b => b.verts().length >= 4))
  // again, back a little, and all the way back
  const b = pull(a, -150, 450, 0, -480); assert.equal(best(b, 'store')[0], -480); assert.equal(low(b).d.area.length, 2); const c = pull(b, -150, 450, 0, -196); assert.deepEqual(best(c, 'store'), best(o, 'store')); assert.equal((low(c).d.area as any[]).length, 1)
  // its upper side now looks at the room behind and outwards: both follow
  const u = pull(b, -300, 450, 3, 660); assert.deepEqual(best(u, 'store'), [-480, 304, -108, 660]); assert.deepEqual(best(u, 'mess'), best(o, 'mess')); assert.equal(F(u).regions.length, F(o).regions.length); assert.ok(buildHouse(u).prims.every(b => b.verts().length >= 4)); assert.deepEqual(best(pull(u, -300, 450, 3, 596), 'store'), best(b, 'store'))
  // the room behind may grow beside it without the two running together
  const d = pull(b, 0, 700, 0, -480); assert.equal(best(d, 'radio')[0], -480); assert.equal(F(d).regions.length, F(o).regions.length); assert.deepEqual(best(d, 'store'), best(b, 'store'))
  assert.ok(Array.isArray(pullRoom(low(o), -150, 450, 0, -150)))
})
test('inwards only the wall beside the room moves', () => {
  const o = cellar(), n = F(o).regions.length, a = pull(o, -150, 450, 3, 660); assert.equal(best(a, 'store')[3], 660); assert.deepEqual(best(a, 'mess'), best(o, 'mess')); assert.deepEqual(best(a, 'office'), best(o, 'office')); assert.equal(F(a).regions.length, n)
  const b = pull(a, -150, 450, 3, 596); assert.deepEqual(best(b, 'store'), best(o, 'store')); assert.deepEqual(best(b, 'radio'), best(o, 'radio')); const c = pull(a, -150, 450, 3, 500); assert.equal(F(c).regions.length, n); assert.equal(best(c, 'store')[3], 500); assert.deepEqual(best(c, 'mess'), best(o, 'mess'))
  // sideways between two rooms, the door in the long wall stays
  const d = pull(o, 0, 450, 0, -140); assert.equal(best(d, 'mess')[0], -140); assert.equal(best(d, 'store')[2], -148); assert.deepEqual(best(d, 'radio'), best(o, 'radio')); assert.equal(F(d).walls.flatMap(w => w.holes).length, 1)
  // never through the next wall
  const e = pull(o, -150, 450, 3, 2000); assert.ok(best(e, 'radio')[3] === 788 && F(e).regions.length === n)
})
