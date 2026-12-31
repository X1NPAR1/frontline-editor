import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { build as compile } from '../src/core/compile.ts'
import { ACTS } from '../src/core/blocks.ts'
import { KINDS } from '../src/core/schema.ts'
const NOGAME: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const gsc = fs.readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'latin1').replace(/\r/g, ''), body = (f: string) => { const i = gsc.search(new RegExp(`^${f} ?\\(`, 'm')); assert.ok(i >= 0, f); return gsc.slice(i, gsc.indexOf('\n}', i)) }
const A = (t: string, a: any): any => ({ t, a })
const world = (d: any = {}) => { const p = newProject(), z = newObj(p, 'point', [900, 0, 0], 0); p.objs.push(newObj(p, 'player', [0, -900, 0], 90), z); const u = newObj(p, 'soldier', [0, 0, 6], 0, { count: 4, ...d, ...(d.task ? { post: z.id } : {}) }); p.objs.push(u); const e = newEvent(p); p.events.push(e); return { p, z, u, e } }
test('a defence knows the way there, how it is held and what follows when the enemy is close', () => {
  const { p, z, u, e } = world(); e.acts = [A('defend', { u: u.id, p: z.id, r: 400 }), A('defend', { u: u.id, p: z.id, r: 400, go: 'cover', how: 'half', near: 'back', close: 500 })]
  const g = compile(p, NOGAME).gsc; assert.ok(g.includes(`a_defend ("${u.id}", "${z.id}", 400, "", "", "", 350);`), 'an old map defends as before'); assert.ok(g.includes(`a_defend ("${u.id}", "${z.id}", 400, "cover", "half", "back", 500);`))
  assert.match(body('a_defend'), /if \(go == "" && how == ""\)\n\t+\{\n\t+list\[i\]\.goalradius = r;\n\t+list\[i\] setgoalpos \(org\);/); assert.ok(body('take_over').includes('q.go, q.how, q.near, q.close, q.slot, q.many'))
})
test('every way of defending is carried out by the runtime', () => {
  const F = (k: string) => ACTS.defend.f.find(f => f.k === k)!, all = body('defend_man') + body('defend_way')
  for (const k of ['go', 'how', 'near']) for (const [v] of F(k).opts!) if (v && v !== 'step' && !(k === 'how' && v === 'cover')) assert.ok(all.includes(`== "${v}"`), v)
  assert.equal(F('near').show!({}), false); assert.equal(F('near').show!({ how: 'hop' }), true); assert.equal(F('close').show!({ how: 'hop' }), false); assert.equal(F('close').show!({ how: 'hop', near: 'out' }), true)
})
test('a soldier whose task is to defend has the same settings, an old one stays as he was', () => {
  const f = (k: string) => KINDS.soldier.fields.find(q => q.k === k)!; assert.equal(f('dhow').show!({ task: 'hold' }), false); assert.equal(f('dhow').show!({ task: 'guard' }), true)
  const a = world({ task: 'guard' }); assert.ok(!compile(a.p, NOGAME).gsc.includes('u.dhow')); const b = world({ task: 'guard', dhow: 'round', dnear: 'out', dclose: 300 }), g = compile(b.p, NOGAME).gsc; for (const s of ['u.dhow = "round";', 'u.dnear = "out";', 'u.dclose = 300;', 'u.dmany = 4;']) assert.ok(g.includes(s), s)
  assert.ok(!compile(world({ task: 'hold', dhow: 'round' }).p, NOGAME).gsc.includes('u.dhow'))
})
test('a new job hands these settings on', () => { const { p, z, u, e } = world(); e.acts = [A('newjob', { o: u.id, how: 'guard', p: z.id, r: 250, dhow: 'front', dgo: 'rush' })]; assert.match(compile(p, NOGAME).gsc, new RegExp(`a_defend \\("@self", "${z.id}", 250, "rush", "front", "", 350\\)`)) })
test('a prisoner never takes over at a door', () => assert.match(body('kick_next'), /isdefined \(m\.fe_captive\)/))
