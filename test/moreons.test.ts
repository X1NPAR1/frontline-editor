import test from 'node:test'
import assert from 'node:assert/strict'
import { applyFix } from '../src/core/fixes.ts'
import { build } from '../src/core/compile.ts'
import type { Assets } from '../src/core/compile.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { eventsOf } from '../src/core/evrefs.ts'
import { linksOf, untie } from '../src/core/flow.ts'
import { ownNumbers } from '../src/core/objn.ts'
import { saves } from '../src/core/player.ts'
import { evRings } from '../src/core/rings.ts'
import { mates } from '../src/core/twice.ts'
import { fillGap, gapsOf } from '../src/core/wishes.ts'
import { chained, newPack, nextIn, readPack } from '../src/core/packlist.ts'
import { kindTo } from '../src/core/doors.ts'
const A: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: n => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const base = () => { const p = newProject('x'); p.objs.push(newObj(p, 'player', [0, -900, 0], 90)); const z = newObj(p, 'zone', [0, 0, 0]), s = newObj(p, 'soldier', [200, 0, 0]); p.objs.push(z, s); const e = newEvent(p, 'enter', { u: '@player', z: z.id, n: 1 }, 'Olay'); e.acts = [{ t: 'save', a: {} }]; p.events.push(e); return { p, z, s, e } }
const code = (p: any, id: string) => build(p, A).gsc.split(`when_${id} ()`)[1].split('\n}')[0]
test('one thing alone compiles as it always did', () => { const { p, e } = base(), a = code(p, e.id); e.also = []; e.all = true; assert.equal(code(p, e.id), a); assert.match(a, /while \(!maps\\_fe::ev_on \("\w+"\) \|\| !maps\\_fe::e_enter/); assert.doesNotMatch(a, /kept/) })
test('any of several things, and all of them', () => {
  const { p, s, e } = base(); e.also = [{ t: 'dead', a: { u: s.id } }, { t: 'signal', a: { name: 'x' } }]; let c = code(p, e.id)
  assert.match(c, new RegExp(`!\\(maps\\\\_fe::e_enter \\("${e.id}".*\\|\\| maps\\\\_fe::e_dead \\("${e.id}\\+1".*\\|\\| maps\\\\_fe::e_signal \\("${e.id}\\+2"`)); assert.doesNotMatch(c, /kept/)
  e.all = true; c = code(p, e.id); assert.equal(c.split('_fe::kept (').length, 4); assert.match(c, /\+ maps\\_fe::kept \("\w+", 2, .*\) == 3\)/); assert.doesNotMatch(c, /kept_new/); e.repeat = true; c = code(p, e.id); assert.match(c, /kept_new \("\w+", 3\);/)
})
test('shots, notes and triggers of the further things are listened to', () => { const { p, e } = base(); assert.doesNotMatch(build(p, A).gsc, /fe_shots = 1/); e.also = [{ t: 'shot', a: { p: '', d: 900 } }, { t: 'onote', a: { name: 'kapi' } }]; const g = build(p, A).gsc; assert.match(g, /fe_shots = 1/); assert.match(g, /note_watch \("kapi"\)/) })
test('everything that reads events sees the further things', () => {
  const { p, z, s, e } = base(); e.also = [{ t: 'near', a: { u: '@player', p: '', d: 300 } }]; assert.equal(saves(p).length, 0); const G = gapsOf(e); assert.deepEqual(G.map(g => [g.in, g.i]), [['on', 1]]); const f = fillGap(e, G[0], s.id); assert.equal(f.also![0].a.p, s.id); assert.equal(f.on, e.on); assert.equal(gapsOf(f).length, 0)
  const q = { ...p, events: [f] }; assert.ok(eventsOf(q, [s.id]).has(e.id) && eventsOf(q, [z.id]).has(e.id)); assert.ok(evRings(q, f).some(r => r.spot.way.join() === 'also,0,a,d')); assert.ok(check(p, A).some(i => i.ev === e.id && i.lv === 'error')); assert.ok(!check(q, A).some(i => i.ev === e.id && i.lv === 'error'))
  const o = newEvent(p, 'enter', { ...e.on.a }); assert.equal(mates({ ...p, events: [{ ...e, also: undefined }, o] }).size, 2); assert.equal(mates({ ...p, events: [e, o] }).size, 0)
  const n = newEvent(p, 'objend', { n: 1, how: 'done' }); n.also = [{ t: 'objend', a: { n: 1, how: 'done' } }]; n.acts = [{ t: 'obj', a: { n: 1, text: 'a' } }]; const c = ownNumbers({ ...p, events: [n] }, { events: [n] }).x.events![0]; assert.notEqual(c.on.a.n, 1); assert.equal(c.also![0].a.n, c.on.a.n)
})
test('taking a tie away leaves the other things', () => {
  const { p, e } = base(), a = newEvent(p, 'start', {}); a.acts = [{ t: 'signal', a: { name: 'x' } }]; p.events.push(a); e.also = [{ t: 'signal', a: { name: 'x' } }]; const L = linksOf(p); assert.equal(L.length, 1); const q = untie(p, L[0]).events[0]; assert.equal(q.on.t, 'enter'); assert.equal(q.also, undefined)
  const r = untie({ ...p, events: [{ ...e, on: e.also[0], also: [e.on] }, a] }, L[0]).events[0]; assert.equal(r.on.t, 'enter')
})
test('men who never may fire again and a vehicle that is not there yet are told, and mended', () => {
  const { p, s, e } = base(); s.d.group = 'ekip'; const v = newObj(p, 'vehicle', [900, 0, 0], 0, { start: 'event' }); p.objs.push(v); e.acts = [{ t: 'calm', a: { u: '#ekip', on: false } }, { t: 'spawn', a: { u: v.id } }]; const n = newEvent(p, 'near', { u: '@player', p: v.id, d: 200 }, 'Bin'); n.acts = [{ t: 'win', a: { map: '' } }]; p.events.push(n)
  const has = (q: any, k: string) => check(q, A).find(i => i.fix?.some(f => f.k === k)); const a = has(p, 'fire')!, b = has(p, 'came')!; assert.ok(a && b); const q = applyFix(applyFix(p, a.fix![0], a), b.fix![0], b); assert.ok(!has(q, 'fire') && !has(q, 'came')); assert.deepEqual(q.events.find(x => x.id === n.id)!.conds, [{ t: 'alive', a: { u: v.id, op: '>=', n: 1 } }])
})
test('a mission that ends at a point of a road has an end', () => { const { p } = base(), w = newObj(p, 'vwp', [0, 500, 0]); assert.ok(check(p, A).some(i => i.fix?.some(f => f.k === 'win'))); w.d.acts = [{ t: 'win', a: { map: '' } }]; p.objs.push(w); assert.ok(!check(p, A).some(i => i.fix?.some(f => f.k === 'win'))) })
test('a pack chains its missions without touching them', () => {
  const { p, e } = base(); e.acts = [{ t: 'win', a: { map: 'eski' } }, { t: 'loop', a: { n: 2, acts: [{ t: 'win', a: { map: 'b' } }] } }]; const was = JSON.stringify(p), N = ['a', 'b', 'c']; assert.deepEqual([0, 1, 2].map(i => nextIn(N, i, 'pavlov')), ['b', 'c', 'pavlov']); assert.equal(nextIn(N, 2), '')
  const q = chained(p, 'b', true, N); assert.equal(JSON.stringify(p), was); assert.deepEqual(q.start.end, { next: 'b', keep: true }); assert.equal(q.events[0].acts[0].a.map, ''); assert.equal(q.events[0].acts[1].a.acts[0].a.map, 'b'); assert.equal(chained(p, '', true, N).start.end, undefined)
  assert.match(build(q, A).gsc, /level\.fe_next = "b";/); const k = { ...newPack('x', 'Sefer'), maps: ['1', '1', '2'] }; assert.deepEqual(readPack(JSON.parse(JSON.stringify(k)))!.maps, ['1', '2']); assert.equal(readPack({ id: '../x' }), null); assert.equal(readPack({ id: 'x', end: '../y' })!.end, '')
})
test('the door cards set the door that was clicked', () => { const p = newProject(), d = newObj(p, 'door', [0, 0, 0]), h = newObj(p, 'house', [500, 0, 0]); p.objs.push(d, h); assert.equal(kindTo(p, { id: d.id }, 'locked').objs[0].d.dkind, 'locked'); const q = kindTo(p, { id: h.id, key: '2-0-1' }, 'kick').objs[1]; assert.equal(q.d.dset['2-0-1'].kind, 'kick'); assert.equal(q.d.dkind, h.d.dkind); assert.equal(kindTo(p, { id: h.id }, 'bomb').objs[1].d.dkind, 'bomb') })
test('a door that was broken in stays open for F', async () => { const s = (await import('node:fs')).readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'latin1').replaceAll('\r', ''); assert.match(s, /isdefined \(near\.fe_kicked\) && near\.fe_open/); assert.match(s, /self\.fe_open = 1;\n\tself\.fe_kicked = 1;/) })
