import assert from 'node:assert/strict'
import { test } from 'node:test'
import { newObj, newProject } from '../src/core/defaults.ts'
import { finishOf } from '../src/core/finish.ts'
import { bayOf, buildHouse } from '../src/core/house.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'
import { Ground } from '../src/core/world.ts'
import { KITS } from '../src/core/house.ts'
import { RUBBLE, TIMBER, mixed } from '../src/core/skin.ts'
const mk = (d: any) => { const p = newProject(), o = newObj(p, 'house', [0, 0, 0], 0, d); p.objs.push(o); return { p, o } }
test('a storey and a side of its own texture', () => {
  const { o } = mk({ w: 480, l: 352, fl: 2 }); o.d.skin = { f0: RUBBLE, f1: TIMBER, f1s2: RUBBLE, gable: TIMBER }
  const h = buildHouse(o), at = (s: string, lo: number, hi: number) => h.prims.some(b => b.faces.some(f => f.sh === s && f.p.every(q => q[2] >= lo - 1 && q[2] <= hi + 1)))
  assert.ok(at(RUBBLE, 0, 136)); assert.ok(at(TIMBER, 136, 272)); const back = h.prims.filter(b => b.faces.some(f => f.sh === TIMBER && f.p.every(q => q[1] > 175.9 && q[1] < 176.1 && q[2] < 272))); assert.equal(back.length, 0); assert.ok(mixed(o, 'timber').f1 === TIMBER)
})
test('a side in the earth: no window under it, a door out on top, high ground beside it', () => {
  for (const s of ['0', '1', '2', '3']) {
    const { p, o } = mk({ w: 576, l: 416, fl: 2, sink: s, dkind: 'open' }), g = new Ground(p), D = [[0, -260], [340, 0], [0, 260], [-340, 0]][+s], E = [[0, 260], [-340, 0], [0, -260], [340, 0]][+s]
    assert.ok(Math.abs(g.at(D[0], D[1]) - 136) < 12, s + ' ' + g.at(D[0], D[1])); assert.ok(g.at(E[0], E[1]) < 4); const n = [5, 3, 5, 3][+s]; for (let b = 0; b < n; b++) assert.equal(bayOf(o, +s, 0, b), 0)
    const up = Array.from({ length: n }, (_, b) => bayOf(o, +s, 1, b)); assert.equal(up.filter(k => k === 2).length, 1, s + ' ' + up)
    assert.ok([0, 1, 2, 3].some(i => i !== +s && Array.from({ length: [5, 3, 5, 3][i] }, (_, b) => bayOf(o, i, 0, b)).includes(2)), 'a way in below ' + s)
    const h = buildHouse(o); assert.ok(h.nodes.some(q => Math.abs(q[2] - 136) < 1 && (Math.abs(q[0]) > 290 || Math.abs(q[1]) > 210)), s)
  }
})
test('rooms by their use; without the setting nothing changes', () => {
  assert.notEqual(finishOf('white', 'bath', 0, 'x').floor, finishOf('white', 'living', 0, 'x').floor)
  for (const q of PRESET_HOUSES) { if (['concrete', 'field'].includes(q.d.style)) continue; const a = buildHouse(mk(q.d).o), b = buildHouse(mk({ ...q.d, fin: '' }).o); const gone = b.wins.map(w => w.key).filter(k => !a.wins.some(w => w.key === k)); assert.ok(gone.length <= q.d.fl && gone.every(k => k.startsWith('2-')), q.id + gone) /* only behind the stairs */; assert.deepEqual(a.doors.map(w => w.key).sort(), b.doors.map(w => w.key).sort(), q.id); assert.ok(a.prims.length < 2400, q.id + ' ' + a.prims.length) }
  const { o } = mk({ w: 480, l: 352, fl: 1, plan: undefined, skin: { iw: 'my/wall', if: 'my/floor' } }), S = new Set(buildHouse(o).prims.flatMap(b => b.faces.map(f => f.sh))); assert.ok(S.has('my/wall') && S.has('my/floor')); assert.ok(KITS.stone)
})
