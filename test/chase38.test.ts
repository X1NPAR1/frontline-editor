import test from 'node:test'; import assert from 'node:assert/strict'
import { beside, chaseWay, hunts } from '../src/core/chase.ts'
import { expand } from '../src/core/extra.ts'
import type { Obj, Project } from '../src/core/schema.ts'
const O = (id: string, t: string, p: number[], d: any = {}): Obj => ({ id, t, name: '', p, yaw: 0, d } as any)
const way = [O('w1', 'vwp', [0, 0, 0], { links: [{ to: 'w2', w: 1 }] }), O('w2', 'vwp', [2000, 0, 0], { links: [{ to: 'w3', w: 1 }], steer: 'left' }), O('w3', 'vwp', [2000, 3000, 0], { links: [] })]
const car = O('a', 'vehicle', [0, 0, 0], { route: 'w1', enter: 'ride' }), P = (o: Obj[], events: any[] = []): Project => ({ objs: o, events } as any)
test('beside a road the way keeps its distance on the right side', () => { const L = beside([[0, 0], [1000, 0], [2000, 0]], 170); for (const p of L) assert.equal(Math.round(p[1]), 170); assert.ok(beside([[0, 0], [1000, 0]], -170)[0][1] < 0) })
test('a chaser without a way starts where it stands and takes the hard turns too', () => {
  const b = O('b', 'vehicle', [-600, 0, 0], { lead: 'a', chase: true, cpos: 'left' }), all = [...way, car, b], W = chaseWay(b, new Map(all.map(o => [o.id, o])))
  assert.deepEqual(W[0].p, [-600, 0, 0]); assert.equal(W[1].p[1], 170); assert.ok(W.some(o => o.d.steer === 'left')); W.slice(0, -1).forEach((o, i) => assert.equal(o.d.links[0].to, W[i + 1].id)); assert.equal(W.at(-1)!.d.links.length, 0)
  const own = { ...b, d: { ...b.d, route: 'w1' } }; assert.equal(chaseWay(own, new Map([...all, own].map(o => [o.id, o]))).length, 0)
})
test('a chaser beside the middle of the way does not drive back to its start', () => { const b = O('b', 'vehicle', [1200, -300, 0], { lead: 'a', chase: true }), W = chaseWay(b, new Map([...way, car, b].map(o => [o.id, o]))); assert.equal(W[1].p[0], 2000) })
test('entering a zone starts the chase; until then it waits', () => { const b = O('b', 'vehicle', [-600, 0, 0], { lead: 'a', chase: true, cstart: 'zone', czone: 'z' }), q = expand(P([...way, car, b, O('z', 'zone', [500, 0, 0], {})])); assert.equal(q.objs.find(o => o.id === 'b')!.d.parked, true); const e = q.events.find(v => v.id === 'b_chase')!; assert.equal(e.on.t, 'enter'); assert.equal(e.acts[0].t, 'vgo') })
test('an event sets a vehicle on the one the player rides in', () => {
  const b = O('b', 'vehicle', [-600, 0, 0], {}), ev = { id: 'e', name: '', enabled: true, on: { t: 'start', a: {} }, conds: [], acts: [{ t: 'vchase', a: { v: 'b', t: '', pos: 'right' } }] }, p = P([...way, car, b], [ev]), h = hunts(p).get('b')!
  assert.equal(h.d.lead, 'a'); const q = expand(p).objs.find(o => o.id === 'b')!; assert.ok(q.d.parked && q.d.route); const own = P([...way, car, { ...b, d: { route: 'w1' } }], [ev]); assert.equal(hunts(own).size, 0)
})
