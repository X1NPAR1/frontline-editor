import test from 'node:test'
import assert from 'node:assert/strict'
import { LAMPS, lampAt, lampModel, lampNew, onWallAt } from '../src/core/lamps.ts'
import { carryHoles } from '../src/core/breach.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
test('a lamp shines from outside itself, and turns with it', () => {
  for (const [m, l] of Object.entries(LAMPS)) { const d = { model: m, ...lampNew(m) }, a = lampAt(d, 0)!, b = lampAt(d, 90)!; assert.deepEqual(a.from, l.from); assert.deepEqual([b.from[0], b.from[1]], [0, l.from[0]]); if (l.wall !== undefined) assert.ok(l.from[0] > l.bulb[0] || l.from[2] < l.bulb[2], m) }
  assert.equal(lampAt({ model: 'light_lightpole1on', lit: 'on', scale: 2 }, 0)!.from[2], 286)
})
test('a lamp that is out shows the dark model; one from an older project stays as it was', () => {
  assert.equal(lampModel({ model: 'light_streetlight2on', lit: 'off' }), 'light_streetlight2off'); assert.equal(lampModel({ model: 'light_streetlight2on' }), 'light_streetlight2on'); assert.equal(lampAt({ model: 'light_streetlight2on' }, 0), null)
  assert.equal(lampAt({ model: 'crate_misc1', lit: 'on' }, 0), null); assert.equal(lampModel({ model: 'light_yardlight1', lit: 'off' }), 'light_yardlight1')
  assert.equal(newObj(newProject(), 'prop', [0, 0, 0]).d.lit, 'look')
})
test('a wall lamp stands off its wall and goes along when the house moves', () => {
  assert.deepEqual(onWallAt('light_ext_lamp1on', [100, 0, 90], 0), [112, 0, 90]); const p = newProject(), h = newObj(p, 'house', [0, 0, 0], 0), l = newObj(p, 'prop', [200, 0, 90], 0, { model: 'light_ext_lamp2on', host: h.id })
  const q = carryHoles([h, l], [{ ...h, p: [50, 0, 0], yaw: 90 }, l])[1]; assert.deepEqual(q.p, [50, 200, 90]); assert.equal(q.yaw, 90)
})
