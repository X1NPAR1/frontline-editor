import test from 'node:test'
import assert from 'node:assert/strict'
import { areaPts, around, edgePts, fewer, formArea, formD, formOf, inArea, reshape, SHAPED, toEdge } from '../src/core/area.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { expand } from '../src/core/extra.ts'
import { LAKES } from '../src/core/lake.ts'
import { ringsFor } from '../src/core/rings.ts'
import { Ground, plantModels } from '../src/core/world.ts'
import type { XY } from '../src/core/lines.ts'
const mk = (t: string, d: any = {}, yaw = 0, at = [0, 0, 0]) => { const p = newProject(), o = newObj(p, t, at as any, yaw, d); p.objs.push(o); return { p, o } }
test('every area takes every ready shape and names it again', () => { for (const t of SHAPED) for (const q of LAKES) { const { o } = mk(t); Object.assign(o.d, formD(t, q[0], o.d)); assert.equal(formOf(o), q[0], t + ' ' + q[0]); assert.ok(edgePts(o).length <= 48) } })
test('a new area is what it always was', () => { for (const t of SHAPED) assert.equal(areaPts(mk(t).o), null, t); assert.equal(formOf(mk('alarm').o), 'round'); assert.equal(formOf(mk('zone').o), 'square') })
test('an alarm keeps its size when it gets a shape, and has no circle then', () => {
  const { p, o } = mk('alarm', { r: 700 }); assert.ok(ringsFor(p, { sel: [o.id], ev: null, scene: null } as any).length); Object.assign(o.d, formD('alarm', 'l', o.d)); assert.equal(o.d.w, 1400)
  assert.ok(!ringsFor(p, { sel: [o.id], ev: null, scene: null } as any).some((r: any) => r.spot?.k === 'r'))
})
test('a pulled corner moves alone, also on a turned area', () => {
  const { o } = mk('zone', { w: 800, l: 600, area: formArea('square') }, 37, [500, -200, 0]), W = (q: any) => { const f = q.yaw * Math.PI / 180; return areaPts(q)!.map(v => [q.p[0] + v[0] * Math.cos(f) - v[1] * Math.sin(f), q.p[1] + v[0] * Math.sin(f) + v[1] * Math.cos(f)] as XY) }
  const a = W(o), to: XY = [a[2][0] + 300, a[2][1] + 120], L = areaPts(o)!; L[2] = around(o, [to])[0]; const r = reshape(o, L)!, b = W({ ...o, p: r.p, d: { ...o.d, ...r.d } })
  b.forEach((q, i) => { const s = i === 2 ? to : a[i]; assert.ok(Math.hypot(q[0] - s[0], q[1] - s[1]) < 2, i + ': ' + q + ' / ' + s) }); assert.equal(reshape(o, [[0, 0], [5, 0], [0, 5]]), null)
})
test('the line of a shape is felt where it is drawn', () => { const { o } = mk('plants', { w: 1000, l: 1000, area: formArea('l') }); const e = areaPts(o)!; assert.ok(toEdge(o, ...e[0]) < 1); assert.ok(toEdge(o, 5000, 0) > 4000) })
test('a pen line keeps few corners', () => { const P: XY[] = Array.from({ length: 300 }, (_, i) => [Math.cos(i / 150 * Math.PI) * (900 + 80 * Math.sin(i)), Math.sin(i / 150 * Math.PI) * 700]); const Q = fewer(P); assert.ok(Q.length > 5 && Q.length <= 36, '' + Q.length) })
test('plants stand only inside of the shape', () => {
  const { p, o } = mk('plants', { w: 900, l: 900 }); Object.assign(o.d, formD('plants', 'square', o.d)); const g = new Ground(p), all = plantModels(o, g, p.objs).length; Object.assign(o.d, formD('plants', 'l', o.d))
  const L = plantModels(o, g, p.objs); assert.ok(L.length > 5 && L.length < all, L.length + '/' + all); for (const m of L as any[]) { const q = m.p ?? m.o ?? m.org; assert.ok(q && (inArea(o, q[0], q[1]) || toEdge(o, q[0], q[1]) < 60), JSON.stringify(m).slice(0, 120)) }
})
test('a battle hands its shape on to its zone', () => { const { p, o } = mk('battle'); Object.assign(o.d, formD('battle', 'l', o.d)); const z = expand(p).objs.find((q: any) => q.t === 'zone')!; assert.deepEqual(z.d.area, o.d.area) })
