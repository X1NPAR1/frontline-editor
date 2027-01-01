// nothing may exist in the program without a way to it on the screen
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'
import { ACTS, ACT_CATS, CONDS, EVENTS, EV_CATS, ORIGACT, ORIGEV } from '../src/core/blocks.ts'
import { KINDS } from '../src/core/schema.ts'
import { EASY, EASYACTS, EASYEVENTS, EASYCONDS } from '../src/core/easy.ts'
const ui = fs.readdirSync('src/ui').filter(f => /\.tsx?$/.test(f)).map(f => fs.readFileSync('src/ui/' + f, 'utf8')).join('\n')
test('every action, event and condition stands under a heading of its list', () => {
  const A = new Set(ACT_CATS.map(c => c[0])), E = new Set(EV_CATS.map(c => c[0]))
  for (const k in ACTS) assert.ok(A.has(ACTS[k].cat) || (ORIGACT as readonly string[]).includes(k), k)
  for (const k in EVENTS) assert.ok(E.has(EVENTS[k].cat) || (ORIGEV as readonly string[]).includes(k), k)
  for (const k in CONDS) assert.ok(E.has(CONDS[k].cat), k)
  for (const k of EASYACTS) assert.ok(ACTS[k], k); for (const k of EASYEVENTS) assert.ok(EVENTS[k], k); for (const k of EASYCONDS) assert.ok(CONDS[k], k)
})
test('every kind of thing can be put on the map, and every window can be opened', () => {
  const made: Record<string, RegExp> = { cut: /k: 'piece'/, part: /k: 'piece'/, ent: /ent/, brk: /k: 'breach'/ }
  for (const k in KINDS) assert.match(ui, made[k] ?? new RegExp(`<Kind[^>]*t="${k}"|k: '(?:place|line)', t: '${k}'`), k)
  const opened = new Set([...ui.matchAll(/modal: '(\w+)'/g)].map(m => m[1])); for (const m of ui.matchAll(/modal === '(\w+)'/g)) assert.ok(opened.has(m[1]), m[1])
})
test('a setting that no general panel shows has a panel of its own', () => {
  const named = new Set(ui.match(/\w+/g))
  for (const k in KINDS) for (const f of KINDS[k].fields) if (f.show && /=>\s*false/.test(String(f.show))) assert.ok(named.has(f.k) || /^j/.test(f.k) || f.k.startsWith('soil') && ui.includes('<SoilSet'), `${k}.${f.k}`)
})
test('the easy questions ask for settings that exist', () => { for (const k in EASY) for (const q of EASY[k]) assert.ok(KINDS[k].fields.some(f => f.k === q.k), `${k}.${q.k}`) })
