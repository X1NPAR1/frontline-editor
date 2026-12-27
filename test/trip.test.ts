import test from 'node:test'
import assert from 'node:assert/strict'
import { build as compile } from '../src/core/compile.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { bends, bendSpeed, trip, turn } from '../src/core/trip.ts'
import type { Obj } from '../src/core/schema.ts'

const NOGAME: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
/** a road: straight on, then a right angle, then the end */
const road = (d: any = {}) => { const p = newProject('t', 73), O = (t: string, x: number, y: number, e: any = {}): Obj => { const o = newObj(p, t, [x, y, 0], 0, e); p.objs.push(o); return o }; O('player', 0, -900); const w = [[0, 0], [1000, 0], [2000, 60], [2000, 1200]].map(q => O('vwp', q[0], q[1])); w.forEach((o, i) => { o.d.links = w[i + 1] ? [{ to: w[i + 1].id, w: 1 }] : [] }); const v = O('vehicle', 0, 0, { veh: 'truck', route: w[0].id, speed: 20, ...d }); return { p, O, w, v } }

test('the sharper the bend, the slower; a slight one costs nothing', () => {
  assert.equal(bendSpeed(10), 0); assert.equal(bendSpeed(22), 0); const L = [30, 45, 60, 90, 135, 180].map(bendSpeed); assert.deepEqual([...L].sort((a, b) => b - a), L); assert.ok(L[0] < 30 && L[5] >= 6, String(L))
  assert.equal(Math.round(turn([0, 0], [10, 0], [10, 10])), 90); assert.equal(turn([0, 0], [0, 0], [10, 10]), 0)
})
test('only the sharp bend of a road gets a speed', () => {
  const { p, w } = road(), B = bends(p.objs); assert.deepEqual([...B.keys()], [w[2].id]); w[2].d.links.push({ to: w[0].id, w: 1 }); assert.ok(bends(p.objs).get(w[2].id)! < B.get(w[2].id)!)
})
test('the way of a vehicle in metres and seconds', () => {
  const { p, w, v } = road(), r = trip(p.objs, v)!; assert.equal(r.m, Math.round((1000 + Math.hypot(1000, 60) + 1140) * .0254)); assert.equal(r.bends, 1); assert.equal(r.end, w[3].id); assert.equal(r.loop, false); assert.ok(r.sec > 9 && r.sec < 16, String(r.sec))
  w[1].d.acts = [{ t: 'wait', a: { sec: 5 } }]; const s = trip(p.objs, v)!; assert.equal(s.stops, 1); assert.equal(s.sec, r.sec + 5); w[3].d.links = [{ to: w[0].id, w: 1 }]; assert.equal(trip(p.objs, v)!.loop, true); v.d.route = ''; assert.equal(trip(p.objs, v), null)
})
test('a vehicle slows down unless it is told to stop at once', () => {
  const g = (d: any) => compile(road(d).p, NOGAME).gsc
  const a = g({}); assert.match(a, /v\.hard = 0;/); assert.match(a, /v\.bendy = 1;/); assert.match(a, /v\.wheels = 1;/); assert.equal(a.match(/w\.bend = /g)?.length, 1); assert.match(a, /v\.give = "";/); assert.doesNotMatch(a, /fe_limp/)
  const b = g({ stopm: 'hard', nobend: true, give: 'all', limp: true }); assert.match(b, /v\.hard = 1;/); assert.match(b, /v\.bendy = 0;/); assert.match(b, /v\.give = "all";/); assert.match(b, /v\.limp = 1;/); assert.match(b, /fe_limp/)
  assert.match(g({ limp: true, god: true }), /v\.limp = 0;/); assert.match(g({ veh: 'tiger' }), /v\.wheels = 0;/); assert.doesNotMatch(g({ veh: 'stuka' }), /v\.bendy/)
})
