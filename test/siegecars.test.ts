import test from 'node:test'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { expand } from '../src/core/extra.ts'
import { ACTS } from '../src/core/blocks.ts'
import { AREAS } from '../src/core/areas.ts'
import { countOf } from '../src/core/schema.ts'
const K = 'axis_wehrmacht_soldier_kar98k'
test('a tank counts as one enemy, a truck as many as its men, an empty truck not at all', () => {
  assert.equal(countOf({ veh: 'tiger' }), 1); assert.equal(countOf({ veh: 'truck', men: [K, K, '', K, '', '', '', '', ''] }), 3); assert.equal(countOf({ veh: 'truck', men: Array(9).fill('') }), 0)
})
test('vehicles of a defence wait for it', () => {
  const p = newProject('t', 65), v = newObj(p, 'vehicle', [0, 0, 0], 0, { veh: 'tiger', start: 'begin' }), s = newObj({ ...p, next: 9 } as any, 'siege', [0, 0, 0], 0, { vehs: [v.id], start: 'begin' }); p.objs.push(v, s)
  assert.equal(expand(p).objs.find(o => o.id === v.id)!.d.start, 'event'); assert.equal(v.d.start, 'begin')
})
test('the panels tell about vehicles and about who stays in a zone', () => {
  const p = newProject('t', 65), v = newObj(p, 'vehicle', [0, 0, 0], 0, { veh: 'tiger' }), t = { p: { ...p, objs: [v] }, o: v, n: (i: string) => i, ai: (i: string) => [i, i] as [string, string] }
  assert.match(AREAS.siege.find(q => q.id === 'cars')!.say({ vehs: [v.id] }, t)[0], /1 araç, 1 düşman/); assert.match(AREAS.zone.find(q => q.id === 'keep')!.say({ keep: 'allies' }, t)[0], /Dost askerler/); assert.ok(AREAS.zone.find(q => q.id === 'keep')!.need!({ keep: 'axis', keepoff: true }, t))
  void newEvent; assert.ok(ACTS.zkeep && ACTS.waves)
})
test('an order for reinforcements names the places in the house', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../src/core/compile.ts', import.meta.url), 'utf8'); assert.ok(src.indexOf('for (const a of garrisons(p)) { const k = planKey(a)') < src.indexOf("o.t === 'relief'"))
})
