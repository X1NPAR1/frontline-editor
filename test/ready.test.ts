import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { newProject } from '../src/core/defaults.ts'
import { ACTS } from '../src/core/blocks.ts'
import { afterScene, apply, doneStep, dropScene, dropStep, mend, newScene, objectives, putScene, setWhen } from '../src/core/quick.ts'
import { READYCATS, addReady } from '../src/core/ready.ts'
import { SCENES } from '../src/core/setpieces.ts'
import type { Act, Project } from '../src/core/schema.ts'
const say = (tr: string) => tr, S = (id: string) => SCENES.find(s => s.id === id)!
const all = (l: Act[]): Act[] => l.flatMap(a => [a, ...(Array.isArray(a.a.acts) ? all(a.a.acts) : [])])
test('every ready scene waits for its moment', () => {
  assert.ok(SCENES.length >= 40); assert.equal(new Set(SCENES.map(s => s.id)).size, SCENES.length); for (const s of SCENES) assert.ok(READYCATS.some(c => c[0] === s.cat), s.id)
  for (const s of SCENES) {
    const { p, id } = addReady(newProject(), s, [0, 0, 0], say), q = setWhen(p, id, { t: '', a: {} })
    // without a start nothing of it runs or drives by itself
    assert.ok(!q.events.some(e => e.scene === id), s.id); for (const e of q.events) assert.ok(!['start', 'time'].includes(e.on.t), s.id + ' ' + e.on.t)
    for (const o of q.objs) { if (o.t === 'vehicle') assert.equal(o.d.start, 'event', s.id); /* the man who helps a prisoner up stands beside the player from the beginning */ if (o.t === 'soldier' && ['attack', 'route', 'squad'].includes(o.d.task) && !q.objs.some(x => x.d.chelp === o.id)) assert.equal(o.d.start, 'event', s.id) }
    // with a start all hidden ones are called
    const r = setWhen(p, id, { t: 'start', a: {} }), calls = JSON.stringify(r.events.map(e => e.acts)); assert.ok(r.events.some(e => e.scene === id && e.acts.length), s.id)
    for (const o of r.objs) if (o.d.start === 'event' && ['soldier', 'vehicle'].includes(o.t)) assert.ok(calls.includes(`"${o.id}"`), s.id + ' ' + o.name)
    // every awaited signal is sent
    const A = r.events.flatMap(e => all(e.acts)), sent = new Set(A.filter(a => a.t === 'signal').map(a => a.a.name)); for (const a of A) if (a.t === 'waitsig') assert.ok(sent.has(a.a.name), s.id + ' ' + a.a.name); for (const a of A) assert.ok(ACTS[a.t], a.t)
    // and it goes without a trace
    const d = dropScene(r, id); assert.deepEqual([d.objs.length, d.events.length, d.talks.length], [0, 0, 0], s.id); assert.equal(mend(p), p, s.id)
  }
})
test('two of the same do not mix up, and one can follow the other', () => {
  const a = addReady(newProject(), S('mgnest'), [0, 0, 0], say), b = addReady(a.p, S('mgnest'), [4000, 0, 0], say), q = setWhen(b.p, b.id, afterScene(a.id))
  assert.deepEqual(objectives(q).map(o => o.n), [1, 2]); const G = new Set(q.objs.filter(o => o.d.group).map(o => o.d.group)); assert.equal(G.size, 2)
  assert.equal(q.objs.filter(o => o.t === 'zone').length, 1); const e = q.events.find(x => x.scene === a.id)!; assert.equal(e.acts.at(-1)!.t, 'signal'); assert.equal(e.acts.at(-2)!.t, 'waitsig')
  assert.equal(dropScene(q, a.id).scenes![0].when.t, '')
})
test('a ready scene as a step of another scene', () => {
  const p = newProject(), s = { ...newScene(p, 'X'), when: { t: 'start', a: {} }, steps: [{ t: 'text', a: { text: 'Merhaba' } }] }, q = addReady(putScene(p, s), S('tankwave'), [0, 0, 0], say, s.id).p, z = q.scenes![0]
  assert.equal(z.when.t, 'start'); assert.equal(z.steps.length, 2); assert.ok(!q.objs.some(o => o.t === 'zone')); assert.ok(q.events.find(e => e.id === s.id)!.acts.some(a => a.t === 'vwaves')); const r = dropStep(q, s.id, 1); assert.equal(r.objs.length, 0); assert.equal(r.scenes![0].steps.length, 1)
})
test('waves lose a tank that is deleted, and end with the last one', () => {
  const { p, id } = addReady(newProject(), S('tankwave'), [0, 0, 0], say), V = p.objs.filter(o => o.t === 'vehicle').map(o => o.id), wave = (q: Project) => q.events.find(e => e.scene === id)?.acts.find(a => a.t === 'vwaves')?.a.l
  assert.deepEqual(wave(p), V); const m = mend({ ...p, objs: p.objs.filter(o => o.id !== V[0]) }); assert.deepEqual(wave(m), V.slice(1)); assert.equal(wave(mend({ ...p, objs: p.objs.filter(o => o.t !== 'vehicle') })), undefined)
  assert.ok(!doneStep({ t: 'waves', a: { l: [] } })); assert.deepEqual(apply(p), p)
})
test('a copy of a vehicle takes over every setting', () => {
  const g = fs.readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'latin1'), c = fs.readFileSync(new URL('../src/core/compile.ts', import.meta.url), 'utf8'), body = g.slice(g.indexOf('veh_copy (v)\r\n{') < 0 ? g.indexOf('veh_copy (v)\n{') : g.indexOf('veh_copy (v)\r\n{')).split('\n}')[0]
  for (const f of new Set([...c.matchAll(/\\tv\.([a-z][a-z0-9]*)/g)].map(m => m[1]))) assert.ok(new RegExp(`c\\.${f} = v\\.${f};`).test(body), f)
})
