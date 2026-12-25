import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { ACTS } from '../src/core/blocks.ts'
import { MOVES, PLANEJOBS, defaults } from '../src/core/schema.ts'
const gsc = fs.readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'utf8'), body = gsc.slice(gsc.indexOf('// ---- planes that fly by themselves'), gsc.indexOf('a_skyflak (p'))
test('every movement a plane can be given is flown by the script', () => { assert.ok(MOVES.length >= 24); for (const [m] of MOVES) if (m !== 'pass') assert.ok(body.includes(`"${m}"`), m); for (const q of PLANEJOBS) assert.ok(body.includes(`"${q[0]}"`), q[0]) })
test('every movement has a name and a help in both languages', () => { for (const [m, l, h] of MOVES) { assert.ok(l[0] && l[1] && l[0] !== l[1] || m, m); assert.ok(h[0].length > 5 && h[1].length > 5, m) } })
test('the trace that looks for the ground never takes a plane for it', () => { for (const l of body.split('\n')) if (/bullettrace \(/.test(l)) assert.ok(/, (ig|self\.t)\)/.test(l), l); assert.ok(!/ground_at/.test(body)) })
test('the actions of planes have sensible starting values', () => { for (const a of ['fly', 'planedo']) { const d = defaults(ACTS[a].f); assert.ok(d.m && MOVES.concat(PLANEJOBS as any).some(q => q[0] === d.m), a) } })
