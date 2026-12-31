import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { Ground, roadPatches, terrainPatches } from '../src/core/world.ts'
import { digGround } from '../src/core/groundcut.ts'
import { coversIn } from '../src/core/covers.ts'
import { check } from '../src/core/check.ts'
import { gapsOf } from '../src/core/earthgap.ts'
import { landUnder } from '../src/core/earth.ts'
import { gapPrims, sidesOf, trenchDigs, trenchNodes, trenchPrims } from '../src/core/trench.ts'
const put = (p: any, at: number[], pts: number[][], d: any = {}) => { const o = newObj(p, 'trench', [at[0], at[1], 0], 0, { w: 88, deep: 52, pts, ...d }); p.objs.push(o); return o }
const map = (...L: [number[], number[][], any?][]) => { const p = newProject('t', 65); for (const [a, b, d] of L) put(p, a, b, d); return { p, g: new Ground(p) } }
const area = (P: any[]) => P.reduce((s, q) => { for (let i = 0; i + 1 < q.rows.length; i++) for (let j = 0; j + 1 < q.rows[0].length; j++) for (const [a, b, c] of [[q.rows[i][j], q.rows[i + 1][j], q.rows[i][j + 1]], [q.rows[i + 1][j], q.rows[i + 1][j + 1], q.rows[i][j + 1]]]) s += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2; return s }, 0)
const deps = { model: () => null, building: () => null } as any
test('a trench lies below the ground, with a slope at each end', () => {
  const { g } = map([[0, 0], [[0, 0], [1000, 0]]]); assert.equal(g.at(500, 0), -52); assert.equal(g.at(500, 40), -52); assert.equal(g.at(500, 50), 0); assert.equal(g.bare(500, 0), 0); assert.ok(Math.abs(g.at(1, 0)) < 1); assert.equal(g.low, -52)
  for (let x = 0; x < 1000; x += 8) assert.ok(Math.abs(g.at(x + 8, 0) - g.at(x, 0)) / 8 < .5)
})
test('the hole in the ground has the size of the trench', () => {
  const { p, g } = map([[-500, 0], [[0, 0], [1000, 0]], { start: 'shut', end: 'shut' }]), S = terrainPatches(p, g).filter(q => q.sh === p.terrain.paint[0]), a = area(S), b = area(digGround(S, trenchDigs(g.trenches))); assert.ok(Math.abs(a - b - 1008 * 96) < 60, String(a - b))
  const f = area(trenchPrims(g.trenches, 0, () => 0).floor); assert.ok(Math.abs(f - 1000 * 90) < 100, String(f))
})
test('where two trenches meet the side is open and the floor is laid once', () => {
  const { g } = map([[-500, 0], [[0, 0], [1000, 0]]], [[0, 40], [[0, 0], [0, 600]]]), T = g.trenches; assert.deepEqual(T[1].joined, [true, false]); assert.equal(g.at(0, 100), -52)
  const up = sidesOf(T, 0).filter(s => Math.abs(s.a[1] - 44) < .1); assert.ok(up.length >= 2); for (const s of up) assert.ok(Math.min(Math.abs(s.a[0]), Math.abs(s.b[0])) > 43.9)
  // nothing of the second stands in the first
  for (const s of sidesOf(T, 1)) for (const q of [s.a, s.b]) assert.ok(q[1] > 43.9, String(q)); assert.ok(area(trenchPrims(T, 1, () => 0).floor) < 90 * 600 + 2900 /* the mouth at the open end */)
})
test('two ends that touch make a closed corner', () => { const { g } = map([[-500, 0], [[0, 0], [500, 0]]], [[0, 10], [[0, 0], [0, 500]]]), T = g.trenches; assert.ok(T[0].joined[1] && T[1].joined[0]); assert.equal(g.at(30, -30), -52); assert.ok(sidesOf(T, 0).concat(sidesOf(T, 1)).some(s => s.a[0] > 40 && s.b[0] > 40 && Math.min(s.a[1], s.b[1]) < -30)) })
test('a crossing takes the floor of the first one', () => { const { g } = map([[-500, 0], [[0, 0], [1000, 0]]], [[0, -500], [[0, 0], [0, 1000]], { deep: 90 }]); assert.equal(g.at(0, 0), -52); assert.ok(Math.abs(g.at(0, 46) + 52) < 3); assert.ok(g.at(0, 260) < -86); for (let y = -300; y < 300; y += 8) assert.ok(Math.abs(g.at(0, y + 8) - g.at(0, y)) < 6) })
test('a bend keeps its width and its sides', () => { const { g } = map([[0, 0], [[0, 0], [400, 0], [400, 400]]]), L = sidesOf(g.trenches, 0); assert.ok(L.some(s => Math.abs(s.b[0] - 356) < .5 && Math.abs(s.b[1] - 44) < .5 || Math.abs(s.a[0] - 356) < .5 && Math.abs(s.a[1] - 44) < .5)); assert.equal(g.at(430, -30), -52) })
test('on a hill the trench follows the land', () => { const p = newProject('t', 65), T = p.terrain; for (let j = 0; j < T.n; j++) for (let i = 0; i < T.n; i++) T.h[j * T.n + i] = 200 * Math.sin(i / 5); put(p, [-1500, 0], [[0, 0], [3000, 0]]); const g = new Ground(p); for (let x = -1200; x < 1200; x += 60) assert.ok(Math.abs(g.bare(x, 0) - 52 - g.at(x, 0)) < 14, `${x} ${g.bare(x, 0) - g.at(x, 0)}`); assert.ok(g.trenches[0].P.length > 10) })
test('men walk along the middle and fire over both edges', () => { const { p, g } = map([[0, 0], [[0, 0], [1200, 0]]]), n = trenchNodes(g.trenches, 0); assert.ok(n.way.length >= 10); assert.ok(n.covers.length >= 14 && n.covers.every(c => c.cls === 'node_cover_stand' || c.cls === 'node_cover_crouch')); assert.ok(n.covers.some(c => Math.round(c.yaw) === 90) && n.covers.some(c => Math.round(c.yaw) === 270)); for (const c of n.covers) assert.ok(Math.abs(Math.abs(c.o[1]) - 25) < .1); assert.equal(coversIn(p.objs[0], p.objs, g, deps).length, n.covers.length); assert.equal(coversIn({ ...p.objs[0], d: { ...p.objs[0].d, cv: { off: true } } }, p.objs, g, deps).length, 0) })
test('a closed ring has no ends', () => { const { g } = map([[0, 0], [[0, 0], [600, 0], [600, 600], [0, 600]], { closed: true }]); assert.deepEqual(g.trenches[0].cap, [false, false]); assert.equal(g.at(0, 300), -52); assert.ok(!g.trenches[0].P.some(p => p.first || p.last)) })
test('no way out, too short and a house on top are told', () => {
  const say = (p: any) => check(p, deps).map((i: any) => i.m[1]).join('\n')
  assert.match(say(map([[0, 0], [[0, 0], [600, 0]], { start: 'shut', end: 'shut' }]).p), /no way out/); assert.doesNotMatch(say(map([[0, 0], [[0, 0], [600, 0]], { start: 'shut' }]).p), /no way out/)
  assert.match(say(map([[0, 0], [[0, 0], [150, 0]]]).p), /is short/); const { p } = map([[-500, 0], [[0, 0], [1000, 0]]]); p.objs.push(newObj(p, 'house', [0, 0, 0], 0, {})); assert.match(say(p), /runs under the house/)
  assert.doesNotMatch(say(map([[0, 0], [[0, 0], [600, 0]], { start: 'shut', end: 'shut' }], [[600, 0], [[0, 0], [600, 0]]]).p), /no way out/)
})
test('a map without a trench stays as it was', () => { const { g } = map(); assert.equal(g.trenches.length, 0); assert.equal(g.trench(0, 0), null) })
test('a road with held sides is dug like a trench', () => {
  const p = newProject('t', 65), o = newObj(p, 'road', [0, 0, 0], 0, { w: 88, bend: 0, held: 'weave', pts: [[0, 0], [1000, 0]] }); p.objs.push(o); const g = new Ground(p); assert.equal(g.at(500, 0), -52); assert.equal(g.bare(500, 0), 0); assert.equal(g.trenches[0].o.d.look, 'weave'); assert.equal(g.ways.length, 0)
  const R = roadPatches(o, g, p.objs).flatMap(q => q.rows.flat()).filter(v => v[0] > 200 && v[0] < 800); assert.ok(R.length > 20 && R.every(v => Math.abs(v[2] + 49) < 2.5)); assert.ok(coversIn(o, p.objs, g, deps).length > 8); o.d.held = ''; assert.equal(coversIn(o, p.objs, new Ground(p), deps).length, 0)
})
test('the way behind a broken wall gets held sides and a floor', () => {
  for (const bankside of ['left', 'right']) for (const soilend of ['', 'ramp']) {
    const p = newProject('t', 65), o = newObj(p, 'wall', [0, 0, 0], 0, { line: 'concrete', h: 128, bankh: 128, bankside, bankw: 160, bankrun: 200, pts: [[-900, 0], [900, 0]] }), h = newObj(p, 'brk', [0, bankside === 'left' ? -8 : 8, 60], bankside === 'left' ? 270 : 90, { pre: true, host: o.id, soilend, soilside: 'weave', soilpath: 'earth', pts: [[-80, -56], [80, -56], [80, 60], [-80, 60]] }); p.objs.push(o, h); const g = new Ground(p), G = gapsOf(p.objs, g), w = gapPrims(G, g, landUnder(g)), k = bankside === 'left' ? 1 : -1; assert.equal(G.length, 1); assert.ok(w.solid.length > 4 && w.edge.length > 0)
    const V = w.solid.flatMap(b => b.verts()); assert.ok(V.every(v => v[1] * k > -14 && Math.abs(v[0]) > 85 && Math.abs(v[0]) < 105), `${bankside} ${soilend}`); const hi = Math.max(...V.map(v => v[2])); assert.ok(hi > 127 && hi < 137, `${hi}`); assert.ok(g.at(0, 60 * k) < (soilend ? 60 : 1), `yol ${g.at(0, 60 * k)}`); assert.ok(g.at(120, 60 * k) > 126, `yan ${g.at(120, 60 * k)}`)
    { const Z = w.edge.flatMap(q => q.rows.flat()).map(v => v[2]); assert.ok(Math.min(...Z) > -1 && Math.max(...Z) < 133, `${Math.min(...Z)} ${Math.max(...Z)}`) }; h.d.soilside = ''; h.d.soilpath = ''; const e = gapPrims(gapsOf(p.objs, g), g, landUnder(g)); assert.equal(e.solid.length + e.edge.length, 0)
  }
})
test('a trench deeper than a man has covers only at the ends of its sides', () => { const { g } = map([[0, 0], [[0, 0], [1200, 0]], { deep: 90 }]), n = trenchNodes(g.trenches, 0); assert.ok(n.covers.length >= 2, String(n.covers.length)); for (const c of n.covers) assert.ok(/left|right/.test(c.cls) || c.o[2] > -63, JSON.stringify(c)) })
