import test from 'node:test'
import assert from 'node:assert/strict'
import { ACTS, CONDS, EVENTS } from '../src/core/blocks.ts'
import { EASY, EASYACTS, EASYCONDS, EASYEVENTS, EASYMAX, TABBED, easyFields } from '../src/core/easy.ts'
import { KINDS } from '../src/core/schema.ts'
test('every kind has its easy questions and they exist', () => { for (const [k, K] of Object.entries(KINDS)) { assert.ok(EASY[k], k); for (const e of EASY[k]) assert.ok(K.fields.some(f => f.k === e.k), k + '.' + e.k) } })
test('never more than six', () => { for (const [k, K] of Object.entries(KINDS)) for (const f of K.fields) if (f.f === 'sel') for (const o of f.opts!) assert.ok(easyFields(k, { [f.k]: o[0] }).fs.length <= EASYMAX + (TABBED.has(k) ? 5 : 0), k) })
test('nothing is said about settings nobody touched', () => { for (const k of Object.keys(KINDS)) assert.deepEqual(easyFields(k, {}).hidden.map(f => f.k), [], k) })
test('a changed setting that is not shown is told', () => { assert.deepEqual(easyFields('soldier', { nades: 3 }).hidden.map(f => f.k), ['nades']); assert.deepEqual(easyFields('vehicle', { speed: 30 }).hidden.map(f => f.k), ['speed']) })
test('easy lists are short and real', () => { assert.ok(EASYACTS.length <= 50 && EASYEVENTS.length <= 16); for (const a of EASYACTS) assert.ok(ACTS[a], a); for (const a of EASYEVENTS) assert.ok(EVENTS[a], a); for (const a of EASYCONDS) assert.ok(CONDS[a], a) })
test('labels in both languages', () => { for (const l of Object.values(EASY).flat()) if (l.l) assert.ok(l.l[0] && l.l[1]) })
test('no question is asked twice', () => { for (const [k, L] of Object.entries(EASY)) { const n = L.map(e => e.k); assert.deepEqual(n.filter((x, i) => n.indexOf(x) !== i), [], k) } })
