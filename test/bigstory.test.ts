import test from 'node:test'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { ACTS } from '../src/core/blocks.ts'
import { check } from '../src/core/check.ts'
import { tallAs } from '../src/core/metres.ts'
import { leftOf } from '../src/core/pipeline.ts'
import { twins } from '../src/core/twice.ts'
const NOGAME: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
test('a very long scenario is looked through quickly, and doubles in it are still found', () => {
  const p = newProject(), s = newObj(p, 'soldier', [0, 0, 0], 0, { start: 'event' }); p.objs.push(s); for (let i = 0; i < 1200; i++) { const e = newEvent(p, 'time', { sec: i }); e.acts = [{ t: 'hint', a: { text: 'x' + i, sec: 3 } }]; p.events.push(e) }
  p.events[100].acts.push({ t: 'spawn', a: { u: s.id } }); p.events[900].acts.push({ t: 'spawn', a: { u: s.id } }); const t = performance.now(), T = twins(p), ms = performance.now() - t
  assert.equal(T.length, 1); assert.deepEqual(T[0].at.map(q => q.ev), [p.events[100].id, p.events[900].id]); assert.ok(T[0].what[0] && T[0].when[1]); assert.ok(ms < 600, `${Math.round(ms)} ms`) })
test('a place that burns warns until something lights it', () => {
  const p = newProject(), c = newObj(p, 'char', [0, 0, 0], 0), w = () => check(p, NOGAME).filter(i => /hiç yanmayacak/.test(i.m[0])).length; p.objs.push(newObj(p, 'player', [0, -900, 0], 90), c); assert.equal(w(), 1)
  const e = newEvent(p); e.acts = [{ t: 'char', a: { o: c.id } }]; p.events.push(e); assert.equal(w(), 0); e.acts = [{ t: 'airraid', a: { p: 'x' } }]; assert.equal(w(), 0); c.d.when = 'begin'; e.acts = []; assert.equal(w(), 0) })
test('heights are compared with buildings and empty choices say what they mean', () => {
  assert.equal(tallAs(1500)[0], '13 katlı bina kadar'); assert.equal(tallAs(70)[0], 'bir insan boyu'); for (const k of ['q', 'src', 'dst']) assert.ok(ACTS.airraid.f.find(f => f.k === k)!.none?.[1]) })
test('the time the light still needs is read from the words of the tool', () => {
  assert.equal(leftOf(' 1.65% complete, 2:37 done, 2:35:46 remaining      \b\b 1.66% complete, 2:37 done, 2:35:41 remaining'), 9341); assert.equal(leftOf('82.61% complete, 38 seconds done, 8 seconds remaining'), 8); assert.equal(leftOf(' 0.02% complete'), null) })
