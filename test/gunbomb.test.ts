import test from 'node:test'
import { oldDoors } from '../src/core/schema.ts'
import assert from 'node:assert/strict'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { build } from '../src/core/compile.ts'
import type { Assets } from '../src/core/compile.ts'
const A: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: n => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x' }
const base = () => { const p = newProject('x'); p.objs.push(newObj(p, 'player', [0, -900, 0], 90)); return p }
test('the pack hangs on the gun as in the original missions and turns with it', () => {
  const p = base(), f = newObj(p, 'flak', [100, 200, 0], 90, { gun: 'f88' }); p.objs.push(f); const b = build(p, A), m = /g\.bombat = \(([^)]*)\)/.exec(b.gsc)!, q = m[1].split(',').map(Number); assert.deepEqual(q.slice(0, 2).map(Math.round), [114, 185]); assert.match(b.gsc, /g\.bombang = \(3, 158, -22\)/)
  assert.doesNotMatch(b.map, /fe_gunbomb_/); assert.match(b.map, /fe_prompt/)
})
test('a gun without a bomb has none', () => { const p = base(); p.objs.push(newObj(p, 'flak', [0, 0, 0], 0, { gun: 'f88', bomb: false })); assert.doesNotMatch(build(p, A).gsc, /bombat/) })
test('the objective that counts writes how many are left, in the language of the mission', () => {
  const p = base(), l = [0, 1, 2, 3].map(i => newObj(p, 'flak', [i * 500, 0, 0], 0, { gun: 'f88' })), e = newEvent(p); p.objs.push(...l); p.events.push(e); e.acts = [{ t: 'objleft', a: { n: 2, text: 'Topları patlat', l: l.map(o => o.id) } }]
  const b = build(p, A), line = b.gsc.split('\n').find(q => q.includes('a_objleft'))!; for (const o of l) assert.ok(line.includes(`"${o.id}"`)); const has = (q: any, re: RegExp) => assert.ok(Object.values(q).some(v => typeof v === 'string' && re.test(v)), String(re)); has(b, /patlat \[Kalan: %s\]/); has(build({ ...p, lang: 'en' }, A), /patlat \[Remaining: %s\]/)
})
test('objectives of older maps that count a group still work', () => { const p = base(), s = newObj(p, 'soldier', [0, 0, 0]), e = newEvent(p); p.objs.push(s); p.events.push(e); e.acts = [{ t: 'objleft', a: { n: 1, text: 'x', u: s.id } }]; assert.match(build(p, A).gsc, new RegExp(`a_objleft \\(1, "[^"]+", maps\\\\_fe::names \\(\\), "${s.id}", 0, "main"\\)`)) })
test('doors of new buildings are locked, those of older maps stay as they were', () => {
  const p = base(); p.objs.push(newObj(p, 'house', [0, 0, 0])); assert.equal(p.objs[1].d.dkind, 'locked'); assert.match(build(p, A).gsc, /"locked"/); assert.equal(oldDoors(p), p)
  delete p.objs[1].d.dkind; assert.equal(oldDoors(p).objs[1].d.dkind, 'open'); assert.equal(newObj(p, 'door', [0, 0, 0]).d.dkind, 'open')
})
test('the text at a box of panzerfausts: on an original map too, and only a box that swaps speaks of swapping', () => {
  const p = base(), o = newObj(p, 'item', [300, 0, 0], 0, { item: 'panzerfaust', box: 'full', faust: 8 }); p.objs.push(o); let b = build(p, A); assert.match(b.gsc, /s\.stock = "faust"/); assert.match(b.gsc, /fe_usetext\["faust"\] = &"\w+_FAUST"/); assert.match(b.str, /Panzerfaust al\./)
  o.d.swap = true; assert.match(build(p, A).gsc, /s\.stock = "panzer"/); o.d.swap = false
  p.base = 'demo'; p.whole = true; p.gsc = {}; p.objs = [o]; b = build(p, { ...A, base: () => ({ bsp: { ents: [], models: [], entText: '' }, keep: [{ classname: 'worldspawn' }], floor: { at: () => 0 }, solids: () => [] }) } as any); assert.ok(b.helper!.some(e => e.k.targetname === 'fe_prompt' && e.prims.length), 'the text is part of what is added to the map')
})
