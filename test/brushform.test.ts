import test from 'node:test'
import assert from 'node:assert/strict'
import { FORMS, brushAt, brushLine, pull } from '../src/core/brushform.ts'
import { charFires, charSheet } from '../src/core/char.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
test('every form of the brush ends where its outline is drawn', () => {
  for (const [f] of FORMS) for (const a of [0, 30, 105]) { const b = { r: 400, f, a }, L = brushLine(b); for (const [x, y] of L) { assert.ok(Math.abs(brushAt(b, x, y) - 1) < 1e-3, `${f} ${a} ${x} ${y}`); assert.ok(brushAt(b, x * .5, y * .5) < .51); assert.ok(brushAt(b, x * 1.1, y * 1.1) > 1); assert.ok(Math.hypot(x, y) <= 401, 'inside the square the stroke looks at') } assert.equal(brushAt(b, 0, 0), 0) }
})
test('the round brush works as before, a sharp edge keeps its strength', () => {
  const b = { r: 400, f: 'round' as const, a: 0 }; for (const x of [0, 100, 399, 500]) assert.equal(pull(brushAt(b, x, 0), false), x >= 400 ? 0 : (1 - (x / 400) ** 2) ** 2)
  assert.equal(pull(.7, true), 1); assert.equal(pull(1, true), 0); assert.ok(pull(.95, true) < .3)
})
test('a drawn place burns only inside its outline', () => {
  const p = newProject(), L = [[-.5, -.5], [.5, -.5], [.5, 0], [0, 0], [0, .5], [-.5, .5]], o = newObj(p, 'char', [0, 0, 0], 0, { on: 'floor', w: 240, l: 240, fires: 6, pts: L }), V = charSheet(o).flatMap(q => q.rows.flat()) as any[]
  assert.ok(V.some(v => v[8] > 200)); for (const v of V) if (v[8] > 0) assert.ok(!(v[0] > 0 && v[1] > 0), `${v[0]} ${v[1]}`)
  const F = charFires(o); assert.equal(F.length, 6); for (const q of F) assert.ok(!(q[0] > 0 && q[1] > 0)); assert.equal(new Set(F.map(String)).size, 6)
  const w = charFires({ ...o, d: { ...o.d, on: 'wall' } }); assert.ok(w.every(q => q[2] >= 0 && q[2] <= 240)); assert.deepEqual(charFires({ ...o, d: { ...o.d, pts: undefined } }).length, 6)
})
