/** 0.45: raised huts, flags, turned furniture, doors to rooms left out, wall textures, rooms and houses one keeps */
import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse, layOf } from '../src/core/house.ts'
import * as E from '../src/core/planedit.ts'
import { FURN, FGROUPS } from '../src/core/plan.ts'
import { BUILT } from '../src/core/built.ts'
import { RUGS } from '../src/core/rugs.ts'
import { LOOKS, campPrims } from '../src/core/camp.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { carryLift } from '../src/core/lift.ts'
import { liftOf } from '../src/core/legs.ts'
import { readRoom, takeRoom, useRoom } from '../src/core/roomkeep.ts'
import { Ground } from '../src/core/world.ts'
import { trenchPrims } from '../src/core/trench.ts'
import type { Obj } from '../src/core/schema.ts'
const mk = (d: any = {}): Obj => { const o = newObj(newProject('x'), 'house', [0, 0, 0], 0, { w: 480, l: 384, fl: 1, ...d }); return { ...o, d: { ...o.d, plan: E.fullPlan(o) } } }
const solid = (b: any, m: string) => { if (!b.planes) return; const P = b.planes(), v = b.verts(); assert.ok(v.length >= 4, m + ': ' + v.length + ' corners'); for (const [n, d] of P) assert.ok(v.filter((q: any) => Math.abs(q[0] * n[0] + q[1] * n[1] + q[2] * n[2] - d) < .1).length >= 3, m + ': a side with no face') }
const two = () => { const o = mk(), r = E.addWall(o, 0, 'x', 0, -240, 240) as any; assert.ok(r.plan, 'wall'); return { o: E.withPlan(o, r.plan), id: r.id as number } }

