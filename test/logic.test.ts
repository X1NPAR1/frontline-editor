import assert from 'node:assert/strict'
import test from 'node:test'
import { ACTS, CONDS, EVENTS } from '../src/core/blocks.ts'
import { check } from '../src/core/check.ts'
import { build } from '../src/core/compile.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { linksOf, untie } from '../src/core/flow.ts'
import { objectives } from '../src/core/objn.ts'
import type { Assets } from '../src/core/compile.ts'
import { defaults } from '../src/core/schema.ts'
const A: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: n => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const W = (sec: number) => ({ t: 'wait', a: { sec, rnd: 0 } }), hp = { t: 'hp', a: { op: '<=', n: 50 } }, late = { t: 'elapsed', a: { sec: 30 } }
const world = (acts: any[], on = 'start', a: any = {}) => { const p = newProject('t', 33); p.objs.push(newObj(p, 'player', [0, 0, 0])); const e = newEvent(p, on, a); e.acts = acts; p.events.push(e); return { p, e, gsc: () => build(p, A).gsc } }
test('if … else: both sides, all or any, turned round', () => {
  const g = world([{ t: 'iff', a: { cs: [hp, { ...late, not: true }], any: true, acts: [W(1)], els: [W(2)] } }]).gsc(); assert.match(g, /if \((!?\(self maps\\_fe::c_hp.*?\|\| !\(self maps\\_fe::c_elapsed.*?)\)\r?\n\s*self \w+ \(\);\r?\n\s*else\r?\n\s*self \w+ \(\);/)
  assert.doesNotMatch(world([{ t: 'iff', a: { cs: [hp], acts: [W(1)], els: [] } }]).gsc(), /\belse\b/); assert.doesNotMatch(world([{ t: 'iff', a: { cs: [], acts: [W(1)], els: [] } }]).gsc(), /if \(\)/)
})
test('wait until: for ever or for so long; repeat while', () => {
  assert.match(world([{ t: 'waitfor', a: { cs: [late], max: 0 } }]).gsc(), /while \(!\(\(self maps\\_fe::c_elapsed \(30\)\)\)\)/); assert.match(world([{ t: 'waitfor', a: { cs: [late], max: 20 } }]).gsc(), /gettime\(\) - t0 < 20000/); assert.match(world([{ t: 'whilst', a: { cs: [hp], gap: 2, acts: [W(1)] } }]).gsc(), /while \(\(self maps\\_fe::c_hp/)
})
test('an event that starts when conditions are true', () => { assert.match(world([W(1)], 'truth', { cs: [hp, late] }).gsc(), /!\(\(level maps\\_fe::c_hp .*?\) && \(level maps\\_fe::c_elapsed/); const { p } = world([W(1)], 'truth', { cs: [] }); assert.ok(check(p, A).some(i => i.lv === 'error' && /şart/.test(i.m[0]))) })
test('what lies in the “else” is found too', () => { const { p, e } = world([]), b = newEvent(p, 'called'); p.events.push(b); e.acts = [{ t: 'iff', a: { cs: [hp], acts: [], els: [{ t: 'runev', a: { e: b.id } }, { t: 'obj', a: { ...defaults(ACTS.obj.f), n: 4, text: 'x' } }] } }] as any; assert.equal(linksOf(p).length, 1); assert.ok(objectives(p).some(o => o.n === 4)); assert.equal(untie(p, linksOf(p)[0]).events[0].acts[0].a.els.length, 1) })
test('an objective shows its number, its name and its text', () => { for (const k of ['obj', 'objleft']) { const f = ACTS[k].f.slice(0, 3); assert.deepEqual(f.map(q => q.k), ['n', 'nm', 'text']); assert.ok(f[0].form && f[2].form) } })
test('every new block has words in both languages', () => { for (const S of [EVENTS, CONDS, ACTS]) for (const [k, b] of Object.entries(S)) for (const l of [b.l, b.s, ...b.f.map(f => f.l)]) assert.ok(l[0] && l[1] || k === 'trait', k) })
test('reinforcements get another job: those alive together, those still to come each', () => { const { p, e } = world([]), r = newObj(p, 'relief', [500, 0, 0]), z = newObj(p, 'zone', [0, 400, 0]); p.objs.push(r, z); for (const [how, act] of [['post', 'garrison'], ['guard', 'defend'], ['follow', 'follow'], ['stay', 'stay'], ['attack', 'attack']]) { e.acts = [{ t: 'newjob', a: { o: r.id, how, z: z.id, p: z.id } }] as any; const g = build(p, A).gsc; assert.match(g, new RegExp(`a_newjob \\("${r.id}", ::\\w+, ::\\w+, "all", 0\\)`)); assert.match(g, new RegExp(`a_${act} \\("${r.id}"`)); assert.match(g, new RegExp(`a_${act} \\("@self"`)) } })
