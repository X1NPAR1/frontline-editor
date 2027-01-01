import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { build as compile } from '../src/core/compile.ts'
import { ACTS } from '../src/core/blocks.ts'
import { check } from '../src/core/check.ts'
import { heldBack, holdBack } from '../src/core/waits.ts'
const NOGAME: any = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const gsc = fs.readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'latin1').replace(/\r/g, ''), body = (f: string) => { const i = gsc.search(new RegExp(`^${f} ?\\(`, 'm')); return gsc.slice(i, gsc.indexOf('\n}', i)) }
const A = (t: string, a: any): any => ({ t, a })
test('an attack knows how it advances, how close it comes and what follows', () => {
  const p = newProject(), u = newObj(p, 'soldier', [0, 0, 6], 0), e = newEvent(p); p.objs.push(newObj(p, 'player', [0, -900, 0], 90), u); e.acts = [A('attack', { u: u.id, t: '@player' }), A('attack', { u: u.id, t: '@player', how: 'cover', close: 500, there: 'hold' })]; p.events.push(e)
  const g = compile(p, NOGAME).gsc; assert.ok(g.includes(`a_attack ("${u.id}", "@player", "", 350, "");`), 'an old map attacks as before'); assert.ok(g.includes(`a_attack ("${u.id}", "@player", "cover", 500, "hold");`))
  assert.match(body('a_attack'), /if \(how == ""\)\n\t+list\[i\] thread hunt \(t\);/); assert.ok(body('take_over').includes('q.b, q.c, q.d'))
  for (const [v] of ACTS.attack.f.find(f => f.k === 'how')!.opts!) if (v) assert.ok(v === 'cover' || body('assault').includes(`how == "${v}"`), v)
  for (const f of ['close', 'there']) { const q = ACTS.attack.f.find(x => x.k === f)!; assert.equal(q.show!({}), false); assert.equal(q.show!({ how: 'rush' }), true) }
})
const truck = (d: any, acts: (v: string) => any[], stop?: string) => { const p = newProject(), a = newObj(p, 'vwp', [0, 0, 0], 0); p.objs.push(newObj(p, 'player', [0, -900, 0], 90), a); const b = newObj(p, 'vwp', [900, 0, 0], 0); p.objs.push(b); a.d.links = [{ to: b.id, w: 1 }]; const v = newObj(p, 'vehicle', [0, 0, 0], 0, { veh: 'truck', route: a.id, ...d }); p.objs.push(v); if (stop) b.d.acts = [A('vstop', { v: stop })]; const e = newEvent(p, 'signal', { name: 'x' }); e.acts.push(...acts(v.id)); p.events.push(e); return { p, v } }
test('a vehicle an event calls waits until it is told to leave', () => {
  const a = truck({ start: 'event' }, v => [A('spawn', { u: v }), A('vgo', { v })]); assert.deepEqual(heldBack(a.p).map(h => h.how), ['drive']); assert.equal(holdBack(a.p).objs.find(o => o.id === a.v.id)!.d.parked, true)
  assert.ok(check(a.p, NOGAME).some(i => i.m[0].includes('gelince hemen yola çıkmaz')))
  const b = truck({ start: 'begin' }, v => [A('spawn', { u: v }), A('vgo', { v })]), d = holdBack(b.p).objs.find(o => o.id === b.v.id)!.d; assert.equal(d.start, 'event'); assert.equal(d.parked, true)
  assert.deepEqual(heldBack(truck({ start: 'event' }, v => [A('spawn', { u: v })]).p), [], 'nobody tells it to leave: it drives at once'); assert.deepEqual(heldBack(truck({ start: 'event' }, v => [A('vgo', { v })], '@self').p), [], 'the order is for the stop on its way')
})
test('nobody is near a vehicle that has not come', () => {
  assert.match(body('e_near'), /!isdefined \(level\.fe_v\[p\]\.ready\)/); const a = truck({ start: 'event' }, () => []), e = newEvent(a.p, 'near', { u: '@player', p: a.v.id, d: 200 }); a.p.events.push(e)
  assert.ok(!compile(a.p, NOGAME).gsc.includes('v.early')); e.acts = [A('spawn', { u: a.v.id })]; assert.ok(compile(a.p, NOGAME).gsc.includes('v.early = 1;'), 'the event that calls it still works')
})
test('an air attack needs only its target; one with two places works as before', () => {
  const p = newProject(), a = newObj(p, 'point', [900, 0, 0], 0), b = newObj(p, 'point', [1900, 0, 0], 0), e = newEvent(p); p.objs.push(newObj(p, 'player', [0, -900, 0], 90), a, b); e.acts = [A('airraid', { p: a.id }), A('airraid', { p: a.id, q: b.id, how: 'strafe', n: 2 })]; p.events.push(e)
  const g = compile(p, NOGAME).gsc; assert.ok(g.includes(`a_airraid ("bomb", "${a.id}", "", "", "", "", "", "low", 600, 400, 3, 1, 1500, 120,`), g.match(/a_airraid.*/)?.[0]); assert.ok(g.includes(`a_airraid ("strafe", "${a.id}", "${b.id}", "", "", "", "", "low", 600, 400, 2,`)); assert.ok(!check(p, NOGAME).some(i => i.lv === 'error' && /Uçak saldırısı/.test(i.m[0])))
  const say = (a: any) => ACTS.airraid.say!(a) as string[]; assert.match(say({ how: 'bomb' })[0], /hedefini bombalasın/); assert.match(say({ how: 'bomb', q: 'x' })[0], /arasını bombalasın/)
})
test('planes can bomb one place and strafe another, on a way of their own', () => {
  const p = newProject(), P4 = [900, 1900, 2900, 3900].map(x => newObj(p, 'point', [x, 0, 0], 0)), e = newEvent(p); p.objs.push(newObj(p, 'player', [0, -900, 0], 90), ...P4); const [a, b, c, d] = P4.map(o => o.id)
  e.acts = [A('airraid', { how: 'bombgun', p: a, g: b, src: c, dst: d, low: 'dive', glow: 'low', lowh: 500 }), A('airraid', { how: 'gunbomb', p: a })]; p.events.push(e); const g = compile(p, NOGAME).gsc
  assert.ok(g.includes(`a_airraid ("bombgun", "${a}", "", "${b}", "${c}", "${d}", "dive", "low", 500, 400, 3,`), g.match(/a_airraid.*/)?.[0]); assert.ok(check(p, NOGAME).some(i => i.lv === 'error' && /Nereyi tarasınlar/.test(i.m[0])))
  const say = (x: any) => ACTS.airraid.say!(x) as string[]; assert.match(say({ how: 'bombgun', src: c, dst: d })[0], /\{src\} üstünden gelip önce \{p\} hedefini bombalasın, sonra \{g\} çevresini tarasın, sonra \{dst\}/); assert.match(say({ how: 'gunbomb' })[1], /first strafe \{g\}, then bomb \{p\}/)
})
