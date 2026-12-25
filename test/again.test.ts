import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { easyFields } from '../src/core/easy.ts'
import { defaults, KINDS } from '../src/core/schema.ts'
const gsc = readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'utf8').replace(/\r/g, ''), body = (n: string) => { const i = gsc.search(new RegExp(`^${n} ?\\(`, 'm')); return gsc.slice(i, gsc.indexOf('\n}', i)) }
test('how often and how soon another one comes is asked in the easy mode', () => {
  const k = (t: string, d: any) => easyFields(t, d).fs.map(f => f.k)
  assert.ok(k('soldier', {}).includes('waves') && !k('soldier', {}).includes('gap')); assert.ok(k('soldier', { waves: 3 }).includes('gap'))
  assert.ok(k('mg', { manned: true }).includes('gap')); assert.ok(!k('mg', { manned: true, refill: 0 }).includes('gap')); assert.equal(defaults(KINDS.mg.fields).gap, 10)
})
test('every order that lasts is remembered and can be taken over', () => {
  for (const [f, w] of [['a_mg', 'mg'], ['a_go', 'go'], ['a_attack', 'attack'], ['a_defend', 'defend'], ['a_follow', 'follow'], ['a_stay', 'at'], ['fall_back', 'at'], ['a_garrison', 'post']]) { assert.ok(body(f).includes(`did ("${w}"`), f); assert.ok(body('take_over').includes(`"${w}"`), w) }
  assert.ok(body('newtask').includes('self.fe_did = undefined'))
})
test('a tank has one machine gun, in its hull', () => { assert.ok(!/coax|turret_mg/.test(gsc)); for (const t of ['setup_tiger', 'setup_t34']) assert.ok(body(t).includes('front_gun()'), t) })
test('a signal nobody sends is told, one that is sent is not', async () => {
  const { check } = await import('../src/core/check.ts'), { newProject } = await import('../src/core/defaults.ts')
  const A: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: () => ['a,,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
  const p = newProject(), ev = (id: string, on: any, acts: any[]) => ({ id, name: id, on, repeat: false, enabled: true, delay: 0, any: false, conds: [], acts, x: 0, y: 0 }) as any, told = (q: any) => check(q, A).filter(i => i.m[0].includes('“duvar” sinyalini')).length
  p.events = [ev('e1', { t: 'signal', a: { name: 'duvar' } }, [{ t: 'boom', a: { p: '@player', r: 300, dmg: 300 } }])]; assert.equal(told(p), 1)
  p.events.push(ev('e2', { t: 'start', a: {} }, [{ t: 'signal', a: { name: 'duvar' } }])); assert.equal(told(p), 0)
})
test('men who hold a house never go out of it', () => { assert.ok(!gsc.includes('sallies')); assert.ok(body('post_rove').includes('post_free')) })
test('a door breaks away from the men who stand at it', () => { assert.ok(/door_kicked \(door_from \(d, side\)\)/.test(body('a_breakdoor'))); assert.ok(body('door_from').includes('u.coming')) })
test('no path point touches more than two others', async () => {
  const { uncrowd } = await import('../src/core/compile.ts'), n = (x: number, y: number, cls = 'node_pathnode', name?: string) => ({ o: [x, y, 0] as [number, number, number], cls, name })
  const R = uncrowd([n(0, 0, 'node_cover_left', 'fe_post_a'), n(20, 0), n(0, 20), n(-20, 0, 'node_cover_stand'), n(400, 0), n(420, 0)])
  assert.ok(R.some(q => q.name)); assert.equal(R.length, 5); assert.ok(R.every(a => R.filter(b => b !== a && Math.abs(a.o[0] - b.o[0]) < 32 && Math.abs(a.o[1] - b.o[1]) < 32).length <= 2))
})
