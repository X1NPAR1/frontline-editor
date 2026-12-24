import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { box } from '../src/core/mapfile.ts'
import { dress, dropLeaves, findWindows, freeWindow, nameWindows, putWin, winOf } from '../src/core/windows.ts'

/** a wall along y that looks to +x, with an opening */
const wall = (y0: number, y1: number, z0: number, z1: number, sh = 'w/stone') => [box(-10, -200, 0, 0, y0, 200, sh), box(-10, y1, 0, 0, 200, 200, sh), box(-10, y0, 0, 0, y1, z0, sh), box(-10, y0, z1, 0, y1, 200, sh), box(-400, -200, 0, -390, 200, 200, sh)]
const size = (l: any[]) => { const v = l.flatMap(b => b.verts()); return [0, 1, 2].flatMap(k => [Math.min(...v.map(q => q[k])), Math.max(...v.map(q => q[k]))]) }
test('an opening in a wall is found with its size', () => { const w = findWindows(wall(-24, 24, 40, 104)).filter(q => q.yaw === 0); assert.equal(w.length, 1); assert.ok(Math.abs(w[0].w - 48) <= 4 && Math.abs(w[0].h - 64) <= 4 && Math.abs(w[0].p[1]) <= 3 && Math.abs(w[0].p[2] - 40) <= 4 && w[0].hole > 0, JSON.stringify(w)) })
test('a doorway is no window', () => assert.equal(findWindows(wall(-26, 26, 0, 104)).filter(q => q.yaw === 0 && !q.door).length, 0))
test('a painted window is found', () => { const w = findWindows([...wall(0, 0.5, 199, 199.5), box(0, 60, 40, .5, 100, 110, 'x/glass_nosight@window1c')]).filter(q => q.yaw === 0); assert.equal(w.length, 1); assert.equal(w[0].hole, 0) })
test('pane and shutters stay in or beside the opening', () => {
  const q = { key: 'a', p: [0, 0, 40] as [number, number, number], yaw: 0, w: 48, h: 64, hole: 12 }, s = size(dress(q, { pane: 'wood', shut: 'closed' })); assert.ok(s[2] <= -25.9 && s[2] >= -26.1 && s[3] >= 25.9 && s[3] <= 26.1 && s[4] >= 37.9 && s[5] <= 106.1, 'the pane goes 2 under the frame: ' + s.join())
  const o = dress(q, { shut: 'open' }); assert.equal(o.length, 2); for (const b of o) { const e = size([b]); assert.ok(e[3] < -24 || e[2] > 24) } assert.equal(dress(q, { shut: 'none' }).length, 0); assert.equal(dress(q, {}).length, 0)
})
test('all windows at once, then one of its own', () => {
  let p = newProject(); const o = newObj(p, 'house', [0, 0, 0], 0, { w: 640, l: 448, fl: 2, rooms: 2 }); p.objs.push(o); const get = () => p.objs.find(q => q.id === o.id)!, n = buildHouse(o), k = n.wins[0].key; assert.ok(n.wins.length > 4)
  p = putWin(p, o.id, k, { pane: 'wood' }); p = putWin(p, o.id, '*', { pane: 'dark', shut: 'closed' }); assert.equal(winOf(get(), k).pane, 'dark'); p = putWin(p, o.id, k, { pane: '', shut: 'none' }); assert.equal(winOf(get(), k).shut, 'none'); assert.equal(winOf(get(), n.wins[1].key).pane, 'dark')
  const h = buildHouse(get()); assert.equal(h.wins.length, n.wins.length); assert.equal(h.prims.filter(b => b.faces.some(f => f.sh.includes('window1a_int'))).length, n.wins.length - 1); assert.ok(h.covers.length < n.covers.length)
  const N = nameWindows(n.wins, true); assert.equal(new Set([...N.values()].map(l => l[0])).size, n.wins.length)
})
test('shutters of the building go when others are asked for', () => {
  const q = { key: 'a', p: [0, 0, 40] as [number, number, number], yaw: 0, w: 48, h: 64, hole: 12 }, leaf = box(0, 25, 40, 1, 45, 104, 'x/shutter_old1'), far = box(0, 125, 40, 1, 145, 104, 'x/shutter_old1'), o: any = { d: { winset: { a: { shut: 'none' } } } }; assert.deepEqual(dropLeaves(o, [q], [leaf, far]), [far]); assert.equal(dropLeaves({ d: { winset: { a: { pane: 'dark' } } } } as any, [q], [leaf, far]).length, 2)
})
test('a window of its own hangs before the wall', () => { const p = newProject(), s = size(freeWindow(newObj(p, 'window', [0, 0, 0], 0, { w: 48, h: 72 }))); assert.ok(s[0] >= -1.1 && s[1] <= 5 && s[4] >= -5.1 && s[5] <= 80) })
