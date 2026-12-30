import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { SURDEF, SURLOOKS, surLook, surround, unsurround, untouched } from '../src/core/surround.ts'
import { away } from '../src/core/mapkit.ts'
import { linePts } from '../src/core/world.ts'
import type { Project } from '../src/core/schema.ts'
type P2 = [number, number]
const town = () => { const p = newProject('t', 65), add = (t: string, x: number, y: number, yaw = 0, d: any = {}) => { const o = newObj(p, t, [x, y, 0], yaw, d); p.objs.push(o); return o }
  add('road', -3500, 0, 0, { line: 'dirtroad', w: 220, pts: [[0, 0], [3500, 100], [7000, 0]] }); for (let i = 0; i < 6; i++) add('house', -2400 + i * 900, i % 2 ? 500 : -420, i % 2 ? 0 : 180, { w: 416, l: 320, dkind: 'open' }); add('wall', -1500, 1200, 0, { line: 'stone', pts: [[0, 0], [900, 0]] }); add('player', -3000, 300, 0); for (let i = 0; i < 8; i++) add('soldier', -2000 + i * 500, 1700, 0, { ai: 'axis_wehrmacht_soldier_kar98k' }); add('river', 2400, -3800, 0, { w: 300, pts: [[0, 0], [0, 7600]] }); return p }
const all = { ...SURDEF, fence: true, things: true }
test('the surroundings go round what stands there and leave the author his own things', () => {
  for (const [look] of SURLOOKS) for (const much of [0, 2] as const) { const p = town(), was = JSON.stringify(p), t0 = Date.now(), q = surround(p, { ...all, look, much }); assert.equal(JSON.stringify(p), was, 'the project was changed in place'); assert.ok(Date.now() - t0 < 4000)
    const mine = q.objs.filter(o => o.d.auto); assert.ok(mine.length > 8 && mine.length < 420, `${look} ${much}: ${mine.length}`); assert.deepEqual(q.objs.slice(0, p.objs.length), p.objs); assert.equal(new Set(q.objs.map(o => o.id)).size, q.objs.length)
    const road = linePts(p.objs[0]) as P2[]; for (const o of mine) { assert.ok(untouched(o)); if (o.t === 'prop' || o.t === 'rubble') { assert.ok(away(o.p[0], o.p[1], road) > 110, `${look} ${o.d.model ?? o.t} on the road`); for (const s of p.objs.filter(s => s.t === 'soldier' || s.t === 'player')) assert.ok(Math.hypot(s.p[0] - o.p[0], s.p[1] - o.p[1]) > 100, 'on a soldier') } }
    assert.ok(q.terrain.paint.length > p.terrain.paint.length && q.terrain.w.length === q.terrain.paint.length - 1); assert.ok(q.terrain.w.some(w => w.some(v => v > 120)))
  }
})
test('another arrangement takes the place of the last one, and all of it can be taken away', () => {
  const p = town(), a = surround(p, { ...all, look: 'village', much: 1 }), b = surround(a, { ...all, look: 'village', much: 1, seed: 2 }), n = (q: Project) => q.objs.filter(o => o.d.auto).length; assert.ok(Math.abs(n(a) - n(b)) < n(a) * .5); assert.notEqual(JSON.stringify(a.objs), JSON.stringify(b.objs)); assert.equal(a.terrain.paint.length, b.terrain.paint.length)
  const back = unsurround(b); assert.deepEqual(back.objs, p.objs); assert.deepEqual(back.terrain.paint, p.terrain.paint); assert.equal(back.terrain.w.length, p.terrain.w.length)
  // what was moved by hand belongs to the author
  const i = b.objs.findIndex(o => o.d.auto), c = { ...b, objs: b.objs.map((o, k) => k === i ? { ...o, p: [o.p[0] + 5, o.p[1], 0] as [number, number, number] } : o) }; assert.equal(unsurround(c).objs.length, p.objs.length + 1)
})
test('only the chosen place, the painted ground stays, and nothing twice', () => {
  const p = town(); p.terrain.paint.push('normandy/ground/gravel@gravelfill_tan'); p.terrain.w.push(new Array(65 * 65).fill(0).map((_, k) => k % 65 < 30 ? 255 : 0)); const q = surround(p, { ...all, look: 'village', much: 1, at: [0, 0, 900] }); assert.ok(q.objs.some(o => o.d.auto)); for (const o of q.objs) if (o.d.auto && o.t !== 'wall') assert.ok(Math.hypot(o.p[0], o.p[1]) < 1500, `${o.t} ${o.p}`)
  assert.deepEqual(q.terrain.w[0], p.terrain.w[0]); for (let k = 0; k < 65 * 65; k++) if (k % 65 < 29) assert.ok(q.terrain.w.slice(1).every(w => w[k] < 3)); assert.equal(surLook(town()), 'village'); assert.equal(surLook(newProject()), 'wood')
})
