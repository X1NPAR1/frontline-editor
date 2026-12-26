import test from 'node:test'
import assert from 'node:assert/strict'
import { missing } from '../src/core/areas.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { LOOKS, looksFor } from '../src/core/looks.ts'
import { Ground, borderBase, borderBrushes } from '../src/core/world.ts'
import { cornersOf, planeOf } from '../src/core/mapfile.ts'
const span = (b: any) => { const v = cornersOf(b.faces.map((f: any) => planeOf(f.p))); return [Math.min(...v.map((q: any) => q[2])), Math.max(...v.map((q: any) => q[2]))] }
test('an invisible wall on an upper storey leaves the storey below open', () => {
  const p = newProject(), o = newObj(p, 'border', [0, 0, 142], 0, { pts: [[0, 0], [56, 0]], closed: false, flat: true, h: 104 }), g = new Ground(p), z = g.at(0, 0) + 142
  assert.equal(borderBase(o, g), z); const B = borderBrushes(o, g); assert.equal(B.length, 1); const [a, b] = span(B[0]); assert.ok(Math.abs(a - z + 4) < .1 && Math.abs(b - z - 104) < .1, `${a} ${b}`)
})
test('one that follows the ground still reaches below it', () => { const p = newProject(), o = newObj(p, 'border', [0, 0, 0], 0, { pts: [[0, 0], [56, 0]], closed: false }), g = new Ground(p); assert.equal(borderBase(o, g), null); assert.ok(span(borderBrushes(o, g)[0])[0] <= g.at(0, 0) - 63) })
test('there are pictures for whatever can be used, taken, broken or shot', () => { for (const m of ['press', 'take', 'hold', 'shoot']) assert.ok(looksFor(m).length >= 3, m); assert.equal(new Set(LOOKS.map(q => q.m + q.for)).size, LOOKS.length) })
test('what an interaction and a hidden wall still need', () => {
  const T = (t: string, d: any) => { const p = newProject(), o = newObj(p, t, [0, 0, 0], 0, d); p.objs.push(o); return { p, o, n: (i: string) => i, ai: (i: string) => [i, i] as any } }
  assert.deepEqual(missing(T('use', { mode: 'bomb' })).map(m => m.part), ['blast']); assert.deepEqual(missing(T('use', { mode: 'bomb', kills: ['a'] })), []); assert.deepEqual(missing(T('use', { mode: 'take', model: '' })).map(m => m.part), ['look']); assert.deepEqual(missing(T('use', { mode: 'press' })), [])
  assert.deepEqual(missing(T('border', { off: true })).map(m => m.part), ['when']); assert.deepEqual(missing(T('border', {})), [])
})
