import test from 'node:test'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { ACTS, CONDS } from '../src/core/blocks.ts'
import { defaults } from '../src/core/schema.ts'
import { objLabel, objectives, renumber } from '../src/core/objn.ts'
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
