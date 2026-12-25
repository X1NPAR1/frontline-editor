import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { besideDoor, garrisons, placeOf, planNeeds, planPosts } from '../src/core/posts.ts'
import type { Post, Stock } from '../src/core/posts.ts'
import { STEPS, newScene, putScene, whenOf } from '../src/core/quick.ts'
import { solidTest } from '../src/core/world.ts'
const house = (d = {}) => { const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, { w: 640, l: 448, fl: 2, rooms: 2, stairs: true, ...d }); p.objs.push(o); return { p, o } }
const apart = (L: Post[]) => L.forEach((a, i) => L.slice(i + 1).forEach(b => assert.ok(a.fl !== b.fl || Math.hypot(a.o[0] - b.o[0], a.o[1] - b.o[1]) >= 44)))
test('every door of a house is listed with a name of its own, and has places beside it', () => { const { o } = house(), P = placeOf(o, null); assert.equal(P.floors, 2); assert.ok(P.doors.some(d => d.inner)); assert.ok(P.doors.some(d => !d.inner)); assert.equal(new Set(P.doors.map(d => d.l[0])).size, P.doors.length); for (const d of P.doors) assert.ok(d.n >= (d.inner ? 2 : 1) /* where the leaf opens nobody stands */, d.key + ' ' + d.n) })
test('nobody stands in a wall', () => { for (const d of [{}, { w: 900, fl: 3 }, { annex: { side: 1, w: 224, l: 224, fl: 1, roof: 'gable', off: 0 } }]) { const { o } = house(d), hit = solidTest(buildHouse(o).prims as any), P = placeOf(o, null), ok = (q: Post) => !hit(q.o[0], q.o[1], q.o[2], 14); for (const q of P.doors) assert.ok(P.posts.filter(z => z.door === q.key && ok(z)).length >= 1, q.key); assert.ok(planPosts(P, {}, ok).length >= 10) } })
test('the numbers for doors and floors are kept, the first ones are filled first', () => {
  const { o } = house(), P = placeOf(o, null), a = P.doors.find(d => !d.inner && d.n >= 2)!, b = P.doors.find(d => d.inner)!, L = planPosts(P, { doors: { [a.key]: 2, [b.key]: 1 }, fl: { 1: 3 } })
  assert.deepEqual(L.slice(0, 3).map(q => q.door), [...P.doors.filter(d => [a.key, b.key].includes(d.key)).flatMap(d => d === a ? [a.key, a.key] : [b.key])]); assert.equal(L.filter(q => q.door === a.key).length, 2); assert.equal(L.filter(q => q.door === b.key).length, 1); assert.equal(L.filter(q => q.fl === 1).length, 3); apart(L)
  assert.ok(!planPosts(P, { doors: { [a.key]: 0 } }).some(q => q.door === a.key)); assert.ok(!planPosts(P, { fl: { 0: 0 } }).some(q => q.fl === 0)); assert.equal(planNeeds(P, { doors: { [a.key]: 2 }, fl: { 0: 1, 1: 3 } }, true), 6)
})
test('without numbers every entrance gets a man first', () => { const { o } = house(), P = placeOf(o, null), out = P.doors.filter(d => !d.inner), L = planPosts(P, {}); assert.deepEqual(new Set(L.slice(0, out.length).map(q => q.door)), new Set(out.map(d => d.key))); apart(L) })
test('he looks at the doorway from behind its edge', () => { for (const [a, b] of [[[-30, -6, 0], [30, 6, 110]], [[-6, -30, 0], [6, 30, 110]]] as any) for (const q of besideDoor(a, b, [0, 200, 0])) { const r = q.yaw * Math.PI / 180, f = [Math.cos(r), Math.sin(r)], left = -f[1] * -q.o[0] + f[0] * -q.o[1]; assert.ok(f[0] * -q.o[0] + f[1] * -q.o[1] > 0); assert.equal(q.cls, 'node_cover_' + (left > 0 ? 'left' : 'right')) } })
test('a building of the game: doors, storeys and windows out of its own points', () => {
  const n = (x: number, y: number, z: number, cls = 'node_pathnode') => ({ cls, o: [x, y, z] as [number, number, number], yaw: 0 }), S: Stock = { nodes: [n(0, 0, 0), n(100, 0, 0), n(200, 40, 0, 'node_cover_crouch'), n(0, 0, 150), n(150, 0, 150)], doors: [[-30, -106, 0, 30, -94, 110]], wins: [{ key: 'q', p: [210, 60, 40], w: 40, h: 50, yaw: 0 } as any] }
  const p = newProject(), o = newObj(p, 'building', [0, 0, 0], 0, { b: 'x' }), P = placeOf(o, S); assert.equal(P.floors, 2); assert.equal(P.doors.length, 1); assert.equal(P.doors[0].n, 4); assert.equal(P.posts.filter(q => q.kind === 'win').length, 1); assert.equal(planPosts(P, { fl: { 1: 2 } }).filter(q => q.fl === 1).length, 2); assert.equal(placeOf({ ...o, d: { ...o.d, noin: true } }, S).posts.length, 0)
})
test('the step of a scene becomes the action, also with the gun', () => {
  const { p, o } = house(), z = newObj(p, 'zone', [900, 0, 0], 0), m = newObj(p, 'soldier', [500, 0, 0], 0), s = newScene(p, 'M'); p.objs.push(z, m); s.when = whenOf(z)!; s.steps = [{ t: 'garrison', a: { u: m.id, o: o.id, plan: { fl: { 1: 1 } }, gun: 'mg1' } }, { t: 'follow', a: { u: m.id, dist: 110 } }]
  const q = putScene(p, s), G = garrisons(q); assert.equal(G.length, 1); assert.equal(G[0].m, 'mg1'); assert.equal(G[0].relief, true); assert.deepEqual(G[0].plan, { fl: { 1: 1 } }); assert.equal(q.events[0].acts.at(-1)!.a.dist, 110); assert.ok(STEPS.follow.s(i => i, { u: 'a', dist: 110 })[0].includes('yanımda'))
})
