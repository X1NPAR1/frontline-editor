import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { fans, glow, partAt, same } from '../src/core/glow.ts'
import type { Part } from '../src/core/glow.ts'
import { FLOOR_H, buildHouse, layOf, units } from '../src/core/house.ts'
import * as E from '../src/core/planedit.ts'

const mk = (d: any = {}) => { const o = newObj(newProject(), 'house', [0, 0, 0], 0, { w: 512, l: 416, fl: 2, use: 'home', rooms: 1, stairs: true, ...d }); o.d.plan = E.fullPlan(o); return { o, h: buildHouse(o) } }
test('what is chosen on the wall is lit where it stands, and a click there chooses it again', () => {
  const { o, h } = mk({ annex: { side: 1, w: 224, l: 224, fl: 1, roof: 'gable', off: 0 } }); assert.equal(units(o).length, 2)
  for (const w of h.wins) {
    const [b] = glow(o, h, { t: 'bay', k: w.key }), m = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], y = w.yaw * Math.PI / 180
    assert.ok(Math.abs(m[2] - w.p[2] - w.h / 2) < 2); assert.ok(b.every(Number.isFinite))
    assert.ok(same(partAt(o, [w.p[0], w.p[1], m[2]], [Math.round(Math.cos(y)), Math.round(Math.sin(y)), 0]), { t: 'bay', k: w.key }), w.key)
  }
})
test('inner walls, doorways, rooms and things light up on their storey', () => {
  const { o, h } = mk(), F = layOf(o).floors[0], w = F.strips[0], q = E.addItem(o, 1, 'furniture_table1', 100, 0)
  const [b] = glow(o, h, { t: 'wall', f: 0, id: w.wall.id }); assert.ok(b[2] === 0 && b[5] < FLOOR_H)
  const hl = F.walls.flatMap(v => v.holes)[0]; if (hl) assert.ok(glow(o, h, { t: 'hole', f: 0, id: hl.n }).length > 0)
  const p: Part = { t: 'room', f: 1, x: 100, y: 0 }; assert.ok(glow(o, h, p).every(r => r[2] > FLOOR_H && r[5] < FLOOR_H + 7))
  o.d.plan = q.plan; const i = q.plan.floors[1].items.at(-1)!, [g] = glow(o, buildHouse(o), { t: 'item', f: 1, id: i.id }); assert.ok(g[2] >= FLOOR_H && g[5] > g[2])
  assert.ok(same(partAt(o, [i.x, i.y, FLOOR_H + 20], [0, 0, 1], true), { t: 'item', f: 1, id: i.id })); assert.equal(partAt(o, [0, 0, 2 * FLOOR_H + 60], [0, .5, .8]), 'roof')
})
test('the swing drawn for a door has the angle that was set, and outer doors turn into the house', () => {
  const { o, h } = mk(), k = h.doors.find(d => d.key === '0-0-2' || /^0-0/.test(d.key))!.key.replace(/[lr]$/, ''); o.d.dset = { [k]: { dturn: 40 } }
  for (const q of fans(o, h)) { assert.equal(Math.abs(q.deg), q.key === k ? 40 : 95); assert.ok(q.r > 15 && q.r < 130) }
  const q = fans(o, h).find(v => v.key === k)!, a = (q.leaf + q.deg) * Math.PI / 180; assert.ok(Math.sin(a) > 0)
})
