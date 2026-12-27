import test from 'node:test'
import assert from 'node:assert/strict'
import { readGsc, walk } from '../src/core/gscread.ts'
import type { St } from '../src/core/gscread.ts'
import { drop, part, setVal, swap, twin, valuesOf } from '../src/core/gscsteps.ts'
const T = `main()
{
	x = getent ("gate", "targetname");
	x moveto ((10, -20, 30), 2.5);
	getent ( "door" , "script_noteworthy" ) playsound ("creak");
	level.foley.pacifist = true;
	if (isalive (x) && level.count > 3)
		wait (4);
	x rotateyaw (0 - 90, randomfloat (3));
	level waittill ("go");
}
`
const body = (t = T) => { const o: St[] = []; walk(readGsc(t).fns[0].body, s => o.push(s)); return o }
test('every value of a statement is found and written back in its place', () => {
  const B = body(), V = B.map(s => valuesOf(T, s)), kinds = V.map(v => v.map(e => e.f + ':' + e.v))
  assert.deepEqual(kinds, [['name:gate', 'text:targetname'], ['code:x', 'spot:10,-20,30', 'num:2.5'], ['name:door', 'sound:creak'], ['yes:1'], ['code:isalive (x) && level.count > 3'], ['num:4'], ['code:x', 'code:0 - 90', 'code:randomfloat (3)'], ['text:go']])
  assert.match(setVal(T, V[1][1], '1,-2,3')!, /moveto \(\(1, -2, 3\), 2\.5\);/); assert.match(setVal(T, V[1][2], '-3,5')!, /\(0 - 3\.5\)\);/); assert.match(setVal(T, V[2][0], 'gate2')!, /getent \( "gate2" , "script_noteworthy" \)/); assert.match(setVal(T, V[3][0], '0')!, /pacifist = false;/)
  assert.match(setVal(T, V[4][0], 'level.count == 7')!, /if \(level\.count == 7\)\n\t\twait/)
  for (const bad of ['foo (', 'a; b', '', ') + (']) assert.equal(setVal(T, V[4][0], bad), null, bad); assert.equal(setVal(T, V[1][1], '1,2'), null)
})
test('steps are deleted, copied and moved, and the script still reads', () => {
  const B = body(), ok = (t: string) => { assert.equal(readGsc(t).bad.length, 0); return body(t).length }
  assert.equal(ok(drop(T, B[2])), B.length - 1); assert.ok(!drop(T, B[2]).includes('creak')); assert.equal(ok(twin(T, B[3])), B.length + 1)
  const s = swap(T, B[1], B[3]); assert.equal(ok(s), B.length); assert.ok(s.indexOf('pacifist') < s.indexOf('creak') && s.indexOf('creak') < s.indexOf('moveto')); assert.equal(swap(T, B[4], B[5]), T, 'an inner step cannot trade with the one around it')
})
test('a part is switched off and on again without a trace', () => { const p = part(T, 'MAIN')!; assert.equal(p.off, false); const t = p.flip(), q = part(t, 'main')!; assert.equal(readGsc(t).bad.length, 0); assert.equal(q.off, true); assert.equal(q.flip(), T); assert.equal(part(T, 'none'), null) })
