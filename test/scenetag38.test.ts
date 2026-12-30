import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { menOn, setTag, squads } from '../src/core/quick.ts'
import { expand } from '../src/core/extra.ts'
import { SCN } from '../src/core/scenes.ts'
test('the men of a living scene count in its tag', () => {
  let p = newProject('t', 65); const s = newObj(p, 'soldier', [0, 0, 0], 0, {}), l = newObj(p, 'live', [300, 0, 0], 0, { scn: 'mortar' }); p.objs.push(s, l); p = setTag(p, [s.id, l.id], 'havan')
  const n = SCN.find(q => q.id === 'mortar')!.roles.length; assert.equal(menOn(p.objs[1]), n); const g = squads(p)[0]; assert.equal(g.tag, 'havan'); assert.equal(g.men, 1 + n); assert.deepEqual(g.ids, [s.id, l.id])
  const men = expand(p).objs.filter(o => o.t === 'soldier' && String(o.d.group).split(', ').includes('havan')); assert.equal(men.length, 1 + n)
})
