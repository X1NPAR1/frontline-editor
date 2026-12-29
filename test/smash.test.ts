import assert from 'node:assert/strict'
import { test } from 'node:test'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { PANES, SMASH, SMASH1, dress, putWin, shutTight, winEff } from '../src/core/windows.ts'
test('glass that breaks: one loose pane in every window with wooden bars that stay, men still take cover there', () => {
  let p = newProject(); const o = newObj(p, 'house', [0, 0, 0], 0, { w: 480, l: 352, fl: 2, noin: false }); p.objs.push(o); const n = buildHouse(o), before = n.covers.length
  p = putWin(p, o.id, '*', { pane: SMASH }); const q = p.objs.at(-1)!, h = buildHouse(q), G = h.prims.filter(b => b.smash)
  assert.ok(G.length > 3); assert.equal(G.length, h.wins.length); assert.equal(new Set(G.map(b => b.smash)).size, G.length); assert.equal(h.covers.length, before); assert.ok(h.prims.length > n.prims.length + G.length * 5)
  for (const w of h.wins) { assert.equal(winEff(q, w).pane, SMASH); assert.equal(shutTight(w, winEff(q, w)), false) }
  assert.equal(winEff({ ...q, d: { ...q.d, noin: true } }, h.wins[0]).pane, 'curtain'); assert.equal(winEff({ ...o, d: { ...o.d, wglass: SMASH } }, h.wins[0]).pane, SMASH)
  assert.equal(dress({ key: 'k', p: [0, 0, 40], yaw: 270, w: 44, h: 64, hole: 0 }, { pane: SMASH }).length, 0)
})
test('painted glass never breaks', () => {
  for (const c of PANES) { let p = newProject(); const o = newObj(p, 'house', [0, 0, 0], 0, { w: 480, l: 352, fl: 2, noin: false }); p.objs.push(o); p = putWin(p, o.id, '*', { pane: c.id }); assert.equal(buildHouse(p.objs.at(-1)!).prims.filter(b => b.smash).length, 0, c.id) }
})
test('windows of another size and place', () => {
  let p = newProject(); const o = newObj(p, 'house', [0, 0, 0], 0, { w: 480, l: 352, fl: 2, noin: false }); p.objs.push(o)
  p = putWin(p, o.id, '*', { ww: 60, wh: 80, wz: 30 }); p = putWin(p, o.id, '0-1-0', { wx: 12, ww: 30 }); const h = buildHouse(p.objs.at(-1)!), a = h.wins.find(q => q.key === '0-1-0')!, b = h.wins.find(q => q.key === '0-1-1')!, n = buildHouse(o).wins.find(q => q.key === '0-1-0')!
  assert.deepEqual([b.w, b.h, Math.round(b.p[2] - 136)], [60, 80, 30]); assert.equal(a.w, 30); assert.equal(Math.round(a.p[0] - n.p[0]), 12)
  p = putWin(p, o.id, '*', { ww: 9999, wh: 9999, wz: 9999, wx: -9999, pane: SMASH1 }); for (const q of buildHouse(p.objs.at(-1)!).wins) assert.ok(q.w <= 150 && q.h <= 112 && q.p[2] % 136 + q.h <= 123)
})
