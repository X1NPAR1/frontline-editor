import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { expand } from '../src/core/extra.ts'
import { SCN, roleAi } from '../src/core/scenes.ts'

test('a living scene is played by the man who was chosen, also by one of the other side', () => {
  const p = newProject('x'), us = 'ally_airborne_garand'
  for (const scn of ['attention', 'stroll', 'mortar']) { p.objs.push(newObj(p, 'live', [0, 0, 0], 0, { scn, ai: us })) }
  const men = expand(p).objs.filter(o => o.t === 'soldier'); assert.equal(men.length, 4); for (const m of men) assert.equal(m.d.ai, us)
  for (const S of SCN) for (const r of S.roles) { assert.equal(roleAi(S, r.ai, ''), r.ai); assert.equal(roleAi(S, r.ai, r.ai), r.ai) }
})
