import { test } from 'node:test'
import assert from 'node:assert/strict'
import { areaOf, areaPts, inArea } from '../src/core/area.ts'
import { modelCat } from '../src/core/assets.ts'
import { gunHouse } from '../src/core/covers.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { BARLINES, MINES, OBSTACLES, mineSigns, obstacleName, obstacleZ } from '../src/core/obstacles.ts'
import { KINDS, LINES } from '../src/core/schema.ts'
import { Ground, ROW } from '../src/core/world.ts'

test('everything that blocks the way has a name and a place of its own in the list', () => {
  for (const n of Object.keys(OBSTACLES)) assert.equal(modelCat(n), 'barrier', n)
  assert.deepEqual(obstacleName('hedgehog_lp_stalingrad'), ['Tank tuzağı (Sovyet)', 'Tank trap (Soviet)'])
  assert.equal(obstacleName('crate_misc1'), null); assert.equal(modelCat('crate_misc1'), 'military')
})
test('rows of obstacles stand on the ground like the single ones', () => {
  for (const k of BARLINES) { assert.equal(LINES[k].group, 'row', k); assert.ok(ROW[k].models.length, k); if (['traps', 'logs'].includes(k)) assert.equal(ROW[k].z, obstacleZ(ROW[k].models[0])) }
})
test('the minefield button makes a zone the game treats as mines', () => {
  assert.ok(KINDS.zone.fields.find(f => f.k === 'fx')!.opts!.some(o => o[0] === MINES.d.fx))
})
test('a gun knows the house it stands in, turned or not, and none in the open', () => {
  const p = newProject('x'), h = newObj(p, 'house', [500, 300, 0], 90, { w: 512, l: 256, fl: 2 }), g = new Ground(p), gun = (x: number, y: number) => gunHouse(newObj(p, 'mg', [x, y, 177]), [h], g, () => null)
  assert.equal(gun(500, 540), h.id); assert.equal(gun(740, 300), ''); assert.equal(gun(-400, 0), '')
  assert.equal(gunHouse(newObj(p, 'mg', [500, 300, 40]), [{ ...h, d: { ...h.d, noin: true } }], g, () => null), '')
})
test('signs stand in front of a minefield on every side and look outwards', () => {
  const p = newProject('x'), g = new Ground(p), z = newObj(p, 'zone', [100, 200, 0], 30, { w: 600, l: 400, fx: 'mines' }), S = mineSigns(z, g, [z], () => null)
  assert.ok(S.length >= 8); const f = -30 * Math.PI / 180
  for (const s of S) {
    const dx = s.p[0] - 100, dy = s.p[1] - 200, x = dx * Math.cos(f) - dy * Math.sin(f), y = dx * Math.sin(f) + dy * Math.cos(f), a = s.ang[1] * Math.PI / 180
    assert.ok(Math.abs(x) > 300 && Math.abs(x) < 340 || Math.abs(y) > 200 && Math.abs(y) < 240); assert.ok(Math.cos(a) * dx + Math.sin(a) * dy > 0)
  }
  assert.equal(mineSigns({ ...z, d: { ...z.d, signs: false } }, g, [z], () => null).length, 0); assert.equal(mineSigns({ ...z, d: { ...z.d, fx: 'none' } }, g, [z], () => null).length, 0)
  const { signs: _s, ...old } = z.d; assert.equal(mineSigns({ ...z, d: old }, g, [z], () => null).length, S.length)
  assert.ok(mineSigns(z, g, [z], () => null, true).every(s => s.model.endsWith('_snow')))
  const h = newObj(p, 'house', [100 + 324 * Math.cos(-f), 200 + 324 * Math.sin(-f), 0], 30, { w: 300, l: 500, fl: 1 }); assert.ok(mineSigns(z, g, [z, h], () => null).length < S.length)
})
test('a minefield drawn with the pen keeps its shape, turns, and its signs follow the outline', () => {
  const L: [number, number][] = [[0, 0], [800, 0], [800, 300], [300, 300], [300, 900], [0, 900]], R = areaOf(L)!, p = newProject('x'), g = new Ground(p)
  assert.deepEqual([R.p, R.w, R.l], [[400, 450], 800, 900])
  const z = newObj(p, 'zone', [...R.p, 0], 0, { w: R.w, l: R.l, area: R.area, fx: 'mines' }); areaPts(z)!.forEach((q, i) => assert.ok(Math.abs(q[0] + 400 - L[i][0]) < 1 && Math.abs(q[1] + 450 - L[i][1]) < 1))
  assert.ok(inArea(z, 100, 800) && inArea(z, 700, 100) && !inArea(z, 600, 600) && !inArea(z, -10, 100))
  assert.ok(inArea({ ...z, yaw: 90 }, 400 + 350, 450 + 300 - 600) === inArea(z, 400 - 300, 450 - 350))
  for (const M of [z, { ...z, yaw: 40 }, { ...z, d: { ...z.d, area: [...R.area].reverse() } }]) { const S = mineSigns(M, g, [M], () => null); assert.ok(S.length > 8, String(S.length)); for (const s of S) { const a = s.ang[1] * Math.PI / 180; assert.ok(!inArea(M, s.p[0], s.p[1])); assert.ok(inArea(M, s.p[0] - Math.cos(a) * 30, s.p[1] - Math.sin(a) * 30)) } }
  assert.equal(areaOf([[0, 0], [10, 0], [10, 10]]), null); assert.equal(areaOf([[0, 0], [500, 0]]), null)
})
test('a minefield asks separately about the player, the allies and the enemies', () => {
  const F = KINDS.zone.fields; for (const k of ['hitme', 'hitally', 'hitaxis']) { const f = F.find(q => q.k === k)!; assert.equal(f.def, true); assert.ok(f.show!({ fx: 'mines' })); assert.ok(!f.show!({ fx: 'none' })) }
})
