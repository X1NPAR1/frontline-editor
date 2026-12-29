import test from 'node:test'
import assert from 'node:assert/strict'
import { Brush, dot } from '../src/core/mapfile.ts'
import { OWNBUILD } from '../src/core/ownbuild.ts'
test('the buildings of the program are made of whole, closed pieces', () => {
  for (const { d, make } of OWNBUILD) {
    const p = make(), all = [...p.prims, ...p.ents.flatMap(e => e.prims)] as Brush[]; assert.ok(p.prims.length > 20, d.id); let hi = -1e9
    all.forEach((b, i) => { const v = b.verts(), P = b.planes(); assert.ok(v.length >= 4 && v.every(q => q.every(Number.isFinite)), `${d.id} ${i} ${v.length}`); const c = [0, 1, 2].map(k => v.reduce((s, q) => s + q[k], 0) / v.length) as [number, number, number]
      P.forEach(([n, e], k) => { assert.ok(dot(n, c) < e - .05, `${d.id} ${i} ${k} looks inward`); assert.ok(v.filter(q => Math.abs(dot(n, q) - e) < .3).length >= 3, `${d.id} ${i} ${k} ${b.faces[k].sh} is not used`) }); hi = Math.max(hi, ...v.map(q => q[2])) })
    assert.ok(hi < d.box[5] + 60, `${d.id} ${hi}`); if (d.enter) assert.ok(p.nodes.length > 4 && p.ents.some(e => e.k.targetname === 'fe_stockdoor'))
    for (const n of p.nodes) for (const [i, b] of p.prims.entries()) if (b instanceof Brush && !b.faces.every(f => f.sh.startsWith('common/'))) assert.ok(b.planes().some(([m, e]) => dot(m, n.o) > e - .01), `${d.id}: node ${n.o} inside brush ${i}`)
  }
})
