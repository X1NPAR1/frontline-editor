import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse, doorsOf } from '../src/core/house.ts'
import { CAULK, box } from '../src/core/mapfile.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { hideInside } from '../src/core/seal.ts'
import { putWin, winEff } from '../src/core/windows.ts'

const faces = (l: any[]) => l.flatMap(b => b.faces).filter(f => f.sh !== CAULK && !/^common/.test(f.sh)).length
test('the inside of a closed box becomes caulk, the outside stays', () => {
  const b = [box(-100, -100, 0, -92, 100, 100, 'a'), box(92, -100, 0, 100, 100, 100, 'a'), box(-92, -100, 0, 92, -92, 100, 'a'), box(-92, 92, 0, 92, 100, 100, 'a'), box(-100, -100, 100, 100, 100, 108, 'a'), box(-100, -100, -8, 100, 100, 0, 'a'), box(-10, -10, 0, 10, 10, 30, 'table')], r = hideInside(b).prims as any[]
  assert.equal(r[6].faces.every((f: any) => f.sh === CAULK), true); assert.equal(r[0].faces.filter((f: any) => f.sh === 'a').length, 3); const open = hideInside(b.filter((_, i) => i !== 4)).prims as any[]; assert.ok(open[5].faces.some((f: any) => f.sh === 'table'))
})
for (const h of PRESET_HOUSES) test('nobody goes into ' + h.id, () => {
  const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, h.d), a = buildHouse(o), q = { ...o, d: { ...o.d, noin: true } }, b = buildHouse(q), c = hideInside(b.prims).prims
  assert.equal(b.doors.length, 0); assert.equal(b.gaps.length, 0); assert.equal(doorsOf(q).length, 0); assert.ok(b.wins.length >= a.wins.length) /* no stairs inside: the windows before them stay */; assert.ok(b.covers.every(x => x.out)); assert.ok(faces(c) < faces(a.prims) * (h.d.rooms === 0 ? 1 : .87), `${faces(c)} ${faces(a.prims)}`)
  if (b.wins.length) { const s = winEff(q, b.wins[0]); assert.ok(s.pane && s.pane !== 'none') }
})
test('shutters of a shut building are set one by one', () => { let p = newProject(); const o = newObj(p, 'house', [0, 0, 0], 0, { w: 640, l: 448, fl: 2, noin: true }); p.objs.push(o); const k = buildHouse(o).wins.map(q => q.key), n = () => buildHouse(p.objs.find(q => q.id === o.id)!).prims.filter(b => b.faces.some(f => f.sh.endsWith('shutter4a'))).length; p = putWin(p, o.id, '*', { shut: 'closed', leaf: 'brown' }); assert.equal(n(), k.length); p = putWin(p, o.id, k[0], { shut: 'open' }); assert.equal(n(), k.length + 1); p = putWin(p, o.id, k[1], { shut: 'none' }); assert.equal(n(), k.length) })
