import assert from 'node:assert/strict'
import { test } from 'node:test'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { SMASH, dress, putWin, shutTight, winEff } from '../src/core/windows.ts'
test('glass that breaks: one loose pane in every window with wooden bars that stay, men still take cover there', () => {
  let p = newProject(); const o = newObj(p, 'house', [0, 0, 0], 0, { w: 480, l: 352, fl: 2, noin: false }); p.objs.push(o); const n = buildHouse(o), before = n.covers.length
  p = putWin(p, o.id, '*', { pane: SMASH }); const q = p.objs.at(-1)!, h = buildHouse(q), G = h.prims.filter(b => b.smash)
  assert.ok(G.length > 3); assert.equal(G.length, h.wins.length); assert.equal(new Set(G.map(b => b.smash)).size, G.length); assert.equal(h.covers.length, before); assert.ok(h.prims.length > n.prims.length + G.length * 5)
  for (const w of h.wins) { assert.equal(winEff(q, w).pane, SMASH); assert.equal(shutTight(w, winEff(q, w)), false) }
  assert.equal(winEff({ ...q, d: { ...q.d, noin: true } }, h.wins[0]).pane, 'curtain'); assert.equal(winEff({ ...o, d: { ...o.d, wglass: SMASH } }, h.wins[0]).pane, SMASH)
  assert.equal(dress({ key: 'k', p: [0, 0, 40], yaw: 270, w: 44, h: 64, hole: 0 }, { pane: SMASH }).length, 0)
})
