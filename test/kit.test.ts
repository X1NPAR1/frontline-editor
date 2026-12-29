import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { expand } from '../src/core/extra.ts'
import { ANTENNA, BAG, GHOST, antennaD, bagD, loneBag } from '../src/core/kit.ts'
import { lookOf } from '../src/core/looks.ts'
const say = (l: [string, string]) => l[1]
test('the antenna belongs to the bag: it shows and is given when the bag is taken', () => {
  const p = newProject('t'), bag = newObj(p, 'use', [0, 0, 0], 0, bagD(say, 1)); p.objs.push(bag); assert.equal(loneBag(p.objs)?.id, bag.id)
  const a = newObj(p, 'use', [500, 0, 0], 0, antennaD(say, 2, bag)); p.objs.push(a); assert.equal(loneBag(p.objs), undefined)
  assert.deepEqual([bag.d.mode, bag.d.model, a.d.model, a.d.after, a.d.need, a.d.jafter], ['take', BAG, GHOST, ANTENNA, bag.id, 1])
  const q = expand(p), e = q.events.find(x => x.id === a.id + '_job')!
  assert.deepEqual(e.on, { t: 'objend', a: { n: 1, how: 'done' } }); assert.deepEqual(e.acts.map(x => x.t), ['toggle', 'obj'])
  assert.equal(q.objs.find(o => o.id === a.id)!.d.off, true); assert.notEqual(q.objs.find(o => o.id === bag.id)!.d.off, true)
})
test('alone, or without a free number, the antenna is there from the start', () => {
  const a = antennaD(say, 1); assert.equal(a.need, undefined); assert.equal(a.jhide, undefined)
  const p = newProject('t'), bag = newObj(p, 'use', [0, 0, 0], 0, bagD(say, 0)), b = antennaD(say, 0, bag); assert.equal(b.need, bag.id); assert.equal(b.jn, undefined); assert.equal(b.jafter, undefined)
  assert.equal(lookOf(GHOST)?.then, ANTENNA)
})
