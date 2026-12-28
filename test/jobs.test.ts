import { foeOf } from '../src/core/compile.ts'
import { loadShot } from '../src/core/pipeline.ts'
import { setEnd } from '../src/core/ending.ts'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { expand } from '../src/core/extra.ts'
import { applyFix, fix } from '../src/core/fixes.ts'
import { jobMiss } from '../src/core/jobs.ts'
import { endsJob, starsOn, turned } from '../src/core/jobcheck.ts'
import { objectives, ownNumbers } from '../src/core/objn.ts'
const make = (t: string, d: any) => { const p = newProject('t'), o = newObj(p, t, [0, 0, 0], 0, d); p.objs.push(o); return { p, o } }
test('a thing that is an objective gives, marks and completes it by itself', () => {
  const { p, o } = make('use', { mode: 'take', jn: 2, jt: 'Al' }), q = expand(p), e = q.events.find(x => x.id === o.id + '_job')!
  assert.equal(e.on.t, 'start'); const a = e.acts.find(x => x.t === 'obj')!.a; assert.deepEqual([a.n, a.text, a.p], [2, 'Al', o.id]); assert.equal(q.objs[0].d.odone, 2); assert.equal(p.objs[0].d.odone, o.d.odone, 'the project itself stays as it is')
  assert.deepEqual(objectives(p).map(g => [g.n, g.text]), [[2, 'Al']]); assert.equal(ownNumbers(p, { objs: [o] }).x.objs[0].d.jn, 1)
})
test('it can wait for a zone or another objective, out of sight', () => {
  const { p, o } = make('use', { mode: 'take', jn: 2, jt: 'Al', jwhen: 'after', jafter: 1, jhide: false, glow: 'yellow' }), q = expand(p), e = q.events[0]
  assert.deepEqual(e.on, { t: 'objend', a: { n: 1, how: 'done' } }); assert.deepEqual(e.acts.map(x => x.t), ['toggle', 'glow', 'obj']); assert.equal(q.objs[0].d.off, true); assert.equal(q.objs[0].d.glowon, 'event')
  assert.ok(jobMiss({ ...o.d, jafter: 0 })); assert.ok(jobMiss({ jn: 1, jt: 'x', jwhen: 'enter' })); assert.equal(jobMiss({ jn: 0 }), undefined)
})
test('a gun and a tank complete theirs when they blow up', () => {
  assert.deepEqual(expand(make('flak', { jn: 1, jt: 'x' }).p).events.map(e => e.on.t), ['start', 'blown']); assert.deepEqual(expand(make('vehicle', { jn: 1, jt: 'x' }).p).events.map(e => e.on.t), ['start', 'dead'])
  const old = make('use', { mode: 'take' }).p; assert.equal(expand(old), old, 'an old map stays the same')
})
test('a bomb to defuse ticks from the moment the objective is given and fails it when it blows up', () => {
  const q = expand(make('use', { mode: 'defuse', jn: 1, jt: 'x', jwhen: 'after', jafter: 2 }).p); assert.equal(q.objs[0].d.off, true); assert.deepEqual(q.events[1].on.t, 'blown'); assert.equal(q.events[1].acts[0].t, 'objfail')
})
test('the check sees papers that never appear and stars nobody ends', () => {
  const { p, o } = make('use', { mode: 'take', off: true, odone: 2 }), e = newEvent(p, 'start', {}, 'a'); e.acts = [{ t: 'obj', a: { n: 1, text: 'Al', p: o.id } }]; p.events.push(e)
  assert.equal(turned(p, o.id), false); assert.deepEqual(starsOn(p, o.id), [1]); assert.equal(endsJob(p, 1), false)
  const a = applyFix(p, fix('seen'), { obj: o.id }), b = applyFix(a, fix('odone', [1, 0, 0]), { obj: o.id }); assert.equal(b.objs[0].d.off, false); assert.equal(endsJob(b, 1), true); assert.equal(applyFix(b, fix('keep'), { ev: e.id }).events[0].keep, true)
})
import { outlineBox, slices, walkable } from '../src/core/breach.ts'
import type { UV } from '../src/core/breach.ts'
test('a round hole that reaches the ground gets a flat bottom a soldier can walk through', () => {
  const P: UV[] = [[-128, 90], [-148, 34], [-128, 6], [-128, -18], [-88, -38], [-76, -58], [-52, -58], [-40, -74], [-8, -90], [12, -66], [28, -70], [56, -54], [92, -54], [92, -38], [112, -26], [104, -14], [120, -2], [120, 14], [148, 40], [120, 90]]
  for (const R of [P, [...P].reverse(), [...P.slice(7), ...P.slice(0, 7)]] as UV[][]) { const q = walkable(R), f = q.filter(v => v[1] === -90).map(v => v[0]); assert.ok(Math.max(...f) - Math.min(...f) >= 64, JSON.stringify(q)); assert.deepEqual(outlineBox(q), outlineBox(R)); assert.ok(slices(q, 24).length > 3); const area = (Z: UV[]) => Math.abs(Z.reduce((s, a, i) => { const b = Z[(i + 1) % Z.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) / 2); assert.ok(area(q) > area(R) && area(q) < area(R) * 1.1, area(R) + ' ' + area(q)) }
  const flat: UV[] = [[-50, 0], [50, 0], [50, 100], [-50, 100]]; assert.equal(walkable(flat), flat)
})
test('a vehicle far from its route starts where it stands', () => {
  const p = newProject('t'), a = newObj(p, 'vwp', [-1400, 0, 0], 0, {}), b = newObj(p, 'vwp', [800, 0, 0], 0, {}), v = newObj(p, 'vehicle', [950, 0, 0], 0, { route: a.id }); a.d.links = [{ to: b.id, w: 1 }]; p.objs.push(a, b, v)
  assert.equal(applyFix(p, fix('start'), { obj: v.id }).objs.find(o => o.id === v.id)!.d.route, b.id); const w = { ...p, objs: p.objs.map(o => o.id === v.id ? { ...o, p: [0, 2000, 0] as any } : o) }, q = applyFix(w, fix('start'), { obj: v.id }), r = q.objs.find(o => o.id === q.objs.find(x => x.id === v.id)!.d.route)!; assert.deepEqual(r.p, [0, 2000, 0]); assert.equal(r.d.links[0].to, a.id)
})
test('a tank of our side does not aim at the player', () => {
  assert.equal(foeOf(undefined, 'allies'), '@axis'); assert.equal(foeOf('@player', 'allies'), '@axis'); assert.equal(foeOf('@player', 'axis'), '@player'); assert.equal(foeOf('#kisla', 'allies'), 'kisla')
})
test('the loading picture gets the name of the map', () => {
  const p = setEnd({ ...newProject('t'), map: 'deneme' }, { load: 'pic:yukle.jpg' }); assert.deepEqual(loadShot(p), { from: 'pic:yukle.jpg', to: 'levelshots/deneme.jpg' })
  assert.deepEqual(loadShot(setEnd(p, { load: 'levelshots/berlin.dds' })), { from: 'levelshots/berlin.dds', to: 'levelshots/deneme.dds' }); assert.equal(loadShot(setEnd(p, { load: undefined })), null)
})
test('things to take rest on what they stand on; those of older maps stay where they were put', () => { const n = newObj(newProject(), 'use', [0, 0, 0]); assert.equal(n.d.rest, true); const G = readFileSync(new URL('../src/core/compile.ts', import.meta.url), 'utf8'); assert.ok(G.includes('q && d.rest ?')) })
import { countedBy, jobGroup } from '../src/core/jobs.ts'
import { menOf, playerSeat, riding } from '../src/core/schema.ts'
test('one objective counts several things and says how many are left', () => {
  const p = newProject('t'), F = [0, 1, 2, 3].map(i => newObj(p, 'flak', [i * 300, 0, 0], 0, i ? {} : { jn: 1, jt: 'Flakları patlat', jcnt: 'all' })); p.objs.push(...F)
  const e = expand(p).events; assert.deepEqual(e.map(x => x.on.t), ['start']); assert.deepEqual(e[0].acts.map(a => a.t), ['objleft']); assert.deepEqual(e[0].acts[0].a.l, F.map(o => o.id)); assert.equal(countedBy(p, F[2])?.id, F[0].id); assert.equal(countedBy(p, F[0]), undefined)
})
test('papers, radios and bombs count together, and none of them ends the objective by itself', () => {
  const p = newProject('t'), a = newObj(p, 'use', [0, 0, 0], 0, { mode: 'take', jn: 2, jt: 'x', jcnt: 'pick', jwhen: 'after', jafter: 1, jhide: false }), b = newObj(p, 'use', [90, 0, 0], 0, { mode: 'hold', glow: 'yellow' }), c = newObj(p, 'use', [0, 90, 0], 0, { mode: 'defuse' }), z = newObj(p, 'use', [0, 190, 0], 0, { mode: 'take' }); a.d.jl = [b.id, c.id]; p.objs.push(a, b, c, z)
  const q = expand(p), e = q.events.find(x => x.id === a.id + '_job')!; assert.deepEqual(e.acts.map(x => x.t), ['toggle', 'toggle', 'glow', 'toggle', 'objleft']); assert.deepEqual(e.acts.at(-1)!.a.l, [a.id, b.id, c.id])
  for (const o of [a, b, c]) { const n = q.objs.filter(x => x.id === o.id); assert.equal(n.length, 1); assert.equal(n[0].d.odone, 0); assert.equal(n[0].d.off, true) } assert.ok(q.events.some(x => x.id === c.id + '_jobend' && x.acts[0].t === 'objfail')); assert.equal(jobGroup(p, { ...a, d: { ...a.d, jcnt: 'all' } }).length, 2)
})
test('the player may start on a seat of a vehicle that is there from the beginning', () => {
  const p = newProject('t'), v = newObj(p, 'vehicle', [0, 0, 0], 0, { veh: 'truck', pman: 5 }); p.objs.push(v); assert.equal(riding(p), v); assert.equal(menOf(v.d)[5], ''); assert.ok(menOf(v.d)[4]); assert.equal(playerSeat({ veh: 'truck', pman: 0 }), 0); assert.equal(playerSeat({ veh: 'halftrack', pman: 1 }), 0); v.d.start = 'event'; assert.equal(riding(p), undefined)
})
