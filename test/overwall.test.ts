import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { Ground, climbOver, climbTop } from '../src/core/world.ts'
import { jumpPlan } from '../src/core/chute.ts'
test('a man crosses at the top of the wall, higher if asked, never lower', () => {
  const p = newProject('t', 65), w = newObj(p, 'wall', [0, 0, 0], 0, { line: 'concrete', h: 128, pts: [[-200, 0], [200, 0]] }); p.objs.push(w); const c = newObj(p, 'climb', [0, 28, 0], 270, { how: 'fence_climb' }); p.objs.push(c); const g = new Ground(p, () => null)
  assert.equal(climbTop(c, p.objs, 54, g), 128); assert.equal(climbOver({ ...c, d: { ...c.d, top: 60 } }, p.objs, 54, g), 128); assert.equal(climbOver({ ...c, d: { ...c.d, top: 180 } }, p.objs, 54, g), 180)
  assert.equal(climbTop({ ...c, p: [900, 28, 0] }, p.objs, 54, g), 0)
})
test('the parachute comes down as fast as it is set', () => {
  const p = newProject('t', 65), f = (cfall?: string) => { const o = newObj(p, 'player', [0, 0, 0], 0, { chute: true, ch: 1600, ...(cfall ? { cfall } : {}) }); return jumpPlan(o, p, () => 0).fall }
  assert.equal(f('mid'), f()); assert.ok(f('vslow') > f('slow') && f('slow') > f('mid') && f('mid') > f('fast') && f('fast') > f('vfast')); assert.ok(f('vfast') >= 3.6)
})
