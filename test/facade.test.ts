import test from 'node:test'
import assert from 'node:assert/strict'
import { buildHouse } from '../src/core/house.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { WINKINDS, winKind } from '../src/core/facade.ts'
import { LEAVES, PANES, glazed } from '../src/core/windows.ts'

const house = (d: any) => newObj(newProject('t'), 'house', [0, 0, 0], 0, structuredClone(d))
test('a house of an earlier version keeps its plain openings', () => { const h = buildHouse(house({ style: 'stone', w: 416, l: 320 })); assert.ok(h.wins.length); assert.ok(h.wins.filter(q => q.w === 44).every(q => q.h === 64)); assert.ok(!h.prims.some(b => b.faces.some(f => /windows\/glass/.test(f.sh)))) })
test('every country has windows of its own size and picture', () => {
  const of = (id: string) => { const h = buildHouse(house(PRESET_HOUSES.find(q => q.id === id)!.d)), w = h.wins.find(q => q.w < 90)!; return [w.w, w.h, h.prims.flatMap(b => b.faces.map(f => f.sh)).find(s => /glass/.test(s))].join() }
  const l = ['ru_flat3', 'ru_party', 'ru_izba', 'us_village', 'uk_pegasus', 'de_farm', 'uk_tudor'].map(of); assert.equal(new Set(l).size, l.length, l.join(' | '))
})
test('all kinds of windows can be shot through while standing, are whole or absent, and name panes and shutters that exist', () => { for (const [k, w] of Object.entries(WINKINDS)) { assert.ok(w.lo <= 46 && w.hi >= 64, k); const open = buildHouse(house({ style: 'stalin', wst: k })); assert.ok(!open.prims.some(b => b.faces.some(f => /windows\/glass@|glass_nosight|multipaned/.test(f.sh))), k + ': no piece of a window hangs in an open one'); assert.ok(PANES.some(q => q.id === w.pane), k); if (w.leaf) assert.ok(LEAVES.some(q => q.id === w.leaf), k) } })
test('every ready building is drawn, with sound shapes', () => { for (const q of PRESET_HOUSES) { const h = buildHouse(house(q.d)); for (const b of h.prims) if (b.verts().length < 4) assert.fail(q.id); assert.equal(!!winKind(house(q.d)), !['concrete', 'field'].includes(q.d.style), q.id) } })
test('glass leaves the front of the ground floor open, and a house with a gun altogether', () => { const o = house({ style: 'stalin', wst: 'auto', wglass: 'some' }); for (let b = 0; b < 9; b++) assert.equal(glazed(o, '0-0-' + b), false); assert.ok(Array.from({ length: 20 }, (_, i) => glazed(o, '2-1-' + i)).some(Boolean)); assert.equal(glazed({ ...o, d: { ...o.d, guns: [[0, 0, 0]] } }, '2-1-1'), false) })
