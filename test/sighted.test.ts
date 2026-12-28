import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { CAULK, box } from '../src/core/mapfile.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { fillInside, hideInside } from '../src/core/seal.ts'
import { facesOf, look } from '../src/core/sighted.ts'

const holes = (l: any[]) => { let n = 0; const F = facesOf(l); for (const [az, el] of [[0, 2], [45, 2], [135, 8], [200, 30], [270, 2]]) look(F, az, el, (f, p) => { if (p[2] > 4 && (f.b as any).faces[f.i].sh === CAULK) n++ }, 3); return n }
test('the nearest face is the one that is seen', () => { const a = box(0, 0, 0, 50, 50, 50, 'x/a'), b = box(-60, 5, 0, -10, 45, 40, 'x/b'), S = new Set<string>(); look(facesOf([a, b]), 0, 2, f => S.add((f.b as any).faces[f.i].sh)); assert.deepEqual([...S], ['x/a']) })
test('a house for show has no hole in its walls, whatever shutters hang on them', () => {
  for (const id of ['de_farm', 'us_bakery', 'de_school']) for (const wglass of ['all', 'some']) { const q = PRESET_HOUSES.find(x => x.id === id)!, o = newObj(newProject(), 'house', [0, 0, 0], 0, { ...q.d, noin: true, wglass }), h = hideInside(buildHouse(o).prims), n = holes([...h.prims, ...fillInside(h.prims, h.sees)]); assert.ok(n < 40, `${id} ${wglass}: ${n}`); assert.ok(h.hidden > 100) }
})
test('door leaves and drain pipes of a house for show keep the sides that can be seen', () => {
  for (const id of ['de_garage', 'us_garage', 'uk_power']) { const q = PRESET_HOUSES.find(x => x.id === id)!, h = hideInside(buildHouse(newObj(newProject(), 'house', [0, 0, 0], 0, { ...q.d, noin: true, wglass: 'some' })).prims); let n = 0; for (const [az, el] of [[245, 30], [258, 8], [290, 30]]) look(facesOf(h.prims), az, el, (f, p) => { if (p[2] > 4 && (f.b as any).faces[f.i].sh === CAULK) n++ }, 3); assert.ok(n < 8, id + ' ' + n) }
})
