import test from 'node:test'
import assert from 'node:assert/strict'
import { cellarOf, setCellar } from '../src/core/cellar.ts'
import * as C from '../src/core/cellaredit.ts'
import { insideOf, wingFar, wingOf } from '../src/core/cellarshape.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse, pitOf } from '../src/core/house.ts'
import { addItem, addWall, itemClash, planIssues } from '../src/core/planedit.ts'
import { furnitureBox } from '../src/core/rooms.ts'
import { houseNet } from '../src/core/ways.ts'
import { Ground } from '../src/core/world.ts'
import type { Obj } from '../src/core/schema.ts'
import type { Rect } from '../src/core/plan.ts'

const house = (d: any): Obj => newObj(newProject(), 'house', [0, 0, 0], 0, { noin: false, w: 640, l: 416, fl: 1, ...d }), low = (o: Obj) => cellarOf(o, pitOf(o))
const step = (o: Obj, v: any): Obj => { assert.ok(!Array.isArray(v), String(v)); const { i: _i, ...d } = v; return setCellar(o, pitOf(o), d) }
const add = (o: Obj, a: [number, number], b: [number, number], k: C.PartKind) => step(o, C.addPart(low(o), C.fitPart(low(o), a, b, k), k))
const big = (bod: string) => { let o = house({ bod }); o = add(o, [320, -100], [700, 150], 'room'); o = add(o, [500, 130], [500, 600], 'tunnel'); o = add(o, [300, 610], [760, 900], 'room'); o = add(o, [-600, -190], [-300, 0], 'open'); return add(o, [-250, 205], [40, 420], 'open') }

