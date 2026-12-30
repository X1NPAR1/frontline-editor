import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { Ground } from '../src/core/world.ts'

const land = (deep: number, old = false) => { const p = newProject('r', 65), o = newObj(p, 'river', [-3900, 0, 0], 0, { w: 400, deep, bend: 0, pts: [[0, 0], [7800, 0]] }); if (old) delete o.d.dry; p.objs.push(o); return new Ground(p) }
test('soldiers stay out of the deep part of a new river, a map from before is as it was', () => {
  const g = land(90); assert.ok(g.drown(0, 0)); assert.ok(!g.drown(0, 700)); assert.ok(!land(36).drown(0, 0), 'shallow'); assert.ok(!land(90, true).drown(0, 0), 'old')
})
