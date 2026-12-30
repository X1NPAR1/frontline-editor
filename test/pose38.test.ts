import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../src/core/planedit.ts'
import { stairOf } from '../src/core/house.ts'
import { buildHouse, winRoom } from "../src/core/house.ts"
import { furnitureBox } from "../src/core/rooms.ts"
import { putWin } from "../src/core/windows.ts"
import { stairParts } from '../src/core/plan.ts'
import type { Plan } from '../src/core/plan.ts'
import { deckAt, platParts, railRuns, stepSpans } from '../src/core/step.ts'
import { KINDS, defaults } from '../src/core/schema.ts'
import type { Obj } from '../src/core/schema.ts'
const house = (): Obj => { const o: Obj = { id: 'o1', t: 'house', name: '', p: [0, 0, 0], yaw: 0, d: { ...defaults(KINDS.house.fields), w: 640, l: 512, fl: 2, stairs: true } }; return E.withPlan(o, E.fullPlan(o)) }
const item = (o: Obj, id: number) => (o.d.plan as Plan).floors[0].items.find(i => i.id === id)!

test('furniture can be put on its side, on its back and higher, and never sinks into the floor', () => {
  let o = house(); const a = E.addItem(o, 0, 'couch', 60, -40); o = E.withPlan(o, a.plan); o.d.furn = false
  const H = () => furnitureBox(buildHouse(o).props.find(q => q.model === 'couch')!)!, z0 = H()[4]
  for (const c of [{ roll: 90, tilt: 0 }, { roll: 0, tilt: -90 }, { roll: 180, tilt: 0 }, { roll: 35, tilt: 20 }]) { o = E.withPlan(o, E.poseItem(o, 0, a.id, c)); assert.ok(Math.abs(H()[4] - z0) < .1, JSON.stringify([c, H()[4], z0])) }
  o = E.withPlan(o, E.poseItem(o, 0, a.id, { roll: 90, tilt: 0 })); assert.ok(H()[5] - H()[4] > 85) // 92 long, it stands on its arm
  o = E.withPlan(o, E.poseItem(o, 0, a.id, { up: 40 })); assert.ok(Math.abs(H()[4] - z0 - 40) < .1)
  o = E.withPlan(o, E.poseItem(o, 0, a.id, { roll: 0, tilt: 0, up: 0 })); const i = item(o, a.id); assert.ok(!i.lay && i.up === undefined)
})
test('a thing put on the stairs lies on the steps, on all kinds of stairs, and stands upright again beside them', () => {
  for (const shape of [undefined, 'u', 'l'] as const) for (const yaw of [0, 90, 180, 270]) {
    let o = house(); if (shape) { const s = E.shapeStair(o, { shape }); assert.ok(!Array.isArray(s), String(s)); o = E.withPlan(o, { ...(o.d.plan as Plan), stair: s as any }) }
    const Q = stairParts(stairOf(o)!, 320, 256, 12), [p, q] = Q.lane, x = p[0] + (q[0] - p[0]) * .4, y = p[1] + (q[1] - p[1]) * .4, a = E.addItem(o, 0, 'couch', x, y, yaw); o = E.withPlan(o, a.plan); const i = item(o, a.id); assert.ok(i.seat && i.lay && (i.tilt || i.roll), JSON.stringify([shape, yaw, i]))
    // the lower end is never below the step under it, and nothing floats
    const b = furnitureBox(buildHouse(o).props.find(q => q.model === 'couch')!)!, top = E.stairTop(o, 0, i.x, i.y)!; assert.ok(b[4] < top.h + 8 && b[5] > top.h + 20, JSON.stringify([b, top]))
    o = E.withPlan(o, E.moveItem(o, 0, a.id, 0, -150)); const n = item(o, a.id); assert.ok(!n.seat && !n.lay && !n.up, JSON.stringify(n))
  }
})
test('steps at both ends of a raised floor: two ways up, the edge between them keeps its railing', () => {
  for (const yaw of [0, 90, 180, 270]) { const i = { id: 1, m: '#rail', x: 0, y: 0, z: 0, yaw, w: 320, l: 176, h: 36, sw: 64, sa: 'b' } as any, P = platParts(i); assert.equal(stepSpans(i).length, 2); assert.equal(P.slopes.length, 2); assert.equal(platParts({ ...i, sa: 'l' }).slopes.length, 1)
    assert.ok(railRuns(i, [i], () => false).some(r => Math.max(r[2] - r[0], r[3] - r[1]) > 170)); assert.equal(deckAt([i], 0, 0), 36) }
})
test('a window moved by hand stays inside its piece of wall, on every side, and may go higher in a high storey', () => {
  const o = house(); let p: any = { objs: [o] }; o.d.fh0 = 200
  for (const key of ['0-0-0', '1-0-1', '2-1-0', '3-0-0']) { const R0 = winRoom(p.objs[0], key); if (!R0) continue
    p = putWin(p, 'o1', key, { ww: 60, wh: 90, wz: 500, wx: 500 }); const R = winRoom(p.objs[0], key)!, w = buildHouse(p.objs[0]).wins.find(q => q.key === key)!
    assert.ok(R.dx > 0 && R.dx + R.hw <= R.bw / 2 - 9.9); assert.equal(R.hi, R.top); assert.ok(Math.abs(w.w - 60) < .1 && Math.abs(w.h - 90) < .1); assert.equal(R.top, key[2] === '0' ? 186 : 122); assert.equal(R.dir, +key[0] < 2 ? 1 : -1) }
})
