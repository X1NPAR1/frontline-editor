import test from 'node:test'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { Xf, box } from '../src/core/mapfile.ts'
import { behind, leavesOf, readyShutters, shutNow, sweep, wide } from '../src/core/shutters.ts'
import { solids } from '../src/core/swing.ts'
import { dress, putWin, winOf } from '../src/core/windows.ts'

const house = (d = {}) => { const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, { w: 480, l: 384, fl: 2, ...d }); p.objs.push(o); return { p, o } }, spot = { key: 'a', p: [0, 0, 40] as any, yaw: 0, w: 48, h: 64, hole: 12 }
const span = (b: any, k: number) => { const v = b.verts().map((q: any) => q[k]); return [Math.min(...v), Math.max(...v)] }
test('closed shutters are no cover, those that open keep the place behind them', () => {
  const { p, o } = house(), n = buildHouse(o).covers.length, w = buildHouse(o).wins.find(q => q.key.startsWith('0-0'))!.key
  const shut = putWin(p, o.id, w, { shut: 'closed' }).objs[0], turn = putWin(p, o.id, w, { shut: 'closed', move: 'key' }).objs[0]
  assert.equal(buildHouse(shut).covers.length, n - 1); assert.equal(buildHouse(turn).covers.length, n); assert.equal(buildHouse(shut).prims.filter(b => b.shut).length, 0); assert.deepEqual(buildHouse(turn).prims.filter(b => b.shut).map(b => b.shut), [w + '/l', w + '/r'])
})
test('a pane behind the shutters stays shut', () => { const { p, o } = house(), w = buildHouse(o).wins[0].key, n = buildHouse(o).covers.length; assert.ok(buildHouse(putWin(p, o.id, w, { shut: 'closed', move: 'key', pane: 'wood' }).objs[0]).covers.length < n) })
test('the scenario makes closed shutters turn, also a closed bay of a house, and leaves the project alone', () => {
  let { p, o } = house({ bays: { '0-0-0': 5 } }); const w = buildHouse(o).wins, open = w.find(q => !shutNow(o, q.key))!.key; assert.ok(shutNow(o, '0-0-0')); const e = newEvent(p, 'start', {}); e.acts.push({ t: 'shutter', a: { o: o.id + ':0-0-0', on: true } } as any); p.events.push(e)
  const q = readyShutters(p, () => []); assert.equal(winOf(q.objs[0], '0-0-0').move, 'ev'); assert.equal(p.objs[0].d.winset, undefined); assert.ok(buildHouse(q.objs[0]).covers.length > buildHouse(o).covers.length, 'the closed bay is a real window now')
  e.acts[0].a.o = o.id + ':' + open; assert.equal(readyShutters(p, () => []), p); e.acts[0].a.o = o.id; const all = readyShutters(p, () => []); assert.deepEqual(w.filter(k => winOf(all.objs[0], k.key).move).map(k => k.key), ['0-0-0'])
})
test('both leaves swing outwards and lie flat on the wall', () => {
  const L = leavesOf(spot, dress(spot, { shut: 'closed', move: 'key' }), new Xf(0, [0, 0, 0]), 0); assert.equal(L.length, 2)
  for (const l of L) { const s = l.side === 'l' ? 1 : -1, tip = (a: number) => { const f = (l.dir + s * a) * Math.PI / 180; return [l.hinge[0] + Math.cos(f) * l.len, l.hinge[1] + Math.sin(f) * l.len] }; assert.ok(Math.abs(tip(0)[1]) < .5, 'closed: to the middle'); assert.ok(tip(90)[0] > 20, 'outwards'); assert.ok(Math.abs(tip(172)[1]) > 46 && tip(172)[0] > 0 && tip(172)[0] < 7) }
})
test('a leaf stops before a wall, and a near window leaves less room', () => {
  const l = leavesOf(spot, dress(spot, { shut: 'closed', move: 'key' }), new Xf(0, [0, 0, 0]), 0)[0]; assert.equal(sweep([], l, 64, 172), 172); assert.equal(sweep(solids([box(-10, -200, 0, 0, 200, 200, 'w')]), l, 64, 172), 172, 'the wall it hangs on is no obstacle'); const y = l.hinge[1], out = box(0, y + 8, 0, 40, y + 12, 200, 'w'); const a = sweep(solids([out]), l, 64, 172); assert.ok(a > 60 && a < 150, String(a))
  assert.equal(wide(spot, [spot]), 172); assert.equal(wide(spot, [spot, { ...spot, key: 'b', p: [0, 80, 40] as any }]), 100); assert.equal(wide(spot, [spot, { ...spot, key: 'b', p: [0, 80, 180] as any }]), 172)
})
test('the place behind a window is told from others', () => { const w = { mid: [0, 0, 72] as any, yaw: 0, house: true }; assert.ok(behind(w, { o: [-28, 0, 0], yaw: 0, cls: 'node_cover_stand' })); assert.ok(!behind(w, { o: [-28, 0, 0], yaw: 180, cls: 'node_cover_stand' })); assert.ok(!behind(w, { o: [-28, 0, 0], yaw: 0, cls: 'node_cover_left' })); assert.ok(!behind(w, { o: [-28, 0, 136], yaw: 0, cls: 'node_cover_stand' })); assert.ok(!behind(w, { o: [-28, 0, 0], yaw: 0, cls: 'node_pathnode' })) })
