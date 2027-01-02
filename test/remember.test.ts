import test from 'node:test'
import assert from 'node:assert/strict'
import { fillInside, hideInside, kept, keyOf } from '../src/core/seal.ts'
import { buildHouse } from '../src/core/house.ts'
import { nearest } from '../src/core/lines.ts'
import { distToLine } from '../src/core/world.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
const text = (l: any[]) => JSON.stringify(l.map(b => b.faces ? [b.faces.map((f: any) => [f.p, f.sh, f.t]), b.detail] : [b.sh, b.rows]))
const house = (c: any = {}) => newObj(newProject(), 'house', [0, 0, 0], 0, { w: 640, l: 448, fl: 2, noin: true, ...c })
test('a closed house that did not change is the same without looking again', () => {
  kept.clear(); const prims = buildHouse(house(), true).prims, a = hideInside(prims), fa = fillInside(a.prims, a.sees, 60, a.key), n = kept.size; assert.equal(n, 2)
  const store = JSON.parse(JSON.stringify([...kept])); kept.clear(); for (const [k, v] of store) kept.set(k, v) // as it comes back from the disk
  const again = buildHouse(house(), true).prims, b = hideInside(again), fb = fillInside(b.prims, b.sees, 60, b.key); assert.equal(kept.size, n); assert.equal(text(b.prims), text(a.prims)); assert.equal(text(fb), text(fa)); assert.equal(b.hidden, a.hidden); assert.ok(a.hidden > 0)
  assert.notEqual(keyOf(buildHouse(house({ w: 656 }), true).prims), a.key)
})
test('the way to a line is the same as when every piece is measured', () => {
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let k = 0; k < 400; k++) {
    const P = Array.from({ length: 2 + Math.floor(R() * 14) }, () => [Math.round(R() * 40) * 50, Math.round(R() * 40) * 50] as [number, number]), x = R() * 2400 - 200, y = R() * 2400 - 200; let d = 1e9
    for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1))); d = Math.min(d, Math.hypot(x - a[0] - u * t, y - a[1] - v * t)) }
    const n = nearest(x, y, P); assert.ok(Math.abs(n.d - d) < 1e-6 && Math.abs(Math.hypot(n.p[0] - x, n.p[1] - y) - d) < 1e-6); assert.ok(Math.abs(distToLine(x, y, P)[0] - d) < 1e-6); const m = nearest(x, y, P, 300); assert.equal(m.d, n.d < 300 ? n.d : 300); if (n.d < 300) assert.deepEqual(m, n)
  }
})