test('every flag, sign and camp thing makes sound blocks', () => { for (const q of LOOKS) for (const shown of [false, true]) { const l = campPrims({ d: { look: q.id } } as any, shown); assert.ok(l.length, q.id); l.forEach(b => solid(b, q.id)) } })
test('raised huts have steps at the door and nothing hangs in the air wrongly', () => {
  for (const legs of ['posts', 'boards']) for (const legh of [24, 40, 96, 160]) { const o = mk({ style: 'hut', legs, legh }), h = buildHouse(o, false); assert.equal(liftOf(o), legh); assert.ok(h.prims.length > 20); h.prims.forEach((b: any) => solid(b, legs + legh)) }
})
test('all ready huts can be built', () => { const l = PRESET_HOUSES.filter((p: any) => p.side === 'camp'); assert.equal(l.length, 8); for (const p of l as any[]) { const o = mk({ ...p.d, plan: undefined }); buildHouse(o, false).prims.forEach((b: any) => solid(b, p.id ?? p.k)) } })
test('things in a house go up with it', () => { const a = { ...mk(), id: 'h' }, m = { ...newObj(newProject('x'), 'prop', [20, 20, 8]), id: 'm' }, b = { ...a, d: { ...a.d, legs: 'posts', legh: 48 } }, r = carryLift([a, m] as any, [b, m] as any); assert.equal(r.find(q => q.id === 'm')!.p[2] - m.p[2], 48) })
test('every block thing and rug is in the list and stands at any angle', () => {
  const o = mk(), G = new Set(FGROUPS.map(g => g[0])); for (const f of FURN) assert.ok(G.has(f.g), f.m + ' has a group ' + f.g)
  for (const m of [...Object.keys(BUILT), ...Object.keys(RUGS)]) { assert.ok(FURN.some(f => f.m === m), m); const a = E.addItem(o, 0, m, 0, 0), h = E.withPlan(o, a.plan); for (const y of [0, 37, 90, 211]) { const p = E.yawItem(h, 0, a.id, y); buildHouse(E.withPlan(o, p), false).prims.forEach((b: any) => solid(b, m + y)) } }
})
test('a thing keeps the angle one gives it, and turns by steps', () => { const o = mk(), a = E.addItem(o, 0, 'nightstand', 0, 0), h = E.withPlan(o, E.yawItem(E.withPlan(o, a.plan), 0, a.id, 37)); assert.equal((h.d.plan as any).floors[0].items[0].yaw, 37); assert.equal(E.turnItem(h, 0, a.id, 15).floors[0].items[0].yaw, 45, 'steps meet the round angles') })
test('a ceiling lamp hangs under the ceiling', () => { const o = mk(), a = E.addItem(o, 0, 'chandalier', 0, 0); assert.ok(a.plan.floors[0].items[0].z > 100) })
test('a door beside a room that is left out stays, locked', () => {
  const { o, id } = two(), shut = E.withPlan(o, E.setRoom(o, 0, 0, 100, { shut: true })), r = E.addHole(shut, 0, id, 0, 56) as any; assert.ok(r.plan, 'it can be put'); assert.equal(r.fake, true)
  const h = E.withPlan(shut, r.plan), w = layOf(h).floors[0].walls.find(q => q.id === id)!; assert.ok(!w.holes.some(q => q.n === r.n) || w.blind?.some(q => q.h.n === r.n)); assert.ok(w.blind?.some(q => q.h.n === r.n && q.h.fake)); buildHouse(h, false).prims.forEach((b: any) => solid(b, 'locked'))
  const off = E.withPlan(h, E.showDoors(h, 0, [r.n], false)); assert.ok(!layOf(off).floors[0].walls.find(q => q.id === id)!.blind?.some(q => q.h.fake)); const open = E.withPlan(h, E.setRoom(h, 0, 0, 100, { shut: undefined })); assert.ok(layOf(open).floors[0].walls.find(q => q.id === id)!.holes.some(q => q.n === r.n), 'open again when the room is made')
})
test('each side of an inner wall has its own texture', () => { const { o, id } = two(), sh = 'test/one', p = E.skinWall(o, 0, id, 0, sh), t = JSON.stringify(buildHouse(E.withPlan(o, p), false).prims); assert.ok(t.includes(sh)); assert.ok(!JSON.stringify(buildHouse(o, false).prims).includes(sh)); const q = E.skinWall(E.withPlan(o, p), 0, id, 0, ''); assert.ok(!JSON.stringify(q).includes(sh)) })
test('a room can be kept and put into another house', () => {
  let o = mk(); for (const [m, x, y] of [['workdesk', -200, 0], ['bed', 180, 120], ['#rug', 0, 0]] as const) { if (!FURN.some(f => f.m === m)) continue; o = E.withPlan(o, E.addItem(o, 0, m, x, y).plan) } o = E.withPlan(o, E.setRoom(o, 0, 0, 0, { wall: 'test/w', floor: 'test/f' }))
  const k = takeRoom(o, 0, 0, 0, 'Odam')!; assert.equal(k.name, 'Odam'); assert.ok(k.items.length >= 1); assert.deepEqual(readRoom(JSON.parse(JSON.stringify(k))), JSON.parse(JSON.stringify(k)))
  for (const s of [{ w: 480, l: 384 }, { w: 700, l: 600 }, { w: 384, l: 480 }, { w: 200, l: 200 }]) { const h = mk(s), q = useRoom(h, 0, 0, 0, k)!, n = E.withPlan(h, q.plan), r = layOf(n).floors[0].at(0, 0)!; assert.equal(r.set.wall, 'test/w'); assert.equal(r.set.name, 'Odam'); assert.equal(q.plan.floors[0].items.length + q.left, k.items.length); for (const i of q.plan.floors[0].items) assert.equal(E.itemClash(n, 0, i), null); buildHouse(n, false).prims.forEach((b: any) => solid(b, 'room')) }
})
test('a broken room file is refused', () => { for (const v of [null, {}, { name: 'a' }, { name: 'a', w: 1, l: 1, set: {}, items: 3 }]) assert.equal(readRoom(v), null) })
test('names of kept things do not break an old house', () => { const o = mk({ fl: 2, style: 'village' }); assert.equal(liftOf(o), 0) })
test('a raised house keeps its posts when a room gets a floor of its own', () => { for (const legs of ['posts', 'boards']) { const o = mk({ style: 'hut', legs, legh: 96 }), n = (q: Obj) => buildHouse(q, false).prims.filter((b: any) => Math.min(...b.verts().map((v: any) => v[2])) < -95).length, h = E.withPlan(o, E.setRoom(o, 0, 0, 0, { floor: 'test/f' })); assert.equal(n(h), n(o)); assert.ok(JSON.stringify(buildHouse(h, false).prims).includes('test/f')) } })
test('on a slope the floor of a trench ends on the ground, over its whole width', () => {
  for (const [ax, ay] of [[.2, 0], [0, .25], [-.2, .2], [.3, -.25]]) { const p = newProject('x'), T = p.terrain; for (let j = 0; j < T.n; j++) for (let k = 0; k < T.n; k++) T.h[j * T.n + k] = (k - T.n / 2) * T.cell * ax + (j - T.n / 2) * T.cell * ay
    p.objs.push(newObj(p, 'trench', [30, 40, 0], 0, { deep: 52, w: 88, pts: [[0, 0], [500, -60], [620, 480]] })); const g = new Ground(p), B = trenchPrims(g.trenches, 0, (x, y) => g.bare(x, y)), P = g.trenches[0].P
    for (const [e, c] of [[P[0], P[0].a], [P.at(-1)!, P.at(-1)!.b]] as any) { let n = 0; for (const f of B.floor) for (const r of f.rows) { if (r.length !== 5 || Math.hypot(r[2][0] - c[0], r[2][1] - c[1]) > .1) continue; n++; for (const v of r) assert.ok(Math.abs(v[2] - g.bare(v[0], v[1])) < .2, `${v[2]} ${g.bare(v[0], v[1])}`) } assert.ok(n > 0) } }
})
test('every face is written with all its numbers', () => { const l = [...LOOKS.flatMap(q => [false, true].flatMap(v => campPrims({ d: { look: q.id } } as any, v))), ...PRESET_HOUSES.filter((p: any) => p.side === 'camp').flatMap((p: any) => buildHouse(mk({ ...p.d, plan: undefined }), false).prims)] as any[]; for (const b of l) for (const f of b.faces ?? []) assert.ok(f.t.length >= 8, f.sh + ' ' + f.t) })
