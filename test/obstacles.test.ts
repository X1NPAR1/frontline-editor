import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modelCat } from '../src/core/assets.ts'
import { gunHouse } from '../src/core/covers.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { BARLINES, MINES, OBSTACLES, obstacleName, obstacleZ } from '../src/core/obstacles.ts'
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
