import test from 'node:test'
import assert from 'node:assert/strict'
import { buildHouse } from '../src/core/house.ts'
import { houseNet } from '../src/core/ways.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
test('behind an open door there is a way point beyond the end of its leaf, so that a kicked in door does not lock the men out', () => {
  for (const [w, l, fl] of [[480, 384, 2], [416, 320, 1], [640, 480, 2]]) {
    const o = newObj(newProject(), 'house', [0, 0, 0], 0, { w, l, fl }), h = buildHouse(o) as any, n = houseNet(o, h) as any; let ok = 0, all = 0
    for (const d of h.doors) { if (d.raw || !/^\d-0-/.test(d.key)) continue; all++; const len = Math.hypot(d.mid[0] - d.hinge[0], d.mid[1] - d.hinge[1]) * 2, f = d.leaf * Math.PI / 180, x = -Math.sin(f), y = Math.cos(f); if (n.ways.some((q: number[]) => { const a = (q[0] - d.mid[0]) * x + (q[1] - d.mid[1]) * y, b = Math.abs((q[0] - d.mid[0]) * y - (q[1] - d.mid[1]) * x); return Math.abs(a) > len + 15 && Math.abs(a) < len + 90 && b < 60 })) ok++ }
    assert.ok(all > 0); assert.equal(ok, all, `${w}x${l}`)
  }
})
