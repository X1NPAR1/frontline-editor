import test from 'node:test'
import assert from 'node:assert/strict'
import { dark, entities, mergeEnts, readEnts, writeEnts } from '../src/core/entlump.ts'
import { withPlayer } from '../src/core/fixes.ts'
import { firstProject, newObj, newProject } from '../src/core/defaults.ts'
import { PLANTMAX, thinOut } from '../src/core/world.ts'
const E = (c: string, x = '') => `{\n"classname" "${c}"\n${x}}`
test('only what is lit goes to the light tool and all comes back in its place', () => {
  const old = [E('worldspawn'), E('node_pathnode'), E('misc_model', '"model" "a"\n'), E('actor_axis_x'), E('script_brushmodel'), E('misc_model', '"model" "b"\n')], short = old.filter(e => !dark(e)), lit = short.map(e => e.replace('}', '"lightingPrecalc" "1"\n}')); assert.equal(short.length, 4)
  const m = mergeEnts(old, lit)!; assert.equal(m.length, 6); assert.equal(m[1], old[1]); assert.match(m[5], /"b"[^]*lightingPrecalc/); assert.equal(mergeEnts(old, lit.slice(1)), null); assert.equal(mergeEnts(old, [...lit, E('light')]), null)
  const b = Buffer.alloc(400); b.writeInt32LE(20, 8 + 29 * 8); b.writeInt32LE(300, 12 + 29 * 8); b.write('{"a" "b"}', 300, 'latin1'); assert.equal(readEnts(b), '{"a" "b"}'); const long = old.join('\n'), c = writeEnts(b, long); assert.equal(readEnts(c), long); assert.equal(entities(readEnts(c)).length, 6); assert.equal(readEnts(writeEnts(c, '{}')), '{}')
})
test('too many plants are thinned evenly, grass first', () => {
  const put = (m: string, n: number) => Array.from({ length: n }, () => ({ model: m, p: [0, 0, 0], ang: [0, 0, 0], scale: 1, solid: true })) as any, L: [string, any][] = [['a', [...put('pine', 2000), ...put('grasstuft', 1500)]], ['b', [...put('pine', 1000), ...put('grasstuft', 2000)]]], r = thinOut(L, PLANTMAX), n = (k: string, m: string) => r.get(k)!.filter((q: any) => q.model === m).length
  assert.equal(n('a', 'pine'), 2000); assert.equal(n('b', 'pine'), 1000); const all = [...r.values()].flat().length; assert.ok(all <= PLANTMAX + 1 && all > PLANTMAX - 5, String(all)); assert.ok(Math.abs(n('a', 'grasstuft') / 1500 - n('b', 'grasstuft') / 2000) < .02)
  assert.equal(thinOut([['a', put('pine', 50)]], PLANTMAX).get('a')!.length, 50); assert.ok([...thinOut([['a', put('pine', 9000)]], PLANTMAX).values()][0].length <= PLANTMAX)
})
test('there is always one place to start', () => {
  const p = firstProject(); assert.equal(withPlayer(p), p); const q = newProject('t', 41); q.objs.push(newObj(q, 'house', [0, -600, 0], 0, {}), newObj(q, 'wall', [0, 0, 0], 0, { pts: [[-900, -900], [900, -900]] })); const r = withPlayer(q), s = r.objs.filter(o => o.t === 'player'); assert.equal(s.length, 1); assert.ok(Math.hypot(s[0].p[0], s[0].p[1] + 600) > 300); assert.equal(new Set(r.objs.map(o => o.id)).size, r.objs.length); assert.ok(r.next > q.next)
  const h = { ...p, objs: p.objs.map(o => ({ ...o, hidden: true })) }; assert.equal(withPlayer(h).objs.length, 1); assert.ok(!withPlayer(h).objs[0].hidden); assert.equal(withPlayer({ ...q, whole: true }).objs.length, 2)
})
