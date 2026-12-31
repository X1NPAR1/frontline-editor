import test from 'node:test'
import assert from 'node:assert/strict'
import { ACTS, CONDS, EVENTS } from '../src/core/blocks.ts'
import { EASY, easyFields } from '../src/core/easy.ts'
import { ENTSET } from '../src/core/entset.ts'
import * as schema from '../src/core/schema.ts'
import { ROW, against, word, words, wordsOf } from '../src/core/yesno.ts'

const all: [string, any][] = [], seen = new Set()
const go = (w: string, v: any, d = 0) => { if (!v || typeof v !== 'object' || seen.has(v) || d > 7) return; seen.add(v); if (v.f === 'bool' && v.l) { all.push([w + '.' + v.k, v]); return } for (const [k, x] of Object.entries(v)) go(isNaN(+k) ? w + '/' + k : w, x, d + 1) }
go('schema', schema); go('ACTS', ACTS); go('EVENTS', EVENTS); go('CONDS', CONDS)
for (const f of ENTSET) if (f.f === 'yes' || f.f === 'flag') all.push(['entity.' + f.k, { l: f.l }])

test('every question with two answers has its own words, never yes and no or on and off', () => {
  assert.ok(all.length > 150)
  for (const [at, f] of all) { const w = wordsOf(f, {}); assert.ok(!/^(Evet|Hayır|Açık|Kapalı)$/.test(w.yes[0]) || typeof f.w === 'function', `${at}: ${f.l[0]}`); assert.ok(typeof f.w === 'function' || !/^(Yes|No)$/.test(w.yes[1]), `${at}: ${f.l[1]} ${w.yes[1]}`); assert.notEqual(w.yes[0], w.no[0], at); assert.notEqual(w.yes[1], w.no[1], at); assert.ok(w.l[0].trim() && !/kapalı:/i.test(w.l[0]), at); for (const x of [w.yes[0], w.no[0]]) assert.ok(x.length <= ROW, `${at}: ${x}`) }
})
test('the other side of a Turkish wish', () => {
  for (const [a, b] of [['insin', 'inmesin'], ['yansın', 'yanmasın'], ['görünsün', 'görünmesin'], ['kullanabilsin', 'kullanamasın'], ['binebilsin', 'binemesin'], ['gelmesin', 'gelsin'], ['çalışmasın', 'çalışsın'], ['düşmesin', 'düşsün'], ['doğsunlar', 'doğmasınlar'], ['beklemesin', 'beklesin']]) assert.equal(against(a), b)
  assert.deepEqual(words(['Paraşütle insin', 'Lands by parachute']).yes, ['İnsin', 'By parachute'])
})
test('a sentence says what happens', () => {
  for (const [k, b] of Object.entries(ACTS)) for (const f of b.f) if (f.f === 'bool' && f.k === 'on') for (const on of [true, false]) { const s = b.say?.({ on }) ?? b.s; for (const x of s) assert.ok(!/: \{on\}/.test(x) || /main gun|machine gun/.test(x), `${k}: ${x}`) }
  assert.deepEqual(word(ACTS.ride.f.find(f => f.k === 'on')!, false), ['aracından insin', 'gets out of'])
})
test('the easy mode asks with the same words', () => {
  for (const t in EASY) for (const f of easyFields(t, {}).fs) if (f.f === 'bool') assert.ok(!/^(Evet|Hayır)$/.test(wordsOf(f, {}).yes[0]), `${t}.${f.k}`)
})
