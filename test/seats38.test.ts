import test from 'node:test'; import assert from 'node:assert/strict'
import { SEATS } from '../src/core/schema.ts'
test('the men of the Soviet truck stand inside its bed', () => {
  // measured in the model: bed -121..15 by -55..52, floor at 44; a man takes 15 to every side
  const L = SEATS.sovtruck.slice(1); assert.equal(L.length, 8)
  for (const s of L) { assert.ok(s.at[0] >= -121 + 15 && s.at[0] <= 15 - 15, s.l[1]); assert.ok(s.at[1] >= -55 + 15 && s.at[1] <= 52 - 15, s.l[1]); assert.equal(s.at[2], 44); assert.equal(s.tag, undefined); assert.equal(s.yaw, s.at[1] < 0 ? -90 : 90) }
  L.forEach((a, i) => L.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) >= 28)))
})
test('the gunner of the halftrack holds a real pose, not a folder of poses', () => { const g = SEATS.halftrack.find(s => s.mg)!; assert.match(g.sit, /_forward_/) })
test('no furniture stands before a broken wall with studs, other holes change nothing', async () => {
  const { newProject, newObj } = await import('../src/core/defaults.ts'), { Ground, withGuns } = await import('../src/core/world.ts'), { buildHouse } = await import('../src/core/house.ts'), { furnitureBox } = await import('../src/core/rooms.ts')
  const p = newProject('t', 33), h = newObj(p, 'house', [0, 0, 0], 0, { seed: 7, use: 'home' }), g = new Ground(p), low = (o: any) => buildHouse(o).props.map(q => furnitureBox(q)).filter(b => b && b[4] < 40 && b[5] - b[4] > 8) as number[][]
  const all = low(h); assert.ok(all.length); const b = all[0], at = [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2], brk = (d: any) => newObj(p, 'brk', [at[0], at[1], 58], 0, { pre: true, host: h.id, pts: [[-55, -40], [55, -40], [0, 40]], ...d })
  assert.equal(withGuns(h, [h, brk({})], g), h); const l = low(withGuns(h, [h, brk({ stud: 'close' })], g)); assert.ok(l.length < all.length)
  for (const q of l) assert.ok(Math.hypot(at[0] - Math.max(q[0], Math.min(q[1], at[0])), at[1] - Math.max(q[2], Math.min(q[3], at[1]))) >= 55)
})
test('wheels that stand still in the game get names that turn', async () => {
  const { wheelSkin, rolling } = await import('../src/core/wheels.ts')
  assert.equal(wheelSkin('metal@truckhub_back.dds'), 'wheel_metal@fe_truckhub_back.dds'); assert.equal(wheelSkin('metal@halftracktread.dds'), 'tread_metal@fe_halftracktread.dds'); assert.equal(wheelSkin('metal@kwagon.dds'), 'metal@kwagon.dds')
  assert.equal(rolling('vehicle_german_truck'), 'vehicle_german_truck'); assert.equal(rolling('vehicle_truck_soviet'), 'fe_run_vehicle_truck_soviet')
})
