import test from 'node:test'
import assert from 'node:assert/strict'
import { AREAS, asked, missing, partsOf, saysOf, storyOf } from '../src/core/areas.ts'
import type { Tell } from '../src/core/areas.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { KINDS, manyRelief } from '../src/core/schema.ts'
const T = (t: string, d: any = {}): Tell => { const p = newProject(), o = newObj(p, t, [0, 0, 0], 0, d); p.objs.push(o); return { p, o, n: i => i || '…', ai: i => [i, i] } }
test('every setting of an area is asked exactly once', () => { for (const [t, P] of Object.entries(AREAS)) assert.deepEqual(P.flatMap(x => x.q.map(q => q.k)).sort(), KINDS[t].fields.map(f => f.k).sort(), t) })
test('large answers are the real ones and nothing is empty', () => { for (const [t, P] of Object.entries(AREAS)) for (const x of P) for (const q of x.q) { const f = KINDS[t].fields.find(z => z.k === q.k)!; if (q.c && f.f === 'sel') assert.deepEqual(q.c.map(c => c[0]).sort(), f.opts!.map(o => o[0]).sort(), t + q.k); for (const l of [x.l, q.l, q.s, ...(q.c ?? []).flatMap(c => [c[1], c[2]])]) if (l) assert.ok(l[0] && l[1]) } })
test('the story is told for every choice, without holes', () => { for (const t of Object.keys(AREAS)) for (const f of KINDS[t].fields) for (const v of f.f === 'sel' ? f.opts!.map(o => o[0]) : f.f === 'bool' ? [true, false] : [f.def]) { const q = T(t, { [f.k]: v }); for (const l of [...storyOf(q), ...partsOf(q.o).map(x => saysOf(x, q)), ...missing(q).map(m => m.l)]) for (const s of l) assert.ok(s && !/undefined|NaN|null|\.\./.test(s.replace('…', '')), `${t}.${f.k}=${v}: ${s}`) } })
test('what is missing is named and goes away', () => {
  assert.deepEqual(missing(T('siege')).map(m => m.part), ['when', 'from']); assert.deepEqual(missing(T('siege', { start: 'begin', from: ['a'] })), []); assert.deepEqual(missing(T('battle')).map(m => m.part), ['from']); assert.deepEqual(missing(T('battle', { born: 'near' })), []); assert.deepEqual(missing(T('alarm', { shot: false, see: 0 })).map(m => m.part), ['why']); assert.deepEqual(missing(T('relief')), [])
  const q = T('siege', { from: ['a'] }), e = newEvent(q.p, 'start', {}, 'Tank gelsin'); e.acts = [{ t: 'siege', a: { o: q.o.id } }]; q.p.events.push(e); assert.deepEqual(missing(q), []); assert.match(saysOf(partsOf(q.o)[0], q)[0], /Tank gelsin/)
})
test('a plain zone does not ask whom it harms', () => { assert.ok(!partsOf(T('zone').o).some(x => x.id === 'hit')); const o = T('zone', { fx: 'mines' }).o; assert.equal(asked(o, partsOf(o).find(x => x.id === 'hit')!).length, 3) })
test('reinforcements of several types, and an old map with one', () => {
  const { o, p } = T('relief', { ais: ['ally_airborne_garand', 'ally_airborne_thompson', 'ally_airborne_thompson'] }); assert.match(saysOf(partsOf(o).find(x => x.id === 'who')!, { p, o, n: i => i, ai: i => [i, i] })[0], /garand ve .*thompson/)
  const old = { ...o, d: { ...o.d, ais: undefined, ai: 'ally_airborne_bar' } }, m = manyRelief({ ...p, objs: [old as any] }); assert.deepEqual(m.objs[0].d.ais, ['ally_airborne_bar']); assert.equal(m.objs[0].d.ai, undefined); assert.equal(manyRelief(m), m)
})
