import { zOf } from '../src/core/storey.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { buildHouse, doorsOf, layOf, planOf, openings, FLOOR_H } from '../src/core/house.ts'
import { emptyFloor, layFloor } from '../src/core/plan.ts'
import type { Plan } from '../src/core/plan.ts'
import type { L } from '../src/core/schema.ts'
import * as E from '../src/core/planedit.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { ROOMS } from '../src/core/rooms.ts'
import { furnitureBox } from '../src/core/rooms.ts'
import { houseNet, houseWays } from '../src/core/ways.ts'
const house = (d: any = {}): any => ({ id: 'h', t: 'house', name: '', p: [0, 0, 0], yaw: 0, d: { style: 'white', w: 416, l: 320, fl: 1, roof: 'gable', use: 'home', rooms: 0, seed: 5, plan: { stair: null, floors: [emptyFloor(), emptyFloor()] }, ...d } })
const ROOMNAMES = Object.keys(ROOMS)
const ok = <T,>(v: T): Exclude<T, L> => { assert.ok(!Array.isArray(v), String(v)); return v as Exclude<T, L> }
const solidAt = (h: any, p: number[]) => h.prims.some((b: any) => !/clip/.test(b.faces[0].sh) && b.planes().every(([n, d]: any) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] - d < -.01))

