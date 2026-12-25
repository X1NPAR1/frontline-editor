import test from 'node:test'
import assert from 'node:assert/strict'
import { SEEMAX, crowdOrder, fitSight, seeFar } from '../src/core/sight.ts'
import { counted } from '../src/core/compile.ts'
const put = (n: number, m: string, w: number, seed = 1) => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; return Array.from({ length: n }, () => ({ model: m, p: [(r() - .5) * w, (r() - .5) * w, 0], ang: [0, 0, 0], scale: 1, solid: true })) as any[] }
test('no view holds more than the game can draw, and a small wood stays whole', () => {
  assert.ok(fitSight(put(1500, 'pine', 6000), [], 4096).every(Boolean))
  const L = [...put(3000, 'pine', 7000), ...put(2000, 'grasstuft', 7000, 7)], fixed = put(300, 'pine', 7600, 3).map(m => [m.p[0], m.p[1]] as [number, number]), keep = fitSight(L, fixed, 4096), P = [...L.filter((_, i) => keep[i]).map(m => m.p), ...fixed]
  for (let x = -3300; x <= 3300; x += 660) for (let y = -3300; y <= 3300; y += 660) for (let a = 0; a < 360; a += 15) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), k = Math.tan(42 * Math.PI / 180), n = P.filter(q => { const dx = q[0] - x, dy = q[1] - y, f = dx * c + dy * s; return f > 0 && Math.abs(dy * c - dx * s) < f * k }).length; assert.ok(n <= 2045, `${x} ${y} ${a}: ${n}`) }
  const far = fitSight(L, fixed, 4096, { far: 1400 }).filter(Boolean).length; assert.ok(far > keep.filter(Boolean).length); assert.ok(SEEMAX < 2045)
})
test('plants that stand in one another go first', () => {
  const L = [...put(40, 'pine', 6000), { ...put(1, 'pine', 10)[0] }, { ...put(1, 'pine', 10)[0] }], o = crowdOrder(L); assert.equal(o.length, L.length); assert.equal(new Set(o).size, L.length); assert.ok(o[0] >= 40)
})
test('how far one sees goes by the thinnest fog', () => { assert.equal(seeFar({ env: { fog: 2500 }, events: [] }), 2500); assert.equal(seeFar({ env: { fog: 2500 }, events: [{ acts: [{ t: 'fog', a: { n: 9000 } }] }] }), 9000); assert.equal(seeFar({ env: { fog: 0 }, events: [] }), 0) })
test('the number that is left', () => { assert.equal(counted('Düşman saldırısını püskürt!\n', 'tr'), 'Düşman saldırısını püskürt! [Kalan: %s]'); assert.equal(counted('Hold 100% ', 'en'), 'Hold 100 [Remaining: %s]') })
