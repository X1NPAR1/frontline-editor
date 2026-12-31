import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Brush, Patch, box } from '../src/core/mapfile.ts'
import { bareOut, plainer, sheets, sidesOf } from '../src/core/lean.ts'
import { buildHouse } from '../src/core/house.ts'
import { hideInside } from '../src/core/seal.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { uncrowd } from '../src/core/compile.ts'
import { evenGround } from '../src/core/pipeline.ts'
import { READYMAPS } from '../src/core/readymaps.ts'

test('a straight box has six sides, a turned one fourteen', () => { const b = box(0, 0, 0, 40, 8, 60, 'x/a'); assert.equal(sidesOf(b), 6); assert.equal(sidesOf(b, .6), 14) })
test('a pane on a wall becomes one sheet that looks the same way and has the same picture', () => {
  const b = box(0, 0, 0, 40, 2, 60, 'common/caulk'), i = b.planes().findIndex(([n]) => n[1] < -.9); b.faces[i].sh = 'x/pane'; const [q] = sheets([b], () => [64, 64]); assert.ok(q instanceof Patch); assert.equal(q.sh, 'x/pane')
  const [[p, r], [s]] = q.rows, u = [0, 1, 2].map(k => s[k] - p[k]), v = [0, 1, 2].map(k => r[k] - p[k]); assert.ok(u[2] * v[0] - u[0] * v[2] < 0, 'the front looks away from the wall'); assert.ok(q.rows.flat().every(c => Math.abs(c[1]) < .01))
  assert.ok(sheets([box(0, 0, 0, 40, 20, 60, 'x/a')], () => [64, 64])[0] instanceof Brush)
})
test('a closed house gets much lighter and loses nothing one can see', () => {
  const o = newObj(newProject(), 'house', [0, 0, 0]); o.d.noin = true; const h = buildHouse(o), a = hideInside(h.prims).prims, b = sheets(bareOut(a), () => [256, 256]), c = plainer(h.prims, h.wins), n = (l: any[]) => l.reduce((s, q) => s + (q instanceof Brush ? sidesOf(q, .6) : 0), 0)
  assert.equal(b.length, a.filter(q => !(q instanceof Brush) || q.faces.some(f => !/^common\/caulk/.test(f.sh))).length); assert.ok(n(b) < n(a) * .65, `${n(b)} of ${n(a)}`); assert.ok(c.length < h.prims.length)
})
test('every ready map has houses to go into, and no more wrecks than whole ones', () => { for (const m of READYMAPS) { const all = m.make(false).p.objs, H = all.filter(o => o.t === 'house'), open = H.filter(o => !o.d.noin); assert.ok(open.length >= 3, `${m.id}: ${open.length}`); assert.ok(H.filter(o => o.d.rub).length <= H.length / 2 + 1, m.id); assert.ok(!all.some(o => o.t === 'building'), m.id) } })
test('crumbs in the heights of the ground go away, its places stay', () => { const v = (x: number, y: number, z: number): any => [x, y, z, 0, 0, 255, 255, 255, 255], q = new Patch('x/g', [[v(0, 0, 1.25), v(0, 64.5, 2)], [v(64, 0, -3.6), v(64, 64.5, 8)]]), b = box(0, 0, 0, 8, 8, 8.5, 'x/a'), w = JSON.stringify(b), e = { ents: [{ k: {}, prims: [q, b] }] }; assert.equal(evenGround(e), true); assert.deepEqual(q.rows.flat().map(c => c.slice(0, 3)), [[0, 0, 1], [0, 64.5, 2], [64, 0, -4], [64, 64.5, 8]]); assert.equal(JSON.stringify(b), w); assert.equal(evenGround(e), false) })
test('two walking points on the same spot become one, the one with a name stays', () => { const n = (x: number, name?: string): any => ({ o: [x, 0, 0], cls: 'node_pathnode', name }); const r = uncrowd([n(0), n(0, 'fe_wp'), n(50), n(50), n(100)]); assert.deepEqual(r.map(q => [q.o[0], q.name]), [[0, 'fe_wp'], [50, undefined], [100, undefined]]) })
