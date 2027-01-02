import test from 'node:test'
import assert from 'node:assert/strict'
import { cureOf, withCure } from '../src/core/cure.ts'
const E = (step: string, m: string) => Object.assign(new Error(m), { step }), step = (e: any) => e.step ?? null
test('every message of the tools has a reason and a remedy', () => {
  for (const [s, m, id] of [['light', '100.00% complete | used 67560 polys and 357967 verts total | Entity text too long', 'full'], ['light', 'maxpolys(65536) exceeded', 'full'], ['bsp', 'MAX_MAP_LIGHTING (4 MB) exceeded... more than 30 lightmaps used', 'light'], ['bsp', 'MAX_MAP_BRUSHES', 'much'], ['bsp', 'merging into concave windings... | MAX_WINDINGS_PER_CELL', 'faces'], ['leak', '', 'leak'], ['bsp', '******* leaked *******', 'leak'], ['vis', 'Output file write error --- out of disk space?', 'disk'], ['light', '', 'other']]) { const c = cureOf(s, m); assert.equal(c.id, id, m); assert.ok(c.todo.length && [c.why, ...c.todo].every(l => l[0] && l[1])); if (c.ease.length) assert.ok(c.did[0] && c.did[1]) }
})
test('the build gets lighter until it works', async () => {
  const seen: number[] = [], q = await withCure(async t => { seen.push(t.lean); if (t.lean < 2) throw E('light', 'Entity text too long'); return 'ok' }, step); assert.deepEqual(seen, [0, 1, 2]); assert.equal(q.r, 'ok'); assert.equal(q.did.length, 1)
  let n = 0; await assert.rejects(withCure(async () => { n++; throw E('light', 'Entity text too long') }, step)); assert.equal(n, 3); n = 0; await assert.rejects(withCure(async () => { n++; throw E('leak', 'leaked') }, step)); assert.equal(n, 1)
  n = 0; await assert.rejects(withCure(async () => { n++; throw new Error('x') }, step)); assert.equal(n, 1); let soft = false; await withCure(async t => { if (!t.soft) throw E('bsp', 'MAX_MAP_LIGHTING'); soft = t.soft }, step); assert.ok(soft); const net: number[] = []; await withCure(async t => { net.push(t.net); if (t.net > .3) throw E('bsp', 'MAX_WINDINGS_PER_CELL') }, step); assert.deepEqual(net, [1, 1, 1, .5, .5, .25])
})
test('paint gets simpler step by step, and the next build begins with what helped', async () => {
  const seen: [number, number][] = [], run = async (t: any) => { seen.push([t.faint, t.bury]); if (t.bury < .5) throw E('bsp', 'MAX_WINDINGS_PER_CELL'); return 1 }, q = await withCure(run, step); assert.deepEqual(seen, [[4, 0], [60, .3], [105, .6]]); assert.equal(q.did.length, 1)
  assert.ok(!('over' in q.t)); const over: any[] = []; await assert.rejects(withCure(async t => { over.push(!!t.over); throw E('bsp', 'MAX_WINDINGS_PER_CELL') }, step)); assert.deepEqual(over, [false, true, true, true, true, false]) /* the last one is tried in any case */
  seen.length = 0; const r = await withCure(run, step, undefined, q); assert.deepEqual(seen, [[105, .6]]); assert.deepEqual(r.did, q.did); assert.equal((await withCure(async () => 1, step)).did.length, 0)
})
