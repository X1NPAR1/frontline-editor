import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { moreSpots, placeOf, planPosts } from '../src/core/posts.ts'
import { HPMAX, KINDS, logPos, logVal, manHp } from '../src/core/schema.ts'
import { eyeOf, mend, sees } from '../src/core/view.ts'
import { solidTest } from '../src/core/world.ts'
const house = (d = {}) => { const o = newObj(newProject(), 'house', [0, 0, 0], 0, { w: 640, l: 448, fl: 2, rooms: 2, stairs: true, dkind: 'locked', ...d }), h = buildHouse(o); return { o, h, hit: solidTest(h.prims as any) } }
const SIZES = [[384, 288], [640, 448], [900, 600], [1072, 784]]
test('whatever the size of the house, every cover that is left sees out over its edge', () => { for (const [w, l] of SIZES) for (const pane of ['', 'factory']) { const { o, hit } = house({ w, l, winset: { '*': { pane } } }), P = placeOf(o, null).posts.map(q => mend(hit, q, p => !hit(p[0], p[1], p[2], 14)))
  const C = P.filter(q => /cover_/.test(q.cls ?? '')); assert.ok(C.length > 3, `${w} ${pane}`); for (const q of C) assert.ok(sees(hit, q) > 1); assert.equal(P.some(q => q.kind === 'win'), pane === '') } })
test('a man too far behind the edge comes nearer, one before a wall gets no cover', () => {
  const hit = (x: number, y: number) => x > 18 && x < 30 && y > 40, a = mend(hit, { cls: 'node_cover_right', o: [0, 80, 0], yaw: 0 }, () => true); assert.ok(a.o[1] < 80 && a.o[1] > 40); assert.equal(eyeOf(a)[1], a.o[1] - 26)
  assert.equal(mend(hit, { cls: 'node_cover_stand', o: [0, 200, 0], yaw: 0 }, () => true).cls, 'node_pathnode')
})
test('there are more places to fight from than men, and none twice', () => { const { o } = house(), P = placeOf(o, null), L = planPosts(P, { fl: { 0: 2, 1: 2 } }), M = moreSpots(P, L, () => true); assert.ok(M.length > 10); assert.ok(M.some(q => q.kind === 'win') && M.some(q => q.kind === 'near')); const all = [...L, ...M]; all.forEach((a, i) => all.slice(i + 1).forEach(b => assert.ok(a.fl !== b.fl || Math.hypot(a.o[0] - b.o[0], a.o[1] - b.o[1]) >= 40))) })
test('the well of the stairs is closed at the back on the top floor', () => { for (const [w, l] of SIZES) for (const fl of [2, 3]) { const { h } = house({ w, l, fl }), z = (fl - 1) * 136, R = h.prims.filter(b => { const v = (b as any).verts() as number[][], y = v.map(q => q[1]), x = v.map(q => q[0]), lo = Math.min(...v.map(q => q[2])); return Math.abs(lo - z - 34) < 1 && Math.max(...x) - Math.min(...x) < 4 && Math.max(...y) - Math.min(...y) > 45 }); assert.equal(R.length, 1, `${w} ${fl}`) } })
test('health goes from 1 to 95000', () => { assert.equal(HPMAX, 95000); assert.equal(manHp({ hps: [95000] }, 0), 95000); assert.equal(manHp({ hps: [200000] }, 0), 95000); const f = KINDS.soldier.fields.find(q => q.k === 'hp')!; assert.equal(f.min, 1); assert.equal(f.max, 95000); assert.equal(logVal(0, 95000), 1); assert.equal(logVal(200, 95000), 95000); let last = 0; for (let i = 0; i <= 200; i++) { const v = logVal(i, 95000); assert.ok(v >= last); last = v } assert.ok(Math.abs(logVal(logPos(100, 95000), 95000) - 100) <= 10) })
