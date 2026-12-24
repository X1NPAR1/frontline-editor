import test from 'node:test'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { arrange, linksOf, tie, untie } from '../src/core/flow.ts'
import { afterScene, newScene, putScene } from '../src/core/quick.ts'
const two = () => { const p = newProject(), a = newEvent(p, 'start', {}), b = newEvent(p, 'time', { sec: 5 }); p.events.push(a, b); return { p, a, b } }
test('a tie can be made and taken away, and nothing else changes', () => { const { p, a, b } = two(), q = tie(p, a.id, b.id); assert.equal(linksOf(q).length, 1); assert.equal(tie(q, a.id, b.id), q); assert.deepEqual(untie(q, linksOf(q)[0]).events, p.events); assert.equal(tie(p, a.id, a.id), p) })
test('a tie inside a loop is found and taken away too', () => { const { p, a, b } = two(); a.acts = [{ t: 'loop', a: { n: 2, acts: [{ t: 'runev', a: { e: b.id } }, { t: 'wait', a: { sec: 1 } }] } }]; const q = untie(p, linksOf(p)[0]); assert.equal(linksOf(q).length, 0); assert.equal(q.events[0].acts[0].a.acts.length, 1) })
test('every other kind of tie can be taken away', () => {
  const K: [any, any][] = [[{ t: 'signal', a: { name: 'x' } }, { t: 'signal', a: { name: 'x' } }], [{ t: 'talk', a: { t: 'k1' } }, { t: 'talked', a: { t: 'k1' } }], [{ t: 'timer', a: { sec: 9 } }, { t: 'timeup', a: {} }], [{ t: 'setvar', a: { var: 'v' } }, { t: 'count', a: { var: 'v' } }], [{ t: 'spawn', a: { u: 's1' } }, { t: 'dead', a: { u: 's1' } }]]
  for (const [act, on] of K) { const { p, a, b } = two(); a.acts = [act]; b.on = on; const l = linksOf(p); assert.equal(l.length, 1, act.t); const q = untie(p, l[0]); assert.equal(linksOf(q).length, 0, act.t); assert.deepEqual(q.events[0].acts, [act]); assert.equal(q.events[1].on.t, 'called') }
})
test('scenes stay scenes: tied, followed and conditions', () => {
  let p = newProject(); const e = newEvent(p, 'called', {}); p.events.push(e); const m = newObj(p, 'soldier', [0, 0, 0], 0); p.objs.push(m); const a = newScene(p, 'A'), b = newScene(p, 'B'); a.when = { t: 'start', a: {} }; a.steps = [{ t: 'come', a: { u: m.id } }]; b.when = afterScene(a.id); b.steps = [{ t: 'win', a: {} }]; p = putScene(putScene(p, a), b)
  assert.deepEqual(linksOf(p).map(l => l.how), ['scene']); let q = tie(p, a.id, e.id); assert.equal(q.scenes!.length, 2); assert.deepEqual(linksOf(q).map(l => l.how).sort(), ['run', 'scene']); q = untie(q, linksOf(q).find(l => l.how === 'run')!); assert.deepEqual(linksOf(q).map(l => l.how), ['scene'])
  q = untie(q, linksOf(q)[0]); assert.equal(q.scenes![1].when.t, 'start'); assert.equal(linksOf(q).length, 0)
  const c = putScene(p, { ...p.scenes![1], when: { t: 'start', a: {} }, need: [{ t: 'wassig', a: afterScene(a.id).a }] }); assert.deepEqual(linksOf(c).map(l => l.how), ['need']); assert.equal(linksOf(untie(c, linksOf(c)[0])).length, 0)
})
test('boxes stand from left to right and never on each other, also in a circle', () => {
  const p = newProject(); for (let i = 0; i < 14; i++) { const e = newEvent(p, 'start', {}); e.acts = Array.from({ length: i % 9 }, () => ({ t: 'wait', a: { sec: 1 } })); p.events.push(e) } const E = p.events.map(e => e.id); let q = p; for (const [a, b] of [[0, 1], [0, 2], [1, 3], [2, 3], [3, 0], [4, 5]]) q = tie(q, E[a], E[b])
  const P = arrange(q); assert.ok(P[E[0]][0] < P[E[1]][0] || P[E[3]][0] < P[E[0]][0]); const V = q.events.map(e => [...P[e.id], 108 + Math.min(6, e.acts.length) * 27]); V.forEach((a, i) => V.forEach((b, j) => { if (i < j && Math.abs(a[0] - b[0]) < 310) assert.ok(a[1] + a[2] <= b[1] || b[1] + b[2] <= a[1], `${i} ${j}`) }))
})