test('a wall drawn in a cellar with stairs stays', () => { let o = house({ bod: 'stairs' }); const r = addWall(low(o), 0, 'x', -60, 100, 300) as any; o = setCellar(o, pitOf(o), { plan: r.plan }); assert.ok(low(o).d.plan.floors[0].walls.some((w: any) => w.id === r.id && !w.own)) })
test('a cellar nobody shaped is the same as before', () => { for (const bod of ['stairs', 'hatch']) { const o = house({ bod }); assert.equal(low(o).d.area, undefined); assert.equal(low(o).d.w, 640); assert.equal(wingOf(o), null) } })
test('rooms, tunnels and wide places are joined, closed all round and lit', () => {
  for (const bod of ['stairs', 'hatch']) { const o = big(bod), c = low(o), P = c.d.area as Rect[], h = buildHouse(o); assert.equal(P.length, 6); assert.deepEqual(planIssues(c), [], bod); assert.ok(h.prims.every(b => b.verts().length >= 4))
    const B = h.prims.filter(b => !/ladder|clip/.test(b.faces[0].sh)).map(b => { const v = b.verts(); return [0, 1, 2].map(k => [Math.min(...v.map(q => q[k])), Math.max(...v.map(q => q[k]))]) }), solid = (x: number, y: number, z: number) => B.some(b => x > b[0][0] - .01 && x < b[0][1] + .01 && y > b[1][0] - .01 && y < b[1][1] + .01 && z > b[2][0] - .01 && z < b[2][1] + .01), r = pitOf(o)!.rect
    for (let x = -650; x < 800; x += 13) for (let y = -230; y < 920; y += 13) { const wide = P.some(q => x > q[0] - 11 && x < q[2] + 11 && y > q[1] - 11 && y < q[3] + 11); if (!wide) continue; assert.ok(solid(x, y, -140), `floor ${x} ${y}`)
      if (!insideOf(P, x, y)) { for (const z of [-130, -90, -40, -20]) assert.ok(solid(x, y, z), `${bod} wall ${x} ${y} ${z}`) } else if (!(x > r[0] - 1 && x < r[2] + 1 && y > r[1] - 1 && y < r[3] + 1)) assert.ok(solid(x, y, -18) || solid(x, y, -9), `${bod} ceiling ${x} ${y}`) }
    // outside the house nothing comes up through the ground
    for (const b of B) if (b[2][0] < -100 && (b[0][0] > 330 || b[1][0] > 220 || b[0][1] < -330)) assert.ok(b[2][1] <= -10, String(b))
    for (const q of h.props) { const b = q.solid && q.p[2] < -100 ? furnitureBox(q) : null; if (b && !insideOf([[-320, -208, 320, 208]], (b[0] + b[1]) / 2, (b[2] + b[3]) / 2)) { assert.ok(b[5] < -23, q.model + ' ' + b[5]); assert.ok(insideOf(P, b[0] + 2, b[2] + 2) && insideOf(P, b[1] - 2, b[3] - 2), q.model) } }
    const deep = h.nodes.filter(n => n[2] < -100); assert.ok(deep.every(n => insideOf(P, n[0], n[1]))); assert.ok(deep.some(n => n[1] > 650) && deep.some(n => n[0] < -400)); const lost = houseNet(o, h).lost.filter(n => n[2] < -100).length; assert.ok(lost < deep.length / 4, lost + '/' + deep.length); assert.ok(h.lights.filter(q => q.p[2] < 0).length >= 5) }
})
test('parts are pulled, moved and deleted with what stands in them', () => {
  let o = big('stairs'); const n0 = low(o).d.plan.floors[0].walls.length; let c = low(o); const it = addItem(c, 0, 'crate_misc1', 600, 800); o = setCellar(o, pitOf(o), { plan: it.plan }); c = low(o)
  assert.ok(Array.isArray(C.dropPart(c, 2)), 'the tunnel holds the far room'); assert.ok(Array.isArray(C.movePart(c, 3, 900, 0)))
  const was = low(o).d.area[3] as Rect, m = step(o, C.movePart(c, 3, 40, 0)), now = low(m).d.area[3] as Rect; assert.ok(now[0] > was[0]); assert.equal(low(m).d.plan.floors[0].items[0].x - c.d.plan.floors[0].items[0].x, now[0] - was[0])
  const d = step(o, C.dropPart(c, 3)); assert.equal(low(d).d.area.length, 5); assert.equal(low(d).d.plan.floors[0].items.length, 0); assert.ok(low(d).d.plan.floors[0].walls.length < n0)
  const s = step(o, C.pullSide(c, 0, 1, -400)); assert.equal(low(s).d.area[0][1], -400); assert.deepEqual(planIssues(low(s)), []); const back = step(s, C.dropPart(low(s), 0)); assert.equal(back.d.base.main, undefined)
  // the way down never loses its place
  const z = low(o).d.need as Rect, k = low(step(house({ bod: 'stairs' }), C.pullSide(low(house({ bod: 'stairs' })), 0, 1, 180))); assert.ok(k.d.area[0][1] <= z[1] + .1)
})
test('nothing far from the cellar, too small or in the wall', () => { const c = low(house({ bod: 'hatch' })); for (const [a, b] of [[[900, 900], [1100, 1100]], [[300, 0], [340, 30]]] as any) assert.ok(Array.isArray(C.addPart(c, C.fitPart(c, a, b, 'open'), 'open'))); const o = big('hatch'), i = { id: 77, m: 'crate_misc1', x: 312, y: 300, z: 0, yaw: 0 }; assert.ok(itemClash(low(o), 0, i as any)) })
test('earth lies over a cellar that reaches out below a hollow', () => { const p = newProject('x', 65), T = p.terrain as any; for (let j = 0; j < T.n; j++) for (let i = 0; i < T.n; i++) T.h[j * T.n + i] = i > T.n / 2 + 4 ? -200 : 0; const a = { ...big('stairs'), id: 'o1' }, g = new Ground({ ...p, objs: [a] }), w = wingOf(a)!, z = g.at(0, 0); let n = 0; for (let x = -640; x < 800; x += 40) for (let y = -230; y < 920; y += 40) if (wingFar(w, x, y) < 1) { n++; assert.ok(g.at(x, y) >= z - .5, `${x} ${y} ${g.at(x, y)}`) } assert.ok(n > 40) })

