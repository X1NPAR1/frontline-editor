import test from 'node:test'
import assert from 'node:assert/strict'
import { bridgeBrushes, bridgesFor, deckAt, deckNodes, deckOf } from '../src/core/bridge.ts'
import { newObj, newProject } from '../src/core/defaults.ts'
import { BRIDGES } from '../src/core/schema.ts'
import { Ground, roadPatches } from '../src/core/world.ts'
const land = () => { const p = newProject('b', 65), add = (...a: any[]) => { const o = (newObj as any)(p, ...a); p.objs.push(o); return o }; add('river', [0, -3000, 0], 0, { w: 480, deep: 110, bank: 180, bend: 100, pts: [[0, 0], [0, 6000]] }); add('road', [-1500, 0, 0], 0, { line: 'dirtroad', w: 220, bend: 100, pts: [[0, 0], [3000, 0]] }); return p }
test('a road through a river gets one bridge, and only once', () => { const p = bridgesFor(land()); assert.equal(p.objs.filter(o => o.t === 'bridge').length, 1); assert.equal(bridgesFor(p).objs.length, p.objs.length) })
test('a road that ends before the water gets none', () => { const p = land(); p.objs[1].d.pts = [[0, 0], [900, 0]]; assert.equal(bridgesFor(p).objs.length, p.objs.length) })
test('things stand on the deck, dry, and the river bed stays below', () => {
  const p = bridgesFor(land()), g = new Ground(p), b = p.objs.find(o => o.t === 'bridge')!, d = deckOf(b, g)!
  assert.ok(g.bare(0, 0) < -60); assert.ok(g.at(0, 0) > 0); assert.equal(g.deep(0, 0), 0); assert.ok(g.deep(0, 700) > 60); assert.ok(deckNodes(d).length > 5)
  // no step where one walks on: the ends lie on the bank
  for (const e of [0, d.P.length - 1]) assert.ok(Math.abs(d.Z[e] - g.bare(...d.P[e])) < 8); for (let i = 1; i < d.Z.length; i++) assert.ok(Math.abs(d.Z[i] - d.Z[i - 1]) < 18)
  // the road is cut out under the deck, it does not run through the water
  for (const q of roadPatches(p.objs[1], g, p.objs)) for (const v of q.rows.flat()) assert.ok(v[2] > -20, 'road in the water at ' + v)
})
test('every kind is made of sound convex pieces, straight and bent', () => {
  for (const line of Object.keys(BRIDGES)) for (const pts of [[[0, 0], [900, 0]], [[0, 0], [450, 160], [900, 0]]]) {
    const p = land(), K = BRIDGES[line], o = newObj(p, 'bridge', [-450, 300, 0], 0, { line, w: K.w, arch: K.arch, rail: K.rail, bend: 100, pts }); p.objs.push(o); const B = bridgeBrushes(o, new Ground(p)); assert.ok(B.length > 8)
    for (const b of B) { const v = b.verts(); assert.ok(v.length >= 6, line); const s = [0, 1, 2].map(k => Math.max(...v.map(q => q[k])) - Math.min(...v.map(q => q[k]))); assert.ok(s.every(x => x > 1 && x < 800), line + ' ' + s) }
  }
})
test('a broken bridge has no middle', () => { const p = bridgesFor(land()), b = p.objs.find(o => o.t === 'bridge')!; b.d.broken = true; const g = new Ground(p), d = deckOf(b, g)!; const m = d.P[Math.round(d.P.length / 2) - 1]; assert.equal(deckAt([d], m[0], m[1]), null); assert.ok(deckNodes(d).every(n => Math.abs(n[0]) > 60)) })
import { build as compile } from '../src/core/compile.ts'
import type { Assets } from '../src/core/compile.ts'
const NONE: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: n => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
test('a bridge an event brings down is made of pieces that can fall, any other is part of the ground', () => {
  for (const line of Object.keys(BRIDGES)) for (const how of ['fall', '']) {
    const p = bridgesFor(land()), b = p.objs.find(o => o.t === 'bridge')!; b.d.line = line; (p.objs as any).push(newObj(p, 'player', [-1200, 0, 0], 0)); if (how) (p.events as any[]).push({ id: 'e900', name: 'k', on: { t: 'called', a: {} }, repeat: false, enabled: true, delay: 0, any: false, conds: [], acts: [{ t: 'collapse', a: { o: b.id, how } }], x: 0, y: 0 })
    const c = compile(p, NONE), n = c.map.split(`"targetname" "fe_${b.id}"`).length - 1
    if (!how) { assert.equal(n, 0); continue } assert.ok(n >= 3 && n <= 10, line + ' ' + n); assert.ok(c.gsc.includes(`level.fe_big["${b.id}"]`)); assert.ok(c.gsc.includes('b.span = 1;')); assert.ok(c.gsc.includes(`fe_spanids.size] = "${b.id}"`)); assert.equal(c.map.split('\n}').filter(q => q.includes(`"fe_${b.id}"`)).length, n); assert.ok(c.map.split('"classname"').filter(q => q.includes(`"targetname" "fe_${b.id}"`)).every(q => q.includes('"spawnflags" "1"'))); assert.ok(!c.map.includes(`fe_${b.id}_r"`))
  }
})
