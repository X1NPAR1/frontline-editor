import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { breaks, doorBoxes, freeDoor, kindFor, listDoors, opens, putDoor } from '../src/core/doors.ts'
import { buildHouse, doorsOf } from '../src/core/house.ts'
import { toBatches } from '../src/core/tris.ts'
import { Xf } from '../src/core/mapfile.ts'
import { newer, oldSetups, readRelease } from '../src/core/version.ts'

const house = (d = {}) => { const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, { w: 640, l: 448, fl: 2, rooms: 2, stairs: true, ...d }); p.objs.push(o); return { p, o } }
test('the two switches and the kinds of a door agree', () => { for (const a of [true, false]) for (const b of [true, false]) { const k = kindFor(a, b); assert.equal(opens(k), a); assert.equal(breaks(k), b) } })
test('inner doorways are offered and can get a door', () => {
  const { p, o } = house(), L = listDoors(o), inn = L.filter(d => d.key.startsWith('i-')); assert.ok(inn.length >= 2); assert.ok(inn.every(d => d.gap)); const n = buildHouse(o).doors.length
  const q = putDoor(p, o.id, inn[0].key, 'both').objs.at(-1)!, h = buildHouse(q); assert.equal(h.doors.length, n + 1); const d = h.doors.find(d => d.key === inn[0].key)!; assert.equal(d.kind, 'both'); assert.ok(!listDoors(q).find(x => x.key === d.key)!.gap)
  const g = doorBoxes(o).find(x => x.key === inn[0].key)!; for (const v of d.prims[0].verts()) for (const k of [0, 1, 2]) assert.ok(v[k] >= Math.min(g.a[k], g.b[k]) - .41 && v[k] <= Math.max(g.a[k], g.b[k]) + .41) // it stands in its doorway
})
test('a door that was taken out leaves a doorway', () => { const { p, o } = house(), d = listDoors(o).find(d => !d.gap)!, q = putDoor(p, o.id, d.key, 'none').objs.at(-1)!; assert.ok(listDoors(q).find(x => x.key === d.key)!.gap); assert.equal(listDoors(q).length, listDoors(o).length) })
test('every door has a name of its own', () => { for (const w of [512, 900]) { const { o } = house({ w, annex: { side: 1, w: 224, l: 224, fl: 1, roof: 'gable', off: 0 } }), N = listDoors(o).map(d => d.l[0]); assert.equal(new Set(N).size, N.length) } })
test('a door of its own turns round its edge', () => { const p = newProject(), o = newObj(p, 'door', [0, 0, 0], 0, { w: 60, h: 110 }), d = freeDoor(o); assert.equal(d.kind, 'open'); assert.ok(Math.abs(d.hinge[0]) > 25); assert.equal(freeDoor({ ...o, d: { ...o.d, flip: true } }).leaf, 180) })
test('releases', () => {
  assert.ok(newer('0.2.0', '0.1.9')); assert.ok(newer('v0.10.0', '0.9.9')); assert.ok(!newer('0.2.0', '0.2.0')); assert.ok(!newer('0.1.9', '0.2.0'))
  const r = { tag_name: 'v0.3.0', html_url: 'x', assets: [{ name: 'FrontlineEditor-Setup-0.3.0.exe', size: 5, digest: 'sha256:' + 'a'.repeat(64), browser_download_url: 'https://github.com/X1NPAR1/frontline-editor/releases/download/v0.3.0/FrontlineEditor-Setup-0.3.0.exe' }] }
  assert.equal(readRelease(r)?.v, '0.3.0'); assert.equal(readRelease({ ...r, draft: true }), null); assert.equal(readRelease({ ...r, assets: [{ ...r.assets[0], digest: null }] }), null); assert.equal(readRelease({ ...r, assets: [{ ...r.assets[0], browser_download_url: 'https://example.com/a.exe' }] }), null); assert.equal(readRelease(null), null)
})
test('the handle is on the side away from the hinge, so both of a double door are in the middle', () => {
  const { p, o } = house({ rooms: 1 }), n = doorsOf(o)[0].key; o.d.bays = { [n]: 6 }
  for (const look of ['normandy/doors/wood@wooddoor4', 'normandy/doors/wood@grndoor_win']) for (const yaw of [0, 90]) {
    const D = [freeDoor({ ...o, t: 'door', d: { w: 60, h: 110, look } }), freeDoor({ ...o, t: 'door', d: { w: 60, h: 110, look, flip: true } }), ...buildHouse({ ...o, d: { ...o.d, look } }).doors]; assert.ok(D.some(d => d.key === n + 'l') && D.some(d => d.key === n + 'r'))
    for (const d of D) { const X = new Xf(yaw), b = d.prims[0].moved(X), h = X.pt(d.hinge), sh = b.faces[0].sh, left = /grndoor|4stn|trench|@woodendoor1/.test(sh), q = toBatches([b]).find(q => !q.texel)!; let seen = 0
      // where on the leaf the handle of the picture lands, for each corner on the handle's edge
      for (let i = 0; i < q.uv.length / 2; i++) { const N = q.nrm.slice(i * 3, i * 3 + 3), P = q.pos.slice(i * 3, i * 3 + 3), u = q.uv[i * 2]; const V = b.verts(), m = [0, 1].map(k => V.reduce((s, v) => s + v[k], 0) / V.length), big = Math.abs(N[0] * (h[0] - m[0]) + N[1] * (h[1] - m[1])) < 4 && Math.abs(N[2]) < .5; if (!big || (left ? u > .01 : u < .99)) continue; seen++; assert.ok(Math.hypot(P[0] - h[0], P[1] - h[1]) > 25, `${sh} ${d.key} ${yaw}`) }
      assert.ok(seen >= 4) } }
})
test('a picture of a double door is parted: its left half on the left leaf, its right half on the right one', () => {
  const { o } = house({ rooms: 2 }), n = doorsOf(o)[0].key, look = 'normandy/doors/wood@door_paned', inn = listDoors(o).find(d => d.key.startsWith('i-'))!.key, D = (two?: boolean) => buildHouse({ ...o, d: { ...o.d, dset: { [n]: { look, two }, [inn]: { look, kind: 'open', two } } } }).doors
  for (const key of [n, inn]) { const L = D().filter(d => d.key.startsWith(key)); assert.deepEqual(L.map(d => d.key), [key + 'l', key + 'r']); assert.ok(Math.hypot(L[0].hinge[0] - L[1].hinge[0], L[0].hinge[1] - L[1].hinge[1]) > 48)
    for (const d of L) { const q = toBatches(d.prims).find(q => !q.texel)!; for (let i = 0; i < q.uv.length / 2; i++) { const r = Math.hypot(q.pos[i * 3] - d.hinge[0], q.pos[i * 3 + 1] - d.hinge[1]), u = q.uv[i * 2]; if (r > 20 && [0, .5, 1].some(v => Math.abs(u - v) < .001)) assert.ok(Math.abs(u - .5) < .001 || Math.abs(q.nrm[i * 3]) + Math.abs(q.nrm[i * 3 + 1]) < .5 || r < 30, `${d.key} ${u}`) } } }
  assert.equal(D(false).filter(d => d.key.startsWith(n)).length, 1)
})
test('installers of finished updates are thrown away, a newer one stays', () => { assert.deepEqual(oldSetups(['FrontlineEditor-Setup-0.50.1.exe', 'FrontlineEditor-Setup-0.51.0.exe', 'FrontlineEditor-Setup-0.9.0.exe.part', 'FrontlineEditor-Setup-0.52.0.exe', 'tried.txt', 'map.exe'], '0.51.0'), ['FrontlineEditor-Setup-0.50.1.exe', 'FrontlineEditor-Setup-0.51.0.exe', 'FrontlineEditor-Setup-0.9.0.exe.part']) })
