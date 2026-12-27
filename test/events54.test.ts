import test from 'node:test'
import assert from 'node:assert/strict'
import { ACTS, CONDS, EVENTS } from '../src/core/blocks.ts'
import { build } from '../src/core/compile.ts'
import type { Assets } from '../src/core/compile.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
const A: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: n => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const E = ['born', 'killed', 'mykill', 'settled', 'fired', 'aimed', 'vmove', 'exitveh', 'mguser', 'pose', 'pressed', 'gotgun', 'lowammo'], C = ['hasgun', 'ammo', 'pose', 'mguser', 'vmoves'], D = ['chain', 'keyhint', 'take', 'objdel', 'lean', 'pickup', 'compass', 'jolt', 'vjolt', 'helmet', 'toss', 'video']
const base = () => { const p = newProject('x'); p.objs.push(newObj(p, 'player', [0, -900, 0], 90)); return p }
test('events, conditions and actions of the original missions compile with their own defaults', () => {
  const p = base(), s = newObj(p, 'soldier', [0, 0, 0]); p.objs.push(s)
  for (const t of E) { assert.ok(EVENTS[t], t); const e = newEvent(p); e.on = { t, a: {} } as any; e.acts = [{ t: 'hint', a: { text: t } }]; p.events.push(e) }
  const e = newEvent(p); e.on = { t: 'start', a: {} } as any; e.conds = C.map(t => { assert.ok(CONDS[t], t); return { t, a: {} } }) as any; e.acts = D.map(t => { assert.ok(ACTS[t], t); return { t, a: {} } }); p.events.push(e)
  const g = build(p, A).gsc
  for (const t of E) assert.match(g, new RegExp(`e_${t} \\(`), t); for (const t of C) assert.match(g, new RegExp(`c_${t} \\(`), t); for (const t of D) assert.match(g, new RegExp(`a_${t} \\(`), t)
  assert.doesNotMatch(g, /undefined,|, undefined|NaN/)
})
test('the areas of a chain keep their order', () => {
  const p = base(), s = newObj(p, 'soldier', [0, 0, 0]), a = newObj(p, 'zone', [500, 0, 0]), b = newObj(p, 'zone', [1500, 0, 0]), e = newEvent(p); p.objs.push(s, a, b); p.events.push(e); e.acts = [{ t: 'chain', a: { u: s.id, l: [b.id, a.id] } }]
  const l = build(p, A).gsc.split('\n').find(q => q.includes('a_chain'))!; assert.ok(l.indexOf(`"${b.id}"`) > 0 && l.indexOf(`"${b.id}"`) < l.indexOf(`"${a.id}"`) || /a_chain/.test(l) && l.indexOf(b.id) < l.indexOf(a.id), l)
})
test('every new sentence exists in both languages', () => { for (const [S, l] of [[EVENTS, E], [CONDS, C], [ACTS, D]] as const) for (const k of l) { const b: any = (S as any)[k]; for (const q of [b.l, b.s]) assert.ok(q[0] && q[1], k); for (const f of b.f) { assert.ok(f.l[0] && f.l[1], k); for (const o of f.opts ?? []) assert.ok(o[1][0] && o[1][1], k) } } })
