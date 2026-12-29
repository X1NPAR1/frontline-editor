import test from 'node:test'
import assert from 'node:assert/strict'
import { LESSONS, LPARTS } from '../src/core/lessons.ts'
import { BITS, PARTS, bit, fits, lookAt, newIdea, planOf } from '../src/core/design.ts'
import type { Idea } from '../src/core/design.ts'
import { build } from '../src/core/compile.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { SCENES } from '../src/core/setpieces.ts'
test('every ready scene an idea names exists, and all texts come in both languages', () => {
  const S = new Set(SCENES.map(s => s.id)); for (const [k] of PARTS) { assert.equal(new Set(BITS[k].map(b => b.id)).size, BITS[k].length); for (const b of BITS[k]) { if (b.ready) assert.ok(S.has(b.ready), b.ready); for (const q of [b.l, b.s]) assert.ok(q[0] && q[1] && q[0] !== q[1]) } }
})
test('ideas change, hold what is held and go together', () => {
  let i: Idea | undefined; for (let n = 0; n < 400; n++) { const o = i; i = newIdea(o, n % 3 ? [] : ['place']); assert.ok(fits(i), JSON.stringify(i)); if (o) { if (n % 3) assert.notEqual(i.goal, o.goal); else assert.equal(i.place, o.place) } }
  for (const en of [false, true]) { const p = planOf(i!, en); assert.ok(p.a.includes(bit('place', i!.place).l[en ? 1 : 0]) && p.b.includes(bit('twist', i!.twist).l[en ? 1 : 0]) && p.c.includes(bit('end', i!.end).l[en ? 1 : 0])) }
})
test('the look at a map finds what is missing and what is there', () => {
  const p = newProject('t'), of = () => Object.fromEntries(lookAt(p).map(q => [q.id, q.ok])); let r = of(); assert.ok(!r.start && !r.goal && !r.end && !r.foes)
  const add = (t: string, x: number, d: any = {}) => p.objs.push(newObj(p, t, [x, 0, 0], 0, d)); add('player', 0); add('soldier', 500); r = of(); assert.ok(r.start && r.foes && !r.calm)
  p.objs.pop(); add('soldier', 1600); add('soldier', 200, { ai: 'ally_airborne_garand_82nd' }); add('use', 3000, { mode: 'take', jn: 1, jt: 'x' }); add('use', 3200, { mode: 'press', jn: 2, jt: 'y' }); const e = newEvent(p, 'start', {}); e.acts.push({ t: 'win', a: {} }); p.events.push(e)
  r = of(); assert.ok(r.calm && r.goal && r.steps && r.end && r.way && r.friend && !r.cover)
  assert.ok(!lookAt({ ...p, base: 'x' }).some(q => q.id === 'cover'), 'an original map has its own cover')
})
test('the plan is for the author only: the game gets the same files', () => {
  const A: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
  const p = newProject('t'); p.objs.push(newObj(p, 'player', [0, 0, 0])); const a = build(p, A), b = build({ ...p, design: { a: 'x"', b: 'y' } }, A); assert.equal(a.gsc, b.gsc); assert.equal(a.str, b.str); assert.equal(a.map, b.map)
})
test('every lesson has both languages, steps and a part of its own', () => {
  assert.equal(new Set(LESSONS.map(q => q.id)).size, LESSONS.length); for (const [k] of LPARTS) assert.ok(LESSONS.some(q => q.part === k), k)
  for (const q of LESSONS) { assert.ok(q.d.length >= 3, q.id); for (const l of [q.l, q.s, ...q.d, ...(q.no ? [q.no] : [])]) assert.ok(l[0] && l[1] && l[0] !== l[1], q.id) }
})
