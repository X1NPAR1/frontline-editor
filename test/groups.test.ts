import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { KINDS } from '../src/core/schema.ts'
import { LISTS, PANELS, groupOf, inGroup } from '../src/ui/groups.ts'
import { sketch, sketchSvg } from '../src/core/sketch.ts'
test('every setting stands under exactly one small tab that exists', () => {
  for (const k in PANELS) { const g = PANELS[k].map(x => x[0]), fs = KINDS[k].fields; for (const f of fs) assert.ok(g.includes(groupOf(k, f)), k + '.' + f.k); assert.equal(g.reduce((n, x) => n + inGroup(k, x, fs).length, 0), fs.length, k) }
})
test('the names in the tables are real settings', () => {
  const src = readFileSync('src/ui/groups.ts', 'utf8'), all = new Set(Object.values(KINDS).flatMap(k => k.fields.map(f => f.k)))
  for (const m of src.matchAll(/'([a-z0-9_]+(?: [a-z0-9_]+){2,})'/g)) for (const w of m[1].split(' ')) assert.ok(all.has(w), w)
})
test('headings only name small tabs of their page', () => {
  const src = readFileSync('src/ui/panels.tsx', 'utf8'), ok = new Set([...Object.values(LISTS), ...Object.values(PANELS)].flat().map(g => g[0]).concat('*'))
  const used = [...src.matchAll(/data-g="([^"]+)"/g)].flatMap(m => m[1].split(' ')); assert.ok(used.length > 40); for (const g of used) assert.ok(ok.has(g), g)
})
test('the start screen draws any mission, an empty one too', () => {
  const S = sketch({ format: 1, title: 'x', objs: [], events: [] } as any); assert.match(sketchSvg(S), /^<svg/)
  const o = (t: string, p: number[], d: any = {}) => ({ id: t, t, name: '', p, yaw: 0, d }), T = sketch({ objs: [o('house', [0, 0, 0], { w: 400, l: 300 }), o('soldier', [90, 0, 0], { count: 4 }), o('player', [-500, 0, 0]), o('road', [0, 0, 0], { pts: [[0, 0], [900, 0]], w: 200 })], events: [{}, {}] } as any)
  assert.deepEqual(T.n, { house: 1, men: 4, car: 0, ev: 2 }); assert.ok(!/NaN|undefined/.test(sketchSvg(T)))
})
