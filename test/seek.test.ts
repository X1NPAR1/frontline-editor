import test from 'node:test'
import assert from 'node:assert/strict'
import { ACTS, CONDS, EVENTS } from '../src/core/blocks.ts'
import { firstProject, newEvent } from '../src/core/defaults.ts'
import { defaults } from '../src/core/schema.ts'
import { SCENES } from '../src/core/setpieces.ts'
import { seek, seekOf } from '../src/core/seek.ts'
import { WISHES, fillGap, gapsOf, wishEvent } from '../src/core/wishes.ts'
const find = (B: Record<string, any>, q: string) => seek(Object.entries(B), q, ([k, b]) => seekOf(k, b)).map(x => x[0])
test('an author finds a card with his own words', () => {
  const E: [string, string][] = [['bölgede belirli süre durunca', 'stay'], ['BÖLGEYE GİRERSE', 'enter'], ['hepsi öldü', 'dead'], ['bölgedeki tüm almanlar ölünce', 'cleared'], ['stays in zone', 'stay'], ['kapı açılırsa', 'dooropen']]
  for (const [q, k] of E) assert.ok(find(EVENTS, q).slice(0, 3).includes(k), q + ': ' + find(EVENTS, q).slice(0, 4))
  const A: [string, string][] = [['dost askerler görünmesin', 'compass'], ['komutan bizi vursun', 'leash'], ['yasak bölge', 'leash'], ['havan yağsın', 'mortar'], ['takip etsin', 'follow'], ['duvar yıkılsın', 'smash'], ['hide friends', 'compass'], ['halka', 'circle']]
  for (const [q, k] of A) assert.ok(find(ACTS, q).slice(0, 5).includes(k), q + ': ' + find(ACTS, q).slice(0, 6))
  assert.deepEqual(find(ACTS, 'xqzzy'), []); assert.equal(find(ACTS, '  ').length, Object.keys(ACTS).length); assert.ok(find(CONDS, 'öldüyse').includes('wiped'))
})
test('every wish makes an event that knows its cards; what is open is asked for and can be filled', () => {
  for (const w of WISHES) {
    const p = { ...firstProject('t') }, e = wishEvent(p, w, w.l[0]); assert.ok(EVENTS[e.on.t], w.id); assert.ok(e.acts.length && e.acts.every(a => ACTS[a.t]), w.id); if (w.ready) assert.ok(SCENES.some(s => s.id === w.ready))
    let x = e; for (let i = 0; i < 9 && gapsOf(x).length; i++) x = fillGap(x, gapsOf(x)[0], 'o1'); assert.equal(gapsOf(x).length, 0, w.id)
  }
})
test('a question nobody sees is no gap: the soldiers of a zone rule only count when soldiers fire', () => {
  const p = { ...firstProject('t') }, e = newEvent(p, 'start', {}), a = (how: string) => ({ ...e, acts: [{ t: 'leash', a: { ...defaults(ACTS.leash.f), z: 'z1', how } }] })
  assert.deepEqual(gapsOf(a('mortar')), []); assert.deepEqual(gapsOf(a('men')).map(g => g.f.k), ['u'])
})
