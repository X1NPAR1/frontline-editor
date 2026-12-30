import test from 'node:test'
import assert from 'node:assert/strict'
import { buildHouse } from '../src/core/house.ts'
import * as E from '../src/core/planedit.ts'
import { houseNet } from '../src/core/ways.ts'
import { deckAt, isPlat, platParts, raised } from '../src/core/step.ts'
import type { Obj } from '../src/core/schema.ts'
const S = E.STARTS.find(q => q.id === 'bare')!, room = (d: any = {}) => ({ id: 'h', t: 'house', name: '', p: [0, 0, 0], yaw: 0, d: { ...structuredClone(S.d), ...d } }) as Obj
const put = (o: Obj, m: string, x: number, y: number, yaw = 0, c: any = null) => { const r = E.addItem(o, 0, m, x, y, yaw); let q = E.withPlan(o, r.plan); if (c) { const v = E.shapeItem(q, 0, r.id, c); assert.ok(!Array.isArray(v), JSON.stringify(v)); q = E.withPlan(q, v as any) } return { o: q, id: r.id, i: q.d.plan.floors[0].items.at(-1) } }
test('a raised floor lies flush with the walls it comes close to', () => { const { i } = put(room(), '#dais', -120, 90); assert.deepEqual([i.x - i.w / 2, i.y + i.l / 2], [-196, 148]); const { i: k } = put(room(), '#dais', 0, 0); assert.deepEqual([k.x, k.y], [0, 0]) })
test('steps for every turn: the front is low, the back is high', () => {
  for (const yaw of [0, 90, 180, 270]) { const { i } = put(room(), '#stage', 0, 0, yaw), P = platParts(i), b = E.boxOf(i), f = [[0, -1], [1, 0], [0, 1], [-1, 0]][yaw / 90], X = f[0] ? (b[2] - b[0]) / 2 : (b[3] - b[1]) / 2
    assert.equal(P.rows.length, 5); assert.equal(P.rows.at(-1)!.h, 40); for (const r of P.rows) assert.ok(r.r[0] >= b[0] - .1 && r.r[1] >= b[1] - .1 && r.r[2] <= b[2] + .1 && r.r[3] <= b[3] + .1)
    assert.ok(deckAt([i], f[0] * (X - 6), f[1] * (X - 6)) < 16); assert.equal(deckAt([i], -f[0] * (X - 6), -f[1] * (X - 6)), 40); assert.equal(deckAt([i], 190, 140), 0) }
})
test('men walk on it: their places are lifted and nobody is cut off', () => {
  for (const [m, h] of [['#dais', 16], ['#stage', 40]] as [string, number][]) { const a = room(), { o } = put(a, m, -90, 60), H = buildHouse(o), net = houseNet(o, H), on = H.nodes.map(n => raised(o, n)[2] - n[2]); assert.ok(on.some(v => Math.abs(v - h - .5) < .01), m); assert.ok(net.lost.length <= houseNet(a, buildHouse(a)).lost.length, m + net.lost.length); assert.ok(H.prims.some(b => b.deck)) }
})
test('things stand on it, doors stay free', () => {
  const { o } = put(room(), '#dais', -120, 90), q = E.withPlan(o, E.addItem(o, 0, 'crate_misc1', -120, 80).plan); assert.ok(buildHouse(q).props.some(p => p.model === 'crate_misc1' && p.p[2] === 16)); const r = E.addItem(room(), 0, '#dais', 0, -100); assert.match((E.itemClash(E.withPlan(room(), r.plan), 0, r.plan.floors[0].items[0]) as string[])[1], /doorway/)
  const c = put(room(), '#step', 0, 40); assert.ok(isPlat(c.i)); const big = E.shapeItem(c.o, 0, c.id, { l: 640 }); assert.ok(!Array.isArray(big) && E.planIssues(E.withPlan(c.o, big as any)).some(q => !q.bad), 'it may, one is told')
})
