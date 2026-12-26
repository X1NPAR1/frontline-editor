import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { coversOf, facesOf, handOf, kindAt } from '../src/core/covers.ts'
import { ownAt, ownList, ownPost, placeAt, placeOf, planKey } from '../src/core/posts.ts'
import { Ground } from '../src/core/world.ts'
import { eyeOf } from '../src/core/view.ts'
import { sequences } from '../src/core/owned.ts'
import { COVPOSES, covPose } from '../src/core/covpose.ts'
import { KINDS } from '../src/core/schema.ts'
const bag = { mins: [-20, -60, 0], maxs: [20, 60, 38] }, D = (m: any = bag) => ({ model: () => m, building: () => null })
const prop = (d = {}) => { const p = newProject(), o = newObj(p, 'prop', [0, 0, 0], 0, { model: 'xmodel/sandbags', ...d }); p.objs.push(o); return { p, o, g: new Ground(p) } }
test('a thing gets covers that suit its size, every man looks at it', () => {
  const { o, g } = prop(), L = coversOf(o, g, D()); assert.ok(L.length >= 4); assert.ok(L.every(c => c.cls === 'node_cover_crouch'))
  for (const c of L) { const a = c.yaw * Math.PI / 180, d = Math.cos(a) * -c.o[0] + Math.sin(a) * -c.o[1]; assert.ok(d > 0, 'faces the thing') }
  o.d.scale = 2; const B = coversOf(o, g, D()); assert.ok(B.length > L.length); assert.ok(B.every(c => /left|right/.test(c.cls)))
  assert.ok(coversOf(o, g, D({ mins: [-14, -14, 0], maxs: [14, 14, 44] })).length === 4)
})
test('at the ends of walls and high boxes a man leans out past the edge', () => {
  const p = newProject(), g = new Ground(p), w = newObj(p, 'wall', [0, 0, 0]); w.d = { ...w.d, line: 'stone', h: 90, pts: [[0, 0], [300, 0]] }; const L = coversOf(w, g, D()); assert.equal(L.length, 4); for (const c of L) { const x = eyeOf(c)[0]; assert.ok(x < 0 || x > 300, `${c.cls} ${c.o} ${c.yaw}`) }
  const b = newObj(p, 'block', [0, 0, 0], 0, { shape: 'box', w: 100, l: 80, h: 100 }), M = coversOf(b, g, D()); assert.equal(M.length, 8); for (const c of M) { const e = eyeOf(c); assert.ok(Math.abs(e[0]) > 50 && Math.abs(c.o[0]) < 50 || Math.abs(e[1]) > 40 && Math.abs(c.o[1]) < 40) }
})
test('covers set by hand slide along their side and stay with the thing', () => {
  const { o, g } = prop(), own = handOf(o, g, D()); assert.ok(own.length); o.d.cv = { own: [{ f: 's3', t: .5, cov: 'crouch' }] }; let c = coversOf(o, g, D()); assert.equal(c.length, 1); assert.ok(Math.abs(c[0].o[1]) < 1 && c[0].o[0] < -20)
  o.d.cv.own[0].t = 1; c = coversOf(o, g, D()); assert.ok(Math.abs(c[0].o[1] + 60) < 1); o.p = [500, 0, 0]; o.yaw = 90; c = coversOf(o, g, D()); assert.ok(Math.abs(c[0].o[0] - 560) < 1 && c[0].o[1] < -20)
  o.d.cv = { own: [] }; assert.equal(coversOf(o, g, D()).length, 0); const f = facesOf(o, g, D())[0]; assert.equal(kindAt({ ...f, h: 90 }, .1), 'left')
})
test('a thing on an upper floor has its men up there', () => { const { o, g } = prop(); o.p = [0, 0, 150]; const L = coversOf(o, g, D()); assert.ok(L.every(c => c.up && c.o[2] === g.at(0, 0) + 150)) })
test('a man keeps his own window when the house is made larger', () => {
  const p = newProject(), h = newObj(p, 'house', [100, 50, 0], 90), s = newObj(p, 'soldier', [0, 0, 0]); p.objs.push(h, s); const g = new Ground(p), P = placeOf(h, null), q = P.posts.find(z => z.kind === 'win' && z.fl === 0)!, at = placeAt(h, g).pt(q.o), w = ownAt(g, h, P, at), r = ownPost(p, g, h, P, w)!
  assert.ok(!w.free); assert.ok(Math.hypot(r.o[0] - at[0], r.o[1] - at[1]) < 1); h.d.w += 128; h.d.l += 128; const P2 = placeOf(h, null), r2 = ownPost(p, g, h, P2, w)!; assert.ok(P2.posts.some(z => { const v = placeAt(h, g).pt(z.o); return Math.hypot(v[0] - r2.o[0], v[1] - r2.o[1]) < 1 }))
  const c = newObj(p, 'cover', [10, 20, 0], 45, { cov: 'left' }); p.objs.push(c); const r3 = ownPost(p, g, h, P, { c: c.id })!; assert.equal(r3.cls, 'node_cover_left'); assert.equal(r3.yaw, 45); assert.equal(ownPost(p, g, h, P, { c: 'x' }), null)
  assert.equal(ownList({ men: { [s.id]: [null, w] } })[0].i, 1); assert.notEqual(planKey({ o: h.id, plan: {} }), planKey({ o: h.id, plan: { men: { [s.id]: [w] } } }))
})
test('a stage sends its signal once', () => { const p = newProject(), o = newObj(p, 'siege', [0, 0, 0], 0, { end: 'count', n: 80, steps: [{ id: 's0', how: 'left', n: 60, sig: ' tank ' }, { id: 's1', how: 'left', n: 30 }] }); p.objs.push(o); const e = sequences(p).p.events.filter(z => z.acts[0]?.t === 'signal'); assert.equal(e.length, 1); assert.deepEqual(e[0].acts[0].a, { name: 'tank' }); assert.deepEqual(e[0].on, { t: 'siegeleft', a: { o: o.id, how: 'left', n: 60 } }); assert.ok(!e[0].repeat) })
test('every cover type has its pose', () => { for (const [k] of KINDS.cover.fields.find(f => f.k === 'cov')!.opts!) assert.ok(COVPOSES[k], k); assert.equal(covPose('node_cover_wide_left'), COVPOSES.wide_left); assert.equal(covPose('node_concealment_crouch'), COVPOSES.conceal); assert.equal(covPose('node_cover_crouch_window'), COVPOSES.crouch) })
test('a helmet, a rifle or a chair never becomes a cover', () => { for (const [n, x, y, h] of [['gear_german_helmet', 13, 10, 14], ['crate_x', 44, 6, 10], ['plainchair', 27, 25, 47], ['weapon_x', 90, 40, 40], ['bottle', 5, 5, 12]] as const) { const { o, g } = prop({ model: n }), d = D({ mins: [-x / 2, -y / 2, 0], maxs: [x / 2, y / 2, h] }); assert.equal(coversOf(o, g, d).length, 0, n); assert.equal(facesOf(o, g, d).length, 0, n) } })
