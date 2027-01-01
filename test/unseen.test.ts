import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'
import { ACTS, EYED, eyedAt } from '../src/core/blocks.ts'
import { build as compile } from '../src/core/compile.ts'

import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
const NOGAME: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const A = (t: string, a: any) => ({ t, a })
test('an action can wait until the player looks elsewhere', () => {
  const p = newProject(), s = newObj(p, 'soldier', [300, 0, 0]), q = newObj(p, 'point', [900, 0, 0]), e = newEvent(p); p.objs.push(newObj(p, 'player', [0, 0, 0]), s, q)
  e.acts = [A('kill', { u: s.id, eye: 'wait' }), A('remove', { u: s.id }), A('teleport', { u: s.id, p: q.id, eye: 'wait', eyet: 20 }), { ...A('remove', { u: s.id, eye: 'wait' }), bg: true }]; p.events.push(e); const g = compile(p, NOGAME).gsc
  assert.ok(g.includes(`a_unseen ("${s.id}", "", 0);\n\t\tself maps\\_fe::a_kill ("${s.id}")`) || /a_unseen \("\w+", "", 0\);\s+self maps\\_fe::a_kill \("\w+"\);/.test(g), g.match(/a_unseen.*\n.*/)?.[0]); assert.ok(/a_unseen \("\w+", "\w+", 20\);\s+self maps\\_fe::a_teleport \("\w+", "\w+"\);/.test(g)); assert.equal((g.match(/a_unseen/g) ?? []).length, 3); assert.ok(/self thread part_\d+ \(\);/.test(g))
  assert.match(ACTS.kill.say!({ eye: 'wait' })![0], /oyuncu bakmayınca/); assert.equal(ACTS.kill.say!({}), undefined); assert.deepEqual(eyedAt('teleport', { u: 'a', p: 'b' }), ['a', 'b'])
  for (const t of EYED) assert.ok(ACTS[t].f.some(f => f.k === 'eye'), t); assert.ok(/\na_unseen \(a, b, late\)/.test(readFileSync('game/_fe.gsc', 'utf8').replace(/\r/g, '')))
})
test('eaves that can break keep their shadow, and a door half in a hole goes with it', () => {
  const p = newProject(), h = newObj(p, 'house', [0, 0, 0], 0, { style: 'stone', w: 420, l: 340, fl: 1 }), pts = [[-90, -70], [70, -70], [88, -10], [74, 60], [96, 130], [40, 170], [-50, 150], [-96, 90], [-72, 20]]
  const k = newObj(p, 'brk', [0, -170, 80], 270, { host: h.id, pts, depth: 32, by: 'none' }); k.p = [0, -170, 80]; p.objs.push(newObj(p, 'player', [-600, -700, 0]), h, k)
  const a = compile(p, NOGAME).map; assert.ok(/common\/shadow/.test(a)); assert.ok(a.includes(`fe_d_${h.id}:0-0-1`))
  k.d.pre = true; k.d.pts = pts.map(q => [q[0], Math.max(-44, q[1])]); const b = compile(p, NOGAME).map; assert.ok(!/common\/shadow/.test(b)); assert.ok(!b.includes(`fe_d_${h.id}:0-0-1`))
})
test('a plain hole has no beams, studs or broken boards', () => {
  const make = (d: any) => { const p = newProject(), h = newObj(p, 'house', [0, 0, 0], 0, { style: 'plaster', w: 420, l: 340, fl: 2 }), k = newObj(p, 'brk', [0, -170, 80], 270, { host: h.id, pts: [[-90, -70], [70, -70], [96, 130], [40, 170], [-96, 90]], depth: 32, pre: true, stud: 'close', ...d }); k.p = [0, -170, 80]; p.objs.push(newObj(p, 'player', [-600, -700, 0]), h, k); return compile(p, NOGAME).map }
  const a = make({}), b = make({ beams: false }), n = (s: string, w: string) => s.split(w).length
  assert.ok(n(a, 'shackwall1wtorn') > n(b, 'shackwall1wtorn')); assert.ok(n(a, 'floorcore_dmg') > 5 && !b.includes('floorcore_dmg')); assert.equal(make({ beams: true }), a)
})
