import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { breaks, doorBoxes, freeDoor, kindFor, listDoors, opens, putDoor } from '../src/core/doors.ts'
import { buildHouse } from '../src/core/house.ts'
import { newer, readRelease } from '../src/core/version.ts'

const house = (d = {}) => { const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, { w: 640, l: 448, fl: 2, rooms: 2, stairs: true, ...d }); p.objs.push(o); return { p, o } }
test('the two switches and the kinds of a door agree', () => { for (const a of [true, false]) for (const b of [true, false]) { const k = kindFor(a, b); assert.equal(opens(k), a); assert.equal(breaks(k), b) } })
test('inner doorways are offered and can get a door', () => {
  const { p, o } = house(), L = listDoors(o), inn = L.filter(d => d.key.startsWith('i-')); assert.ok(inn.length >= 2); assert.ok(inn.every(d => d.gap)); const n = buildHouse(o).doors.length
  const q = putDoor(p, o.id, inn[0].key, 'both').objs.at(-1)!, h = buildHouse(q); assert.equal(h.doors.length, n + 1); const d = h.doors.find(d => d.key === inn[0].key)!; assert.equal(d.kind, 'both'); assert.ok(!listDoors(q).find(x => x.key === d.key)!.gap)
  const g = doorBoxes(o).find(x => x.key === inn[0].key)!; for (const v of d.prims[0].verts()) for (const k of [0, 1, 2]) assert.ok(v[k] >= Math.min(g.a[k], g.b[k]) - .01 && v[k] <= Math.max(g.a[k], g.b[k]) + .01) // it stands in its doorway
})
test('a door that was taken out leaves a doorway', () => { const { p, o } = house(), d = listDoors(o).find(d => !d.gap)!, q = putDoor(p, o.id, d.key, 'none').objs.at(-1)!; assert.ok(listDoors(q).find(x => x.key === d.key)!.gap); assert.equal(listDoors(q).length, listDoors(o).length) })
test('every door has a name of its own', () => { for (const w of [512, 900]) { const { o } = house({ w, annex: { side: 1, w: 224, l: 224, fl: 1, roof: 'gable', off: 0 } }), N = listDoors(o).map(d => d.l[0]); assert.equal(new Set(N).size, N.length) } })
test('a door of its own turns round its edge', () => { const p = newProject(), o = newObj(p, 'door', [0, 0, 0], 0, { w: 60, h: 110 }), d = freeDoor(o); assert.equal(d.kind, 'open'); assert.ok(Math.abs(d.hinge[0]) > 25); assert.equal(freeDoor({ ...o, d: { ...o.d, flip: true } }).leaf, 180) })
test('releases', () => {
  assert.ok(newer('0.2.0', '0.1.9')); assert.ok(newer('v0.10.0', '0.9.9')); assert.ok(!newer('0.2.0', '0.2.0')); assert.ok(!newer('0.1.9', '0.2.0'))
  const r = { tag_name: 'v0.3.0', html_url: 'x', assets: [{ name: 'FrontlineEditor-Setup-0.3.0.exe', size: 5, digest: 'sha256:' + 'a'.repeat(64), browser_download_url: 'https://github.com/X1NPAR1/frontline-editor/releases/download/v0.3.0/FrontlineEditor-Setup-0.3.0.exe' }] }
  assert.equal(readRelease(r)?.v, '0.3.0'); assert.equal(readRelease({ ...r, draft: true }), null); assert.equal(readRelease({ ...r, assets: [{ ...r.assets[0], digest: null }] }), null); assert.equal(readRelease({ ...r, assets: [{ ...r.assets[0], browser_download_url: 'https://example.com/a.exe' }] }), null); assert.equal(readRelease(null), null)
})
