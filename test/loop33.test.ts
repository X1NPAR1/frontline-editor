import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from '../src/core/compile.ts'
import { ACTS } from '../src/core/blocks.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { defaults, oldLoops } from '../src/core/schema.ts'
import { eventsOf, newScene, putScene } from '../src/core/quick.ts'
const A: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const make = (a: Record<string, any>, u = 'spawn') => { const p = newProject(), o = newObj(p, 'soldier', [0, 0, 0]); o.d = { ...o.d, start: 'event' }; p.objs.push(o); const e = newEvent(p, 'start', {}); e.acts = [{ t: 'loop', a: { ...a, acts: [{ t: u, a: { u: o.id } }] } }]; p.events.push(e); return { p, g: () => build(p, A).gsc, o } }
test('a loop has an interval and a number, and its men come again', () => {
  const g = make({ ...defaults(ACTS.loop.f), n: 4, gap: 15 }).g(); assert.match(g, /for \(i = 0; i < 4; i\+\+\)/); assert.match(g, /loop_rest \(t0, 15, 0, "", n0\)/); assert.match(g, /a_spawnagain/)
  assert.doesNotMatch(make({ ...defaults(ACTS.loop.f), again: false }).g(), /a_spawnagain/)
})
test('a loop runs until a signal or for ever, and can wait first', () => {
  const g = make({ ...defaults(ACTS.loop.f), how: 'sig', name: 'yeter', first: false }).g(); assert.match(g, /for \(i = 0; !\(maps\\_fe::sig_n \("yeter"\) > n0\); i\+\+\)/); assert.match(g, /loop_rest \(gettime\(\), 10/)
  assert.match(make({ ...defaults(ACTS.loop.f), how: 'end' }).g(), /for \(i = 0; 1; i\+\+\)/)
})
test('loops of older maps do what they did', () => {
  const m = make({ n: 3 }), was = m.g(); assert.match(was, /wait \(0\.05\)/); assert.doesNotMatch(was, /a_spawnagain|loop_rest/)
  const q = oldLoops(m.p); assert.equal(q.events[0].acts[0].a.gap, 0); assert.equal(q.events[0].acts[0].a.again, false); assert.equal(oldLoops(q), q)
})
test('in a scene the loop takes the steps below it, up to its end', () => {
  const p = newProject(), o = newObj(p, 'soldier', [0, 0, 0]); p.objs.push(o); const s = { ...newScene(p, 'x'), when: { t: 'start', a: {} }, steps: [{ t: 'text', a: { text: 'a' } }, { t: 'loop', a: { n: 3, gap: 20 } }, { t: 'come', a: { u: o.id } }, { t: 'wait', a: { sec: 2 } }, { t: 'loopend', a: {} }, { t: 'win', a: {} }] } as any, q = putScene(p, s), acts = eventsOf(q.scenes![0], q)[0].acts
  assert.deepEqual(acts.map(a => a.t), ['hint', 'loop', 'win']); assert.equal(acts[1].a.n, 3); assert.equal(acts[1].a.gap, 20); assert.equal(acts[1].a.acts[0].t, 'spawn'); assert.ok(build(q, A).gsc.includes('a_spawnagain'))
})
