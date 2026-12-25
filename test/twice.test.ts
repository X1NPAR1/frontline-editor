import test from 'node:test'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { newScene, putScene } from '../src/core/quick.ts'
import { SCENES } from '../src/core/setpieces.ts'
import { addReady } from '../src/core/ready.ts'
import { applyFix, fix } from '../src/core/fixes.ts'
import { actKey, mates, twiceKeys, twinText, twins } from '../src/core/twice.ts'
import type { Act, Project } from '../src/core/schema.ts'
const base = () => { const p = newProject('t', 41), put = (t: string, x: number, d: any = {}) => { const o = newObj(p, t, [x, 0, 0], 0, d); p.objs.push(o); return o.id }; return { p, man: put('soldier', 0), man2: put('soldier', 90), z: put('zone', 300), z2: put('zone', 900), w: put('wp', 500), w2: put('wp', 700) } }
const scene = (p: Project, when: any, steps: Act[], x: any = {}) => { const q = { ...p }, s = { ...newScene(q, 'S' + q.next), when, steps, ...x }; return putScene(q, s) }
const enter = (z: string) => ({ t: 'enter', a: { u: '@player', z, n: 1 } })
test('the same thing at the same moment and one after the other', () => {
  const { p, man, z, z2 } = base(), one: Act[] = [{ t: 'come', a: { u: man } }]
  let q = scene(scene(p, enter(z), one), enter(z), one), T = twins(q); assert.equal(T.length, 1); assert.equal(T[0].together, true); assert.equal(T[0].k, 'same'); assert.match(twinText(T[0])[0], /iki kere.*aynı anda/); assert.match(twinText(T[0])[1], /twice.*same time/)
  assert.equal(mates(q).size, 2); assert.equal(twiceKeys(q).size, 2)
  q = applyFix(q, fix('once'), { twin: T[0].key }); assert.equal(twins(q).length, 0); assert.equal(q.scenes![0].steps.length, 1); assert.equal(q.scenes![1].steps.length, 0)
  q = scene(scene(p, enter(z), one), enter(z2), one); T = twins(q); assert.equal(T.length, 1); assert.equal(T[0].together, false); assert.equal(mates(q).size, 0)
})
test('two orders for one man at one moment clash, different men do not', () => {
  const { p, man, man2, z, w, w2 } = base(), go = (u: string, k: string): Act[] => [{ t: 'go', a: { u, w: k } }]
  const a = twins(scene(scene(p, enter(z), go(man, w)), enter(z), go(man, w2))); assert.equal(a.length, 1); assert.equal(a[0].k, 'clash'); assert.equal(twins(scene(scene(p, enter(z), go(man, w)), enter(z), go(man2, w2))).length, 0)
  // there and back again is what a patrol does
  assert.equal(twins(scene(p, enter(z), [...go(man, w), ...go(man, w2), ...go(man, w)])).length, 0)
})
test('either or is no double, and hand made events count too', () => {
  const { p, man, z } = base(), one: Act[] = [{ t: 'spawn', a: { u: man } }], c = { t: 'objis', a: { n: 1, how: 'done' } }
  const ev = (conds: any[]) => { const e = newEvent(p, 'enter', enter(z).a, 'E' + p.next); e.acts = [...one]; e.conds = conds; return e }
  assert.equal(twins({ ...p, events: [ev([c]), ev([{ ...c, not: true }])] }).length, 0)
  let q: Project = { ...p, events: [ev([]), ev([])] }; const T = twins(q); assert.equal(T.length, 1); q = applyFix(q, fix('once'), { twin: T[0].key }); assert.deepEqual(q.events.map(e => e.acts.length), [1, 0])
  assert.equal(twins({ ...p, events: [ev([]), { ...ev([]), enabled: false }] }).length, 0); assert.equal(actKey({ t: 'kick', a: { u: 'a', o: 'd:0' } }), actKey({ t: 'kick', a: { u: 'b', o: 'd:0' } }))
})
test('no ready scene warns about itself', () => { for (const s of SCENES) { const { p } = addReady(newProject(), s, [0, 0, 0], a => a), T = twins(p); assert.deepEqual(T.map(t => s.id + ': ' + twinText(t)[1]), []) } })
