import test from 'node:test'
import assert from 'node:assert/strict'
import { inParts } from '../src/core/parts.ts'
const rec = (i: number) => ['\tr = spawnstruct();', '\tr.to = [];', `\tr.to[0] = "r${i}";`, `\tlevel.fe_relief["o${i}"] = r;`, `\tlevel.fe_org["o${i}"] = (1, 2, 3);`]
/** every variable a function uses is made in the same function */
export const whole = (f: string[]) => { const have = new Set<string>(); for (const l of f) { const c = l.replace(/"[^"]*"/g, ''), d = /^\t([a-z]) = /.exec(c); for (const m of (d ? c.slice(4) : c).matchAll(/(^|[^\w.\\:])([a-z])\b(?! *\()/g)) if (!have.has(m[2])) return l; if (d) have.add(d[1]) } return '' }
test('a record is never cut in two, wherever the limit falls', () => { for (let max = 1; max < 24; max++) { const L = Array.from({ length: 12 }, (_, i) => rec(i)).flat(), P = inParts(L, max); assert.ok(P.length > 1); assert.deepEqual(P.flat(), L); for (const f of P) assert.equal(whole(f), '', `${max}`) } })
test('what follows a condition stays with it', () => { const L = ['\tr = spawnstruct();', '\tif (isdefined (r))', '\t{', '\t\tr.a = 1;', '\t}', '\tlevel.x = r;', '\tlevel.y = 1;', '\tlevel.z = 1;']; for (const f of inParts(L, 1)) assert.equal(whole(f), '') })
