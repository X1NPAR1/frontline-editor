import test from 'node:test'; import assert from 'node:assert/strict'
import { CURTAINS, curtain, madeOf } from '../src/core/curtain.ts'
import { dress, putWin, winOf } from '../src/core/windows.ts'
import { buildHouse } from '../src/core/house.ts'
import { breach, holeShape } from '../src/core/breach.ts'
import { Brush, box } from '../src/core/mapfile.ts'
import { newObj } from '../src/core/defaults.ts'
const q = { key: '0-0-0', p: [0, 0, 40] as any, yaw: 90, w: 48, h: 72, hole: 12 }
test('a curtain hangs on the inside and never sticks out of the wall', () => { for (const c of CURTAINS) for (const m of ['', 'half', 'shut']) { const l = curtain(q as any, { cur: c.id, curm: m }); assert.equal(l.length, 3); for (const b of l) for (const v of b.verts()) assert.ok(v[1] < -12, String(v)) } })
test('closed lengths meet, others leave a gap', () => { const g = (m: string) => { const [a, b] = curtain(q as any, { cur: 'red', curm: m }); return Math.min(...b.verts().map(v => v[0])) - Math.max(...a.verts().map(v => v[0])) }; assert.ok(Math.abs(g('shut')) < 1, String(g('shut'))); assert.ok(g('half') > 8 && g('') > g('half')) })
test('without a choice nothing changes; no curtain and painted windows have none', () => { assert.equal(dress(q as any, {}).length, 0); assert.equal(dress(q as any, { cur: 'none' }).length, 0); assert.equal(dress({ ...q, hole: 0 } as any, { cur: 'red' }).length, 0) })
test('a house gets its curtain at every window', () => { const p: any = { next: 1, objs: [] }, o = newObj(p, 'house', [0, 0, 0]); p.objs = [o]; const r = putWin(p, o.id, '*', { cur: 'red', curm: 'shut' }).objs[0], n = (x: any) => buildHouse(x).prims.filter(b => b instanceof Brush && b.faces.some(f => /cur_red/.test(f.sh))).length; assert.equal(winOf(r, '0-0-0').cur, 'red'); assert.equal(n(o), 0); assert.ok(n(r) >= 4, String(n(r))) })
test('coloured cloth is made of a picture of the game', () => { assert.ok(madeOf('fe/cloth_blend@cur_red')?.from); assert.equal(madeOf('normandy/windows/cloth_blend@curtains2'), undefined) })
test('studs stand in a broken wall, close ones let nobody through', () => {
  const wall = box(-5, -200, 0, 5, 200, 128, 'normandy/interior/plaster'), o = (stud: string): any => ({ id: 'k', t: 'brk', name: '', p: [5, 0, 60], yaw: 0, d: { pts: holeShape('rough', 160, 90), depth: 32, pre: true, stud } }), S = (s: string) => breach([wall], o(s), [5, 0, 60]).prims.filter((b): b is Brush => b instanceof Brush && b.faces.every(f => /shackwall1wtorn/.test(f.sh))).map(b => { const y = b.verts().map(v => v[1]); return [Math.min(...y), Math.max(...y)] }).sort((a, b) => a[0] - b[0])
  assert.equal(S('').length, 0); const c = S('close'), w = S('wide'); assert.ok(c.length >= 3); for (let i = 1; i < c.length; i++) assert.ok(c[i][0] - c[i - 1][1] < 32); assert.ok(w.length >= 1 && w.length < c.length)
})
