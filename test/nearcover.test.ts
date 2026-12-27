import test from 'node:test'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { build } from '../src/core/compile.ts'
import type { Assets } from '../src/core/compile.ts'
import { oldFollow } from '../src/core/schema.ts'
import { STEPS } from '../src/core/quick.ts'
const A: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: n => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const base = () => { const p = newProject('x'); p.objs.push(newObj(p, 'player', [0, -900, 0], 90)); return p }
test('the squad moves from cover to cover unless it is switched off', () => {
  const p = base(), s = newObj(p, 'soldier', [0, 0, 0], 0, { ai: 'ally_airborne', task: 'squad' }); p.objs.push(s)
  assert.match(build(p, A).gsc, /u\.fcov = 1;/); s.d.fcov = false; assert.doesNotMatch(build(p, A).gsc, /u\.fcov/)
})
test('the orders to follow carry the switch', () => {
  const p = base(), s = newObj(p, 'soldier', [0, 0, 0]), e = newEvent(p); p.objs.push(s); p.events.push(e)
  e.acts = [...STEPS.follow.acts({ u: s.id }, p), ...STEPS.follow.acts({ u: s.id, cov: false }, p), ...STEPS.followtill.acts({ u: s.id, z: '', cov: false }, p)]; const c = build(p, A).gsc
  assert.match(c, /a_follow \([^\n]*280, 1\)/); assert.match(c, /a_follow \([^\n]*280, 0\)/); assert.match(c, /a_followtill \([^\n]*, 0\);/)
})
test('older maps keep men who walk beside the player; it happens once', () => {
  const p = base(), s = newObj(p, 'soldier', [0, 0, 0], 0, { task: 'squad' }), e = newEvent(p); delete s.d.fcov; delete p.covers; e.acts = [{ t: 'follow', a: { u: s.id } }]; p.objs.push(s); p.events.push(e)
  const q = oldFollow(p); assert.equal(q.objs[1].d.fcov, false); assert.equal(q.events[0].acts[0].a.cov, false); assert.equal(q.covers, true); assert.equal(oldFollow(q), q); assert.equal(s.d.fcov, undefined)
})
test('men of a truck and of a scene take the nearest cover without one being chosen', () => {
  const p = base(), v = newObj(p, 'vehicle', [0, 0, 0], 0, { crewdo: 'near' }), s = newObj(p, 'soldier', [300, 0, 0]), e = newEvent(p); p.objs.push(v, s); p.events.push(e); e.acts = [...STEPS.cover.acts({ u: s.id, c: '@near' }, p), ...STEPS.carcover.acts({ u: v.id, c: '@near' }, p)]
  const c = build(p, A).gsc; assert.match(c, /v\.crewdo = "near";/); assert.equal(c.match(/a_covnear \(/g)?.length, 2); assert.doesNotMatch(c, /a_cover \(/)
})
