import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { ACTS, CONDS, EVENTS } from '../src/core/blocks.ts'
const t = fs.readFileSync(path.join(import.meta.dirname, '../game/_fe.gsc'), 'latin1').replace(/\r/g, ''), names = [...t.matchAll(/^(\w+)[ \t]*\([^\n;]*\)[ \t]*(?:\/\/[^\n]*)?\n?\{/gm)].map(m => m[1].toLowerCase())
test('every function of the runtime is defined once', () => assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []))
test('braces are balanced', () => { const q = t.replace(/\/\/.*$/gm, '').replace(/"[^"\n]*"/g, ''); assert.equal(q.split('{').length, q.split('}').length); assert.equal(q.split('(').length, q.split(')').length) })
test('called runtime functions exist', () => {
  const S = new Set(names), kw = new Set(['if', 'while', 'for', 'switch', 'return', 'wait', 'case', 'thread', 'waittill', 'notify', 'endon']); void kw
  assert.deepEqual([...t.matchAll(/thread (\w+)[ \t]*\(/g)].map(m => m[1].toLowerCase()).filter(n => !S.has(n)), [])
})
test('every block has its runtime function', () => { const S = new Set(names), miss: string[] = []; for (const [p, l] of [['a', ACTS], ['c', CONDS], ['e', EVENTS]] as const) for (const k of Object.keys(l)) if (!S.has(`${p}_${k}`) && !(l as any)[k].gen) miss.push(`${p}_${k}`); assert.deepEqual(miss.filter(m => !/^a_(loop|pick|code|wait|waitsig|setvar)$/.test(m)), []) })
