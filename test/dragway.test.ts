import test from 'node:test'
import assert from 'node:assert/strict'
import { clear, dragWay, dragsOf } from '../src/core/dragway.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { expand } from '../src/core/extra.ts'
import { LIES, SCN } from '../src/core/scenes.ts'
import { STEPS, answer, hurtOf } from '../src/core/quick.ts'
import { layScene, SCENES } from '../src/core/setpieces.ts'
import { box } from '../src/core/mapfile.ts'
import type { V3 } from '../src/core/mapfile.ts'
import { solidTest } from '../src/core/world.ts'

const nodes: V3[] = []; for (let x = -500; x <= 500; x += 90) for (let y = -500; y <= 500; y += 90) nodes.push([x, y, 0])
test('a wounded man is dragged round a wall, not through it', () => {
  const hit = solidTest([box(-8, -300, 0, 8, 200, 120, 'x')]), a: V3 = [-200, 0, 0], b: V3 = [220, 20, 0], w = dragWay(hit, nodes, a, b)!; assert.ok(w.length >= 1 && w.length < 5, JSON.stringify(w)); const L = [a, ...w, b]; for (let i = 1; i < L.length; i++) assert.ok(clear(hit, L[i - 1], L[i], 15)); assert.ok(w.some(q => q[1] > 215))
  assert.deepEqual(dragWay(hit, nodes, a, [-200, 300, 0]), [])
})
test('nothing leads into a closed box', () => { const W = [box(100, 100, 0, 300, 110, 120, 'x'), box(100, 290, 0, 300, 300, 120, 'x'), box(100, 100, 0, 110, 300, 120, 'x'), box(290, 100, 0, 300, 300, 120, 'x')]; assert.equal(dragWay(solidTest(W), nodes, [-200, 0, 0], [200, 200, 0]), null) })
test('orders to drag are found wherever they stand', () => { const p = newProject(), o = newObj(p, 'soldier', [0, 0, 0], 0); p.objs.push(o); const e = newEvent(p, 'start', {}, 'x'), d = { t: 'drag', a: { u: 'a', w: o.id, p: 'b' } }; e.acts.push({ t: 'loop', a: { n: 1, acts: [d] } } as any); p.events.push(e); assert.equal(dragsOf(p).length, 1) })
test('a wounded man of a scene lies ready to be dragged and is a real soldier', () => {
  const p = newProject(), w = newObj(p, 'live', [0, 0, 0], 0, { scn: 'chest' }); p.objs.push(w); const before = expand(p).objs.find(o => o.id.startsWith(w.id + '_r'))!; assert.equal(before.t, 'live')
  const e = newEvent(p, 'start', {}, 'x'); e.acts.push({ t: 'drag', a: { u: 'a', w: w.id, p: 'b' } }); p.events.push(e); const o = expand(p).objs.find(o => o.id.startsWith(w.id + '_r'))!; assert.equal(o.t, 'soldier'); assert.deepEqual(o.d.scn.r.loop, [LIES])
})
test('the wounded man is of the army of those who drag him', () => {
  const p = newProject(); p.objs.push(newObj(p, 'soldier', [0, 0, 0], 0, { ai: 'ally_russianarmy_mosin', group: 'kizil' })); assert.equal(hurtOf(p, '#kizil'), 'carry_ru'); assert.equal(hurtOf(p, ''), 'carry_us'); const [o] = answer(p, 'hurt', [10, 10, 0], { who: '#kizil' }); assert.equal(o.d.scn, 'carry_ru'); for (const k of ['carry_us', 'carry_ru', 'carry_uk']) assert.ok(SCN.some(q => q.id === k))
  const a = STEPS.dragman.acts({ u: '#kizil', w: o.id, p: 'n1', safe: false }, p)[0]; assert.equal(a.t, 'drag'); assert.deepEqual([a.a.pick, a.a.keep, a.a.safe, a.a.aim], ['rand', true, false, true])
})
test('three ready scenes, one for each army', () => { for (const id of ['wounded', 'wounded_ru', 'wounded_uk']) assert.ok(SCENES.some(q => q.id === id), id); void layScene })
