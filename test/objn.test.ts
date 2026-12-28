import test from 'node:test'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { ACTS, CONDS } from '../src/core/blocks.ts'
import { defaults } from '../src/core/schema.ts'
import { freeObjective, objLabel, objectives, ownNumbers, renumber } from '../src/core/objn.ts'
const make = () => {
  const p = newProject('t'), a = newEvent(p, 'start', {}, 'a'); p.events.push(a); const b = newEvent(p, 'objend', { n: 2, how: 'done' }, 'b'); p.events.push(b)
  a.acts = [{ t: 'obj', a: { ...defaults(ACTS.obj.f), n: 2, nm: 'Ahşap bina', text: 'Temizle!' } }, { t: 'obj', a: { ...defaults(ACTS.obj.f), n: 3, text: 'Flak' } }]; b.acts = [{ t: 'objdone', a: { n: 2 } }]; b.conds = [{ t: 'objis', a: { ...defaults(CONDS.objis.f), n: 3 } }]
  const s = newObj(p, 'siege', [0, 0, 0]); s.d.o = 1; s.d.text = 'Savun'; p.objs.push(s); return p
}
test('objectives are offered by name with the number behind it', () => {
  const g = objectives(make()); assert.deepEqual(g.map(x => objLabel(g, x.n)), ['Savun (#1)', 'Ahşap bina (#2)', 'Flak (#3)']); assert.equal(objLabel(g, 9), '#9')
})
test('a new number takes everything along that speaks of the objective', () => {
  const p = make(); p.events[0].acts[0].a.n = 5; const q = renumber(p, 2, 5)
  assert.equal(q.events[1].on.a.n, 5); assert.equal(q.events[1].acts[0].a.n, 5); assert.equal(q.events[1].conds[0].a.n, 3); assert.equal(p.events[1].on.a.n, 2)
  const w = make(); w.events[0].acts[0].a.n = 3; assert.equal(renumber(w, 2, 3), w, 'the number belongs to another objective'); const k = make(); assert.equal(renumber(k, 2, 6), k)
})
test('a new objective takes the lowest free number', () => {
  const p = make(); p.objs = []; assert.equal(freeObjective(p), 1); p.events[0].acts[0].a.n = 1; assert.equal(freeObjective(p), 2)
  const c = ownNumbers(p, { acts: [{ t: 'obj', a: defaults(ACTS.obj.f) }] }); assert.equal(c.x.acts[0].a.n, 2)
  p.events[0].acts[0].off = true; assert.equal(freeObjective(p), 2, 'a step that is switched off keeps its number')
})
test('a copied event gets its own numbers, inside and out', () => {
  const p = make(), e = structuredClone(p.events[0]); e.acts.push({ t: 'objdone', a: { n: 2 } }, { t: 'objdone', a: { n: 1 } })
  const c = ownNumbers(p, { events: [e] }); assert.deepEqual(c.x.events[0].acts.map(a => a.a.n), [4, 5, 4, 1]); assert.equal(e.acts[0].a.n, 2)
  const s = ownNumbers(p, { objs: p.objs }); assert.equal(s.x.objs[0].d.o, 4)
})
test('with 15 objectives there is no number left', () => {
  const p = make(); p.events[0].acts = Array.from({ length: 15 }, (_, i) => ({ t: 'obj', a: { ...defaults(ACTS.obj.f), n: i + 1 } })); assert.equal(freeObjective(p), 0); assert.equal(ownNumbers(p, { acts: [{ t: 'obj', a: defaults(ACTS.obj.f) }] }).full, true)
})
