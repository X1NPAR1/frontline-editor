import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { ladderPrims } from '../src/core/extra.ts'
import { campPrims } from '../src/core/camp.ts'
import type { Brush } from '../src/core/mapfile.ts'
const span = (b: Brush) => { const v = b.verts(); return [0, 1].map(i => [Math.min(...v.map(p => p[i])), Math.max(...v.map(p => p[i]))]) }
test('a player meets the ladder before its rails', () => {
  const p = newProject(), L = ladderPrims(newObj(p, 'ladder', [0, 0, 0], 0)), [c, ...r] = L.map(span)
  for (const q of r) for (const i of [0, 1]) assert.ok(c[i][0] < q[i][0] && c[i][1] > q[i][1])
  const T = campPrims({ d: { look: 'tower' } } as any), t = campPrims({ d: { look: 'tower' } } as any, true).length; assert.equal(T.length, t)
  const k = T.map(span).filter(q => q[0][1] < -57 && q[0][0] > -64 && q[1][0] > -15 && q[1][1] < 15), w = Math.max(...k.map(q => q[1][1])), f = Math.min(...k.map(q => q[0][0])); assert.equal(w, 14); assert.equal(f, -63.5)
})
