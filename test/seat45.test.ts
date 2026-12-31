import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newProject, newObj } from '../src/core/defaults.ts'
import { build } from '../src/core/compile.ts'
import { benchOf, sitOf } from '../src/core/seat.ts'
import { room, solids } from '../src/core/swing.ts'
import { box } from '../src/core/mapfile.ts'
const NOGAME: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const at = (o: any) => o.p, man = (p: number[], yaw: number, d: any = {}): any => ({ id: 'm', t: 'soldier', p, yaw, d: { ai: 'ally_airborne_thompson', captive: true, cpose: 'sit', ...d } })
const cell = (yaw = 0): any => ({ id: 'h', t: 'house', p: [1000, 500, 0], yaw, d: { w: 400, l: 300, fl: 1, plan: { floors: [{ walls: [], rooms: [], items: [{ id: 1, m: 'plank', x: 50, y: 138, z: 0, yaw: 270 }] }] } } })
test('a prisoner near a bunk sits right on it, not in the air before it', () => {
  const s = sitOf(man([1060, 590, 6], 250), [cell()], at); assert.equal(s.bench, false); assert.equal(s.yaw, 270); assert.deepEqual(s.p.map(v => Math.round(v)), [1060, 616, 6])
  const t = sitOf(man([1000 - 90, 560, 6], 0), [cell(90)], at); assert.equal(t.yaw, 0); assert.deepEqual(t.p.map(v => Math.round(v)), [884, 550 + 10, 6])
})
test('with no bunk he gets one; with his own thing under him he does not', () => {
  const s = sitOf(man([0, 0, 0], 270), [], at); assert.equal(s.bench, true); const b = benchOf(s, 'x').flatMap(q => q.verts()); assert.equal(Math.max(...b.map(v => v[2])), 20); assert.ok(Math.min(...b.map(v => v[1])) > 4 && Math.max(...b.map(v => v[1])) < 23)
  assert.equal(sitOf(man([0, 0, 0], 270), [{ id: 'c', t: 'prop', p: [0, 14, 0], yaw: 0, d: { model: 'crate_misc1' } } as any], at).bench, false)
  assert.equal(sitOf(man([0, 0, 0], 270), [{ id: 'c', t: 'prop', p: [0, 14, 0], yaw: 0, d: { model: 'weapon_mp40' } } as any], at).bench, true)
  const n = sitOf(man([0, 0, 0], 270, { cseat: 'none', csith: 9 }), [cell()], at); assert.equal(n.bench, false); assert.equal(n.up, 9)
})
test('the game gets the height of the floor, and the colour of his name', () => {
  const p = newProject(), e = newObj(p, 'soldier', [0, 0, 0], 0, { ai: 'ally_airborne_thompson', captive: true, cby: 'use', hurt: 'red' }); p.objs.push(newObj(p, 'player', [0, -500, 0], 90), e); const c = build(p, NOGAME); assert.match(c.gsc, /c\.z = 0;/); assert.match(c.gsc, /u\.red = "red";/)
  e.d.hurt = ''; e.d.captive = false; const f = build(p, NOGAME); assert.doesNotMatch(f.gsc, /u\.red|c\.z/); e.d.ai = 'axis_wehrmacht_soldier_kar98k'; e.d.hurt = 'red'; assert.doesNotMatch(build(p, NOGAME).gsc, /u\.red/)
})
test('the arch over a cell door does not keep it shut, a wall beside it does', () => {
  const d = { tg: 'd', hinge: [0, 0, 50] as any, mid: [24, 0, 0] as any, leaf: 0, max: 100 }, arch = box(5, -4, 80, 14, 4, 110, 'x'); assert.equal(room(solids([arch]), d, 1), 100); assert.ok(room(solids([arch, box(-5, 20, 0, 50, 30, 110, 'x')]), d, 1) < 60)
})
