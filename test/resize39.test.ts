import test from 'node:test'
import assert from 'node:assert/strict'
import { alike, allAlike } from '../src/core/alike.ts'
import { athome, cutsOf, pulled, solidsAt } from '../src/core/cut.ts'
import { Bsp } from '../src/core/bsp.ts'
import { writeBsp } from '../src/core/base.ts'
import { KINDS, type Obj } from '../src/core/schema.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { GRASS, BRICK, ROOF, drawn, obj, world } from './bspbox.ts'
const lone = () => world([{ b: [-2000, -2000, -16, 2000, 2000, 0], sh: GRASS }, { b: [0, 0, 0, 16, 256, 160], sh: BRICK }, { b: [0, 0, 160, 256, 256, 176], sh: ROOF, terrain: true }])
test('a piece twice as high and half as wide: what is seen and what is solid agree', () => {
  const b = lone(), o = obj([0, 0, 0, 256, 256, 176], { p: [600, 700, 40], yaw: 90 }, { sx: .5, sz: 2 }), C = cutsOf([o]); assert.equal(C.out.length, 1); assert.equal(C.put.length, 1)
  const w = new Bsp(writeBsp(b, b.ents, null, C)), M = w.models[1]; assert.deepEqual([...M.mins, ...M.maxs].map(Math.round), [-65, -129, -1, 65, 129, 353]); assert.deepEqual(w.sideBox(M.fb), [-64, -128, 0, -56, 128, 320])
  const e = w.v.getInt32(w.lump[23].off + w.v.getInt32(w.lump[27].off + 48 + 32, true) * 4, true), at = w.lump[25].off + w.v.getInt32(w.lump[24].off + e * 16 + 8, true) * 12; assert.equal(w.v.getFloat32(at, true), -64); assert.equal(w.v.getFloat32(at + 8, true), 320); assert.equal(drawn(w, 1), 24)
  // the wall stood 128 left of the middle: now 64, and turned by a quarter it is the front one, 40 above the ground
  const P = solidsAt(b, o)[0], inn = (q: number[]) => P.every(([n, d]) => n[0] * q[0] + n[1] * q[1] + n[2] * q[2] <= d + .01); assert.ok(inn([600, 640, 350])); assert.ok(!inn([600, 640, 365])); assert.ok(!inn([600, 650, 100])); assert.ok(inn([720, 640, 41]))
})
test('larger in its own place it is no longer the original, and back at one it is', () => {
  const o = obj([0, 0, 0, 256, 256, 176]); assert.ok(athome(o)); assert.ok(!athome({ ...o, d: { ...o.d, sy: 1.5 } })); assert.ok(athome({ ...o, d: { ...o.d, sx: 1, sy: 1, sz: 1 } }))
})
test('a slanted side keeps touching the same corners', () => {
  const n: [number, number, number] = [Math.SQRT1_2, 0, Math.SQRT1_2], [m, d] = pulled(n, 100, [2, 1, .5]), p = [40, 9, 100 / Math.SQRT1_2 - 40]; assert.ok(Math.abs(m[0] * p[0] * 2 + m[1] * p[1] + m[2] * p[2] * .5 - d) < 1e-6); assert.ok(Math.abs(Math.hypot(...m) - 1) < 1e-9)
})
test('all like it: the same model, house or soldier, without what is locked', () => {
  const p = newProject('t', 33), add = (t: string, d: any, c: any = {}) => { const o = { ...newObj(p, t, [0, 0, 0], 0, d), ...c } as Obj; p.objs.push(o); return o }
  const a = add('prop', { model: 'crate' }), b = add('prop', { model: 'crate', scale: 2 }), c = add('prop', { model: 'barrel' }), l = add('prop', { model: 'crate' }, { locked: true }), h = add('building', { b: 'bakery' }), g = add('building', { b: 'bakery' }), s = add('soldier', { ai: 'x' }), t = add('soldier', { ai: 'x' }), u = add('soldier', { ai: 'y' })
  assert.deepEqual(allAlike(p.objs, [a.id]), [a.id, b.id]); assert.deepEqual(allAlike(p.objs, [a.id, c.id]), [a.id, b.id, c.id]); assert.ok(!allAlike(p.objs, [a.id]).includes(l.id)); assert.deepEqual(allAlike(p.objs, [h.id]), [h.id, g.id]); assert.deepEqual(allAlike(p.objs, [s.id]), [s.id, t.id]); assert.ok(!alike(s, u)); for (const k of Object.keys(KINDS)) if (k !== 'cut') { const o = newObj(p, k, [0, 0, 0], 0, {}); assert.ok(alike(o, { ...o, id: 'z' }), k) }
})
