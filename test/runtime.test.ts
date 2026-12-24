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

test('no action can end the event that called it', () => { // an endon inside a function called without `thread` ends the caller too
  const s = fs.readFileSync(path.join(import.meta.dirname, '../game/_fe.gsc'), 'latin1').replaceAll('\r', '').replace(/\/\/.*/g, ''), F = new Map([...s.matchAll(/^(\w+)\s*\([^)]*\)\s*\n\{\n([\s\S]*?)^\}/gm)].map(m => [m[1], m[2]])), bad: string[] = []
  for (const a of F.keys()) {
    if (!/^a_/.test(a)) continue
    const seen = new Set([a]), todo = [[a]]
    while (todo.length) {
      const way = todo.pop()!, b = F.get(way.at(-1)!)!
      for (const e of b.matchAll(/(\S+)\s+endon\s*\(([^)]*)\)/g)) bad.push(way.join(' > ') + ': ' + e[0])
      for (const l of b.split('\n')) for (const m of l.matchAll(/(?<![\w\\:])(\w+)\s*\(/g)) if (F.has(m[1]) && !seen.has(m[1]) && !/thread\s+$/.test(l.slice(0, m.index))) { seen.add(m[1]); todo.push([...way, m[1]]) }
    }
  }
  assert.ok(F.size > 200); assert.deepEqual(bad, [])
})