test('an empty drawing is one room, a wall makes two, a crossing one four', () => {
  let o = house(); assert.equal(layOf(o).floors[0].regions.length, 1)
  const a = ok(E.addWall(o, 0, 'y', 72, -160, 160)); o = E.withPlan(o, a.plan); assert.equal(layOf(o).floors[0].regions.length, 2)
  const b = ok(E.addWall(o, 0, 'x', 0, -196, 196)); o = E.withPlan(o, b.plan); const F = layOf(o).floors[0]; assert.equal(F.regions.length, 4)
  for (const s of F.strips) for (const q of F.strips) if (s !== q) assert.ok(s.x1 <= q.x0 + .01 || q.x1 <= s.x0 + .01 || s.y1 <= q.y0 + .01 || q.y1 <= s.y0 + .01, 'walls never share space')
})
test('walls meet in a corner and in a T without a gap', () => {
  const W: any = [{ id: 1, dir: 'x', c: 0, a: -100, b: 40, holes: [] }, { id: 2, dir: 'y', c: 40, a: 0, b: 148, holes: [] }], F = layFloor({ walls: [...W, { id: 3, dir: 'x', c: 80, a: 40, b: 196, holes: [] }], rooms: [], items: [] }, 196, 148)
  for (const [x, y] of [[38, 2], [42, -2], [40, 80], [46, 80]]) assert.ok(F.strips.some(s => x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1), x + ',' + y)
})
test('a drawn wall stands in the game, its doorway is free, a door can hang in it', () => {
  let o = house(); o = E.withPlan(o, ok(E.addWall(o, 0, 'x', 10, -196, 196)).plan); const w = o.d.plan.floors[0].walls[0], q = ok(E.addHole(o, 0, w.id, 30, 56)); o = E.withPlan(o, q.plan); const h = buildHouse(o, false), c = w.c, at = o.d.plan.floors[0].walls[0].holes[0].at
  assert.ok(solidAt(h, [-100, c, 60])); assert.ok(!solidAt(h, [at, c, 60])); assert.ok(solidAt(h, [at, c, 120])); assert.equal(h.gaps.length, 1)
  for (const style of ['open', 'kick']) for (const two of [false, true]) { const d = buildHouse({ ...o, d: { ...o.d, dset: { [`i-0-${q.n}`]: { kind: style, two } } } }); assert.equal(d.doors.filter(x => x.key.startsWith('i-')).length, two ? 2 : 1); assert.ok(d.doors.every(x => Math.abs(x.mid[1] - c) < 30 || !x.key.startsWith('i-'))) }
  assert.ok(doorsOf({ ...o, d: { ...o.d, dset: { [`i-0-${q.n}`]: { kind: 'open' } } } }).some(d => /^İç kapı/.test(d.l[0])))
})
test('a man at a doorway looks through it and has the wall on the right side', () => {
  for (const dir of ['x', 'y'] as const) { let o = house(); o = E.withPlan(o, ok(E.addWall(o, 0, dir, 72, -196, 196)).plan); const w = o.d.plan.floors[0].walls[0]; o = E.withPlan(o, ok(E.addHole(o, 0, w.id, 0, 56)).plan); const C = o.d.plan.floors[0].walls[0], at = C.holes[0].at, l = buildHouse(o).covers.filter(c => /left|right/.test(c.cls) && !c.out && Math.abs((dir === 'x' ? c.o[1] : c.o[0]) - C.c) < 23 && Math.abs((dir === 'x' ? c.o[0] : c.o[1]) - at) < 70); assert.equal(l.length, 4)
    for (const c of l) { const r = c.yaw * Math.PI / 180, to = dir === 'x' ? [at - c.o[0], C.c - c.o[1]] : [C.c - c.o[0], at - c.o[1]], side = Math.cos(r) * to[1] - Math.sin(r) * to[0], front = Math.cos(r) * to[0] + Math.sin(r) * to[1]; assert.ok(front > 0); assert.equal(c.cls, side > 0 ? 'left' : 'right') } }
})
test('walls keep clear of windows and doors, stairs of walls and doors', () => {
  const o = house({ fl: 2 }); for (let c = -190; c < 190; c += 13) { const r = ok(E.addWall(o, 0, 'y', c, -160, 160)), w = r.plan.floors[0].walls[0]; for (const s of [0, 2]) for (const q of openings(o, s, 0)) assert.ok(Math.abs(q.c - w.c) >= q.hw + 4) }
  const st = ok(E.putStair(o, 0, 150)), p = E.withPlan(o, { ...o.d.plan, stair: st }); assert.deepEqual(E.planIssues(p).filter(i => i.bad), []); const z = E.stairZone(p, 0)!; assert.ok(Array.isArray(E.addWall(p, 1, 'y', (z[0] + z[2]) / 2, -160, 160)))
})
test('the stairs work on all four walls and both ways: steps rise, the hole is above them, the head is free', () => {
  for (const s of [0, 1, 2, 3]) for (const flip of [false, true]) {
    const o = house({ w: 480, l: 480, fl: 3, bays: { '0-0-1': 0, '0-0-2': 2 } }); o.d.plan = { floors: [emptyFloor(), emptyFloor(), emptyFloor()], stair: { s, a: -100, flip } } as Plan; const h = buildHouse(o, false), N = h.nodes.filter(n => n[2] > 5 && n[2] < 130).sort((a, b) => a[2] - b[2]); assert.equal(N.length, 1)
    const z = E.stairZone(o, 0)!; for (const n of N) { assert.ok(n[0] > z[0] && n[0] < z[2] && n[1] > z[1] && n[1] < z[3]); assert.ok(solidAt(h, [n[0], n[1], n[2] - 14]), 'a step below'); for (const d of [30, 60, 68]) assert.ok(!solidAt(h, [n[0], n[1], n[2] + d]), 'free above ' + s + flip + d) }
    assert.ok(!h.prims.some(b => { const v = b.verts(); return v.length < 6 || v.flat().some(x => !isFinite(x)) }))
  }
})
test('every room gets its own wallpaper, floor and ceiling', () => {
  let o = house({ fl: 2 }); o = E.withPlan(o, ok(E.addWall(o, 0, 'y', 72, -160, 160)).plan); o = E.withPlan(o, E.setRoom(o, 0, 150, 0, { wall: 'T/wall', floor: 'T/floor', ceil: 'T/ceil' })); const h = buildHouse(o, false), has = (sh: string, k: number, up: number) => h.prims.flatMap(b => b.faces.map((f, i) => ({ f, n: b.planes()[i][0], v: b.verts() }))).filter(q => q.f.sh === sh), W = has('T/wall', 0, 0)
  assert.ok(new Set(W.map(q => q.n.map(Math.round).join())).size >= 4, 'on all four sides'); assert.ok(has('T/floor', 2, 1).every(q => q.n[2] > .9)); assert.ok(has('T/ceil', 2, -1).every(q => q.n[2] < -.9)); assert.ok(has('T/floor', 0, 0).length && has('T/ceil', 0, 0).length)
  assert.ok(has('T/floor', 0, 0).every(q => Math.min(...q.v.map(v => v[0])) > 60))
})
test('furniture: back to the wall, small things on the table and along with it', () => {
  let o = house(); const a = E.addItem(o, 0, 'bookshelvewide', 0, 130); o = E.withPlan(o, a.plan); const b = o.d.plan.floors[0].items[0]; assert.equal(b.yaw, 270); assert.ok(148 - E.boxOf(b)[3] < 4 && 148 - E.boxOf(b)[3] >= 1)
  const t = E.addItem(o, 0, 'longdiningtable', 0, 0); o = E.withPlan(o, t.plan); const v = E.addItem(o, 0, 'vaseflowers', 6, 10); o = E.withPlan(o, v.plan); assert.equal(o.d.plan.floors[0].items.at(-1).z, 35)
  o = E.withPlan(o, E.moveItem(o, 0, t.id, 60, -20)); const m = o.d.plan.floors[0].items; assert.equal(Math.round(m[2].x - m[1].x), 6); assert.equal(Math.round(m[2].y - m[1].y), 10)
  const p = E.addItem(o, 0, 'austriapicbg1', -190, -60); assert.equal(p.plan.floors[0].items.at(-1)!.yaw, 0); assert.equal(buildHouse(E.withPlan(o, p.plan)).props.filter(q => q.model === 'austriapicbg1').length, 1)
  assert.ok(E.itemClash(o, 0, { id: 99, m: 'fullbed', x: 0, y: -120, z: 0, yaw: 90 }), 'not in front of the door')
})
test('a room without a way in is reported and one press opens it', () => {
  let o = house({ bays: { '2-0-2': 0 } }); o = E.withPlan(o, ok(E.addWall(o, 0, 'y', 72, -160, 160)).plan); const i = E.planIssues(o); assert.equal(i.length, 1); assert.ok(i[0].room); o = E.withPlan(o, ok(E.openRoom(o, 0, i[0].x, i[0].y))); assert.deepEqual(E.planIssues(o), [])
  assert.ok(E.planIssues(house({ fl: 2 })).some(q => q.bad && /merdiven/.test(q.l[0])))
})
test('automatic furniture can be taken over: same things, now movable', () => {
  let o = house(); o = E.withPlan(o, E.setRoom(o, 0, 0, 0, { use: 'living' })); const a = buildHouse(o), t = E.takeOver(o, 0, 0, 0); assert.ok(t.n > 8); const b = buildHouse(E.withPlan(o, t.plan)), L = (h: any) => [...h.props, ...h.built].map((p: any) => p.model).filter((m: string) => !/bulb/.test(m)).sort().join(); assert.equal(L(a), L(b)); for (const use of ROOMNAMES) for (const [w, l] of [[416, 320], [640, 480]]) { let q = house({ w, l }); q = E.withPlan(q, E.setRoom(q, 0, 0, 0, { use })); q = E.withPlan(q, E.takeOver(q, 0, 0, 0).plan); assert.deepEqual(E.planIssues(q).map(i => i.l[1]), [], use + w) } assert.equal(E.clearItems(E.withPlan(o, t.plan), 0, 0, 0).floors[0].items.length, 0)
})
test('another storey can be copied together with its doors', () => {
  let o = house({ fl: 2 }); o = E.withPlan(o, ok(E.addWall(o, 0, 'y', 72, -160, 160)).plan); const q = ok(E.addHole(o, 0, o.d.plan.floors[0].walls[0].id, 0, 56)); o = E.withPlan(o, q.plan); o.d.dset = { [`i-0-${q.n}`]: { kind: 'kick' } }; const p = E.copyFloor(o, 0, 1), D = E.copyDoors(o, p, 0, 1); assert.equal(Object.keys(D).length, 2); assert.equal(buildHouse({ ...o, d: { ...o.d, plan: p, dset: D } }).doors.filter(d => d.kind === 'kick').length, 2)
})
test('all ready buildings can be opened as a drawing', () => {
  for (const h of PRESET_HOUSES) { const o = { id: 'h', t: 'house', name: '', p: [0, 0, 0], yaw: 0, d: h.d } as any, q = E.withPlan(o, planOf(o)), a = buildHouse(o), b = buildHouse(q); assert.deepEqual(a.gaps.map(g => g.key).sort(), b.gaps.map(g => g.key).sort(), h.id); assert.deepEqual(a.doors.map(g => g.key).sort(), b.doors.map(g => g.key).sort(), h.id); assert.deepEqual(E.planIssues(q).filter(i => i.bad).map(i => i.l[1]), [], h.id) }
})
test('the houses to start with have no faults, every room can be walked to', () => {
  for (const s of E.STARTS) { const o = { id: 'h', t: 'house', name: '', p: [0, 0, 0], yaw: 0, d: s.d } as any, h = buildHouse(o); assert.deepEqual(E.planIssues(o).map(i => i.l[1]), [], s.id); const F = layOf(o).floors; for (const [f, q] of F.entries()) for (const r of q.regions) assert.ok(h.nodes.some(n => Math.abs(n[2] - zOf(o, f)) < 3 && q.at(n[0], n[1]) === r), s.id); houseWays(o, h) }
})
test('a smaller house drops what no longer fits, a saved one is read back', () => {
  let o = house({ w: 640, l: 480 }); o = E.withPlan(o, ok(E.addWall(o, 0, 'y', 200, -240, 240)).plan); o = E.withPlan(o, E.addItem(o, 0, 'couch', 280, 0).plan); const s = { ...o, d: { ...o.d, w: 320, l: 256 } }; assert.equal(layOf(s).floors[0].walls.length, 0); assert.ok(!buildHouse(s).props.some(p => p.model === 'couch'))
  assert.deepEqual(E.readKept(JSON.parse(JSON.stringify({ name: 'A', d: o.d })))!.d.plan, o.d.plan); for (const v of [null, {}, { d: { w: 9, l: 300, fl: 1 } }, { d: { w: 300, l: 300, fl: 1, plan: { floors: [1] } } }]) assert.equal(E.readKept(v), null)
})
test('furniture that parts a large room leaves a way to every window', () => {
  const W = (id: number, c: number): any => ({ id, dir: 'y', c, a: -380, b: 380, holes: [{ n: id, at: 296, w: 56, k: 'way' }] })
  for (const seed of [220, 5]) for (const use of ['office', 'study', 'store', 'radio']) {
    const o = house({ w: 1072, l: 784, fl: 1, style: 'stalinbrick', use: 'office', seed, plan: { stair: null, floors: [{ walls: [W(0, -178.67), W(1, 178.67)], rooms: [[-351, 'office'], [0, 'radio'], [351, use]].map(([x, u]) => ({ x, y: -26, use: u })), items: [] }] } }), h = buildHouse(o), box = h.props.filter(p => p.solid).map(p => furnitureBox(p)).filter(b => b && b[5] > 19) as number[][]
    const open = (x: number, y: number) => !solidAt(h, [x, y, 40]) && !box.some(b => x > b[0] - 14 && x < b[1] + 14 && y > b[2] - 14 && y < b[3] + 14)
    const clear = (a: number[], b: number[]) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > 200) return false; for (let i = 0; i <= d; i += 6) if (!open(a[0] + (b[0] - a[0]) * i / (d || 1), a[1] + (b[1] - a[1]) * i / (d || 1))) return false; return true }
    const net = houseNet(o, h), N = [...h.nodes, ...net.ways].filter(n => Math.abs(n[2]) < 3 && open(n[0], n[1])), got = new Set([N.find(n => !h.fill.has(n))!]); for (const a of got) for (const b of N) if (!got.has(b) && clear(a, b)) got.add(b)
    for (const c of h.covers) if (!c.out && /stand|crouch/.test(c.cls) && open(c.o[0], c.o[1]) && !net.lost.includes(c.o)) assert.ok([...got].some(n => clear(n, c.o)), `${seed} ${use} ${c.o}`); assert.ok(net.lost.filter(q => h.covers.some(c => c.o === q)).length <= 3)
  }
})
