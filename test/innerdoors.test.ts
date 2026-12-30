import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { freshKind, listDoors } from '../src/core/doors.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
const inner = (o: any) => listDoors(o).filter(d => !d.gap && /^b?i-/.test(d.key))
test('the doors inside of a new house wait for the scenario like the one it is entered by', () => {
  let n = 0; for (const h of PRESET_HOUSES) { if (h.d.dkind) continue; const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, { ...h.d, bod: 'stairs' }); for (const d of inner(o)) { n++; assert.equal(d.kind, 'locked', h.id + ' ' + d.key) } assert.equal(freshKind(o), 'locked') } assert.ok(n > 10, '' + n)
})
test('a house of an older map keeps its inner doors', () => { const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, { bod: 'stairs' }); delete o.d.ins; assert.ok(inner(o).every(d => d.kind === 'open')); assert.ok(inner(o).length) })
test('a house that says what its doors are keeps every one', () => { const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, { dkind: 'open', dset: { 'i-0-3': { kind: 'open' } } }); assert.equal(o.d.dset['i-0-3'].kind, 'open') })
